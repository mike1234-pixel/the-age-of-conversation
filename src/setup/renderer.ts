import { PerspectiveCamera, WebGLRenderer } from "three"
import { PIXEL_SCALE } from "../constants/renderer"
import { settings } from "../state/persistence"

export interface GameRenderer {
  renderer: WebGLRenderer
  /** Re-applies the window size and graphics quality */
  resize: () => void
}

export const setupRenderer = (camera: PerspectiveCamera): GameRenderer => {
  const renderer: WebGLRenderer = new WebGLRenderer({
    antialias: false,
  })

  // Fill the window, rendering at a fraction of its resolution
  const resize = () => {
    const width = window.innerWidth
    const height = window.innerHeight
    const scale = PIXEL_SCALE[settings.quality]
    renderer.setSize(Math.ceil(width / scale), Math.ceil(height / scale), false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener("resize", resize)

  renderer.domElement.className = "game-canvas"

  const container = document.createElement("div")
  container.id = "game-container"
  container.appendChild(renderer.domElement)
  document.body.appendChild(container)

  return { renderer, resize }
}
