import { INTERACT_DISTANCE } from "../constants/gameplay"
import { state } from "../state"
import { beginConversation, endConversation } from "../ui/dialogueBox"
import { hideHint } from "../ui/notifications"
import { clearKeys } from "./input"

interface Position {
  x: number
  y: number
  z: number
}

/** Anything the player can walk up to and PRESS E on */
export interface Interactable {
  name: string
  distanceTo: (point: Position) => number
}

interface Interactive {
  character: Interactable
  onInteract: () => Promise<void>
  /** Prompt wording, e.g. "CONVERSE WITH" or "USE" */
  verb: string
  /** Doors and the like: freeze the player but open no dialogue box */
  silent: boolean
}

const interactives: Interactive[] = []
const endListeners: ((character: Interactable) => void)[] = []

/** Called after every conversation started with PRESS E */
export const onConversationEnd = (listener: (character: Interactable) => void): void => {
  endListeners.push(listener)
}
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
  character: Interactable,
  onInteract: () => Promise<void>,
  verb = "CONVERSE WITH",
  { silent = false }: { silent?: boolean } = {}
): void => {
  interactives.push({ character, onInteract, verb, silent })
}

/** Runs a scripted conversation in the dialogue box, freezing the player */
export const converse = async (script: () => Promise<void>): Promise<void> => {
  busy = true
  getPrompt().hidden = true
  hideHint()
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
    el.textContent = `PRESS E TO ${nearest.verb} ${nearest.character.name.toUpperCase()}`
  }
}

/** Runs an interaction, just as if the player had pressed E */
const run = ({ character, onInteract, silent }: Interactive) => {
  if (silent) {
    busy = true
    getPrompt().hidden = true
    hideHint()
    state.inConversation = true
    clearKeys()
    onInteract().finally(() => {
      state.inConversation = false
      busy = false
    })
    return
  }
  converse(onInteract).then(() => endListeners.forEach((listener) => listener(character)))
}

/**
 * Starts a conversation with this character without waiting for PRESS E,
 * e.g. when someone hails the player as they walk up.
 * @returns false if the player is busy, so it can be tried again later
 */
export const interactWith = (character: Interactable): boolean => {
  const interactive = interactives.find((i) => i.character === character)
  if (!interactive || !canInteract()) return false
  run(interactive)
  return true
}

export const setupInteractions = (): void => {
  window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() !== "e" || e.repeat) return
    if (!nearest || !canInteract()) return

    // Don't let the same keypress also skip the first line of dialogue
    e.stopImmediatePropagation()
    run(nearest)
  })
}
