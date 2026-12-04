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

export const settings: Settings = {
  ...defaultSettings,
  ...((read(SETTINGS_KEY) as Partial<Settings> | null) ?? {}),
}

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

export const loadGame = (): SavedGame | null => {
  const saved = read(SAVE_KEY) as SavedGame | null
  if (!saved || !Array.isArray(saved.puddings)) return null
  return {
    puddings: saved.puddings,
    boswellApproved: !!saved.boswellApproved,
    metBoswell: !!saved.metBoswell,
    aristocratFlattered: !!saved.aristocratFlattered,
    dictionary: Array.isArray(saved.dictionary) ? saved.dictionary : [],
    anachronisms: Array.isArray(saved.anachronisms) ? saved.anachronisms : [],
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
  return typeof value === "number" ? value : null
}

export const saveDashTime = (seconds: number): void => write(DASH_KEY, seconds)
