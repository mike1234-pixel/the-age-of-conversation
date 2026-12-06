import type { Vector3 } from "three"
import { playerPhysics } from "../constants/playerPhysics"
import { platforms } from "../constants/environment"

/** True if there is something to stand on below this position */
export const checkCollision = (position: Vector3): boolean => {
  for (const platform of platforms) {
    const px = platform.position.x
    const py = platform.position.y + 0.5
    const pz = platform.position.z
    const hw = platform.geometry.parameters.width / 2
    const hd = platform.geometry.parameters.depth / 2

    const insideX = position.x >= px - hw && position.x <= px + hw
    const insideZ = position.z >= pz - hd && position.z <= pz + hd

    // There is ground (or a platform) somewhere below the player's feet.
    // This holds whether rising or falling, so you can move while jumping.
    if (insideX && insideZ && position.y - playerPhysics.height >= py - 0.001) {
      return true
    }
  }

  return false
}
