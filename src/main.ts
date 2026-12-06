import { playerPhysics } from "./constants/playerPhysics"
import { Platform } from "./entities/platform"
import { setupRenderer } from "./setup/renderer"
import { setupInput } from "./setup/input"
import { setupScene } from "./setup/scene"
import { setupCamera } from "./setup/camera"
import {
  converse,
  interactWith,
  onConversationEnd,
  registerInteractive,
  setupInteractions,
  updateInteractions,
} from "./setup/interactions"
import { setupControls } from "./setup/controls"
import { startMusic } from "./audio/music"
import { applyAudioSettings, initAudio } from "./audio/engine"
import { playFootstep, playLanding, type Surface } from "./audio/sfx"
import { clearKeys } from "./setup/input"
import {
  clearGame,
  hasSeenIntro,
  loadGame,
  markIntroSeen,
  saveGame,
  saveSettings,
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
import { isObstructed, platforms } from "./constants/environment"
import { PUDDINGS_TOTAL } from "./constants/gameplay"
import { setPuddingCount } from "./ui/hud"
import { Character } from "./entities/character"
import { getCameraRelativeMovement } from "./physics/getCameraRelativeMovement"
import { applyGravity } from "./physics/applyGravity"
import { dialogue } from "./constants/dialogue"
import { PlumPudding } from "./entities/plumPudding"
import { buildStreets } from "./entities/streets"
import { Spot } from "./entities/spot"
import { SpriteEntity } from "./entities/spriteEntity"
import { TextureLoader, Vector3, type Texture } from "three"
import { state } from "./state"
import {
  archways,
  crowdSpecs,
  FLEET_STREET_HALF_WIDTH,
  interiorAt,
  interiors,
  johnsonsCourtCast,
  routeToJohnson,
  bookseller,
  indoorPeople,
  groundStyle,
  landmarkSpots,
  nameBoards,
  npcSpecs,
  platformSpecs,
  puddingPositions,
  reservedGround,
  shopSigns,
  SESSIONS_HOUSE,
  ST_DUNSTANS,
  streetList,
  TEMPLE_BAR_Z,
  type NpcSpec,
} from "./levels/fleetStreet"
import {
  buildArchways,
  buildNameBoards,
  buildSessionsHouse,
  buildShopSigns,
  buildStBrides,
  buildStDunstans,
  buildStPauls,
  buildTempleBar,
} from "./entities/landmarks"
import { ChamberPots } from "./entities/chamberPots"
import { loadOptionalTexture } from "./art/placeholders"
import { setupJohnsonsCourt } from "./story/johnsonsCourt"
import { runFlatteryDuel } from "./story/aristocrat"
import { recordInJournal } from "./story/journal"
import { AnachronismHunt } from "./story/anachronisms"
import { setupTimeMachine } from "./story/timeMachine"
import { playArrivalSequence } from "./story/arrival"
import { setupSpellingBee } from "./minigames/spellingBee"
import { addAmbusher, updatePopQuiz } from "./minigames/popQuiz"
import { DictionaryDash, type DashResult } from "./minigames/dictionaryDash"
import {
  alerts,
  anachronismFound,
  cheats,
  desktopNotice,
  dictionaryDash,
  hodgeCaught,
} from "./constants/extras"
import { HodgeSightings } from "./story/hodgeSightings"
import { setupPauseMenu } from "./ui/pause"
import { createCompass } from "./ui/compass"
import { showAlert } from "./ui/alert"
import { Fireworks } from "./story/fireworks"
import { setupInteriors } from "./story/interiors"
import { setupOldBailey } from "./story/oldBailey"
import { crowdAfterFireworks, crowdDirections, crowdLines } from "./constants/crowd"
import { createWindow, element } from "./ui/win"
import { dictionaryEntries } from "./constants/dictionary"
import { startMinuet } from "./audio/music"
import { playBell } from "./audio/sfx"

// Initial Setup
const scene = setupScene()

const camera = setupCamera()

const { renderer, resize } = setupRenderer(camera)

const keys = setupInput()

setupInteractions()

// Textures (preload textures for better performance)
const loader = new TextureLoader()
const cobblesTexture = loader.load("assets/textures/cobbles.png")
const woodTexture = loader.load("assets/textures/wood.jpg")
const HISTORIAN_PORTRAIT = "assets/sprites/historian.png"
const historianTexture = loader.load(HISTORIAN_PORTRAIT)
const timeMachineTexture = loader.load("assets/sprites/time-machine.png")

// Fleet Street and the streets and courts off it
buildStreets(scene, streetList, {
  cobbles: cobblesTexture,
  ...groundStyle,
  reserved: reservedGround,
  doors: Object.values(interiors).map((interior) => interior.streetDoor),
})

for (const spec of platformSpecs) {
  new Platform(scene, { ...spec, texture: woodTexture })
}

// Landmarks
buildTempleBar(scene, TEMPLE_BAR_Z)
buildStPauls(scene, -335)
buildStDunstans(scene, ST_DUNSTANS)
buildSessionsHouse(scene, SESSIONS_HOUSE)
buildStBrides(scene, 27, -178)
buildShopSigns(scene, shopSigns)
buildNameBoards(scene, nameBoards)
buildArchways(scene, archways, FLEET_STREET_HALF_WIDTH)

const chamberPots = new ChamberPots(scene)

// Plum Puddings
const plumPuddings = puddingPositions.map(
  (position) => new PlumPudding({ scene, position })
)
// One more is won from the Aristocrat
if (plumPuddings.length + 1 !== PUDDINGS_TOTAL) {
  console.warn(
    `Expected ${PUDDINGS_TOTAL - 1} plum puddings in the street but placed ${plumPuddings.length}.`
  )
}

// Time Machine
const timeMachine = new SpriteEntity({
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

/** Many people share a sprite, so each texture is only loaded once */
const textures = new Map<string, Texture>()
const textureFor = (path: string): Texture => {
  let texture = textures.get(path)
  if (!texture) {
    texture = loader.load(path)
    textures.set(path, texture)
  }
  return texture
}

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
    if (spec.name === "the Aristocrat") {
      const opening = spec.conversations[0]
      return runFlatteryDuel(
        speaker,
        spec.sprite,
        typeof opening === "function" ? opening() : opening,
        awardAristocratPudding
      )
    }
    const conversation = spec.conversations[Math.min(visits++, spec.conversations.length - 1)]
    const texts = typeof conversation === "function" ? conversation() : conversation
    return sayAll(texts.map((text) => ({ speaker, text, portrait: spec.sprite })))
  })

  addAmbusher(npc, speaker, spec.sprite)
  npcs.push(npc)
  if (spec.greets) greeters.push(npc)
}

