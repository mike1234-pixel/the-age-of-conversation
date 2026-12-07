/** What the passers-by of Fleet Street, and the Cheshire Cheese, have to say */

/** Each passer-by is given one of these, in turn */
export const crowdLines: string[] = [
  "Good day to you, Sir. Mind the kennel; it is very full after the rain.",
  "They say the King's ministers mean to bring the American colonies to heel. I say they mean to tax my tea.",
  "Have you seen the new bridge at Blackfriars, Sir? It was opened six years ago, and already I cannot think how we managed without it.",
  "Fleet Street is the place for news, Sir. There are printers and booksellers on every side.",
  "The heads of traitors were once set up on spikes above Temple Bar. The last of them fell down only three years ago.",
  "The giants of St Dunstan's will strike the quarter presently. I never tire of watching them.",
  "Do not stand beneath the upper windows, Sir. Not everybody troubles to shout a warning.",
  "St Paul's took Sir Christopher Wren five and thirty years to build. It was finished in the year 1710.",
  "If you are out after dark, Sir, pay a link-boy a farthing to light your way with his torch.",
  "The Fleet Ditch runs beneath the market there. It was covered over because of the smell, and I thank God for it.",
  "I have been to the Grecian to read the newspapers. There is nothing in them but the American colonies.",
  "Pray excuse me, Sir. I am late for an appointment at the Temple, with my lawyer.",
]

/** Said on the second and later conversations, to help a lost visitor */
export const crowdDirections: string[] = [
  "If it is Dr Johnson you seek, Sir, he lives in Johnson's Court. The passage is on the north side of Fleet Street, between the bookseller's and the Cheshire Cheese.",
  "Dr Johnson? Go back to Fleet Street, Sir, and look for the sign of JOHNSON'S COURT over a passage on the north side.",
]

export const tavern = {
  landlord: [
    [
      "Welcome to the Cheshire Cheese, Sir. This house was rebuilt in the year 1667, after the Great Fire.",
      "We serve the finest chops and steaks in London. The sawdust on the floor is changed twice a day.",
    ],
    [
      "Dr Johnson, Sir? A great many people ask after him. You will find him at home, in Johnson's Court. It is close by, through Gough Square.",
    ],
    ["Will you take a pint of porter, Sir? No? Then mind the step on your way out."],
  ],
  customers: [
    [
      "They say Dr Johnson dines here. I have taken my dinner in this house every day for twenty years and have never once seen him.",
    ],
    ["Mr Garrick acts at Drury Lane tonight, Sir. I mean to see him, if I can find my hat."],
    [
      "I come here to talk, Sir. A tavern chair is the throne of human felicity, as Dr Johnson says. Or so I am told he says.",
    ],
  ],
}

export const coffeeHouse = {
  coffeeWoman: [
    [
      "Good day, Sir. It is one penny for a dish of coffee, and you may stay as long as you please and read all the newspapers.",
      "The gentlemen of the Royal Society come here to talk philosophy. The lawyers from the Temple come to talk about everything else.",
    ],
    ["Another dish, Sir? Mind, it is hot."],
  ],
  customers: [
    ["I have The Public Advertiser, Sir, and The London Chronicle. There is nothing in either of them but the American colonies."],
    ["A man may learn more in a coffee house in an afternoon than in a year at Oxford. That is why they call them penny universities."],
    ["The coffee is very bitter today. I come for the conversation."],
  ],
}

export const printer = {
  printer: [
    [
      "Welcome to my printing house, Sir. Every page is printed here by hand, one sheet at a time, on the press.",
      "My compositors set the type letter by letter from the cases. The capital letters are kept in the upper case, and the small letters in the lower case. That is why we call them upper case and lower case letters.",
    ],
    [
      "Dr Johnson's Dictionary was printed by Mr Strahan, Sir, whose printing house is just up the way, off Shoe Lane. A very great undertaking. It took a great deal of type.",
    ],
    ["Mind the sheets, Sir. The ink is still wet."],
  ],
  compositor: [
    ["I set the type backwards, Sir, so that it prints the right way round. After seven years of it, I read backwards just as easily."],
  ],
}

export const church = {
  verger: [
    [
      "Welcome to St Bride's, Sir. There has been a church here for a thousand years. This one was built by Sir Christopher Wren after the Great Fire of 1666.",
      "The steeple was added in 1703. It is the tallest of all Sir Christopher's steeples, though it was struck by lightning in 1764 and had to be made eight feet shorter.",
    ],
    [
      "Wynkyn de Worde is buried here, Sir. He took over Mr Caxton's printing press and brought it to Fleet Street, more than two hundred and fifty years ago. The printers have been here ever since.",
      "Mr Samuel Pepys was christened in this church. He was born just round the corner, in Salisbury Court.",
    ],
    ["Please do not run in the church, Sir."],
  ],
  worshipper: [["I come here for a little quiet, Sir. Fleet Street is very loud."]],
}

export const bookshop = {
  customer: [["I am looking for a copy of Mr Boswell's account of Corsica. Everybody has read it but me."]],
}

/**
 * A trial at the Old Bailey. The player sits on the jury and gives the
 * verdict. Theft of goods worth a shilling or more was grand larceny, for
 * which a prisoner could be transported; juries often valued the goods at
 * less, to spare the prisoner. This was called pious perjury.
 */
