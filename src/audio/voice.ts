import { settings } from "../state/persistence"
import { onAudioSettingsChanged } from "./engine"

/**
 * Spoken dialogue using the browser's built-in text-to-speech. Each
 * character gets their own pitch and pace. If the browser has no speech
 * synthesis, the game is simply silent.
 */

interface VoiceProfile {
  pitch: number
  rate: number
  female?: boolean
}

const profiles: Record<string, VoiceProfile> = {
  "The Historian": { pitch: 0.9, rate: 0.95 },
  "Dr Samuel Johnson": { pitch: 0.55, rate: 0.85 },
  "James Boswell": { pitch: 1.15, rate: 1.05 },
  "The Gentleman": { pitch: 1.0, rate: 1.0 },
  "The Lady": { pitch: 1.4, rate: 1.0, female: true },
  "The Rotund Gentleman": { pitch: 0.7, rate: 0.9 },
  "The Rotund Lady": { pitch: 1.25, rate: 0.95, female: true },
  "The Aristocrat": { pitch: 0.8, rate: 0.85 },
  "The Town Crier": { pitch: 0.85, rate: 0.9 },
  "The Coffee House Gentleman": { pitch: 1.05, rate: 1.15 },
  "The Bookseller": { pitch: 0.75, rate: 0.9 },
  "The Street Urchin": { pitch: 1.7, rate: 1.15 },
  "The Judge": { pitch: 0.65, rate: 0.85 },
  "Mr Plunkett": { pitch: 0.8, rate: 0.9 },
  You: { pitch: 1.15, rate: 1.05 },
  "The Vicar": { pitch: 0.85, rate: 0.9 },
  "The Canon": { pitch: 0.75, rate: 0.85 },
  "The Prisoner": { pitch: 1.35, rate: 1.05, female: true },
  "The Coffee Woman": { pitch: 1.4, rate: 1.0, female: true },
}

/** Anyone without their own voice: ladies and women get a lady's voice */
const defaultProfile = (speaker: string): VoiceProfile =>
  /\b(lady|woman|madam)\b/i.test(speaker)
    ? { pitch: /stout/i.test(speaker) ? 1.25 : 1.4, rate: 1.0, female: true }
    : { pitch: /stout/i.test(speaker) ? 0.7 : 1, rate: /stout/i.test(speaker) ? 0.9 : 1 }

const synth: SpeechSynthesis | null =
  typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null

let voices: SpeechSynthesisVoice[] = []
const loadVoices = () => {
  voices = synth?.getVoices() ?? []
}
loadVoices()
synth?.addEventListener("voiceschanged", loadVoices)

// Common names of female system voices across platforms
const FEMALE_VOICE =
  /\b(female|serena|kate|martha|fiona|moira|samantha|karen|tessa|victoria|susan|hazel|libby|sonia|stephanie|zira)\b/i

const pickVoice = (female = false): SpeechSynthesisVoice | null => {
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"))
  const british = english.filter((v) => /en[-_]gb/i.test(v.lang))
  const pool = british.length ? british : english
  return pool.find((v) => FEMALE_VOICE.test(v.name) === female) ?? pool[0] ?? null
}

export const speakLine = (speaker: string, text: string): void => {
  if (!synth) return
  synth.cancel()
  if (!settings.voices || settings.muted) return

  const profile = profiles[speaker] ?? defaultProfile(speaker)
  const utterance = new SpeechSynthesisUtterance(text)
  const voice = pickVoice(profile.female)
  if (voice) utterance.voice = voice
  utterance.lang = voice?.lang ?? "en-GB"
  utterance.pitch = profile.pitch
  utterance.rate = profile.rate
  utterance.volume = settings.sfxVolume / 100
  synth.speak(utterance)
}

export const stopSpeaking = (): void => {
  synth?.cancel()
}

onAudioSettingsChanged(() => {
  if (settings.muted || !settings.voices) stopSpeaking()
})
