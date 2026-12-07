import { audio, frequency, musicLevel, noiseBuffer, onAudioSettingsChanged } from "./engine"

/**
 * The music. Out in the streets, a recording of Handel. Everywhere else,
 * pieces sequenced here and played on synthesised instruments, as a CD-ROM
 * of 2000 would have done with its sound card. Moving from one place to
 * another crossfades from one piece to the next.
 */

// Handel - Entrance to the Queen of Sheba for Two Oboes, Strings, and Continuo allegro by Advent Chamber Orchestra is licensed under a Attribution-Share Alike 3.0 United States License.
// https://creativecommons.org/licenses/by-sa/3.0/us/
// Music promoted on https://www.chosic.com/free-music/all/

export type TrackName =
  | "street" // Handel, out of doors
  | "minuet" // Dr Johnson's house
  | "coffee" // the Grecian Coffee House
  | "study" // the Bookseller's and the Printer's
  | "tavern" // the Cheshire Cheese
  | "church" // St Bride's and St Dunstan's
  | "cathedral" // St Paul's
  | "court" // the Old Bailey

type Instrument =
  | "harpsichord"
  | "strings"
  | "organ"
  | "fiddle"
  | "drone"
  | "kick"
  | "timpani"

/** A note (or a chord, joined with "+") and how many beats it lasts; null is a rest */
type Note = [pitch: string | null, beats: number]

interface Part {
  instrument: Instrument
  level: number
  notes: Note[]
}

interface Track {
  /** Seconds per beat */
  beat: number
  parts: Part[]
  /** Seconds of echo, for a church */
  reverb?: number
  /** Overall loudness, to match the Handel recording in the streets (default 1) */
  volume?: number
}

const CROSSFADE = 1.5

// ── The instruments ──────────────────────────────────────

type Voice = (ctx: AudioContext, out: AudioNode, f: number, when: number, length: number, level: number) => void

/** An envelope: rise to `level`, hold, and fall away */
const envelope = (ctx: AudioContext, when: number, length: number, level: number, attack: number, release: number) => {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, when)
  gain.gain.linearRampToValueAtTime(level, when + attack)
  gain.gain.setValueAtTime(level, when + Math.max(attack, length - release))
  gain.gain.linearRampToValueAtTime(0.0001, when + length)
  return gain
}

const oscillator = (ctx: AudioContext, type: OscillatorType, f: number, when: number, end: number, detune = 0) => {
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.value = f
  osc.detune.value = detune
  osc.start(when)
  osc.stop(end + 0.1)
  return osc
}

const noise = (ctx: AudioContext, when: number, end: number) => {
  const source = ctx.createBufferSource()
  source.buffer = noiseBuffer(ctx)
  source.start(when, Math.random() * 0.5)
  source.stop(end + 0.05)
  return source
}

const filter = (ctx: AudioContext, type: BiquadFilterType, f: number, q = 0.7) => {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = f
  node.Q.value = q
  return node
}

