import { beginConversation, endConversation, sayAll, wait, wasSkipped } from "./dialogueBox"
import { element } from "./win"
import { playArrival } from "../audio/sfx"
import type { StoryScene } from "../constants/story"

/**
 * Plays a sequence of still pictures, each with a caption and a few lines
 * in the dialogue box, like the cutscenes of a CD-ROM. Skip ends it.
 * @param skippable - Offer the Skip button
 */
export const playStory = async (scenes: StoryScene[], { skippable = true } = {}): Promise<void> => {
  const container = document.getElementById("game-container") ?? document.body
  const screen = element("div", "story-screen")
  const picture = element("img", "story-image")
  picture.alt = ""
  const caption = element("div", "story-caption")
  screen.append(picture, caption)
  container.appendChild(screen)
  document.body.classList.add("in-story")

  beginConversation()
  try {
    for (const scene of scenes) {
      picture.classList.remove("story-image-in")
      await wait(250)
      picture.src = scene.image
      // Restart the slow zoom for each picture
      void picture.offsetWidth
      picture.classList.add("story-image-in")
      caption.textContent = scene.caption
      if (scene.effect === "timeMachine") {
        const flash = element("div", "arrival-flash")
        screen.appendChild(flash)
        playArrival()
        window.setTimeout(() => flash.remove(), 2600)
        await wait(1200)
      }
      await sayAll(scene.lines, { skippable })
      if (wasSkipped()) break
    }
  } finally {
    endConversation()
    screen.classList.add("story-out")
    await wait(500)
    screen.remove()
    document.body.classList.remove("in-story")
  }
}
