import { Vector3, type Camera } from "three"

const forward = new Vector3()

/**
 * The compass in the corner, which always points the way to Dr Johnson.
 * The arrow points along the route, not through the houses.
 */
export const createCompass = (className = "") => {
  const root = document.createElement("div")
  root.className = `compass ${className}`.trim()
  root.hidden = true
  root.innerHTML = `
    <div class="compass-dial"><span class="compass-arrow"><svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><path d="M20 3 L32 17 L24.5 17 L24.5 37 L15.5 37 L15.5 17 L8 17 Z" fill="#8a1f1f" stroke="#3a0a0a" stroke-width="1.5" stroke-linejoin="round"/></svg></span></div>
    <div class="compass-label"><strong>DR JOHNSON</strong><span class="compass-distance"></span></div>
  `
  // Part of the HUD along the top, beside the pudding count
  ;(document.getElementById("hud-row") ?? document.body).appendChild(root)
  const arrow = root.querySelector<HTMLElement>(".compass-arrow")!
  const distance = root.querySelector<HTMLElement>(".compass-distance")!
  const title = root.querySelector<HTMLElement>(".compass-label strong")!

  return {
    /**
     * @param waypoint - The next place to head for
     * @param destination - Dr Johnson himself, or his door, for the distance
     * @param arrived - Shown on reaching the destination
     */
    update(
      camera: Camera,
      waypoint: { x: number; z: number },
      destination: { x: number; z: number },
      arrived = "He is here.",
      label = "DR JOHNSON",
      /** Shown before the distance, e.g. where it is */
      detail = ""
    ) {
      title.textContent = label
      root.hidden = false
      camera.getWorldDirection(forward)
      const dx = waypoint.x - camera.position.x
      const dz = waypoint.z - camera.position.z
      // Positive angles are to the right of where the player is looking
      const ahead = dx * forward.x + dz * forward.z
      const right = dx * -forward.z + dz * forward.x
      const angle = Math.atan2(right, ahead)
      arrow.style.transform = `rotate(${angle}rad)`

      const yards = Math.hypot(destination.x - camera.position.x, destination.z - camera.position.z)
      const far = yards < 5 ? arrived : `${Math.round(yards)} yards`
      distance.textContent = detail ? `${detail} · ${far}` : far
    },
    hide() {
      root.hidden = true
    },
  }
}
