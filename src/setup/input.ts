import { playerPhysics } from "../constants/playerPhysics"
import { state } from "../state"

const keys: Record<string, boolean> = {}

/** Releases every held key, e.g. when a conversation begins */
export const clearKeys = (): void => {
  for (const key in keys) keys[key] = false
}

const canAct = (): boolean =>
  state.introductorySpeechComplete && !state.inConversation && !state.gameComplete

export const setupInput = (): Record<string, boolean> => {
  window.addEventListener("keydown", (e: KeyboardEvent) => {
    if (canAct()) {
      keys[e.key.toLowerCase()] = true
    }
  })

  window.addEventListener("keyup", (e: KeyboardEvent) => {
    if (state.introductorySpeechComplete) {
      keys[e.key.toLowerCase()] = false
    }
  })

  // Jump
  window.addEventListener("keydown", (e: KeyboardEvent) => {
    if (canAct() && e.key === " " && playerPhysics.yVelocity === 0) {
      playerPhysics.yVelocity = playerPhysics.jumpStrength
    }
  })

  return keys
}
