import { CanvasTexture, ImageLoader, LoadingManager, TextureLoader, type Texture } from "three"

/**
 * Character art that starts life as a crude canvas stand-in and is replaced by
 * the real sprite as soon as one exists at `path`. Only used for characters the
 * story cannot do without (Dr Johnson and Boswell). See ART.md.
 */
export interface Art {
  texture: Texture
  /** URL suitable for an <img>, used for dialogue box portraits */
  portrait: () => string
}

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

export const loadArt = (
  path: string,
  draw: Draw,
  width = 256,
  height = 384
): Art => {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")!
  draw(ctx, width, height)

  const texture = new CanvasTexture(canvas)
  let portraitUrl = canvas.toDataURL()

  new ImageLoader().load(
    path,
    (image) => {
      // The real art is a different size, and WebGL texture storage can't be
      // resized in place, so free the old one before uploading the new image
      texture.dispose()
      texture.image = image
      texture.needsUpdate = true
      portraitUrl = path
    },
    undefined,
    () => {
      // No real art yet, so the placeholder stays
    }
  )

  return { texture, portrait: () => portraitUrl }
}

interface GentlemanOptions {
  coat: string
  waistcoat: string
  stockings: string
  wig: string
  wigStyle: "bushy" | "tied"
  /** Width multiplier for the coat */
  bulk: number
  notebook?: boolean
}

