import {
  AdditiveBlending,
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  BackSide,
  Mesh,
  MeshBasicMaterial,
  Path,
  PlaneGeometry,
  RepeatWrapping,
  RingGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  TextureLoader,
  TorusGeometry,
  type BufferGeometry,
  type Material,
  type Scene,
  type Texture,
} from "three"
import { Platform } from "./platform"
import { obstacles } from "../constants/environment"
import { Furnisher, shaded } from "./rooms"
import { archedWindowTexture, chequerTexture } from "../art/interiorTextures"
import { stPaulsPlan, type InteriorSpec } from "../levels/fleetStreet"

const FLOOR = 0.5
/** Width and height of one repeat of the Portland stone texture, in yards */
const ASHLAR = { width: 4.5, height: 4.5 / (1454 / 976) }

const canvas = (width: number, height: number) => {
  const element = document.createElement("canvas")
  element.width = width
  element.height = height
  return { element, ctx: element.getContext("2d")! }
}

const srgb = (element: HTMLCanvasElement, repeat = false) => {
  const texture = new CanvasTexture(element)
  texture.colorSpace = SRGBColorSpace
  if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping
  return texture
}

const scaleUvs = (geometry: BufferGeometry, x: number, y: number) => {
  const uv = geometry.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * x, uv.getY(i) * y)
}

/**
 * Sir James Thornhill's paintings in the dome: eight scenes from the life of
 * St Paul in browns and greys, made to look like carved stone, in gilded
 * frames between painted pilasters. The top of the image is the lantern.
 */
const thornhillTexture = () => {
  const { element, ctx } = canvas(2048, 512)
  ctx.fillStyle = "#e9dfc6"
  ctx.fillRect(0, 0, 2048, 512)
  // The lantern opening at the top, bright
  const sky = ctx.createLinearGradient(0, 0, 0, 120)
  sky.addColorStop(0, "#fffef6")
  sky.addColorStop(1, "#e9dfc6")
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 2048, 120)
  // Coffering ribs running up the dome
  ctx.strokeStyle = "#b8a882"
  ctx.lineWidth = 6
  for (let x = 0; x < 2048; x += 256) {
    ctx.beginPath()
    ctx.moveTo(x, 120)
    ctx.lineTo(x, 512)
    ctx.stroke()
  }
  for (let i = 0; i < 8; i++) {
    const x = i * 256 + 28
    const top = 160
    const w = 200
    const h = 320
    // Gilded frame, with a round head
    ctx.fillStyle = "#c9a74a"
    ctx.beginPath()
    ctx.moveTo(x - 8, top + h + 8)
    ctx.lineTo(x - 8, top + w / 2)
    ctx.arc(x + w / 2, top + w / 2, w / 2 + 8, Math.PI, 0)
    ctx.lineTo(x + w + 8, top + h + 8)
    ctx.closePath()
    ctx.fill()
    // The scene, in brown monochrome
    const scene = ctx.createLinearGradient(0, top, 0, top + h)
    scene.addColorStop(0, "#a8916a")
    scene.addColorStop(1, "#6e5838")
    ctx.fillStyle = scene
    ctx.beginPath()
    ctx.moveTo(x, top + h)
    ctx.lineTo(x, top + w / 2)
    ctx.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0)
    ctx.lineTo(x + w, top + h)
    ctx.closePath()
    ctx.fill()
    // Figures: a crowd, and St Paul raised above them
    ctx.fillStyle = "#4e3c24"
    for (let f = 0; f < 5; f++) {
      const fx = x + 30 + f * 36 + ((i * 13 + f * 7) % 12)
      const fy = top + h - 30 - ((f * 17 + i * 5) % 30)
      ctx.beginPath()
      ctx.arc(fx, fy - 70, 11, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(fx - 16, fy)
      ctx.quadraticCurveTo(fx, fy - 80, fx + 16, fy)
      ctx.fill()
    }
    ctx.fillStyle = "#3e2e18"
    const px = x + w / 2
    ctx.beginPath()
    ctx.arc(px, top + 108, 13, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(px - 20, top + 210)
    ctx.quadraticCurveTo(px, top + 100, px + 20, top + 210)
    ctx.fill()
    ctx.fillRect(px + 14, top + 124, 40, 6) // his outstretched arm
  }
  return srgb(element)
}

