import type { Scene } from "three"
import { loadArt, drawGentleman, loadOptionalTexture, type Art } from "../art/placeholders"
import { Character } from "../entities/character"
import { johnsonsCourtCast as cast } from "../levels/fleetStreet"
import { dialogue } from "../constants/dialogue"
import { PUDDINGS_REQUIRED, PUDDINGS_TOTAL } from "../constants/gameplay"
import { quiz } from "../constants/quiz"
import { converse, registerInteractive } from "../setup/interactions"
import { state } from "../state"
import { setPuddingCount } from "../ui/hud"
import { askText, choose, narrate, say, wait, type Line } from "../ui/dialogueBox"
import { gradeFor, showCertificate } from "../ui/certificate"
import { playStory } from "../ui/story"
import { endingStory } from "../constants/story"
import { playBell, playCorrect, playWrong } from "../audio/sfx"
import { playTrack, startMinuet } from "../audio/music"
import { showAlert } from "../ui/alert"
import { alerts } from "../constants/extras"

const HISTORIAN_PORTRAIT = "assets/sprites/historian.png"

/**
 * Sets up the people of Johnson's Court, and everything that happens there.
 * Dr Johnson and Hodge are inside the house; Boswell is outside the door.
 */
export const setupJohnsonsCourt = (
  scene: Scene
): { characters: Character[]; mayEnterHouse: () => Promise<boolean> } => {

  const art = {
    johnson: loadArt(
      "assets/sprites/johnson.png",
      drawGentleman({
        coat: "#5b3d24",
        waistcoat: "#4a3320",
        stockings: "#6e6a62",
        wig: "#c4bcaa",
        wigStyle: "bushy",
        bulk: 1.3,
      })
    ),
    boswell: loadArt(
      "assets/sprites/boswell.png",
      drawGentleman({
        coat: "#2f3e5c",
        waistcoat: "#8c2a24",
        stockings: "#efe9da",
        wig: "#8a6a48",
        wigStyle: "tied",
        bulk: 1,
        notebook: true,
      })
    ),
  }

  const boswell = new Character({
    scene,
    name: "Mr Boswell",
    texture: art.boswell.texture,
    position: { x: cast.boswell.x, y: 2, z: cast.boswell.z },
    scale: { x: 3, y: 3 },
  })

  const johnson = new Character({
    scene,
    name: "Dr Johnson",
    texture: art.johnson.texture,
    position: { x: cast.johnson.x, y: 2.1, z: cast.johnson.z },
    scale: { x: 3.2, y: 3.2 },
  })

  // Hodge only appears once his sprite exists (see ART.md)
  loadOptionalTexture("assets/sprites/hodge.png").then((texture) => {
    if (!texture) return
    // Keep the image's own proportions, with his feet on the cobbles
    const image = texture.image as { width: number; height: number }
    const width = 1.6
    const height = (width * image.height) / image.width
    new Character({
      scene,
      name: "Hodge",
      texture,
      position: { x: cast.hodge.x, y: 0.5 + height / 2, z: cast.hodge.z },
      scale: { x: width, y: height },
    })
  })

  const line = (speaker: "johnson" | "boswell" | "historian", text: string): Line => {
    const speakers = {
      johnson: ["Dr Samuel Johnson", art.johnson],
      boswell: ["James Boswell", art.boswell],
    } as const satisfies Record<string, readonly [string, Art]>

    if (speaker === "historian") {
      return { speaker: "The Historian", text, portrait: HISTORIAN_PORTRAIT }
    }
    const [name, speakerArt] = speakers[speaker]
    return { speaker: name, text, portrait: speakerArt.portrait() }
  }

  const sayAll = async (speaker: Parameters<typeof line>[0], texts: string[]) => {
    for (const text of texts) await say(line(speaker, text))
  }

  registerInteractive(boswell, async () => {
    if (!state.metBoswell) {
      state.metBoswell = true
      await sayAll("boswell", dialogue.boswell.introduction)
    }

    if (state.boswellApproved) {
      await sayAll("boswell", dialogue.boswell.reminder)
    } else if (state.plumPuddingCount >= PUDDINGS_REQUIRED) {
      state.boswellApproved = true
      await sayAll("boswell", dialogue.boswell.approval(state.plumPuddingCount))
    } else {
      await sayAll("boswell", dialogue.boswell.refusal(state.plumPuddingCount))
    }
  })

  registerInteractive(johnson, async () => {
    if (!state.boswellApproved) {
      await say(line("boswell", dialogue.boswell.intercept))
      return
    }

    const j = dialogue.johnson
    startMinuet()
    await sayAll("johnson", j.greeting)

    const opening = await choose(
      line("johnson", j.openingQuestion),
      j.openingOptions.map((o) => o.option)
    )
    await sayAll("johnson", j.openingOptions[opening].replies)
    await sayAll("johnson", j.quizIntro)

    // The examination. Nobody can fail an edutainment game.
    let score = 0
    let putDown = 0
    for (const [i, question] of quiz.entries()) {
      let firstAttempt = true
      while (true) {
        const answer = await choose(
          line("johnson", `Question ${i + 1} of ${quiz.length}. ${question.question}`),
          question.options
        )
        if (answer === question.answer) {
          if (firstAttempt) score++
          playCorrect()
          const praise = j.correct[i % j.correct.length]
          await say(line("johnson", `${praise} ${question.remark}`))
          break
        }
        firstAttempt = false
        playWrong()
        await say(line("johnson", j.putDowns[putDown++ % j.putDowns.length]))
      }
    }

    // From here on there is no going back
    state.gameComplete = true
    const puddings = state.plumPuddingCount

    await say(line("johnson", j.puddingsDemand))
    if (puddings >= PUDDINGS_TOTAL) {
      playCorrect()
      await sayAll("johnson", j.allPuddings(PUDDINGS_TOTAL))
      await say(line("boswell", "I have written it down, Sir. Every word."))
    }
    narrate(line("johnson", j.puddingsEating))
    await eatPuddings(puddings)
    await sayAll("johnson", j.puddingsEaten)
    await sayAll("johnson", j.farewell)
    await sayAll("historian", dialogue.historianEnding)

    const name = await askText(line("historian", dialogue.namePrompt), "A. Student")
    const result = { name, puddings, score, questions: quiz.length }

    document.querySelector<HTMLElement>(".dialogue-box")?.setAttribute("hidden", "")
    // The next day, in the exam hall, to the Handel
    playTrack("street")
    await playStory(endingStory(gradeFor(result.score, result.questions).grade), { skippable: false })
    showCertificate(result)
  })

  /** Boswell lets nobody into the house until he has approved them */
  const mayEnterHouse = async () => {
    if (state.boswellApproved) return true
    await converse(() => say(line("boswell", dialogue.boswell.doorRefusal)))
    await showAlert(alerts.boswellFirst(state.plumPuddingCount, PUDDINGS_REQUIRED))
    return false
  }

  return { characters: [boswell, johnson], mayEnterHouse }
}

/** The puddings vanish one at a time, faster and faster */
const eatPuddings = async (count: number) => {
  for (let remaining = count; remaining > 0; remaining--) {
    playBell(0.5)
    setPuddingCount(remaining - 1)
    await wait(Math.max(40, 400 - (count - remaining) * 20))
  }
  await wait(800)
}
