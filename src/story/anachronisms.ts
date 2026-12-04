import { Sprite, SpriteMaterial, type Scene } from "three"
import { anachronisms, type Anachronism } from "../constants/extras"
import { loadOptionalTexture } from "../art/placeholders"
import { playCorrect } from "../audio/sfx"

interface Position {
  x: number
  y: number
  z: number
}

/**
 * Modern objects that fell out of the time machine. Each one appears only
 * once its sprite exists (see ART.md).
 */
export class AnachronismHunt {
  private items: { def: Anachronism; sprite: Sprite }[] = []
  private found = new Set<string>()
  private counter: HTMLSpanElement
  private onFound: (def: Anachronism) => void

  constructor(scene: Scene, onFound: (def: Anachronism) => void) {
    this.onFound = onFound
    this.counter = document.createElement("span")
    this.counter.className = "hud-anachronisms"
    this.counter.hidden = true
    document.querySelector(".status-plum-pudding")?.appendChild(this.counter)

    for (const def of anachronisms) {
      loadOptionalTexture(def.sprite).then((texture) => {
        if (!texture) return
        const sprite = new Sprite(new SpriteMaterial({ map: texture }))
        sprite.position.set(def.position.x, def.position.y, def.position.z)
        sprite.scale.set(0.9, 0.9, 1)
        sprite.visible = !this.found.has(def.id)
        scene.add(sprite)
        this.items.push({ def, sprite })
        this.render()
      })
    }
  }

  foundIds = (): string[] => [...this.found]

  restore(ids: string[]): void {
    for (const id of ids) this.found.add(id)
    for (const { def, sprite } of this.items) sprite.visible = !this.found.has(def.id)
    this.render()
  }

  private render() {
    this.counter.hidden = this.items.length === 0
    this.counter.textContent = `🔍 Anachronisms: ${this.found.size} of ${anachronisms.length}`
  }

  update(player: Position): void {
    for (const { def, sprite } of this.items) {
      if (this.found.has(def.id)) continue
      const dx = sprite.position.x - player.x
      const dz = sprite.position.z - player.z
      if (Math.hypot(dx, dz) > 2 || Math.abs(sprite.position.y - player.y) > 2.5) continue
      this.found.add(def.id)
      sprite.visible = false
      playCorrect()
      this.render()
      this.onFound(def)
    }
  }
}
