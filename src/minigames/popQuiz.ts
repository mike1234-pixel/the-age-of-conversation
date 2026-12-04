import { popQuiz } from "../constants/extras"
import { playCorrect, playWrong } from "../audio/sfx"
import type { Character } from "../entities/character"
import { converse } from "../setup/interactions"
import { state } from "../state"
import { choose, say, type Line } from "../ui/dialogueBox"

interface Position {
  x: number
  y: number
  z: number
}

interface Ambusher {
  npc: Character
  speaker: string
  portrait: string
  wasNear: boolean
  done: boolean
}

const ambushers: Ambusher[] = []
const AMBUSH_RANGE = 4
const MIN_GAP_MS = 90000
const CHANCE = 0.4
let lastAmbush = performance.now()
let questionIndex = 0

/** Lets this character stop the player now and then with a history question */
export const addAmbusher = (npc: Character, speaker: string, portrait: string): void => {
  ambushers.push({ npc, speaker, portrait, wasNear: false, done: false })
}

/** Called every frame. Each character may ambush the player once. */
export const updatePopQuiz = (player: Position): void => {
  const ready =
    state.introductorySpeechComplete &&
    !state.inConversation &&
    !state.gameComplete &&
    !state.dashActive

  for (const ambusher of ambushers) {
    const near = ambusher.npc.distanceTo(player) <= AMBUSH_RANGE
    const arriving = near && !ambusher.wasNear
    ambusher.wasNear = near
    if (!arriving || !ready || ambusher.done) continue
    if (performance.now() - lastAmbush < MIN_GAP_MS || Math.random() > CHANCE) continue

    ambusher.done = true
    lastAmbush = performance.now()
    const question = popQuiz.questions[questionIndex++ % popQuiz.questions.length]
    const line = (text: string): Line => ({
      speaker: ambusher.speaker,
      text,
      portrait: ambusher.portrait,
    })

    converse(async () => {
      const pick = await choose(line(`${popQuiz.opening} ${question.question}`), question.options)
      if (pick === question.answer) {
        playCorrect()
        await say(line(popQuiz.correct))
      } else {
        playWrong()
        await say(line(popQuiz.wrong(question.options[question.answer])))
      }
    })
    return
  }
}
