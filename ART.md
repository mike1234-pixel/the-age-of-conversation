# Art Briefs

All the art the game needs is done (Dr Johnson, Boswell and Hodge).

No more art is planned. These briefs are kept in case it's ever wanted: if you save a file at the path listed, the game picks it up automatically, with no code to change. Until then, the optional characters and objects below simply don't appear.

---

## House Style

Match the existing sprites in `public/assets/sprites/` (`man.png`, `aristo.png`, `rotund-man.png`, `rotund-woman.png`):

- **Photorealistic, full-length portrait** of a single figure standing on an implied floor. Head near the top edge, feet near the bottom edge, nothing cropped.
- **Costumed-actor look**: a real-looking person in period dress, like a museum reconstruction or a TV costume drama still. Not a painting, illustration or cartoon.
- **Slightly matte, felted texture** on the fabrics, as if the clothes were made of wool felt. This is most obvious on `rotund-man.png` and `rotund-woman.png`.
- **Pose**: relaxed three-quarter stance, looking towards camera or slightly off it, often with one hand on the hip. A characterful expression, never a grin.
- **Lighting**: soft, warm studio light from the front-left.
- **Background**: transparent, apart from a soft coloured glow fading out from behind the figure (a vignette halo). Sepia, warm grey or muted green.
- **Format**: PNG with transparency, **1024 × 1536** (2:3 portrait). Square **1024 × 1024** for animals.

### Prompt Template

> Photorealistic full-length studio portrait of [CHARACTER], [AGE], in authentic 1775 London dress: [COSTUME]. [POSE/PROP]. Costume-drama realism with slightly matte felted fabric textures. Soft warm studio lighting. Isolated figure on a transparent background with a soft [COLOUR] glow halo behind. Head to toe in frame, 2:3 portrait.

---

## Essential (done)

### Dr Samuel Johnson: `johnson.png`
- **Who**: lexicographer, aged 65 in 1775. Very large, heavy-set and tall, with a slight stoop.
- **Face**: heavy, scarred features (he had scrofula as a child), poor eyesight, a slightly distracted look.
- **Costume**: a plain, rather shabby suit of rusty brown cloth, ill-fitting and creased. Worsted stockings, plain buckled shoes, and a bushy grey wig that is untidy and a little too small for him.
- **Pose/prop**: holding a large leather-bound book against his chest.
- **Glow**: warm brown.
- **Reference**: Sir Joshua Reynolds' portraits of Johnson (1769 and 1775) are the definitive likeness.

### James Boswell: `boswell.png`
- **Who**: Scottish lawyer and biographer, aged 34. Medium build, round cheerful face, dark eyes and eyebrows.
- **Costume**: fashionable but not grand. A dark blue or bottle-green coat, a red or buff waistcoat, a white stock, and his own hair powdered and tied back (or a neat bag wig). White stockings, buckled shoes.
- **Pose/prop**: notebook open in one hand, quill in the other, mid-scribble, eagerly looking up.
- **Glow**: muted green.
- **Reference**: Reynolds' 1785 portrait of Boswell.

---

## Optional

### Hodge: `hodge.png` (done)
- Dr Johnson's beloved cat. Make him **black**, solid and well-fed, sitting upright and looking very pleased with himself.
- An empty oyster shell beside him, and perhaps a crumb of plum pudding.
- **Glow**: warm sepia.

### The Town Crier: `town-crier.png`
- Middle-aged, loud and red-faced. A scarlet coat with gold braid, a black tricorne hat edged in gold, white stockings and buckled shoes.
- A brass handbell raised in one hand and a proclamation scroll in the other.
- **Glow**: warm red.

### The Coffee House Gentleman: `coffee-gentleman.png`
- A thin, opinionated man of about 40. A plain grey or snuff-brown coat, a modest wig, and spectacles pushed up on his forehead.
- A folded newspaper under one arm and a small dish of coffee (no handle) in the other hand.
- **Glow**: coffee brown.

### The Bookseller: `bookseller.png`
- Elderly and stooped, with half-moon spectacles. Shirtsleeves rolled up, a long canvas apron over his waistcoat, and ink-stained fingers.
- Carrying a teetering stack of folio volumes.
- **Glow**: warm grey.

### The Street Urchin: `urchin.png`
- A child of about 10. A ragged, oversized coat with frayed cuffs, a battered cap, bare and dirty feet, and a cheeky, knowing expression.
- **Scale**: draw them the same pixel height as the adults. The game scales them down.
- **Glow**: smoky grey.

