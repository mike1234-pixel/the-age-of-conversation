import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  TextureLoader,
  type BufferGeometry,
  type Material,
  type Scene,
  type Texture,
} from "three"
import { Platform } from "./platform"
import { obstacles } from "../constants/environment"
import { createSignTexture } from "../art/placeholders"
import { gothicWindowTexture } from "./landmarks"
import {
  archedWindowTexture,
  barShelvesTexture,
  bookshelfTexture,
  chequerTexture,
  reredosTexture,
  royalArmsTexture,
  swordTexture,
  typeCaseTexture,
  fireTexture,
  paintingTexture,
  panellingTexture,
  plasterTexture,
  rugTexture,
  sawdustTexture,
  windowTexture,
} from "../art/interiorTextures"
import type { InteriorKey, InteriorSpec } from "../levels/fleetStreet"

/** The top of the floor, the same height as the cobbles outside */
const FLOOR = 0.5

const scaleUvs = (geometry: BufferGeometry, x: number, y: number) => {
  const uv = geometry.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * x, uv.getY(i) * y)
}

/**
 * No lighting in this game, so each face of a box gets a slightly different
 * tint to fake some depth. Box face order: +x, -x, +y, -y, +z, -z
 */
const shaded = (color: number, map?: Texture): MeshBasicMaterial[] =>
  [0.8, 0.8, 1.0, 0.55, 0.9, 0.9].map((shade) => {
    const material = new MeshBasicMaterial({ color, map })
    material.color.multiplyScalar(shade)
    return material
  })

type Facing = "+x" | "-x" | "+z" | "-z"

/** Rotation about y that turns a plane (which faces +z) to face this way */
const planeAngle: Record<Facing, number> = {
  "+z": 0,
  "+x": Math.PI / 2,
  "-z": Math.PI,
  "-x": -Math.PI / 2,
}

/** Helpers for furnishing a room, in world coordinates with y measured up from the floor */
class Furnisher {
  private scene: Scene
  constructor(scene: Scene) {
    this.scene = scene
  }

  /** A box from (x0, y0, z0) to (x1, y1, z1). Solid boxes can't be walked through. */
  box(
    material: Material | Material[],
    [x0, x1]: [number, number],
    [y0, y1]: [number, number],
    [z0, z1]: [number, number],
    solid = false
  ): Mesh {
    const mesh = new Mesh(new BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material)
    mesh.position.set((x0 + x1) / 2, FLOOR + (y0 + y1) / 2, (z0 + z1) / 2)
    this.scene.add(mesh)
    if (solid) {
      // A little margin, so the camera doesn't poke into the furniture
      const m = 0.3
      obstacles.push({ x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m })
    }
    return mesh
  }

  /** A flat picture on a wall (or floor), centred at (x, y, z) */
  plane(
    material: Material,
    [x, y, z]: [number, number, number],
    [width, height]: [number, number],
    facing: Facing | "up"
  ): Mesh {
    const mesh = new Mesh(new PlaneGeometry(width, height), material)
    if (facing === "up") mesh.rotation.x = -Math.PI / 2
    else mesh.rotation.y = planeAngle[facing]
    mesh.position.set(x, FLOOR + y, z)
    this.scene.add(mesh)
    return mesh
  }

  cylinder(
    material: Material | Material[],
    [x, z]: [number, number],
    radius: number,
    [y0, y1]: [number, number],
    solid = false
  ): Mesh {
    const mesh = new Mesh(new CylinderGeometry(radius, radius, y1 - y0, 10), material)
    mesh.position.set(x, FLOOR + (y0 + y1) / 2, z)
    this.scene.add(mesh)
    if (solid) obstacles.push({ x0: x - radius - 0.3, x1: x + radius + 0.3, z0: z - radius - 0.3, z1: z + radius + 0.3 })
    return mesh
  }

  /** A candle with a small flame */
  candle(x: number, y: number, z: number): void {
    this.box(new MeshBasicMaterial({ color: 0xefe6cc }), [x - 0.05, x + 0.05], [y, y + 0.3], [z - 0.05, z + 0.05])
    const flame = new Sprite(new SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false }))
    flame.scale.set(0.35, 0.5, 1)
    flame.position.set(x, FLOOR + y + 0.42, z)
    this.scene.add(flame)
  }
}

