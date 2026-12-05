import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SphereGeometry,
  TextureLoader,
  type BufferGeometry,
  type Scene,
} from "three"
import { createSignTexture } from "../art/placeholders"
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
  const portland = stone(0xe0d8c6)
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
    add(scene, new BoxGeometry(width, 9, 3), portland, [x, 4.5, z])
  }

  // Entablature, upper storey and cornice
  const lintel = stone(0xe0d8c6)
  lintel[5] = sign // the face you see when walking back towards it
  add(scene, new BoxGeometry(20, 2.5, 3), lintel, [0, 10.25, z])
  add(scene, new BoxGeometry(10, 5, 2.4), portland, [0, 14, z])
  add(scene, new BoxGeometry(11, 0.6, 3), portland, [0, 16.8, z])
}

/**
 * St Paul's Cathedral, visible above the rooftops beyond Johnson's Court.
 * It ignores the fog so it can always be seen.
 */
export const buildStPauls = (scene: Scene, z: number): void => {
  const stoneColour = stone(0xd6cfbf, false)
  const lead = new MeshBasicMaterial({ color: 0x7f878c, fog: false })
  const gold = new MeshBasicMaterial({ color: 0xd4af37, fog: false })

  add(scene, new BoxGeometry(70, 26, 50), stoneColour, [0, 13, z])
  add(scene, new CylinderGeometry(20, 20, 16, 16), stoneColour, [0, 34, z])
  add(scene, new CylinderGeometry(17, 18, 4, 16), stoneColour, [0, 44, z])
  add(scene, new SphereGeometry(17, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lead, [0, 46, z])
  add(scene, new CylinderGeometry(2.5, 3, 9, 8), stoneColour, [0, 66, z])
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
  const ragstone = stone(0xa89f8c)
  const dark = new MeshBasicMaterial({ color: 0x1c1a18 })
  const gold = new MeshBasicMaterial({ color: 0xc9a74a })
  const giant = new MeshBasicMaterial({ color: 0x4a3a2c })

  const front = ground.x1
  const midZ = (ground.z0 + ground.z1) / 2
  const length = ground.z1 - ground.z0
  const depth = ground.x1 - ground.x0

  // Nave, and the tower at its western end
  add(scene, new BoxGeometry(depth, 13, length), ragstone, [front - depth / 2, 6.5, midZ])
  add(scene, new BoxGeometry(6, 24, 6), ragstone, [front - 3, 12, ground.z1 - 3])
  add(scene, new CylinderGeometry(0.4, 2.8, 5, 4), stone(0x6e706c), [front - 3, 26.5, ground.z1 - 3])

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
