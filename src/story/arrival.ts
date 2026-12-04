import type { Sprite } from "three"
import { playArrival } from "../audio/sfx"

const DURATION_MS = 2400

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
      // Flicker in, steadier as it settles
      const opacity = t >= 1 ? 1 : Math.random() < t ? t : t * 0.2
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
