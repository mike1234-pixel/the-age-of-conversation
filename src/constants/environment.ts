import type { PlatformMesh } from "../entities/platform"

export const platforms: PlatformMesh[] = []

/**
 * Furniture, railings and the like, which can't be walked through
 * (x0 < x1, z0 < z1). An obstacle with a height range only blocks someone
 * whose feet are within it, e.g. a railing up in a gallery.
 */
export const obstacles: { x0: number; x1: number; z0: number; z1: number; y0?: number; y1?: number }[] = []

/** True if someone with their feet at `feet` can't stand at (x, z) */
export const isObstructed = (x: number, z: number, feet = 0.5): boolean =>
  obstacles.some(
    (o) =>
      x > o.x0 &&
      x < o.x1 &&
      z > o.z0 &&
      z < o.z1 &&
      (o.y0 === undefined || feet >= o.y0) &&
      (o.y1 === undefined || feet <= o.y1)
  )