const voices: Record<Instrument, Voice> = {
  harpsichord: (ctx, out, f, when, length, level) => {
    // The shared harpsichord wants a note name; go by frequency instead
    const lp = filter(ctx, "lowpass", Math.min(9000, f * 10))
    lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2), when + 0.35)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, when)
    gain.gain.exponentialRampToValueAtTime(level, when + 0.004)
    const ring = Math.max(0.5, length * 1.4)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + ring)
    oscillator(ctx, "sawtooth", f, when, when + ring).connect(lp)
    oscillator(ctx, "square", f * 2, when, when + ring, 4).connect(lp)
    lp.connect(gain).connect(out)
  },
  strings: (ctx, out, f, when, length, level) => {
    const lp = filter(ctx, "lowpass", 2200)
    const gain = envelope(ctx, when, length, level, 0.08, 0.15)
    for (const detune of [-7, 7]) oscillator(ctx, "sawtooth", f, when, when + length, detune).connect(lp)
    lp.connect(gain).connect(out)
  },
  organ: (ctx, out, f, when, length, level) => {
    const gain = envelope(ctx, when, length, level, 0.05, 0.08)
    for (const [multiple, amount] of [
      [1, 1],
      [2, 0.5],
      [4, 0.18],
      [3, 0.12],
    ]) {
      const partial = ctx.createGain()
      partial.gain.value = amount
      oscillator(ctx, "sine", f * multiple, when, when + length).connect(partial).connect(gain)
    }
    gain.connect(out)
  },
  fiddle: (ctx, out, f, when, length, level) => {
    const osc = oscillator(ctx, "sawtooth", f, when, when + length)
    // A little vibrato
    const lfo = oscillator(ctx, "sine", 5.5, when, when + length)
    const depth = ctx.createGain()
    depth.gain.value = f * 0.006
    lfo.connect(depth).connect(osc.frequency)
    const body = filter(ctx, "bandpass", 1600, 0.6)
    const lp = filter(ctx, "lowpass", 3800)
    osc.connect(body).connect(lp).connect(envelope(ctx, when, length, level, 0.025, 0.06)).connect(out)
  },
  drone: (ctx, out, f, when, length, level) => {
    const lp = filter(ctx, "lowpass", 500)
    oscillator(ctx, "sawtooth", f, when, when + length).connect(lp)
    lp.connect(envelope(ctx, when, length, level, 0.3, 0.3)).connect(out)
  },
  timpani: (ctx, out, f, when, _length, level) => {
    // A soft, tuned drum: the note falls a little as it dies away
    const osc = oscillator(ctx, "sine", f * 1.04, when, when + 1.2)
    osc.frequency.exponentialRampToValueAtTime(f, when + 0.08)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(level, when)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.1)
    const thud = ctx.createGain()
    thud.gain.setValueAtTime(level * 0.5, when)
    thud.gain.exponentialRampToValueAtTime(0.0001, when + 0.12)
    noise(ctx, when, when + 0.15).connect(filter(ctx, "lowpass", 400)).connect(thud).connect(out)
    osc.connect(gain).connect(out)
  },
  kick: (ctx, out, _f, when, _length, level) => {
    const osc = oscillator(ctx, "sine", 130, when, when + 0.25)
    osc.frequency.exponentialRampToValueAtTime(45, when + 0.15)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(level, when)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.22)
    osc.connect(gain).connect(out)
  },
}

/** A generated echo, for the churches */
const reverb = (ctx: AudioContext, seconds: number) => {
  const length = Math.floor(ctx.sampleRate * seconds)
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2.5
  }
  const convolver = ctx.createConvolver()
  convolver.buffer = impulse
  return convolver
}

// ── The pieces ───────────────────────────────────────────

/** Repeats a run of notes */
const times = (n: number, notes: Note[]): Note[] => Array.from({ length: n }, () => notes).flat()

/**
 * Minuet in G major, BWV Anh. 114, from the Notebook for Anna Magdalena
 * Bach (1725), now attributed to Christian Petzold. Public domain. Counted
 * in quavers. For Dr Johnson's house.
 */
const minuetOpening: Note[] = [
  ["D5", 2], ["G4", 1], ["A4", 1], ["B4", 1], ["C5", 1],
  ["D5", 2], ["G4", 2], ["G4", 2],
  ["E5", 2], ["C5", 1], ["D5", 1], ["E5", 1], ["F#5", 1],
  ["G5", 2], ["G4", 2], ["G4", 2],
  ["C5", 2], ["D5", 1], ["C5", 1], ["B4", 1], ["A4", 1],
  ["B4", 2], ["C5", 1], ["B4", 1], ["A4", 1], ["G4", 1],
]
const minuetBassOpening: Note[] = [["G3", 4], ["A3", 2], ["B3", 6], ["C4", 6], ["B3", 6], ["A3", 6], ["G3", 6]]
const minuet: Track = {
  beat: 0.25,
  parts: [
    {
      instrument: "harpsichord",
      level: 0.2,
      notes: [
        ...minuetOpening,
        ["F#4", 2], ["G4", 1], ["A4", 1], ["B4", 1], ["G4", 1],
        ["A4", 6],
        ...minuetOpening,
        ["A4", 2], ["B4", 1], ["A4", 1], ["G4", 1], ["F#4", 1],
        ["G4", 6],
      ],
    },
    {
      instrument: "harpsichord",
      level: 0.14,
      notes: [
        ...minuetBassOpening,
        ["D4", 2], ["B3", 2], ["G3", 2],
        ["D4", 2], ["D3", 2], ["C4", 2],
        ...minuetBassOpening,
        ["C4", 2], ["D4", 2], ["D3", 2],
        ["G3", 4], ["G2", 2],
      ],
    },
  ],
}

/**
 * A minuet for strings, with a harpsichord, in the polite style of the
 * 1770s. Original. For the Grecian Coffee House.
 */
