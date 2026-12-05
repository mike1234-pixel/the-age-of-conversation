import { CanvasTexture, Sprite, SpriteMaterial, type Scene } from "three"
import { dialogue } from "../constants/dialogue"
import { state } from "../state"
import { playSplash } from "../audio/sfx"
import { inside, isWalkable, johnsonsCourtYard } from "../levels/fleetStreet"

interface Position {
  x: number
  y: number
  z: number
}

const WARNING_MS = 1400
const FALL_MS = 700
const SPLASH_RADIUS = 2.2

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min)

const slopsTexture = () => {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "rgba(92, 70, 30, 0.9)"
  for (const [x, y, r] of [
    [32, 34, 18],
    [20, 26, 9],
    [44, 24, 8],
    [26, 48, 7],
    [42, 46, 8],
  ]) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  return new CanvasTexture(canvas)
}

/**
 * Every so often, someone upstairs empties a chamber pot into the street.
 * A warning is shouted first. Stand still at your peril.
 */
export class ChamberPots {
  private slops: Sprite
  private nextAt = performance.now() + randomBetween(20000, 35000)
  private phase: "idle" | "warning" | "falling" = "idle"
  private phaseStart = 0
  private target: Position = { x: 0, y: 0, z: 0 }
  private warning: HTMLDivElement
  private splash: HTMLDivElement
  /** Called when the player is caught by the contents */
  onHit?: () => void

  constructor(scene: Scene) {
    this.slops = new Sprite(new SpriteMaterial({ map: slopsTexture() }))
    this.slops.scale.set(1.6, 1.6, 1)
    this.slops.visible = false
    scene.add(this.slops)

    const container = document.getElementById("game-container") ?? document.body
    this.warning = document.createElement("div")
    this.warning.className = "hazard-warning"
    this.warning.hidden = true
    this.splash = document.createElement("div")
    this.splash.className = "splash"
    container.append(this.warning, this.splash)
  }

  private active(player: Position) {
    return (
      state.introductorySpeechComplete &&
      !state.inConversation &&
      !state.gameComplete &&
      !state.dashActive &&
      // Only out of doors, not by the time machine, and not in Johnson's Court
      isWalkable(player.x, player.z) &&
      Math.hypot(player.x, player.z) > 14 &&
      !inside(johnsonsCourtYard, player.x, player.z)
    )
  }

  update(player: Position): void {
    const now = performance.now()

    if (this.phase === "idle") {
      if (now < this.nextAt || !this.active(player)) return
      this.target = { x: player.x, y: 0, z: player.z }
      this.phase = "warning"
      this.phaseStart = now
      this.warning.textContent = `“${dialogue.chamberPotWarning}”`
      this.warning.hidden = false
      return
    }

    if (this.phase === "warning") {
      if (now - this.phaseStart < WARNING_MS) return
      this.phase = "falling"
      this.phaseStart = now
      this.slops.position.set(this.target.x, 12, this.target.z)
      this.slops.visible = true
      return
    }

    const t = Math.min(1, (now - this.phaseStart) / FALL_MS)
    this.slops.position.y = 12 - 11.2 * t * t
    if (t < 1) return

    playSplash()
    const dx = player.x - this.target.x
    const dz = player.z - this.target.z
    if (Math.hypot(dx, dz) < SPLASH_RADIUS && player.y < 6) {
      this.splash.classList.remove("splashed")
      void this.splash.offsetWidth // restart the animation
      this.splash.classList.add("splashed")
      this.onHit?.()
    }

    this.slops.visible = false
    this.warning.hidden = true
    this.phase = "idle"
    this.nextAt = now + randomBetween(25000, 45000)
  }
}
