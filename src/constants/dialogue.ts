import { PUDDINGS_REQUIRED, PUDDINGS_TOTAL } from "./gameplay"

export const dialogue = {
  historian: [
    "Welcome! To The City of London. The year is 1775, a time when the streets are alive with the cacophony of horse-drawn carriages, the clatter of wooden carts, and the ceaseless murmur of commerce that has for centuries defined this proud metropolis.",
    "Here, within these ancient walls and narrow, winding lanes, the pulse of empire beats relentlessly, for London is no mere city—it is the beating heart of a nation whose influence stretches from the fog-bound banks of the Thames to the farthest reaches of the known world.",
    "Look around you and behold a panorama of contradictions: wealth and squalor intertwined, gilded merchants rubbing shoulders with ragged urchins; opulent townhouses rising proudly beside dilapidated tenements;",
    "the air thick with the scent of coal smoke, horse manure, and the tang of the river, which has carried the detritus of centuries upon its murky waters.",
    "And yet, despite the grime and the tumult, there is an elegance here, a grandeur that speaks to centuries of tradition, pageantry, and the unyielding assertion of English identity.",
    "But this is not the reason we have made this perilous journey in my TIME MACHINE. Our purpose is to find the esteemed Dr Johnson, known for his sharp wit, moral seriousness, and intellectual rigor.",
    "He is the creator of the first Dictionary of the English Language. A Giant of his time. By convening with Dr Johnson you will be prepared to flourish in your history exam tomorrow.",
    "Welcome to The Age of Conversation: Words, Wit & The City.",
    "Should you wish to converse with the inhabitants of this fair city, simply approach them and PRESS E TO CONVERSE.",
    "Should you lose your way, consult the COMPASS in the corner of the screen. It will always point you towards Dr Johnson.",
    "Now go out and seek the acclaimed Dr, by USING THE ARROW KEYS OR WASD KEYS TO MOVE.",
  ],
  historianHints: {
    searching: [
      "Have you thought to look upon the market stalls and crates? Puddings may be found in the most elevated of places.",
      "Remember, you may PRESS SPACEBAR TO JUMP. The higher platforms often reward the persistent.",
      "The good people of Fleet Street are a fount of knowledge. Approach them and PRESS E TO CONVERSE.",
      "Have you looked behind my TIME MACHINE? It is very easily overlooked.",
      "Johnson's Dictionary grows as you explore. PRESS J TO READ IT at any time.",
      "Fleet Street has many lanes and courts leading off it. Puddings may be found in any of them.",
      "Should you lose your way, the COMPASS in the corner of the screen will always point you towards Dr Johnson.",
      "The second COMPASS, beneath the first, always points to the nearest PLUM PUDDING still to be found.",
    ],
    ready: [
      "You have recovered enough puddings! Make haste to JOHNSON'S COURT, through the narrow passage on the left-hand side of Fleet Street, a little beyond the bookseller's, and speak to Mr Boswell.",
    ],
    approved: [
      "Mr Boswell has granted you an audience. Dr Johnson awaits you inside his house, No. 7 JOHNSON'S COURT.",
    ],
  },
  /** Where the nearest pudding still to be found is */
  historianPuddingHint: (where: string, remaining: number) =>
    `I am reliably informed that a PLUM PUDDING is still to be found ${where}. ${
      remaining === 1 ? "It is the very last one!" : `${remaining} remain to be recovered.`
    }`,
  /** Shown as a card once the Rotund Lady has told you about her puddings */
  puddingObjective: (total: number, required: number) =>
    `Find Dr Johnson's ${total} PLUM PUDDINGS, scattered all over London. Collect at least ${required} so that Mr Boswell will present you to the Doctor. The PUDDING COMPASS at the top of the screen points to the nearest one.`,
  historianReminder: [
    "Dr Johnson resides in JOHNSON'S COURT, through a narrow passage on the left-hand side of Fleet Street. It may also be reached by way of Wine Office Court, beside the Cheshire Cheese. Go forth! The examination waits for no man.",
  ],
  // Each NPC has a list of conversations. Talking to them again moves on to
  // the next one, and the last one repeats.
  man: [
    ["Sir! Might I ask your country of origin? For your dress is most peculiar."],
    [
      "I am told Dr Johnson takes his dinner at the Cheshire Cheese, in Wine Office Court. Though I confess I have never seen him there myself.",
    ],
  ],
  woman: [
    [
      "It is a truth universally acknowledged that a woman of my standing need not chase fortune; rather, fortune must bend itself most courteously in my direction.",
    ],
    [
      "Pray do not detain me, Sir. I am expected at a card party in Mayfair, and fortune is notoriously impatient.",
    ],
  ],
  rotundMan: [
    [
      "Good morning to you sir! Fleet Street is a peculiar place, containing many platforms that must be vaulted over therein. You may PRESS SPACEBAR TO JUMP over such hurdles, should they be a cause of nuisance. Why don't you give it a try?",
    ],
    [
      "The higher platforms are best reached with a running leap, Sir. I should demonstrate, but I have very recently dined.",
    ],
  ],
  rotundWoman: {
    first: [
      "Good morning Sir. With great care, I assembled 50 splendid PLUM PUDDINGS for The Esteemed Lexicographer, Dr Johnson, but a ruinous cat ran off with them and scattered them all over town! Please help me find them Sir.",
      `Mr Boswell, who keeps the Doctor's door, will not present anybody to him without at least ${PUDDINGS_REQUIRED} of them. And the COMPASS in the corner, beside the Doctor's, will lead you to the nearest one.`,
      "Pray, observe your surroundings by ENABLING POINTER LOCK CONTROLS, simply CLICK ON THE GAME WINDOW and MOVE YOUR MOUSE. And permit me to offer a word of counsel Sir, you can PRESS THE ESC KEY TO DISABLE POINTER LOCK CONTROLS.",
    ],
    progress: (count: number) =>
      count >= PUDDINGS_TOTAL
        ? [
            `ALL ${PUDDINGS_TOTAL} of my puddings, Sir! Every single one! I never thought to see them all again.`,
            "You have a true eye for a pudding, Sir. I shall tell everybody in Fleet Street. Now make haste to JOHNSON'S COURT, before the Doctor's dinner goes cold.",
          ]
        : count >= PUDDINGS_REQUIRED
        ? [
            `${count} puddings! The Doctor will be in raptures, Sir. You will find him at JOHNSON'S COURT, through the passage on the left-hand side of Fleet Street. Mind Mr Boswell; he writes everything down.`,
          ]
        : [
            `You have found ${count} of my puddings, Sir. I am told Mr Boswell will not admit anybody to the Doctor with fewer than ${PUDDINGS_REQUIRED}. He is a most particular gentleman.`,
          ],
  },
  aristo: [
    [
      "My wig gleams with peerless perfection, my waistcoat radiates unblemished splendor — yet one triumph eludes me: a rival bold enough to recognize, and meek enough to bow before, the full, blinding majesty of my elegance.",
    ],
    [
      "You again, Sir. Have you come at last to bow? No? Then pray stand aside, for you are blocking the light from my buckles.",
    ],
  ],
  townCrier: [
    [
      "OYEZ! OYEZ! OYEZ!",
      "Be it known that a quantity of PLUM PUDDINGS, the property of Dr Samuel Johnson, has been scattered about Fleet Street by a cat! Any person finding the same is to deliver them to Mr James Boswell at JOHNSON'S COURT!",
      "GOD SAVE KING GEORGE!",
    ],
    ["OYEZ! Further news from the American colonies is expected by the next packet ship! GOD SAVE KING GEORGE!"],
  ],
  coffeeGentleman: [
    [
      "Good day, Sir. I have just come from the coffee house, where for a single penny a man may sit all day, read every newspaper in London, and argue with strangers about the American colonies.",
      "They call the coffee houses PENNY UNIVERSITIES, Sir, for a man may learn more there in an afternoon than in a year at Oxford. Though I should not say so to Dr Johnson. He was at Oxford himself, until his money ran out.",
    ],
    ["The coffee itself is dreadful, Sir. Nobody goes for the coffee."],
  ],
  bookseller: [
    [
      "Dr Johnson's Dictionary, Sir? Two great folio volumes, and very heavy. It was published in 1755 by a company of London booksellers, who paid the Doctor fifteen hundred and seventy-five pounds for his labours.",
      "There is also a cheaper abridged edition, for gentlemen of slighter means. Or slighter arms.",
    ],
    [
      "Before the Dictionary, Sir, a gentleman might spell a word however he pleased. Some of them still do.",
    ],
  ],
  urchin: [
    [
      "Puddings, mister? I seen that cat. Black as a chimney and twice as fat. Went up over the crates and the market stalls, it did, and dropped 'em everywhere.",
      "And there's some behind that red cupboard you come out of. Nobody ever looks behind them.",
    ],
    ["I ain't seen nothing else, mister. Honest."],
  ],
  chamberPotWarning: "MIND YOUR HEADS BELOW!",

  boswell: {
    introduction: [
      "James Boswell, Esquire, of Auchinleck, at your service. I am the particular friend of Dr Johnson, and I write down EVERYTHING he says. Everything, Sir.",
      "When first I met the Doctor, I said to him: 'Mr Johnson, I do indeed come from Scotland, but I cannot help it.' And he replied: 'That, Sir, I find, is what a very great many of your countrymen cannot help.'",
      "I wrote it down at once. It was the proudest moment of my life.",
    ],
    refusal: (count: number) => [
      "You wish to converse with the Doctor? Impossible, Sir! The Doctor does not receive visitors who arrive empty-handed.",
      `I am told a great quantity of PLUM PUDDINGS, intended for the Doctor, has been scattered about Fleet Street by some ruinous animal. Return with at least ${PUDDINGS_REQUIRED} and I shall present you.`,
      `You presently have ${count}. I have written that down.`,
    ],
    approval: (count: number) => [
      `${count} puddings! Upon my word, Sir. The Doctor's appetite is equal to the task, I assure you.`,
      "The Doctor is at home, Sir. Pray, go in at the door of No. 7, and PRESS E TO CONVERSE with him. Do not interrupt him. Do not contradict him. And mind the cat.",
    ],
    reminder: [
      "The Doctor awaits you within, Sir. I shall be listening at the door. And writing.",
    ],
    doorRefusal:
      "SIR! You may not enter the Doctor's house unannounced! Kindly speak to ME first. I am standing just here. Writing.",
    intercept:
      "SIR! You may not approach the Doctor unannounced! Kindly speak to ME first. I am just outside the arch. Writing.",
  },

  johnson: {
    greeting: [
      "Sir, I perceive by your dress that you are either a foreigner or a lunatic. Boswell tells me you have brought puddings, so I shall assume the former.",
      "Sit, Sir, sit. This is the Age of Conversation, and I am its most ferocious practitioner.",
    ],
    openingQuestion: "Now, Sir. What business brings you to Johnson's Court?",
    openingOptions: [
      {
        option: "I'm here to revise for my history exam.",
        replies: [
          "An examination! Then I shall examine you, Sir. Nothing so concentrates the mind as the prospect of being found wanting.",
        ],
      },
      {
        option: "Have you seen a cat? A ruinous one?",
        replies: [
          "A cat? You mean Hodge. Hodge is a very fine cat, a very fine cat indeed.",
          "I buy his oysters myself, Sir, lest the servants take against him for the trouble. Ruinous? Never. Now, to business.",
        ],
      },
      {
        option: "What's a dictionary?",
        replies: [
          "Sir, a dictionary is a book of words, each of them defined, and some of them defined with prejudice. I wrote one. It is very large. You may have seen it propping open a door.",
        ],
      },
    ],
    quizIntro: [
      "Now, Sir. I shall put to you six questions. Answer well, and you shall flourish in your examination.",
      "Answer ill, and I shall say something cutting, and Boswell shall write it down. PRESS THE NUMBER KEYS OR CLICK to give your answer.",
    ],
    correct: [
      "Just so, Sir.",
      "Right, Sir. You are not so dull as you look.",
      "Correct! Boswell, note that the foreigner was correct.",
      "Very good, Sir. Very good.",
    ],
    putDowns: [
      "Sir, you have answered with all the confidence of ignorance, and none of its charm. Again.",
      "Wrong, Sir. Boswell, write that down. Again.",
      "Sir, I have found you a question; I am not obliged to find you an understanding. Try once more.",
      "No, Sir. Even the French Academy might have managed that, given forty years. Again.",
      "Sir, a man who answers thus would answer anything. Again, and with less invention.",
    ],
    puddingsDemand: "Enough. You have earned your examination. Now, Sir. THE PUDDINGS.",
    /** Said only to a visitor who has brought every last pudding */
    allPuddings: (total: number) => [
      `Upon my word. ${total}. Every pudding that was lost, Sir, recovered and returned. Not one missing.`,
      "Sir, most men begin a task with vigour and abandon it with relief. I spent nine years upon my Dictionary, and I know what it is to finish a thing. You have finished this one.",
      "Mr Boswell! Write this down. Write that the young gentleman did his work completely. It is the rarest thing in London.",
    ],
    puddingsEating: "Dr Johnson is eating the puddings. Please wait...",
    puddingsEaten: [
      "Ah. Excellent puddings. A man seldom thinks with more earnestness of anything than he does of his dinner.",
      "But tell me, Sir: how came they to be scattered about Fleet Street in the first place?",
      "...",
      "HODGE.",
    ],
    farewell: [
      "Hodge, you rogue. You shall have no oysters this week. Well. Perhaps a few.",
      "Farewell, Sir. You have conversed tolerably. Go and pass your examination, and when a man is tired of London, Sir, tell him to come and find me.",
    ],
  },

  historianEnding: [
    "Well! WELL! My dear fellow, you have done it. You have actually done it. I have parked the time machine just around the corner, and not one person in London has noticed, which tells you everything you need to know about the eighteenth century.",
    "When I found you, you had eight words on Samuel Johnson. EIGHT. Tonight you have conversed with the man himself, recovered his puddings, and learned that a lexicographer is a harmless drudge. That is not feeble. No. That is REMARKABLE.",
    "You see? The BRAAIIN. It is a MUSCLE, and tonight you have USED it. Now don't you DARE let it go flabby.",
    "And now, before we return to the present, your CERTIFICATE OF ACHIEVEMENT, which, for once, you have thoroughly deserved.",
  ],
  namePrompt:
    "Your name, please, exactly as you would like it to appear on your Certificate of Achievement. Do try to spell it correctly. Dr Johnson would insist.",
}
