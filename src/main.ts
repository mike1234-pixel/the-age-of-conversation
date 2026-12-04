import { playerPhysics } from "./constants/playerPhysics"
import { Platform } from "./entities/platform"
import { setupRenderer } from "./setup/renderer"
import { setupInput } from "./setup/input"
import { setupScene } from "./setup/scene"
import { setupCamera } from "./setup/camera"
import {
  converse,
  registerInteractive,
  setupInteractions,
  updateInteractions,
} from "./setup/interactions"
import { sayAll, type Line } from "./ui/dialogueBox"
import { checkCollision } from "./physics/checkCollision"
import { platforms, streetWidth } from "./constants/environment"
import { PUDDINGS_TOTAL } from "./constants/gameplay"
import { Character } from "./entities/character"
import { getCameraRelativeMovement } from "./physics/getCameraRelativeMovement"
import { applyGravity } from "./physics/applyGravity"
import { dialogue } from "./constants/dialogue"
import { PlumPudding } from "./entities/plumPudding"
import { HouseRow } from "./entities/house"
import { SpriteEntity } from "./entities/spriteEntity"
import { TextureLoader, Vector3, type Texture } from "three"
import { state } from "./state"
import {
  ground,
  houseRows,
  npcSpecs,
  platformSpecs,
  puddingPositions,
  shopSigns,
  TEMPLE_BAR_Z,
  type NpcSpec,
} from "./levels/fleetStreet"
import { buildShopSigns, buildStPauls, buildTempleBar } from "./entities/landmarks"
import { ChamberPots } from "./entities/chamberPots"
import { loadOptionalTexture } from "./art/placeholders"
import { setupJohnsonsCourt } from "./story/johnsonsCourt"

// Initial Setup
const scene = setupScene()

const camera = setupCamera()

const renderer = setupRenderer(() => {
  animate()
  runIntroduction()
}, camera)

const keys = setupInput()

setupInteractions()

// Textures (preload textures for better performance)
const loader = new TextureLoader()
const cobblesTexture = loader.load("/assets/textures/cobbles.png")
const woodTexture = loader.load("/assets/textures/wood.jpg")
const HISTORIAN_PORTRAIT = "/assets/sprites/historian.png"
const historianTexture = loader.load(HISTORIAN_PORTRAIT)
const timeMachineTexture = loader.load("/assets/sprites/time-machine.png")

// Fleet Street
new Platform(scene, { ...ground, texture: cobblesTexture })

for (const spec of platformSpecs) {
  new Platform(scene, { ...spec, texture: woodTexture })
}

for (const side of ["left", "right"] as const) {
  new HouseRow({
    scene,
    ...houseRows,
    startX: side === "left" ? -streetWidth / 2 : streetWidth / 2,
    side,
  })
}

// Landmarks
buildTempleBar(scene, TEMPLE_BAR_Z)
buildStPauls(scene, -330)
buildShopSigns(scene, shopSigns)

const chamberPots = new ChamberPots(scene)

// Plum Puddings
const plumPuddings = puddingPositions.map(
  (position) => new PlumPudding({ scene, position })
)
if (plumPuddings.length !== PUDDINGS_TOTAL) {
  console.warn(
    `Expected ${PUDDINGS_TOTAL} plum puddings but placed ${plumPuddings.length}. The Rotund Lady will be furious.`
  )
}

// Time Machine
new SpriteEntity({
  scene,
  texture: timeMachineTexture,
  position: new Vector3(1, 2.3, 1),
  scale: new Vector3(3, 4, 3),
})

const historian = new Character({
  scene,
  name: "the Historian",
  texture: historianTexture,
  position: { x: 2, y: 2, z: 2.5 },
  scale: { x: 3, y: 3 },
})

const historianLines = (texts: string[]): Line[] =>
  texts.map((text) => ({ speaker: "The Historian", text, portrait: HISTORIAN_PORTRAIT }))

registerInteractive(historian, () => sayAll(historianLines(dialogue.historianReminder)))

const npcs: Character[] = []

const addNpc = (spec: NpcSpec, texture: Texture) => {
  const npc = new Character({
    scene,
    name: spec.name,
    texture,
    position: spec.position,
    scale: { x: spec.scale ?? 3, y: spec.scale ?? 3 },
    patrol: spec.patrol,
  })

  const speaker = spec.name.charAt(0).toUpperCase() + spec.name.slice(1)
  let visits = 0
  registerInteractive(npc, () => {
    const conversation = spec.conversations[Math.min(visits++, spec.conversations.length - 1)]
    const texts = typeof conversation === "function" ? conversation() : conversation
    return sayAll(texts.map((text) => ({ speaker, text, portrait: spec.sprite })))
  })

  npcs.push(npc)
}

for (const spec of npcSpecs) {
  if (spec.optional) {
    loadOptionalTexture(spec.sprite).then((texture) => texture && addNpc(spec, texture))
  } else {
    addNpc(spec, loader.load(spec.sprite))
  }
}

npcs.push(...setupJohnsonsCourt(scene))

/** The Historian's introduction, which plays as soon as the game starts */
async function runIntroduction(): Promise<void> {
  await converse(() => sayAll(historianLines(dialogue.historian)))
  state.introductorySpeechComplete = true
}

// Animation loop
function animate(): void {
  requestAnimationFrame(animate)

  const playerPosition = {
    x: camera.position.x,
    y: camera.position.y,
    z: camera.position.z,
  }

  historian.update(playerPosition)

  if (state.introductorySpeechComplete) {
    npcs.forEach((npc) => npc.update(playerPosition))
  }

  if (!state.inConversation && !state.gameComplete) {
    const move = getCameraRelativeMovement(keys, playerPhysics.speed, camera)
    const newPos = camera.position.clone().add(move)

    if (checkCollision(newPos)) {
      camera.position.x = newPos.x
      camera.position.z = newPos.z
    }
  }

  applyGravity(camera, platforms)

  plumPuddings.forEach((plumPudding) =>
    plumPudding.checkCollection(playerPosition)
  )

  chamberPots.update(playerPosition)

  updateInteractions(playerPosition)

  renderer.render(scene, camera)
}
