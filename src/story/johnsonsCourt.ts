import type { Scene } from "three"
import { loadArt, drawGentleman, loadOptionalTexture, type Art } from "../art/placeholders"
import { Character } from "../entities/character"
import { buildJohnsonsCourt, COURT_ARCH_Z } from "../entities/johnsonsCourt"
import { dialogue } from "../constants/dialogue"
import { PUDDINGS_REQUIRED } from "../constants/gameplay"
import { quiz } from "../constants/quiz"
import { registerInteractive } from "../setup/interactions"
import { state } from "../state"
import { setPuddingCount } from "../ui/hud"
import { askText, choose, narrate, say, wait, type Line } from "../ui/dialogueBox"
import { showCertificate, showNextDay } from "../ui/certificate"
import { playBell, playCorrect, playWrong } from "../audio/sfx"
import { startMinuet } from "../audio/music"

const HISTORIAN_PORTRAIT = "/assets/sprites/historian.png"

/** Builds the court, its residents, and everything that happens there */
export const setupJohnsonsCourt = (scene: Scene): Character[] => {
  buildJohnsonsCourt(scene)

  const art = {
    johnson: loadArt(
      "/assets/sprites/johnson.png",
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
      "/assets/sprites/boswell.png",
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
    position: { x: -3, y: 2, z: COURT_ARCH_Z + 4 },
    scale: { x: 3, y: 3 },
  })

  const johnson = new Character({
    scene,
    name: "Dr Johnson",
    texture: art.johnson.texture,
    position: { x: 0, y: 2.1, z: -172 },
    scale: { x: 3.2, y: 3.2 },
  })

  // Hodge only appears once his sprite exists (see ART.md)
  loadOptionalTexture("/assets/sprites/hodge.png").then((texture) => {
    if (!texture) return
    // Keep the image's own proportions, with his feet on the cobbles
    const image = texture.image as { width: number; height: number }
    const width = 1.6
    const height = (width * image.height) / image.width
    new Character({
      scene,
      name: "Hodge",
      texture,
      position: { x: 2.6, y: 0.5 + height / 2, z: -171 },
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

  let metBoswell = false

  registerInteractive(boswell, async () => {
    if (!metBoswell) {
      metBoswell = true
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
    narrate(line("johnson", j.puddingsEating))
    await eatPuddings(puddings)
    await sayAll("johnson", j.puddingsEaten)
    await sayAll("johnson", j.farewell)
    await sayAll("historian", dialogue.historianEnding)

    const name = await askText(line("historian", dialogue.namePrompt), "A. Student")
    const result = { name, puddings, score, questions: quiz.length }

    document.querySelector<HTMLElement>(".dialogue-box")?.setAttribute("hidden", "")
    await showNextDay(result)
    showCertificate(result)
  })

  return [boswell, johnson]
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