let glow: CanvasTexture | null = null
const glowTexture = () => {
  if (glow) return glow
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext("2d")!
  const gradient = ctx.createRadialGradient(32, 36, 2, 32, 36, 30)
  gradient.addColorStop(0, "rgba(255, 245, 200, 1)")
  gradient.addColorStop(0.3, "rgba(255, 190, 80, 0.8)")
  gradient.addColorStop(1, "rgba(255, 140, 40, 0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  glow = new CanvasTexture(canvas)
  return glow
}

interface RoomMaterials {
  wall: Texture
  wallTint?: number
  floor: Texture
  floorTint?: number
  /** World units per floor texture tile */
  floorTile: number
  ceiling: Texture
}

/**
 * Four walls, a floor and a ceiling, all facing inwards. You can walk
 * anywhere on the floor except right up against the walls.
 */
const buildShell = (scene: Scene, spec: InteriorSpec, materials: RoomMaterials) => {
  const { x0, x1, z0, z1 } = spec.floor
  const width = x1 - x0
  const depth = z1 - z0
  const cx = (x0 + x1) / 2
  const cz = (z0 + z1) / 2
  const h = spec.height

  const floorGeometry = new PlaneGeometry(width, depth)
  scaleUvs(floorGeometry, width / materials.floorTile, depth / materials.floorTile)
  const floor = new Mesh(floorGeometry, new MeshBasicMaterial({ map: materials.floor, color: materials.floorTint ?? 0xffffff }))
  floor.rotation.x = -Math.PI / 2
  floor.position.set(cx, FLOOR, cz)
  scene.add(floor)

  // What you actually walk on, kept back from the walls
  const walkable = new Platform(scene, {
    x: cx,
    y: 0,
    z: cz,
    width: width - 1,
    depth: depth - 1,
    texture: materials.floor,
  })
  walkable.mesh.visible = false

  // One panel is half the room's height wide
  const wallMaterial = new MeshBasicMaterial({ map: materials.wall, color: materials.wallTint ?? 0xffffff })
  const walls: [number, number, number, Facing][] = [
    [width, cx, z0, "+z"],
    [width, cx, z1, "-z"],
    [depth, x0, cz, "+x"],
    [depth, x1, cz, "-x"],
  ]
  for (const [length, x, z, facing] of walls) {
    const geometry = new PlaneGeometry(length, h)
    scaleUvs(geometry, length / (h / 2), 1)
    const wall = new Mesh(geometry, wallMaterial)
    wall.rotation.y = planeAngle[facing]
    wall.position.set(x, FLOOR + h / 2, z)
    scene.add(wall)
  }

  const ceilingGeometry = new PlaneGeometry(width, depth)
  scaleUvs(ceilingGeometry, width / 3, depth / 3)
  const ceiling = new Mesh(ceilingGeometry, new MeshBasicMaterial({ map: materials.ceiling }))
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.set(cx, FLOOR + h, cz)
  scene.add(ceiling)
}

/** A fire burning in the grate, which flickers. Returns its per-frame update. */
const buildFire = (
  f: Furnisher,
  wallX: number,
  z: number,
  { width, height, surround }: { width: number; height: number; surround: Material[] }
): (() => void) => {
  const half = width / 2
  const jamb = 0.5
  // Jambs, lintel and mantel
  f.box(surround, [wallX, wallX + 0.4], [0, height], [z - half - jamb, z - half], true)
  f.box(surround, [wallX, wallX + 0.4], [0, height], [z + half, z + half + jamb], true)
  f.box(surround, [wallX, wallX + 0.45], [height, height + 0.5], [z - half - jamb, z + half + jamb])
  f.box(surround, [wallX, wallX + 0.6], [height + 0.5, height + 0.62], [z - half - jamb - 0.2, z + half + jamb + 0.2])
  // The sooty opening, the fire and the grate
  f.plane(new MeshBasicMaterial({ color: 0x0c0806 }), [wallX + 0.02, height / 2, z], [width, height], "+x")
  const fireMaterial = new MeshBasicMaterial({ map: fireTexture(), transparent: true })
  f.plane(fireMaterial, [wallX + 0.15, 0.55, z], [width * 0.75, 1.0], "+x")
  f.box(new MeshBasicMaterial({ color: 0x1a1a1a }), [wallX + 0.1, wallX + 0.6], [0, 0.3], [z - half * 0.7, z + half * 0.7], true)
  // The hearthstone
  f.box(shaded(0x8a8478), [wallX, wallX + 1.1], [0, 0.04], [z - half - jamb, z + half + jamb])

  let last = 0
  return () => {
    const now = performance.now()
    if (now - last < 90) return
    last = now
    fireMaterial.color.setScalar(0.75 + Math.random() * 0.25)
  }
}

/**
 * Dr Johnson's parlour at No. 7 Johnson's Court: painted panelling, a coal
 * fire, and books on every wall and much of the floor.
 */
export const buildJohnsonsParlour = (scene: Scene, spec: InteriorSpec): (() => void) => {
  const loader = new TextureLoader()
  const wood = loader.load("assets/textures/wood.jpg")
  buildShell(scene, spec, {
    wall: panellingTexture("#6d7a62"),
    floor: wood,
    floorTint: 0xb08a62,
    floorTile: 2,
    ceiling: plasterTexture("#ddd4c0"),
  })

  const f = new Furnisher(scene)
  const { x0, x1, z0, z1 } = spec.floor
  const darkWood = shaded(0x5a3a22)
  const books = new MeshBasicMaterial({ map: bookshelfTexture() })

  const updateFire = buildFire(f, x0, -110, { width: 1.8, height: 2.1, surround: shaded(0xe6e0d2) })
  f.plane(new MeshBasicMaterial({ map: paintingTexture() }), [x0 + 0.03, 3.9, -110], [2.1, 1.4], "+x")
  f.plane(new MeshBasicMaterial({ map: rugTexture() }), [x0 + 2.4, 0.01, -109.6], [3.2, 2.6], "up")

  // Bookcases against the north and south walls, books facing into the room
  const bookcase = (xa: number, xb: number, wallZ: number, facing: 1 | -1) => {
    const front = facing === 1 ? 4 : 5
    const materials = [...darkWood]
    materials[front] = books
    const za = facing === 1 ? wallZ : wallZ - 0.7
    f.box(materials, [xa, xb], [0, 4.4], [za, za + 0.7], true)
  }
  bookcase(x0 + 1, x0 + 4.6, z1, -1)
  bookcase(x0 + 5.4, x1 - 1, z1, -1)
  bookcase(x0 + 1.2, x0 + 3.8, z0, 1)

  // Windows on to the court
  const glass = new MeshBasicMaterial({ map: windowTexture() })
  f.plane(glass, [x0 + 6, 2.6, z0 + 0.02], [1.8, 2.8], "+z")
  f.plane(glass, [x1 - 0.02, 2.6, -107.2], [1.6, 2.6], "-x")

  // The street door
  f.box(shaded(0x23301f), [x1 - 0.15, x1], [0, 3.4], [-110.85, -109.15])
  f.box(new MeshBasicMaterial({ color: 0xc9a74a }), [x1 - 0.25, x1 - 0.15], [1.6, 1.75], [-109.6, -109.45])

  // His writing table, covered in papers and books
  const tableX: [number, number] = [x0 + 4.4, x0 + 6.8]
  const tableZ: [number, number] = [z0 + 1.6, z0 + 3.2]
  f.box(darkWood, tableX, [1.15, 1.25], tableZ, true)
  for (const [lx, lz] of [
    [tableX[0] + 0.1, tableZ[0] + 0.1],
    [tableX[1] - 0.1, tableZ[0] + 0.1],
    [tableX[0] + 0.1, tableZ[1] - 0.1],
    [tableX[1] - 0.1, tableZ[1] - 0.1],
  ]) {
    f.box(darkWood, [lx - 0.06, lx + 0.06], [0, 1.15], [lz - 0.06, lz + 0.06])
  }
  const paper = new MeshBasicMaterial({ color: 0xf2ead6 })
  f.box(paper, [tableX[0] + 0.3, tableX[0] + 1.0], [1.25, 1.27], [tableZ[0] + 0.3, tableZ[0] + 1.2])
  f.box(paper, [tableX[0] + 1.1, tableX[0] + 1.6], [1.25, 1.26], [tableZ[0] + 0.5, tableZ[0] + 1.1])
  const leather = [shaded(0x6b2a1a), shaded(0x3e4a2a), shaded(0x7a5530)]
  for (let i = 0; i < 3; i++) {
    f.box(leather[i], [tableX[1] - 0.8, tableX[1] - 0.2], [1.25 + i * 0.15, 1.4 + i * 0.15], [tableZ[0] + 0.3, tableZ[0] + 0.75])
  }
  f.candle(tableX[0] + 1.9, 1.25, tableZ[1] - 0.35)

  // A chair at the table, and an armchair by the fire
  f.box(darkWood, [tableX[0] + 0.7, tableX[0] + 1.4], [0, 0.75], [tableZ[1] + 0.1, tableZ[1] + 0.8], true)
  f.box(darkWood, [tableX[0] + 0.7, tableX[0] + 1.4], [0.75, 1.9], [tableZ[1] + 0.7, tableZ[1] + 0.8])
  const upholstery = shaded(0x6a1e1a)
  f.box(upholstery, [x0 + 1.0, x0 + 2.2], [0, 0.85], [z0 + 1.0, z0 + 2.1], true)
  f.box(upholstery, [x0 + 1.0, x0 + 2.2], [0.85, 2.2], [z0 + 0.8, z0 + 1.1])

  // Piles of books on the floor
  const pile = (x: number, z: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const w = 0.5 + (i % 2) * 0.1
      f.box(leather[i % 3], [x - w / 2, x + w / 2], [i * 0.16, (i + 1) * 0.16], [z - 0.35, z + 0.35], i === 0)
    }
  }
  pile(x1 - 2.2, z1 - 1.3, 5)
  pile(x0 + 2.4, z1 - 1.2, 3)
  pile(x1 - 1.4, z0 + 1.2, 4)

  return updateFire
}

