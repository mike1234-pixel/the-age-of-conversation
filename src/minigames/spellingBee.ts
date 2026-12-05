import { spellingBee } from "../constants/extras"
import { playCorrect, playWrong } from "../audio/sfx"
import { registerInteractive, type Interactable } from "../setup/interactions"
import { askText, choose, say, sayAll, type Line } from "../ui/dialogueBox"
import { unlockWord } from "../ui/dictionary"

/**
 * Johnson's Spelling Bee, run by the Bookseller in his shop. Five words, to
 * be spelled as they appear in the Dictionary.
 * @param chat - Something else the Bookseller has to say, before the offer
 */
export const setupSpellingBee = (
  bookseller: Interactable,
  portrait: () => string | undefined,
  chat: () => string[] = () => []
) => {
  const line = (text: string): Line => ({ speaker: spellingBee.speaker, text, portrait: portrait() })
  let visits = 0

  registerInteractive(
    bookseller,
    async () => {
      if (visits++ === 0) await sayAll(spellingBee.greeting.map(line))
      else await sayAll(chat().map(line))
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
    }
  )
}
