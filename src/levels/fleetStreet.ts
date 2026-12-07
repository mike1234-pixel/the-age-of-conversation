import type { Patrol } from "../entities/character"
import { dialogue } from "../constants/dialogue"
import { state } from "../state"
import { bookshop, church, coffeeHouse, printer, stDunstans, stPauls, tavern } from "../constants/crowd"

export interface Position {
  x: number
  y: number
  z: number
}

export interface PlatformSpec {
  x: number
  y: number
  z: number
  width: number
  depth: number
}

/** Lines for one conversation, or a function producing them at the time */
export type Conversation = string[] | (() => string[])

export interface NpcSpec {
  name: string
  sprite: string
  position: Position
  /** Successive conversations; the last one repeats */
  conversations: Conversation[]
  patrol?: Patrol
  /** Sprite size (default 3) */
  scale?: number
  /** Only appears once its sprite exists (see ART.md) */
  optional?: boolean
  /** Speaks to the player the first time they come near, without PRESS E */
  greets?: boolean
  /** Walks over to speak to the player the first time they come within this distance */
  approaches?: number
}


/** `count` evenly spaced points from `from` to `to` (inclusive) */
const line = (from: Position, to: Position, count: number): Position[] =>
  Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0 : i / (count - 1)
    return {
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t,
      z: from.z + (to.z - from.z) * t,
    }
  })

/** A pudding resting on top of a platform */
const onTop = (p: PlatformSpec): Position => ({ x: p.x, y: p.y + 1, z: p.z })

// The player starts at z = 5 facing -z, which is east, towards St Paul's.
// North is -x (on your left) and south is +x (on your right).
//
// The map follows the real Fleet Street of 1775, from Temple Bar in the west
// to the Fleet valley in the east, then up Ludgate Hill to St Paul's.

/** An axis-aligned area of ground: x0 < x1 and z0 < z1 */
export interface Rect {
  x0: number
  x1: number
  z0: number
  z1: number
}

export type Edge = "-x" | "+x" | "-z" | "+z"

export interface StreetSpec {
  name: string
  rect: Rect
  /** Edges left without houses, e.g. to look out at St Paul's */
  open?: Edge[]
  /** Multiplies house heights (courts are lower than the main street) */
  heightScale?: number
}

export const inside = (rect: Rect, x: number, z: number): boolean =>
  x >= rect.x0 && x <= rect.x1 && z >= rect.z0 && z <= rect.z1

/** The wall line on either side of Fleet Street */
export const FLEET_STREET_HALF_WIDTH = 8

const north = (z0: number, z1: number, length: number): Rect => ({
  x0: -FLEET_STREET_HALF_WIDTH - length,
  x1: -FLEET_STREET_HALF_WIDTH,
  z0,
  z1,
})

const south = (z0: number, z1: number, length: number): Rect => ({
  x0: FLEET_STREET_HALF_WIDTH,
  x1: FLEET_STREET_HALF_WIDTH + length,
  z0,
  z1,
})

/** Johnson's Court, where Dr Johnson lives at No. 7 */
export const johnsonsCourtYard: Rect = { x0: -44, x1: -30, z0: -120, z1: -100 }

/**
 * Every street, lane and court, in order of priority: where two meet at a
 * corner, the earlier one gets the corner house.
 */
export const streets = {
  fleetStreet: { name: "Fleet Street", rect: { x0: -8, x1: 8, z0: -200, z1: 150 } },
  fleetValley: { name: "Fleet Market", rect: { x0: -60, x1: 60, z0: -216, z1: -200 } },
  ludgateHill: {
    name: "Ludgate Hill",
    rect: { x0: -8, x1: 8, z0: -310, z1: -216 },
    open: ["-z"],
  },
  chanceryLane: { name: "Chancery Lane", rect: north(65, 75, 62) },
  innerTemple: { name: "Inner Temple Lane", rect: south(76, 80, 22), heightScale: 0.85 },
  fetterLane: { name: "Fetter Lane", rect: north(-55, -45, 62) },
  whitefriars: { name: "Whitefriars Street", rect: south(-74, -66, 52) },
  johnsonsCourtPassage: {
    name: "Johnson's Court",
    rect: north(-112, -108, 22),
    heightScale: 0.9,
  },
  johnsonsCourt: { name: "Johnson's Court", rect: johnsonsCourtYard, heightScale: 0.8 },
  goughPassage: {
    name: "Gough Square passage",
    rect: { x0: -42, x1: -38, z0: -128, z1: -120 },
    heightScale: 0.8,
  },
  wineOfficeCourt: { name: "Wine Office Court", rect: north(-142, -138, 28), heightScale: 0.9 },
  goughSquare: {
    name: "Gough Square",
    rect: { x0: -62, x1: -36, z0: -150, z1: -128 },
    heightScale: 0.9,
  },
  brideLane: { name: "Bride Lane", rect: south(-168, -162, 32) },
  shoeLane: { name: "Shoe Lane", rect: north(-182, -174, 62) },
  oldBailey: { name: "Old Bailey", rect: north(-243, -235, 34) },
} satisfies Record<string, StreetSpec>

