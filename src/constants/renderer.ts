import type { Quality } from "../state/persistence"

// The game renders at a fraction of the window's resolution and is scaled up
// with nearest-neighbour filtering, for that authentic chunky look
export const PIXEL_SCALE: Record<Quality, number> = {
  low: 3,
  high: 2,
}
