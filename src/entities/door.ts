import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  type Camera,
  type Scene,
} from "three"
import { createSignTexture } from "../art/placeholders"
import { angleFor } from "./landmarks"
import type { Edge } from "../levels/fleetStreet"

const canvasTexture = (canvas: HTMLCanvasElement) => {
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** Bright light seen through an open door: candlelight, or daylight from inside */
const doorwayTexture = (stops: [string, string, string]) => {
  const canvas = document.createElement("canvas")
  canvas.width = 64
  canvas.height = 128
  const ctx = canvas.getContext("2d")!
  const gradient = ctx.createLinearGradient(0, 0, 0, 128)
  gradient.addColorStop(0, stops[0])
  gradient.addColorStop(0.55, stops[1])
  gradient.addColorStop(1, stops[2])
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 128)
  return canvasTexture(canvas)
}
const CANDLELIGHT: [string, string, string] = ["#ffb040", "#ffe08a", "#fff6d0"]
const DAYLIGHT: [string, string, string] = ["#dfe8ee", "#f4f6f2", "#ffffff"]

/** A soft round glow, bright in the middle */
const glowTexture = (rgb: string) => {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext("2d")!
  const gradient = ctx.createRadialGradient(64, 64, 2, 64, 64, 62)
  gradient.addColorStop(0, `rgba(${rgb}, 0.9)`)
  gradient.addColorStop(0.35, `rgba(${rgb}, 0.45)`)
  gradient.addColorStop(1, `rgba(${rgb}, 0)`)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return canvasTexture(canvas)
}
const WARM = "255, 200, 90"
const PALE = "235, 240, 255"

/**
 * A big soft glow around a doorway. Beyond a certain distance it stops
 * getting smaller, so a door you can go through shows up from down the
 * street. Hidden by anything in front of it.
 * @returns Its per-frame update
 */