const coffee: Track = {
  beat: 0.42,
  parts: [
    {
      instrument: "strings",
      level: 0.07,
      notes: [
        ["D5", 2], ["F#5", 1], ["E5", 1], ["C#5", 1], ["A4", 1],
        ["F#5", 1], ["E5", 1], ["D5", 1], ["E5", 3],
        ["B5", 1], ["A5", 1], ["G5", 1], ["F#5", 1], ["E5", 1], ["D5", 1],
        ["C#5", 1], ["D5", 1], ["E5", 1], ["D5", 3],
        ["E5", 1], ["F#5", 1], ["G5", 1], ["F#5", 2], ["D5", 1],
        ["B4", 1], ["E5", 1], ["D5", 1], ["C#5", 3],
        ["A5", 1], ["F#5", 1], ["D5", 1], ["B5", 1], ["G5", 1], ["E5", 1],
        ["E5", 2], ["C#5", 1], ["D5", 3],
      ],
    },
    {
      instrument: "strings",
      level: 0.045,
      notes: ["F#4", "E4", "A4", "C#4", "D4", "A4", "G4", "F#4", "C#4", "A4", "G#4", "E4", "F#4", "D4", "G4", "F#4"].map(
        (n): Note => [n, 3]
      ),
    },
    {
      instrument: "strings",
      level: 0.06,
      notes: ["D3", "A2", "D3", "A2", "G2", "D3", "A2", "D3", "A2", "D3", "E3", "A2", "D3", "G2", "A2", "D3"].map(
        (n): Note => [n, 3]
      ),
    },
    {
      instrument: "harpsichord",
      level: 0.08,
      notes: ["D4+F#4+A4", "C#4+E4+A4", "D4+F#4+A4", "C#4+E4+A4", "B3+D4+G4", "D4+F#4+A4", "C#4+E4+A4", "D4+F#4+A4",
        "C#4+E4+A4", "D4+F#4+A4", "B3+E4+G#4", "C#4+E4+A4", "D4+F#4+A4", "B3+D4+G4", "C#4+E4+A4", "D4+F#4+A4"].flatMap(
        (chord): Note[] => [[chord, 1], [null, 2]]
      ),
    },
  ],
}

/** A quiet harpsichord piece, for browsing and setting type. Original. */
const alberti = (low: string, fifth: string, third: string): Note[] =>
  times(2, [[low, 0.5], [fifth, 0.5], [third, 0.5], [fifth, 0.5]])
const study: Track = {
  beat: 0.55,
  parts: [
    {
      instrument: "harpsichord",
      level: 0.16,
      notes: [
        ["B4", 2], ["D5", 2],
        ["E5", 2], ["C5", 2],
        ["D5", 1], ["C5", 1], ["B4", 1], ["A4", 1],
        ["B4", 2], ["G4", 2],
        ["G4", 1], ["B4", 1], ["E5", 2],
        ["C5", 1], ["E5", 1], ["A4", 2],
        ["F#4", 1], ["A4", 1], ["D5", 1], ["C5", 1],
        ["B4", 4],
      ],
    },
    {
      instrument: "harpsichord",
      level: 0.09,
      notes: [
        ...alberti("G3", "D4", "B3"),
        ...alberti("C4", "G4", "E4"),
        ...alberti("D4", "A4", "F#4"),
        ...alberti("G3", "D4", "B3"),
        ...alberti("E3", "B3", "G3"),
        ...alberti("A3", "E4", "C4"),
        ...alberti("D3", "A3", "F#3"),
        ...alberti("G3", "D4", "B3"),
      ],
    },
  ],
}

/** A fiddle jig over a drone, with a drum, as in a chop-house. Original. */
const tavern: Track = {
  beat: 0.19,
  parts: [
    {
      instrument: "fiddle",
      level: 0.07,
      notes: times(2, [
        ["D5", 1], ["F#5", 1], ["A5", 1], ["A5", 1], ["F#5", 1], ["D5", 1],
        ["E5", 1], ["G5", 1], ["B5", 1], ["B5", 1], ["G5", 1], ["E5", 1],
        ["F#5", 1], ["A5", 1], ["D6", 1], ["A5", 1], ["F#5", 1], ["A5", 1],
        ["E5", 1], ["F#5", 1], ["E5", 1], ["D5", 3],
        ["A5", 1], ["B5", 1], ["A5", 1], ["F#5", 1], ["E5", 1], ["D5", 1],
        ["G5", 1], ["A5", 1], ["G5", 1], ["E5", 1], ["D5", 1], ["C#5", 1],
        ["D5", 1], ["E5", 1], ["F#5", 1], ["E5", 1], ["C#5", 1], ["A4", 1],
        ["D5", 3], ["D5", 3],
      ]),
    },
    { instrument: "drone", level: 0.05, notes: times(4, [["D3+A3", 12]]) },
    { instrument: "kick", level: 0.25, notes: times(32, [["C2", 3]]) },
  ],
}