/**
 * The Cheshire Cheese: a low, dark chop-house, panelled in smoke-blackened
 * oak, with sawdust on the floor, high-backed settles, a fire and a bar.
 */
export const buildCheshireCheese = (scene: Scene, spec: InteriorSpec): (() => void) => {
  buildShell(scene, spec, {
    wall: panellingTexture("#3e2817"),
    floor: sawdustTexture(),
    floorTile: 2.5,
    ceiling: plasterTexture("#6e5c40", 11),
  })

  const f = new Furnisher(scene)
  const { x0, x1, z0, z1 } = spec.floor
  const h = spec.height
  const oak = shaded(0x3a2414)
  const blackOak = shaded(0x22140a)

  // Ceiling beams
  for (let x = x0 + 2; x < x1; x += 2.5) {
    f.box(blackOak, [x - 0.2, x + 0.2], [h - 0.35, h], [z0, z1])
  }
  f.box(blackOak, [x0, x1], [h - 0.45, h], [-134.2, -133.8])

  const updateFire = buildFire(f, x0, -134, { width: 2.2, height: 2.0, surround: shaded(0x4a4036) })

  // Two booths of high-backed settles, each with a table between
  const booth = (cz: number) => {
    const xs: [number, number] = [x0 + 2.8, x0 + 5.6]
    f.box(oak, [x0 + 3.0, x0 + 5.4], [1.1, 1.2], [cz - 0.6, cz + 0.6], true)
    f.box(oak, [x0 + 4.1, x0 + 4.3], [0, 1.1], [cz - 0.1, cz + 0.1])
    for (const side of [-1, 1]) {
      const back = cz + side * 1.9
      const seat = cz + side * 1.4
      f.box(blackOak, xs, [0, 2.4], [Math.min(back, back + side * 0.15), Math.max(back, back + side * 0.15)], true)
      f.box(oak, xs, [0.7, 0.8], [Math.min(seat, back), Math.max(seat, back)])
    }
    f.candle(x0 + 3.5, 1.2, cz + 0.2)
    // Pewter tankards and a clay pipe
    const pewter = shaded(0x8a8c88)
    f.cylinder(pewter, [x0 + 4.6, cz - 0.2], 0.12, [1.2, 1.5])
    f.cylinder(pewter, [x0 + 3.2, cz - 0.3], 0.12, [1.2, 1.5])
    f.box(new MeshBasicMaterial({ color: 0xe8e0cc }), [x0 + 3.9, x0 + 4.5], [1.2, 1.23], [cz + 0.3, cz + 0.33])
  }
  booth(-136.6)
  booth(-132)

  // A round table in the middle of the room
  f.cylinder(oak, [442, -135.6], 0.75, [1.0, 1.1], true)
  f.cylinder(oak, [442, -135.6], 0.12, [0, 1.0])
  f.cylinder(shaded(0x8a8c88), [442.2, -135.4], 0.12, [1.1, 1.4])
  f.candle(441.8, 1.1, -135.8)

  // The bar, with bottles and pewter on the shelves behind, and barrels
  f.box(oak, [x1 - 8, x1 - 0.4], [0, 1.15], [z1 - 3, z1 - 2.1], true)
  f.box(blackOak, [x1 - 8.1, x1 - 0.3], [1.15, 1.25], [z1 - 3.1, z1 - 2.0])
  f.plane(new MeshBasicMaterial({ map: barShelvesTexture() }), [x1 - 4, 2.6, z1 - 0.02], [7, 2.2], "-z")
  const barrel = shaded(0x5a3a1e)
  f.cylinder(barrel, [x1 - 1.0, z1 - 0.9], 0.5, [0, 1.1])
  f.cylinder(barrel, [x1 - 7.2, z1 - 0.9], 0.5, [0, 1.1])

  // The house's name, painted on a board
  const board = new MeshBasicMaterial({
    map: createSignTexture("THE CHESHIRE CHEESE\nREBUILT 1667", {
      background: "#1c1208",
      border: "#c9a74a",
      width: 768,
      height: 256,
    }),
    side: DoubleSide,
  })
  f.plane(board, [x1 - 0.03, 2.7, -135.5], [3.2, 1.05], "-x")

  // A small, grimy window by the door, and the door itself
  f.plane(new MeshBasicMaterial({ map: windowTexture(), color: 0x8a8070 }), [x0 + 7, 2.2, z0 + 0.02], [1.4, 1.8], "+z")
  f.box(shaded(0x3a2414), [443.15, 444.85], [0, 3.2], [z0, z0 + 0.15])
  f.box(new MeshBasicMaterial({ color: 0x9a8a5a }), [444.4, 444.55], [1.5, 1.65], [z0 + 0.15, z0 + 0.25])

  return updateFire
}

/**
 * A run of bookcases along a wall, books facing into the room.
 * @param wall - Which wall: the bookcases stand against it
 */
const bookcases = (
  f: Furnisher,
  wall: Facing,
  at: number,
  [from, to]: [number, number],
  height = 4.2,
  carcass = shaded(0x4a2e18)
) => {
  const books = new MeshBasicMaterial({ map: bookshelfTexture() })
  const units = Math.max(1, Math.round((to - from) / 2.2))
  const width = (to - from) / units
  // Which box face looks into the room. Box face order: +x, -x, +y, -y, +z, -z
  const front = { "+x": 0, "-x": 1, "+z": 4, "-z": 5 }[wall]
  const materials = [...carcass]
  materials[front] = books
  for (let i = 0; i < units; i++) {
    const a = from + i * width + 0.05
    const b = from + (i + 1) * width - 0.05
    const depth = 0.7
    if (wall === "+x") f.box(materials, [at, at + depth], [0, height], [a, b], true)
    if (wall === "-x") f.box(materials, [at - depth, at], [0, height], [a, b], true)
    if (wall === "+z") f.box(materials, [a, b], [0, height], [at, at + depth], true)
    if (wall === "-z") f.box(materials, [a, b], [0, height], [at - depth, at], true)
  }
}

