import { Fog, Scene, TextureLoader } from "three"

export const setupScene = (): Scene => {
  const scene: Scene = new Scene()

  const loader = new TextureLoader()
  loader.load("/assets/sprites/sky.png", function (texture) {
    scene.background = texture
  })

  // London particulate, and a convenient way of hiding the end of the world
  scene.fog = new Fog(0x9a948a, 40, 140)

  return scene
}