/**
 * The Old Hundredth ("All people that on earth do dwell"), from the
 * Genevan Psalter of 1551, harmonised for organ. Counted in minims, with
 * the first and last notes of each line held.
 */
const OLD_HUNDREDTH: [string, number][][] = [
  [["G4", 2], ["G4", 1], ["F#4", 1], ["E4", 1], ["D4", 1], ["G4", 1], ["A4", 1], ["B4", 2]],
  [["B4", 2], ["B4", 1], ["B4", 1], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 1], ["A4", 2]],
  [["G4", 2], ["A4", 1], ["B4", 1], ["A4", 1], ["G4", 1], ["E4", 1], ["F#4", 1], ["G4", 2]],
  [["D5", 2], ["B4", 1], ["G4", 1], ["A4", 1], ["C5", 1], ["B4", 1], ["A4", 1], ["G4", 2]],
]
/** The chord under each note of the tune, as the lower voices sing it */
const HARMONY: Record<string, [string, string, string]> = {
  G: ["G2", "D3", "B3"],
  A: ["D3", "F#3", "D4"],
  B: ["G2", "D3", "G3"],
  C: ["C3", "E3", "G3"],
  D: ["G2", "B2", "G3"],
  E: ["C3", "G3", "C4"],
  "F#": ["D3", "A3", "D4"],
}
const hymn = (beat: number, reverbSeconds: number, pedal: boolean): Track => {
  const tune = OLD_HUNDREDTH.flat()
  const voice = (index: number): Note[] => [
    ...tune.map(([n, length]): Note => [HARMONY[n.replace(/\d/, "")][index], length * 2]),
    [null, 4], // a breath before it begins again
  ]
  const melody: Note[] = [...tune.map(([n, length]): Note => [n, length * 2]), [null, 4]]
  const parts: Part[] = [
    { instrument: "organ", level: 0.09, notes: melody },
    { instrument: "organ", level: 0.05, notes: voice(2) },
    { instrument: "organ", level: 0.05, notes: voice(1) },
    { instrument: "organ", level: 0.07, notes: voice(0) },
  ]
  if (pedal) {
    // A deep pedal an octave below, for the cathedral
    parts.push({
      instrument: "organ",
      level: 0.06,
      notes: voice(0).map(([n, length]): Note => [n ? n.replace(/\d/, (o) => String(Number(o) - 1)) : null, length]),
    })
  }
  // The echo adds a good deal, so the organ plays quietly
  return { beat, parts, reverb: reverbSeconds, volume: pedal ? 0.72 : 0.85 }
}

/**
 * A slow processional in D minor for strings, with a soft timpani, while
 * the court sits: solemn, but with some drama to it. Original.
 */
const court: Track = {
  beat: 0.75,
  parts: [
    {
      instrument: "strings",
      level: 0.07,
      notes: [
        ["D5", 2], ["F5", 1], ["E5", 1],
        ["D5", 2], ["A#4", 2],
        ["A4", 3], ["C#5", 1],
        ["D5", 4],
        ["F5", 2], ["D5", 1], ["A#4", 1],
        ["G4", 2], ["A#4", 1], ["D5", 1],
        ["C#5", 2], ["E5", 1], ["C#5", 1],
        ["D5", 4],
      ],
    },
    {
      instrument: "strings",
      level: 0.04,
      notes: ["D4+F4+A4", "D4+G4+A#4", "C#4+E4+A4", "D4+F4+A4", "D4+F4+A#4", "D4+G4+A#4", "C#4+E4+A4", "D4+F4+A4"].map(
        (chord): Note => [chord, 4]
      ),
    },
    {
      instrument: "strings",
      level: 0.06,
      notes: ["D3", "G2", "A2", "D3", "A#2", "G2", "A2", "D3"].map((n): Note => [n, 4]),
    },
    { instrument: "timpani", level: 0.22, notes: times(8, [["D2", 2], ["A1", 2]]) },
  ],
}

// Each piece set to about the same loudness as the Handel in the streets
study.volume = 1.2
court.volume = 0.85
tavern.volume = 1.45

const tracks: Record<Exclude<TrackName, "street">, Track> = {
  minuet,
  coffee,
  study,
  tavern,
  church: hymn(0.5, 2, false),
  cathedral: hymn(0.66, 4.5, true),
  court,
}

// ── Playing ──────────────────────────────────────────────

