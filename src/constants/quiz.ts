export interface QuizQuestion {
  question: string
  options: string[]
  /** Index of the correct option */
  answer: number
  /** Said by Dr Johnson after a correct answer */
  remark: string
}

// All definitions and dates are genuine. The remarks are not.
export const quiz: QuizQuestion[] = [
  {
    question: "In what year did I publish my Dictionary of the English Language?",
    options: ["1066", "1755", "1688"],
    answer: 1,
    remark:
      "1755. I told the booksellers I should do it in three years. It took nine. Boswell, do not write that down.",
  },
  {
    question: "How did I define the word LEXICOGRAPHER?",
    options: [
      "A man who sells lexicons door to door",
      "A small Scottish dog",
      "A writer of dictionaries; a harmless drudge",
    ],
    answer: 2,
    remark: "A harmless drudge. I meant myself, Sir. It was a joke. I make one a year.",
  },
  {
    question: "How did I define OATS?",
    options: [
      "A grain, which in England is generally given to horses, but in Scotland supports the people",
      "A cure for melancholy",
      "A kind of fashionable hat",
    ],
    answer: 0,
    remark: "Precisely. Boswell is Scotch. Boswell, are you writing this down? Good.",
  },
  {
    question: "How did I define a PATRON?",
    options: [
      "A kindly benefactor of the arts",
      "Commonly a wretch who supports with insolence, and is paid with flattery",
      "A small Italian sausage",
    ],
    answer: 1,
    remark:
      "A wretch, Sir. I had a patron once. He did nothing for me until I had done everything for myself.",
  },
  {
    question: "What is the name of my cat?",
    options: ["Mr Tiddles", "Ruinous", "Hodge"],
    answer: 2,
    remark: "Hodge. A very fine cat indeed. Where IS Hodge?",
  },
  {
    question: "In my definition of DULL, what did I give as an example of dull work?",
    options: [
      "To make dictionaries is dull work",
      "To make puddings is dull work",
      "To sit in Parliament is dull work",
    ],
    answer: 0,
    remark: "To make dictionaries is dull work. Nine years, Sir. NINE.",
  },
]
