import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three"

/** A seeded random number generator, so every visit looks the same */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

const canvas = (width: number, height: number) => {
  const element = document.createElement("canvas")
  element.width = width
  element.height = height
  return { element, ctx: element.getContext("2d")! }
}

const texture = (element: HTMLCanvasElement, repeat = true): CanvasTexture => {
  const t = new CanvasTexture(element)
  t.colorSpace = SRGBColorSpace
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping
  return t
}

/** Shades a #rrggbb colour lighter (amount > 0) or darker (amount < 0) */
const shade = (hex: string, amount: number): string => {
  const n = parseInt(hex.slice(1), 16)
  const channel = (c: number) => Math.max(0, Math.min(255, Math.round(c + amount * 255)))
  const r = channel((n >> 16) & 255)
  const g = channel((n >> 8) & 255)
  const b = channel(n & 255)
  return `rgb(${r}, ${g}, ${b})`
}

/**
 * Raised wooden panelling: a tall panel above a short one, with a dado rail.
 * One tile is one panel wide.
 */
export const panellingTexture = (base: string): CanvasTexture => {
  const { element, ctx } = canvas(128, 256)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 128, 256)
  const panel = (x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = shade(base, 0.04)
    ctx.fillRect(x, y, w, h)
    ctx.strokeStyle = shade(base, -0.12)
    ctx.lineWidth = 4
    ctx.strokeRect(x, y, w, h)
    ctx.strokeStyle = shade(base, 0.1)
    ctx.lineWidth = 2
    ctx.strokeRect(x + 5, y + 5, w - 10, h - 10)
  }
  panel(14, 14, 100, 150)
  panel(14, 196, 100, 46)
  // Dado rail
  ctx.fillStyle = shade(base, -0.08)
  ctx.fillRect(0, 176, 128, 10)
  return texture(element)
}

/** Shelves full of leather-bound books. One tile is one shelf unit. */
export const bookshelfTexture = (): CanvasTexture => {
  const random = seeded(1755)
  const { element, ctx } = canvas(256, 256)
  ctx.fillStyle = "#3b2414"
  ctx.fillRect(0, 0, 256, 256)
  const leathers = ["#6b2a1a", "#3e4a2a", "#7a5530", "#2c2a40", "#8a6a3a", "#5a1e1e", "#4a3220"]
  const shelfHeight = 64
  for (let shelf = 0; shelf < 4; shelf++) {
    const bottom = (shelf + 1) * shelfHeight - 6
    let x = 4
    while (x < 250) {
      const width = 7 + Math.floor(random() * 9)
      const height = 36 + Math.floor(random() * 18)
      const colour = leathers[Math.floor(random() * leathers.length)]
      ctx.fillStyle = colour
      ctx.fillRect(x, bottom - height, width - 1, height)
      // Gilt bands on the spine
      ctx.fillStyle = "#c9a74a"
      ctx.fillRect(x + 1, bottom - height + 6, width - 3, 2)
      ctx.fillRect(x + 1, bottom - 10, width - 3, 2)
      x += width
      if (random() < 0.05) x += 10 // a gap where a book has been taken down
    }
    ctx.fillStyle = "#2a1a0e"
    ctx.fillRect(0, bottom, 256, 6)
  }
  return texture(element)
}

/** Bare floorboards strewn with sawdust */
export const sawdustTexture = (): CanvasTexture => {
  const random = seeded(1667)
  const { element, ctx } = canvas(256, 256)
  ctx.fillStyle = "#6a4a2c"
  ctx.fillRect(0, 0, 256, 256)
  ctx.strokeStyle = "#4a321c"
  ctx.lineWidth = 3
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(256, y)
    ctx.stroke()
  }
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = random() < 0.5 ? "#c8a56e" : "#a8854e"
    ctx.fillRect(random() * 256, random() * 256, 1 + random() * 2, 1 + random() * 2)
  }
  return texture(element)
}