/** The drum below the dome: pilasters, with tall bright windows between them */
const drumTexture = () => {
  const { element, ctx } = canvas(256, 256)
  ctx.fillStyle = "#e6dcc8"
  ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = "#d4c8ae"
  ctx.fillRect(0, 0, 40, 256)
  ctx.fillRect(216, 0, 40, 256)
  ctx.fillStyle = "#c9a74a"
  ctx.fillRect(0, 0, 256, 14)
  ctx.fillRect(0, 242, 256, 14)
  const glass = ctx.createLinearGradient(0, 40, 0, 230)
  glass.addColorStop(0, "#ffffff")
  glass.addColorStop(1, "#dfe6ea")
  ctx.fillStyle = glass
  ctx.beginPath()
  ctx.moveTo(78, 230)
  ctx.lineTo(78, 90)
  ctx.arc(128, 90, 50, Math.PI, 0)
  ctx.lineTo(178, 230)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = "#9a9080"
  ctx.lineWidth = 3
  for (let y = 70; y < 230; y += 26) {
    ctx.beginPath()
    ctx.moveTo(78, y)
    ctx.lineTo(178, y)
    ctx.stroke()
  }
  const texture = srgb(element, true)
  return texture
}

/** The pattern in the marble floor under the dome: a great star of brass and black */
const compassTexture = () => {
  const { element, ctx } = canvas(512, 512)
  ctx.clearRect(0, 0, 512, 512)
  ctx.fillStyle = "#ece6d8"
  ctx.beginPath()
  ctx.arc(256, 256, 252, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = 10
  ctx.strokeStyle = "#2a2826"
  ctx.stroke()
  for (const [points, radius, colour] of [
    [16, 230, "#2a2826"],
    [8, 220, "#b8923a"],
  ] as const) {
    ctx.fillStyle = colour
    ctx.beginPath()
    for (let i = 0; i <= points * 2; i++) {
      const angle = (i / (points * 2)) * Math.PI * 2
      const r = i % 2 === 0 ? radius : radius * 0.28
      ctx.lineTo(256 + Math.cos(angle) * r, 256 + Math.sin(angle) * r)
    }
    ctx.fill()
  }
  ctx.fillStyle = "#2a2826"
  ctx.beginPath()
  ctx.arc(256, 256, 34, 0, Math.PI * 2)
  ctx.fill()
  return srgb(element)
}

/** The organ's case: towers of gilded pipes in carved dark oak */
const organTexture = () => {
  const { element, ctx } = canvas(512, 384)
  ctx.fillStyle = "#2e1c0e"
  ctx.fillRect(0, 0, 512, 384)
  const tower = (x: number, width: number, top: number) => {
    ctx.fillStyle = "#1e1208"
    ctx.fillRect(x - 6, top - 20, width + 12, 384 - top + 20)
    for (let px = x; px < x + width; px += 14) {
      const length = 384 - top - 40 - Math.abs(px - (x + width / 2)) * 0.6
      const pipe = ctx.createLinearGradient(px, 0, px + 11, 0)
      pipe.addColorStop(0, "#8a6a20")
      pipe.addColorStop(0.5, "#f2d276")
      pipe.addColorStop(1, "#8a6a20")
      ctx.fillStyle = pipe
      ctx.fillRect(px, 384 - 30 - length, 11, length)
      ctx.beginPath()
      ctx.moveTo(px, 384 - 30)
      ctx.lineTo(px + 5.5, 384 - 18)
      ctx.lineTo(px + 11, 384 - 30)
      ctx.fill()
    }
    ctx.fillStyle = "#c9a74a"
    ctx.fillRect(x - 6, top - 26, width + 12, 8)
  }
  tower(24, 110, 40)
  tower(190, 132, 10)
  tower(378, 110, 40)
  return srgb(element)
}

/** A soft glow, for the light falling through the lantern */
const glowTexture = () => {
  const { element, ctx } = canvas(128, 128)
  const gradient = ctx.createRadialGradient(64, 64, 2, 64, 64, 62)
  gradient.addColorStop(0, "rgba(255, 252, 235, 1)")
  gradient.addColorStop(0.4, "rgba(255, 245, 210, 0.45)")
  gradient.addColorStop(1, "rgba(255, 240, 200, 0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return srgb(element)
}

/**
 * St Paul's Cathedral, inside: vast, pale and light. A long nave lined with
 * great piers and arches under saucer domes, the transepts, the dome over
 * the crossing with Thornhill's paintings and the Whispering Gallery (with a
 * stair up to it), the organ on its screen, the carved stalls of the quire,
 * and the altar in the apse. In 1775 there are no monuments yet.
 */
export const buildStPaulsInside = (scene: Scene, _spec: InteriorSpec): (() => void) => {
  const plan = stPaulsPlan
  const { origin } = plan
  const W = (lx: number) => origin.x + lx
  const Z = (lz: number) => origin.z + lz
  const H = plan.wallHeight
  const n = plan.naveHalf
  const t = plan.transeptHalf
  const { z0: cz0, z1: cz1, centre: cc } = plan.crossing
  const east = plan.quireEnd

  const loader = new TextureLoader()
  const ashlar = loader.load("assets/textures/stone-wall.png")
  ashlar.colorSpace = SRGBColorSpace
  ashlar.wrapS = ashlar.wrapT = RepeatWrapping
  const stoneWall = new MeshBasicMaterial({ map: ashlar, color: 0xf2ede2 })
  const stoneShade = new MeshBasicMaterial({ map: ashlar, color: 0xd8d1c2 })
  const chequer = chequerTexture()
  const floorMaterial = new MeshBasicMaterial({ map: chequer })
  const gold = new MeshBasicMaterial({ color: 0xd4af37 })
  const ceilingWhite = new MeshBasicMaterial({ color: 0xf4efe4, side: DoubleSide })
  const f = new Furnisher(scene)

  const add = (geometry: BufferGeometry, material: Material, [x, y, z]: [number, number, number]) => {
    const mesh = new Mesh(geometry, material)
    mesh.position.set(x, y, z)
    scene.add(mesh)
    return mesh
  }

  // ── Floors, and what you can walk on ──
  /**
   * Sets a flat floor's texture from where it is in the church, so the
   * marble squares line up from one piece of floor to the next.
   * The geometry is in its own XY plane, centred at (cx, cz), before it is
   * laid flat (which turns its y into -z).
   */
  const worldUvs = (geometry: BufferGeometry, cx: number, cz: number) => {
    const position = geometry.attributes.position
    const uv = geometry.attributes.uv
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (cx + position.getX(i)) / 3, -(cz - position.getY(i)) / 3)
    }
  }
  const walkOn = (x0: number, x1: number, z0: number, z1: number) => {
    const walk = new Platform(scene, {
      x: W((x0 + x1) / 2),
      y: 0,
      z: Z((z0 + z1) / 2),
      width: x1 - x0 - 1,
      depth: z1 - z0 - 1,
      texture: chequer,
    })
    walk.mesh.visible = false
  }
  const floorRect = (x0: number, x1: number, z0: number, z1: number) => {
    const geometry = new PlaneGeometry(x1 - x0, z1 - z0)
    worldUvs(geometry, (x0 + x1) / 2, (z0 + z1) / 2)
    const floor = add(geometry, floorMaterial, [W((x0 + x1) / 2), FLOOR, Z((z0 + z1) / 2)])
    floor.rotation.x = -Math.PI / 2
  }
  // The floor is laid in pieces that don't overlap, so none of them flicker
  floorRect(-n, n, east, 0) // nave, crossing and quire
  floorRect(-t, -n, cz0, cz1) // north transept
  floorRect(n, t, cz0, cz1) // south transept
  const apseHalf = new CircleGeometry(n, 32, 0, Math.PI) // the half beyond the quire
  worldUvs(apseHalf, 0, east)
  const apseFloor = add(apseHalf, floorMaterial, [W(0), FLOOR, Z(east)])
  apseFloor.rotation.x = -Math.PI / 2
  // What you can walk on: these may overlap, as nobody sees them
  walkOn(-n, n, east, 0)
  walkOn(-t, t, cz0, cz1)
  walkOn(-n + 4, n - 4, east - n + 3, east + 1)
  const compass = add(
    new CircleGeometry(9, 48),
    new MeshBasicMaterial({ map: compassTexture(), transparent: true }),
    [W(0), FLOOR + 0.04, Z(cc)]
  )
  compass.rotation.x = -Math.PI / 2
  compass.material.polygonOffset = true
  compass.material.polygonOffsetFactor = -2

  // ── Walls of Portland stone ──
  const wall = (x0: number, z0: number, x1: number, z1: number, facing: "+x" | "-x" | "+z" | "-z") => {
    const length = Math.hypot(x1 - x0, z1 - z0)
    const geometry = new PlaneGeometry(length, H)
    scaleUvs(geometry, length / ASHLAR.width, H / ASHLAR.height)
    const mesh = add(geometry, stoneWall, [W((x0 + x1) / 2), FLOOR + H / 2, Z((z0 + z1) / 2)])
    mesh.rotation.y = { "+z": 0, "+x": Math.PI / 2, "-z": Math.PI, "-x": -Math.PI / 2 }[facing]
  }
  wall(-n, 0, n, 0, "-z") // the west wall, with the great door
  wall(-n, 0, -n, cz1, "+x")
  wall(n, 0, n, cz1, "-x")
  wall(-t, cz1, -n, cz1, "-z")
  wall(n, cz1, t, cz1, "-z")
  wall(-t, cz1, -t, cz0, "+x")
  wall(t, cz1, t, cz0, "-x")
  wall(-t, cz0, -n, cz0, "+z")
  wall(n, cz0, t, cz0, "+z")
  wall(-n, cz0, -n, east, "+x")
  wall(n, cz0, n, east, "-x")
  // The apse, curving round behind the altar
  const apse = new CylinderGeometry(n, n, H, 32, 1, true, Math.PI / 2, Math.PI)
  scaleUvs(apse, (Math.PI * n) / ASHLAR.width, H / ASHLAR.height)
  add(apse, new MeshBasicMaterial({ map: ashlar, color: 0xf2ede2, side: BackSide }), [W(0), FLOOR + H / 2, Z(east)])

  // ── Piers and arches down the nave and quire ──
  const pierXs = [-n + 6, n - 6]
  const bays = (from: number, to: number) => {
    const zs: number[] = []
    for (let z = from; z > to; z -= 12) zs.push(z)
    return zs
  }
  const archRows = [bays(-6, cz1 + 4), bays(cz0 - 6, east + 2)]
  for (const zs of archRows) {
    for (const x of pierXs) {
      for (const z of zs) {
        f.box(stoneShade, [W(x - 1.4), W(x + 1.4)], [0, 15], [Z(z - 1.4), Z(z + 1.4)], true)
        f.box(gold, [W(x - 1.5), W(x + 1.5)], [15, 15.3], [Z(z - 1.5), Z(z + 1.5)])
      }
      for (let i = 0; i < zs.length - 1; i++) {
        const mid = (zs[i] + zs[i + 1]) / 2
        const arch = new RingGeometry(4.6, 6, 24, 1, 0, Math.PI)
        const mesh = add(arch, new MeshBasicMaterial({ map: ashlar, color: 0xe8e1d2, side: DoubleSide }), [
          W(x),
          FLOOR + 15.3,
          Z(mid),
        ])
        mesh.rotation.y = Math.PI / 2
      }
    }
  }

  // ── High windows, with light coming through ──
  const glass = new MeshBasicMaterial({ map: archedWindowTexture(), fog: false })
  for (const zs of archRows) {
    for (const z of zs) {
      f.plane(glass, [W(-n + 0.03), 17.5, Z(z - 6)], [3, 5.5], "+x")
      f.plane(glass, [W(n - 0.03), 17.5, Z(z - 6)], [3, 5.5], "-x")
    }
  }
  for (const x of [-t + 0.03, t - 0.03]) {
    f.plane(glass, [W(x), 12, Z(cc)], [5, 10], x < 0 ? "+x" : "-x")
  }
  f.plane(glass, [W(0), 15, Z(-0.03)], [6, 9], "-z")
  // East windows, round the apse
  for (const angle of [-0.6, 0, 0.6]) {
    const x = Math.sin(angle) * (n - 0.05)
    const z = east - Math.cos(angle) * (n - 0.05)
    const window = add(new PlaneGeometry(3, 7), glass, [W(x), FLOOR + 13, Z(z)])
    window.rotation.y = -angle
  }

  // ── Ceilings, with saucer domes picked out in gold ──
  const ceiling = (x0: number, x1: number, z0: number, z1: number) => {
    const mesh = add(new PlaneGeometry(x1 - x0, z1 - z0), ceilingWhite, [W((x0 + x1) / 2), FLOOR + H, Z((z0 + z1) / 2)])
    mesh.rotation.x = Math.PI / 2
  }
  ceiling(-n, n, cz1, 0)
  ceiling(-n, n, east, cz0)
  ceiling(-t, -n, cz0, cz1)
  ceiling(n, t, cz0, cz1)
  // A half-dome over the apse
  add(
    new SphereGeometry(n, 32, 12, Math.PI, Math.PI, 0, Math.PI / 2),
    new MeshBasicMaterial({ color: 0xf4efe4, side: BackSide }),
    [W(0), FLOOR + H, Z(east)]
  )
  for (const z of [-12, -28, -44, -96, -110]) {
    const saucer = add(new CircleGeometry(6, 32), new MeshBasicMaterial({ color: 0xfbf8f0, side: DoubleSide }), [
      W(0),
      FLOOR + H - 0.05,
      Z(z),
    ])
    saucer.rotation.x = Math.PI / 2
    const rim = add(new RingGeometry(6, 6.5, 32), new MeshBasicMaterial({ color: 0xd4af37, side: DoubleSide }), [
      W(0),
      FLOOR + H - 0.06,
      Z(z),
    ])
    rim.rotation.x = Math.PI / 2
  }
  // Over the crossing: a square ceiling with a round hole for the dome
  const square = new Shape()
  square.moveTo(-n, -n)
  square.lineTo(n, -n)
  square.lineTo(n, n)
  square.lineTo(-n, n)
  square.closePath()
  const hole = new Path()
  hole.absarc(0, 0, plan.dome.radius, 0, Math.PI * 2, true)
  square.holes.push(hole)
  const pendentives = add(new ShapeGeometry(square, 48), ceilingWhite, [W(0), FLOOR + H, Z(cc)])
  pendentives.rotation.x = Math.PI / 2

  // ── The dome ──
  const r = plan.dome.radius
  const galleryTop = plan.gallery.top
  const drumHeight = 11
  const drumTex = drumTexture()
  drumTex.repeat.set(16, 1)
  add(
    new CylinderGeometry(r, r, drumHeight, 64, 1, true),
    new MeshBasicMaterial({ map: drumTex, side: BackSide, fog: false }),
    [W(0), galleryTop + drumHeight / 2, Z(cc)]
  )
  add(
    new SphereGeometry(r, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2),
    new MeshBasicMaterial({ map: thornhillTexture(), side: BackSide, fog: false }),
    [W(0), galleryTop + drumHeight, Z(cc)]
  )
  // The lantern's opening, bright, and the light falling from it
  const oculus = add(new CircleGeometry(2.6, 32), new MeshBasicMaterial({ color: 0xffffff, fog: false }), [
    W(0),
    galleryTop + drumHeight + r - 0.15,
    Z(cc),
  ])
  oculus.rotation.x = Math.PI / 2
  const shaft = new Mesh(
    new CylinderGeometry(2.4, 7, galleryTop + drumHeight + r - 1, 32, 1, true),
    new MeshBasicMaterial({
      color: 0xfff6dc,
      transparent: true,
      opacity: 0.07,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
      fog: false,
    })
  )
  shaft.position.set(W(0), FLOOR + (galleryTop + drumHeight + r - 1) / 2, Z(cc))
  scene.add(shaft)
  const glow = new Sprite(
    new SpriteMaterial({ map: glowTexture(), blending: AdditiveBlending, depthWrite: false, fog: false })
  )
  glow.scale.set(14, 14, 1)
  glow.position.set(W(0), galleryTop + drumHeight + r - 2, Z(cc))
  scene.add(glow)

  // ── The Whispering Gallery, round the foot of the drum ──
  const { radius: gr } = plan.gallery
  const ring = add(
    new RingGeometry(gr - 1.4, r, 96),
    new MeshBasicMaterial({ map: ashlar, color: 0xe2dbcc, side: DoubleSide }),
    [W(0), galleryTop, Z(cc)]
  )
  ring.rotation.x = -Math.PI / 2
  const rail = add(new TorusGeometry(gr - 1.4, 0.07, 6, 96), new MeshBasicMaterial({ color: 0x1c1a18 }), [
    W(0),
    FLOOR + galleryTop + 0.65,
    Z(cc),
  ])
  rail.rotation.x = Math.PI / 2
  for (let i = 0; i < 96; i++) {
    const angle = (i / 96) * Math.PI * 2
    f.box(
      new MeshBasicMaterial({ color: 0x1c1a18 }),
      [W(Math.cos(angle) * (gr - 1.4)) - 0.03, W(Math.cos(angle) * (gr - 1.4)) + 0.03],
      [galleryTop - 0.5, galleryTop + 0.65],
      [Z(cc + Math.sin(angle) * (gr - 1.4)) - 0.03, Z(cc + Math.sin(angle) * (gr - 1.4)) + 0.03]
    )
  }
  // The railing stops you walking off into the crossing, though you can jump over it
  for (let i = 0; i < 96; i++) {
    const angle = (i / 96) * Math.PI * 2
    const x = W(Math.cos(angle) * (gr - 1.75))
    const z = Z(cc + Math.sin(angle) * (gr - 1.75))
    // Only while standing on the gallery: you can jump over it and down to the floor
    obstacles.push({ x0: x - 0.55, x1: x + 0.55, z0: z - 0.55, z1: z + 0.55, y0: galleryTop - 1, y1: galleryTop + 0.6 })
  }
  // And the wall of the drum on the outside, except where the stair comes up
  const stairAngle = Math.atan2(plan.stair.z - cc, plan.stair.x)
  for (let i = 0; i < 96; i++) {
    const angle = (i / 96) * Math.PI * 2
    const fromStair = Math.abs(Math.atan2(Math.sin(angle - stairAngle), Math.cos(angle - stairAngle)))
    if (fromStair * (r + 0.7) < 1.3) continue // just the width of the landing
    const x = W(Math.cos(angle) * (r + 0.7))
    const z = Z(cc + Math.sin(angle) * (r + 0.7))
    obstacles.push({ x0: x - 0.6, x1: x + 0.6, z0: z - 0.6, z1: z + 0.6, y0: galleryTop - 1 })
  }
  // What you walk on up there: small squares all the way round
  const walkway = (x: number, z: number, size: number, y: number, visible = false, texture: Texture = chequer) => {
    const platform = new Platform(scene, { x: W(x), y, z: Z(z), width: size, depth: size, texture })
    platform.mesh.visible = visible
    return platform
  }
  // (two rings, so the walkway reaches right from the railing to the wall)
  for (const radius of [gr - 1, gr + 0.4]) {
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2
      walkway(Math.cos(angle) * radius, cc + Math.sin(angle) * radius, 1.8, galleryTop - 0.5)
    }
  }

  // ── The stair up to the gallery: stone steps winding round a column ──
  const { stair } = plan
  f.cylinder(stoneShade, [W(stair.x), Z(stair.z)], 0.9, [0, galleryTop + 1], true)
  // The direction from the stair towards the middle of the dome
  const end = Math.atan2(cc - stair.z, -stair.x)
  const rise = (galleryTop - 1.5) / (stair.steps - 1)
  let last = { x: 0, z: 0 }
  for (let i = 0; i < stair.steps; i++) {
    const angle = end - (stair.steps - 1 - i) * 0.5
    const x = stair.x + Math.cos(angle) * stair.radius
    const z = stair.z + Math.sin(angle) * stair.radius
    walkway(x, z, 2, 1 + i * rise, true, ashlar)
    last = { x, z }
  }
  // A landing from the top step to the gallery
  const galleryEdge = { x: -Math.cos(end) * (gr - 0.3), z: cc - Math.sin(end) * (gr - 0.3) }
  const landing = { x: (last.x + galleryEdge.x) / 2, z: (last.z + galleryEdge.z) / 2 }
  const bridge = Math.hypot(galleryEdge.x - last.x, galleryEdge.z - last.z)
  walkway(landing.x, landing.z, Math.max(2.4, bridge * 0.9), galleryTop - 0.5, true, ashlar)
  // Railings either side of the landing, out beyond the gallery wall
  const along = { x: (last.x - galleryEdge.x) / bridge, z: (last.z - galleryEdge.z) / bridge }
  const across = { x: -along.z, z: along.x }
  for (let d = 0; d <= bridge + 1.2; d += 0.4) {
    for (const side of [-1, 1]) {
      const lx = galleryEdge.x + along.x * d + across.x * side * 1.5
      const lz = galleryEdge.z + along.z * d + across.z * side * 1.5
      if (Math.hypot(lx, lz - cc) < r + 0.1) continue // the gallery itself stays open
      const x = W(lx)
      const z = Z(lz)
      obstacles.push({ x0: x - 0.3, x1: x + 0.3, z0: z - 0.3, z1: z + 0.3, y0: galleryTop - 1 })
      f.box(new MeshBasicMaterial({ color: 0x1c1a18 }), [x - 0.03, x + 0.03], [galleryTop - 0.5, galleryTop + 0.65], [z - 0.03, z + 0.03])
    }
  }

  // ── The quire: the organ on its screen, the stalls, and the altar ──
  const oak = shaded(0x3a2414)
  const darkOak = shaded(0x24160c)
  const screenZ = cz0 - 1
  f.box(stoneShade, [W(-n + 6), W(-2)], [0, 6], [Z(screenZ - 1), Z(screenZ + 1)], true)
  f.box(stoneShade, [W(2), W(n - 6)], [0, 6], [Z(screenZ - 1), Z(screenZ + 1)], true)
  f.box(gold, [W(-n + 6), W(n - 6)], [6, 6.3], [Z(screenZ - 1.1), Z(screenZ + 1.1)])
  const organFront = new MeshBasicMaterial({ map: organTexture() })
  const organ = [...darkOak]
  organ[4] = organFront // facing west, down the nave
  f.box(organ, [W(-6), W(6)], [6.3, 15], [Z(screenZ - 0.8), Z(screenZ + 0.8)])

  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -n + 0.6 : n - 4
    const x1 = side < 0 ? -n + 4 : n - 0.6
    f.box(oak, [W(x0), W(x1)], [0, 2.4], [Z(east + 4), Z(cz0 - 6)], true)
    f.box(darkOak, [W(x0), W(x1)], [2.4, 4.6], [Z(east + 4), Z(cz0 - 6)])
    f.box(gold, [W(x0), W(x1)], [4.6, 4.8], [Z(east + 4), Z(cz0 - 6)])
    for (let z = east + 6; z < cz0 - 6; z += 4) f.candle(W(side < 0 ? x1 - 0.3 : x0 + 0.3), 2.4, Z(z))
  }

  const crimson = new MeshBasicMaterial({ color: 0x7a1a1a })
  f.box(oak, [W(-6), W(-0.8)], [0, 1.1], [Z(east - 1.4), Z(east - 1.2)], true)
  f.box(oak, [W(0.8), W(6)], [0, 1.1], [Z(east - 1.4), Z(east - 1.2)], true)
  f.box(crimson, [W(-2.5), W(2.5)], [0, 1.3], [Z(east - 6), Z(east - 4.4)], true)
  f.box(gold, [W(-0.08), W(0.08)], [1.3, 2.6], [Z(east - 5.3), Z(east - 5.1)])
  f.box(gold, [W(-0.5), W(0.5)], [2.1, 2.24], [Z(east - 5.3), Z(east - 5.1)])
  for (const x of [-1.8, 1.8]) f.candle(W(x), 1.3, Z(east - 5.2))

  // The west door
  f.box(shaded(0x2a2622), [W(-1.3), W(1.3)], [0, 5], [Z(-0.15), Z(0)])

  return () => {}
}