/** People who hail the player as they come near, the first time */
const greeters: Character[] = []
const GREET_DISTANCE = 4.5
const updateGreeters = (player: { x: number; y: number; z: number }) => {
  for (const [i, npc] of greeters.entries()) {
    if (npc.distanceTo(player) > GREET_DISTANCE) continue
    if (interactWith(npc)) greeters.splice(i, 1)
    return
  }
}

for (const spec of npcSpecs) {
  if (spec.optional) {
    loadOptionalTexture(spec.sprite).then((texture) => texture && addNpc(spec, texture))
  } else {
    addNpc(spec, textureFor(spec.sprite))
  }
}

const johnsonsCourt = setupJohnsonsCourt(scene)
npcs.push(...johnsonsCourt.characters)

// Dr Johnson's house and the Cheshire Cheese
const updateInteriors = setupInteriors(scene, camera, {
  johnsonsHouse: johnsonsCourt.mayEnterHouse,
})

// Passers-by, in the streets and in the Cheshire Cheese
crowdSpecs.forEach((spec, i) =>
  addNpc(
    {
      ...spec,
      // Once every pudding is found, everybody is talking about the fireworks
      conversations: [
        () => (allPuddingsCelebrated ? [crowdAfterFireworks[i % crowdAfterFireworks.length]] : [crowdLines[i % crowdLines.length]]),
        () =>
          allPuddingsCelebrated
            ? [crowdAfterFireworks[(i + 1) % crowdAfterFireworks.length]]
            : [crowdDirections[i % crowdDirections.length]],
      ],
    },
    textureFor(spec.sprite)
  )
)
for (const spec of indoorPeople) addNpc(spec, textureFor(spec.sprite))

