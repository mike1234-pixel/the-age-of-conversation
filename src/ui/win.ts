/** Small helpers for building Windows 98-style UI */

export interface WinButton {
  label: string
  onClick: () => void
  disabled?: boolean
}

export interface WinOptions {
  title: string
  content: HTMLElement | string
  className?: string
  buttons?: WinButton[]
  /** Called when the × is clicked; omit for a decorative close button */
  onClose?: () => void
}

export interface Win {
  root: HTMLDivElement
  body: HTMLDivElement
}

export const button = ({ label, onClick, disabled }: WinButton): HTMLButtonElement => {
  const el = document.createElement("button")
  el.type = "button"
  el.className = "win-button"
  el.textContent = label
  el.disabled = !!disabled
  el.addEventListener("click", onClick)
  return el
}

export const createWindow = ({
  title,
  content,
  className,
  buttons,
  onClose,
}: WinOptions): Win => {
  const root = document.createElement("div")
  root.className = `win-window ${className ?? ""}`

  const titlebar = document.createElement("div")
  titlebar.className = "win-titlebar"
  const titleEl = document.createElement("span")
  titleEl.textContent = title
  const close = document.createElement("button")
  close.type = "button"
  close.className = "win-control"
  close.setAttribute("aria-label", "Close")
  close.textContent = "×"
  close.addEventListener("click", (e) => {
    e.stopPropagation()
    onClose?.()
  })
  titlebar.append(titleEl, close)

  const body = document.createElement("div")
  body.className = "win-body"
  if (typeof content === "string") body.textContent = content
  else body.appendChild(content)

  root.append(titlebar, body)

  if (buttons?.length) {
    const actions = document.createElement("div")
    actions.className = "win-actions"
    actions.append(...buttons.map(button))
    root.appendChild(actions)
  }

  return { root, body }
}

/** A window centred over a dimmed backdrop. Resolves when closed. */
export const showModal = (
  build: (close: () => void) => WinOptions
): { close: () => void; closed: Promise<void> } => {
  const backdrop = document.createElement("div")
  backdrop.className = "modal-backdrop"
  let resolve!: () => void
  const closed = new Promise<void>((r) => (resolve = r))

  const close = () => {
    window.removeEventListener("keydown", onKey, true)
    backdrop.remove()
    resolve()
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation()
      close()
    }
  }

  const options = build(close)
  const { root } = createWindow({ ...options, onClose: options.onClose ?? close })
  backdrop.appendChild(root)
  document.body.appendChild(backdrop)
  window.addEventListener("keydown", onKey, true)
  root.querySelector<HTMLButtonElement>(".win-actions .win-button")?.focus()

  return { close, closed }
}

export const element = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] => {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (text !== undefined) el.textContent = text
  return el
}