/** A pile of leather-bound books on a surface at height y */
const bookPile = (f: Furnisher, x: number, y: number, z: number, count: number, solid = false) => {
  const leathers = [0x6b2a1a, 0x3e4a2a, 0x7a5530, 0x2c2a40]
  for (let i = 0; i < count; i++) {
    const w = 0.45 + (i % 2) * 0.12
    f.box(shaded(leathers[i % leathers.length]), [x - w / 2, x + w / 2], [y + i * 0.14, y + (i + 1) * 0.14], [z - 0.32, z + 0.32], solid && i === 0)
  }
}

/** A plain table with four legs; returns the height of its top */
const table = (f: Furnisher, [x0, x1]: [number, number], [z0, z1]: [number, number], height = 1.15, wood = shaded(0x4a2e18)) => {
  f.box(wood, [x0, x1], [height - 0.1, height], [z0, z1], true)
  for (const [x, z] of [
    [x0 + 0.1, z0 + 0.1],
    [x1 - 0.1, z0 + 0.1],
    [x0 + 0.1, z1 - 0.1],
    [x1 - 0.1, z1 - 0.1],
  ]) {
    f.box(wood, [x - 0.06, x + 0.06], [0, height - 0.1], [z - 0.06, z + 0.06])
  }
  return height
}

/** A board painted with words, flat on a wall */
const board = (f: Furnisher, label: string, [x, y, z]: [number, number, number], width: number, facing: Facing) => {
  const material = new MeshBasicMaterial({
    map: createSignTexture(label, { background: "#1c1208", border: "#c9a74a", width: 768, height: 256 }),
  })
  f.plane(material, [x, y, z], [width, width / 3], facing)
}

/** The bookseller's shop: books from floor to ceiling, a counter and a display table */
export const buildBookseller = (scene: Scene, spec: InteriorSpec): (() => void) => {
  const loader = new TextureLoader()
  buildShell(scene, spec, {
    wall: panellingTexture("#5a4028"),
    floor: loader.load("assets/textures/wood.jpg"),
    floorTint: 0x9a7650,
    floorTile: 2,
    ceiling: plasterTexture("#d9d0bc"),
  })
  const f = new Furnisher(scene)
  const { x0, x1, z0, z1 } = spec.floor
  const h = spec.height - 0.2

  bookcases(f, "+x", x0, [z0 + 0.3, z1 - 0.3], h)
  bookcases(f, "+z", z0, [x0 + 0.8, x1 - 2.6], h)
  bookcases(f, "-z", z1, [x0 + 0.8, x1 - 3.4], h)

  // Shop windows either side of the door
  const glass = new MeshBasicMaterial({ map: windowTexture() })
  f.plane(glass, [x1 - 0.02, 2.4, z1 - 2.2], [1.8, 2.6], "-x")
  f.plane(glass, [x1 - 0.02, 2.4, z0 + 2.2], [1.8, 2.6], "-x")
  f.box(shaded(0x1f2f4a), [x1 - 0.15, x1], [0, 3.4], [-76.85, -75.15])

  // The counter, with the day's ledger, a quill and some books
  const counterX: [number, number] = [x0 + 3.5, x0 + 4.4]
  const oak = shaded(0x4a2e18)
  f.box(oak, counterX, [0, 1.2], [z0 + 1.8, z1 - 2.4], true)
  f.box(new MeshBasicMaterial({ color: 0xf2ead6 }), [counterX[0] + 0.1, counterX[1] - 0.1], [1.2, 1.24], [-76.6, -75.6])
  f.box(new MeshBasicMaterial({ color: 0x1a1a1a }), [counterX[0] + 0.3, counterX[0] + 0.45], [1.2, 1.35], [-75.3, -75.15])
  f.box(new MeshBasicMaterial({ color: 0xefe6cc }), [counterX[0] + 0.36, counterX[0] + 0.39], [1.35, 1.8], [-75.25, -75.22])
  bookPile(f, counterX[0] + 0.45, 1.2, -78.2, 4)
  bookPile(f, counterX[0] + 0.45, 1.2, -73.8, 3)
  f.candle(counterX[0] + 0.45, 1.2, -77.2)

  // A table of new publications near the door
  const top = table(f, [x1 - 4, x1 - 2.4], [z0 + 1.4, z0 + 2.8], 1.0)
  bookPile(f, x1 - 3.6, top, z0 + 2.1, 3)
  bookPile(f, x1 - 2.8, top, z0 + 2.1, 2)

  // Library steps, for the top shelves
  f.box(oak, [x0 + 0.9, x0 + 2.1], [0, 0.5], [z0 + 0.8, z0 + 1.8])
  f.box(oak, [x0 + 0.9, x0 + 2.1], [0.5, 1.0], [z0 + 0.8, z0 + 1.3])

  bookPile(f, x0 + 2.8, 0, z1 - 1.5, 6, true)
  return () => {}
}

/**
 * The Grecian Coffee House: long tables strewn with newspapers, coffee pots,
 * a fire, and the coffee woman at the bar taking the pennies.
 */
