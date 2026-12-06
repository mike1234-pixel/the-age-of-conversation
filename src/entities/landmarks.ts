import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  Shape,
  SphereGeometry,
  TextureLoader,
  type BufferGeometry,
  type Texture,
  type Scene,
} from "three"
import { createSignTexture } from "../art/placeholders"
import { archedWindowTexture, windowTexture } from "../art/interiorTextures"
import type { Edge, NameBoard, Rect, ShopSign } from "../levels/fleetStreet"

type Vec3 = [number, number, number]

const add = (
  scene: Scene,
  geometry: BufferGeometry,
  material: MeshBasicMaterial | MeshBasicMaterial[],
  [x, y, z]: Vec3
): Mesh => {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(x, y, z)
  scene.add(mesh)
  return mesh
}


/**
 * The stone textures: rough "rubble" stone (stone.png), and smooth Portland
 * ashlar laid in courses (stone-wall.png), with how wide each image is for
 * its height.
 */
const stoneFiles = {
  rubble: { path: "assets/textures/stone.png", aspect: 1 },
  ashlar: { path: "assets/textures/stone-wall.png", aspect: 1454 / 976 },
}
type StoneKind = keyof typeof stoneFiles
const stoneTextures: Partial<Record<StoneKind, Texture>> = {}

/** A stone texture, loaded once and shared */
const stoneMap = (kind: StoneKind): Texture => {
  let texture = stoneTextures[kind]
  if (!texture) {
    texture = new TextureLoader().load(stoneFiles[kind].path)
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.colorSpace = SRGBColorSpace
    stoneTextures[kind] = texture
  }
  return texture
}

const stoneMaterial = (kind: StoneKind, tint: number, shade: number, fog: boolean) => {
  const material = new MeshBasicMaterial({ map: stoneMap(kind), color: tint, fog })
  material.color.multiplyScalar(shade)
  return material
}

/**
 * A round tower, drum or column of stone, with the texture repeated to suit
 * its size rather than stretched round it.
 */
const addStoneCylinder = (
  scene: Scene,
  [radiusTop, radiusBottom, height, segments]: [number, number, number, number],
  at: Vec3,
  {
    tint = 0xffffff,
    tile = 3,
    fog = true,
    kind = "rubble",
  }: { tint?: number; tile?: number; fog?: boolean; kind?: StoneKind } = {}
): Mesh => {
  const geometry = new CylinderGeometry(radiusTop, radiusBottom, height, segments)
  const uv = geometry.attributes.uv
  const around = (Math.PI * 2 * Math.max(radiusTop, radiusBottom)) / tile
  const tileHeight = tile / stoneFiles[kind].aspect
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * around, (uv.getY(i) * height) / tileHeight)
  return add(scene, geometry, stoneMaterial(kind, tint, 0.92, fog), at)
}

/**
 * A box of real stone (stone.png), with the texture repeated to suit its
 * size rather than stretched. Box face order: +x, -x, +y, -y, +z, -z
 */
const addStone = (
  scene: Scene,
  [w, h, d]: Vec3,
  at: Vec3,
  {
    tint = 0xffffff,
    faces: overrides = {},
    tile = 3,
    fog = true,
    kind = "rubble",
  }: {
    tint?: number
    faces?: Record<number, MeshBasicMaterial>
    /** World units across one repeat of the texture */
    tile?: number
    fog?: boolean
    kind?: StoneKind
  } = {}
): Mesh => {
  const geometry = new BoxGeometry(w, h, d)
  const uv = geometry.attributes.uv
  // Each face has four vertices: [width, height] of each face in world units
  const faces: [number, number][] = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ]
  const tileHeight = tile / stoneFiles[kind].aspect
  faces.forEach(([fu, fv], face) => {
    if (overrides[face]) return // a sign, say, keeps its own texture whole
    for (let i = face * 4; i < face * 4 + 4; i++) {
      uv.setXY(i, (uv.getX(i) * fu) / tile, (uv.getY(i) * fv) / tileHeight)
    }
  })
  // Fake some light, as for the plain stone
  const materials = [0.85, 0.85, 1.0, 0.6, 0.95, 0.95].map(
    (shade, face) => overrides[face] ?? stoneMaterial(kind, tint, shade, fog)
  )
  return add(scene, geometry, materials, at)
}

