import type { Scene } from "three"
import type { InteriorKey, InteriorSpec } from "../levels/fleetStreet"
import {
  buildBookseller,
  buildCheshireCheese,
  buildCoffeeHouse,
  buildJohnsonsParlour,
  buildOldBailey,
  buildPrinter,
  buildStBridesInside,
  buildStDunstansInside,
} from "./rooms"
import { buildStPaulsInside } from "./stPauls"

/** Builds each room's furniture; returns its per-frame update */
export const roomBuilders: Record<InteriorKey, (scene: Scene, spec: InteriorSpec) => () => void> = {
  johnsonsHouse: buildJohnsonsParlour,
  cheshireCheese: buildCheshireCheese,
  bookseller: buildBookseller,
  coffeeHouse: buildCoffeeHouse,
  printer: buildPrinter,
  stBrides: buildStBridesInside,
  oldBailey: buildOldBailey,
  stDunstans: buildStDunstansInside,
  stPauls: buildStPaulsInside,
}