### Hackney Carriage and Horse: `carriage.png` (1536 × 1024, landscape)
- Needed for the carriage hazard. A black hackney coach with tall spoked wheels, pulled by a single brown horse, seen **side-on** and travelling left to right.
- A coachman in a caped greatcoat and hat on the box.
- Same photoreal, felted style. Transparent background with a soft grey glow.

### Anachronisms: `anachronism-wristwatch.png`, `anachronism-pen.png`, `anachronism-calculator.png`, `anachronism-sunglasses.png` (512 × 512)
- Four modern objects for the anachronism hunt: a wristwatch, a ballpoint pen, a pocket calculator and a pair of sunglasses.
- Each one is a single photorealistic object lying on its own, as if dropped. Use the same soft studio light, with a transparent background and a faint warm glow.
- They're drawn small in the game, so keep each object large and clear in the frame.

---

## Packaging

### Jewel Case Front Cover: `docs/jewel-case.png` (1200 × 1200)
- The front insert of a 2000 CD-ROM jewel case, for the README and the repository's social preview image.
- **Title**, in the same orange-to-red WordArt as the title screen: *The Age of Conversation*, with *Words, Wit, & The City* underneath.
- **Image**: a photorealistic collage in the same style as the sprites. Dr Johnson in the centre holding his Dictionary, the Historian and the time machine to one side, Fleet Street and the dome of St Paul's behind, and a plum pudding in the foreground.
- **Badges and small print**:
  - a starburst reading "Over 40 Dictionary Words!"
  - "Ages 8 and up" and "Windows® 95 CD-ROM" in a strip along the bottom
  - the Times of the World on Sunday Scholastic Supplement logo (a rainbow compact disc)
- Played straight: it should look like something a parent would buy in good faith.

## The opening and closing stills

Four pictures, shown full screen with a slow zoom and captions, like the cutscenes of a CD-ROM from around 2000. They replace the placeholders in `public/assets/story/`, with the same file names. *(Done: generated with Gemini as one picture in four quarters, kept in `art-source/story-stills-gemini.png`, then split, with the labels trimmed off.)* Make them **landscape, 1536×1024** (ChatGPT's landscape size). The edges may be cropped a little on narrow screens, so keep the important things near the middle.

The same teenage boy appears in three of them, so describe him the same way each time. Keep him and the classroom ordinary and present-day, so the contrast with 1775 is clear. Use this style line in each prompt, to match the game's realistic, painted look:

> *Style: realistic digital painting, soft natural light, slightly painterly, like a still from an educational CD-ROM of around 2000. No text or captions in the image.*

**`intro-1.png`: the classroom.**
> A present-day secondary school history classroom on a grey afternoon. A stern male teacher in his fifties, in a tweed jacket and tie, stands beside the desk of a teenage boy (about 15, untidy brown hair, school uniform with a loosened tie), holding a marked essay covered in red ink. The boy looks down at it, dismayed. A blackboard behind reads nothing legible; a poster of an 18th-century London street is on the wall. Other pupils are packing their bags. *Style: …*

**`intro-2.png`: the time machine appears.**
> The same classroom, now empty except for the same teenage boy, who has leapt back from his desk in astonishment, chair tipping over. Beside the blackboard, a red British telephone box covered in brass pipes, cables and glowing blue lights is materialising in a burst of white light and swirling sparks. Papers are blowing about. *Style: …*

**`intro-3.png`: the Historian.**
> The same classroom. The door of the red telephone box time machine (brass pipes, cables, glowing blue lights) stands open, and a distinguished white-haired man in his sixties, in a grey suit and tie (a television historian), steps out and holds out his hand to the same teenage boy, beckoning him to come along. The boy hesitates, wide-eyed. Warm light spills from inside the box. *Style: …*

**`ending.png`: the next day.**
> A school exam hall the next morning, rows of desks. The same teenage boy stands up from his desk, punching the air in triumph, holding his marked exam paper with a large red grade circled at the top. Classmates turn to look; the same stern teacher in the tweed jacket, standing nearby, looks astonished but pleased. *Style: …*

The Historian should look like `assets/sprites/historian.png`, and the time machine like `assets/sprites/time-machine.png`. If ChatGPT accepts reference images, attach those two.

