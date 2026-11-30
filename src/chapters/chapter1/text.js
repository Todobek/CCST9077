// ─────────────────────────────────────────────────────────────
//  CHAPTER 1 TEXT
//  Every piece of writing the player sees in Chapter 1 is here,
//  so wording can be changed without touching the game code.
//  Use \n for a line break and \n\n for a new paragraph.
//  Entries written as functions, like (a, b) => `...${a}...`,
//  insert numbers from the game: keep the ${...} parts.
// ─────────────────────────────────────────────────────────────

export const TEXT = {
  intro: {
    title: 'Chapter 1 · Entangled Twin Boxes',
    body:
      'Alice and Bob are light-minutes apart (so far apart that even light needs minutes ' +
      'to travel between them) and share a row of entangled twin boxes.\n\n' +
      'Can they use them to talk faster than light?',
    button: 'Next',
  },

  concept: {
    title: 'Magic twin boxes',
    body:
      'When a box is opened, its ball appears on either the LEFT side or the RIGHT side.\n\n' +
      'The boxes come in pairs that share a special state called a Bell state (named after ' +
      'physicist John Bell). Each ball is random on its own, yet when both boxes of a pair ' +
      'are opened normally, both balls are always found on the same side.\n\n' +
      'A single box has no definite state of its own. Only the pair does. This is entanglement.',
    button: 'Start Round 1',
  },

  round1: {
    title: 'Round 1 · Open the twin boxes',
    instructions:
      "Click any box to open it. For some pairs, open Alice's box first. For others, open Bob's box first.",
    done: (aliceFirst, bobFirst) =>
      `All 6 pairs matched. You opened Alice's box first ${aliceFirst} times and Bob's box first ` +
      `${bobFirst} times, and the order made no difference. Each side was random, yet the twins always agreed.`,
    button: 'Continue',
  },

  round2Intro: {
    title: 'Round 2 · A secret code',
    body:
      'Alice wants to send Bob a 6-digit binary code, such as 101010, using only the boxes.\n\n' +
      'For each pair, Alice chooses how to look at her box:\n' +
      '      0  =  open the box normally\n' +
      '      1  =  give the box a big shake first, then open it\n\n' +
      'Bob then opens each of his boxes normally and tries to read the code.\n\n' +
      "First you'll choose Alice's code. Then you'll play as Bob.",
    button: 'Choose the code',
  },

  round2: {
    title: 'Round 2 · Send a secret code',
    defaultCode: '101010',
    aliceLabel: "Alice's\ncode",
    bobLabel: "Bob's\nguess",
    compose:
      'Set the code with the buttons above Alice\'s boxes (0 = open normally, 1 = big shake), then press "Alice acts".',
    composeButton: 'Alice acts',
    aliceWorking: "Alice is working on her boxes. Her results stay with her, light-minutes away from Bob.",
    bobTurn: "Now you're Bob. Open your boxes and look for Alice's code.",
    openAllButton: 'Open all',
    guess: (bobSides) =>
      `Bob's balls: ${bobSides}. What code do you think Alice sent? Set your guess under Bob's boxes.`,
    guessButton: 'Check guess',
    guessResult: (correct, code) =>
      `Alice's real code was ${code}. You got ${correct} of 6 digits right, about what coin flips would give. ` +
      "Bob's balls were random either way.",
    compareButton: 'Phone Alice',
    compared: (normal, shaken) =>
      `Comparing notes: ${describe(normal, 'opened normally')}. ${describe(shaken, 'shaken')}. ` +
      'The pattern only shows up when they compare, and that takes a phone call, which is no faster than light.',
    againButton: 'Try another code',
    finishButton: 'Finish chapter',
  },

  results: {
    title: 'What did we learn?',
    body: (stats) =>
      'When Alice and Bob open their boxes the same way, their balls always land on the same side, ' +
      'though which side is random every time. When Alice gives her box a big shake first, the pair ' +
      'no longer always matches. It matches only about half the time.\n\n' +
      "Either way, Bob's own results look completely random, so nothing he sees tells him what Alice " +
      'did, and no message gets through. The pattern appears only when Alice and Bob compare notes ' +
      "afterwards, and comparing notes means phoning each other, which can't beat the speed of light.\n\n" +
      `Your experiments: pairs opened normally matched ${stats.normal.matched} of ${stats.normal.total} times. ` +
      `Shaken pairs matched ${stats.shaken.matched} of ${stats.shaken.total} times. ` +
      `As Bob, you guessed ${stats.guesses.correct} of ${stats.guesses.total} digits right.\n\n` +
      "Entanglement makes results match perfectly when both sides measure the same way, but it can't " +
      'carry a faster-than-light message.',
    replayButton: 'Replay chapter',
    exitButton: 'Back to chapters',
  },
};

function describe({ matched, total }, what) {
  if (total === 0) return `No pairs were ${what} this time`;
  return `Pairs ${what} matched ${matched} of ${total} times`;
}
