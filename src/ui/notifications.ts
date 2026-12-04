import { createWindow, element } from "./win"

const layer = (className: string): HTMLDivElement => {
  let el = document.querySelector<HTMLDivElement>(`.${className}`)
  if (!el) {
    el = element("div", className)
    ;(document.getElementById("game-container") ?? document.body).appendChild(el)
  }
  return el
}

/** A small status message in the bottom-right corner */
export const toast = (text: string, ms = 1800): void => {
  const el = element("div", "toast", text)
  layer("toast-layer").appendChild(el)
  window.setTimeout(() => el.remove(), ms)
}

/** "Did You Know?" card in the top-right corner */
export const showFactCard = (fact: string, title = "Did You Know?", icon = "💡"): void => {
  const content = element("div", "fact-card-content")
  content.append(element("span", "fact-card-icon", icon), element("p", "", fact))

  const { root } = createWindow({
    title,
    content,
    className: "fact-card",
    onClose: () => root.remove(),
  })

  const container = layer("fact-layer")
  container.replaceChildren(root)
  window.setTimeout(() => root.remove(), 9000)
}

let hint: HTMLDivElement | null = null

/** The Historian pops up in the bottom-left corner with a word of advice */
export const showHint = (portrait: string, text: string, ms = 12000): void => {
  hint?.remove()
  const content = element("div", "hint-content")
  const img = element("img", "hint-portrait")
  img.src = portrait
  img.alt = ""
  content.append(img, element("p", "", text))

  const { root } = createWindow({
    title: "The Historian",
    content,
    className: "hint-window",
    onClose: () => root.remove(),
  })
  hint = root
  layer("hint-layer").appendChild(root)
  window.setTimeout(() => root.remove(), ms)
}

export const hideHint = (): void => {
  hint?.remove()
  hint = null
}

/** A parchment note on the left: "From the Journal of James Boswell" */
export const showJournal = (text: string, ms = 9000): void => {
  const { root } = createWindow({
    title: "From the Journal of James Boswell",
    content: element("p", "journal-text", text),
    className: "journal-window",
    onClose: () => root.remove(),
  })
  layer("journal-layer").replaceChildren(root)
  window.setTimeout(() => root.remove(), ms)
}
