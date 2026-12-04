import { PerspectiveCamera, WebGLRenderer } from "three"
import { PIXEL_SCALE } from "../constants/renderer"
import { state } from "../state"
import { setupAudio } from "./audio"
import { setupControls } from "./controls"

export const setupRenderer = (
  startGameCallback: () => void,
  camera: PerspectiveCamera
): WebGLRenderer => {
  const renderer: WebGLRenderer = new WebGLRenderer({
    antialias: false,
  })

  // Fill the window, rendering at a fraction of its resolution
  const resize = () => {
    const width = window.innerWidth
    const height = window.innerHeight
    renderer.setSize(
      Math.ceil(width / PIXEL_SCALE),
      Math.ceil(height / PIXEL_SCALE),
      false
    )
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener("resize", resize)

  renderer.domElement.className = "game-canvas"

  const container = document.createElement("div")
  container.id = "game-container"
  container.appendChild(renderer.domElement)

  const playButton = document.createElement("button")
  playButton.innerText = "▶ Play"
  playButton.style.position = "absolute"
  playButton.style.top = "50%"
  playButton.style.left = "50%"
  playButton.style.transform = "translate(-50%, -50%)"
  playButton.style.padding = "12px 24px"
  playButton.style.fontSize = "20px"
  playButton.style.borderRadius = "12px"
  playButton.style.cursor = "pointer"
  playButton.style.border = "none"
  playButton.style.background = "#222"
  playButton.style.color = "#fff"
  playButton.style.boxShadow = "0 4px 8px rgba(0,0,0,0.3)"

  container.appendChild(playButton)
  document.body.appendChild(container)

  playButton.addEventListener("click", () => {
    if (!state.gameLoopRunning) {
      state.gameLoopRunning = true
      playButton.remove()
      startGameCallback()

      setupAudio()
      setupControls(camera, renderer)
    }
  })

  return renderer
}