// The court at the Old Bailey
npcs.push(...setupOldBailey(scene, textureFor))

const compass = createCompass()

// The Bookseller, in his shop, runs the Spelling Bee. He uses his own
// sprite if there is one (see ART.md), or a gentleman's.
{
  let portrait = bookseller.fallbackSprite
  const character = new Character({
    scene,
    name: "the Bookseller",
    texture: textureFor(portrait),
    position: bookseller.position,
    scale: { x: 3, y: 3 },
  })
  loadOptionalTexture(bookseller.sprite).then((texture) => {
    if (!texture) return
    character.sprite.material.map = texture
    portrait = bookseller.sprite
  })
  npcs.push(character)
  let chats = 0
  setupSpellingBee(
    character,
    () => portrait,
    () => dialogue.bookseller[chats++ % dialogue.bookseller.length]
  )
}

// Places of interest, explained by the Historian
for (const spot of landmarkSpots) {
  registerInteractive(
    new Spot(spot.name, spot.position),
    () => sayAll(historianLines(spot.lines)),
    "LOOK AT"
  )
}

const anachronismHunt = new AnachronismHunt(scene, (found) => {
  showHint(HISTORIAN_PORTRAIT, anachronismFound(found.name))
  persist()
})

const dash = new DictionaryDash(scene, (result: DashResult) => {
  converse(() =>
    sayAll(historianLines(dictionaryDash.finished(result.time, result.best, result.isBest)))
  )
})

chamberPots.onHit = () => recordInJournal("splash", { always: true })

const hodgeSightings = new HodgeSightings(scene, () => {
  showFactCard(hodgeCaught.fact)
  unlockWord("Cat")
  persist()
})

// ── Progress ─────────────────────────────────────────────

const persist = () => {
  if (state.gameComplete) return
  saveGame({
    puddings: plumPuddings.flatMap((pudding, i) => (pudding.collected ? [i] : [])),
    boswellApproved: state.boswellApproved,
    metBoswell: state.metBoswell,
    aristocratFlattered: state.aristocratFlattered,
    dictionary: unlockedWords(),
    anachronisms: anachronismHunt.foundIds(),
  })
  toast("💾 Saving game…", 1400)
}

/** Set when the player first has enough puddings; shown once they're free */
let enoughPuddingsAlertDue = false
let enoughPuddingsAlertShown = false
/** And when they have every last one */
let allPuddingsDue = false
let allPuddingsCelebrated = false
const fireworks = new Fireworks(scene, camera)

const onPuddingCollected = () => {
  const count = state.plumPuddingCount
  if (count >= PUDDINGS_REQUIRED && !enoughPuddingsAlertShown && !state.boswellApproved) {
    enoughPuddingsAlertShown = true
    enoughPuddingsAlertDue = true
  }
  if (count >= PUDDINGS_TOTAL && !allPuddingsCelebrated) {
    allPuddingsCelebrated = true
    allPuddingsDue = true
  }
  if (count % PUDDINGS_PER_FACT === 0) {
    showFactCard(facts[(count / PUDDINGS_PER_FACT - 1) % facts.length])
  }
  if (count % PUDDINGS_PER_WORD === 0) {
    const next = puddingUnlockOrder.find((word) => !isUnlocked(word))
    if (next) unlockWord(next)
  }
  recordInJournal("pudding")
  persist()
}

function awardAristocratPudding() {
  state.plumPuddingCount++
  setPuddingCount(state.plumPuddingCount)
  playBell()
  onPuddingCollected()
}

