import type { Character } from "../entities/character"
import { INTERACT_DISTANCE } from "../constants/gameplay"
import { state } from "../state"
import { beginConversation, endConversation } from "../ui/dialogueBox"

interface Position {
  x: number
  y: number
  z: number
}

interface Interactive {
  character: Character
  onInteract: () => Promise<void>
}

const interactives: Interactive[] = []
let nearest: Interactive | null = null
let busy = false
let prompt: HTMLDivElement | null = null

const getPrompt = (): HTMLDivElement => {
  if (prompt) return prompt
  prompt = document.createElement("div")
  prompt.className = "interact-prompt"
  prompt.hidden = true
  ;(document.getElementById("game-container") ?? document.body).appendChild(prompt)
  return prompt
}

/** Lets the player PRESS E TO CONVERSE with a character */
export const registerInteractive = (
  character: Character,
  onInteract: () => Promise<void>
): void => {
  interactives.push({ character, onInteract })
}

/** Runs a scripted conversation in the dialogue box, freezing the player */
export const converse = async (script: () => Promise<void>): Promise<void> => {
  busy = true
  getPrompt().hidden = true
  beginConversation()
  try {
    await script()
  } finally {
    if (!state.gameComplete) endConversation()
    busy = false
  }
}

const canInteract = () =>
  state.introductorySpeechComplete &&
  !state.inConversation &&
  !state.gameComplete &&
  !busy

/** Called every frame to find who is in range and show the prompt */
export const updateInteractions = (player: Position): void => {
  nearest = null
  let best = INTERACT_DISTANCE

  if (canInteract()) {
    for (const interactive of interactives) {
      const distance = interactive.character.distanceTo(player)
      if (distance <= best) {
        best = distance
        nearest = interactive
      }
    }
  }

  const el = getPrompt()
  el.hidden = !nearest
  if (nearest) {
    el.textContent = `PRESS E TO CONVERSE WITH ${nearest.character.name.toUpperCase()}`
  }
}

export const setupInteractions = (): void => {
  window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() !== "e" || e.repeat) return
    if (!nearest || !canInteract()) return

    // Don't let the same keypress also skip the first line of dialogue
    e.stopImmediatePropagation()
    converse(nearest.onInteract)
  })
}
