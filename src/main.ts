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
import { playTrack, startMusic, type TrackName } from "./audio/music"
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
import { buildLanterns } from "./entities/lanterns"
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
  type InteriorKey,
  nearestLandmark,
  placeName,
  streetDoorOf,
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
  lanternPositions,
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
import { playStory } from "./ui/story"
import { introStory } from "./constants/story"
import { Fireworks } from "./story/fireworks"
import { setupInteriors } from "./story/interiors"
import { setupOldBailey } from "./story/oldBailey"
import { crowdAfterFireworks, crowdDirections, crowdLines } from "./constants/crowd"
import { createWindow, element } from "./ui/win"
import { dictionaryEntries } from "./constants/dictionary"
import { playCorrect } from "./audio/sfx"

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
buildLanterns(scene, lanternPositions)
buildStBrides(scene, 27, -178)
buildShopSigns(scene, shopSigns)
buildNameBoards(scene, nameBoards)
buildArchways(scene, archways, FLEET_STREET_HALF_WIDTH)

const chamberPots = new ChamberPots(scene)

// Plum Puddings
const plumPuddings = puddingPositions.map(
  (position) => new PlumPudding({ scene, position })
)
if (plumPuddings.length !== PUDDINGS_TOTAL) {
  console.warn(`Expected ${PUDDINGS_TOTAL} plum puddings but placed ${plumPuddings.length}.`)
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
        awardRedHeels
      )
    }
    const conversation = spec.conversations[Math.min(visits++, spec.conversations.length - 1)]
    const texts = typeof conversation === "function" ? conversation() : conversation
    return sayAll(texts.map((text) => ({ speaker, text, portrait: spec.sprite })))
  })

  addAmbusher(npc, speaker, spec.sprite)
  npcs.push(npc)
  if (spec.greets) greeters.push(npc)
  if (spec.approaches) approachers.push({ npc, distance: spec.approaches })
}

/** People who hail the player as they come near, the first time */
const greeters: Character[] = []
/** People who come over to the player the first time the player comes near */
const approachers: { npc: Character; distance: number }[] = []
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
// The Old Bailey's trial begins the moment you walk in
let startTrial = () => {}
const updateInteriors = setupInteriors(
  scene,
  camera,
  { johnsonsHouse: johnsonsCourt.mayEnterHouse },
  { oldBailey: () => startTrial() }
)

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
const court = setupOldBailey(scene, textureFor)
npcs.push(...court.characters)
startTrial = court.startTrial

const compass = createCompass()
const puddingCompass = createCompass("compass-puddings")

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

/** The Aristocrat's reward: his red-heeled shoes, which let you jump higher */
const RED_HEELS_JUMP = 0.65
function awardRedHeels() {
  playerPhysics.jumpStrength = RED_HEELS_JUMP
  playCorrect()
  toast("👞 You have been given the Aristocrat's RED-HEELED SHOES. You can now JUMP HIGHER.", 5000)
  persist()
}