export const streetList: StreetSpec[] = Object.values(streets)

/** True if (x, z) is on the ground of some street or court */
export const isWalkable = (x: number, z: number): boolean =>
  streetList.some((street) => inside(street.rect, x, z))

/** Ground taken by landmarks, where no ordinary houses are built */
export const ST_DUNSTANS: Rect = { x0: -20, x1: -8, z0: 12, z1: 28 }
/** The Sessions House, Old Bailey, facing on to Ludgate Hill */
export const SESSIONS_HOUSE: Rect = { x0: -26, x1: -8, z0: -235, z1: -216 }
export const reservedGround: Rect[] = [ST_DUNSTANS, SESSIONS_HOUSE]

/** Covered passages through the houses, with a name over the entrance */
export const archways: { label: string; street: Rect; side: "north" | "south" }[] = [
  { label: "INNER TEMPLE", street: streets.innerTemple.rect, side: "south" },
  { label: "JOHNSON'S COURT", street: streets.johnsonsCourtPassage.rect, side: "north" },
  { label: "WINE OFFICE COURT", street: streets.wineOfficeCourt.rect, side: "north" },
]

/** Street names painted on the corner houses */
export interface NameBoard {
  label: string
  x: number
  z: number
  /** The direction the board faces */
  facing: Edge
}

const W = FLEET_STREET_HALF_WIDTH
export const nameBoards: NameBoard[] = [
  { label: "FLEET STREET", x: -W, z: -3, facing: "+x" },
  { label: "CHANCERY LANE", x: -W, z: 62, facing: "+x" },
  { label: "FETTER LANE", x: -W, z: -42, facing: "+x" },
  { label: "WHITEFRIARS STREET", x: W, z: -63, facing: "-x" },
  { label: "BRIDE LANE", x: W, z: -159, facing: "-x" },
  { label: "SHOE LANE", x: -W, z: -171, facing: "+x" },
  { label: "GOUGH SQUARE", x: -62, z: -133, facing: "+x" },
  { label: "FLEET MARKET", x: -30, z: -216, facing: "+z" },
  { label: "LUDGATE HILL", x: -11, z: -216, facing: "+z" },
  { label: "NEW BRIDGE STREET", x: 30, z: -216, facing: "+z" },
  { label: "OLD BAILEY", x: -W, z: -245.5, facing: "+x" },
]

// ── Indoors ──────────────────────────────────────────────
// Rooms are built away from the streets, out of sight, and the doors take
// you there and back.

export interface InteriorSpec {
  /** The building's name */
  name: string
  floor: Rect
  height: number
  /** The street door, on the outside wall, and the way it faces */
  streetDoor: { x: number; z: number; facing: Edge }
  /** Where you stand, and the way you look, after going in */
  inside: { x: number; z: number; yaw: number }
  /** Where you stand, and the way you look, after coming out */
  outside: { x: number; z: number; yaw: number }
  /** The way out, inside the room */
  exit: { name: string; x: number; z: number }
  /** How the street door looks */
  door: { colour: number; number?: string; sign?: string; scale?: number }
}