export const buildCoffeeHouse = (scene: Scene, spec: InteriorSpec): (() => void) => {
  buildShell(scene, spec, {
    wall: panellingTexture("#4e3620"),
    floor: new TextureLoader().load("assets/textures/wood.jpg"),
    floorTint: 0x7a5a3a,
    floorTile: 2,
    ceiling: plasterTexture("#8a7656", 19),
  })
  const f = new Furnisher(scene)
  const { x0, x1, z0, z1 } = spec.floor
  const oak = shaded(0x3a2414)
  const updateFire = buildFire(f, x0, -53.6, { width: 1.5, height: 1.9, surround: shaded(0x5a4a3a) })
  f.box(shaded(0x2b1d12), [x0, x0 + 0.15], [0, 3.4], [-50.85, -49.15])

  const paper = new MeshBasicMaterial({ color: 0xe8e0c8 })
  const silver = shaded(0xb8b8b0)
  const coffee = shaded(0x3a2a1a)
  const dish = shaded(0xf2ede0)

  // Two long tables with benches, one along each long wall
  for (const [tz, benchZ, wallZ] of [
    [z1 - 1.6, z1 - 2.6, z1 - 0.35],
    [z0 + 1.6, z0 + 2.6, z0 + 0.35],
  ]) {
    const tx: [number, number] = [x0 + 4, x1 - 3.5]
    const top = table(f, tx, [tz - 0.6, tz + 0.6], 1.15, oak)
    f.box(oak, tx, [0.6, 0.7], [benchZ - 0.25, benchZ + 0.25], true)
    f.box(oak, tx, [0.6, 0.7], [wallZ - 0.25, wallZ + 0.25])
    for (let x = tx[0] + 0.8; x < tx[1] - 0.4; x += 2.1) {
      f.box(paper, [x - 0.35, x + 0.35], [top, top + 0.02], [tz - 0.45, tz + 0.05])
      f.cylinder(dish, [x + 0.6, tz + 0.25], 0.12, [top, top + 0.1])
      if (Math.round(x) % 2 === 0) {
        f.cylinder(Math.round(x) % 4 === 0 ? silver : coffee, [x + 0.2, tz + 0.35], 0.16, [top, top + 0.5])
        f.box(Math.round(x) % 4 === 0 ? silver : coffee, [x + 0.34, x + 0.5], [top + 0.25, top + 0.32], [tz + 0.33, tz + 0.37])
      }
    }
    f.candle(tx[0] + 3, top, tz + 0.2)
    f.candle(tx[1] - 2, top, tz + 0.2)
  }

  // The bar, with coffee pots warming
  f.box(oak, [x1 - 1.9, x1 - 1.0], [0, 1.25], [z0 + 3.8, z1 - 3.8], true)
  f.box(shaded(0x22140a), [x1 - 2.0, x1 - 0.9], [1.25, 1.33], [z0 + 3.7, z1 - 3.7])
  f.cylinder(silver, [x1 - 1.45, -51.2], 0.17, [1.33, 1.85])
  f.cylinder(coffee, [x1 - 1.45, -48.8], 0.17, [1.33, 1.85])
  f.candle(x1 - 1.45, 1.33, -50)
  board(f, "COFFEE ONE PENNY THE DISH\nTEA · CHOCOLATE", [x1 - 0.03, 3.3, -50], 3.6, "-x")
  f.plane(new MeshBasicMaterial({ map: paintingTexture() }), [x0 + 0.03, 3.6, -46.5], [1.8, 1.2], "+x")
  return updateFire
}

/**
 * The printing house: two wooden hand presses, cases of type, and the day's
 * sheets hung up to dry overhead.
 */
export const buildPrinter = (scene: Scene, spec: InteriorSpec): (() => void) => {
  buildShell(scene, spec, {
    wall: plasterTexture("#cfc6b0", 23),
    floor: new TextureLoader().load("assets/textures/wood.jpg"),
    floorTint: 0x6a5038,
    floorTile: 2,
    ceiling: plasterTexture("#bdb49e", 29),
  })
  const f = new Furnisher(scene)
  const { x0, x1, z0, z1 } = spec.floor
  const oak = shaded(0x4a2e18)
  const iron = shaded(0x2a2a2a)
  f.box(shaded(0x222222), [x1 - 0.15, x1], [0, 3.4], [-124.85, -124.15])
  f.plane(new MeshBasicMaterial({ map: windowTexture() }), [x1 - 0.02, 2.6, -120.5], [1.6, 2.4], "-x")

  // Two wooden hand presses
  const press = (cz: number) => {
    const px = x0 + 5
    for (const side of [-1, 1]) {
      f.box(oak, [px - 0.25, px + 0.25], [0, 3.6], [cz + side * 0.85 - 0.2, cz + side * 0.85 + 0.2])
    }
    f.box(oak, [px - 0.35, px + 0.35], [2.7, 3.2], [cz - 1.1, cz + 1.1]) // the head
    f.box(iron, [px - 0.5, px + 0.5], [1.75, 1.9], [cz - 0.55, cz + 0.55]) // the platen
    f.box(oak, [px - 2.4, px + 2.4], [0.9, 1.15], [cz - 0.6, cz + 0.6]) // the bed
    f.box(iron, [px - 2.3, px + 1.2], [1.15, 1.2], [cz - 0.5, cz + 0.5]) // the forme of type
    f.box(oak, [px - 2.4, px + 2.4], [0, 0.9], [cz - 0.15, cz + 0.15])
    f.box(iron, [px + 0.25, px + 1.5], [2.2, 2.28], [cz + 0.3, cz + 0.36]) // the bar
    obstacles.push({ x0: px - 2.7, x1: px + 2.7, z0: cz - 1.4, z1: cz + 1.4 })
    return 1.2
  }
  press(z1 - 2.5)
  const bedTop = press(z0 + 2.5)

  // Compositors' frames, with the upper and lower cases of type
  const cases = new MeshBasicMaterial({ map: typeCaseTexture() })
  for (const cz of [-125.6, -122.4]) {
    f.box(oak, [x0, x0 + 1.1], [0, 1.0], [cz - 1.2, cz + 1.2], true)
    const lower = f.plane(cases, [x0 + 0.6, 1.15, cz], [2.3, 1.0], "+x")
    lower.rotateX(-0.9)
    const upper = f.plane(cases, [x0 + 0.25, 1.75, cz], [2.3, 0.8], "+x")
    upper.rotateX(-0.45)
  }

  // Sheets hung up to dry
  const sheet = new MeshBasicMaterial({ color: 0xf2ecdc, side: DoubleSide })
  for (const lineZ of [-121.2, -124, -126.8]) {
    f.box(iron, [x0 + 1, x1 - 1], [4.3, 4.32], [lineZ - 0.01, lineZ + 0.01])
    for (let x = x0 + 1.6; x < x1 - 1.4; x += 0.9) {
      f.plane(sheet, [x, 3.9, lineZ], [0.7, 0.8], "+z")
    }
  }

  // Reams of paper, and the ink table with its ink balls
  for (const [x, z, height] of [
    [x1 - 2, z0 + 1, 1.0],
    [x1 - 3, z0 + 1, 0.6],
    [x1 - 2, z1 - 1, 0.8],
  ]) {
    f.box(shaded(0xefe9da), [x - 0.4, x + 0.4], [0, height], [z - 0.3, z + 0.3], true)
  }
  const inkTop = table(f, [x0 + 8.2, x0 + 9.4], [-124.6, -123.4], 1.0, oak)
  f.box(shaded(0x111111), [x0 + 8.3, x0 + 9.3], [inkTop, inkTop + 0.03], [-124.5, -123.9])
  for (const z of [-123.8, -123.6]) {
    f.cylinder(shaded(0x2a1a10), [x0 + 8.8, z], 0.22, [inkTop + 0.05, inkTop + 0.3])
    f.box(oak, [x0 + 8.76, x0 + 8.84], [inkTop + 0.3, inkTop + 0.8], [z - 0.04, z + 0.04])
  }
  void bedTop
  return () => {}
}

