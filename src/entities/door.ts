import { BoxGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, type Scene } from "three"
import { createSignTexture } from "../art/placeholders"
import { angleFor } from "./landmarks"
import type { Edge } from "../levels/fleetStreet"

/**
 * A street door with a stone case and a step, on the outside of a house.
 * @param at - The point on the wall where the door is
 * @param facing - The direction the door faces, out into the street
 */
export const buildDoor = (
  scene: Scene,
  at: { x: number; z: number },
  facing: Edge,
  { colour = 0x23301f, number, sign }: { colour?: number; number?: string; sign?: string } = {}
): void => {
  // Built facing +x from a wall at x = 0, then turned to face the street
  const door = new Group()
  door.position.set(at.x, 0, at.z)
  door.rotation.y = angleFor(facing)
  const box = (
    material: MeshBasicMaterial,
    [x, y, z]: [number, number, number],
    [w, h, d]: [number, number, number]
  ) => {
    const mesh = new Mesh(new BoxGeometry(w, h, d), material)
    mesh.position.set(x, y, z)
    door.add(mesh)
  }

  const paint = new MeshBasicMaterial({ color: colour })
  const stone = new MeshBasicMaterial({ color: 0xd8cfbb })
  const brass = new MeshBasicMaterial({ color: 0xc9a74a })
  box(stone, [0.5, 0.6, 0], [1, 0.2, 2.6])
  box(stone, [0.12, 2.5, 0], [0.24, 4, 2.4])
  box(paint, [0.2, 2.35, 0], [0.2, 3.4, 1.7])
  box(brass, [0.32, 2.3, 0.5], [0.08, 0.15, 0.15])

  if (number) {
    const plate = new Mesh(
      new PlaneGeometry(0.9, 0.45),
      new MeshBasicMaterial({
        map: createSignTexture(number, { background: "#23301f", width: 256, height: 128 }),
      })
    )
    plate.rotation.y = Math.PI / 2
    plate.position.set(0.26, 4.25, 0)
    door.add(plate)
  }
  if (sign) {
    const board = new Mesh(
      new PlaneGeometry(3, 0.6),
      new MeshBasicMaterial({
        map: createSignTexture(sign, { background: "#2a2622", text: "#e8dcc0", width: 768, height: 154 }),
      })
    )
    board.rotation.y = Math.PI / 2
    board.position.set(0.26, 5, 0)
    door.add(board)
  }
  scene.add(door)
}
