import type { Patrol } from "../entities/character"
import { dialogue } from "../constants/dialogue"
import { state } from "../state"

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
}

export interface ShopSign {
  label: string
  side: "left" | "right"
  z: number
  background?: string
  text?: string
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

// The player starts at z = 5 facing -z. Fleet Street runs away from you to
// Johnson's Court at z ≈ -165.

export const ground = {
  x: 0,
  y: 0,
  z: 0,
  width: 20,
  depth: 400,
  repeatX: 15,
  repeatZ: 150,
}

export const houseRows = {
  startZ: -158,
  numHouses: 31,
  spacing: 8,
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
]

export const puddingPositions: Position[] = [
  // Near the time machine
  ...line({ x: 0, y: 1, z: -15 }, { x: 6, y: 1, z: -15 }, 7),
  { x: -4, y: 4.5, z: 3 },
  { x: -6, y: 4.5, z: 3 },
  ...stairs.map(onTop),
  // Behind you! Nobody ever looks behind them
  ...line({ x: -4, y: 1, z: 15 }, { x: 4, y: 1, z: 15 }, 5),
  // Up the street
  ...line({ x: 0, y: 1, z: -22 }, { x: 0, y: 1, z: -48 }, 5),
  ...marketStalls.map(onTop),
  ...floatingHops.map(onTop),
  { x: -4, y: 12, z: -68 }, // a leap of faith
  { x: 6, y: 1, z: -80 },
  ...crates.map(onTop),
  onTop(cart),
  // (The 50th pudding is the one the Aristocrat is sitting on)
  ...line({ x: 0, y: 1, z: -90 }, { x: 0, y: 1, z: -110 }, 4),
  ...line({ x: -2, y: 5, z: -120 }, { x: 2, y: 5, z: -120 }, 3),
  // The approach to Johnson's Court
  ...line({ x: 5, y: 1, z: -125 }, { x: 5, y: 1, z: -145 }, 4),
]

export const npcSpecs: NpcSpec[] = [
  {
    name: "the Gentleman",
    sprite: "/assets/sprites/man.png",
    position: { x: -4, y: 2, z: -100 },
    conversations: dialogue.man,
    patrol: { axis: "z", min: -100, max: -20, speed: 0.02 },
  },
  {
    name: "the Aristocrat",
    sprite: "/assets/sprites/aristo.png",
    position: { x: 0, y: 2, z: -95 },
    conversations: dialogue.aristo,
    patrol: { axis: "z", min: -100, max: -30, speed: 0.02 },
  },
  {
    name: "the Lady",
    sprite: "/assets/sprites/woman.png",
    position: { x: 2, y: 2, z: -90 },
    conversations: dialogue.woman,
    patrol: { axis: "z", min: -100, max: -25, speed: 0.03 },
  },
  {
    name: "the Rotund Gentleman",
    sprite: "/assets/sprites/rotund-man.png",
    position: { x: 8, y: 2, z: -5 },
    conversations: dialogue.rotundMan,
    patrol: { axis: "z", min: -8, max: -2, speed: 0.01 },
  },
  {
    name: "the Rotund Lady",
    sprite: "/assets/sprites/rotund-woman.png",
    position: { x: -8, y: 2, z: -7 },
    conversations: [
      dialogue.rotundWoman.first,
      () => dialogue.rotundWoman.progress(state.plumPuddingCount),
    ],
    patrol: { axis: "x", min: -8, max: -3, speed: 0.03 },
  },

  // These appear once their sprites exist (see ART.md)
  {
    name: "the Town Crier",
    sprite: "/assets/sprites/town-crier.png",
    position: { x: -2, y: 2, z: -12 },
    conversations: dialogue.townCrier,
    patrol: { axis: "x", min: -3, max: 3, speed: 0.015 },
    optional: true,
  },
  {
    name: "the Coffee House Gentleman",
    sprite: "/assets/sprites/coffee-gentleman.png",
    position: { x: 5, y: 2, z: -50 },
    conversations: dialogue.coffeeGentleman,
    patrol: { axis: "z", min: -52, max: -46, speed: 0.01 },
    optional: true,
  },
  {
    name: "the Bookseller",
    sprite: "/assets/sprites/bookseller.png",
    position: { x: -5.5, y: 2, z: -76 },
    conversations: dialogue.bookseller,
    optional: true,
  },
  {
    name: "the Street Urchin",
    sprite: "/assets/sprites/urchin.png",
    position: { x: 3, y: 1.6, z: -82 },
    conversations: dialogue.urchin,
    scale: 2.2,
    optional: true,
  },
]

/** Z position of Temple Bar, the gateway at the near end of Fleet Street */
export const TEMPLE_BAR_Z = 92

/** Projecting trade signs along the street */
export const shopSigns: ShopSign[] = [
  { label: "PERUKE MAKER\nWigs Dressed", side: "right", z: -28, background: "#5a1f1f" },
  { label: "THE GRECIAN\nCOFFEE HOUSE", side: "right", z: -50, background: "#2b1d12" },
  { label: "BOOKSELLER\n& STATIONER", side: "left", z: -76, background: "#1f2f4a" },
  { label: "TOBACCONIST", side: "right", z: -98, background: "#3d3016" },
  { label: "PRINTER", side: "left", z: -112, background: "#222" },
  { label: "THE CHESHIRE\nCHEESE", side: "left", z: -140, background: "#3b1c0e" },
]
