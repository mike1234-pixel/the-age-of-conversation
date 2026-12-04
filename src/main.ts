import { playerPhysics } from "./constants/playerPhysics"
import { Platform } from "./entities/platform"
import { setupRenderer } from "./setup/renderer"
import { setupInput } from "./setup/input"
import { setupScene } from "./setup/scene"
import { setupCamera } from "./setup/camera"
import {
  converse,
  onConversationEnd,
  registerInteractive,
  setupInteractions,
  updateInteractions,
} from "./setup/interactions"
import { setupControls } from "./setup/controls"
import { applyMusicVolume, startMusic } from "./setup/audio"
import { clearKeys } from "./setup/input"
import {
  clearGame,
  hasSeenIntro,
  loadGame,
  markIntroSeen,
  saveGame,
  settings,
} from "./state/persistence"
import { showLoadingScreen, showSplash, showTitleScreen } from "./ui/menus"
import {
  isDictionaryOpen,
  openDictionary,
  restoreWords,
  unlockWord,
  unlockedWords,
  isUnlocked,
} from "./ui/dictionary"
import { hideHint, showFactCard, showHint, toast } from "./ui/notifications"
import { facts } from "./constants/facts"
import {
  conversationUnlocks,
  PUDDINGS_PER_FACT,
  PUDDINGS_PER_WORD,
  puddingUnlockOrder,
} from "./constants/dictionary"
import { PUDDINGS_REQUIRED } from "./constants/gameplay"
import { sayAll, type Line } from "./ui/dialogueBox"
import { checkCollision } from "./physics/checkCollision"
import { platforms, streetWidth } from "./constants/environment"
import { PUDDINGS_TOTAL } from "./constants/gameplay"
import { setPuddingCount } from "./ui/hud"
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

const { renderer, resize } = setupRenderer(camera)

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

// ── Progress ─────────────────────────────────────────────

const persist = () => {
  if (state.gameComplete) return
  saveGame({
    puddings: plumPuddings.flatMap((pudding, i) => (pudding.collected ? [i] : [])),
    boswellApproved: state.boswellApproved,
    dictionary: unlockedWords(),
  })
  toast("💾 Saving to floppy disk… Do not remove the disk.", 1400)
}

const onPuddingCollected = () => {
  const count = state.plumPuddingCount
  if (count % PUDDINGS_PER_FACT === 0) {
    showFactCard(facts[(count / PUDDINGS_PER_FACT - 1) % facts.length])
  }
  if (count % PUDDINGS_PER_WORD === 0) {
    const next = puddingUnlockOrder.find((word) => !isUnlocked(word))
    if (next) unlockWord(next)
  }
  persist()
}

onConversationEnd((character) => {
  if (state.gameComplete) {
    clearGame()
    return
  }
  const word = conversationUnlocks[character.name]
  if (word) unlockWord(word)
  persist()
})

// ── Starting the game ────────────────────────────────────

/** The Historian's introduction, which plays as soon as a new game starts */
async function runIntroduction(): Promise<void> {
  await converse(() => sayAll(historianLines(dialogue.historian), { skippable: hasSeenIntro() }))
  markIntroSeen()
  state.introductorySpeechComplete = true
  if (unlockWord(conversationUnlocks["the Historian"])) persist()
}

let controlsReady = false

const startPlaying = () => {
  hideTitle?.()
  hideTitle = null
  camera.position.set(0, 2, 5)
  camera.rotation.set(0, 0, 0)
  playerPhysics.yVelocity = 0
  lastActivity = performance.now()
  state.gameLoopRunning = true
  if (!controlsReady) {
    setupControls(camera, renderer)
    controlsReady = true
  }
}

const newGame = () => {
  clearGame()
  startPlaying()
  runIntroduction()
}

const continueGame = () => {
  const saved = loadGame()
  if (!saved) return newGame()

  for (const index of saved.puddings) plumPuddings[index]?.collect(true)
  setPuddingCount(state.plumPuddingCount)
  state.boswellApproved = saved.boswellApproved
  restoreWords(saved.dictionary)
  state.introductorySpeechComplete = true
  startPlaying()
  toast("💾 Game loaded from floppy disk.", 2000)
}

const applySettings = () => {
  resize()
  applyMusicVolume()
  document.body.classList.toggle("no-crt", !settings.crt)
}
applySettings()

let hideTitle: (() => void) | null = null

const boot = async () => {
  animate()
  await showLoadingScreen()
  startMusic()
  await showSplash()
  hideTitle = showTitleScreen({
    canContinue: () => loadGame() !== null,
    onNewGame: newGame,
    onContinue: continueGame,
    onDictionary: () => {
      const saved = loadGame()
      if (saved) restoreWords(saved.dictionary)
      openDictionary()
    },
    onOptionsChanged: applySettings,
  })
}

// ── Johnson's Dictionary, in game ────────────────────────

window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() !== "j" || e.repeat) return
  if (!state.gameLoopRunning || state.inConversation || state.gameComplete) return
  if (!state.introductorySpeechComplete || isDictionaryOpen()) return

  state.inConversation = true
  clearKeys()
  document.exitPointerLock?.()
  hideHint()
  openDictionary().then(() => (state.inConversation = false))
})

// ── The Historian's hints, when the player stands idle ───

const IDLE_MS = 60000
let lastActivity = performance.now()
let hintIndex = 0
for (const event of ["keydown", "mousemove", "mousedown"]) {
  window.addEventListener(event, () => (lastActivity = performance.now()))
}

const maybeShowHint = () => {
  const now = performance.now()
  if (now - lastActivity < IDLE_MS) return
  if (!state.introductorySpeechComplete || state.inConversation || state.gameComplete) return
  lastActivity = now

  const { searching, ready, approved } = dialogue.historianHints
  const pool = state.boswellApproved
    ? approved
    : state.plumPuddingCount >= PUDDINGS_REQUIRED
      ? ready
      : searching
  showHint(HISTORIAN_PORTRAIT, pool[hintIndex++ % pool.length])
}

// ── Animation loop ───────────────────────────────────────

/** Before the game starts, the camera wanders slowly up the street */
const driftTitleCamera = () => {
  const t = performance.now() / 1000
  // High enough to clear every platform, low enough to see the signs
  camera.position.set(Math.sin(t * 0.15) * 1.5, 9, 10 - ((t * 2.5) % 150))
  camera.rotation.set(-0.12, Math.sin(t * 0.1) * 0.15, 0)
}

function animate(): void {
  requestAnimationFrame(animate)

  if (!state.gameLoopRunning) {
    driftTitleCamera()
    renderer.render(scene, camera)
    return
  }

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

  for (const plumPudding of plumPuddings) {
    if (plumPudding.checkCollection(playerPosition)) onPuddingCollected()
  }

  chamberPots.update(playerPosition)

  updateInteractions(playerPosition)

  maybeShowHint()

  renderer.render(scene, camera)
}

boot()
