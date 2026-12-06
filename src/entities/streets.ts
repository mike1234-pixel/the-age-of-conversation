import { Mesh, MeshBasicMaterial, PlaneGeometry, type Scene, type Texture } from "three"
import { House } from "./house"
import { Platform } from "./platform"
import type { Edge, Rect, StreetSpec } from "../levels/fleetStreet"

/** How far back from the street each house goes */
const HOUSE_DEPTH = 6
/** Roughly how wide each house front is */
const HOUSE_WIDTH = 7

const HEIGHTS = [11, 12.5, 10, 13, 11.5, 10.5, 12]
const TINTS = [0xffffff, 0xf2e2cc, 0xdfe3ea, 0xeadbc8, 0xf7efe6, 0xd8d0c4, 0xe6d6c0]

type Interval = [number, number]

/** The house a door is set in: the door painted on house.png is in the middle */
const DOOR_HOUSE_WIDTH = 6.5

/** A stretch of wall divided into houses of roughly equal width */
const evenly = (a: number, b: number): Interval[] => {
  const length = b - a
  if (length < 0.25) return []
  const houses = Math.max(1, Math.round(length / HOUSE_WIDTH))
  const width = length / houses
  return Array.from({ length: houses }, (_, i): Interval => [a + i * width, a + (i + 1) * width])
}

const EPSILON = 1e-6

/** True if two rectangles share some area (touching edges don't count) */
const overlaps = (a: Rect, b: Rect): boolean =>
  a.x0 < b.x1 - EPSILON && b.x0 < a.x1 - EPSILON && a.z0 < b.z1 - EPSILON && b.z0 < a.z1 - EPSILON

const subtract = (intervals: Interval[], [c0, c1]: Interval): Interval[] =>
  intervals.flatMap(([a, b]): Interval[] => {
    if (c1 <= a || c0 >= b) return [[a, b]]
    const pieces: Interval[] = []
    if (c0 > a) pieces.push([a, c0])
    if (c1 < b) pieces.push([c1, b])
    return pieces
  })

/**
 * The strip of ground just outside one edge of a street, where its houses
 * stand. It runs a house's depth past each end, so the corners are filled.
 */
const bandOutside = ({ x0, x1, z0, z1 }: Rect, edge: Edge): Rect => {
  const d = HOUSE_DEPTH
  switch (edge) {
    case "-x":
      return { x0: x0 - d, x1: x0, z0: z0 - d, z1: z1 + d }
    case "+x":
      return { x0: x1, x1: x1 + d, z0: z0 - d, z1: z1 + d }
    case "-z":
      return { x0: x0 - d, x1: x1 + d, z0: z0 - d, z1: z0 }
    case "+z":
      return { x0: x0 - d, x1: x1 + d, z0: z1, z1: z1 + d }
  }
}

/**
 * Lays the cobbles for every street, and lines each one with houses. Houses
 * leave a gap wherever another street opens off, and never overlap a house
 * already built.
 */
export const buildStreets = (
  scene: Scene,
  streets: StreetSpec[],
  {
    cobbles,
    tileX,
    tileZ,
    reserved = [],
    doors = [],
  }: {
    cobbles: Texture
    tileX: number
    tileZ: number
    reserved?: Rect[]
    /** Doors on the walls; each gets a house centred on it, so the door painted on the house is behind it */
    doors?: { x: number; z: number }[]
  }
): void => {
  for (const { rect } of streets) {
    const width = rect.x1 - rect.x0
    const depth = rect.z1 - rect.z0
    new Platform(scene, {
      x: (rect.x0 + rect.x1) / 2,
      y: 0,
      z: (rect.z0 + rect.z1) / 2,
      width,
      depth,
      repeatX: width / tileX,
      repeatZ: depth / tileZ,
      texture: cobbles,
    })
  }

  // Mud under everything, so gaps between houses don't show the sky below
  const mud = new Mesh(new PlaneGeometry(2000, 2000), new MeshBasicMaterial({ color: 0x3b342b }))
  mud.rotation.x = -Math.PI / 2
  mud.position.y = 0.2
  scene.add(mud)

  const ground = streets.map((street) => street.rect)
  const built: Rect[] = [...reserved]
  let count = 0

  for (const street of streets) {
    for (const edge of ["-x", "+x", "-z", "+z"] as const) {
      if (street.open?.includes(edge)) continue
      const band = bandOutside(street.rect, edge)
      const alongX = edge === "-z" || edge === "+z"

      let free: Interval[] = [alongX ? [band.x0, band.x1] : [band.z0, band.z1]]
      for (const blocker of [...ground, ...built]) {
        if (!overlaps(band, blocker)) continue
        free = subtract(free, alongX ? [blocker.x0, blocker.x1] : [blocker.z0, blocker.z1])
      }

      // Where this edge's wall is, and any doors set in it
      const wallAt = { "-x": street.rect.x0, "+x": street.rect.x1, "-z": street.rect.z0, "+z": street.rect.z1 }[edge]
      const doorsHere = doors
        .filter((door) => Math.abs((alongX ? door.z : door.x) - wallAt) < 0.01)
        .map((door) => (alongX ? door.x : door.z))

      // Split each free stretch into houses: one centred on each door, and
      // the rest shared out evenly
      const segments: Interval[] = []
      for (const [a, b] of free) {
        let start = a
        for (const door of doorsHere.filter((d) => d > a && d < b).sort((p, q) => p - q)) {
          const half = Math.min(DOOR_HOUSE_WIDTH / 2, door - start, b - door)
          segments.push(...evenly(start, door - half))
          segments.push([door - half, door + half])
          start = door + half
        }
        segments.push(...evenly(start, b))
      }

      for (const [s0, s1] of segments) {
        const footprint: Rect = alongX
          ? { x0: s0, x1: s1, z0: band.z0, z1: band.z1 }
          : { x0: band.x0, x1: band.x1, z0: s0, z1: s1 }
        new House({
          scene,
          x: (footprint.x0 + footprint.x1) / 2,
          y: 0,
          z: (footprint.z0 + footprint.z1) / 2,
          width: footprint.x1 - footprint.x0,
          depth: footprint.z1 - footprint.z0,
          height: HEIGHTS[(count * 3) % HEIGHTS.length] * (street.heightScale ?? 1),
          tint: TINTS[(count * 5) % TINTS.length],
        })
        built.push(footprint)
        count++
      }
    }
  }
}