// Yaw: 0 looks east (-z), π/2 north (-x), -π/2 south (+x), π west (+z)
export const interiors = {
  johnsonsHouse: {
    name: "Dr Johnson's house",
    floor: { x0: 395, x1: 405, z0: -115, z1: -105 },
    height: 5.5,
    streetDoor: { x: -44, z: -110, facing: "+x" },
    inside: { x: 403.5, z: -110, yaw: Math.PI / 2 },
    outside: { x: -41.5, z: -110, yaw: -Math.PI / 2 },
    exit: { name: "Johnson's Court", x: 404.6, z: -110 },
    door: { colour: 0x23301f, number: "No. 7" },
  },
  cheshireCheese: {
    name: "the Cheshire Cheese",
    floor: { x0: 432, x1: 448, z0: -140, z1: -128 },
    height: 4.2,
    streetDoor: { x: -25, z: -138, facing: "-z" },
    inside: { x: 444, z: -138.5, yaw: Math.PI },
    outside: { x: -25, z: -140, yaw: -Math.PI / 2 },
    exit: { name: "Wine Office Court", x: 444, z: -139.4 },
    door: { colour: 0x3a2414 },
  },
  bookseller: {
    name: "the Bookseller's",
    floor: { x0: 500, x1: 510, z0: -81, z1: -71 },
    height: 4.6,
    streetDoor: { x: -8, z: -76, facing: "+x" },
    inside: { x: 508.5, z: -76, yaw: Math.PI / 2 },
    outside: { x: -6.5, z: -76, yaw: -Math.PI / 2 },
    exit: { name: "Fleet Street", x: 509.6, z: -76 },
    door: { colour: 0x1f2f4a },
  },
  coffeeHouse: {
    name: "the Grecian Coffee House",
    floor: { x0: 530, x1: 546, z0: -56, z1: -44 },
    height: 4.6,
    streetDoor: { x: 8, z: -50, facing: "-x" },
    inside: { x: 531.5, z: -50, yaw: -Math.PI / 2 },
    outside: { x: 6.5, z: -50, yaw: Math.PI / 2 },
    exit: { name: "Fleet Street", x: 530.4, z: -50 },
    door: { colour: 0x2b1d12 },
  },
  printer: {
    name: "the Printer's",
    floor: { x0: 570, x1: 584, z0: -130, z1: -118 },
    height: 5,
    streetDoor: { x: -8, z: -124, facing: "+x" },
    inside: { x: 582.5, z: -124, yaw: Math.PI / 2 },
    outside: { x: -6.5, z: -124, yaw: -Math.PI / 2 },
    exit: { name: "Fleet Street", x: 583.6, z: -124 },
    door: { colour: 0x222222 },
  },
  stBrides: {
    name: "St Bride's Church",
    floor: { x0: 610, x1: 626, z0: -200, z1: -176 },
    height: 9,
    streetDoor: { x: 27, z: -168, facing: "+z" },
    inside: { x: 618, z: -177.5, yaw: 0 },
    outside: { x: 27, z: -166.5, yaw: Math.PI },
    exit: { name: "Bride Lane", x: 618, z: -176.6 },
    door: { colour: 0x2a2622, sign: "ST BRIDE'S CHURCH" },
  },
  stPauls: {
    name: "St Paul's Cathedral",
    // The cross-shaped church: nave, transepts, quire and apse fit in this box
    floor: { x0: 960, x1: 1040, z0: -1135, z1: -1000 },
    height: 22,
    streetDoor: { x: 0, z: -310, facing: "+z" },
    inside: { x: 1000, z: -1001.6, yaw: 0 },
    outside: { x: 0, z: -307.6, yaw: Math.PI },
    exit: { name: "Ludgate Hill", x: 1000, z: -1000.6 },
    door: { colour: 0x2a2622, scale: 1.6 },
  },
  stDunstans: {
    name: "St Dunstan-in-the-West",
    floor: { x0: 700, x1: 722, z0: 14, z1: 26 },
    height: 9,
    streetDoor: { x: -8, z: 25, facing: "+x" },
    inside: { x: 720.5, z: 20, yaw: Math.PI / 2 },
    outside: { x: -6.5, z: 25, yaw: -Math.PI / 2 },
    exit: { name: "Fleet Street", x: 721.6, z: 20 },
    door: { colour: 0x3a2414, scale: 1.15 },
  },
  oldBailey: {
    name: "the Sessions House, Old Bailey",
    floor: { x0: 650, x1: 666, z0: -248, z1: -230 },
    height: 7,
    streetDoor: { x: -7.6, z: -225.5, facing: "+x" },
    inside: { x: 664.5, z: -239, yaw: Math.PI / 2 },
    outside: { x: -5.8, z: -225.5, yaw: -Math.PI / 2 },
    exit: { name: "Ludgate Hill", x: 665.6, z: -239 },
    door: { colour: 0x2a2622, scale: 1.25 },
  },
} satisfies Record<string, InteriorSpec>

export type InteriorKey = keyof typeof interiors

/** The room the player is in, if any */
export const interiorAt = (x: number, z: number): InteriorKey | null => {
  for (const key of Object.keys(interiors) as InteriorKey[]) {
    if (inside(interiors[key].floor, x, z)) return key
  }
  return null
}

/** Where the people of Johnson's Court stand */
export const johnsonsCourtCast = {
  /** In his parlour, by the fire */
  johnson: { x: 398.6, z: -109.6 },
  boswell: { x: -34, z: -106 },
  /** On the hearthrug */
  hodge: { x: 397.4, z: -107.4 },
}

/** The next place to head for on the way to Dr Johnson */
export const routeToJohnson = (x: number, z: number): { x: number; z: number } => {
  const { johnsonsHouse } = interiors
  const room = interiorAt(x, z)
  if (room === "johnsonsHouse") return johnsonsCourtCast.johnson
  if (room) return interiors[room].exit
  const s = streets
  const door = johnsonsHouse.streetDoor
  if (inside(s.johnsonsCourt.rect, x, z) || inside(s.johnsonsCourtPassage.rect, x, z)) {
    // Along the passage, then across the court to the door
    return x > s.johnsonsCourt.rect.x1 ? { x: s.johnsonsCourt.rect.x1, z: -110 } : door
  }
  if (inside(s.goughPassage.rect, x, z)) return { x: -40, z: -112 }
  if (inside(s.goughSquare.rect, x, z)) return { x: -40, z: -126 }
  if (inside(s.wineOfficeCourt.rect, x, z)) return { x: -38, z: -140 }
  if (inside(s.fleetStreet.rect, x, z)) return { x: -9, z: -110 }
  // Anywhere else, make for Fleet Street first
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
  const fleet = s.fleetStreet.rect
  return { x: clamp(x, fleet.x0 + 1, fleet.x1 - 1), z: clamp(z, fleet.z0 + 1, fleet.z1 - 1) }
}

