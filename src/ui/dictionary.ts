import { dictionaryEntries, type DictionaryEntry } from "../constants/dictionary"
import { toast } from "./notifications"
import { element, showModal } from "./win"

const unlocked = new Set<string>()

export const unlockedWords = (): string[] => [...unlocked]

export const isUnlocked = (word: string): boolean => unlocked.has(word)

/** Restores words from a saved game, without fanfare */
export const restoreWords = (words: string[]): void => {
  for (const word of words) {
    if (dictionaryEntries.some((e) => e.word === word)) unlocked.add(word)
  }
}

/** Unlocks a word. Returns true if it was new. */
export const unlockWord = (word: string): boolean => {
  if (unlocked.has(word) || !dictionaryEntries.some((e) => e.word === word)) return false
  unlocked.add(word)
  toast(`📖 New entry in Johnson's Dictionary: ${word.toUpperCase()}. PRESS J TO READ.`, 4500)
  return true
}

let open = false

export const isDictionaryOpen = () => open

/** Opens the Dictionary window. Resolves when it is closed. */
export const openDictionary = (): Promise<void> => {
  open = true
  const found = dictionaryEntries.filter((e) => unlocked.has(e.word)).length

  const layout = element("div", "dictionary")
  const list = element("div", "dictionary-list")
  list.setAttribute("role", "listbox")
  const page = element("div", "dictionary-page")
  const counter = element(
    "p",
    "dictionary-counter",
    `Entries found: ${found} of ${dictionaryEntries.length}`
  )

  const showEntry = (entry: DictionaryEntry | null) => {
    page.replaceChildren()
    if (!entry) {
      page.append(
        element("p", "dictionary-empty", "Select a word from the list.")
      )
      return
    }
    const heading = element("h2", "dictionary-word", entry.word.toUpperCase())
    heading.append(element("span", "dictionary-pos", ` ${entry.partOfSpeech}`))
    page.append(heading, element("p", "dictionary-definition", entry.definition))
    if (entry.note) page.append(element("p", "dictionary-note", entry.note))
  }

  let first: DictionaryEntry | null = null
  for (const entry of dictionaryEntries) {
    const known = unlocked.has(entry.word)
    const item = element("button", "dictionary-item", known ? entry.word : "????????")
    item.type = "button"
    item.disabled = !known
    if (known) {
      first ??= entry
      item.addEventListener("click", () => {
        list.querySelector(".selected")?.classList.remove("selected")
        item.classList.add("selected")
        showEntry(entry)
      })
    }
    list.appendChild(item)
  }

  layout.append(list, page)
  const content = element("div")
  content.append(counter, layout)
  if (!found) {
    content.append(
      element(
        "p",
        "dictionary-hint",
        "Converse with the people of Fleet Street and recover plum puddings to discover new words."
      )
    )
  }

  const selectFirst = () => {
    const firstButton = list.querySelector<HTMLButtonElement>(".dictionary-item:not(:disabled)")
    firstButton?.click()
    if (!firstButton) showEntry(null)
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key.toLowerCase() === "j") modal.close()
  }

  const modal = showModal((close) => ({
    title: "A Dictionary of the English Language. By Samuel Johnson, A.M.",
    content,
    className: "dictionary-window",
    buttons: [{ label: "Close", onClick: close }],
  }))
  selectFirst()
  window.addEventListener("keydown", onKey)
  if (first === null) showEntry(null)

  return modal.closed.then(() => {
    window.removeEventListener("keydown", onKey)
    open = false
  })
}