/** A plain colour with a little texture, for plaster and painted wood */
export const plasterTexture = (base: string, seed = 7): CanvasTexture => {
  const random = seeded(seed)
  const { element, ctx } = canvas(128, 128)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = shade(base, (random() - 0.5) * 0.08)
    ctx.fillRect(random() * 128, random() * 128, 3, 3)
  }
  return texture(element)
}

/** A coal fire in a grate, drawn as flames over glowing coals */
export const fireTexture = (): CanvasTexture => {
  const random = seeded(3)
  const { element, ctx } = canvas(128, 96)
  ctx.fillStyle = "#120a06"
  ctx.fillRect(0, 0, 128, 96)
  for (let i = 0; i < 9; i++) {
    const x = 10 + i * 13 + random() * 6
    const height = 40 + random() * 40
    const gradient = ctx.createLinearGradient(0, 96, 0, 96 - height)
    gradient.addColorStop(0, "#ffd24a")
    gradient.addColorStop(0.5, "#ff7a1a")
    gradient.addColorStop(1, "rgba(180, 30, 0, 0)")
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.moveTo(x - 10, 86)
    ctx.quadraticCurveTo(x - 6, 96 - height * 0.6, x, 96 - height)
    ctx.quadraticCurveTo(x + 6, 96 - height * 0.6, x + 10, 86)
    ctx.fill()
  }
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = random() < 0.5 ? "#ff5a10" : "#3a1a0a"
    ctx.fillRect(random() * 128, 80 + random() * 14, 8, 5)
  }
  return texture(element, false)
}

/** A sash window, twelve panes, with a pale grey London sky behind it */
export const windowTexture = (): CanvasTexture => {
  const { element, ctx } = canvas(128, 192)
  const sky = ctx.createLinearGradient(0, 0, 0, 192)
  sky.addColorStop(0, "#d9dcd6")
  sky.addColorStop(1, "#a9aca4")
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 128, 192)
  ctx.fillStyle = "#efe9da"
  ctx.lineWidth = 0
  for (let x = 0; x <= 128; x += 42) ctx.fillRect(Math.min(x, 122), 0, 6, 192)
  for (let y = 0; y <= 192; y += 47) ctx.fillRect(0, Math.min(y, 186), 128, 6)
  ctx.fillRect(0, 92, 128, 10) // the meeting rail
  return texture(element, false)
}

/** Bottles and pewter on the shelves behind the bar */
export const barShelvesTexture = (): CanvasTexture => {
  const random = seeded(42)
  const { element, ctx } = canvas(256, 128)
  ctx.fillStyle = "#2a1a0e"
  ctx.fillRect(0, 0, 256, 128)
  for (const shelf of [58, 122]) {
    let x = 6
    while (x < 245) {
      const pewter = random() < 0.35
      ctx.fillStyle = pewter ? "#8a8c88" : ["#1e3a22", "#3a2410", "#4a1a1a"][Math.floor(random() * 3)]
      if (pewter) {
        ctx.fillRect(x, shelf - 20, 14, 20)
        ctx.fillRect(x + 14, shelf - 16, 4, 10)
        x += 24
      } else {
        ctx.fillRect(x, shelf - 30, 10, 30)
        ctx.fillRect(x + 3, shelf - 44, 4, 14)
        x += 16
      }
    }
    ctx.fillStyle = "#4a321c"
    ctx.fillRect(0, shelf, 256, 6)
  }
  return texture(element, false)
}

