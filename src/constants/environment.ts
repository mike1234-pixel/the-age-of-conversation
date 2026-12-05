import type { PlatformMesh } from "../entities/platform"

export const platforms: PlatformMesh[] = []

/** Furniture and the like, which can't be walked through (x0 < x1, z0 < z1) */
export const obstacles: { x0: number; x1: number; z0: number; z1: number }[] = []

export const isObstructed = (x: number, z: number): boolean =>
  obstacles.some((o) => x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1)
