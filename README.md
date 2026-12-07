# The Age of Conversation: Words, Wit, & The City (2000)

> *"By convening with Dr Johnson you will be prepared to flourish in your history exam tomorrow."*
> — The Historian

**The Age of Conversation** is a browser game built in [three.js](https://threejs.org/) that pretends to be an educational CD-ROM from the late 1990s or early 2000s. It's the sort of thing a well-meaning publisher would have shipped in a jewel case with a laminated insert and a "Ages 8+" sticker, and that a supply teacher would have loaded onto the one working computer at the back of the classroom.

It's a parody, but an affectionate one. The aim isn't a good game. The aim is to faithfully recreate the specific, earnest, slightly baffling *badness* of history edutainment from that era.

## The Premise

You are a student with a history exam **tomorrow**. A distinguished television historian has kindly brought you back to Georgian London in his **TIME MACHINE**, which is a red telephone box covered in wires and glowing blue portholes. The aim is to find **Dr Samuel Johnson**, author of *A Dictionary of the English Language*, wit, moralist, and "a Giant of his time". Somehow, talking to him will get you ready for the exam.

The Historian opens with a long monologue about coal smoke, horse manure, gilded merchants and ragged urchins. Then he tells you, in capital letters, to USE THE ARROW KEYS OR WASD KEYS TO MOVE.

From there you wander Fleet Street and meet its residents:

- **The Rotund Gentleman** points out that Fleet Street is "a peculiar place, containing many platforms that must be vaulted over therein," and teaches you to jump.
- **The Rotund Lady** made 50 splendid **plum puddings** for Dr Johnson, but "a ruinous cat" ran off with them and scattered them across town. Collecting them is your side quest. She also explains pointer lock controls in full period diction.
- **The Gentleman** would like to know your country of origin, as your dress is most peculiar.
- **The Lady** paraphrases Jane Austen about forty years early.
- **The Aristocrat** wants to tell you about his wig.

Fleet Street is laid out as it was in 1775, from Temple Bar to Ludgate Hill and St Paul's, with Chancery Lane, Fetter Lane, Whitefriars Street, Bride Lane, Shoe Lane and Fleet Market leading off it, and St Dunstan's clock and St Bride's steeple along the way. The streets are busy with passers-by, who will give you directions, and a compass in the corner always points the way to Dr Johnson. You can go inside the **Cheshire Cheese** (a low, dark chop-house with sawdust on the floor, settles, a fire and a bar), the **Bookseller's** (where the Spelling Bee is held), the **Grecian Coffee House**, a **printing house** with its hand presses, Wren's **St Bride's Church**, the old church of **St Dunstan-in-the-West**, **St Paul's Cathedral** (climb to the Whispering Gallery), and a courtroom at the **Old Bailey**, where you sit on the jury in the trial of a woman accused of stealing plum puddings. Through a narrow passage on the north side of Fleet Street, close by the Cheshire Cheese in Wine Office Court, is **Johnson's Court**. Dr Johnson is at home in his parlour at No. 7. It's guarded by **James Boswell**, who writes down everything and won't present you until you've recovered at least 25 of the 50 puddings. Once he lets you in, Dr Johnson sets you six questions on his Dictionary, using genuine definitions. Wrong answers earn a Johnsonian put-down and another try, because nobody fails an edutainment game. Then you find out who scattered the puddings, Johnson eats every one of them, and the Historian presents you with a printable **Certificate of Achievement**.

Along the way:
- **The Aristocrat** can be flattered (carefully) out of his red-heeled shoes, which let you jump higher.
- **The Bookseller** runs a spelling bee in Johnson's spellings.
- **The townsfolk** may stop you with a history question.
- **Boswell** keeps a journal of everything you do.
- **The time machine** offers an A–Z Dictionary Dash against the clock.
- **Teachers** get a printable worksheet from the title menu.

## Tone & Intent

The joke depends on keeping a few things consistent:

- **Played completely straight.** The comedy comes from earnestness, never self-awareness. Characters don't know they're in a game, and the writing never winks at the player: no meta jokes about the game, the player or the 1990s.
- **Earnest, over-written narration.** The Historian talks like the opening of a BBC documentary that has been told it is also a tutorial. Sentences pile up subordinate clauses and semicolons and then crash into instructions in ALL CAPS.
- **Tutorials disguised as dialogue.** NPCs explain game mechanics (jumping, pointer lock, the ESC key) as if they were ordinary period conversation. Nobody in 1775 finds this odd.
- **Cheerfully loose history.** The game sells itself as educational, but the period detail is a hazy mix of Georgian, Regency and Victorian-postcard England. Jane Austen gets quoted decades early. A telephone box is parked on the cobbles.
- **The full CD-ROM wrapping.** A blue "Setup" installer, a publisher splash with a spinning disc, a title menu with a README.TXT of system requirements, Options, save and continue, and "Did You Know?" fact cards.
- **Deliberately dated presentation.** The game renders at half resolution and is upscaled with pixelated filtering. All conversation happens in a Windows 98-style dialogue box, and the whole screen sits behind a CRT effect with scanlines and curved glass. Characters are flat billboard sprites that turn to face you. The houses are textured boxes. Out in the streets (and over the opening and closing stills) the music is Handel's *Arrival of the Queen of Sheba* on a loop, and every room has its own synthesised music (a fiddle jig in the tavern, a string minuet in the coffee house, the organ in the churches, a solemn processional in the court). Picking up a pudding plays a bell. The fake release year **(2000)** in the title is part of the bit.
- **Collectathon logic.** In a game nominally about the English language's greatest lexicographer, most of your time goes to jumping across wooden platforms to collect puddings, because every edutainment title of the period needed a progress bar.

When you add content, ask whether it could have appeared, unironically, on a disc given away free with a Sunday newspaper.

## Controls

| Action                  | Input                          |
| ----------------------- | ------------------------------ |
| Start                   | **New Game** or **Continue** on the title screen |
| Move                    | `W` `A` `S` `D` / Arrow keys   |
| Jump                    | `Space`                        |
| Converse                | `E` (when prompted)            |
| Johnson's Dictionary    | `J`                            |
| Mute                    | `M`                            |
| Pause                   | `Esc`                          |
| Time machine controls   | `E` behind the time machine    |
| Continue / answer       | `Space` / number keys, or click |
| Look around             | Click the game window, move mouse (pointer lock) |
| Release mouse           | `Esc`                          |

Movement is disabled until the Historian has finished his introduction. He will not be hurried.

## Running It

Requires Node.js.

```bash
npm install
npm run dev       # start the Vite dev server
npm run build     # type-check and build for production
npm run preview   # preview the production build
```

## Project Structure

```
src/
  main.ts                 Builds the scene from level data; the game loop
  levels/
    fleetStreet.ts        Platforms, all 50 pudding positions, NPCs and patrol routes
  story/
    johnsonsCourt.ts      Boswell, Dr Johnson, Hodge, the quiz and the ending
    interiors.ts          Going in and out of doors
    aristocrat.ts         The Flattery Duel
    timeMachine.ts        Time machine controls and codes
    journal.ts            From the Journal of James Boswell
    anachronisms.ts       Modern objects hidden in 1775
    arrival.ts            The time machine materialising
  minigames/              Spelling Bee, A–Z Dictionary Dash, Pop Quiz Ambush
  constants/
    dialogue.ts           All dialogue: the heart of the project
    quiz.ts               Dr Johnson's six questions (real definitions)
    dictionary.ts         21 real entries from Johnson's 1755 Dictionary
    facts.ts              "Did You Know?" facts
    gameplay.ts           Pudding totals, Boswell's demands, interaction range
    environment.ts        Street width and the shared platform list
    playerPhysics.ts      Speed, gravity, jump strength
    renderer.ts           Pixel scale for the chunky low-res look
  entities/
    character.ts          Patrolling NPC sprites that stop to converse
    streets.ts            Lays the cobbles and lines every street and court with houses
    door.ts               Street doors
    rooms.ts              Dr Johnson's parlour and the Cheshire Cheese, inside
    house.ts              A single house
    platform.ts           Textured, jumpable boxes
    plumPudding.ts        Collectible puddings
    spriteEntity.ts       Static scenery sprites (e.g. the time machine)
  audio/                  Web Audio engine, synthesised effects, harpsichord
                          minuet, text-to-speech voices
  art/
    placeholders.ts       Canvas-drawn stand-ins for art that doesn't exist yet
  ui/                     Windows 98-style windows: dialogue box, menus, installer,
                          dictionary, fact cards, hints, certificate
  physics/                Gravity, collision and camera-relative movement
  setup/                  Renderer, camera, scene, input, interactions, audio
  state/                  Game state, plus saved settings and progress (localStorage)
public/assets/            Sprites, textures, music and sound effects
```

## Status

The game can be played from start to finish: find the puddings, get past Boswell, survive Dr Johnson's examination and collect your certificate. The roadmap is in [`TASKS.md`](TASKS.md).

The game is complete. A few optional extras (four more street characters and an anachronism hunt) are coded but stay hidden, because they have no sprites and none are planned. If a sprite is ever added to `public/assets/sprites/` under the name given in [`ART.md`](ART.md), that extra switches on automatically.

Bugs are only fixed if they stop the game being played. The rest is authentic jank.

## Credits

- Music: Handel, *Entrance of the Queen of Sheba*, performed by Advent Chamber Orchestra, licensed under [CC BY-SA 3.0 US](https://creativecommons.org/licenses/by-sa/3.0/us/). Via [chosic.com](https://www.chosic.com/free-music/all/).
- Dr Johnson's house: Minuet in G major, BWV Anh. 114 (Christian Petzold, from the 1725 Notebook for Anna Magdalena Bach). Public domain.
- The churches: the *Old Hundredth* ("All people that on earth do dwell"), from the Genevan Psalter of 1551. Public domain.
- The coffee-house minuet, the study piece, the tavern jig and the court's processional are original, written for the game in period style.
- All of these are sequenced and synthesised in `src/audio/music.ts`.
- Sound effects are synthesised with the Web Audio API, apart from the pudding bell. Voices use the browser's built-in speech synthesis.
- Built with [three.js](https://threejs.org/), [TypeScript](https://www.typescriptlang.org/) and [Vite](https://vitejs.dev/).
