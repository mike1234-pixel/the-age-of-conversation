import type { PerspectiveCamera, Scene } from "three"
import { interiors, type Edge, type InteriorKey, type InteriorSpec } from "../levels/fleetStreet"
import { roomBuilders } from "../entities/roomBuilders"
import { buildDoor, buildWayOut } from "../entities/door"
import { playerPhysics } from "../constants/playerPhysics"
import { playDoor } from "../audio/sfx"
import { wait } from "../ui/dialogueBox"
import { hideHint } from "../ui/notifications"
import { state } from "../state"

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

const outward: Record<Edge, [number, number]> = {
  "+x": [1, 0],
  "-x": [-1, 0],
  "+z": [0, 1],
  "-z": [0, -1],
}

/**
 * The space just in front of a door: walk into it and you go through.
 * @param wall - The point on the wall where the door is
 * @param facing - The way the door faces
 */
const doorway = (wall: { x: number; z: number }, facing: Edge, width: number) => {
  const [ox, oz] = outward[facing]
  return (x: number, z: number) => {
    const dx = x - wall.x
    const dz = z - wall.z
    const along = dx * ox + dz * oz // how far out from the wall
    const across = Math.abs(dx * oz - dz * ox) // how far along the wall from the door
    return along > -0.8 && along < 1.0 && across < width / 2
  }
}

/** A door you go through by walking into it */
interface Threshold {
  isIn: (x: number, z: number) => boolean
  /** Goes through; resolves true if the player went in */
  go: () => Promise<boolean | void>
  /** Called once the player is through, and free to act */
  after?: () => void
  /** Only goes off as you step into it, not while you stand there */
  armed: boolean
}

/**
 * Builds the rooms you can go into, and their doors. Walk into a door to go
 * through it.
 * @param mayEnter - Asked before going in; returns false to keep the player out
 * @returns Updates to call every frame
 */
export const setupInteriors = (
  scene: Scene,
  camera: PerspectiveCamera,
  mayEnter: Partial<Record<InteriorKey, () => Promise<boolean>>> = {},
  onEnter: Partial<Record<InteriorKey, () => void>> = {}
): (() => void) => {
  const thresholds: Threshold[] = []

  const updates = (Object.keys(interiors) as InteriorKey[]).map((key) => {
    const spec: InteriorSpec = interiors[key]
    const scale = spec.door.scale ?? 1
    const updateDoor = buildDoor(scene, camera, spec.streetDoor, spec.streetDoor.facing, spec.door)
    thresholds.push({
      isIn: doorway(spec.streetDoor, spec.streetDoor.facing, 1.9 * scale),
      go: async () => {
        const allowed = await (mayEnter[key]?.() ?? Promise.resolve(true))
        if (allowed) await goThrough(camera, spec.inside)
        return allowed
      },
      after: () => onEnter[key]?.(),
      armed: true,
    })

    // Inside, the way out is just as plain: the door stands open on to the street
    const inward = { x: -Math.sin(spec.inside.yaw), z: -Math.cos(spec.inside.yaw) }
    const { x0, x1, z0, z1 } = spec.floor
    const wall =
      Math.abs(inward.x) > 0.5
        ? { x: inward.x < 0 ? x1 : x0, z: spec.exit.z }
        : { x: spec.exit.x, z: inward.z < 0 ? z1 : z0 }
    const facing: Edge =
      Math.abs(inward.x) > 0.5 ? (inward.x < 0 ? "-x" : "+x") : inward.z < 0 ? "-z" : "+z"
    const size = spec.height >= 7 ? 1.2 : 1
    const updateExit = buildWayOut(scene, camera, wall, facing, size)
    thresholds.push({
      isIn: doorway(wall, facing, 1.9 * size),
      go: () => goThrough(camera, spec.outside),
      armed: true,
    })

    const updateRoom = roomBuilders[key](scene, spec)
    return () => {
      updateDoor()
      updateExit()
      updateRoom()
    }
  })

  let busy = false
  const checkThresholds = () => {
    const { x, z } = camera.position
    const ready =
      !busy &&
      state.introductorySpeechComplete &&
      !state.inConversation &&
      !state.gameComplete &&
      !state.dashActive
    for (const threshold of thresholds) {
      const inside = threshold.isIn(x, z)
      if (!inside) {
        threshold.armed = true
        continue
      }
      if (!ready || !threshold.armed) continue
      threshold.armed = false
      busy = true
      state.inConversation = true
      hideHint()
      threshold
        .go()
        .finally(() => {
          state.inConversation = false
          busy = false
        })
        .then((entered) => {
          if (entered) threshold.after?.()
        })
      return
    }
  }

  return () => {
    updates.forEach((update) => update())
    checkThresholds()
  }
}