/** Places of interest, each with a few words from the Historian */
export const landmarkSpots: { name: string; position: Position; lines: string[] }[] = [
  {
    name: "St Dunstan's clock",
    position: { x: -6, y: 2.5, z: 20 },
    lines: [
      "This is the clock of St Dunstan-in-the-West, made in 1671. It is said to be the first public clock in London with a minute hand.",
      "Above it, two giants strike the hours and the quarters upon the bells with their clubs. Crowds gather in Fleet Street to watch them.",
    ],
  },
  {
    name: "No. 17 Gough Square",
    position: { x: -60, y: 2.5, z: -139 },
    lines: [
      "This is No. 17 Gough Square. Dr Johnson lived here from 1748 to 1759.",
      "He compiled his Dictionary in the garret at the top of the house, with the help of six assistants.",
      "He has since moved to JOHNSON'S COURT, which is close by.",
    ],
  },
]

export const groundStyle = {
  /** World units covered by one cobblestone texture tile */
  tileX: 1.4,
  tileZ: 2.6,
}

const stairs: PlatformSpec[] = Array.from({ length: 6 }, (_, i) => ({
  x: 7,
  y: 1 + i * 1.5,
  z: -10 + i * 2,
  width: 2,
  depth: 2,
}))

const marketStalls: PlatformSpec[] = [
  { x: -5, y: 1.5, z: -30, width: 4, depth: 3 },
  { x: -5, y: 3, z: -35, width: 3, depth: 3 },
  { x: -5, y: 4.5, z: -40, width: 3, depth: 3 },
  { x: -5, y: 6, z: -45, width: 3, depth: 3 },
]

const floatingHops: PlatformSpec[] = [
  { x: 5, y: 1.5, z: -55, width: 4, depth: 4 },
  { x: 2, y: 3.5, z: -60, width: 2, depth: 2 },
  { x: -1, y: 5.5, z: -64, width: 2, depth: 2 },
  { x: -4, y: 7.5, z: -68, width: 2, depth: 2 },
]

const crates: PlatformSpec[] = [
  { x: 6, y: 1.5, z: -85, width: 2, depth: 2 },
  { x: 6, y: 3, z: -88, width: 2, depth: 2 },
]

const cart: PlatformSpec = { x: -5, y: 1.5, z: -100, width: 4, depth: 2 }

const ledgeStep: PlatformSpec = { x: 0, y: 2.5, z: -116, width: 2, depth: 2 }
const ledge: PlatformSpec = { x: 0, y: 4, z: -120, width: 6, depth: 2 }

/** Barrels stacked outside a cooper's in Fetter Lane */
const fetterLaneBarrels: PlatformSpec[] = [
  { x: -30, y: 1.5, z: -52, width: 3, depth: 3 },
  { x: -35, y: 3, z: -52, width: 3, depth: 3 },
]

/** Stalls in Fleet Market, over the old Fleet Ditch */
const fleetMarketStalls: PlatformSpec[] = [
  { x: -38, y: 1.5, z: -210, width: 4, depth: 3 },
  { x: -48, y: 1.5, z: -210, width: 4, depth: 3 },
]

/** Crates waiting to be carried up Ludgate Hill */
const ludgateCrates: PlatformSpec[] = [
  { x: 5, y: 1.5, z: -250, width: 2, depth: 2 },
  { x: 5, y: 3, z: -253, width: 2, depth: 2 },
]

export const platformSpecs: PlatformSpec[] = [
  // The originals, beside the time machine
  { x: 3, y: 1.5, z: -2, width: 4, depth: 4 },
  { x: -4, y: 3, z: 3, width: 3, depth: 3 },
  { x: 0, y: 4.5, z: 6, width: 5, depth: 2 },
  { x: -6, y: 1, z: -5, width: 1, depth: 1 },
  { x: 5, y: 1, z: 5, width: 2, depth: 1 },
  ...stairs,
  ...marketStalls,
  ...floatingHops,
  ...crates,
  cart,
  ledgeStep,
  ledge,
  ...fetterLaneBarrels,
  ...fleetMarketStalls,
  ...ludgateCrates,
]

/**
 * St Paul's, inside. Local coordinates run from the west door (0, 0)
 * eastwards to -z; the dome stands over the crossing.
 */
