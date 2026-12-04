export interface DictionaryEntry {
  word: string
  /** Johnson's own abbreviations: n.s. (noun substantive), adj. (adjective) */
  partOfSpeech: string
  /** Johnson's definition, in his spelling */
  definition: string
  note?: string
}

// Definitions are quoted from Johnson's Dictionary (1755)
export const dictionaryEntries: DictionaryEntry[] = [
  {
    word: "Cat",
    partOfSpeech: "n.s.",
    definition:
      "A domestick animal that catches mice, commonly reckoned by naturalists the lowest order of the leonine species.",
  },
  {
    word: "Coffeehouse",
    partOfSpeech: "n.s.",
    definition:
      "A house of entertainment where coffee is sold, and the guests are supplied with news papers.",
  },
  {
    word: "Cough",
    partOfSpeech: "n.s.",
    definition: "A convulsion of the lungs, vellicated by some sharp serosity.",
  },
  {
    word: "Dull",
    partOfSpeech: "adj.",
    definition: "Not exhilaterating; not delightful; as, to make dictionaries is dull work.",
    note: "'Exhilaterating' is Johnson's own spelling.",
  },
  {
    word: "Excise",
    partOfSpeech: "n.s.",
    definition:
      "A hateful tax levied upon commodities, and adjudged not by the common judges of property, but wretches hired by those to whom excise is paid.",
    note: "Johnson's father, a bookseller, had once been in trouble with the excise officers.",
  },
  {
    word: "Fun",
    partOfSpeech: "n.s.",
    definition: "Sport; high merriment; frolicksome delight. A low cant word.",
  },
  {
    word: "Grubstreet",
    partOfSpeech: "n.s.",
    definition:
      "Originally the name of a street near Moorfields in London, much inhabited by writers of small histories, dictionaries, and temporary poems; whence any mean production is called grubstreet.",
  },
  {
    word: "Lexicographer",
    partOfSpeech: "n.s.",
    definition:
      "A writer of dictionaries; a harmless drudge, that busies himself in tracing the original, and detailing the signification of words.",
  },
  {
    word: "Luncheon",
    partOfSpeech: "n.s.",
    definition: "As much food as one's hand can hold.",
  },
  {
    word: "Monsieur",
    partOfSpeech: "n.s.",
    definition: "A term of reproach for a Frenchman.",
  },
  {
    word: "Network",
    partOfSpeech: "n.s.",
    definition:
      "Any thing reticulated or decussated, at equal distances, with interstices between the intersections.",
  },
  {
    word: "Oats",
    partOfSpeech: "n.s.",
    definition:
      "A grain, which in England is generally given to horses, but in Scotland supports the people.",
  },
  {
    word: "Pastern",
    partOfSpeech: "n.s.",
    definition: "The knee of an horse.",
    note: "This is wrong: the pastern is part of a horse's foot. When a lady asked Johnson how he came to make the mistake, he replied: 'Ignorance, madam, pure ignorance.'",
  },
  {
    word: "Patron",
    partOfSpeech: "n.s.",
    definition:
      "One who countenances, supports or protects. Commonly a wretch who supports with insolence, and is paid with flattery.",
  },
  {
    word: "Pension",
    partOfSpeech: "n.s.",
    definition:
      "An allowance made to any one without an equivalent. In England it is generally understood to mean pay given to a state hireling for treason to his country.",
    note: "In 1762 Johnson himself accepted a pension of £300 a year from King George III.",
  },
  {
    word: "Pudding",
    partOfSpeech: "n.s.",
    definition:
      "A kind of food very variously compounded, but generally made of meal, milk, and eggs.",
  },
  {
    word: "Stockjobber",
    partOfSpeech: "n.s.",
    definition: "A low wretch who gets money by buying and selling shares in the funds.",
  },
  {
    word: "Tea",
    partOfSpeech: "n.s.",
    definition: "A Chinese plant, of which the infusion has lately been much drunk in Europe.",
    note: "Johnson was a famous tea drinker, and once described himself as 'a hardened and shameless tea-drinker'.",
  },
  {
    word: "Tory",
    partOfSpeech: "n.s.",
    definition:
      "One who adheres to the ancient constitution of the state, and the apostolical hierarchy of the church of England, opposed to a whig.",
    note: "Johnson was a Tory.",
  },
  {
    word: "Uxorious",
    partOfSpeech: "adj.",
    definition: "Submissively fond of a wife; infected with connubial dotage.",
  },
  {
    word: "Whig",
    partOfSpeech: "n.s.",
    definition: "The name of a faction.",
    note: "Johnson, a Tory, had little patience with Whigs. He once remarked that 'the first Whig was the Devil.'",
  },
]

/** Conversing with these characters unlocks a word */
export const conversationUnlocks: Record<string, string> = {
  "the Historian": "Lexicographer",
  "the Rotund Gentleman": "Luncheon",
  "the Rotund Lady": "Pudding",
  "the Gentleman": "Monsieur",
  "the Lady": "Tea",
  "the Aristocrat": "Patron",
  "Mr Boswell": "Oats",
  "Dr Johnson": "Dull",
  "the Town Crier": "Tory",
  "the Coffee House Gentleman": "Coffeehouse",
  "the Bookseller": "Grubstreet",
  "the Street Urchin": "Fun",
}

/** Every few puddings unlocks the next word in this list that isn't already unlocked */
export const puddingUnlockOrder: string[] = [
  "Cat",
  "Pension",
  "Excise",
  "Network",
  "Cough",
  "Pastern",
  "Stockjobber",
  "Uxorious",
  "Whig",
  "Tory",
  "Fun",
  "Grubstreet",
  "Coffeehouse",
  "Monsieur",
]

export const PUDDINGS_PER_FACT = 3
export const PUDDINGS_PER_WORD = 5
