/** Writing for the Milestone 5 extras. All played straight. */

// ── The Aristocrat's Flattery Duel ───────────────────────

export interface FlatteryRound {
  boast: string
  /** Replies, in the order shown */
  replies: { text: string; result: "right" | "tooLittle" | "tooMuch" }[]
}

export const flattery = {
  offer: "Well, Sir? Have you nothing to say about my appearance?",
  offerOptions: ["Pay him a compliment", "Take your leave"],
  leave: "Then I shall continue to wait for a gentleman of discernment.",
  rounds: [
    {
      boast:
        "Observe my wig, Sir. Forty guineas, and powdered every morning with the finest starch in London.",
      replies: [
        { text: "It is a wig.", result: "tooLittle" },
        { text: "A very handsome wig, Sir. It does you great credit.", result: "right" },
        { text: "Sir, I am overcome! I must sit down! Fetch me a physician!", result: "tooMuch" },
      ],
    },
    {
      boast:
        "And my waistcoat, Sir. Embroidered by the finest silk weavers of Spitalfields.",
      replies: [
        { text: "I would give everything I own merely to touch the hem of it.", result: "tooMuch" },
        { text: "The embroidery is exquisite, Sir. Spitalfields at its very best.", result: "right" },
        { text: "My uncle has one rather like it.", result: "tooLittle" },
      ],
    },
    {
      boast: "And my buckles, Sir. Solid silver, polished each morning by my man.",
      replies: [
        { text: "They catch the light most handsomely, Sir.", result: "right" },
        { text: "Mine are pewter, but they keep my shoes on.", result: "tooLittle" },
        { text: "The sun itself must be jealous of them, Sir.", result: "tooMuch" },
      ],
    },
  ] satisfies FlatteryRound[],
  responses: {
    right: ["Just so, Sir. Just so.", "You have a discerning eye, Sir.", "Quite correct."],
    tooLittle: "Is that all, Sir? I have been insulted by better men than you. Let us begin again.",
    tooMuch: "You mock me, Sir. I know flattery when I hear it. Let us begin again.",
  },
  victory: [
    "At last! A gentleman of taste in Fleet Street!",
    "Pray accept a pair of my RED-HEELED SHOES as a token of my esteem, Sir. Only gentlemen of the very first fashion wear red heels. You will find they put a spring in your step.",
    "Do try them, Sir. PRESS SPACEBAR TO JUMP, and you will find you leap a good deal higher than before.",
  ],
  afterwards: [
    "Ah, my discerning friend. I see you are wearing the red heels. They become you, Sir. Do look at my buckles again. Take as long as you like.",
  ],
}

/** Shown in the corner as the Vanity Meter fills */
export const vanityMeter = (filled: number, total: number): string =>
  `Vanity: ${"★".repeat(filled)}${"☆".repeat(total - filled)}`

// ── Johnson's Spelling Bee ───────────────────────────────

export interface SpellingWord {
  /** The word as the player is asked it */
  modern: string
  /** Johnson's spelling */
  johnson: string
}

export const spellingBee = {
  shopName: "the Bookseller's",
  speaker: "The Bookseller",
  greeting: [
    "Good day to you, Sir, and welcome. Every book in this shop is spelled according to Dr Johnson's Dictionary, and so, I trust, are my customers.",
  ],
  offer: "Would you care to test your spelling, Sir? I shall give you five words.",
  offerOptions: ["Test my spelling", "Leave the shop"],
  leave: "Good day, Sir. Mind the step.",
  instructions:
    "Spell each word as it appears in Dr Johnson's Dictionary. TYPE YOUR ANSWER and PRESS ENTER.",
  words: [
    { modern: "MUSIC", johnson: "MUSICK" },
    { modern: "PUBLIC", johnson: "PUBLICK" },
    { modern: "CRITIC", johnson: "CRITICK" },
    { modern: "DOMESTIC", johnson: "DOMESTICK" },
    { modern: "CHEMIST", johnson: "CHYMIST" },
  ] satisfies SpellingWord[],
  ask: (word: string, n: number, total: number) =>
    `Word ${n} of ${total}. How does Dr Johnson spell ${word}?`,
  correct: "Quite right, Sir.",
  modernSpelling: (johnson: string) =>
    `No, Sir! That is a careless abbreviation. In Dr Johnson's Dictionary it is ${johnson}.`,
  wrong: (johnson: string) => `No, Sir. Dr Johnson spells it ${johnson}.`,
  result: (score: number, total: number) =>
    score === total
      ? `${score} out of ${total}, Sir! You spell like a lexicographer.`
      : score >= total - 2
        ? `${score} out of ${total}, Sir. Very creditable.`
        : `${score} out of ${total}, Sir. I recommend a careful study of the Dictionary.`,
  note: "Dr Johnson wrote 'k' at the end of words such as 'musick' and 'publick'. Later dictionaries dropped it.",
}

