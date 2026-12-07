# Task List

The plan for finishing *The Age of Conversation: Words, Wit, & The City (2000)*.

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

## Art

All the art the game needs is done: Dr Johnson, Boswell and Hodge joined the original sprites.

No more art is planned. The features below are already coded but stay hidden, because nothing is spawned without its sprite file. If art is ever added (briefs are in [`ART.md`](ART.md)), they switch on automatically:
- ~~**Optional street NPCs:** `town-crier.png`, `coffee-gentleman.png`, `bookseller.png`, `urchin.png`.~~ *(Done: all four sprites added.)*
- **Anachronism hunt:** `anachronism-wristwatch.png`, `anachronism-pen.png`, `anachronism-calculator.png`, `anachronism-sunglasses.png`.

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
- [x] **Add new NPCs**, each with a tutorial or "educational" purpose: *(Done: all four now appear, with their own sprites.)*
  - A **Town Crier** who reads out the game's objectives, in capitals.
  - A **Coffee House Gentleman** who explains the coffee-house culture of the "Age of Conversation", at great length.
  - A **Bookseller** who explains printing and how the Dictionary was sold.
  - A **Street Urchin** who sells you hints for puddings.
- [x] **Hodge sightings.** *(Done in Milestone 6. Catching him earns a fact and the CAT entry rather than the final pudding, which is now the Aristocrat's.)*

### Hazards *(gentle, never fatal)*
- [ ] ~~**Horse-drawn carriages** run along the street and knock you back to the time machine if they hit you. The coachman shouts *"Mind yourself, Sir!"*~~ *(Not planned: it would need a carriage sprite.)*
- [x] **Chamber pots** emptied from upstairs windows, with a shouted warning first and a brief screen tint if you're hit.

---

## Milestone 3: Edutainment Trappings

The wrapping that makes it read as a real CD-ROM.

- [x] **CRT monitor effect** over the whole screen: scanlines, phosphor stripes, rounded glass and a faint flicker.
- [x] **Larger sans-serif dialogue font.**
- [x] **Fake publisher splash screen**: a spinning CD with "The Times of the World on Sunday Scholastic Supplement" (the educational arm of a made-up Sunday newspaper). A web search found no real newspaper with that name.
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
- [x] **The Aristocrat's Flattery Duel.** He boasts three times (wig, waistcoat, buckles) and you pick a reply each time. Only the measured compliment counts: too little or too much and he starts again. A Vanity Meter (★☆☆) fills as you go. Winning earns his red-heeled shoes, which let you jump higher *(at first, the 50th pudding)*.
- [x] **Johnson eats the puddings.**

### Boswell, Biographer of Everything
- [x] **From the Journal of James Boswell.** Once you've met Boswell, a parchment note on the left now and then records what you've just done: collecting a pudding, jumping, falling from a height, being caught by a chamber pot, conversing, or reading the Dictionary. It shows at most one note every 40 seconds.

### Educational Mini-Games
- [x] **Johnson's Spelling Bee** at the Bookseller's door, under the BOOKSELLER & STATIONER sign. You type five words as Johnson spelled them: MUSICK, PUBLICK, CRITICK, DOMESTICK, CHYMIST. The modern spelling gets its own correction. Finishing unlocks GRUBSTREET.
- [x] **A–Z Dictionary Dash**, started from the time machine. Collect 26 gilt letters along Fleet Street in order, against the clock, with a HUD timer. Letters with a Dictionary entry show it as you collect them. Your best time is saved.
- [x] **Pop Quiz Ambush.** Each street character may, once, stop you with *"A QUESTION, SIR!"* and a history question (at most one every 90 seconds).

### Anachronism Hunt
- [x] **Things fell out of the time machine**: a wristwatch, a ballpoint pen, a pocket calculator and sunglasses, with a Historian hint on each find and a HUD counter. *(The code is in place but the hunt stays hidden, since no sprites are planned.)*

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
- [ ] ~~**Jewel-case artwork**~~ *(Not planned. The brief stays in ART.md in case it's ever wanted.)*
- [ ] **Deploy.** *(Release is handled by the project owner.)*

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

## Milestone 7: The Real Fleet Street

- [x] **Replace the single long street with a map of Fleet Street as it was in 1775.** Temple Bar in the west, then east to the Fleet valley (Fleet Market to the north, New Bridge Street to the south) and up Ludgate Hill to St Paul's.
- [x] **Side streets and courts:** Chancery Lane, Inner Temple Lane, Fetter Lane, Whitefriars Street, Bride Lane, Shoe Lane, and Gough Square behind the north side. Each one has puddings in it. Houses are placed automatically along every street, with gaps where streets meet, and you can only walk where there are cobbles.
- [x] **Johnson's Court** is now where it should be: down a covered passage on the north side of Fleet Street. It also connects through Gough Square to Wine Office Court, where the Cheshire Cheese is. Dr Johnson stands at his door, No. 7.
- [x] **Landmarks:** St Dunstan-in-the-West with its clock and giants, St Bride's steeple, painted street-name boards on the corners, and named archways over the courts. The Historian explains St Dunstan's clock, St Bride's and No. 17 Gough Square (PRESS E TO LOOK AT).
- [x] **A compass** in the corner always points the way to Dr Johnson, along the streets rather than through the houses.
- [x] **Busier streets:** about thirty passers-by, reusing the existing sprites. Each has a remark about 1775 London, then gives directions to Johnson's Court.
- [x] **Indoors:** Dr Johnson is now at home in his parlour, through the door of No. 7 (Boswell won't let you in until he's approved you). The Cheshire Cheese can be entered from Wine Office Court, with a Landlord, customers, and one pudding on a table.
- [x] **More to go into:** the Bookseller's (the Spelling Bee moved inside, run by the Bookseller), the Grecian Coffee House, a printing house with two hand presses and cases of type, and St Bride's Church, with box pews, a pulpit and the altarpiece. Each has its own people and two puddings.
- [x] **70 puddings, 30 needed.** Boswell now asks for 30. Twenty more puddings are scattered about the side streets, Ludgate Hill and the new rooms.
- [x] **Urgent popups.** At 25 puddings (at first 30), a flashing, shaking IMPORTANT MESSAGE with a fanfare explains step by step how to find Dr Johnson (once per game). Trying his door before Boswell has presented you gives ACCESS DENIED, a buzzer, and MR BOSWELL IS BEHIND YOU. Both freeze the game, and OK stays locked for three seconds.
- [x] **Doors you can go through are unmistakable, with no signs needed.** They are flung open and blaze with light, with a lit lantern either side, a big soft glow about the doorway that stays visible from down the street, and light spilling across the cobbles. Inside, the way out stands open on to bright daylight.
- [x] **St Dunstan's** is built of real stone (`stone.png`), with pointed leaded windows, a west door, buttresses, battlements and belfry openings.
- [x] **The Old Bailey.** The Sessions House, modelled on George Dance's building of 1774, stands on Ludgate Hill at the corner of the Old Bailey: Portland stone, a rusticated ground floor with arched openings, tall windows, and a centre with pilasters and a pediment. Inside is a courtroom with the Judge's bench under the King's arms, the Sword of Justice, the dock with its spikes and mirror, the witness box and the jury box. Speak to the Judge (the Gentleman of Fashion, for the wig) to sit on the jury in the trial of Sarah Hollis (the Rotund Lady's sprite), accused of stealing six plum puddings, and give the verdict. Choosing tenpence teaches "pious perjury".
- [x] **Temple Bar** is built of `stone.png` too.
- [x] **Inside St Dunstan's.** The west door in the tower opens into the old church: stone walls, a dark timber roof, octagonal piers, pointed windows of leaded glass, box pews, the pulpit, the font, hatchments and memorials, and the Commandments under the east window. The Sexton tells you about the Great Fire, John Donne, William Tyndale and Izaak Walton.
- [x] **Walk-in doors.** Walk into a lit doorway to go through it: no PRESS E needed, in or out.
- [x] **Fix: jumping while moving.** You could not move while rising in a jump (the ground check ignored the player while going up), so holding forward and then jumping went straight up. Now you carry on forward.
- [x] **Optional art is looked for quietly**, so the installer no longer lists files that don't exist, such as the anachronism sprites.
- [x] **Doors line up with the houses.** Each door you can go through gets a house built centred on it, so it covers the door painted in the middle of `house.png`.
- [x] **St Paul's** is built of Portland stone ashlar (`stone-wall.png`), laid in courses about a yard long.
- [x] **Inside St Paul's Cathedral.** Walk in at the great west door at the top of Ludgate Hill. A vast, pale church of Portland stone: the nave lined with piers and arches under gilded saucer domes, the transepts, the dome over the crossing with Sir James Thornhill's paintings of the life of St Paul and light falling from the lantern on to a marble star, the organ on its screen, the carved stalls of the quire, and the altar in the apse. No monuments: there were none yet in 1775. A spiral stair climbs to the **Whispering Gallery**, which you can walk right round (there is a pudding on the far side). The Canon explains Wren, Thornhill, the Whispering Gallery, Father Smith's organ, Reynolds's refused offer of paintings, and Wren's epitaph.
- [x] **The clergy.** `vicar.png` (its painted-in checkerboard background removed) is used for the Vicar of St Bride's, the Vicar of St Dunstan's, and the Canon of St Paul's.
- [x] **Every pudding found.** Recovering all 50 plays a grand fanfare and a CONGRATULATIONS message, then a display of fireworks goes up over London for a minute, as at Vauxhall or Ranelagh Gardens (only seen out of doors; at most one burst a second). Afterwards the passers-by talk about the fireworks, the Rotund Lady thanks you, Dr Johnson acknowledges it before eating them (and has Boswell write it down), and the certificate becomes a **Gold Certificate of Achievement**, With Special Distinction.
- [x] **The Rotund Gentleman** stands in plain view as you set off, instead of half inside a wall, and speaks to you as you walk up: no PRESS E needed. The Rotund Lady is out of the wall too.
- [x] **50 puddings, 25 needed.** Twenty fewer, thinned from the busiest clusters on Fleet Street; every room and lane still has at least one.
- [x] **Every pudding can be found.** Each one now bobs gently in a soft golden glow that can be seen from down the street. The pudding floating high above the hops is gone, and each room has exactly one pudding, in plain sight as you come in. Every other hint from the Historian (idle, or at the time machine) says where the nearest pudding still to be found is, e.g. "in SHOE LANE" or "inside THE CHESHIRE CHEESE".
- [x] **Two compasses, and the Aristocrat's red heels.** All 50 puddings are now in the streets and rooms. A second compass, under the Dr Johnson one, always points to the nearest pudding still to be found and names the street it is in. Winning the Flattery Duel earns the Aristocrat's red-heeled shoes, which let you jump higher.
- [x] **The HUD along the top.** The pudding count and both compasses (Dr Johnson, and the nearest pudding, with where it is) sit side by side in one row of matching panels at the top of the screen. PRESS E now appears low in the middle of the screen, and the cards and toasts sit below the HUD.
- [x] **The puddings are made an objective.** As soon as the Historian has finished, the Rotund Lady walks up and tells you about her puddings unprompted, including the 25 Mr Boswell requires and the pudding compass. A NEW OBJECTIVE card then spells it out.
- [x] **The Aristocrat comes to you.** The first time you come within about 12 yards, he walks over and begins his boasting unprompted, then goes back to strolling up and down. (Anyone can now be set to approach the player like this.)
- [x] **The opening and closing stills.** Between the publisher's splash and the title screen, three captioned stills tell how it began: Mr Plunkett tells the student he is failing History; the time machine appears in the classroom; the Historian steps out and invites him to 1775. At the end, a still of the exam hall the next day, with the result, replaces the old "THE NEXT DAY…" card. Placeholder images for now; prompts for generating them are in ART.md. The intro can be skipped.
- [x] **The trial begins as you walk in** to the Old Bailey. Sarah Hollis, in the dock to the Judge's left, is charged with stealing fifty plum puddings and maliciously scattering them about Fleet Street; her defence is that a cat did it. The witness is now the Watchman.
- [x] **Night falls for the fireworks.** When every pudding is found, night falls gradually over about six seconds (the sky darkens and the fog closes in), the fireworks begin once it is dark, and afterwards day returns just as gradually.
- [x] **Fix: St Paul's.** Piers on one side were invisible; the floor flickered where two layers overlapped at the crossing; the floor and ceiling of the apse were missing.
- [x] **Fix: flashes at start-up.** The game and the pudding HUD no longer show for a moment before the installer, or between the splash and the opening story: the screen stays black until the title screen.
- [x] **More character in the opening and closing.** Mr Plunkett is drier, the Historian is in full pompous flow, and the student says as little as possible.
- [x] **Portraits for the teacher and the student** (`teacher.png`, `student.png`, white backgrounds removed) in the opening and closing dialogue.
- [x] **Street lamps.** Oil lamps on iron posts (`lantern.png`, background removed) stand along both sides of Fleet Street and Ludgate Hill, and in the lanes, courts, Gough Square and Fleet Market, each with a soft glow about the flame.
- [x] **Music for the opening and for each room.** The Handel plays from the publisher's splash onwards, including over the opening and closing stills. Indoors, each place has its own synthesised music, crossfading as you go in and out: a fiddle jig over a drone in the Cheshire Cheese, a string minuet in the Grecian, a quiet harpsichord piece in the Bookseller's and the Printer's, the *Old Hundredth* on the organ in St Bride's and St Dunstan's (and on full organ with a long echo in St Paul's), Dr Johnson's minuet in his house, and a slow processional in D minor for strings and timpani in the Old Bailey. All are balanced to the loudness of the Handel.
- [x] **The Town Crier, the Coffee House Gentleman, the Street Urchin and the Bookseller** now appear, with their own sprites. The crier stands a little way up Fleet Street, crying the news of the puddings; the Coffee House Gentleman sits in the Grecian; the Urchin is by the crates; and the Bookseller is behind his counter. The Urchin's cat is now grey and striped, like Hodge.

