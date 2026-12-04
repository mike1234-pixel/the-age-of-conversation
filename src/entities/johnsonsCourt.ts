import {
  BoxGeometry,
  Mesh,
  MeshBasicMaterial,
  RepeatWrapping,
  TextureLoader,
  type Scene,
} from "three"
import { createSignTexture } from "../art/placeholders"

/** Z position of the archway into Johnson's Court */
export const COURT_ARCH_Z = -163

const box = (
  scene: Scene,
  material: MeshBasicMaterial | MeshBasicMaterial[],
  [x, y, z]: [number, number, number],
  [w, h, d]: [number, number, number]
) => {
  const mesh = new Mesh(new BoxGeometry(w, h, d), material)
  mesh.position.set(x, y, z)
  scene.add(mesh)
  return mesh
}

/**
 * Builds the archway and enclosed court at the far end of Fleet Street.
 * The walls are entirely decorative. You can walk through them. It's fine.
 */
export const buildJohnsonsCourt = (scene: Scene): void => {
  const loader = new TextureLoader()
  const wallTexture = loader.load("/assets/textures/house.png")
  wallTexture.wrapS = RepeatWrapping
  wallTexture.repeat.set(2, 1)
  const woodTexture = loader.load("/assets/textures/wood.jpg")

  const wall = new MeshBasicMaterial({ map: wallTexture })
  const wood = new MeshBasicMaterial({ map: woodTexture })
  const sign = new MeshBasicMaterial({ map: createSignTexture("JOHNSON'S COURT") })

  // Pillars and lintel. Box face order: +x, -x, +y, -y, +z (facing the player), -z
  box(scene, wall, [-7, 4.5, COURT_ARCH_Z], [2, 9, 2])
  box(scene, wall, [7, 4.5, COURT_ARCH_Z], [2, 9, 2])
  box(scene, [wood, wood, wood, wood, sign, wood], [0, 9.75, COURT_ARCH_Z], [16, 1.5, 2])

  // The court itself
  box(scene, wall, [-9, 5.5, -171], [2, 11, 14])
  box(scene, wall, [9, 5.5, -171], [2, 11, 14])
  box(scene, wall, [0, 5.5, -179], [20, 11, 2])
}