// ── Pop Quiz Ambush ──────────────────────────────────────

export interface PopQuestion {
  question: string
  options: string[]
  answer: number
}

export const popQuiz = {
  opening: "A QUESTION, SIR!",
  correct: "Quite right, Sir! Good day to you.",
  wrong: (answer: string) => `No, Sir! The answer is ${answer}. Good day to you.`,
  questions: [
    {
      question: "In what year did the Great Fire of London take place?",
      options: ["1066", "1666", "1766"],
      answer: 1,
    },
    {
      question: "Who designed St Paul's Cathedral?",
      options: ["Sir Christopher Wren", "Inigo Jones", "Dr Johnson"],
      answer: 0,
    },
    {
      question: "Who is King of Great Britain?",
      options: ["Henry VIII", "George III", "Charles II"],
      answer: 1,
    },
    {
      question: "From which river does Fleet Street take its name?",
      options: ["The Thames", "The Tyburn", "The Fleet"],
      answer: 2,
    },
    {
      question: "What are the coffee houses of London sometimes called?",
      options: ["Penny universities", "Bean parlours", "Houses of Commons"],
      answer: 0,
    },
    {
      question: "Who follows Dr Johnson about, writing down everything he says?",
      options: ["Mr Garrick", "Mr Boswell", "Mr Reynolds"],
      answer: 1,
    },
    {
      question: "Which gateway marks the western boundary of the City of London?",
      options: ["Temple Bar", "Marble Arch", "Ludgate"],
      answer: 0,
    },
  ] satisfies PopQuestion[],
}

// ── From the Journal of James Boswell ────────────────────

export type JournalEvent = "pudding" | "jump" | "fall" | "splash" | "conversation" | "dictionary"

export const journal: Record<JournalEvent, string[]> = {
  pudding: [
    "The young gentleman stooped to recover a plum pudding from the street, and bore it away with an air of quiet triumph.",
    "Another pudding recovered. I observed that he did not eat it, which I record to his credit.",
    "He found a pudding where no pudding ought to be. London is full of surprises.",
  ],
  jump: [
    "He leapt upon a wooden platform with surprising agility, to the evident displeasure of its owner.",
    "The young gentleman is much given to jumping. I cannot account for it.",
  ],
  fall: [
    "He then fell from a considerable height, and rose again with uncommon dignity.",
    "A fall, and a heavy one. He brushed himself down and said nothing. I admired him for it.",
  ],
  splash: [
    "A chamber pot was emptied from an upper window, and the young gentleman received the greater part of it. He bore the misfortune with philosophy.",
  ],
  conversation: [
    "He conversed with one of the inhabitants of Fleet Street. I have recorded every word.",
    "Another conversation. The young gentleman listens more than he speaks, which is a rare quality in London.",
  ],
  dictionary: [
    "He was observed consulting Dr Johnson's Dictionary in the open street, which I take to be a most hopeful sign.",
  ],
}

// ── The Time Machine ─────────────────────────────────────

export const timeMachine = {
  name: "the Time Machine",
  speaker: "TIME MACHINE CONTROLS",
  prompt: "Please select a function.",
  options: [
    "Consult the Historian",
    "Save your progress",
    "Begin the A–Z Dictionary Dash",
    "Enter a code",
    "Return to the present (main menu)",
    "Step outside",
  ],
  saved: "Your progress has been saved.",
  codePrompt: "Please type a code and PRESS ENTER.",
  codeAccepted: (description: string) => `Code accepted: ${description}.`,
  codeRejected: "Code not recognised.",
  returnConfirm: "Return to the present? Your progress will be saved.",
  returnOptions: ["Return to the present", "Stay in 1775"],
}

// ── A–Z Dictionary Dash ──────────────────────────────────

export const dictionaryDash = {
  intro: [
    "The A–Z DICTIONARY DASH! Dr Johnson's Dictionary runs from A to Z, and so shall you.",
    "Letters of the alphabet have been placed along Fleet Street. Collect them IN ALPHABETICAL ORDER, as quickly as you can.",
  ],
  ready: "Are you ready?",
  readyOptions: ["Begin!", "Not yet"],
  finished: (time: string, best: string | null, isBest: boolean) =>
    [
      `You completed the Dictionary Dash in ${time}.`,
      isBest ? "That is a new best time!" : `Your best time is ${best}.`,
      "Dr Johnson took rather longer: about nine years.",
    ],
  letterCard: (letter: string, word: string, definition: string) =>
    `${letter} is for ${word.toUpperCase()}: ${definition}`,
}