/**
 * St Bride's Church, by Sir Christopher Wren: white walls, clear glass,
 * box pews, a pulpit with its sounding board, and the altarpiece at the
 * east end.
 */
export const buildStBridesInside = (scene: Scene, spec: InteriorSpec): (() => void) => {
  buildShell(scene, spec, {
    wall: plasterTexture("#ece6d8", 31),
    floor: chequerTexture(),
    floorTile: 2.4,
    ceiling: plasterTexture("#f2ede2", 37),
  })
  const f = new Furnisher(scene)
  const { x0, x1, z0, z1 } = spec.floor
  const h = spec.height
  const white = shaded(0xece6d8)
  const oak = shaded(0x3a2414)
  const cx = (x0 + x1) / 2

  // The west door
  f.box(shaded(0x2a2622), [cx - 1.1, cx + 1.1], [0, 4], [z1 - 0.15, z1])

  // Columns and the entablature they carry
  for (const x of [x0 + 3.2, x1 - 3.2]) {
    for (let z = z0 + 5; z < z1 - 2; z += 4) {
      f.cylinder(white, [x, z], 0.35, [0, h - 1.6], true)
      f.box(white, [x - 0.45, x + 0.45], [h - 1.9, h - 1.6], [z - 0.45, z + 0.45])
    }
    f.box(white, [x - 0.5, x + 0.5], [h - 1.6, h - 1.0], [z0, z1])
  }

  // Box pews either side of the aisle
  for (let z = z0 + 6.5; z < z1 - 3; z += 2.2) {
    for (const [a, b] of [
      [x0 + 0.6, cx - 1.6],
      [cx + 1.6, x1 - 0.6],
    ] as const) {
      f.box(oak, [a, b], [0, 1.3], [z, z + 1.7], true)
      f.box(shaded(0x5a3a22), [a + 0.1, b - 0.1], [1.3, 1.31], [z + 0.1, z + 1.6])
    }
  }

  // The communion rail, the altar and the altarpiece
  f.box(oak, [x0 + 2, cx - 0.7], [0, 1.0], [z0 + 3.5, z0 + 3.7], true)
  f.box(oak, [cx + 0.7, x1 - 2], [0, 1.0], [z0 + 3.5, z0 + 3.7], true)
  f.box(oak, [cx - 1.5, cx + 1.5], [0, 1.1], [z0 + 0.6, z0 + 1.4], true)
  f.box(new MeshBasicMaterial({ color: 0xf6f2e8 }), [cx - 1.55, cx + 1.55], [1.1, 1.16], [z0 + 0.55, z0 + 1.45])
  f.candle(cx - 1, 1.16, z0 + 1)
  f.candle(cx + 1, 1.16, z0 + 1)
  f.plane(new MeshBasicMaterial({ map: reredosTexture() }), [cx, 3.3, z0 + 0.03], [6, 4.5], "+z")
  const glass = new MeshBasicMaterial({ map: archedWindowTexture() })
  f.plane(glass, [cx, 7.1, z0 + 0.04], [1.6, 2.6], "+z")

  // Clear glass windows down both sides
  for (let z = z0 + 5; z < z1 - 2; z += 4) {
    f.plane(glass, [x0 + 0.02, 4.6, z + 2], [1.5, 3.6], "+x")
    f.plane(glass, [x1 - 0.02, 4.6, z + 2], [1.5, 3.6], "-x")
  }

  // The pulpit and its sounding board
  const px = x0 + 1.8
  const pz = z0 + 5.4
  f.cylinder(oak, [px, pz], 0.2, [0, 1.6])
  f.cylinder(oak, [px, pz], 0.85, [1.6, 2.8], true)
  f.cylinder(oak, [px, pz], 1.0, [4.8, 5.0])

  // The font, by the door
  f.cylinder(white, [x0 + 2, z1 - 2], 0.25, [0, 0.9], true)
  f.cylinder(white, [x0 + 2, z1 - 2], 0.55, [0.9, 1.3])

  // A brass chandelier over the aisle
  const brass = new MeshBasicMaterial({ color: 0xc9a74a })
  for (const z of [z0 + 9, z0 + 17]) {
    f.box(brass, [cx - 0.02, cx + 0.02], [6.2, h], [z - 0.02, z + 0.02])
    f.cylinder(brass, [cx, z], 0.25, [5.8, 6.3])
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2
      f.candle(cx + Math.cos(angle) * 0.9, 5.9, z + Math.sin(angle) * 0.9)
    }
  }
  return () => {}
}

/**
 * A court in the Sessions House at the Old Bailey, rebuilt in 1774: the
 * Judge's bench under the King's arms and the Sword of Justice, the dock
 * with its iron spikes and the mirror above it, the witness box, the jury
 * box, and the counsel's table.
 */
