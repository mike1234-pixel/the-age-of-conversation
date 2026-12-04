# Task List

The plan for finishing *The Age of Conversation: Words, Wit, & The City (1996)*.

Milestones are in rough priority order. **Milestone 1 is the minimum complete game:** you can find Dr Johnson, talk to him and win. ✅ **Done as of 4 December 2026:** the game can be played start to finish. Everything after that adds more of the full late-90s edutainment experience.

Run each new idea past the tone test from the README: *could this have shipped, unironically, on a free disc with a Sunday newspaper?*

All writing is played completely straight. Characters never know they're in a game, and the dialogue never winks at the player. No meta jokes about the game, the player or the 1990s.

---

## Milestone 0: Fixes & Foundations

It's meant to be a crap CD-ROM game, so the rule is simple: **fix it only if it stops the game being playable or finishable.** Everything else is authentic jank.

### Must Fix (Blocks Play)
- [x] **Fix dialogue typos** in `src/constants/dialogue.ts`:
  - "known his for sharp wit" → "known for his sharp wit"
  - "you will prepared to flourish" → "you will be prepared to flourish"
- [x] **Pudding count mismatch.** The HUD and the Rotund Lady both promise 50 plum puddings, but only 15 are placed in `main.ts`. Place the other 35 (see Milestone 2 for where). This matters once puddings gate access to Johnson.
- [x] **NPCs drift off the edge of the world.** The Rotund Lady moves 0.1 units per frame along X and leaves the street within seconds. The Gentleman, Lady and Aristocrat spawn at z = -100 and walk +z forever. An NPC you can't find can't be talked to. *(TODO in `main.ts`)*
- [ ] **Frame-rate dependent movement:** only fix it if it breaks play. Everything runs twice as fast on a 120Hz display. If the jumps stay doable at both speeds, leave it alone.

### Won't Fix (Authentic Jank)
These are features now. Don't fix them by accident.
- Diagonal movement is about 41% faster than straight movement. Speedrunners will thank us.
- You can walk through the sides of platforms and get snapped up on top of them.
- You can walk halfway into the house fronts.
- Sprites tilt when you look up or down.
- Subtitles keep playing after you walk away.
- Keys held during the intro don't register until pressed again.
- Full air control while jumping.

### Refactors (Only Where Features Need Them)
- [x] Move level layout (platforms, puddings, NPCs) out of `main.ts` into a data file, e.g. `src/levels/fleetStreet.ts`. Needed before the street gets much bigger.
- [ ] Add a `Collectible` base class and make `PlumPudding` extend it, so the new collectibles (oysters, anachronisms, letters) can reuse it.
- [x] Add a `THREE.LoadingManager` so the "installing" loading bar in Milestone 3 has real progress to show. *(Done with `DefaultLoadingManager`.)*

---

## Art (Blocking)

Several characters have no sprite yet. Briefs matched to the existing sprites are in [`ART.md`](ART.md). Save each file in `public/assets/sprites/` and the game picks it up automatically.

- [x] `johnson.png`: Dr Johnson
- [x] `boswell.png`: James Boswell
- [x] `hodge.png`: Hodge the cat
- [ ] `town-crier.png`, `coffee-gentleman.png`, `bookseller.png`, `urchin.png`: new street NPCs *(hidden until drawn)*
- [ ] `carriage.png`: hackney carriage and horse, for the carriage hazard
- [ ] `docs/jewel-case.png`: jewel-case front cover for the README
- [ ] `anachronism-wristwatch.png`, `anachronism-pen.png`, `anachronism-calculator.png`, `anachronism-sunglasses.png`: the anachronism hunt *(hidden until drawn)*

---

## Milestone 1: Find Dr Johnson *(Minimum Complete Game)*

The game is supposed to be about meeting Samuel Johnson. He isn't in it yet.

### Historical hooks for 1775
These are all real and can be used freely:
- In 1775 Johnson lived at **Johnson's Court**, just off Fleet Street. He moved to Bolt Court in 1776.
- In **1775 Oxford gave him an honorary doctorate**. That makes this one of the first years he was properly "Dr" Johnson, so the Historian's insistence on the title fits.
- On **7 April 1775** he said: *"Patriotism is the last refuge of a scoundrel."*
- In 1775 he published *A Journey to the Western Islands of Scotland* and *Taxation No Tyranny*.
- He was famously devoted to his **cat, Hodge**, and bought him oysters himself.
- His biographer **James Boswell** followed him around writing down everything he said.
- He lived with his servant and later heir, **Francis Barber**, a formerly enslaved Jamaican man. If Barber is included, write him with dignity. He shouldn't be a joke character.