onConversationEnd((character) => {
  if (state.gameComplete) {
    clearGame()
    return
  }
  const word = conversationUnlocks[character.name]
  if (word) unlockWord(word)
  if (character.name !== "Mr Boswell") recordInJournal("conversation")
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

const newGame = async () => {
  clearGame()
  startPlaying()
  await playArrivalSequence([timeMachine.sprite!, historian.sprite])
  runIntroduction()
}

const continueGame = () => {
  const saved = loadGame()
  if (!saved) return newGame()

  for (const index of saved.puddings) plumPuddings[index]?.collect(true)
  setPuddingCount(state.plumPuddingCount)
  state.boswellApproved = saved.boswellApproved
  state.metBoswell = saved.metBoswell
  state.aristocratFlattered = saved.aristocratFlattered
  if (saved.aristocratFlattered) state.plumPuddingCount++
  setPuddingCount(state.plumPuddingCount)
  enoughPuddingsAlertShown = state.plumPuddingCount >= PUDDINGS_REQUIRED
  allPuddingsCelebrated = state.plumPuddingCount >= PUDDINGS_TOTAL
  restoreWords(saved.dictionary)
  anachronismHunt.restore(saved.anachronisms)
  state.introductorySpeechComplete = true
  startPlaying()
  toast("💾 Game loaded.", 2000)
}

const updateSoundIndicator = () => {
  const el = document.getElementById("hud-sound")
  if (el) el.textContent = settings.muted ? "🔇 Sound off: PRESS M" : "🔊 PRESS M TO MUTE"
}

const TEXT_SIZES = { normal: "24px", large: "28px", extraLarge: "34px" }

const applySettings = () => {
  resize()
  document.documentElement.style.setProperty("--dialogue-text-size", TEXT_SIZES[settings.textSize])
  applyAudioSettings()
  updateSoundIndicator()
  document.body.classList.toggle("no-crt", !settings.crt)
}
applySettings()

// Mute everything with M, from anywhere
window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() !== "m" || e.repeat || e.target instanceof HTMLInputElement) return
  settings.muted = !settings.muted
  saveSettings()
  applySettings()
  toast(settings.muted ? "🔇 Sound off" : "🔊 Sound on", 1200)
})

let hideTitle: (() => void) | null = null

/** Phones and tablets get a polite warning before anything else */
const showDesktopNotice = (): Promise<void> => {
  const touchOnly =
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(any-pointer: fine)").matches
  if (!touchOnly) return Promise.resolve()

  return new Promise((resolve) => {
    const screen = element("div", "desktop-notice")
    const { root } = createWindow({
      title: desktopNotice.title,
      content: element("p", "", desktopNotice.text),
      buttons: [
        {
          label: desktopNotice.button,
          onClick: () => {
            screen.remove()
            resolve()
          },
        },
      ],
    })
    screen.appendChild(root)
    document.body.appendChild(screen)
  })
}

setupPauseMenu({
  openDictionary,
  onOptionsChanged: applySettings,
  save: persist,
  quitToTitle: () => location.reload(),
  onPause: () => {
    dash.pause()
    hideHint()
  },
  onResume: () => dash.resume(),
})

const boot = async () => {
  animate()
  await showDesktopNotice()
  await showLoadingScreen()
  initAudio()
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
  recordInJournal("dictionary")
  openDictionary().then(() => (state.inConversation = false))
})

// ── The Historian's hints, when the player stands idle ───

const IDLE_MS = 60000
let lastActivity = performance.now()
let hintIndex = 0
for (const event of ["keydown", "mousemove", "mousedown"]) {
  window.addEventListener(event, () => (lastActivity = performance.now()))
}

/** The Historian's advice for the player's current progress */
const currentHint = (): string => {
  const { searching, ready, approved } = dialogue.historianHints
  const pool = state.boswellApproved
    ? approved
    : state.plumPuddingCount >= PUDDINGS_REQUIRED
      ? ready
      : searching
  return pool[hintIndex++ % pool.length]
}

const maybeShowHint = () => {
  const now = performance.now()
  if (now - lastActivity < IDLE_MS) return
  if (!state.introductorySpeechComplete || state.inConversation || state.gameComplete) return
  if (state.dashActive) return
  lastActivity = now
  showHint(HISTORIAN_PORTRAIT, currentHint())
}

// ── The time machine's controls, and codes ───────────────

const applyCode = (code: string): string | null => {
  const description = cheats[code]
  if (!description) return null

  switch (code) {
    case "HARMLESSDRUDGE":
      restoreWords(dictionaryEntries.map((entry) => entry.word))
      break
    case "HODGE": {
      const hodge = loader.load("assets/sprites/hodge.png")
      for (const character of [historian, ...npcs]) character.sprite.material.map = hodge
      break
    }
    case "MUSICK":
      startMinuet()
      break
    case "PUDDINGTIME":
      for (const pudding of plumPuddings) if (!pudding.collected) pudding.collect(true)
      setPuddingCount(state.plumPuddingCount)
      break
  }
  persist()
  return description
}

