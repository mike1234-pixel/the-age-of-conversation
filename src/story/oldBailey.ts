import type { Scene, Texture } from "three"
import { Character } from "../entities/character"
import { courtCast } from "../levels/fleetStreet"
import { trial } from "../constants/crowd"
import { interactWith, registerInteractive } from "../setup/interactions"
import { choose, say, type Line } from "../ui/dialogueBox"
import { playCorrect } from "../audio/sfx"

/**
 * The court at the Old Bailey. Speak to the Judge and you are sworn on to
 * the jury, hear the case of the plum puddings, and give the verdict.
 * @returns The people of the court
 */
export const setupOldBailey = (
  scene: Scene,
  textureFor: (path: string) => Texture
): { characters: Character[]; startTrial: () => void } => {
  const person = (name: string, sprite: string, position: { x: number; y: number; z: number }) =>
    new Character({ scene, name, texture: textureFor(sprite), position, scale: { x: 3, y: 3 } })

  const { judge: j, prisoner: p, witness: w } = courtCast
  const judge = person(j.name, j.sprite, j.position)
  const prisoner = person(p.name, p.sprite, p.position)
  const witness = person(w.name, w.sprite, w.position)
  const jurymen = courtCast.jurymen.map((juror, i) => {
    const character = person("a Juryman", juror.sprite, { x: juror.x, y: 2.4, z: juror.z })
    let visits = 0
    registerInteractive(character, () =>
      sayAll("A Juryman", juror.sprite, trial.jurymen[(i + visits++) % trial.jurymen.length])
    )
    return character
  })

  const line = (speaker: string, portrait: string, text: string): Line => ({ speaker, text, portrait })
  const sayAll = async (speaker: string, portrait: string, texts: string[]) => {
    for (const text of texts) await say(line(speaker, portrait, text))
  }
  const asJudge = (texts: string[]) => sayAll("The Judge", j.sprite, texts)
  const asPrisoner = (texts: string[]) => sayAll("The Prisoner", p.sprite, texts)

  let verdict: number | null = null

  registerInteractive(judge, async () => {
    if (verdict !== null) {
      await asJudge(trial.afterwards)
      return
    }
    await asJudge(trial.opening)
    await sayAll("The Watchman", w.sprite, trial.witness)
    await asPrisoner(trial.defence)
    verdict = await choose(line("The Judge", j.sprite, trial.question), trial.verdicts)
    const outcome = trial.outcomes[verdict]
    await asJudge(outcome.judge)
    await asPrisoner([outcome.prisoner])
    playCorrect()
    await asJudge([trial.evidence])
  })

  registerInteractive(prisoner, () =>
    asPrisoner(verdict === null ? trial.prisonerBefore[0] : [trial.outcomes[verdict].prisoner])
  )
  registerInteractive(witness, () => sayAll("The Watchman", w.sprite, trial.witnessLines[0]))

  /** The trial begins the moment you walk in (once) */
  const startTrial = () => {
    if (verdict === null) interactWith(judge)
  }

  return { characters: [judge, prisoner, witness, ...jurymen], startTrial }
}
