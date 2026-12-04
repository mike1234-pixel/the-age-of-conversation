import { settings } from "../state/persistence"

/**
 * Shared Web Audio setup. The context can only start after a user gesture,
 * so `initAudio` is called from the installer's "Click here to begin".
 */

let ctx: AudioContext | null = null
let sfxBus: GainNode | null = null
let musicBus: GainNode | null = null
const listeners: (() => void)[] = []

export const initAudio = (): void => {
  if (!ctx) {
    ctx = new AudioContext()
    sfxBus = ctx.createGain()
    musicBus = ctx.createGain()
    sfxBus.connect(ctx.destination)
    musicBus.connect(ctx.destination)
  }
  ctx.resume().catch(() => {})
  applyAudioSettings()
}

export const audio = () =>
  ctx && sfxBus && musicBus ? { ctx, sfxBus, musicBus } : null

export const sfxLevel = (): number => (settings.muted ? 0 : settings.sfxVolume / 100)

export const musicLevel = (): number => (settings.muted ? 0 : settings.musicVolume / 100)

/** Run something whenever volume or mute settings change */
export const onAudioSettingsChanged = (listener: () => void): void => {
  listeners.push(listener)
}

export const applyAudioSettings = (): void => {
  if (ctx && sfxBus && musicBus) {
    sfxBus.gain.setTargetAtTime(sfxLevel(), ctx.currentTime, 0.02)
    musicBus.gain.setTargetAtTime(musicLevel(), ctx.currentTime, 0.02)
  }
  listeners.forEach((listener) => listener())
}

let noise: AudioBuffer | null = null

/** One second of white noise, shared by the percussive effects */
export const noiseBuffer = (context: AudioContext): AudioBuffer => {
  if (noise) return noise
  noise = context.createBuffer(1, context.sampleRate, context.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return noise
}

const NOTE_INDEX: Record<string, number> = {
  C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11,
}

/** "F#4" → frequency in Hz */
export const frequency = (note: string): number => {
  const match = /^([A-G]#?)(\d)$/.exec(note)
  if (!match) throw new Error(`Bad note ${note}`)
  const midi = NOTE_INDEX[match[1]] + (Number(match[2]) + 1) * 12
  return 440 * 2 ** ((midi - 69) / 12)
}

/**
 * A plucked, harpsichord-like note: two bright oscillators through a
 * closing low-pass filter, with a fast attack and a ringing decay.
 */
export const pluck = (
  context: AudioContext,
  destination: AudioNode,
  note: string,
  when: number,
  { length = 0.9, level = 0.25 } = {}
): void => {
  const f = frequency(note)
  const filter = context.createBiquadFilter()
  filter.type = "lowpass"
  filter.frequency.setValueAtTime(Math.min(9000, f * 10), when)
  filter.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2), when + 0.35)

  const gain = context.createGain()
  gain.gain.setValueAtTime(0.0001, when)
  gain.gain.exponentialRampToValueAtTime(level, when + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, when + length)

  for (const [type, multiple, detune] of [
    ["sawtooth", 1, 0],
    ["square", 2, 4],
  ] as const) {
    const osc = context.createOscillator()
    osc.type = type
    osc.frequency.value = f * multiple
    osc.detune.value = detune
    osc.connect(filter)
    osc.start(when)
    osc.stop(when + length + 0.05)
  }

  filter.connect(gain)
  gain.connect(destination)
}
