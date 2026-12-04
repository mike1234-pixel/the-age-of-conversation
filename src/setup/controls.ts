import type { PerspectiveCamera, WebGLRenderer } from "three"
import { PointerLockControls } from "three/examples/jsm/Addons.js"
import { state } from "../state"

export const setupControls = (
  camera: PerspectiveCamera,
  renderer: WebGLRenderer
): void => {
  const controls = new PointerLockControls(camera, renderer.domElement)

  // Click the game window to enable mouse movement (but not mid-conversation)
  renderer.domElement.addEventListener("click", () => {
    if (!state.inConversation && !state.gameComplete) controls.lock()
  })
}
