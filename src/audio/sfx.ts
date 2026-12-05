import { audio, noiseBuffer, pluck, sfxLevel } from "./engine"

/** A burst of filtered noise with a sharp attack */
const noiseHit = (
  filterType: BiquadFilterType,
  frequency: number,
  q: number,
  decay: number,
  level: number,
  sweepTo?: number
) => {
  const a = audio()
  if (!a) return
  const { ctx, sfxBus } = a
  const now = ctx.currentTime

  const source = ctx.createBufferSource()
  source.buffer = noiseBuffer(ctx)
  const filter = ctx.createBiquadFilter()
  filter.type = filterType
  filter.frequency.setValueAtTime(frequency, now)
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, now + decay)
  filter.Q.value = q

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(level, now + 0.003)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + decay)

  source.connect(filter).connect(gain).connect(sfxBus)
  source.start(now, Math.random() * 0.5)
  source.stop(now + decay + 0.05)
}

/** A short low tone, for the body of a footstep or thud */
const thump = (frequency: number, decay: number, level: number) => {
  const a = audio()
  if (!a) return
  const { ctx, sfxBus } = a
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  osc.type = "sine"
  osc.frequency.setValueAtTime(frequency, now)
  osc.frequency.exponentialRampToValueAtTime(frequency * 0.6, now + decay)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(level, now)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + decay)
  osc.connect(gain).connect(sfxBus)
  osc.start(now)
  osc.stop(now + decay + 0.05)
}

export type Surface = "cobbles" | "wood"

export const playFootstep = (surface: Surface): void => {
  const vary = 0.85 + Math.random() * 0.3
  if (surface === "cobbles") {
    noiseHit("bandpass", 1100 * vary, 1.2, 0.09, 0.35)
    thump(95 * vary, 0.07, 0.25)
  } else {
    noiseHit("bandpass", 450 * vary, 3, 0.12, 0.3)
    thump(170 * vary, 0.1, 0.35)
  }
}

export const playLanding = (surface: Surface): void => {
  noiseHit("lowpass", surface === "wood" ? 700 : 400, 0.8, 0.18, 0.45)
  thump(surface === "wood" ? 120 : 70, 0.16, 0.5)
}

export const playSplash = (): void => {
  noiseHit("lowpass", 3000, 0.7, 0.6, 0.6, 250)
  noiseHit("bandpass", 1600, 2, 0.25, 0.3)
}

/** A rising harpsichord arpeggio */
export const playCorrect = (): void => {
  const a = audio()
  if (!a) return
  const start = a.ctx.currentTime + 0.02
  ;["C5", "E5", "G5", "C6"].forEach((note, i) =>
    pluck(a.ctx, a.sfxBus, note, start + i * 0.09, { length: i === 3 ? 1.2 : 0.6 })
  )
}

/** Two low, falling harpsichord notes */
export const playWrong = (): void => {
  const a = audio()
  if (!a) return
  const start = a.ctx.currentTime + 0.02
  pluck(a.ctx, a.sfxBus, "E3", start, { length: 0.5, level: 0.3 })
  pluck(a.ctx, a.sfxBus, "D#3", start + 0.22, { length: 1.1, level: 0.3 })
}

/** The pudding bell (a recorded sample) at the current effects volume */
export const playBell = (volume = 1): void => {
  const level = sfxLevel() * volume
  if (level <= 0) return
  const bell = new Audio("assets/sfx/bell.mp3")
  bell.volume = Math.min(1, level)
  bell.play().catch(() => {})
}

/** The time machine materialising: a rising, wavering tone and a rush of air */
export const playArrival = (): void => {
  const a = audio()
  if (!a) return
  const { ctx, sfxBus } = a
  const now = ctx.currentTime

  const osc = ctx.createOscillator()
  osc.type = "sawtooth"
  osc.frequency.setValueAtTime(60, now)
  osc.frequency.exponentialRampToValueAtTime(600, now + 2)
  const wobble = ctx.createOscillator()
  wobble.frequency.value = 7
  const wobbleDepth = ctx.createGain()
  wobbleDepth.gain.value = 25
  wobble.connect(wobbleDepth).connect(osc.frequency)

  const filter = ctx.createBiquadFilter()
  filter.type = "lowpass"
  filter.frequency.value = 1400
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.25, now + 1.6)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4)

  osc.connect(filter).connect(gain).connect(sfxBus)
  osc.start(now)
  wobble.start(now)
  osc.stop(now + 2.5)
  wobble.stop(now + 2.5)

  window.setTimeout(() => noiseHit("lowpass", 2500, 0.7, 0.8, 0.5, 200), 1900)
}

/** A heavy street door: the latch, and the door closing behind you */
export const playDoor = (): void => {
  noiseHit("bandpass", 2400, 4, 0.05, 0.25)
  window.setTimeout(() => {
    noiseHit("lowpass", 500, 0.8, 0.25, 0.5)
    thump(80, 0.25, 0.5)
  }, 380)
}