### Tasks
- [x] **Twist: the "ruinous cat" is Hodge.** The pudding thief is Johnson's own cat. That turns the side quest into the main plot, because returning the puddings (and the cat) earns you an audience.
- [x] **Add the Johnson's Court entrance** at the far end of Fleet Street, as a distinct doorway or archway with a sign.
- [x] **Add a gatekeeper NPC (Boswell)** who won't let you in until you've recovered enough puddings, e.g. 40 of 50. He writes down everything you say, and his notebook appears as a UI element.
- [x] **Add the Dr Johnson NPC and sprite**, to match the existing art style. *(For now Johnson, Boswell and Hodge are crude canvas drawings from `src/art/placeholders.ts`. Save real art as `public/assets/sprites/johnson.png`, `boswell.png` and `hodge.png` and it replaces them automatically.)*
- [x] **Add a conversation system.** This is the "Age of Conversation", but nothing in the game is a conversation yet:
  - [x] Talk on a keypress (`E`, shown on screen as "PRESS E TO CONVERSE") as well as on proximity.
  - [x] A dialogue box with a character portrait and name plate, replacing the current subtitles for key scenes.
  - [x] Multiple-choice responses (1–3 options) chosen with number keys or the mouse.
  - [x] Every character speaks through the dialogue box, including the Historian's introduction. The subtitles are gone and the game view is now full screen.
- [x] **The Great Conversation (final scene).** Johnson tests you, and the questions are really just your exam revision:
  - Multiple-choice questions about his Dictionary (1755). Example: *"Define 'lexicographer'."* Correct answer: *"A writer of dictionaries; a harmless drudge."*
  - "Guess the definition" rounds using his funnier real entries: *oats*, *patron*, *pension*, *excise*, *dull* ("to make dictionaries is dull work").
  - Wrong answers get a withering Johnsonian put-down, and you try again. Nobody can fail an edutainment game.
- [x] **Win state:** the Historian comes back, congratulates you ahead of tomorrow's exam, and you leave in the time machine.
- [x] **Ending screen:** a **Certificate of Achievement** with the player's name, a score, a fake seal and a "Print Certificate" button that calls `window.print()`.

---

## Milestone 2: Fleet Street, Expanded

Give the street enough to do to justify 50 puddings.

### World
- [x] **End the street properly.** Add fog (`scene.fog`) to hide the draw distance, which also looks very 1996. Put a Temple Bar archway at one end and Johnson's Court at the other. *(Done: fog, Temple Bar and Johnson's Court.)*
- [x] **Add a distant St Paul's dome** as a billboard sprite at the end of the street. *(Done as a low-poly model that ignores the fog.)*
- [x] **Add Ye Olde Cheshire Cheese** tavern as a landmark with a hanging sign. A traditional Johnson haunt. *(Done as a hanging sign, "The Cheshire Cheese". "Ye Olde" is Victorian.)*
- [x] **Vary the houses** with 2–3 façade textures and heights. All 40 houses are identical at the moment. *(Done with height and tint variation. Different façade textures would need new art.)*
- [x] **Add street props for platforming:** market stalls, barrels, crates, a parked cart, hanging shop signs and rooftops reached by the stairs. *(Done with wooden platforms and six projecting trade signs.)*
- [x] **Place the remaining 35 puddings** with a range of difficulty: some lying on the cobbles, some on stalls, some on rooftops and a few hidden "secret" ones.

### Characters & Encounters
- [x] **Make NPCs patrol** between two waypoints and turn around at the ends.
- [x] **Give NPCs multiple lines** that cycle, so a second visit gets a different response.
- [x] **Add new NPCs**, each with a tutorial or "educational" purpose: *(Dialogue and placement are done. Each one appears once its sprite exists; see ART.md.)*
  - A **Town Crier** who reads out the game's objectives, in capitals.
  - A **Coffee House Gentleman** who explains the coffee-house culture of the "Age of Conversation", at great length.
  - A **Bookseller** who explains printing and how the Dictionary was sold.
  - A **Street Urchin** who sells you hints for puddings.