const canvas2d = (width: number, height: number) => {
  const element = document.createElement("canvas")
  element.width = width
  element.height = height
  return { element, ctx: element.getContext("2d")! }
}

const srgb = (element: HTMLCanvasElement) => {
  const texture = new CanvasTexture(element)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** The outline of a pointed (Gothic) arch, filling the canvas */
const pointedArch = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  const spring = y + w * 0.75
  ctx.beginPath()
  ctx.moveTo(x, y + h)
  ctx.lineTo(x, spring)
  ctx.quadraticCurveTo(x, y + w * 0.15, x + w / 2, y)
  ctx.quadraticCurveTo(x + w, y + w * 0.15, x + w, spring)
  ctx.lineTo(x + w, y + h)
  ctx.closePath()
}

/** A pointed church window, with leaded diamond panes of dark old glass */
export const gothicWindowTexture = () => {
  const { element, ctx } = canvas2d(128, 320)
  ctx.clearRect(0, 0, 128, 320)
  ctx.fillStyle = "#6e6a60"
  pointedArch(ctx, 0, 0, 128, 320)
  ctx.fill()
  ctx.save()
  pointedArch(ctx, 10, 10, 108, 300)
  ctx.clip()
  const glass = ctx.createLinearGradient(0, 0, 0, 320)
  glass.addColorStop(0, "#5a6a72")
  glass.addColorStop(1, "#2e3a40")
  ctx.fillStyle = glass
  ctx.fillRect(0, 0, 128, 320)
  ctx.strokeStyle = "#1a1a1a"
  ctx.lineWidth = 2
  for (let i = -320; i < 448; i += 18) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + 320, 320)
    ctx.moveTo(i + 320, 0)
    ctx.lineTo(i, 320)
    ctx.stroke()
  }
  // Stone mullion and tracery
  ctx.fillStyle = "#6e6a60"
  ctx.fillRect(60, 60, 8, 260)
  ctx.restore()
  return srgb(element)
}

/** Slatted openings in the tower, where the bells are */
const louvreTexture = () => {
  const { element, ctx } = canvas2d(64, 128)
  ctx.fillStyle = "#6e6a60"
  ctx.fillRect(0, 0, 64, 128)
  ctx.save()
  pointedArch(ctx, 6, 4, 52, 124)
  ctx.clip()
  ctx.fillStyle = "#1a1612"
  ctx.fillRect(0, 0, 64, 128)
  ctx.fillStyle = "#4a3a2a"
  for (let y = 30; y < 128; y += 12) ctx.fillRect(0, y, 64, 6)
  ctx.restore()
  return srgb(element)
}


/**
 * Flat-shaded stone: no lighting in this game, so each face of a box gets a
 * slightly different tint to fake some depth.
 * Box face order: +x, -x, +y, -y, +z, -z
 */
const stone = (base: number, fog = true): MeshBasicMaterial[] =>
  [0.82, 0.82, 1.0, 0.6, 0.92, 0.92].map((shade) => {
    const material = new MeshBasicMaterial({ color: base, fog })
    material.color.multiplyScalar(shade)
    return material
  })

/**
 * Temple Bar: Wren's stone gateway at the western end of Fleet Street, where
 * the City of London begins.
 */
export const buildTempleBar = (scene: Scene, z: number): void => {
  const portland = 0xf4eee0
  const sign = new MeshBasicMaterial({
    map: createSignTexture("TEMPLE BAR", { background: "#2a2622", text: "#e8dcc0" }),
  })

  // Piers either side of the carriageway and the two footways
  for (const [x, width] of [
    [-8.5, 3],
    [-4, 2],
    [4, 2],
    [8.5, 3],
  ]) {
    addStone(scene, [width, 9, 3], [x, 4.5, z], { tint: portland })
  }

  // Entablature (with its name on the face you see walking back towards it),
  // upper storey and cornice
  addStone(scene, [20, 2.5, 3], [0, 10.25, z], { tint: portland, faces: { 5: sign } })
  addStone(scene, [10, 5, 2.4], [0, 14, z], { tint: portland })
  addStone(scene, [11, 0.6, 3], [0, 16.8, z], { tint: portland })
}

/**
 * St Paul's Cathedral, visible above the rooftops beyond Johnson's Court.
 * It ignores the fog so it can always be seen.
 */
