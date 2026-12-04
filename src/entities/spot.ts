interface Position {
  x: number
  y: number
  z: number
}

/** An invisible point in the world that can be interacted with, e.g. a shop door */
export class Spot {
  name: string
  position: Position

  constructor(name: string, position: Position) {
    this.name = name
    this.position = position
  }

  distanceTo(point: Position): number {
    const p = this.position
    return Math.hypot(p.x - point.x, p.y - point.y, p.z - point.z)
  }
}
