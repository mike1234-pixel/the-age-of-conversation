import { state } from "../state"
import { clearKeys } from "../setup/input"
import { speakLine, stopSpeaking } from "../audio/voice"
import { settings, type TextSpeed } from "../state/persistence"

export interface Line {
  speaker: string
  text: string
  /** Image URL for the portrait; omitted hides the portrait */
  portrait?: string
}

type Action = "advance" | "submit" | "skip" | { choice: number }

interface Elements {
  root: HTMLDivElement
  title: HTMLSpanElement
  portrait: HTMLImageElement
  speaker: HTMLDivElement
  text: HTMLDivElement
  choices: HTMLDivElement
  hint: HTMLDivElement
  skip: HTMLButtonElement
}

const TITLE = "The Age of Conversation"
const TYPE_SPEED_MS: Record<TextSpeed, number> = { slow: 40, normal: 18, fast: 6 }

let elements: Elements | null = null
let handler: ((action: Action) => void) | null = null
let skipRequested = false
let typing: { finish: () => void; done: () => boolean } | null = null

const ensure = (): Elements => {
  if (elements) return elements

  const root = document.createElement("div")
  root.className = "win-window dialogue-box"
  root.hidden = true
  root.innerHTML = `
    <div class="win-titlebar">
      <span class="win-title"></span>
      <span class="win-controls">
        <button type="button" class="win-control" aria-label="Minimise" tabindex="-1">_</button>
        <button type="button" class="win-control" aria-label="Close" tabindex="-1">×</button>
      </span>
    </div>
    <div class="dialogue-body">
      <img class="dialogue-portrait" alt="" />
      <div class="dialogue-content">
        <div class="dialogue-speaker"></div>
        <div class="dialogue-text"></div>
        <div class="dialogue-choices"></div>
        <div class="dialogue-footer">
          <button type="button" class="win-button dialogue-skip" hidden>Skip Introduction ▸▸</button>
          <div class="dialogue-hint">Click or PRESS SPACE to continue ▸</div>
        </div>
      </div>
    </div>`

  const container = document.getElementById("game-container") ?? document.body
  container.appendChild(root)

  const q = <T extends Element>(selector: string) => root.querySelector(selector) as T
  elements = {
    root,
    title: q(".win-title"),
    portrait: q(".dialogue-portrait"),
    speaker: q(".dialogue-speaker"),
    text: q(".dialogue-text"),
    choices: q(".dialogue-choices"),
    hint: q(".dialogue-hint"),
    skip: q(".dialogue-skip"),
  }
  elements.skip.addEventListener("click", () => {
    skipRequested = true
    handler?.("skip")
  })
  elements.title.textContent = TITLE

  // The window controls are decorative
  for (const button of root.querySelectorAll(".win-control")) {
    button.addEventListener("click", (e) => e.stopPropagation())
  }

  root.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("button, input")) return
    handler?.("advance")
  })

  window.addEventListener("keydown", (e) => {
    if (!handler || e.repeat) return

    if (e.target instanceof HTMLInputElement) {
      if (e.key === "Enter") handler("submit")
      return
    }

    const key = e.key.toLowerCase()
    if (key === " " || key === "enter" || key === "e") {
      e.preventDefault()
      handler("advance")
    } else if (/^[1-9]$/.test(key)) {
      handler({ choice: Number(key) - 1 })
    }
  })

  return elements
}

const typewrite = (el: HTMLElement, text: string) => {
  let shown = 0
  el.textContent = ""
  const interval = window.setInterval(() => {
    shown++
    el.textContent = text.slice(0, shown)
    if (shown >= text.length) window.clearInterval(interval)
  }, TYPE_SPEED_MS[settings.textSpeed])

  return {
    finish: () => {
      window.clearInterval(interval)
      shown = text.length
      el.textContent = text
    },
    done: () => shown >= text.length,
  }
}

const show = ({ speaker, text, portrait }: Line): Elements => {
  const ui = ensure()
  ui.speaker.textContent = speaker
  ui.portrait.hidden = !portrait
  if (portrait) ui.portrait.src = portrait
  ui.choices.replaceChildren()
  typing?.finish()
  typing = typewrite(ui.text, text)
  return ui
}

/** Opens the dialogue box and freezes the player */
export const beginConversation = (): void => {
  state.inConversation = true
  clearKeys()
  document.exitPointerLock?.()
  ensure().root.hidden = false
}

/** Closes the dialogue box and unfreezes the player */
export const endConversation = (): void => {
  typing?.finish()
  handler = null
  stopSpeaking()
  ensure().root.hidden = true
  state.inConversation = false
}

/** Shows a line and waits for the player to continue */
export const say = (line: Line): Promise<void> => {
  const ui = show(line)
  speakLine(line.speaker, line.text)
  ui.hint.hidden = false
  return new Promise((resolve) => {
    handler = (action) => {
      if (action === "skip") {
        handler = null
        return resolve()
      }
      if (action !== "advance") return
      if (typing && !typing.done()) return typing.finish()
      handler = null
      resolve()
    }
  })
}

/**
 * Shows several lines in turn. A skippable sequence shows a
 * Skip button that jumps straight to the end.
 */
export const sayAll = async (lines: Line[], { skippable = false } = {}): Promise<void> => {
  const ui = ensure()
  skipRequested = false
  ui.skip.hidden = !skippable
  try {
    for (const line of lines) {
      if (skipRequested) break
      await say(line)
    }
  } finally {
    ui.skip.hidden = true
  }
}

/** True if the player pressed Skip during the last skippable sequence */
export const wasSkipped = (): boolean => skipRequested

/** Shows a line with no way to continue; used during cutscenes */
export const narrate = (line: Line): void => {
  const ui = show(line)
  ui.hint.hidden = true
  handler = null
}

/** Shows a question with numbered choices and resolves with the chosen index */
export const choose = (line: Line, options: string[]): Promise<number> => {
  const ui = show(line)
  speakLine(line.speaker, line.text)
  ui.hint.hidden = true

  return new Promise((resolve) => {
    const pick = (index: number) => {
      handler = null
      resolve(index)
    }

    options.forEach((option, i) => {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "win-button"
      button.textContent = `${i + 1}. ${option}`
      button.addEventListener("click", () => pick(i))
      ui.choices.appendChild(button)
    })

    handler = (action) => {
      if (action === "advance") typing?.finish()
      else if (typeof action === "object" && action.choice < options.length) {
        pick(action.choice)
      }
    }
  })
}

/** Asks the player to type something */
export const askText = (line: Line, fallback: string): Promise<string> => {
  const ui = show(line)
  ui.hint.hidden = true
  typing?.finish()

  const row = document.createElement("div")
  row.className = "dialogue-input-row"
  const input = document.createElement("input")
  input.className = "win-input"
  input.maxLength = 40
  input.placeholder = fallback
  const ok = document.createElement("button")
  ok.type = "button"
  ok.className = "win-button win-button-ok"
  ok.textContent = "OK"
  row.append(input, ok)
  ui.choices.appendChild(row)
  // Focus after the current key press has finished, or the number key that
  // chose this option would be typed into the box
  window.setTimeout(() => input.focus(), 0)

  return new Promise((resolve) => {
    const submit = () => {
      handler = null
      resolve(input.value.trim() || fallback)
    }
    ok.addEventListener("click", submit)
    handler = (action) => {
      if (action === "submit") submit()
    }
  })
}

export const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms))