export const drawGentleman =
  (o: GentlemanOptions): Draw =>
  (ctx, w, h) => {
    const cx = w / 2

    // Legs & shoes
    ctx.fillStyle = o.stockings
    ctx.fillRect(cx - 0.11 * w, 0.72 * h, 0.08 * w, 0.2 * h)
    ctx.fillRect(cx + 0.03 * w, 0.72 * h, 0.08 * w, 0.2 * h)
    ctx.fillStyle = "#151210"
    ctx.beginPath()
    ctx.ellipse(cx - 0.08 * w, 0.93 * h, 0.07 * w, 0.02 * h, 0, 0, Math.PI * 2)
    ctx.ellipse(cx + 0.08 * w, 0.93 * h, 0.07 * w, 0.02 * h, 0, 0, Math.PI * 2)
    ctx.fill()

    // Coat
    ctx.fillStyle = o.coat
    ctx.beginPath()
    ctx.moveTo(cx - 0.17 * w * o.bulk, 0.3 * h)
    ctx.lineTo(cx + 0.17 * w * o.bulk, 0.3 * h)
    ctx.lineTo(cx + 0.25 * w * o.bulk, 0.76 * h)
    ctx.lineTo(cx - 0.25 * w * o.bulk, 0.76 * h)
    ctx.closePath()
    ctx.fill()

    // Waistcoat & buttons
    ctx.fillStyle = o.waistcoat
    ctx.beginPath()
    ctx.moveTo(cx - 0.07 * w, 0.31 * h)
    ctx.lineTo(cx + 0.07 * w, 0.31 * h)
    ctx.lineTo(cx + 0.09 * w * o.bulk, 0.66 * h)
    ctx.lineTo(cx - 0.09 * w * o.bulk, 0.66 * h)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = "#c9a74a"
    for (let i = 0; i < 6; i++) {
      ctx.beginPath()
      ctx.arc(cx, 0.35 * h + i * 0.05 * h, 0.008 * w, 0, Math.PI * 2)
      ctx.fill()
    }

    // Cravat
    ctx.fillStyle = "#f4efe2"
    ctx.beginPath()
    ctx.moveTo(cx - 0.05 * w, 0.28 * h)
    ctx.lineTo(cx + 0.05 * w, 0.28 * h)
    ctx.lineTo(cx, 0.36 * h)
    ctx.closePath()
    ctx.fill()

    // Face
    const headY = 0.2 * h
    const headR = 0.085 * w
    if (o.wigStyle === "tied") {
      ctx.fillStyle = o.wig
      ctx.beginPath()
      ctx.arc(cx, headY - 0.01 * h, headR * 1.15, Math.PI, 0)
      ctx.fill()
      ctx.fillStyle = "#1a1a1a"
      ctx.fillRect(cx + headR * 0.8, headY + 0.01 * h, 0.025 * w, 0.05 * h)
    }
    ctx.fillStyle = "#e2b796"
    ctx.beginPath()
    ctx.arc(cx, headY, headR, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = "#2b2018"
    ctx.beginPath()
    ctx.arc(cx - 0.03 * w, headY - 0.005 * h, 0.009 * w, 0, Math.PI * 2)
    ctx.arc(cx + 0.03 * w, headY - 0.005 * h, 0.009 * w, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = "#7a3b2e"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx - 0.025 * w, headY + 0.03 * h)
    ctx.lineTo(cx + 0.025 * w, headY + 0.028 * h)
    ctx.stroke()

    // An untidy, scorched, frankly ill-fitting wig
    if (o.wigStyle === "bushy") {
      ctx.fillStyle = o.wig
      const puffs: [number, number, number][] = [
        [-0.08, -0.06, 0.06],
        [0, -0.08, 0.065],
        [0.08, -0.06, 0.06],
        [-0.11, 0.0, 0.055],
        [0.11, 0.0, 0.055],
        [-0.1, 0.05, 0.05],
        [0.1, 0.05, 0.05],
      ]
      for (const [dx, dy, r] of puffs) {
        ctx.beginPath()
        ctx.arc(cx + dx * w, headY + dy * h, r * w, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // A notebook, for writing down EVERYTHING
    if (o.notebook) {
      ctx.fillStyle = "#f7f2e0"
      ctx.fillRect(cx + 0.14 * w, 0.48 * h, 0.12 * w, 0.09 * h)
      ctx.strokeStyle = "#3a2a1a"
      ctx.beginPath()
      ctx.moveTo(cx + 0.24 * w, 0.44 * h)
      ctx.lineTo(cx + 0.18 * w, 0.53 * h)
      ctx.stroke()
    }
  }

/**
 * Loads a sprite only if the file exists. Optional characters use this so they
 * simply don't appear until their art has been made. See ART.md.
 */
/**
 * Optional art is looked for quietly: it has its own loading manager, so it
 * never appears in the installer's list of files being copied, or holds it up.
 */
const optionalArt = new LoadingManager()

export const loadOptionalTexture = (path: string): Promise<Texture | null> =>
  new TextureLoader(optionalArt).loadAsync(path).catch(() => null)

interface SignOptions {
  background?: string
  border?: string
  text?: string
  width?: number
  height?: number
}

/** A painted signboard texture. Use \n for multiple lines. */
export const createSignTexture = (
  label: string,
  {
    background = "#1f3b2a",
    border = "#c9a74a",
    text = "#e6c766",
    width = 1024,
    height = 160,
  }: SignOptions = {}
): Texture => {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = background
  ctx.fillRect(0, 0, width, height)
  ctx.strokeStyle = border
  ctx.lineWidth = Math.max(6, height * 0.06)
  ctx.strokeRect(12, 12, width - 24, height - 24)

  const lines = label.split("\n")
  const lineHeight = (height - 48) / lines.length
  let size = Math.min(lineHeight * 0.8, 96)
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillStyle = text
  const widest = () => Math.max(...lines.map((line) => ctx.measureText(line).width))
  ctx.font = `bold ${size}px Georgia, 'Times New Roman', serif`
  while (widest() > width - 64 && size > 10) {
    size -= 2
    ctx.font = `bold ${size}px Georgia, 'Times New Roman', serif`
  }

  lines.forEach((line, i) => {
    ctx.fillText(line, width / 2, 24 + lineHeight * (i + 0.5) + 2)
  })
  return new CanvasTexture(canvas)
}