- [x] **Hodge sightings.** *(Done in Milestone 6. Catching him earns a fact and the CAT entry rather than the final pudding, which is now the Aristocrat's.)*

### Hazards *(gentle, never fatal)*
- [ ] **Horse-drawn carriages** run along the street and knock you back to the time machine if they hit you. The coachman shouts *"Mind yourself, Sir!"* *(Blocked on art: `carriage.png`.)*
- [x] **Chamber pots** emptied from upstairs windows, with a shouted warning first and a brief screen tint if you're hit.

---

## Milestone 3: Edutainment Trappings

The wrapping that makes it read as a real CD-ROM.

- [x] **CRT monitor effect** over the whole screen: scanlines, phosphor stripes, rounded glass and a faint flicker.
- [x] **Larger sans-serif dialogue font.**
- [x] **Fake publisher splash screen**: a spinning CD with "Knowledge Avalanche Interactive" and its slogan, "The Future of Learning, Today.™". A web search found no real company with that name.
- [x] **"Installing" loading bar**: a blue installer screen driven by three.js's `DefaultLoadingManager`. It shows the files being "copied", rotating plain installer captions ("Copying files…", "Installing graphics…"), a minimum duration, and a final "Click here to begin" click, which also lets the browser start the music.
- [x] **Title screen** over the live 3D street, with the camera drifting slowly above the rooftops and a menu:
  - **New Game**, **Continue** (only when a save exists), **Johnson's Dictionary**
  - **Options**: text speed, music volume, graphics quality (Low renders at ⅓ resolution, High at ½) and the CRT monitor effect on or off. Settings are saved.
  - **Quit**: asks *"Are you sure you want to quit The Age of Conversation?"*, then shows "Thank you for playing The Age of Conversation." Click to return.
- [x] **"Did You Know?" fact cards**: one every 3 puddings, from 17 historical facts in `src/constants/facts.ts`.
- [x] **Johnson's Dictionary**: 21 real entries from the 1755 Dictionary in `src/constants/dictionary.ts`. Conversing with each character unlocks a word, and so does every fifth pudding. Browse it from the title menu, or PRESS J in game (the game pauses while it's open).
- [x] **Hint helper**: after 60 idle seconds the Historian pops up in the corner with a hint suited to how far you've got.
- [x] **Skip Introduction button**: shown in the dialogue box once you've seen the introduction before.
- [x] **Save progress** in `localStorage` (puddings, Boswell's approval, dictionary words), with a *"Saving game…"* notice. Finishing the game clears the save.
- [x] **"System requirements"** in a README.TXT window on the title screen.
- [x] **Bevelled grey UI chrome** for every window, button, menu and progress bar.

---

## Milestone 4: Audio

All new sounds are synthesised with the Web Audio API (`src/audio/`), so no new audio files are needed.

- [x] **Mute and volume.** PRESS M to mute everything (shown in the HUD). Options has separate Music and Sound Effects volumes and a Voices on/off setting. All of them are saved.
- [x] **Footsteps**: cobbles and wooden platforms sound different, and there's a thud when you land from a jump.
- [x] **Voiced dialogue.** Every line in the dialogue box is spoken with the browser's text-to-speech, including the Historian's introduction. Each character has their own pitch and pace, and a British English voice is used where available.
- [x] **Quiz sounds**: a rising harpsichord arpeggio for a correct answer, and two low falling notes for a wrong one.
- [x] **Second music track.** Dr Johnson's scene switches from the Handel to the Minuet in G (BWV Anh. 114, Petzold, public domain), sequenced in code for a synthesised harpsichord.
- [x] **Chamber pot splash** sound.
- [x] The pudding bell now follows the Sound Effects volume and mute.

---

## Milestone 5: Extras

All of these are played straight, with the writing in `src/constants/extras.ts`.

### Using What's Already There
- [x] **Time Machine controls.** *(This replaced the "Hint Line" idea, which joked about premium-rate phone lines.)* Walk round behind the time machine and PRESS E TO USE it:
  - Consult the Historian
  - Save your progress
  - Begin the A–Z Dictionary Dash
  - Enter a code
  - Return to the present (main menu)
- [x] **The Aristocrat's Flattery Duel.** He boasts three times (wig, waistcoat, buckles) and you pick a reply each time. Only the measured compliment counts: too little or too much and he starts again. A Vanity Meter (★☆☆) fills as you go. Winning earns the 50th pudding, which he was sitting on, so there are now 49 in the street.
- [x] **Johnson eats the puddings.**

### Boswell, Biographer of Everything
- [x] **From the Journal of James Boswell.** Once you've met Boswell, a parchment note on the left now and then records what you've just done: collecting a pudding, jumping, falling from a height, being caught by a chamber pot, conversing, or reading the Dictionary. It shows at most one note every 40 seconds.

### Educational Mini-Games
- [x] **Johnson's Spelling Bee** at the Bookseller's door, under the BOOKSELLER & STATIONER sign. You type five words as Johnson spelled them: MUSICK, PUBLICK, CRITICK, DOMESTICK, CHYMIST. The modern spelling gets its own correction. Finishing unlocks GRUBSTREET.
- [x] **A–Z Dictionary Dash**, started from the time machine. Collect 26 gilt letters along Fleet Street in order, against the clock, with a HUD timer. Letters with a Dictionary entry show it as you collect them. Your best time is saved.
- [x] **Pop Quiz Ambush.** Each street character may, once, stop you with *"A QUESTION, SIR!"* and a history question (at most one every 90 seconds).

### Anachronism Hunt
- [x] **Things fell out of the time machine**: a wristwatch, a ballpoint pen, a pocket calculator and sunglasses, with a Historian hint on each find and a HUD counter. *(The code is in place, but each object only appears once its sprite exists; see ART.md.)*

### Codes
- [x] **Codes**, typed in at the time machine. *(Typing "at any time" would clash with the WASD, E, J and M keys.)*
  - `HARMLESSDRUDGE`: every Dictionary entry. *(This replaced big-head mode, which isn't possible with flat sprites.)*
  - `HODGE`: every character becomes Hodge.
  - `MUSICK`: the harpsichord minuet instead of the Handel.
  - `PUDDINGTIME`: every plum pudding in the street.
- [ ] ~~A secret developer room~~ *(Dropped: it would be a joke about the game itself.)*

### Presentation
- [x] **The arrival.** *(This replaced the "deliberately terrible FMV".)* On a new game, the time machine and the Historian materialise in a flicker of light with a rising tone before the introduction.
- [x] **Exam results epilogue.**
- [x] **Teacher's Resource Pack**: "For Teachers" on the title menu. It's a printable worksheet with a word search of ten Dictionary words, a match-the-definition exercise, a discussion question ("Was Dr Johnson a harmless drudge? … (10 marks)") and an answer key.

---

## Milestone 6: Polish & Release

- [x] **Desktop-only notice.** On touch-only devices, a window says *"The Age of Conversation requires a keyboard and mouse."*, with a Continue Anyway button.
- [x] **Pause menu.** Pressing Esc (or anything else that releases the mouse) during play pauses the game. Options are Resume, Johnson's Dictionary, Options, Save Game and Quit to Title. The Dictionary Dash clock stops while paused.
- [x] **Dialogue text size**: Normal, Large or Extra Large, in Options. Text speed was already there.
- [x] **Tidy `.gitignore`.** `.DS_Store` was already ignored. Your `*-original.png` sprites are now ignored too.
- [x] **Hodge sightings** *(moved here from Milestone 2)*. Until Boswell lets you in, Hodge is now and then spotted up ahead in the street. He runs when you get close, but he's a little slower than you. Catch him and you get a fact about his oysters, plus the CAT dictionary entry.
- [ ] **Jewel-case artwork** for the README and the social preview image. *(Blocked on art; brief in ART.md.)*
- [ ] **Deploy.** *(You're handling the release.)*

---

## Suggested Order of Attack

1. Must-fix bugs: typos and NPC drift
2. Level data refactor and patrolling NPCs
3. Conversation system (dialogue box and choices)
4. Johnson's Court, Boswell, Dr Johnson and the quiz
5. Win screen and certificate → **the game is now complete**
6. Expand the street and place all 50 puddings
7. Title screen, loading bar and fact cards
8. Pick from the extras: the Hint Line and Flattery Duel are good first choices, since they reuse what's already built
9. Audio, polish and deployment