const addHalo = (
  scene: Scene,
  camera: Camera,
  [x, y, z]: [number, number, number],
  size: number,
  rgb: string
): ((pulse: number) => void) => {
  const halo = new Sprite(
    new SpriteMaterial({
      map: glowTexture(rgb),
      blending: AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  )
  halo.position.set(x, y, z)
  scene.add(halo)
  return (pulse) => {
    const grow = Math.max(1, halo.position.distanceTo(camera.position) / 18)
    const s = size * grow * (0.92 + 0.08 * pulse)
    halo.scale.set(s, s * 1.25, 1)
    halo.material.opacity = 0.75 + 0.25 * pulse
  }
}

/** A pool of light on the floor */
const addLightPool = (scene: Scene, x: number, z: number, size: number, rgb: string): MeshBasicMaterial => {
  const material = new MeshBasicMaterial({
    map: glowTexture(rgb),
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    fog: false,
  })
  const pool = new Mesh(new PlaneGeometry(size, size), material)
  pool.rotation.x = -Math.PI / 2
  pool.position.set(x, 0.53, z)
  scene.add(pool)
  return material
}

/** A slow, gentle swell of light, from 0 to 1 and back. Nothing flashes. */
const pulseNow = (phase: number) => 0.5 + 0.5 * Math.sin(performance.now() / 700 + phase)

const offset = (facing: Edge, distance: number) =>
  ({ "+x": [distance, 0], "-x": [-distance, 0], "+z": [0, distance], "-z": [0, -distance] })[facing]

/**
 * A street door that can be gone through: flung open, blazing with light
 * from within, a lit lantern either side, a glow about it that can be seen
 * from down the street, and light spilling across the cobbles.
 * @param at - The point on the wall where the door is
 * @param facing - The direction the door faces, out into the street
 * @returns Its per-frame update
 */
export const buildDoor = (
  scene: Scene,
  camera: Camera,
  at: { x: number; z: number },
  facing: Edge,
  {
    colour = 0x23301f,
    number,
    sign,
    scale = 1,
  }: { colour?: number; number?: string; sign?: string; scale?: number } = {}
): (() => void) => {
  // Built facing +x from a wall at x = 0, then turned to face the street
  const door = new Group()
  door.position.set(at.x, 0, at.z)
  door.rotation.y = angleFor(facing)
  door.scale.setScalar(scale)
  door.position.y = 0.5 * (1 - scale) // keep the step on the cobbles
  const box = (
    material: MeshBasicMaterial,
    [x, y, z]: [number, number, number],
    [w, h, d]: [number, number, number]
  ) => {
    const mesh = new Mesh(new BoxGeometry(w, h, d), material)
    mesh.position.set(x, y, z)
    door.add(mesh)
    return mesh
  }

  const paint = new MeshBasicMaterial({ color: colour })
  const white = new MeshBasicMaterial({ color: 0xf4efe2 })
  box(white, [0.5, 0.6, 0], [1, 0.2, 2.6]) // the step
  box(white, [0.12, 2.5, 0], [0.24, 4, 2.4]) // the door case

  // The doorway, blazing with light
  const glow = new MeshBasicMaterial({ map: doorwayTexture(CANDLELIGHT), fog: false })
  const doorway = new Mesh(new PlaneGeometry(1.7, 3.4), glow)
  doorway.rotation.y = Math.PI / 2
  doorway.position.set(0.25, 2.35, 0)
  door.add(doorway)

  // The door itself, swung open into the house: just its edge shows
  box(paint, [0.27, 2.35, 0.72], [0.06, 3.4, 0.26])

  // A lantern on an iron bracket either side
  const iron = new MeshBasicMaterial({ color: 0x1c1a18 })
  const flame = new MeshBasicMaterial({ color: 0xffd878, fog: false })
  for (const side of [-1, 1]) {
    box(iron, [0.35, 3.9, side * 1.55], [0.7, 0.08, 0.08])
    box(iron, [0.7, 3.55, side * 1.55], [0.4, 0.08, 0.4])
    box(flame, [0.7, 3.25, side * 1.55], [0.32, 0.5, 0.32])
    box(iron, [0.7, 2.98, side * 1.55], [0.4, 0.06, 0.4])
  }

  if (number) {
    const plate = new Mesh(
      new PlaneGeometry(0.9, 0.45),
      new MeshBasicMaterial({
        map: createSignTexture(number, { background: "#23301f", width: 256, height: 128 }),
      })
    )
    plate.rotation.y = Math.PI / 2
    plate.position.set(0.26, 4.35, 0)
    door.add(plate)
  }
  if (sign) {
    const board = new Mesh(
      new PlaneGeometry(3, 0.6),
      new MeshBasicMaterial({
        map: createSignTexture(sign, { background: "#2a2622", text: "#e8dcc0", width: 768, height: 154 }),
        side: DoubleSide,
      })
    )
    board.rotation.y = Math.PI / 2
    board.position.set(0.26, 5, 0)
    door.add(board)
  }
  scene.add(door)

  // In world space: the glow about the doorway, the lantern glows, and the
  // light on the cobbles
  const world = (along: number, side: number): [number, number] => {
    const [ox, oz] = offset(facing, along * scale)
    // "side" runs along the wall: perpendicular to the way the door faces
    const [sx, sz] = facing === "+x" || facing === "-x" ? [0, side * scale] : [side * scale, 0]
    return [at.x + ox + sx, at.z + oz + sz]
  }
  const [hx, hz] = world(0.6, 0)
  const halo = addHalo(scene, camera, [hx, 2.5 * scale, hz], 5.5 * scale, WARM)
  const lanterns = [-1, 1].map((side) => {
    const [lx, lz] = world(0.75, side * 1.55)
    return addHalo(scene, camera, [lx, 3.25 * scale + 0.5 * (1 - scale), lz], 1.4 * scale, WARM)
  })
  const [px, pz] = world(2.2, 0)
  const pool = addLightPool(scene, px, pz, 5.5 * scale, WARM)

  const phase = Math.random() * Math.PI * 2
  return () => {
    const pulse = pulseNow(phase)
    glow.color.setScalar(0.88 + 0.12 * pulse)
    pool.opacity = 0.7 + 0.3 * pulse
    halo(pulse)
    for (const lantern of lanterns) lantern(pulse)
  }
}

/**
 * The way out of a room: the door stands open on to the bright street,
 * with a glow about it and light on the floor.
 * @param wall - The point on the wall where the door is
 * @param facing - The direction the door faces, into the room
 * @returns Its per-frame update
 */
export const buildWayOut = (
  scene: Scene,
  camera: Camera,
  wall: { x: number; z: number },
  facing: Edge,
  size = 1
): (() => void) => {
  const [ox, oz] = offset(facing, 0.18)
  const light = new MeshBasicMaterial({ map: doorwayTexture(DAYLIGHT), fog: false })
  const doorway = new Mesh(new PlaneGeometry(1.7 * size, 3.4 * size), light)
  doorway.rotation.y = angleFor(facing) + Math.PI / 2
  doorway.position.set(wall.x + ox, 0.5 + 1.7 * size, wall.z + oz)
  scene.add(doorway)

  const [hx, hz] = offset(facing, 0.5)
  const halo = addHalo(scene, camera, [wall.x + hx, 0.5 + 1.8 * size, wall.z + hz], 3.6 * size, PALE)
  const [px, pz] = offset(facing, 1.6)
  const pool = addLightPool(scene, wall.x + px, wall.z + pz, 3.6, PALE)
  const phase = Math.random() * Math.PI * 2
  return () => {
    const pulse = pulseNow(phase)
    pool.opacity = 0.6 + 0.3 * pulse
    halo(pulse)
  }
}