setupTimeMachine(
  { x: 1, y: 2.5, z: 0 },
  {
    historianPortrait: HISTORIAN_PORTRAIT,
    hint: currentHint,
    save: persist,
    startDash: () => dash.start(camera),
    applyCode,
    returnToPresent: () => {
      persist()
      location.reload()
    },
  }
)

// ── Footsteps ────────────────────────────────────────────

const STEP_INTERVAL_MS = 360
let lastStep = 0
let wasAirborne = false

let peakHeight = 0

const playMovementSounds = (moving: boolean) => {
  const grounded = playerPhysics.yVelocity === 0
  // Standing on the cobbles puts the camera at 2.5; anything higher is a platform
  const surface: Surface = camera.position.y > 3 ? "wood" : "cobbles"
  const now = performance.now()

  if (!grounded) {
    if (!wasAirborne) {
      peakHeight = camera.position.y
      if (playerPhysics.yVelocity > 0) recordInJournal("jump")
    }
    peakHeight = Math.max(peakHeight, camera.position.y)
  }

  if (grounded && wasAirborne) {
    playLanding(surface)
    if (peakHeight - camera.position.y > 4) recordInJournal("fall")
    lastStep = now
  } else if (grounded && moving && now - lastStep > STEP_INTERVAL_MS) {
    playFootstep(surface)
    lastStep = now
  }
  wasAirborne = !grounded
}

// ── The compass ──────────────────────────────────────────

const updateCompass = () => {
  if (!state.introductorySpeechComplete || state.gameComplete) return compass.hide()
  const { x, z } = camera.position
  const room = interiorAt(x, z)
  if (room === "johnsonsHouse") {
    compass.update(camera, johnsonsCourtCast.johnson, johnsonsCourtCast.johnson)
    return
  }
  // In any other room, measure from its street door
  const from = room ? interiors[room].streetDoor : { x, z }
  const { johnsonsHouse } = interiors
  const door = johnsonsHouse.streetDoor
  compass.update(
    camera,
    routeToJohnson(x, z),
    { x: door.x + (x - from.x), z: door.z + (z - from.z) },
    "At his door."
  )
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

  let moving = false
  if (!state.inConversation && !state.gameComplete) {
    const move = getCameraRelativeMovement(keys, playerPhysics.speed, camera)
    // If the way ahead is blocked, slide along the wall instead
    for (const step of [move, new Vector3(move.x, 0, 0), new Vector3(0, 0, move.z)]) {
      if (step.lengthSq() === 0) continue
      const newPos = camera.position.clone().add(step)
      const feet = newPos.y - playerPhysics.height
      if (checkCollision(newPos) && !isObstructed(newPos.x, newPos.z, feet)) {
        moving = true
        camera.position.x = newPos.x
        camera.position.z = newPos.z
        break
      }
    }
  }

  applyGravity(camera, platforms)
  playMovementSounds(moving)

  for (const plumPudding of plumPuddings) {
    if (plumPudding.checkCollection(playerPosition)) onPuddingCollected()
  }

  chamberPots.update(playerPosition)
  dash.update(playerPosition)
  anachronismHunt.update(playerPosition)
  hodgeSightings.update(playerPosition, camera)
  updatePopQuiz(playerPosition)

  if (state.introductorySpeechComplete) updateGreeters(playerPosition)
  updateInteractions(playerPosition)
  updateInteriors()
  updateCompass()

  maybeShowHint()

  if (enoughPuddingsAlertDue && !state.inConversation && !state.gameComplete) {
    enoughPuddingsAlertDue = false
    hideHint()
    showAlert(alerts.enoughPuddings(PUDDINGS_REQUIRED))
  } else if (allPuddingsDue && !state.inConversation && !state.gameComplete) {
    allPuddingsDue = false
    hideHint()
    showAlert(alerts.allPuddings(PUDDINGS_TOTAL)).then(() => fireworks.start(60))
  }
  fireworks.update()

  renderer.render(scene, camera)
}

boot()