/** A dark oil painting of a landscape, in a gilt frame */
export const paintingTexture = (): CanvasTexture => {
  const { element, ctx } = canvas(192, 128)
  ctx.fillStyle = "#b8923a"
  ctx.fillRect(0, 0, 192, 128)
  ctx.fillStyle = "#7a5a1e"
  ctx.fillRect(8, 8, 176, 112)
  const sky = ctx.createLinearGradient(0, 14, 0, 80)
  sky.addColorStop(0, "#6a6a52")
  sky.addColorStop(1, "#a89a6a")
  ctx.fillStyle = sky
  ctx.fillRect(14, 14, 164, 100)
  ctx.fillStyle = "#3a3a22"
  ctx.beginPath()
  ctx.moveTo(14, 84)
  ctx.quadraticCurveTo(70, 60, 120, 78)
  ctx.quadraticCurveTo(150, 86, 178, 70)
  ctx.lineTo(178, 114)
  ctx.lineTo(14, 114)
  ctx.fill()
  ctx.fillStyle = "#22261a"
  ctx.beginPath()
  ctx.arc(52, 68, 18, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(50, 68, 4, 24)
  return texture(element, false)
}

/** A worn Turkey rug for the hearth */
export const rugTexture = (): CanvasTexture => {
  const { element, ctx } = canvas(128, 96)
  ctx.fillStyle = "#6a1e1a"
  ctx.fillRect(0, 0, 128, 96)
  ctx.strokeStyle = "#c9a74a"
  ctx.lineWidth = 4
  ctx.strokeRect(8, 8, 112, 80)
  ctx.strokeStyle = "#1e2a40"
  ctx.lineWidth = 6
  ctx.strokeRect(18, 18, 92, 60)
  ctx.fillStyle = "#c9a74a"
  ctx.beginPath()
  ctx.moveTo(64, 30)
  ctx.lineTo(84, 48)
  ctx.lineTo(64, 66)
  ctx.lineTo(44, 48)
  ctx.fill()
  return texture(element, false)
}

/** Black and white marble squares. One tile is two squares by two. */
export const chequerTexture = (): CanvasTexture => {
  const { element, ctx } = canvas(128, 128)
  for (const [x, y, colour] of [
    [0, 0, "#ece6d8"],
    [64, 0, "#2a2826"],
    [0, 64, "#2a2826"],
    [64, 64, "#ece6d8"],
  ] as const) {
    ctx.fillStyle = colour
    ctx.fillRect(x, y, 64, 64)
  }
  ctx.strokeStyle = "rgba(0, 0, 0, 0.25)"
  ctx.lineWidth = 2
  ctx.strokeRect(0, 0, 128, 128)
  ctx.beginPath()
  ctx.moveTo(64, 0)
  ctx.lineTo(64, 128)
  ctx.moveTo(0, 64)
  ctx.lineTo(128, 64)
  ctx.stroke()
  return texture(element)
}

/** A tall round-headed window of clear glass, as in Sir Christopher Wren's churches */
export const archedWindowTexture = (): CanvasTexture => {
  const { element, ctx } = canvas(128, 256)
  ctx.fillStyle = "#ece6d8"
  ctx.fillRect(0, 0, 128, 256)
  const glass = ctx.createLinearGradient(0, 0, 0, 256)
  glass.addColorStop(0, "#e8ece8")
  glass.addColorStop(1, "#b8beb6")
  ctx.fillStyle = glass
  ctx.beginPath()
  ctx.moveTo(12, 250)
  ctx.lineTo(12, 64)
  ctx.arc(64, 64, 52, Math.PI, 0)
  ctx.lineTo(116, 250)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = "#7a7870"
  ctx.lineWidth = 2
  for (let y = 40; y < 250; y += 22) {
    ctx.beginPath()
    ctx.moveTo(12, y)
    ctx.lineTo(116, y)
    ctx.stroke()
  }
  for (let x = 12 + 26; x < 116; x += 26) {
    ctx.beginPath()
    ctx.moveTo(x, 20)
    ctx.lineTo(x, 250)
    ctx.stroke()
  }
  ctx.strokeStyle = "#8a8478"
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(12, 250)
  ctx.lineTo(12, 64)
  ctx.arc(64, 64, 52, Math.PI, 0)
  ctx.lineTo(116, 250)
  ctx.stroke()
  return texture(element, false)
}

/**
 * The altarpiece of a City church: carved oak, with the Commandments in
 * gilt between the Lord's Prayer and the Creed.
 */
export const reredosTexture = (): CanvasTexture => {
  const { element, ctx } = canvas(512, 384)
  ctx.fillStyle = "#3a2414"
  ctx.fillRect(0, 0, 512, 384)
  const panel = (x: number, width: number, title: string, lines: number) => {
    const top = 90
    ctx.fillStyle = "#1a1410"
    ctx.beginPath()
    ctx.moveTo(x, 370)
    ctx.lineTo(x, top + width / 2)
    ctx.arc(x + width / 2, top + width / 2, width / 2, Math.PI, 0)
    ctx.lineTo(x + width, 370)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = "#c9a74a"
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.fillStyle = "#d9b85a"
    ctx.font = "bold 15px Georgia, 'Times New Roman', serif"
    ctx.textAlign = "center"
    ctx.fillText(title, x + width / 2, top + width / 2 + 8)
    for (let i = 0; i < lines; i++) {
      const y = top + width / 2 + 30 + i * 16
      if (y > 360) break
      ctx.fillRect(x + 14, y, width - 28 - ((i * 37) % 30), 3)
    }
  }
  panel(24, 120, "THE LORD'S PRAYER", 12)
  panel(176, 160, "THE COMMANDMENTS", 14)
  panel(368, 120, "THE CREED", 12)
  // Pediment
  ctx.fillStyle = "#c9a74a"
  ctx.fillRect(10, 40, 492, 10)
  ctx.beginPath()
  ctx.moveTo(160, 40)
  ctx.lineTo(256, 4)
  ctx.lineTo(352, 40)
  ctx.fill()
  return texture(element, false)
}

/** A compositor's case of type: a grid of little compartments of letters */
export const typeCaseTexture = (): CanvasTexture => {
  const random = seeded(1450)
  const { element, ctx } = canvas(256, 128)
  ctx.fillStyle = "#6a4a2c"
  ctx.fillRect(0, 0, 256, 128)
  for (let y = 4; y < 124; y += 15) {
    for (let x = 4; x < 252; x += 16) {
      ctx.fillStyle = "#2a2420"
      ctx.fillRect(x, y, 13, 12)
      ctx.fillStyle = "#8a8a86"
      for (let i = 0; i < 6; i++) ctx.fillRect(x + 1 + random() * 10, y + 1 + random() * 9, 2, 2)
    }
  }
  return texture(element, false)
}

/** The King's arms: a crown over the royal cypher, G R, in gold on crimson */
export const royalArmsTexture = (): CanvasTexture => {
  const { element, ctx } = canvas(256, 256)
  ctx.fillStyle = "#3a2414"
  ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = "#7a1a1a"
  ctx.beginPath()
  ctx.moveTo(48, 70)
  ctx.lineTo(208, 70)
  ctx.lineTo(208, 160)
  ctx.quadraticCurveTo(208, 230, 128, 246)
  ctx.quadraticCurveTo(48, 230, 48, 160)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = "#d9b85a"
  ctx.lineWidth = 6
  ctx.stroke()
  // The crown
  ctx.fillStyle = "#d9b85a"
  ctx.beginPath()
  ctx.moveTo(78, 58)
  ctx.lineTo(84, 18)
  ctx.lineTo(106, 40)
  ctx.lineTo(128, 8)
  ctx.lineTo(150, 40)
  ctx.lineTo(172, 18)
  ctx.lineTo(178, 58)
  ctx.closePath()
  ctx.fill()
  ctx.font = "bold 64px Georgia, 'Times New Roman', serif"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText("G R", 128, 156)
  return texture(element, false)
}

/** The Sword of Justice, hung on the wall above the bench */
export const swordTexture = (): CanvasTexture => {
  const { element, ctx } = canvas(64, 256)
  ctx.clearRect(0, 0, 64, 256)
  ctx.fillStyle = "#cfd2d4"
  ctx.beginPath()
  ctx.moveTo(26, 70)
  ctx.lineTo(38, 70)
  ctx.lineTo(36, 240)
  ctx.lineTo(32, 254)
  ctx.lineTo(28, 240)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = "#d9b85a"
  ctx.fillRect(6, 58, 52, 10) // the cross-guard
  ctx.fillRect(28, 14, 8, 44) // the grip
  ctx.beginPath()
  ctx.arc(32, 12, 9, 0, Math.PI * 2) // the pommel
  ctx.fill()
  return texture(element, false)
}
