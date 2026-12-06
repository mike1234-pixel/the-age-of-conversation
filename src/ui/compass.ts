import { Vector3, type Camera } from "three"

const forward = new Vector3()

/**
 * The compass in the corner, which always points the way to Dr Johnson.
 * The arrow points along the route, not through the houses.
 */
export const createCompass = () => {
  const root = document.createElement("div")
  root.className = "compass"
  root.hidden = true
  root.innerHTML = `
    <div class="compass-dial"><span class="compass-arrow">▲</span></div>
    <div class="compass-label"><strong>DR JOHNSON</strong><span class="compass-distance"></span></div>
  `
  document.body.appendChild(root)
  const arrow = root.querySelector<HTMLElement>(".compass-arrow")!
  const distance = root.querySelector<HTMLElement>(".compass-distance")!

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
      arrived = "He is here."
    ) {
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
      distance.textContent = yards < 5 ? arrived : `${Math.round(yards)} yards`
    },
    hide() {
      root.hidden = true
    },
  }
}
