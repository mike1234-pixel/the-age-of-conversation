import { dictionaryEntries } from "../constants/dictionary"
import { element, showModal } from "./win"

const SEARCH_WORDS = ["CAT", "OATS", "TEA", "DULL", "WHIG", "TORY", "PATRON", "PUDDING", "EXCISE", "NETWORK"]
const GRID = 12
const MATCH_WORDS = ["Lexicographer", "Oats", "Patron", "Luncheon", "Network"]
const MATCH_ORDER = [2, 4, 0, 3, 1] // the order the definitions are printed in

/** A small seeded random number generator, so the worksheet is the same every time */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}

const buildWordSearch = (): string[][] => {
  const random = seeded(1755)
  const grid: string[][] = Array.from({ length: GRID }, () => Array(GRID).fill(""))

  for (const word of SEARCH_WORDS) {
    for (let attempt = 0; attempt < 500; attempt++) {
      const across = random() < 0.5
      const row = Math.floor(random() * (across ? GRID : GRID - word.length + 1))
      const col = Math.floor(random() * (across ? GRID - word.length + 1 : GRID))
      const cells = [...word].map((_, i) => (across ? [row, col + i] : [row + i, col]))
      if (cells.every(([r, c], i) => grid[r][c] === "" || grid[r][c] === word[i])) {
        cells.forEach(([r, c], i) => (grid[r][c] = word[i]))
        break
      }
    }
  }

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  return grid.map((row) =>
    row.map((cell) => cell || letters[Math.floor(random() * letters.length)])
  )
}

/** The Teacher's Resource Pack: a printable worksheet */
export const showWorksheet = (): void => {
  const sheet = element("div", "worksheet print-target")
  sheet.append(
    element("p", "worksheet-series", "The Age of Conversation · Teacher's Resource Pack"),
    element("h1", "worksheet-title", "Worksheet 1: Dr Johnson's Dictionary"),
    element("p", "worksheet-fields", "Name: ______________________   Class: ________   Date: ____________")
  )

  // A. Word search
  sheet.appendChild(element("h2", "", "A. Word Search"))
  sheet.appendChild(
    element("p", "", "Find these words from Dr Johnson's Dictionary of 1755. Words run across or down.")
  )
  const searchRow = element("div", "worksheet-search")
  const table = element("table", "worksheet-grid")
  for (const row of buildWordSearch()) {
    const tr = element("tr")
    for (const letter of row) tr.appendChild(element("td", "", letter))
    table.appendChild(tr)
  }
  const wordList = element("ul", "worksheet-wordlist")
  for (const word of SEARCH_WORDS) wordList.appendChild(element("li", "", word))
  searchRow.append(table, wordList)
  sheet.appendChild(searchRow)

  // B. Match the definition
  sheet.appendChild(element("h2", "", "B. Match the Definition"))
  sheet.appendChild(
    element("p", "", "Draw a line from each word to Dr Johnson's definition of it.")
  )
  const entries = MATCH_WORDS.map((word) => dictionaryEntries.find((e) => e.word === word)!)
  const matching = element("div", "worksheet-match")
  const words = element("ol", "worksheet-match-words")
  for (const entry of entries) words.appendChild(element("li", "", entry.word.toUpperCase()))
  const definitions = element("ol", "worksheet-match-definitions")
  definitions.type = "a"
  for (const index of MATCH_ORDER) definitions.appendChild(element("li", "", entries[index].definition))
  matching.append(words, definitions)
  sheet.appendChild(matching)

  // C. Discussion
  sheet.appendChild(element("h2", "", "C. Discussion"))
  sheet.appendChild(
    element(
      "p",
      "",
      "Dr Johnson defined a lexicographer as “a harmless drudge”. Was Dr Johnson a harmless drudge? Give reasons for your answer. (10 marks)"
    )
  )
  const lines = element("div", "worksheet-lines")
  for (let i = 0; i < 6; i++) lines.appendChild(element("div", "worksheet-line"))
  sheet.appendChild(lines)

  // Answers
  const letters = "abcde"
  const answers = entries
    .map((_, i) => `${i + 1}–${letters[MATCH_ORDER.indexOf(i)]}`)
    .join(", ")
  sheet.appendChild(element("p", "worksheet-answers", `Answers to B: ${answers}.`))

  showModal((close) => ({
    title: "Teacher's Resource Pack",
    content: sheet,
    className: "worksheet-window",
    buttons: [
      {
        label: "🖨️ Print Worksheet",
        onClick: () => window.print(),
      },
      { label: "Close", onClick: close },
    ],
  }))
}
