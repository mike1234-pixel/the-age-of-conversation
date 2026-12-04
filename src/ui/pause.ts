import { state } from "../state"
import { clearKeys } from "../setup/input"
import { showOptions } from "./menus"
import { element, showModal } from "./win"

export interface PauseActions {
  openDictionary: () => Promise<void>
  onOptionsChanged: () => void
  save: () => void
  quitToTitle: () => void
  onPause?: () => void
  onResume?: () => void
}

let paused = false

type Choice = "resume" | "dictionary" | "options" | "quit"

const canPause = () =>
  state.gameLoopRunning &&
  state.introductorySpeechComplete &&
  !state.inConversation &&
  !state.gameComplete &&
  !paused

/**
 * Esc (or anything else that releases the mouse) pauses the game. The
 * game's own windows release the mouse too, but they open first, so the
 * player is already "in conversation" and no pause is shown.
 */
export const setupPauseMenu = (actions: PauseActions): void => {
  const pause = async () => {
    if (!canPause()) return
    paused = true
    state.inConversation = true
    clearKeys()
    actions.onPause?.()

    while (true) {
      const picked: { choice: Choice } = { choice: "resume" }
      const modal = showModal((close) => ({
        title: "Paused",
        content: element("div", "pause-menu"),
        className: "pause-window",
        buttons: [],
        onClose: close,
      }))
      const menu = document.querySelector<HTMLDivElement>(".pause-menu")!
      const choose = (choice: Choice) => () => {
        picked.choice = choice
        modal.close()
      }
      for (const [label, action] of [
        ["Resume", choose("resume")],
        ["Johnson's Dictionary", choose("dictionary")],
        ["Options", choose("options")],
        [
          "Save Game",
          () => {
            actions.save()
          },
        ],
        ["Quit to Title", choose("quit")],
      ] as const) {
        const button = element("button", "win-button", label)
        button.type = "button"
        button.addEventListener("click", action)
        menu.appendChild(button)
      }
      menu.querySelector("button")?.focus()

      await modal.closed
      const next = picked.choice
      if (next === "dictionary") await actions.openDictionary()
      else if (next === "options") await showOptions(actions.onOptionsChanged)
      else if (next === "quit") {
        const confirmed = await confirmQuitToTitle()
        if (confirmed) {
          actions.save()
          actions.quitToTitle()
          return
        }
      } else break
    }

    paused = false
    state.inConversation = false
    actions.onResume?.()
  }

  document.addEventListener("pointerlockchange", () => {
    if (!document.pointerLockElement) pause()
  })
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !document.pointerLockElement) pause()
  })
}

const confirmQuitToTitle = (): Promise<boolean> => {
  let confirmed = false
  return showModal((close) => ({
    title: "Quit to Title",
    content: element("p", "", "Return to the title screen? Your progress will be saved."),
    className: "confirm-window",
    buttons: [
      {
        label: "Yes",
        onClick: () => {
          confirmed = true
          close()
        },
      },
      { label: "No", onClick: close },
    ],
  })).closed.then(() => confirmed)
}
