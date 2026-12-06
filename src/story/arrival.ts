import type { Sprite } from "three"
import { playArrival } from "../audio/sfx"

const DURATION_MS = 2400
const FLICKER_MS = 200

const reducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Whether the time machine shows in this step of the flicker; more often as it settles */
const flickerOn = (step: number, t: number) => {
  const random = Math.abs(Math.sin(step * 12.9898) * 43758.5453) % 1
  return random < 0.3 + t * 0.7
}

/**
 * The time machine (and the Historian inside it) materialise in a flicker
 * of light before the introduction begins.
 */
export const playArrivalSequence = (sprites: Sprite[]): Promise<void> => {
  for (const sprite of sprites) sprite.material.opacity = 0

  const flash = document.createElement("div")
  flash.className = "arrival-flash"
  ;(document.getElementById("game-container") ?? document.body).appendChild(flash)
  playArrival()

  return new Promise((resolve) => {
    const start = performance.now()
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / DURATION_MS)
      // Flicker in, steadier as it settles. It changes at most five times a
      // second (two and a half flashes), to stay under the photosensitivity
      // guideline of three flashes a second.
      const beat = Math.floor((performance.now() - start) / FLICKER_MS)
      const on = flickerOn(beat, t)
      const opacity = t >= 1 ? 1 : reducedMotion ? t : on ? t : t * 0.2
      for (const sprite of sprites) sprite.material.opacity = opacity
      if (t < 1) {
        requestAnimationFrame(step)
        return
      }
      flash.remove()
      resolve()
    }
    step()
  })
}
