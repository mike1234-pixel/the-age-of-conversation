import {
  Scene,
  Mesh,
  BoxGeometry,
  MeshBasicMaterial,
  TextureLoader,
  Texture,
} from "three"

const loader = new TextureLoader()
const defaultHouseTexture = loader.load("assets/textures/house.png")
const defaultRoofTexture = loader.load("assets/textures/wood.jpg")

/**
 * Options for creating a single house
 */
export interface HouseOptions {
  /** Scene to add the house to */
  scene: Scene
  /** X position of the house */
  x: number
  /** Y position of the house */
  y: number
  /** Z position of the house */
  z: number
  /** Width of the house (default 6) */
  width?: number
  /** Height of the house (default 11) */
  height?: number
  /** Depth of the house (default 6) */
  depth?: number
  /** Optional texture for the house */
  texture?: Texture
  /** Colour multiplied over the wall texture (default white) */
  tint?: number
}

/**
 * Represents a single house in the scene.
 */
export class House {
  public mesh: Mesh
  private width: number
  private height: number
  private depth: number
  private scene: Scene
  private x: number
  private y: number
  private z: number
  private texture?: Texture
  private tint: number

  /**
   * Creates a new House.
   * @param options - Configuration object for the house
   */
  constructor(options: HouseOptions) {
    this.scene = options.scene
    this.x = options.x
    this.y = options.y
    this.z = options.z
    this.width = options.width ?? 6
    this.height = options.height ?? 11
    this.depth = options.depth ?? 6
    this.texture = options.texture
    this.tint = options.tint ?? 0xffffff

    this.mesh = this.createMesh()
    this.scene.add(this.mesh)
  }

  /** Internal method to create the Three.js mesh */
  private createMesh(): Mesh {
    const textureMaterial = new MeshBasicMaterial({
      map: this.texture ?? defaultHouseTexture,
      color: this.tint,
    })

    const topMaterial = new MeshBasicMaterial({
      map: defaultRoofTexture,
    })

    // Order: right, left, top, bottom, front, back
    const materials = [
      textureMaterial, // right
      textureMaterial, // left
      topMaterial, // top
      textureMaterial, // bottom
      textureMaterial, // front
      textureMaterial, // back
    ]

    const houseMesh = new Mesh(
      new BoxGeometry(this.width, this.height, this.depth),
      materials
    )

    houseMesh.position.set(this.x, this.y + this.height / 2, this.z)
    return houseMesh
  }
}