onConversationEnd((character) => {
  if (state.gameComplete) {
    clearGame()
    return
  }
  const word = conversationUnlocks[character.name]
  if (word) unlockWord(word)
  // After the Rotund Lady's tale, spell out what is to be done
  if (character.name === "the Rotund Lady" && !objectiveGiven) {
    objectiveGiven = true
    showFactCard(dialogue.puddingObjective(PUDDINGS_TOTAL, PUDDINGS_REQUIRED), "New Objective", "🍮")
  }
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
  sendRotundLady()
}

// ── The Rotund Lady comes to tell you about her puddings ─

/** Someone walking up to the player to speak to them, unprompted */
let approaching: { npc: Character; resume: boolean } | null = null
let objectiveGiven = false
const APPROACH_SPEED = 0.12
const APPROACH_STOP = 3.2

/**
 * Sends someone over to speak to the player.
 * @param resume - Go back to walking up and down afterwards
 */
const approachPlayer = (npc: Character, resume: boolean) => {
  if (approaching) return
  approaching = { npc, resume }
}

const sendRotundLady = () => {
  const lady = npcs.find((npc) => npc.name === "the Rotund Lady")
  if (!lady) return
  // She stops her walking up and down, and comes straight over, and stays
  lady.patrol = undefined
  approachPlayer(lady, false)
}

const updateApproach = () => {
  if (!approaching) return
  const { npc, resume } = approaching
  const position = npc.sprite.position
  const dx = camera.position.x - position.x
  const dz = camera.position.z - position.z
  const distance = Math.hypot(dx, dz)
  if (distance > APPROACH_STOP) {
    position.x += (dx / distance) * APPROACH_SPEED
    position.z += (dz / distance) * APPROACH_SPEED
    return
  }
  // Close enough: they speak, unprompted. Afterwards, back to their walk,
  // from wherever they are now.
  if (!interactWith(npc)) return
  approaching = null
  if (resume && npc.patrol) {
    const { axis, min, max } = npc.patrol
    npc.patrol = { ...npc.patrol, min: Math.min(min, position[axis]), max: Math.max(max, position[axis]) }
  }
}

const updateApproachers = (player: { x: number; z: number }) => {
  if (approaching || state.inConversation) return
  for (const [i, { npc, distance }] of approachers.entries()) {
    const { x, z } = npc.sprite.position
    if (Math.hypot(x - player.x, z - player.z) > distance) continue
    approachers.splice(i, 1)
    approachPlayer(npc, true)
    return
  }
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
  if (saved.aristocratFlattered) playerPhysics.jumpStrength = RED_HEELS_JUMP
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
  playTrack("street")
  await showSplash()
  // The story so far, in pictures: the classroom, and the Historian's arrival
  await playStory(introStory)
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

let hintTurn = 0

/** Where the nearest pudding still out there is, in the Historian's words */
const nearestPuddingHint = (): string | null => {
  const remaining = plumPuddings.filter((pudding) => !pudding.collected)
  if (remaining.length === 0) return null
  // Rooms count as being at their street door
  const from = streetDoorOf(camera.position.x, camera.position.z)
  let nearest = remaining[0]
  let shortest = Infinity
  for (const pudding of remaining) {
    const at = streetDoorOf(pudding.sprite.position.x, pudding.sprite.position.z)
    const distance = Math.hypot(at.x - from.x, at.z - from.z)
    if (distance < shortest) {
      shortest = distance
      nearest = pudding
    }
  }
  const { x, y, z } = nearest.sprite.position
  const place = placeName(x, z)
  const where = !place
    ? "somewhere close by"
    : place.indoors
      ? `inside ${place.name.toUpperCase()}`
      : `in ${place.name.toUpperCase()}${
          // The long streets need a landmark to go by
          ["Fleet Street", "Ludgate Hill", "Fleet Market"].includes(place.name) ? `, near ${nearestLandmark(x, z)}` : ""
        }${y > 3.5 ? ", somewhere up high" : ""}`
  return dialogue.historianPuddingHint(where, remaining.length)
}

/** The Historian's advice for the player's current progress */
const currentHint = (): string => {
  // Every other hint says where a pudding is still to be found
  if (hintTurn++ % 2 === 0) {
    const pudding = nearestPuddingHint()
    if (pudding) return pudding
  }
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
      // The minuet, out in the streets too
      streetTrack = "minuet"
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

/** The second compass, under the first: it points to the nearest pudding still to be found */
const updatePuddingCompass = () => {
  const remaining = plumPuddings.filter((pudding) => !pudding.collected)
  if (!remaining.length || !state.introductorySpeechComplete || state.gameComplete) {
    puddingCompass.hide()
    return
  }
  const { x, z } = camera.position
  // In a room, or making for one: go by street doors
  const here = interiorAt(x, z)
  const from = streetDoorOf(x, z)
  const distanceTo = (pudding: PlumPudding) => {
    const at = streetDoorOf(pudding.sprite.position.x, pudding.sprite.position.z)
    return Math.hypot(at.x - from.x, at.z - from.z)
  }
  const target = remaining.reduce((best, pudding) => (distanceTo(pudding) < distanceTo(best) ? pudding : best))
  const { x: px, y: py, z: pz } = target.sprite.position
  const sameRoom = interiorAt(px, pz) === here
  const goal = sameRoom ? { x: px, z: pz } : here ? interiors[here].exit : streetDoorOf(px, pz)
  const place = placeName(px, pz)
  const where = `${place?.name ?? "Close by"}${py > 3.5 ? ", up high" : ""}`
  puddingCompass.update(camera, goal, goal, "here", "NEAREST PUDDING", where)
}

const updateCompass = () => {
  updatePuddingCompass()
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

// ── Music for each place ─────────────────────────────────

/** Out of doors: Handel, or the minuet if the MUSICK code has been entered */
let streetTrack: TrackName = "street"

/** The music for each room you can go into */
const roomMusic: Record<InteriorKey, TrackName> = {
  johnsonsHouse: "minuet",
  cheshireCheese: "tavern",
  coffeeHouse: "coffee",
  bookseller: "study",
  printer: "study",
  stBrides: "church",
  stDunstans: "church",
  stPauls: "cathedral",
  oldBailey: "court",
}

const updateMusic = () => {
  const room = interiorAt(camera.position.x, camera.position.z)
  playTrack(room ? roomMusic[room] : streetTrack)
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

  if (state.introductorySpeechComplete) {
    updateApproachers(playerPosition)
    updateApproach()
    updateGreeters(playerPosition)
  }
  updateInteractions(playerPosition)
  updateInteriors()
  if (!state.gameComplete) updateMusic()
  updateCompass()

  maybeShowHint()

  if (enoughPuddingsAlertDue && !state.inConversation && !state.gameComplete) {
    enoughPuddingsAlertDue = false
    hideHint()
    showAlert(alerts.enoughPuddings(PUDDINGS_REQUIRED))
  } else if (allPuddingsDue && !state.inConversation && !state.gameComplete) {
    allPuddingsDue = false
    hideHint()
    showAlert(alerts.allPuddings(PUDDINGS_TOTAL)).then(() => fireworks.start(90))
  }
  fireworks.update()

  renderer.render(scene, camera)
}

boot()
