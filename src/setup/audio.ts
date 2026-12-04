import { settings } from "../state/persistence"

// Handel - Entrance to the Queen of Sheba for Two Oboes, Strings, and Continuo allegro by Advent Chamber Orchestra is licensed under a Attribution-Share Alike 3.0 United States License.
// https://creativecommons.org/licenses/by-sa/3.0/us/
// Music promoted on https://www.chosic.com/free-music/all/

let music: HTMLAudioElement | null = null

/** Starts the background music. Must be called from a user gesture. */
export const startMusic = (): void => {
  if (!music) {
    music = new Audio("/assets/music/handel-arrival-of-the-queen-of-sheba.mp3")
    music.loop = true
  }
  applyMusicVolume()
  music.play().catch((err) => {
    console.warn("Unable to play music automatically:", err)
  })
}

export const applyMusicVolume = (): void => {
  if (music) music.volume = settings.musicVolume / 100
}
