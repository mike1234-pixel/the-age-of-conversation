import {
  AdditiveBlending,
  CanvasTexture,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  type Scene,
} from "three"

/** How tall a lamp post stands, in yards */
const HEIGHT = 5.2
/** The lamp's width for its height, from lantern.png */
const ASPECT = 204 / 1176
/** How far down from the top the flame is, as a fraction of the height */
const FLAME = 0.2

const glowTexture = () => {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext("2d")!
  const gradient = ctx.createRadialGradient(32, 32, 1, 32, 32, 31)
  gradient.addColorStop(0, "rgba(255, 220, 140, 0.9)")
  gradient.addColorStop(0.35, "rgba(255, 190, 90, 0.35)")
  gradient.addColorStop(1, "rgba(255, 170, 60, 0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** Oil lamps on iron posts, each with a soft glow about the flame */
export const buildLanterns = (scene: Scene, positions: { x: number; z: number }[]): void => {
  const lamp = new SpriteMaterial({ map: new TextureLoader().load("assets/sprites/lantern.png") })
  const glow = new SpriteMaterial({ map: glowTexture(), blending: AdditiveBlending, depthWrite: false })
  for (const { x, z } of positions) {
    const post = new Sprite(lamp)
    post.scale.set(HEIGHT * ASPECT, HEIGHT, 1)
    post.position.set(x, 0.5 + HEIGHT / 2, z)
    scene.add(post)

    const light = new Sprite(glow)
    light.scale.set(1.8, 1.8, 1)
    light.position.set(x, 0.5 + HEIGHT * (1 - FLAME), z)
    scene.add(light)
  }
}