export const stPaulsPlan = {
  origin: { x: 1000, z: -1000 },
  /** Half the width of the nave and quire */
  naveHalf: 15,
  /** Half the length of the transepts, end to end */
  transeptHalf: 40,
  crossing: { z0: -85, z1: -55, centre: -70 },
  quireEnd: -120,
  /** The walls rise this high; the dome above */
  wallHeight: 22,
  dome: { radius: 14.5 },
  /** The Whispering Gallery: a ring round the base of the dome */
  gallery: { radius: 13.6, top: 22.5 },
  /** The spiral stair up to the gallery, in the north transept */
  stair: { x: -18.5, z: -64, radius: 3, steps: 16 },
}

export const puddingPositions: Position[] = [
  // Near the time machine
  ...line({ x: 0, y: 1, z: -15 }, { x: 6, y: 1, z: -15 }, 2),
  { x: -4, y: 4.5, z: 3 },
  ...stairs.filter((_, i) => i % 2 === 1).map(onTop),
  // Behind you, towards Temple Bar
  { x: 0, y: 1, z: 15 },
  // Up the street
  { x: 0, y: 1, z: -35 },
  ...marketStalls.filter((_, i) => i !== 0).map(onTop),
  ...floatingHops.filter((_, i) => i % 2 === 1).map(onTop),
  { x: 6, y: 1, z: -80 },
  onTop(crates[1]),
  onTop(cart),
  { x: 0, y: 1, z: -98 },
  { x: 0, y: 5, z: -120 },

  // The side streets
  { x: -37, y: 1, z: 70 }, // Chancery Lane
  { x: 26, y: 1, z: 78 }, // Inner Temple Lane
  onTop(fetterLaneBarrels[1]),
  { x: -66, y: 1, z: -50 }, // the far end of Fetter Lane
  { x: 56, y: 1, z: -70 }, // Whitefriars Street
  { x: -55, y: 1, z: -145 }, // Gough Square
  { x: -55, y: 1, z: -133 },
  { x: 36, y: 1, z: -165 }, // Bride Lane
  { x: -62, y: 1, z: -178 }, // Shoe Lane
  onTop(fleetMarketStalls[1]),

  // Further afield
  { x: -66, y: 1, z: 70 }, // the far end of Chancery Lane
  { x: -36, y: 1, z: -116 }, // Johnson's Court
  { x: -48, y: 1, z: -148 }, // Gough Square
  { x: -30, y: 1, z: -140 }, // Wine Office Court
  { x: -40, y: 1, z: -178 }, // Shoe Lane
  onTop(fleetMarketStalls[0]),
  { x: 55, y: 1, z: -208 }, // New Bridge Street
  onTop(ludgateCrates[1]), // Ludgate Hill

  // Out in the open, on the way along
  { x: 2, y: 1, z: 40 }, // Fleet Street, by St Dunstan's
  { x: 0, y: 1, z: -60 }, // Fleet Street
  { x: 0, y: 1, z: -150 },
  { x: 0, y: 1, z: -185 },
  { x: -20, y: 1, z: -110 }, // the passage into Johnson's Court
  { x: 0, y: 1, z: -228 }, // Ludgate Hill

  // Indoors: one in each, in plain sight as you come in
  { x: 442.6, y: 2.15, z: -130.6 }, // the Cheshire Cheese: on the bar
  { x: 503.95, y: 2.05, z: -74.6 }, // the Bookseller's: on the counter
  { x: 544.55, y: 2.2, z: -48.6 }, // the Grecian: on the bar
  { x: 578.8, y: 1.95, z: -124.3 }, // the Printer's: on the ink table
  { x: 618, y: 1, z: -197.5 }, // St Bride's: before the altar
  { x: 657, y: 2.05, z: -238.6 }, // the Old Bailey: produced in evidence
  { x: 705.5, y: 1, z: 20 }, // St Dunstan's: up the aisle
  { x: 1000, y: 1, z: -1070 }, // St Paul's: on the star under the dome
]