const playChord = (ctx: AudioContext, out: AudioNode, instrument: Instrument, pitch: string, when: number, length: number, level: number) => {
  for (const note of pitch.split("+")) voices[instrument](ctx, out, frequency(note), when, length, level)
}

/** Schedules one pass of a piece; returns how long it lasts */
const schedule = (ctx: AudioContext, out: AudioNode, track: Track, start: number): number => {
  let longest = 0
  for (const part of track.parts) {
    let time = start
    for (const [pitch, beats] of part.notes) {
      const length = beats * track.beat
      if (pitch) playChord(ctx, out, part.instrument, pitch, time, length, part.level * (track.volume ?? 1))
      time += length
    }
    longest = Math.max(longest, time - start)
  }
  return longest
}

interface Playing {
  name: TrackName
  gain: GainNode
  timer: number
}

let current: Playing | null = null
let currentName: TrackName | null = null

/** The street music: a recording, faded with the element's own volume */
let handel: HTMLAudioElement | null = null
let handelMix = 0
let handelTarget = 0
let handelFade = 0

const setHandelVolume = () => {
  if (handel) handel.volume = Math.max(0, Math.min(1, musicLevel() * handelMix))
}

const fadeHandel = (target: number) => {
  handelTarget = target
  if (!handel) return
  if (target > 0 && handel.paused) handel.play().catch((err) => console.warn("Unable to play music:", err))
  window.clearInterval(handelFade)
  const step = 0.05 / CROSSFADE
  handelFade = window.setInterval(() => {
    handelMix += Math.sign(handelTarget - handelMix) * Math.min(step, Math.abs(handelTarget - handelMix))
    setHandelVolume()
    if (handelMix === handelTarget) {
      window.clearInterval(handelFade)
      if (handelMix === 0) handel?.pause()
    }
  }, 50)
}

/**
 * Crossfades to a piece. Does nothing if it is already playing.
 * Call `startMusic` first, from a click, so the browser allows sound.
 */
export const playTrack = (name: TrackName): void => {
  if (name === currentName) return
  currentName = name
  const a = audio()

  // Fade out whatever was playing
  if (current && a) {
    const { gain, timer } = current
    window.clearTimeout(timer)
    gain.gain.setTargetAtTime(0, a.ctx.currentTime, CROSSFADE / 3)
    window.setTimeout(() => gain.disconnect(), CROSSFADE * 1000 + 3000)
    current = null
  }

  if (name === "street") {
    fadeHandel(1)
    return
  }
  fadeHandel(0)
  if (!a) return

  const track = tracks[name]
  const gain = a.ctx.createGain()
  gain.gain.setValueAtTime(0.0001, a.ctx.currentTime)
  gain.gain.linearRampToValueAtTime(1, a.ctx.currentTime + CROSSFADE)
  if (track.reverb) {
    // Some of the sound goes straight out, and some through the echo
    const dry = a.ctx.createGain()
    dry.gain.value = 0.7
    const wet = a.ctx.createGain()
    wet.gain.value = 0.6
    const echo = reverb(a.ctx, track.reverb)
    dry.connect(gain)
    wet.connect(echo).connect(gain)
    gain.connect(a.musicBus)
    const input = a.ctx.createGain()
    input.connect(dry)
    input.connect(wet)
    startLoop(name, track, input, gain)
  } else {
    gain.connect(a.musicBus)
    startLoop(name, track, gain, gain)
  }
}

const startLoop = (name: TrackName, track: Track, input: AudioNode, gain: GainNode) => {
  const a = audio()
  if (!a) return
  const playing: Playing = { name, gain, timer: 0 }
  current = playing
  const loop = (start: number) => {
    if (current !== playing) return
    const length = schedule(a.ctx, input, track, start)
    const next = start + length
    playing.timer = window.setTimeout(() => loop(next), Math.max(0, (next - a.ctx.currentTime - 1) * 1000))
  }
  loop(a.ctx.currentTime + 0.3)
}

/** Readies the street music. Must be called from a user gesture. */
export const startMusic = (): void => {
  if (!handel) {
    handel = new Audio("assets/music/handel-arrival-of-the-queen-of-sheba.mp3")
    handel.loop = true
    handel.volume = 0
    // Starting it now, in the click, lets it play later without another click
    handel.play().then(() => {
      if (handelTarget === 0) handel?.pause()
    }).catch(() => {})
  }
}

/** Dr Johnson's minuet; kept for the "MUSICK" code and the Doctor's examination */
export const startMinuet = (): void => playTrack("minuet")
export const stopMinuet = (): void => playTrack("street")

onAudioSettingsChanged(setHandelVolume)
