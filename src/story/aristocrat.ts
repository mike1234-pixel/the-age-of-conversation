import { flattery, vanityMeter } from "../constants/extras"
import { playCorrect, playWrong } from "../audio/sfx"
import { state } from "../state"
import { choose, say, sayAll, type Line } from "../ui/dialogueBox"

/**
 * The Aristocrat's Flattery Duel. Three boasts, three replies each: only a
 * measured compliment will do. Winning earns his red-heeled shoes, with which
 * you can jump higher.
 */
export const runFlatteryDuel = async (
  speaker: string,
  portrait: string,
  opening: string[],
  award: () => void
): Promise<void> => {
  const line = (text: string): Line => ({ speaker, text, portrait })

  if (state.aristocratFlattered) {
    await sayAll(flattery.afterwards.map(line))
    return
  }

  await sayAll(opening.map(line))
  const decision = await choose(line(flattery.offer), flattery.offerOptions)
  if (decision !== 0) {
    await say(line(flattery.leave))
    return
  }

  const rounds = flattery.rounds
  let round = 0
  while (round < rounds.length) {
    const { boast, replies } = rounds[round]
    const pick = await choose(
      line(`${boast}\n\n${vanityMeter(round, rounds.length)}`),
      replies.map((r) => r.text)
    )
    const result = replies[pick].result
    if (result === "right") {
      playCorrect()
      await say(line(flattery.responses.right[round % flattery.responses.right.length]))
      round++
    } else {
      playWrong()
      await say(line(flattery.responses[result]))
      round = 0
    }
  }

  await say(line(`${flattery.victory[0]}\n\n${vanityMeter(rounds.length, rounds.length)}`))
  await say(line(flattery.victory[1]))
  await say(line(flattery.victory[2]))
  state.aristocratFlattered = true
  award()
}
