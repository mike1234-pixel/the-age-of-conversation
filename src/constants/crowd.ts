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