export const npcSpecs: NpcSpec[] = [
  {
    name: "the Gentleman",
    sprite: "assets/sprites/man.png",
    position: { x: -4, y: 2, z: -100 },
    conversations: dialogue.man,
    patrol: { axis: "z", min: -100, max: -20, speed: 0.02 },
  },
  {
    name: "the Aristocrat",
    sprite: "assets/sprites/aristo.png",
    position: { x: 0, y: 2, z: -95 },
    conversations: dialogue.aristo,
    // He comes over to be admired
    approaches: 12,
    patrol: { axis: "z", min: -100, max: -30, speed: 0.02 },
  },
  {
    name: "the Lady",
    sprite: "assets/sprites/woman.png",
    position: { x: 2, y: 2, z: -90 },
    conversations: dialogue.woman,
    patrol: { axis: "z", min: -100, max: -25, speed: 0.03 },
  },
  {
    name: "the Rotund Gentleman",
    sprite: "assets/sprites/rotund-man.png",
    // In plain view, straight ahead as you set off. He hails you as you come up.
    position: { x: -2.5, y: 2, z: -7 },
    conversations: dialogue.rotundMan,
    greets: true,
  },
  {
    name: "the Rotund Lady",
    sprite: "assets/sprites/rotund-woman.png",
    position: { x: -5, y: 2, z: -11 },
    conversations: [
      dialogue.rotundWoman.first,
      () => dialogue.rotundWoman.progress(state.plumPuddingCount),
    ],
    patrol: { axis: "x", min: -6, max: -2, speed: 0.02 },
  },

  // Each of these appears if its sprite exists (see ART.md)
  {
    name: "the Town Crier",
    sprite: "assets/sprites/town-crier.png",
    // A little way up Fleet Street from the time machine, crying the news
    position: { x: 0, y: 2, z: -24 },
    conversations: dialogue.townCrier,
    patrol: { axis: "x", min: -3, max: 3, speed: 0.015 },
    // He cries his news at you as you come up, without PRESS E
    greets: true,
    optional: true,
  },
  {
    name: "the Coffee House Gentleman",
    sprite: "assets/sprites/coffee-gentleman.png",
    position: { x: 538, y: 2, z: -47.6 },
    conversations: dialogue.coffeeGentleman,
    optional: true,
  },
  {
    name: "the Street Urchin",
    sprite: "assets/sprites/urchin.png",
    position: { x: 3, y: 1.6, z: -82 },
    conversations: dialogue.urchin,
    scale: 2.2,
    optional: true,
  },
]

/** Z position of Temple Bar, the gateway at the western end of Fleet Street */
export const TEMPLE_BAR_Z = 92

/** Projecting trade signs, hanging from iron brackets on the house fronts */
export interface ShopSign {
  label: string
  /** The point on the wall the bracket is fixed to */
  at: { x: number; z: number }
  /** The direction the sign projects from the wall */
  outward: Edge
  background?: string
  text?: string
  /** Size relative to a Fleet Street sign (default 1) */
  scale?: number
}

/** A sign on the north (left) or south (right) side of Fleet Street */
const fleet = (side: "left" | "right", z: number): Pick<ShopSign, "at" | "outward"> =>
  side === "left"
    ? { at: { x: -W, z }, outward: "+x" }
    : { at: { x: W, z }, outward: "-x" }

export const shopSigns: ShopSign[] = [
  { label: "PERUKE MAKER\nWigs Dressed", ...fleet("right", -28), background: "#5a1f1f" },
  { label: "THE GRECIAN\nCOFFEE HOUSE", ...fleet("right", -50), background: "#2b1d12" },
  { label: "BOOKSELLER\n& STATIONER", ...fleet("left", -76), background: "#1f2f4a" },
  { label: "TOBACCONIST", ...fleet("right", -98), background: "#3d3016" },
  { label: "PRINTER", ...fleet("left", -124), background: "#222" },
  // At the mouth of Wine Office Court, and again over the tavern door
  { label: "THE CHESHIRE\nCHEESE", ...fleet("left", -135), background: "#3b1c0e" },
  {
    label: "THE CHESHIRE\nCHEESE",
    at: { x: -22, z: -138 },
    outward: "-z",
    background: "#3b1c0e",
    scale: 0.6,
  },
  { label: "COOPER", at: { x: -30, z: -45 }, outward: "-z", background: "#3a2a1a", scale: 0.8 },
  { label: "GOLDSMITH", ...fleet("right", 40), background: "#2e2a14" },
]

// ── The crowd ────────────────────────────────────────────

/** The clergy, in all the churches */
const VICAR = "assets/sprites/vicar.png"

const passerBy = {
  gentleman: { name: "a Gentleman", sprite: "assets/sprites/man.png" },
  lady: { name: "a Lady", sprite: "assets/sprites/woman.png" },
  fashionable: { name: "a Gentleman of Fashion", sprite: "assets/sprites/aristo.png" },
  stoutGentleman: { name: "a Stout Gentleman", sprite: "assets/sprites/rotund-man.png" },
  stoutLady: { name: "a Stout Lady", sprite: "assets/sprites/rotund-woman.png" },
}

export type PasserByKind = keyof typeof passerBy

export interface CrowdSpec {
  name: string
  sprite: string
  position: Position
  patrol?: Patrol
}

/** Someone walking up and down a street, between `min` and `max` along `axis` */
const walker = (
  kind: PasserByKind,
  axis: "x" | "z",
  fixed: number,
  min: number,
  max: number,
  speed = 0.025
): CrowdSpec => ({
  ...passerBy[kind],
  position: axis === "z" ? { x: fixed, y: 2, z: (min + max) / 2 } : { x: (min + max) / 2, y: 2, z: fixed },
  patrol: { axis, min, max, speed },
})

/** Someone standing still */
const standing = (kind: PasserByKind, x: number, z: number): CrowdSpec => ({
  ...passerBy[kind],
  position: { x, y: 2, z },
})

