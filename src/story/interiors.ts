import type { PerspectiveCamera, Scene } from "three"
import { interiors, type InteriorKey, type InteriorSpec } from "../levels/fleetStreet"
import { roomBuilders } from "../entities/rooms"
import { buildDoor } from "../entities/door"
import { Spot } from "../entities/spot"
import { registerInteractive } from "../setup/interactions"
import { playerPhysics } from "../constants/playerPhysics"
import { playDoor } from "../audio/sfx"
import { wait } from "../ui/dialogueBox"

type Place = { x: number; z: number; yaw: number }

const EYE_HEIGHT = 2.5
const FADE_MS = 280

/** Steps through a door: a fade to black, the door, and you're on the other side */
const goThrough = async (camera: PerspectiveCamera, to: Place): Promise<void> => {
  const fade = document.createElement("div")
  fade.className = "door-fade"
  ;(document.getElementById("game-container") ?? document.body).appendChild(fade)
  playDoor()
  await wait(FADE_MS)
  camera.position.set(to.x, EYE_HEIGHT, to.z)
  camera.rotation.set(0, to.yaw, 0)
  playerPhysics.yVelocity = 0
  await wait(200)
  fade.classList.add("door-fade-out")
  await wait(FADE_MS)
  fade.remove()
}

/** The point just in front of a door, where the player stands to use it */
const inFrontOf = ({ x, z, facing }: InteriorSpec["streetDoor"]) => ({
  x: x + (facing === "+x" ? 1 : facing === "-x" ? -1 : 0),
  y: EYE_HEIGHT,
  z: z + (facing === "+z" ? 1 : facing === "-z" ? -1 : 0),
})

/**
 * Builds the rooms you can go into, and their doors.
 * @param mayEnter - Asked before going in; returns false to keep the player out
 * @returns Updates to call every frame (the fires flicker)
 */
export const setupInteriors = (
  scene: Scene,
  camera: PerspectiveCamera,
  mayEnter: Partial<Record<InteriorKey, () => Promise<boolean>>> = {}
): (() => void) => {
  const updates = (Object.keys(interiors) as InteriorKey[]).map((key) => {
    const spec: InteriorSpec = interiors[key]
    buildDoor(scene, spec.streetDoor, spec.streetDoor.facing, spec.door)

    registerInteractive(
      new Spot(spec.name, inFrontOf(spec.streetDoor)),
      async () => {
        const allowed = await (mayEnter[key]?.() ?? Promise.resolve(true))
        if (allowed) await goThrough(camera, spec.inside)
      },
      "ENTER",
      { silent: true }
    )
    registerInteractive(
      new Spot(spec.exit.name, { x: spec.exit.x, y: EYE_HEIGHT, z: spec.exit.z }),
      () => goThrough(camera, spec.outside),
      "GO OUT TO",
      { silent: true }
    )
    return roomBuilders[key](scene, spec)
  })

  return () => updates.forEach((update) => update())
}
