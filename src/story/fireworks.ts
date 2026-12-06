import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Points,
  PointsMaterial,
  SRGBColorSpace,
  Vector3,
  type Camera,
  type Scene,
} from "three"
import { playFirework } from "../audio/sfx"
import { isWalkable } from "../levels/fleetStreet"

const PARTICLES = 160
const BURST_SECONDS = 2.6
const COLOURS = [0xffd24a, 0xff5a3a, 0xffffff, 0x6aff8a, 0x7ab0ff, 0xff7ad8]

let spark: CanvasTexture | null = null
const sparkTexture = () => {
  if (spark) return spark
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 32
  const ctx = canvas.getContext("2d")!
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  gradient.addColorStop(0, "rgba(255,255,255,1)")
  gradient.addColorStop(0.4, "rgba(255,255,255,0.6)")
  gradient.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 32, 32)
  spark = new CanvasTexture(canvas)
  spark.colorSpace = SRGBColorSpace
  return spark
}

interface Burst {
  points: Points<BufferGeometry, PointsMaterial>
  velocities: Float32Array
  born: number
}

/**
 * A display of fireworks in the sky over London, as at Vauxhall or
 * Ranelagh Gardens. Rockets burst in coloured stars one after another,
 * never more than about one a second, and only out of doors.
 */
export class Fireworks {
  private scene: Scene
  private camera: Camera
  private bursts: Burst[] = []
  private until = 0
  private nextAt = 0

  constructor(scene: Scene, camera: Camera) {
    this.scene = scene
    this.camera = camera
  }

  /** Starts a display lasting this many seconds */
  start(seconds: number): void {
    this.until = performance.now() + seconds * 1000
    this.nextAt = performance.now() + 600
  }

  private launch() {
    // Somewhere up in the sky, ahead of the player
    const forward = new Vector3()
    this.camera.getWorldDirection(forward)
    forward.y = 0
    forward.normalize()
    const side = new Vector3(-forward.z, 0, forward.x)
    const distance = 38 + Math.random() * 25
    const centre = this.camera.position
      .clone()
      .addScaledVector(forward, distance)
      .addScaledVector(side, (Math.random() - 0.5) * 50)
    centre.y = 30 + Math.random() * 16

    const positions = new Float32Array(PARTICLES * 3)
    const velocities = new Float32Array(PARTICLES * 3)
    const speed = 15 + Math.random() * 7
    for (let i = 0; i < PARTICLES; i++) {
      // Evenly round a sphere, so the burst is a round star
      const u = Math.random() * 2 - 1
      const theta = Math.random() * Math.PI * 2
      const s = Math.sqrt(1 - u * u)
      velocities[i * 3] = s * Math.cos(theta) * speed
      velocities[i * 3 + 1] = u * speed
      velocities[i * 3 + 2] = s * Math.sin(theta) * speed
      positions[i * 3] = centre.x
      positions[i * 3 + 1] = centre.y
      positions[i * 3 + 2] = centre.z
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute("position", new BufferAttribute(positions, 3))
    const points = new Points(
      geometry,
      new PointsMaterial({
        color: COLOURS[Math.floor(Math.random() * COLOURS.length)],
        map: sparkTexture(),
        // Big, bright and solid, so they show against a grey London sky by day
        size: 2.8,
        transparent: true,
        depthWrite: false,
        fog: false,
      })
    )
    this.scene.add(points)
    this.bursts.push({ points, velocities, born: performance.now() })
    playFirework(distance / 40)
  }

  update(): void {
    const now = performance.now()
    const { x, z } = this.camera.position
    const outdoors = isWalkable(x, z)
    if (now < this.until && now >= this.nextAt) {
      if (outdoors) this.launch()
      this.nextAt = now + 900 + Math.random() * 900
    }

    const dt = 1 / 60
    this.bursts = this.bursts.filter((burst) => {
      const age = (now - burst.born) / 1000
      if (age > BURST_SECONDS) {
        this.scene.remove(burst.points)
        burst.points.geometry.dispose()
        burst.points.material.dispose()
        return false
      }
      const position = burst.points.geometry.attributes.position as BufferAttribute
      const v = burst.velocities
      for (let i = 0; i < PARTICLES; i++) {
        v[i * 3] *= 0.97
        v[i * 3 + 1] = v[i * 3 + 1] * 0.97 - 6 * dt // drag, and a little gravity
        v[i * 3 + 2] *= 0.97
        position.setXYZ(
          i,
          position.getX(i) + v[i * 3] * dt,
          position.getY(i) + v[i * 3 + 1] * dt,
          position.getZ(i) + v[i * 3 + 2] * dt
        )
      }
      position.needsUpdate = true
      // Fade gently away; no sudden flashes
      burst.points.material.opacity = Math.max(0, 1 - (age / BURST_SECONDS) ** 1.5)
      return true
    })
  }
}