/** Passers-by in the streets. Each says one of the crowd lines in dialogue.ts. */
export const crowdSpecs: CrowdSpec[] = [
  // Fleet Street
  walker("gentleman", "z", -3, 40, 90, 0.03),
  walker("lady", "z", 3.5, 20, 80),
  standing("stoutLady", -5.5, 32),
  walker("fashionable", "z", 5, -60, -12, 0.02),
  walker("stoutGentleman", "z", 4.5, -190, -140, 0.015),
  walker("gentleman", "z", -2.5, -190, -125, 0.03),
  walker("fashionable", "z", 5.5, -170, -110, 0.02),
  walker("lady", "z", -4.5, -160, -118, 0.025),
  standing("gentleman", 6, -126),
  // Chancery Lane and the Temple
  walker("gentleman", "x", 68, -60, -15, 0.03),
  walker("lady", "x", 72, -50, -20),
  walker("stoutGentleman", "x", 78, 12, 27, 0.015),
  // Fetter Lane
  walker("stoutLady", "x", -47.5, -60, -15, 0.02),
  walker("gentleman", "x", -53, -65, -42),
  // Whitefriars Street
  walker("lady", "x", -68, 15, 55),
  walker("stoutGentleman", "x", -72, 20, 50, 0.015),
  // Gough Square and Wine Office Court
  walker("gentleman", "x", -132, -58, -42, 0.02),
  walker("lady", "x", -146, -60, -40),
  walker("fashionable", "x", -140, -34, -14, 0.02),
  // Bride Lane and Shoe Lane
  walker("lady", "x", -165, 12, 38),
  walker("stoutGentleman", "x", -177, -65, -15, 0.015),
  walker("gentleman", "x", -180, -60, -20, 0.03),
  // Fleet Market and New Bridge Street
  walker("lady", "x", -205, -55, -20),
  walker("stoutLady", "x", -213, -52, -25, 0.02),
  walker("gentleman", "x", -207, 15, 55, 0.03),
  walker("fashionable", "x", -212, 10, 50, 0.02),
  // Ludgate Hill
  walker("gentleman", "z", -3, -300, -225, 0.03),
  walker("lady", "z", 4, -290, -230),
  walker("stoutGentleman", "z", 0, -280, -240, 0.015),
]

/** The people indoors, each with what they say */
export const indoorPeople: NpcSpec[] = [
  // The Cheshire Cheese
  {
    name: "the Landlord",
    sprite: passerBy.stoutGentleman.sprite,
    position: { x: 444, y: 2, z: -129.3 },
    conversations: tavern.landlord,
  },
  { ...passerBy.gentleman, position: { x: 438.2, y: 2, z: -136.6 }, conversations: [tavern.customers[0]] },
  { ...passerBy.stoutLady, position: { x: 433.8, y: 2, z: -132 }, conversations: [tavern.customers[1]] },
  { ...passerBy.fashionable, position: { x: 440.4, y: 2, z: -136.4 }, conversations: [tavern.customers[2]] },
  // The Bookseller's (the Bookseller himself runs the Spelling Bee)
  { ...passerBy.lady, position: { x: 507.5, y: 2, z: -73 }, conversations: bookshop.customer },
  // The Grecian Coffee House
  {
    name: "the Coffee Woman",
    sprite: passerBy.lady.sprite,
    position: { x: 545.3, y: 2, z: -50 },
    conversations: coffeeHouse.coffeeWoman,
  },
  { ...passerBy.gentleman, position: { x: 535.5, y: 2, z: -52.2 }, conversations: [coffeeHouse.customers[0]] },
  { ...passerBy.stoutGentleman, position: { x: 540.5, y: 2, z: -52.4 }, conversations: [coffeeHouse.customers[1]] },
  { ...passerBy.fashionable, position: { x: 543, y: 2, z: -52.3 }, conversations: [coffeeHouse.customers[2]] },
  // The Printer's
  {
    name: "the Printer",
    sprite: passerBy.stoutGentleman.sprite,
    position: { x: 580.5, y: 2, z: -120.6 }, // to one side, by the window
    conversations: printer.printer,
  },
  {
    name: "a Compositor",
    sprite: passerBy.gentleman.sprite,
    position: { x: 572, y: 2, z: -124 },
    conversations: printer.compositor,
  },
  // St Dunstan's
  {
    name: "the Vicar",
    sprite: VICAR,
    position: { x: 712, y: 2, z: 20 },
    conversations: stDunstans.sexton,
  },
  // St Bride's
  {
    name: "the Vicar",
    sprite: VICAR,
    position: { x: 618, y: 2, z: -192 },
    conversations: church.verger,
  },
  // St Paul's
  {
    name: "the Canon",
    sprite: VICAR,
    position: { x: 1003, y: 2, z: -1048 },
    conversations: stPauls.canon,
  },
  { ...passerBy.stoutLady, position: { x: 622.6, y: 2, z: -178.6 }, conversations: church.worshipper },
]

