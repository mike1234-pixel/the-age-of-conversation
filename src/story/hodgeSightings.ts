import { Sprite, SpriteMaterial, type PerspectiveCamera, type Scene, Vector3 } from "three"
import { loadOptionalTexture } from "../art/placeholders"
import { playCorrect } from "../audio/sfx"
import { state } from "../state"

interface Position {
  x: number
  y: number
  z: number
}

const SIGHTING_GAP_MS: [number, number] = [45000, 75000]
const APPEAR_DISTANCE = 22
const FLEE_DISTANCE = 9
const CATCH_DISTANCE = 1.8
/** A little slower than the player, so he can be caught by the determined */
const FLEE_SPEED = 0.24
const STREET_LIMITS = { minZ: -150, maxZ: -15, maxX: 6 }

const randomBetween = ([min, max]: [number, number]) => min + Math.random() * (max - min)

/**
 * Now and then Hodge is spotted up ahead in Fleet Street. Approach and he
 * runs; catch him before he gets away and the player learns something.
 */
export class HodgeSightings {
  private sprite: Sprite | null = null
  private nextAt = performance.now() + randomBetween(SIGHTING_GAP_MS)
  private phase: "hidden" | "waiting" | "fleeing" = "hidden"
  private phaseStart = 0
  private caught = false
  private onCaught: () => void

  constructor(scene: Scene, onCaught: () => void) {
    this.onCaught = onCaught
    loadOptionalTexture("/assets/sprites/hodge.png").then((texture) => {
      if (!texture) return
      const image = texture.image as { width: number; height: number }
      this.sprite = new Sprite(new SpriteMaterial({ map: texture }))
      const width = 1.3
      const height = (width * image.height) / image.width
      this.sprite.scale.set(width, height, 1)
      this.sprite.position.y = 0.5 + height / 2
      this.sprite.visible = false
      scene.add(this.sprite)
    })
  }

  private hide() {
    if (this.sprite) this.sprite.visible = false
    this.phase = "hidden"
    this.nextAt = performance.now() + randomBetween(SIGHTING_GAP_MS)
  }

  update(player: Position, camera: PerspectiveCamera): void {
    const sprite = this.sprite
    if (!sprite || this.caught) return
    const active =
      state.introductorySpeechComplete &&
      !state.inConversation &&
      !state.gameComplete &&
      !state.dashActive &&
      !state.boswellApproved
    const now = performance.now()

    if (this.phase === "hidden") {
      if (!active || now < this.nextAt) return
      // Somewhere up ahead, in the direction the player is looking
      const forward = new Vector3()
      camera.getWorldDirection(forward)
      forward.y = 0
      if (forward.lengthSq() === 0) return
      forward.normalize().multiplyScalar(APPEAR_DISTANCE)
      const z = player.z + forward.z
      if (z < STREET_LIMITS.minZ || z > STREET_LIMITS.maxZ) {
        this.nextAt = now + 5000
        return
      }
      const x = Math.max(-STREET_LIMITS.maxX, Math.min(STREET_LIMITS.maxX, player.x + forward.x))
      sprite.position.x = x
      sprite.position.z = z
      sprite.visible = true
      this.phase = "waiting"
      this.phaseStart = now
      return
    }

    if (!active) return this.hide()

    const dx = sprite.position.x - player.x
    const dz = sprite.position.z - player.z
    const distance = Math.hypot(dx, dz)

    if (distance < CATCH_DISTANCE) {
      this.caught = true
      sprite.visible = false
      playCorrect()
      this.onCaught()
      return
    }

    if (this.phase === "waiting") {
      if (distance < FLEE_DISTANCE) {
        this.phase = "fleeing"
        this.phaseStart = now
      } else if (now - this.phaseStart > 15000) {
        this.hide()
      }
      return
    }

    // Fleeing: run directly away, and give up the chase after a few seconds
    sprite.position.x += (dx / distance) * FLEE_SPEED
    sprite.position.z += (dz / distance) * FLEE_SPEED
    sprite.position.x = Math.max(-STREET_LIMITS.maxX, Math.min(STREET_LIMITS.maxX, sprite.position.x))
    if (now - this.phaseStart > 4500 || distance > 30) this.hide()
  }
}
