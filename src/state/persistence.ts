// Browser storage can be unavailable (private windows, blocked site data),
// so every read and write is wrapped and the game works without it.

const SETTINGS_KEY = "age-of-conversation:settings"
const SAVE_KEY = "age-of-conversation:save"
const INTRO_KEY = "age-of-conversation:intro-seen"

const read = (key: string): unknown => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const write = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage unavailable; carry on without saving
  }
}

const remove = (key: string): void => {
  try {
    localStorage.removeItem(key)
  } catch {
    // Nothing to remove
  }
}

// ── Options ──────────────────────────────────────────────

export type TextSpeed = "slow" | "normal" | "fast"
export type Quality = "low" | "high"
export type TextSize = "normal" | "large" | "extraLarge"

export interface Settings {
  textSpeed: TextSpeed
  textSize: TextSize
  /** 0–100 */
  musicVolume: number
  /** 0–100 */
  sfxVolume: number
  /** Spoken dialogue (text-to-speech) */
  voices: boolean
  /** Silences everything (M key) */
  muted: boolean
  quality: Quality
  crt: boolean
}

const defaultSettings: Settings = {
  textSpeed: "normal",
  textSize: "normal",
  musicVolume: 50,
  sfxVolume: 70,
  voices: true,
  muted: false,
  quality: "high",
  crt: true,
}

// Saved data is checked field by field, so a corrupted or hand-edited save
// falls back to defaults instead of breaking the game
const oneOf = <T>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback

const volume = (value: unknown, fallback: number): number =>
  typeof value === "number" && value >= 0 && value <= 100 ? value : fallback

const flag = (value: unknown, fallback: boolean): boolean =>
  typeof value === "boolean" ? value : fallback

const loadSettings = (): Settings => {
  const saved = (read(SETTINGS_KEY) ?? {}) as Record<string, unknown>
  const d = defaultSettings
  return {
    textSpeed: oneOf(saved.textSpeed, ["slow", "normal", "fast"] as const, d.textSpeed),
    textSize: oneOf(saved.textSize, ["normal", "large", "extraLarge"] as const, d.textSize),
    musicVolume: volume(saved.musicVolume, d.musicVolume),
    sfxVolume: volume(saved.sfxVolume, d.sfxVolume),
    voices: flag(saved.voices, d.voices),
    muted: flag(saved.muted, d.muted),
    quality: oneOf(saved.quality, ["low", "high"] as const, d.quality),
    crt: flag(saved.crt, d.crt),
  }
}

export const settings: Settings = loadSettings()

export const saveSettings = (): void => write(SETTINGS_KEY, settings)

// ── Saved game ───────────────────────────────────────────

export interface SavedGame {
  /** Indices of collected puddings */
  puddings: number[]
  boswellApproved: boolean
  metBoswell: boolean
  aristocratFlattered: boolean
  /** Unlocked dictionary words */
  dictionary: string[]
  /** Anachronisms found, by id */
  anachronisms: string[]
}

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []

export const loadGame = (): SavedGame | null => {
  const saved = read(SAVE_KEY) as Record<string, unknown> | null
  if (!saved || typeof saved !== "object" || !Array.isArray(saved.puddings)) return null
  return {
    puddings: saved.puddings.filter(
      (index): index is number => Number.isInteger(index) && index >= 0
    ),
    boswellApproved: saved.boswellApproved === true,
    metBoswell: saved.metBoswell === true,
    aristocratFlattered: saved.aristocratFlattered === true,
    dictionary: strings(saved.dictionary),
    anachronisms: strings(saved.anachronisms),
  }
}

export const saveGame = (game: SavedGame): void => write(SAVE_KEY, game)

export const clearGame = (): void => remove(SAVE_KEY)

// ── Introduction ─────────────────────────────────────────

export const hasSeenIntro = (): boolean => read(INTRO_KEY) === true

export const markIntroSeen = (): void => write(INTRO_KEY, true)

// ── Dictionary Dash best time ────────────────────────────

const DASH_KEY = "age-of-conversation:dash-best"

export const bestDashTime = (): number | null => {
  const value = read(DASH_KEY)
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null
}

export const saveDashTime = (seconds: number): void => write(DASH_KEY, seconds)
