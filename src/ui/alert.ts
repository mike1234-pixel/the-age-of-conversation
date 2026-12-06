import { button, createWindow, element } from "./win"
import { clearKeys } from "../setup/input"
import { state } from "../state"
import { playFail, playGrandFanfare, playSuccess } from "../audio/sfx"

export interface AlertOptions {
  title: string
  heading: string
  /** Paragraphs; a paragraph that is a list of strings becomes a numbered list */
  body: (string | string[])[]
  /** A big line at the bottom, e.g. "BEHIND YOU" */
  footer?: string
  /** Good news gets a fanfare (a grand one for the greatest news); bad news a buzzer */
  sound: "success" | "grand" | "fail"
}

const LOCKED_MS = 3000

/**
 * An urgent message the player cannot miss: it flashes, shakes and beeps,
 * freezes the game, and can't be dismissed for a few seconds.
 */
export const showAlert = ({ title, heading, body, footer, sound }: AlertOptions): Promise<void> =>
  new Promise((resolve) => {
    const wasFrozen = state.inConversation
    state.inConversation = true
    clearKeys()
    document.exitPointerLock?.()
    if (sound === "success") playSuccess()
    else if (sound === "grand") playGrandFanfare()
    else playFail()

    const content = element("div", "alert-content")
    const top = element("div", "alert-top")
    top.append(element("span", "alert-icon", "⚠"), element("p", "alert-heading", heading))
    content.appendChild(top)
    for (const paragraph of body) {
      if (Array.isArray(paragraph)) {
        const list = element("ol", "alert-list")
        for (const item of paragraph) list.appendChild(element("li", "", item))
        content.appendChild(list)
      } else {
        content.appendChild(element("p", "alert-text", paragraph))
      }
    }
    if (footer) content.appendChild(element("p", "alert-footer", footer))

    const backdrop = element("div", "modal-backdrop alert-backdrop")
    let secondsLeft = LOCKED_MS / 1000
    const ok = button({ label: `OK (${secondsLeft})`, onClick: () => close(), disabled: true })
    ok.classList.add("alert-ok")

    const { root } = createWindow({ title, content, className: "alert-window" })
    const actions = element("div", "win-actions")
    actions.appendChild(ok)
    root.appendChild(actions)
    backdrop.appendChild(root)
    document.body.appendChild(backdrop)

    const timer = window.setInterval(() => {
      secondsLeft--
      if (secondsLeft > 0) {
        ok.textContent = `OK (${secondsLeft})`
        return
      }
      window.clearInterval(timer)
      ok.textContent = "OK"
      ok.disabled = false
      ok.focus()
    }, 1000)

    // Enter or Space closes it once it is unlocked; nothing else gets through
    const onKey = (e: KeyboardEvent) => {
      e.stopImmediatePropagation()
      if (!ok.disabled && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault()
        close()
      }
    }
    window.addEventListener("keydown", onKey, true)

    const close = () => {
      if (ok.disabled) return
      window.removeEventListener("keydown", onKey, true)
      backdrop.remove()
      if (!wasFrozen) state.inConversation = false
      resolve()
    }
  })