// ── Anachronism hunt ─────────────────────────────────────

export interface Anachronism {
  id: string
  name: string
  sprite: string
  position: { x: number; y: number; z: number }
}

export const anachronisms: Anachronism[] = [
  {
    id: "wristwatch",
    name: "a wristwatch",
    sprite: "assets/sprites/anachronism-wristwatch.png",
    position: { x: -7, y: 1, z: -58 },
  },
  {
    id: "pen",
    name: "a ballpoint pen",
    sprite: "assets/sprites/anachronism-pen.png",
    position: { x: 6, y: 4, z: -88 },
  },
  {
    id: "calculator",
    name: "a pocket calculator",
    sprite: "assets/sprites/anachronism-calculator.png",
    position: { x: -5, y: 2.5, z: -100 },
  },
  {
    id: "sunglasses",
    name: "a pair of sunglasses",
    sprite: "assets/sprites/anachronism-sunglasses.png",
    position: { x: 3, y: 1, z: 22 },
  },
]

export const anachronismFound = (name: string) =>
  `That is ${name}! That does not belong in 1775! Can YOU spot any more?`

// ── Codes, entered at the time machine ───────────────────

export const cheats: Record<string, string> = {
  HARMLESSDRUDGE: "every entry in Johnson's Dictionary",
  HODGE: "Hodge everywhere",
  MUSICK: "harpsichord music",
  PUDDINGTIME: "every plum pudding",
}

// ── Hodge sightings ──────────────────────────────────────

export const hodgeCaught = {
  fact: "You caught Hodge! Dr Johnson bought oysters for Hodge himself, so that his servants would not come to resent the trouble of the cat.",
}

// ── Desktop-only notice ──────────────────────────────────

export const desktopNotice = {
  title: "The Age of Conversation",
  text: "The Age of Conversation requires a keyboard and mouse.",
  button: "Continue Anyway",
}

// ── Urgent alerts ────────────────────────────────────────

export const alerts = {
  enoughPuddings: (required: number) => ({
    title: "IMPORTANT MESSAGE",
    sound: "success" as const,
    heading: `Congratulations! You have collected ${required} plum puddings!`,
    body: [
      "You now have enough PLUM PUDDINGS to be presented to DR SAMUEL JOHNSON. You must find him at once.",
      "HOW TO FIND DR JOHNSON:",
      [
        "Return to FLEET STREET.",
        "Walk towards ST PAUL'S CATHEDRAL and look on your LEFT for a narrow passage with the sign JOHNSON'S COURT. It is between the BOOKSELLER'S and the CHESHIRE CHEESE.",
        "Go through the passage into the court and PRESS E TO CONVERSE with MR BOSWELL.",
        "Then walk in at the green door of No. 7, into DR JOHNSON'S HOUSE.",
      ],
      "If you lose your way, follow the COMPASS in the corner of the screen. You may continue to collect puddings if you wish.",
    ],
  }),
  allPuddings: (total: number) => ({
    title: "CONGRATULATIONS",
    sound: "grand" as const,
    heading: `You have recovered all ${total} plum puddings!`,
    body: [
      "Every last one of Dr Johnson's PLUM PUDDINGS has been recovered from the streets of London. Not one has been left behind.",
      "In honour of this remarkable achievement, night will fall, and a display of FIREWORKS will be given over the City, such as may be seen at the pleasure gardens of Vauxhall and Ranelagh. Go out of doors and LOOK UP!",
      "Your Certificate of Achievement will be awarded WITH SPECIAL DISTINCTION.",
    ],
    footer: "★ ALL PLUM PUDDINGS RECOVERED ★",
  }),
  boswellFirst: (count: number, required: number) => ({
    title: "ACCESS DENIED",
    sound: "fail" as const,
    heading: "You must speak to Mr Boswell first!",
    body: [
      "Dr Johnson does not receive visitors unannounced. MR BOSWELL must present you.",
      "TURN AROUND and PRESS E TO CONVERSE with MR BOSWELL.",
      count >= required
        ? `You have ${count} PLUM PUDDINGS, which is enough.`
        : `He will not present you until you have collected at least ${required} PLUM PUDDINGS. You have ${count}.`,
    ],
    footer: "▼ MR BOSWELL IS BEHIND YOU ▼",
  }),
}