export const buildOldBailey = (scene: Scene, spec: InteriorSpec): (() => void) => {
  buildShell(scene, spec, {
    wall: panellingTexture("#5a4632"),
    floor: new TextureLoader().load("assets/textures/wood.jpg"),
    floorTint: 0x7a5a3a,
    floorTile: 2,
    ceiling: plasterTexture("#e2dac6", 41),
  })
  const f = new Furnisher(scene)
  const { x0, x1, z0, z1 } = spec.floor
  const oak = shaded(0x4a2e18)
  const darkOak = shaded(0x2e1c0e)
  const baize = shaded(0x2a4a2a)
  const crimson = shaded(0x7a1a1a)
  const iron = shaded(0x2a2a2a)
  const cz = (z0 + z1) / 2

  // The street door
  f.box(shaded(0x2a2622), [x1 - 0.15, x1], [0, 3.4], [cz - 0.85, cz + 0.85])

  // The bench: a raised dais right across the far end, with the Judge's chair
  f.box(darkOak, [x0, x0 + 3.2], [0, 1.5], [cz - 5, cz + 5], true)
  f.box(oak, [x0 + 3.2, x0 + 3.6], [0, 2.6], [cz - 5, cz + 5], true)
  f.box(baize, [x0 + 2.6, x0 + 3.7], [2.6, 2.68], [cz - 5, cz + 5])
  f.box(crimson, [x0 + 0.4, x0 + 1.2], [1.5, 5.2], [cz - 0.8, cz + 0.8])
  f.plane(new MeshBasicMaterial({ map: royalArmsTexture() }), [x0 + 0.03, 5.6, cz], [2.2, 2.2], "+x")
  const sword = new MeshBasicMaterial({ map: swordTexture(), transparent: true })
  f.plane(sword, [x0 + 0.04, 4.4, cz + 2.4], [0.6, 2.4], "+x")
  // Papers and an inkstand on the bench
  f.box(new MeshBasicMaterial({ color: 0xf2ead6 }), [x0 + 3.0, x0 + 3.5], [2.68, 2.7], [cz - 1.4, cz - 0.6])
  f.box(iron, [x0 + 3.1, x0 + 3.4], [2.68, 2.85], [cz + 0.6, cz + 0.9])
  f.candle(x0 + 3.3, 2.68, cz - 2)
  f.candle(x0 + 3.3, 2.68, cz + 2)

  // The dock, with iron spikes along its rail, and the mirror above it,
  // which throws light on the prisoner's face so the jury can see it
  const dock: [number, number, number, number] = [x1 - 6.5, x1 - 4, z0 + 2.5, z0 + 6.5]
  const [dx0, dx1, dz0, dz1] = dock
  f.box(oak, [dx0, dx1], [0, 0.6], [dz0, dz1], true)
  f.box(oak, [dx0, dx0 + 0.15], [0.6, 1.9], [dz0, dz1])
  f.box(oak, [dx1 - 0.15, dx1], [0.6, 1.9], [dz0, dz1])
  f.box(oak, [dx0, dx1], [0.6, 1.9], [dz0, dz0 + 0.15])
  f.box(oak, [dx0, dx1], [0.6, 1.9], [dz1 - 0.15, dz1])
  for (let z = dz0 + 0.2; z < dz1; z += 0.35) {
    f.box(iron, [dx0 + 0.04, dx0 + 0.1], [1.9, 2.25], [z - 0.03, z + 0.03])
  }
  const mirror = new MeshBasicMaterial({ color: 0xdfe6ea })
  f.box(shaded(0xc9a74a), [dx0 - 1.2, dx0 - 1.1], [4.6, 6.0], [dz0 + 0.8, dz1 - 0.8])
  f.plane(mirror, [dx0 - 1.08, 5.3, (dz0 + dz1) / 2], [dz1 - dz0 - 1.8, 1.2], "+x")

  // The witness box, raised, to one side of the bench
  f.box(oak, [x0 + 4.4, x0 + 6.4], [0, 1.0], [z0 + 1.2, z0 + 3.4], true)
  f.box(oak, [x0 + 6.25, x0 + 6.4], [1.0, 2.0], [z0 + 1.2, z0 + 3.4])
  f.box(oak, [x0 + 4.4, x0 + 6.4], [1.0, 2.0], [z0 + 3.25, z0 + 3.4])

  // The jury box along the other wall: two rows of benches behind a rail
  f.box(oak, [x0 + 4.2, x1 - 3.4], [0, 0.4], [z1 - 2.6, z1 - 0.4], true)
  f.box(oak, [x0 + 4.2, x1 - 3.4], [0.4, 1.5], [z1 - 2.75, z1 - 2.6])
  f.box(darkOak, [x0 + 4.2, x1 - 3.4], [0.4, 1.0], [z1 - 0.9, z1 - 0.4])

  // The counsel's table, covered in green baize, with briefs and the evidence
  const top = table(f, [x0 + 5.2, x0 + 8.4], [cz - 1.0, cz + 1.0], 1.15, oak)
  f.box(baize, [x0 + 5.15, x0 + 8.45], [top, top + 0.02], [cz - 1.05, cz + 1.05])
  bookPile(f, x0 + 5.7, top, cz - 0.4, 2)
  f.box(new MeshBasicMaterial({ color: 0xf2ead6 }), [x0 + 6.4, x0 + 7.1], [top + 0.02, top + 0.04], [cz - 0.7, cz - 0.1])
  f.box(new MeshBasicMaterial({ color: 0xefe9da }), [x0 + 7.2, x0 + 7.9], [top + 0.02, top + 0.04], [cz + 0.2, cz + 0.8])

  // Tall windows, and a chandelier
  const glass = new MeshBasicMaterial({ map: archedWindowTexture() })
  for (const x of [x0 + 6, x0 + 10]) f.plane(glass, [x, 4.2, z0 + 0.02], [1.6, 3.6], "+z")
  const brass = new MeshBasicMaterial({ color: 0xc9a74a })
  f.box(brass, [cx(spec) - 0.02, cx(spec) + 0.02], [5.4, spec.height], [cz - 0.02, cz + 0.02])
  f.cylinder(brass, [cx(spec), cz], 0.25, [5.0, 5.5])
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2
    f.candle(cx(spec) + Math.cos(angle) * 0.9, 5.1, cz + Math.sin(angle) * 0.9)
  }
  return () => {}
}

const cx = (spec: InteriorSpec) => (spec.floor.x0 + spec.floor.x1) / 2

