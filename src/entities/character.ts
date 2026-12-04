import { Sprite, Scene, Texture, SpriteMaterial } from "three"

interface Vector3 {
  x: number
  y: number
  z: number
}

interface Scale {
  x: number
  y: number
}

/** Walk back and forth along one axis, turning round at either end */
export interface Patrol {
  axis: "x" | "z"
  min: number
  max: number
  /** Units per frame */
  speed: number
}

export interface CharacterOptions {
  /** Three.js scene to add the character to */
  scene: Scene
  /** The character texture */
  texture: Texture
  /** Name shown in the interaction prompt and dialogue box */
  name?: string
  /** Initial position of the character */
  position?: Vector3
  /** Scale of the character sprite */
  scale?: Scale
  /** Optional patrol route */
  patrol?: Patrol
}

/**
 * A character sprite that patrols, and stands still when the player is near
 * so they can be conversed with.
 */
export class Character {
  sprite: Sprite
  name: string
  stopDistance: number = 4
  patrol?: Patrol
  private direction: 1 | -1 = 1

  constructor({
    scene,
    texture,
    name = "Stranger",
    position = { x: 0, y: 0, z: 0 },
    scale = { x: 4, y: 4 },
    patrol,
  }: CharacterOptions) {
    this.name = name
    this.patrol = patrol

    this.sprite = new Sprite(new SpriteMaterial({ map: texture }))
    this.sprite.position.set(position.x, position.y, position.z)
    this.sprite.scale.set(scale.x, scale.y, 1)

    scene.add(this.sprite)
  }

  distanceTo(point: Vector3): number {
    const p = this.sprite.position
    return Math.hypot(p.x - point.x, p.y - point.y, p.z - point.z)
  }

  /** Called every frame: stand still near the player, otherwise patrol */
  update(playerPosition: Vector3): void {
    if (this.distanceTo(playerPosition) <= this.stopDistance) return
    this.walk()
  }

  private walk(): void {
    if (!this.patrol) return
    const { axis, min, max, speed } = this.patrol
    const position = this.sprite.position

    position[axis] += speed * this.direction
    if (position[axis] >= max) {
      position[axis] = max
      this.direction = -1
    } else if (position[axis] <= min) {
      position[axis] = min
      this.direction = 1
    }
  }

  setPosition(x: number, y: number, z: number): void {
    this.sprite.position.set(x, y, z)
  }
}
