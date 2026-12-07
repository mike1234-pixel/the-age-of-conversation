/**
 * The opening and closing stills: a classroom in the present day, where it
 * all begins, and the exam hall the next day, where it ends.
 * Images are in public/assets/story/ (see ART.md).
 */

const HISTORIAN = "assets/sprites/historian.png"

export interface StoryLine {
  speaker: string
  text: string
  portrait?: string
}

export interface StoryScene {
  image: string
  /** A caption across the top, like a title card */
  caption: string
  lines: StoryLine[]
  /** Something that happens as the picture appears */
  effect?: "timeMachine"
}

const TEACHER = "Mr Plunkett"

const historian = (text: string): StoryLine => ({
  speaker: "The Historian",
  portrait: HISTORIAN,
  text,
})
const teacher = (text: string): StoryLine => ({
  speaker: TEACHER,
  portrait: "assets/sprites/teacher.png",
  text,
})
const you = (text: string): StoryLine => ({
  speaker: "You",
  portrait: "assets/sprites/student.png",
  text,
})
const narrator = (text: string): StoryLine => ({ speaker: "", text })

export const introStory: StoryScene[] = [
  {
    image: "assets/story/intro-1.png",
    caption: "THURSDAY. PERIOD SIX: HISTORY.",
    lines: [
      teacher(
        "Settle down. Settle DOWN. Thank you. I have marked your coursework on eighteenth-century London, and I have some observations.",
      ),
      teacher(
        "Some of you have worked very hard. Some of you have written your name at the top of the page and then, as far as I can tell, gone home.",
      ),
      teacher(
        'You. Your essay on Dr Samuel Johnson describes him as "a famous old man who wrote a book". That is the whole of your essay. I counted the words. There are eight.',
      ),
      teacher(
        "I am sorry to have to tell you that you are failing History. The examination is tomorrow morning at nine o'clock, and it is entirely about Dr Johnson and the London of his day.",
      ),
      you("Can't I just look it up?"),
      teacher(
        "Not in the examination hall, no. I suggest you spend this evening with a very good book. Class dismissed.",
      ),
    ],
  },
  {
    image: "assets/story/intro-2.png",
    caption: "MOMENTS LATER.",
    effect: "timeMachine",
    lines: [
      narrator(
        "The classroom emptied. Mr Plunkett went to the staff room. And then, beside the blackboard, a strange humming began.",
      ),
      narrator(
        "There was a crack like thunder, a smell of hot brass, and a blinding flash of light.",
      ),
      you("What... what IS that?"),
    ],
  },
  {
    image: "assets/story/intro-3.png",
    caption: "THE HISTORIAN.",
    lines: [
      historian(
        "My dear fellow, do stop gaping. It is DEEPLY unbecoming. What does it look like? It is an instrument of temporal navigation—a time machine, if you insist on the vulgar parlance. I, of course, am the Historian. Ask anyone; you will have seen me on the television.",
      ),
      historian(
        "I have read your essay. Eight words. EIGHT. On Samuel Johnson, the greatest man of letters of the eighteenth century.",
      ),
      historian(
        "It's feeble. No, I mean it's UTTERLY feeble. In nearly thirty years of teaching I have never read anything so feeble, and I have read a great deal of rubbish.",
      ),
      you("Who ARE you?"),
      historian(
        "I literally just said so. Do try to keep up; this really isn't terribly taxing.",
      ),
      historian(
        "Now listen to me. What is the most special thing about you? Not your trainers. Not your Mini Disc player. You have a BRAAIIN. And the brain is a MUSCLE. You must USE it, or you will LOSE it.",
      ),
      historian(
        "Tomorrow you are to be examined on Samuel Johnson, and your mind is a complete vacuum. Nothing! As the great man himself would have put it, you are a blockhead! So tonight, you are going to MEET him.",
      ),
      historian(
        "Come along, get in! Destination: London, 1775 — Johnson's London! And for heaven's sake, mind the step!",
      ),
    ],
  },
]

/** What the teacher says about the result, by grade */
const verdicts: Record<string, string> = {
  "A*": "Full marks. Every question. You quoted Dr Johnson's Dictionary from memory, and you described the Cheshire Cheese as though you had dined there yourself.",
  A: "An A. You described Fleet Street in such detail that one of the examiners has written in the margin to ask whether you were there.",
  B: 'A B. Yesterday you described Dr Johnson as "a famous old man who wrote a book". Today you have written four pages about him.',
  C: "A pass. You have passed. I confess that yesterday I would not have thought it possible.",
}

export const endingStory = (grade: string): StoryScene[] => [
  {
    image: "assets/story/ending.png",
    caption: "THE NEXT DAY. HISTORY EXAMINATION RESULTS.",
    lines: [
      teacher(
        "I have marked the examination papers. I should like a word with you.",
      ),
      teacher(verdicts[grade] ?? verdicts.C),
      teacher("Where on earth did you learn all of this overnight?"),
      you("Let's just say... I had a conversation with him."),
    ],
  },
]