export const trial = {
  opening: [
    "Silence in court! Ah, you are just in time, Sir. One of the jurymen has been taken ill. You shall take his place.",
    "The prisoner at the bar, Sarah Hollis, is indicted for that she did steal FIFTY PLUM PUDDINGS, value ten shillings, intended for the table of Dr Samuel Johnson, and did MALICIOUSLY and WITH INTENT scatter the same about Fleet Street and the lanes adjoining.",
  ],
  witness: [
    "I was going my rounds in Fleet Street, my Lord, when I saw plum puddings rolling in every direction. The prisoner was standing in the midst of them, with a pudding in each hand.",
  ],
  defence: [
    "I was picking them UP, my Lord, not throwing them DOWN! It was a cat that scattered them, a great grey cat. Ask anybody in Fleet Street!",
  ],
  question: "Gentlemen of the jury, you have heard the evidence. How say you? Is the prisoner guilty or not guilty?",
  verdicts: [
    "Guilty",
    "Not guilty",
    "Guilty, but of goods to the value of tenpence only",
  ],
  outcomes: [
    {
      judge: [
        "Guilty, of stealing goods to the value of ten shillings, and of malicious mischief besides. That is grand larceny.",
        "Sarah Hollis, the sentence of this court is that you be transported to His Majesty's colonies in America, for the term of seven years.",
      ],
      prisoner: "Seven years, for picking up puddings! Have mercy, my Lord!",
    },
    {
      judge: [
        "Not guilty. The prisoner is discharged. Mrs Hollis, should you meet that cat again, I advise you to leave its puddings where they fall.",
      ],
      prisoner: "God bless you, Sir! God bless the jury!",
    },
    {
      judge: [
        "Tenpence? Fifty plum puddings, for tenpence? Very well. Goods worth less than a shilling make it petty larceny, and not a transporting matter.",
        "Sarah Hollis, you are to be privately whipped, and discharged.",
        "I know very well what the jury is about, Sir. When a jury values the goods at less than a shilling to spare the prisoner, it is called PIOUS PERJURY. It happens in this court every day.",
      ],
      prisoner: "Thank you, Sir. I shall not forget it.",
    },
  ],
  evidence:
    "Some of the puddings are produced in evidence. The court has no further use for them. Pray take one, Sir, for your trouble.",
  afterwards: [
    "The court thanks you for your service, Sir. The Proceedings of this court are printed and sold in the street, so you may read all about it.",
  ],
  prisonerBefore: [["I never stole them, Sir. It was the cat. You will see. The jury will see."]],
  witnessLines: [["Fifty puddings, Sir, all over the street. I have kept the watch for thirty years and never seen the like."]],
  jurymen: [
    ["Twelve of us, Sir, and not one of us has had his dinner."],
    ["I always listen very carefully to the evidence, Sir. Then I do what the foreman does."],
  ],
}

export const stDunstans = {
  sexton: [
    [
      "Welcome to St Dunstan-in-the-West, Sir. There has been a church on this spot for nearly six hundred years.",
      "When the Great Fire came down Fleet Street in 1666, it stopped three doors from here. The Dean of Westminster brought the boys of Westminster School, and they put it out with buckets.",
    ],
    [
      "The poet John Donne was vicar of this church, Sir, in the reign of King Charles the First. And Mr William Tyndale, who first put the Bible into English, preached here.",
      "Mr Izaak Walton, who wrote The Compleat Angler, kept a shop along Fleet Street and served this parish.",
    ],
    ["The giants above our clock strike the hours with their clubs, Sir. People come from all over London to watch them."],
  ],
}

export const stPauls = {
  canon: [
    [
      "Welcome to the Cathedral Church of St Paul, Sir. Sir Christopher Wren began it in 1675, after the Great Fire destroyed the old cathedral, and it was finished in 1710.",
      "He lived to see his son set the last stone on the lantern, at the very top of the dome.",
    ],
    [
      "The paintings in the dome are by Sir James Thornhill, Sir. They show the life of St Paul, painted in browns and greys to look like carved stone.",
      "Climb the stair to the WHISPERING GALLERY. Whisper against the wall, and you will be heard on the far side of the dome.",
    ],
    [
      "The organ was built by Father Smith, and its case was carved by Mr Grinling Gibbons, as were the stalls in the quire.",
      "Two years ago Sir Joshua Reynolds and the gentlemen of the Royal Academy offered to paint pictures for the cathedral, without charge. The Bishop of London would not allow it.",
    ],
    [
      "Sir Christopher lies in the crypt below us. His tablet reads: LECTOR, SI MONUMENTUM REQUIRIS, CIRCUMSPICE. Reader, if you seek his monument, look around you.",
    ],
  ],
}

/** What the passers-by say once every pudding has been found, and the fireworks have gone up */
export const crowdAfterFireworks: string[] = [
  "Did you see the fireworks, Sir? Rockets over St Paul's! They say it was in honour of somebody who found a great many puddings.",
  "I have not seen such fireworks since the Royal Fireworks in the Green Park, Sir, in the year 'forty-nine. Mr Handel wrote the music.",
  "The whole street came out to see the fireworks. My wife says they were finer than Vauxhall.",
  "They say a young gentleman found every one of Dr Johnson's plum puddings. Every one! There ought to be a statue.",
]
