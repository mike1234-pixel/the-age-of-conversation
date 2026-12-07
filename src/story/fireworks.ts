import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  BackSide,
  Color,
  Fog,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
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
/** How long night takes to fall, and to lift again */
const FADE_SECONDS = 6

/** The night sky, and the fog in the streets at night */
const NIGHT = new Color(0x04050c)
const NIGHT_FOG = new Color(0x0a0c16)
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
  /** The daytime sky and fog, put back when the display is over */
  /** The daytime fog, put back when the display is over */
  private day: { fog: Color; near: number; far: number } | null = null
  /** 0 is day, 1 is full night */
  private dusk = 0
  private lastFrame = performance.now()
  /**
   * A dark dome round the player, in front of the painted sky and behind
   * everything else. Fading it in darkens the sky smoothly.
   */
  private nightDome: Mesh<SphereGeometry, MeshBasicMaterial>

  constructor(scene: Scene, camera: Camera) {
    this.scene = scene
    this.camera = camera
    this.nightDome = new Mesh(
      new SphereGeometry(900, 32, 16),
      new MeshBasicMaterial({
        color: NIGHT,
        side: BackSide,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
      })
    )
    this.nightDome.renderOrder = -10
    this.nightDome.visible = false
    scene.add(this.nightDome)
  }

  /** Starts a display lasting this many seconds. Night falls for it, so the fireworks show. */
  start(seconds: number): void {
    this.until = performance.now() + seconds * 1000
    // The first rocket goes up once night has mostly fallen
    this.nextAt = performance.now() + FADE_SECONDS * 700
    if (!this.day) {
      const fog = this.scene.fog as Fog | null
      this.day = {
        fog: fog ? fog.color.clone() : new Color(0x9a948a),
        near: fog?.near ?? 40,
        far: fog?.far ?? 140,
      }
    }
  }

  /**
   * Fades gradually towards night (1) or back to day (0), over a few seconds
   * whatever the frame rate: the sky darkens and the fog draws in together.
   */
  private fadeSky(target: number, seconds: number) {
    if (!this.day || this.dusk === target) return
    const step = Math.min(0.1, seconds) / FADE_SECONDS
    this.dusk += Math.sign(target - this.dusk) * Math.min(Math.abs(target - this.dusk), step)
    // Ease in and out, so it starts and finishes gently
    const t = this.dusk * this.dusk * (3 - 2 * this.dusk)

    this.nightDome.visible = t > 0
    this.nightDome.position.copy(this.camera.position)
    this.nightDome.material.opacity = t

    const fog = this.scene.fog as Fog | null
    if (fog) {
      // The night closes in: the fog comes nearer, so the street goes dark
      fog.color.copy(this.day.fog).lerp(NIGHT_FOG, t)
      fog.near = this.day.near + (6 - this.day.near) * t
      fog.far = this.day.far + (70 - this.day.far) * t
    }
    if (this.dusk <= 0) {
      // Fully day again
      this.nightDome.visible = false
      if (fog) {
        fog.color.copy(this.day.fog)
        fog.near = this.day.near
        fog.far = this.day.far
      }
      this.day = null
    }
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
    const seconds = (now - this.lastFrame) / 1000
    this.lastFrame = now
    this.fadeSky(now < this.until ? 1 : 0, seconds)
    if (this.dusk > 0) this.nightDome.position.copy(this.camera.position)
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
