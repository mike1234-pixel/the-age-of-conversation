import { CanvasTexture, Sprite, SpriteMaterial, type PerspectiveCamera, type Scene } from "three"
import { dictionaryDash } from "../constants/extras"
import { dictionaryEntries } from "../constants/dictionary"
import { playBell } from "../audio/sfx"
import { state } from "../state"
import { bestDashTime, saveDashTime } from "../state/persistence"
import { showFactCard } from "../ui/notifications"

interface Position {
  x: number
  y: number
  z: number
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")
const LANE = [-2, 0, 2, 0]

const letterTexture = (letter: string) => {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "#f5ecd0"
  ctx.strokeStyle = "#c9a74a"
  ctx.lineWidth = 10
  ctx.beginPath()
  ctx.arc(64, 64, 56, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = "#7a1f1f"
  ctx.font = "bold 84px Georgia, 'Times New Roman', serif"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(letter, 64, 70)
  return new CanvasTexture(canvas)
}

export const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds - minutes * 60
  return `${minutes}:${rest.toFixed(1).padStart(4, "0")}`
}

export interface DashResult {
  time: string
  best: string | null
  isBest: boolean
}

/**
 * The A–Z Dictionary Dash: collect 26 letters along Fleet Street in
 * alphabetical order, against the clock.
 */
export class DictionaryDash {
  private scene: Scene
  private letters: Sprite[] = []
  private next = 0
  private startedAt = 0
  private pausedAt: number | null = null
  private hud: HTMLDivElement
  private onFinish: (result: DashResult) => void

  constructor(scene: Scene, onFinish: (result: DashResult) => void) {
    this.scene = scene
    this.onFinish = onFinish
    this.hud = document.createElement("div")
    this.hud.className = "dash-hud"
    this.hud.hidden = true
    ;(document.getElementById("game-container") ?? document.body).appendChild(this.hud)
  }

  start(camera: PerspectiveCamera): void {
    this.clear()
    this.letters = ALPHABET.map((letter, i) => {
      const sprite = new Sprite(new SpriteMaterial({ map: letterTexture(letter) }))
      sprite.position.set(LANE[i % LANE.length], 1.4, -14 - i * 5.2)
      sprite.scale.set(1.4, 1.4, 1)
      this.scene.add(sprite)
      return sprite
    })
    this.next = 0
    this.highlight()
    camera.position.set(0, 2.5, -6)
    camera.rotation.set(0, 0, 0)
    this.startedAt = performance.now()
    state.dashActive = true
    this.hud.hidden = false
  }

  private highlight() {
    this.letters.forEach((sprite, i) => {
      sprite.material.opacity = i === this.next ? 1 : 0.3
    })
  }

  private clear() {
    for (const sprite of this.letters) this.scene.remove(sprite)
    this.letters = []
  }

  /** Stops the clock, e.g. while the game is paused */
  pause(): void {
    if (state.dashActive && this.pausedAt === null) this.pausedAt = performance.now()
  }

  resume(): void {
    if (this.pausedAt === null) return
    this.startedAt += performance.now() - this.pausedAt
    this.pausedAt = null
  }

  update(player: Position): void {
    if (!state.dashActive || this.pausedAt !== null) return
    const elapsed = (performance.now() - this.startedAt) / 1000
    this.hud.textContent = `A–Z DICTIONARY DASH   Next letter: ${ALPHABET[this.next]}   ${formatTime(elapsed)}`

    const target = this.letters[this.next]
    const dx = target.position.x - player.x
    const dz = target.position.z - player.z
    if (Math.hypot(dx, dz) > 2 || Math.abs(target.position.y - player.y) > 2.5) return

    this.scene.remove(target)
    playBell(0.6)
    const letter = ALPHABET[this.next]
    const entry = dictionaryEntries.find((e) => e.word.toUpperCase().startsWith(letter))
    if (entry) {
      showFactCard(
        dictionaryDash.letterCard(letter, entry.word, entry.definition),
        "Johnson's Dictionary",
        "📖"
      )
    }

    this.next++
    if (this.next < ALPHABET.length) {
      this.highlight()
      return
    }

    // Finished
    state.dashActive = false
    this.hud.hidden = true
    this.clear()
    const previous = bestDashTime()
    const isBest = previous === null || elapsed < previous
    if (isBest) saveDashTime(elapsed)
    this.onFinish({
      time: formatTime(elapsed),
      best: previous === null ? null : formatTime(isBest ? elapsed : previous),
      isBest,
    })
  }
}
