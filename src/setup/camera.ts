import { PerspectiveCamera } from "three"

export const setupCamera = (): PerspectiveCamera => {
  const camera: PerspectiveCamera = new PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  )
  camera.position.set(0, 2, 5)

  return camera
}
