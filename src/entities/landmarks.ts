import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SphereGeometry,
  type BufferGeometry,
  type Scene,
} from "three"
import { createSignTexture } from "../art/placeholders"
import type { ShopSign } from "../levels/fleetStreet"

type Vec3 = [number, number, number]

const add = (
  scene: Scene,
  geometry: BufferGeometry,
  material: MeshBasicMaterial | MeshBasicMaterial[],
  [x, y, z]: Vec3
): Mesh => {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(x, y, z)
  scene.add(mesh)
  return mesh
}

/**
 * Flat-shaded stone: no lighting in this game, so each face of a box gets a
 * slightly different tint to fake some depth.
 * Box face order: +x, -x, +y, -y, +z, -z
 */
const stone = (base: number, fog = true): MeshBasicMaterial[] =>
  [0.82, 0.82, 1.0, 0.6, 0.92, 0.92].map((shade) => {
    const material = new MeshBasicMaterial({ color: base, fog })
    material.color.multiplyScalar(shade)
    return material
  })

/**
 * Temple Bar: Wren's stone gateway at the western end of Fleet Street, where
 * the City of London begins.
 */
export const buildTempleBar = (scene: Scene, z: number): void => {
  const portland = stone(0xe0d8c6)
  const sign = new MeshBasicMaterial({
    map: createSignTexture("TEMPLE BAR", { background: "#2a2622", text: "#e8dcc0" }),
  })

  // Piers either side of the carriageway and the two footways
  for (const [x, width] of [
    [-8.5, 3],
    [-4, 2],
    [4, 2],
    [8.5, 3],
  ]) {
    add(scene, new BoxGeometry(width, 9, 3), portland, [x, 4.5, z])
  }

  // Entablature, upper storey and cornice
  const lintel = stone(0xe0d8c6)
  lintel[5] = sign // the face you see when walking back towards it
  add(scene, new BoxGeometry(20, 2.5, 3), lintel, [0, 10.25, z])
  add(scene, new BoxGeometry(10, 5, 2.4), portland, [0, 14, z])
  add(scene, new BoxGeometry(11, 0.6, 3), portland, [0, 16.8, z])
}

/**
 * St Paul's Cathedral, visible above the rooftops beyond Johnson's Court.
 * It ignores the fog so it can always be seen.
 */
export const buildStPauls = (scene: Scene, z: number): void => {
  const stoneColour = stone(0xd6cfbf, false)
  const lead = new MeshBasicMaterial({ color: 0x7f878c, fog: false })
  const gold = new MeshBasicMaterial({ color: 0xd4af37, fog: false })

  add(scene, new BoxGeometry(70, 26, 50), stoneColour, [0, 13, z])
  add(scene, new CylinderGeometry(20, 20, 16, 16), stoneColour, [0, 34, z])
  add(scene, new CylinderGeometry(17, 18, 4, 16), stoneColour, [0, 44, z])
  add(scene, new SphereGeometry(17, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lead, [0, 46, z])
  add(scene, new CylinderGeometry(2.5, 3, 9, 8), stoneColour, [0, 66, z])
  add(scene, new SphereGeometry(1.6, 8, 6), gold, [0, 72, z])
  add(scene, new BoxGeometry(0.6, 4, 0.6), gold, [0, 75, z])
  add(scene, new BoxGeometry(2.4, 0.6, 0.6), gold, [0, 75.6, z])
}

/** Projecting trade signs hanging from iron brackets on the house fronts */
export const buildShopSigns = (scene: Scene, signs: ShopSign[]): void => {
  const iron = new MeshBasicMaterial({ color: 0x1c1a18 })
  const houseFront = 8

  for (const { label, side, z, background, text } of signs) {
    const direction = side === "left" ? -1 : 1
    const signX = direction * (houseFront - 1.9)

    const board = new MeshBasicMaterial({
      map: createSignTexture(label, {
        background,
        text: text ?? "#f0d98a",
        width: 512,
        height: 256,
      }),
      side: DoubleSide,
    })
    add(scene, new PlaneGeometry(3, 1.5), board, [signX, 6, z])

    // Bracket from the wall, and two chains
    add(scene, new BoxGeometry(3.6, 0.12, 0.12), iron, [direction * (houseFront - 1.8), 7.1, z])
    add(scene, new BoxGeometry(0.05, 0.35, 0.05), iron, [signX - 1.2, 6.9, z])
    add(scene, new BoxGeometry(0.05, 0.35, 0.05), iron, [signX + 1.2, 6.9, z])
  }
}