/** Behind the counter at the Bookseller's */
export const bookseller = {
  sprite: "assets/sprites/bookseller.png",
  fallbackSprite: passerBy.gentleman.sprite,
  position: { x: 502.2, y: 2, z: -76 },
}

/** The court at the Old Bailey: the Judge, the prisoner, a witness and the jury */
export const courtCast = {
  judge: { name: "the Judge", sprite: passerBy.fashionable.sprite, position: { x: 651.8, y: 3.5, z: -239 } },
  /** In the dock, to the Judge's left as you come in */
  prisoner: { name: "the Prisoner", sprite: passerBy.stoutLady.sprite, position: { x: 655.5, y: 2.6, z: -232.4 } },
  witness: { name: "the Watchman", sprite: passerBy.stoutGentleman.sprite, position: { x: 655.4, y: 3.0, z: -245.7 } },
  jurymen: [
    { x: 658.6, z: -246.6, sprite: passerBy.gentleman.sprite },
    { x: 659.9, z: -246.6, sprite: passerBy.stoutGentleman.sprite },
    { x: 661.2, z: -246.6, sprite: passerBy.gentleman.sprite },
    { x: 662.4, z: -246.6, sprite: passerBy.stoutGentleman.sprite },
  ],
}

/**
 * Where something is, in words: the room it is in, or the street.
 * Used by the Historian to say where a pudding is still to be found.
 */
export const placeName = (x: number, z: number): { name: string; indoors: boolean } | null => {
  const room = interiorAt(x, z)
  if (room) return { name: interiors[room].name, indoors: true }
  for (const street of streetList) {
    if (inside(street.rect, x, z)) {
      const name = street.name === "Gough Square passage" ? "the passage to Gough Square" : street.name
      return { name, indoors: false }
    }
  }
  return null
}

/** Where a room is, out in the street: its street door */
export const streetDoorOf = (x: number, z: number): { x: number; z: number } => {
  const room = interiorAt(x, z)
  return room ? interiors[room].streetDoor : { x, z }
}

/** Things in the long streets the Historian can name, to say whereabouts */
const landmarksForHints: { name: string; x: number; z: number }[] = [
  { name: "my TIME MACHINE", x: 1, z: 0 },
  { name: "TEMPLE BAR", x: 0, z: 92 },
  { name: "ST DUNSTAN'S CHURCH", x: -8, z: 20 },
  { name: "the market stalls", x: -5, z: -38 },
  { name: "the GRECIAN COFFEE HOUSE", x: 8, z: -50 },
  { name: "the BOOKSELLER'S", x: -8, z: -76 },
  { name: "the passage to JOHNSON'S COURT", x: -8, z: -110 },
  { name: "the PRINTER'S", x: -8, z: -124 },
  { name: "the CHESHIRE CHEESE", x: -8, z: -136 },
  { name: "BRIDE LANE", x: 8, z: -165 },
  { name: "FLEET MARKET", x: -35, z: -208 },
  { name: "NEW BRIDGE STREET", x: 35, z: -208 },
  { name: "the SESSIONS HOUSE", x: -8, z: -225 },
  { name: "ST PAUL'S", x: 0, z: -300 },
]

/** The landmark nearest a point, for a more exact direction */
export const nearestLandmark = (x: number, z: number): string =>
  landmarksForHints.reduce((best, l) =>
    Math.hypot(l.x - x, l.z - z) < Math.hypot(best.x - x, best.z - z) ? l : best
  ).name

/**
 * Oil lamps on iron posts, standing at the edge of the streets and courts.
 * They glow, which shows best when night falls for the fireworks.
 */
export const lanternPositions: { x: number; z: number }[] = [
  // Fleet Street, the north side
  ...[86, 45, -9, -60, -95, -130, -160, -195].map((z) => ({ x: -7.3, z })),
  // Fleet Street, the south side
  ...[62, 20, -36, -78, -112, -145, -180].map((z) => ({ x: 7.3, z })),
  // Ludgate Hill, up to St Paul's
  { x: -7.3, z: -245 },
  { x: 7.3, z: -262 },
  { x: -7.3, z: -285 },
  { x: 7.3, z: -302 },
  // The lanes
  { x: -30, z: 74.3 }, // Chancery Lane
  { x: 20, z: 79.3 }, // Inner Temple Lane
  { x: -50, z: -45.7 }, // Fetter Lane
  { x: 30, z: -66.7 }, // Whitefriars Street
  { x: 18, z: -162.7 }, // Bride Lane
  { x: -35, z: -174.7 }, // Shoe Lane
  { x: -34, z: -242.3 }, // Old Bailey
  // The courts and Gough Square
  { x: -12, z: -141.3 }, // Wine Office Court
  { x: -31, z: -100.7 }, // Johnson's Court
  { x: -31, z: -119.3 },
  { x: -61.3, z: -129 }, // Gough Square
  { x: -37, z: -149.3 },
  // Fleet Market and New Bridge Street
  { x: -25, z: -215.3 },
  { x: 25, z: -215.3 },
]