/** A white marble memorial tablet, lettered too small to read from the floor */
const memorialTexture = (seed: number) => {
  const canvas = document.createElement("canvas")
  canvas.width = 128
  canvas.height = 160
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "#3a3632"
  ctx.fillRect(0, 0, 128, 160)
  ctx.fillStyle = "#ece8de"
  ctx.fillRect(10, 26, 108, 120)
  ctx.beginPath()
  ctx.moveTo(4, 30)
  ctx.lineTo(64, 2)
  ctx.lineTo(124, 30)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = "#4a4640"
  for (let i = 0; i < 9; i++) {
    const width = 70 - ((i * 17 + seed * 23) % 34)
    ctx.fillRect(64 - width / 2, 40 + i * 11, width, 3)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** A hatchment: a diamond-shaped board bearing the arms of a parishioner who has died */
const hatchmentTexture = () => {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext("2d")!
  ctx.clearRect(0, 0, 128, 128)
  ctx.beginPath()
  ctx.moveTo(64, 2)
  ctx.lineTo(126, 64)
  ctx.lineTo(64, 126)
  ctx.lineTo(2, 64)
  ctx.closePath()
  ctx.fillStyle = "#111"
  ctx.fill()
  ctx.lineWidth = 6
  ctx.strokeStyle = "#c9a74a"
  ctx.stroke()
  ctx.fillStyle = "#7a1a1a"
  ctx.beginPath()
  ctx.moveTo(44, 40)
  ctx.lineTo(84, 40)
  ctx.lineTo(84, 70)
  ctx.quadraticCurveTo(84, 92, 64, 98)
  ctx.quadraticCurveTo(44, 92, 44, 70)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = "#d9b85a"
  ctx.fillRect(52, 56, 24, 6)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/**
 * St Dunstan-in-the-West: an old church that escaped the Great Fire. Stone
 * walls, a dark timber roof, octagonal piers, pointed windows of leaded
 * glass, box pews, a pulpit with its sounding board, hatchments and
 * marble memorials, and the Commandments under the east window.
 */
export const buildStDunstansInside = (scene: Scene, spec: InteriorSpec): (() => void) => {
  const loader = new TextureLoader()
  const stoneMap = loader.load("assets/textures/stone.png")
  stoneMap.colorSpace = SRGBColorSpace
  stoneMap.wrapS = stoneMap.wrapT = RepeatWrapping
  const timber = loader.load("assets/textures/wood.jpg")
  buildShell(scene, spec, {
    wall: stoneMap,
    floor: stoneMap,
    floorTint: 0x9a948a,
    floorTile: 3,
    ceiling: timber,
  })
  const f = new Furnisher(scene)
  const { x0, x1, z0, z1 } = spec.floor
  const h = spec.height
  const cz = (z0 + z1) / 2
  const oak = shaded(0x3a2414)
  const darkOak = shaded(0x24160c)
  const stoneMaterial = shaded(0xd8d2c4, stoneMap)

  // The street door
  f.box(shaded(0x3a2414), [x1 - 0.15, x1], [0, 4], [cz - 1.1, cz + 1.1])

  // The roof timbers: tie beams across, and a beam down the middle
  for (let x = x0 + 1.5; x < x1; x += 3) {
    f.box(darkOak, [x - 0.25, x + 0.25], [h - 0.6, h], [z0, z1])
  }
  f.box(darkOak, [x0, x1], [h - 0.7, h], [cz - 0.25, cz + 0.25])

  // Octagonal stone piers, dividing off the north aisle
  for (let x = x0 + 5; x < x1 - 3; x += 4) {
    f.cylinder(stoneMaterial, [x, z1 - 3.2], 0.42, [0, h - 0.6], true)
    f.box(stoneMaterial, [x - 0.55, x + 0.55], [h - 1.2, h - 0.9], [z1 - 3.75, z1 - 2.65])
  }

  // Pointed windows of leaded glass down both sides, and a great east window
  const glass = new MeshBasicMaterial({ map: gothicWindowTexture(), transparent: true })
  for (let x = x0 + 3.5; x < x1 - 2; x += 4.5) {
    f.plane(glass, [x, 4.6, z0 + 0.02], [1.8, 4.4], "+z")
    f.plane(glass, [x, 4.6, z1 - 0.02], [1.8, 4.4], "-z")
  }
  f.plane(glass, [x0 + 0.02, 6, cz], [3.2, 4.8], "+x")

  // The altar, its rail, and the Commandments boards
  f.box(oak, [x0 + 0.6, x0 + 1.4], [0, 1.1], [cz - 1.4, cz + 1.4], true)
  f.box(new MeshBasicMaterial({ color: 0x7a1a1a }), [x0 + 0.55, x0 + 1.45], [1.1, 1.16], [cz - 1.45, cz + 1.45])
  f.candle(x0 + 1, 1.16, cz - 0.9)
  f.candle(x0 + 1, 1.16, cz + 0.9)
  f.plane(new MeshBasicMaterial({ map: reredosTexture() }), [x0 + 0.03, 2.3, cz], [4.4, 3.3], "+x")
  f.box(oak, [x0 + 3, x0 + 3.2], [0, 1.0], [z0 + 0.6, cz - 0.6], true)
  f.box(oak, [x0 + 3, x0 + 3.2], [0, 1.0], [cz + 0.6, z1 - 3.8], true)

  // Box pews either side of the aisle up the middle
  for (let x = x0 + 5.2; x < x1 - 3.2; x += 2.2) {
    for (const [a, b] of [
      [z0 + 0.6, cz - 1],
      [cz + 1, z1 - 3.9],
    ] as const) {
      f.box(oak, [x, x + 1.7], [0, 1.3], [a, b], true)
      f.box(shaded(0x5a3a22), [x + 0.1, x + 1.6], [1.3, 1.31], [a + 0.1, b - 0.1])
    }
  }

  // The pulpit, with its sounding board, and the clerk's desk below it
  const px = x0 + 4
  const pz = z0 + 1.4
  f.box(oak, [px - 0.8, px + 0.6], [0, 1.2], [pz - 0.7, pz + 0.7], true)
  f.cylinder(oak, [px, pz], 0.2, [1.2, 2.2])
  f.cylinder(oak, [px, pz], 0.8, [2.2, 3.4])
  f.cylinder(darkOak, [px, pz], 1.0, [5.6, 5.8])

  // The font, by the door
  f.cylinder(stoneMaterial, [x1 - 2.2, z0 + 1.6], 0.28, [0, 0.9], true)
  f.cylinder(stoneMaterial, [x1 - 2.2, z0 + 1.6], 0.6, [0.9, 1.35])

  // Memorials on the walls, and the hatchments of the dead above them
  for (const [i, x] of [x0 + 6, x0 + 10.5, x0 + 15].entries()) {
    f.plane(new MeshBasicMaterial({ map: memorialTexture(i) }), [x + 2.2, 2.7, z0 + 0.03], [1.0, 1.25], "+z")
  }
  const hatchment = new MeshBasicMaterial({ map: hatchmentTexture(), transparent: true })
  for (const x of [x0 + 8, x0 + 17]) {
    f.plane(hatchment, [x, 6.4, z0 + 0.04], [1.4, 1.4], "+z")
  }

  // Two brass chandeliers over the aisle
  const brass = new MeshBasicMaterial({ color: 0xc9a74a })
  for (const x of [x0 + 8, x0 + 15]) {
    f.box(brass, [x - 0.02, x + 0.02], [5.6, h - 0.7], [cz - 0.02, cz + 0.02])
    f.cylinder(brass, [x, cz], 0.25, [5.2, 5.7])
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2
      f.candle(x + Math.cos(angle) * 0.9, 5.3, cz + Math.sin(angle) * 0.9)
    }
  }
  return () => {}
}

/** Builds each room's furniture; returns its per-frame update */
export const roomBuilders: Record<InteriorKey, (scene: Scene, spec: InteriorSpec) => () => void> = {
  johnsonsHouse: buildJohnsonsParlour,
  cheshireCheese: buildCheshireCheese,
  bookseller: buildBookseller,
  coffeeHouse: buildCoffeeHouse,
  printer: buildPrinter,
  stBrides: buildStBridesInside,
  oldBailey: buildOldBailey,
  stDunstans: buildStDunstansInside,
}
