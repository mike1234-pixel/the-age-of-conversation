import { spellingBee } from "../constants/extras"
import { playCorrect, playWrong } from "../audio/sfx"
import { Spot } from "../entities/spot"
import { registerInteractive } from "../setup/interactions"
import { askText, choose, say, sayAll, type Line } from "../ui/dialogueBox"
import { unlockWord } from "../ui/dictionary"

/**
 * Johnson's Spelling Bee, at the Bookseller's shop door. Five words, to be
 * spelled as they appear in the Dictionary.
 */
export const setupSpellingBee = (door: { x: number; y: number; z: number }, portrait?: string) => {
  const line = (text: string): Line => ({ speaker: spellingBee.speaker, text, portrait })

  registerInteractive(
    new Spot(spellingBee.shopName, door),
    async () => {
      await sayAll(spellingBee.greeting.map(line))
      const decision = await choose(line(spellingBee.offer), spellingBee.offerOptions)
      if (decision !== 0) {
        await say(line(spellingBee.leave))
        return
      }

      await say(line(spellingBee.instructions))
      const words = spellingBee.words
      let score = 0
      for (const [i, { modern, johnson }] of words.entries()) {
        const answer = (await askText(line(spellingBee.ask(modern, i + 1, words.length)), ""))
          .trim()
          .toUpperCase()
        if (answer === johnson) {
          score++
          playCorrect()
          await say(line(spellingBee.correct))
        } else {
          playWrong()
          await say(
            line(answer === modern ? spellingBee.modernSpelling(johnson) : spellingBee.wrong(johnson))
          )
        }
      }

      await say(line(spellingBee.result(score, words.length)))
      await say(line(spellingBee.note))
      unlockWord("Grubstreet")
    },
    "ENTER"
  )
}
