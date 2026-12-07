import {
  AdditiveBlending,
  CanvasTexture,
  Scene,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
} from "three"
import { state } from "../state"
import { setPuddingCount } from "../ui/hud"
import { playBell } from "../audio/sfx"

const loader = new TextureLoader()
const defaultTexture = loader.load("assets/sprites/plum-pudding.png")

/** A soft golden glow, shared by every pudding */
let glowTexture: CanvasTexture | null = null
const glow = () => {
  if (glowTexture) return glowTexture
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext("2d")!
  const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 31)
  gradient.addColorStop(0, "rgba(255, 220, 120, 0.85)")
  gradient.addColorStop(0.45, "rgba(255, 200, 80, 0.35)")
  gradient.addColorStop(1, "rgba(255, 190, 60, 0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  glowTexture = new CanvasTexture(canvas)
  glowTexture.colorSpace = SRGBColorSpace
  return glowTexture
}

/** Beyond this distance the glow stops shrinking, so a pudding can be spotted from down the street */
const GLOW_FROM = 22

/**
 * Options for creating a PlumPudding collectible
 */
export interface PlumPuddingOptions {
  /** Three.js scene to add the collectible to */
  scene: Scene
  /** Position of the collectible in 3D space */
  position: { x: number; y: number; z: number }
  /** Preloaded sprite texture (default: loads "assets/sprites/plum-pudding.png") */
  texture?: Texture
}

/**
 * Represents a collectible PlumPudding in the scene.
 */
export class PlumPudding {
  sprite: Sprite
  collected: boolean
  /** A golden glow about the pudding, so it can be found */
  private halo: Sprite
  private baseY: number
  private phase = Math.random() * Math.PI * 2

  /**
   * Creates a new PlumPudding collectible.
   * @param options - Configuration object for the PlumPudding
   * @param options.scene - Three.js scene to add the sprite to
   * @param options.position - 3D position of the collectible
   * @param options.texture - Optional preloaded sprite texture
   */
  constructor(options: PlumPuddingOptions) {
    const texture = options.texture ?? defaultTexture

    const material = new SpriteMaterial({ map: texture })

    this.sprite = new Sprite(material)
    this.sprite.position.set(
      options.position.x,
      options.position.y,
      options.position.z
    )
    this.sprite.scale.set(1, 1, 1)
    this.baseY = options.position.y

    this.halo = new Sprite(
      new SpriteMaterial({ map: glow(), blending: AdditiveBlending, depthWrite: false, fog: false })
    )
    this.halo.position.copy(this.sprite.position)
    this.halo.scale.set(2.4, 2.4, 1)
    this.halo.renderOrder = -1

    options.scene.add(this.halo, this.sprite)
    this.collected = false
  }

  /**
   * Checks if the player is close enough to collect this item.
   * @param playerPosition - The player's current position
   * @returns True if collected, false otherwise
   */
  checkCollection(playerPosition: { x: number; y: number; z: number }) {
    if (this.collected) return false

    // Bob gently, and glow; the glow stays visible from further away
    const t = performance.now() / 1000 + this.phase
    this.sprite.position.y = this.baseY + Math.sin(t * 2) * 0.12
    this.halo.position.y = this.sprite.position.y
    const away = Math.hypot(this.halo.position.x - playerPosition.x, this.halo.position.z - playerPosition.z)
    const size = 2.4 * Math.min(3, Math.max(1, away / GLOW_FROM)) * (0.9 + 0.1 * Math.sin(t * 1.5))
    this.halo.scale.set(size, size, 1)

    const dx = this.sprite.position.x - playerPosition.x
    const dy = this.sprite.position.y - playerPosition.y
    const dz = this.sprite.position.z - playerPosition.z

    const distance = Math.sqrt(dx * dx + dz * dz)
    if (distance < 2 && Math.abs(dy) < 2) {
      this.collect()
      return true
    }
    return false
  }

  /** Handles collection logic, updates state, removes the sprite, and plays audio */
  collect(silent = false) {
    this.collected = true
    state.plumPuddingCount++
    setPuddingCount(state.plumPuddingCount)

    // Play collection sound
    if (!silent) {
      playBell()
    }

    this.sprite.parent?.remove(this.sprite)
    this.halo.parent?.remove(this.halo)
  }
}
