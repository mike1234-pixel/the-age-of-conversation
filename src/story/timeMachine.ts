import { timeMachine, dictionaryDash } from "../constants/extras"
import { Spot } from "../entities/spot"
import { registerInteractive } from "../setup/interactions"
import { askText, choose, say, sayAll, type Line } from "../ui/dialogueBox"

export interface TimeMachineActions {
  historianPortrait: string
  /** The Historian's advice for the player's current progress */
  hint: () => string
  save: () => void
  startDash: () => void
  /** Returns a description of what the code did, or null if unrecognised */
  applyCode: (code: string) => string | null
  returnToPresent: () => void
}

/** The controls inside the time machine, used with PRESS E TO USE */
export const setupTimeMachine = (
  position: { x: number; y: number; z: number },
  actions: TimeMachineActions
): void => {
  const panel = (text: string): Line => ({ speaker: timeMachine.speaker, text })
  const historian = (text: string): Line => ({
    speaker: "The Historian",
    text,
    portrait: actions.historianPortrait,
  })

  registerInteractive(
    new Spot(timeMachine.name, position),
    async () => {
      const option = await choose(panel(timeMachine.prompt), timeMachine.options)
      switch (option) {
        case 0:
          await say(historian(actions.hint()))
          break
        case 1:
          actions.save()
          await say(panel(timeMachine.saved))
          break
        case 2: {
          await sayAll(dictionaryDash.intro.map(historian))
          const ready = await choose(historian(dictionaryDash.ready), dictionaryDash.readyOptions)
          if (ready === 0) actions.startDash()
          break
        }
        case 3: {
          const code = (await askText(panel(timeMachine.codePrompt), "")).trim().toUpperCase()
          const result = actions.applyCode(code)
          await say(panel(result ? timeMachine.codeAccepted(result) : timeMachine.codeRejected))
          break
        }
        case 4: {
          const confirm = await choose(panel(timeMachine.returnConfirm), timeMachine.returnOptions)
          if (confirm === 0) actions.returnToPresent()
          break
        }
      }
    },
    "USE"
  )
}