export const buildStPauls = (scene: Scene, z: number): void => {
  // Portland stone ashlar: each repeat of the image is about three courses
  // (slightly weathered, so it doesn't glare against the London sky)
  const portland = { kind: "ashlar" as const, tile: 4.5, fog: false, tint: 0xd9d3c6 }
  const lead = new MeshBasicMaterial({ color: 0x7f878c, fog: false })
  const gold = new MeshBasicMaterial({ color: 0xd4af37, fog: false })

  addStone(scene, [70, 26, 50], [0, 13, z], portland)
  addStoneCylinder(scene, [20, 20, 16, 24], [0, 34, z], portland)
  addStoneCylinder(scene, [17, 18, 4, 24], [0, 44, z], portland)
  add(scene, new SphereGeometry(17, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lead, [0, 46, z])
  addStoneCylinder(scene, [2.5, 3, 9, 12], [0, 66, z], { ...portland, tile: 3 })
  add(scene, new SphereGeometry(1.6, 8, 6), gold, [0, 72, z])
  add(scene, new BoxGeometry(0.6, 4, 0.6), gold, [0, 75, z])
  add(scene, new BoxGeometry(2.4, 0.6, 0.6), gold, [0, 75.6, z])
}

/** Rotation about y that turns local +x to face the given direction */
export const angleFor = (direction: Edge): number =>
  ({ "+x": 0, "-z": Math.PI / 2, "-x": Math.PI, "+z": -Math.PI / 2 })[direction]

/** Projecting trade signs hanging from iron brackets on the house fronts */
export const buildShopSigns = (scene: Scene, signs: ShopSign[]): void => {
  const iron = new MeshBasicMaterial({ color: 0x1c1a18 })

  for (const { label, at, outward, background, text, scale = 1 } of signs) {
    const board = new MeshBasicMaterial({
      map: createSignTexture(label, {
        background,
        text: text ?? "#f0d98a",
        width: 512,
        height: 256,
      }),
      side: DoubleSide,
    })

    // Built facing +x from the wall, then turned to face the street
    const sign = new Group()
    sign.position.set(at.x, 0, at.z)
    sign.rotation.y = angleFor(outward)
    const part = (geometry: BufferGeometry, material: MeshBasicMaterial, x: number, y: number) => {
      const mesh = new Mesh(geometry, material)
      mesh.position.set(x, y, 0)
      sign.add(mesh)
    }
    const s = scale
    part(new PlaneGeometry(3 * s, 1.5 * s), board, 1.9 * s, 6)
    // Bracket from the wall, and two chains
    part(new BoxGeometry(3.6 * s, 0.12, 0.12), iron, 1.8 * s, 6 + 1.1 * s)
    part(new BoxGeometry(0.05, 0.35 * s, 0.05), iron, 0.7 * s, 6 + 0.9 * s)
    part(new BoxGeometry(0.05, 0.35 * s, 0.05), iron, 3.1 * s, 6 + 0.9 * s)
    scene.add(sign)
  }
}

/** Street names, painted in black on a white board on the corner house */
export const buildNameBoards = (scene: Scene, boards: NameBoard[]): void => {
  for (const { label, x, z, facing } of boards) {
    const material = new MeshBasicMaterial({
      map: createSignTexture(label, {
        background: "#ece4cf",
        border: "#2a2622",
        text: "#1c1a18",
        width: 768,
        height: 128,
      }),
    })
    const board = new Mesh(new PlaneGeometry(4.8, 0.8), material)
    // A plane faces +z; turn it to face the street, and stand it just off the wall
    board.rotation.y = angleFor(facing) + Math.PI / 2
    const offset = 0.06
    board.position.set(
      x + (facing === "+x" ? offset : facing === "-x" ? -offset : 0),
      5.2,
      z + (facing === "+z" ? offset : facing === "-z" ? -offset : 0)
    )
    scene.add(board)
  }
}

/**
 * Covered passages: the house over the entrance to a court, with the
 * court's name above the opening.
 */
export const buildArchways = (
  scene: Scene,
  archways: { label: string; street: Rect; side: "north" | "south" }[],
  streetHalfWidth: number
): void => {
  const texture = new TextureLoader().load("assets/textures/house.png")
  const front = new MeshBasicMaterial({ map: texture })
  const underside = new MeshBasicMaterial({ color: 0x4a3c30 })
  // Box face order: +x, -x, +y, -y, +z, -z
  const house = [front, front, front, underside, front, front]
  for (const { label, street, side } of archways) {
    const direction = side === "north" ? -1 : 1
    const width = street.z1 - street.z0
    const x = direction * (streetHalfWidth + 3)
    const z = (street.z0 + street.z1) / 2
    add(scene, new BoxGeometry(6, 6.5, width), house, [x, 4.25 + 3.25, z])

    const sign = new Mesh(
      new PlaneGeometry(Math.max(4, width + 1.5), 0.9),
      new MeshBasicMaterial({
        map: createSignTexture(label, {
          background: "#1f3b2a",
          width: 1024,
          height: 192,
        }),
      })
    )
    sign.rotation.y = side === "north" ? Math.PI / 2 : -Math.PI / 2
    sign.position.set(direction * (streetHalfWidth - 0.08), 5, z)
    scene.add(sign)
  }
}

/** A clock face showing ten past ten */
const clockFaceTexture = (): CanvasTexture => {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "#1c1a18"
  ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = "#c9a74a"
  ctx.beginPath()
  ctx.arc(128, 128, 120, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = "#f2ead6"
  ctx.beginPath()
  ctx.arc(128, 128, 106, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = "#1c1a18"
  ctx.font = "bold 26px Georgia, 'Times New Roman', serif"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"]
  numerals.forEach((numeral, i) => {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2
    ctx.fillText(numeral, 128 + Math.cos(angle) * 82, 128 + Math.sin(angle) * 82)
  })

  const hand = (turns: number, length: number, width: number) => {
    const angle = turns * Math.PI * 2 - Math.PI / 2
    ctx.lineWidth = width
    ctx.strokeStyle = "#1c1a18"
    ctx.beginPath()
    ctx.moveTo(128, 128)
    ctx.lineTo(128 + Math.cos(angle) * length, 128 + Math.sin(angle) * length)
    ctx.stroke()
  }
  hand(10 / 12 + 10 / 720, 50, 8)
  hand(10 / 60, 78, 5)
  return new CanvasTexture(canvas)
}

/**
 * St Dunstan-in-the-West, on the north side of Fleet Street, with its
 * famous clock hanging out over the street and its two giants above.
 */
export const buildStDunstans = (scene: Scene, ground: Rect): void => {
  const dark = new MeshBasicMaterial({ color: 0x1c1a18 })
  const gold = new MeshBasicMaterial({ color: 0xc9a74a })
  const giant = new MeshBasicMaterial({ color: 0x4a3a2c })

  const front = ground.x1
  const midZ = (ground.z0 + ground.z1) / 2
  const length = ground.z1 - ground.z0
  const depth = ground.x1 - ground.x0
  const towerZ = ground.z1 - 3

  // Nave, and the tower at its western end, in ragstone
  addStone(scene, [depth, 13, length], [front - depth / 2, 6.5, midZ])
  addStone(scene, [6, 24, 6], [front - 3, 12, towerZ])
  // Battlements round the top of the tower
  for (let i = 0; i < 4; i++) {
    const offset = -2.4 + i * 1.6
    addStone(scene, [0.7, 0.9, 0.7], [front - 0.35, 24.45, towerZ + offset])
    addStone(scene, [0.7, 0.9, 0.7], [front - 5.65, 24.45, towerZ + offset])
    addStone(scene, [0.7, 0.9, 0.7], [front - 3 + offset, 24.45, towerZ + 2.65])
    addStone(scene, [0.7, 0.9, 0.7], [front - 3 + offset, 24.45, towerZ - 2.65])
  }
  add(scene, new CylinderGeometry(0.4, 2.4, 5, 4), stone(0x6e706c), [front - 3, 27.4, towerZ])
  // Battlements along the nave
  for (let z = ground.z0 + 0.5; z < towerZ - 3; z += 1.6) {
    addStone(scene, [0.7, 0.8, 0.7], [front - 0.35, 13.4, z])
  }

  // Buttresses between the windows
  for (const z of [ground.z0 + 0.6, ground.z0 + 4.2, towerZ - 3.3]) {
    addStone(scene, [0.9, 9, 0.9], [front + 0.45, 4.5, z])
  }

  // Tall pointed windows of leaded glass in the nave, and a smaller one in the tower
  const glass = new MeshBasicMaterial({ map: gothicWindowTexture() })
  const window = (z: number, y: number, width: number, height: number) => {
    const pane = new Mesh(new PlaneGeometry(width, height), glass)
    pane.rotation.y = Math.PI / 2
    pane.position.set(front + 0.02, y, z)
    scene.add(pane)
  }
  window(ground.z0 + 2.4, 5.6, 2, 5)
  window(ground.z0 + 6.2, 5.6, 2, 5)
  window(towerZ, 14.5, 1.4, 3)
  // Louvred openings for the bells
  const louvre = new MeshBasicMaterial({ map: louvreTexture() })
  for (const [x, z, angle] of [
    [front + 0.02, towerZ, Math.PI / 2],
    [front - 3, towerZ + 3.02, 0],
    [front - 3, towerZ - 3.02, Math.PI],
  ] as const) {
    const opening = new Mesh(new PlaneGeometry(1.4, 2.6), louvre)
    opening.rotation.y = angle
    opening.position.set(x, 20.5, z)
    scene.add(opening)
  }

  // (The west door, in the tower, is built with the other doors you can go through)

  // The clock, on a bracket over the street
  const clockX = front + 2
  const face = new MeshBasicMaterial({ map: clockFaceTexture() })
  add(scene, new BoxGeometry(1.8, 0.25, 0.25), dark, [front + 0.9, 9.6, midZ])
  add(scene, new BoxGeometry(2.6, 2.6, 0.5), [dark, dark, gold, dark, face, face], [clockX, 9.6, midZ])

  // The giants' alcove on the church front, and the giants with their clubs
  add(scene, new BoxGeometry(0.6, 3.4, 4), dark, [front + 0.3, 12.8, midZ])
  for (const side of [-1, 1]) {
    add(scene, new BoxGeometry(0.6, 2.2, 0.8), giant, [front + 0.7, 12.4, midZ + side * 1.1])
    add(scene, new SphereGeometry(0.35, 6, 4), giant, [front + 0.7, 13.8, midZ + side * 1.1])
    add(scene, new BoxGeometry(0.15, 1.2, 0.15), gold, [front + 1, 13.4, midZ + side * 0.5])
  }
  add(scene, new SphereGeometry(0.45, 8, 6), gold, [front + 0.9, 14, midZ])
}

/**
 * St Bride's Church, south of Fleet Street. Its tiered steeple rises well
 * above the rooftops.
 */
export const buildStBrides = (scene: Scene, x: number, z: number): void => {
  const portland = stone(0xe0d8c6)
  // Nave behind the steeple
  add(scene, new BoxGeometry(12, 13, 10), portland, [x, 6.5, z - 9])
  // Tower
  add(scene, new BoxGeometry(6, 20, 6), portland, [x, 10, z])

  // Four diminishing octagonal stages, then the obelisk
  let y = 20
  for (const [radius, height] of [
    [2.8, 4.5],
    [2.3, 4],
    [1.8, 3.5],
    [1.35, 3],
  ]) {
    add(scene, new CylinderGeometry(radius, radius, height, 8), portland, [x, y + height / 2, z])
    add(scene, new CylinderGeometry(radius + 0.35, radius + 0.35, 0.4, 8), portland, [x, y + height, z])
    y += height + 0.4
  }
  add(scene, new CylinderGeometry(0.15, 0.9, 7, 8), portland, [x, y + 3.5, z])
  add(scene, new SphereGeometry(0.35, 8, 6), new MeshBasicMaterial({ color: 0xd4af37 }), [x, y + 7.2, z])
}

/**
 * The Sessions House at the Old Bailey, as rebuilt by George Dance the
 * Younger in 1774: Portland stone, a rusticated ground floor with arched
 * openings, two storeys of tall windows, and a centre that stands forward
 * with pilasters and a pediment. It faces on to Ludgate Hill.
 * @param ground - The building's footprint; its front is the +x side
 */
export const buildSessionsHouse = (scene: Scene, ground: Rect): void => {
  const portland = 0xfbf6ea
  const front = ground.x1
  const depth = ground.x1 - ground.x0
  const length = ground.z1 - ground.z0
  const midZ = (ground.z0 + ground.z1) / 2
  const height = 19

  addStone(scene, [depth, height, length], [front - depth / 2, height / 2, midZ], { tint: portland })

  // The rusticated ground floor, standing slightly forward, with deep joints
  addStone(scene, [0.4, 6, length], [front + 0.2, 3, midZ], { tint: 0xe6dfcf })
  const joint = new MeshBasicMaterial({ color: 0x6e685c })
  for (let y = 0.75; y < 6; y += 0.75) {
    add(scene, new BoxGeometry(0.06, 0.08, length), joint, [front + 0.42, y, midZ])
  }
  addStone(scene, [0.7, 0.5, length + 0.4], [front + 0.3, 6.2, midZ], { tint: portland })

  // Five bays: arched openings below, tall windows above
  const bays = [-2, -1, 0, 1, 2].map((i) => midZ + i * (length / 5.2))
  const arched = new MeshBasicMaterial({ map: archedWindowTexture() })
  const sash = new MeshBasicMaterial({ map: windowTexture() })
  const surround = (z: number, y: number, w: number, h: number) =>
    addStone(scene, [0.25, h + 0.5, w + 0.5], [front + 0.1, y, z], { tint: portland })
  const pane = (material: MeshBasicMaterial, z: number, y: number, w: number, h: number, x = front + 0.24) => {
    const mesh = new Mesh(new PlaneGeometry(w, h), material)
    mesh.rotation.y = Math.PI / 2
    mesh.position.set(x, y, z)
    scene.add(mesh)
  }
  for (const [i, z] of bays.entries()) {
    if (i !== 2) pane(arched, z, 3, 1.8, 4, front + 0.43)
    for (const y of [8.6, 13.2]) {
      surround(z, y, 1.6, 2.8)
      pane(sash, z, y, 1.6, 2.8)
    }
  }

  // The centre: standing forward, with four pilasters and a pediment
  const centreWidth = length / 2.9
  addStone(scene, [0.9, height - 6.5, centreWidth], [front + 0.45, 6.5 + (height - 6.5) / 2, midZ], {
    tint: portland,
  })
  // Clear of the door in the middle
  for (const i of [-1.5, -1, 1, 1.5]) {
    const z = midZ + i * (centreWidth / 3.4)
    addStone(scene, [0.3, height - 7.4, 0.6], [front + 1.05, 6.5 + (height - 7.4) / 2, z], { tint: 0xfffbf0 })
  }
  for (const y of [8.6, 13.2]) pane(sash, midZ, y, 1.6, 2.8, front + 0.92)

  // Cornice, and the pediment over the centre
  addStone(scene, [1.2, 0.7, length + 0.6], [front + 0.1, height - 0.35, midZ], { tint: portland })
  addStone(scene, [1.6, 0.6, centreWidth + 0.6], [front + 0.6, height + 0.3, midZ], { tint: portland })
  const pediment = new Shape()
  pediment.moveTo(-centreWidth / 2 - 0.3, 0)
  pediment.lineTo(centreWidth / 2 + 0.3, 0)
  pediment.lineTo(0, 2.8)
  pediment.closePath()
  const triangle = new Mesh(
    new ExtrudeGeometry(pediment, { depth: 1.4, bevelEnabled: false }),
    stone(0xf2ecde)
  )
  triangle.rotation.y = Math.PI / 2
  triangle.position.set(front - 0.5, height + 0.6, midZ)
  scene.add(triangle)

  // The name over the door
  const name = new Mesh(
    new PlaneGeometry(3, 0.8), // between the middle pilasters
    new MeshBasicMaterial({
      map: createSignTexture("SESSIONS HOUSE", { background: "#e8e0cc", border: "#8a8474", text: "#2a2622" }),
    })
  )
  name.rotation.y = Math.PI / 2
  name.position.set(front + 0.93, 11, midZ)
  scene.add(name)

  // Windows along the side, on to the Old Bailey
  for (let x = front - 3; x > ground.x0 + 1; x -= 3.2) {
    for (const y of [3.2, 8.6, 13.2]) {
      const window = new Mesh(new PlaneGeometry(1.5, y < 5 ? 3 : 2.6), y < 5 ? arched : sash)
      window.rotation.y = Math.PI
      window.position.set(x, y, ground.z0 - 0.02)
      scene.add(window)
    }
  }
}
