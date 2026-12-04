import { audio, musicLevel, onAudioSettingsChanged, pluck } from "./engine"

// Handel - Entrance to the Queen of Sheba for Two Oboes, Strings, and Continuo allegro by Advent Chamber Orchestra is licensed under a Attribution-Share Alike 3.0 United States License.
// https://creativecommons.org/licenses/by-sa/3.0/us/
// Music promoted on https://www.chosic.com/free-music/all/

let handel: HTMLAudioElement | null = null

/** Starts the main theme. Must be called from a user gesture. */
export const startMusic = (): void => {
  if (!handel) {
    handel = new Audio("/assets/music/handel-arrival-of-the-queen-of-sheba.mp3")
    handel.loop = true
  }
  handel.volume = musicLevel()
  handel.play().catch((err) => {
    console.warn("Unable to play music automatically:", err)
  })
}

onAudioSettingsChanged(() => {
  if (handel) handel.volume = musicLevel()
})

// ── Minuet in G, for Dr Johnson's court ──────────────────
// Minuet in G major, BWV Anh. 114, from the Notebook for Anna Magdalena
// Bach (1725), now attributed to Christian Petzold. Public domain,
// sequenced here for a synthesised harpsichord.

type Part = [note: string, eighths: number][]

const opening: Part = [
  ["D5", 2], ["G4", 1], ["A4", 1], ["B4", 1], ["C5", 1],
  ["D5", 2], ["G4", 2], ["G4", 2],
  ["E5", 2], ["C5", 1], ["D5", 1], ["E5", 1], ["F#5", 1],
  ["G5", 2], ["G4", 2], ["G4", 2],
  ["C5", 2], ["D5", 1], ["C5", 1], ["B4", 1], ["A4", 1],
  ["B4", 2], ["C5", 1], ["B4", 1], ["A4", 1], ["G4", 1],
]

const melody: Part = [
  ...opening,
  ["F#4", 2], ["G4", 1], ["A4", 1], ["B4", 1], ["G4", 1],
  ["A4", 6],
  ...opening,
  ["A4", 2], ["B4", 1], ["A4", 1], ["G4", 1], ["F#4", 1],
  ["G4", 6],
]

const openingBass: Part = [
  ["G3", 4], ["A3", 2],
  ["B3", 6],
  ["C4", 6],
  ["B3", 6],
  ["A3", 6],
  ["G3", 6],
]

const bass: Part = [
  ...openingBass,
  ["D4", 2], ["B3", 2], ["G3", 2],
  ["D4", 2], ["D3", 2], ["C4", 2],
  ...openingBass,
  ["C4", 2], ["D4", 2], ["D3", 2],
  ["G3", 4], ["G2", 2],
]

const EIGHTH = 0.25

let minuet: { gain: GainNode; timer: number } | null = null

const schedule = (
  context: AudioContext,
  destination: AudioNode,
  part: Part,
  start: number,
  level: number
): number => {
  let time = start
  for (const [note, eighths] of part) {
    pluck(context, destination, note, time, {
      length: Math.max(0.5, eighths * EIGHTH * 1.6),
      level,
    })
    time += eighths * EIGHTH
  }
  return time - start
}

/** Fades out the Handel and plays the minuet on a loop */
export const startMinuet = (): void => {
  const a = audio()
  if (!a || minuet) return
  handel?.pause()

  const gain = a.ctx.createGain()
  gain.gain.value = 0.7
  gain.connect(a.musicBus)
  minuet = { gain, timer: 0 }

  const loop = (start: number) => {
    if (!minuet) return
    const length = schedule(a.ctx, gain, melody, start, 0.2)
    schedule(a.ctx, gain, bass, start, 0.14)
    const next = start + length
    minuet.timer = window.setTimeout(
      () => loop(next),
      Math.max(0, (next - a.ctx.currentTime - 1) * 1000)
    )
  }
  loop(a.ctx.currentTime + 0.4)
}

export const stopMinuet = (): void => {
  const a = audio()
  if (!a || !minuet) return
  const { gain, timer } = minuet
  window.clearTimeout(timer)
  gain.gain.setTargetAtTime(0, a.ctx.currentTime, 0.3)
  window.setTimeout(() => gain.disconnect(), 2000)
  minuet = null
  handel?.play().catch(() => {})
}
