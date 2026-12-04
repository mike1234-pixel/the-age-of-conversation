import { journal, type JournalEvent } from "../constants/extras"
import { state } from "../state"
import { showJournal } from "../ui/notifications"

const MIN_GAP_MS = 40000
const CHANCE = 0.6

let lastEntry = -Infinity
const used: Partial<Record<JournalEvent, number>> = {}

/**
 * Once Boswell has introduced himself, he follows the player's progress and
 * now and then records it in his journal.
 */
export const recordInJournal = (event: JournalEvent, { always = false } = {}): void => {
  if (!state.metBoswell || state.gameComplete) return
  const now = performance.now()
  if (now - lastEntry < MIN_GAP_MS) return
  if (!always && Math.random() > CHANCE) return

  const entries = journal[event]
  const index = used[event] ?? 0
  used[event] = index + 1
  lastEntry = now
  showJournal(entries[index % entries.length])
}
