// ─────────────────────────────────────────────────────────────
//  CHAPTER 3 TEXT
//  Every piece of writing the player sees in Chapter 3 is here,
//  so wording can be changed without touching the game code.
//  Use \n for a line break and \n\n for a new paragraph.
//  Entries written as functions, like (a, b) => `...${a}...`,
//  insert values from the game: keep the ${...} parts.
//  Keep Round 2 messages short (2 lines max) so they fit on screen.
// ─────────────────────────────────────────────────────────────

export const TEXT = {
  intro: {
    title: "Chapter 3 · Deutsch's Game",
    body:
      'There is a popular myth that says quantum computers are fast because they try every answer ' +
      'at once. But this is not entirely true.\n\n' +
      'A quantum superposition does explore many paths, but that alone is useless. You also need an ' +
      "operation where the paths interfere like waves, so the wrong answers cancel each other out and " +
      "the right answer's amplitude (think of it as the height of a wave, which can be positive or " +
      'negative) grows.\n\n' +
      'This idea is captured by the Deutsch–Jozsa algorithm, which can be played as a simple card game.',
    button: 'Next',
  },

  game: {
    title: 'The card game',
    body:
      'Four cards lie face down. Either they\'re all the same color, or exactly two are red and two ' +
      'are black.\n\n' +
      'You have only 2 checks. Can you be sure which?',
    button: 'Start Round 1',
  },

  counter: (used, max) => `Checks used: ${used} / ${max}`,

  round1: {
    title: 'Round 1 · The classical way',
    instructions: 'Click a card to flip it. Each flip costs 1 check.',
    afterFirst: (color) => `That card is ${color}. One check left. Flip another card.`,
    sawSame: (color) =>
      `Both cards are ${color}. Maybe they all are, or maybe you were unlucky. You're out of checks, so you must guess.`,
    answerSame: 'All the same color',
    answerMixed: 'Two red, two black',
    verdict: (correct, deckType) =>
      `${correct ? 'Correct!' : 'Wrong!'} The deck was ${deckType === 'same' ? 'all the same color' : 'two red and two black'}. ` +
      'To be sure, a normal computer needs 3 checks in the worst case. ' +
      'The general rule: for any deck, you need half the cards + 1 checks.',
    againButton: 'Play again',
    nextButton: 'Try the quantum way',
  },

  round2Intro: {
    title: 'Round 2 · The quantum way',
    body:
      'Now build a quantum algorithm. Drag blocks (or click them) into the track, in order:\n\n' +
      '   1.  First shake: an up arrow appears on every card. All cards are now in play at once.\n' +
      '   2.  Ask once: flip the arrow on every red card, all at the same time. This is one check.\n' +
      '   3.  Then choose: Peek now, or Second shake, then look.\n\n' +
      'The arrows show a hidden quantum state, the amplitudes. A real quantum computer can\'t show them ' +
      'to you, but here you can watch them. Try both endings!',
    button: 'Build the algorithm',
  },

  round2: {
    title: 'Round 2 · The quantum way',
    trackLabel: 'Your\nalgorithm',
    paletteLabel: 'Blocks',
    measureTitle: 'Where does the result land?',
    startLabel: 'start',
    otherLabel: 'other',
    arrowsNote: 'Arrows = hidden amplitudes (a real quantum computer keeps these invisible)',
    blocks: {
      shake1: 'First shake',
      ask: 'Ask once',
      peek: 'Peek now',
      shake2: 'Second shake,\nthen look',
    },
    start: 'Drag the "First shake" block (or click it) into slot 1 of the track.',
    wrongBlock: {
      0: 'Start with "First shake": it puts every card in play at once.',
      1: 'Next comes "Ask once": the question has to be asked before you look.',
      2: 'For the last slot, choose "Peek now" or "Second shake, then look".',
    },
    afterShake1: 'Every card now has an up arrow: all four are in play at once. Next: "Ask once".',
    afterAsk:
      'One check: every red card\'s arrow flipped down, all at the same time. Now pick the last block.',
    peekResult: (cardNumber) =>
      `The deck collapsed to card ${cardNumber}. Its arrow and color stay hidden, so you learned nothing.`,
    peekPopup: {
      title: 'Peek now',
      body:
        'Without interference, you\'re left guessing. This is why quantum computers can\'t just ' +
        'try every answer at once.\n\n' +
        'This is even worse than the classical way, where flipping a card at least shows its color.\n\n' +
        'Try again, and this time end with "Second shake, then look".',
      button: 'Try again',
    },
    addUp: 'arrows add up → 100%',
    cancel: 'arrows cancel → 0%',
    resultSame:
      'The arrows added up, so the result landed on the start spot: all the cards are the same color. 100% sure after 1 check!',
    resultMixed:
      'Up and down arrows cancelled at the start spot, so the result landed elsewhere: the deck is mixed. 100% sure after 1 check!',
    againButton: 'New deck, run again',
    nextButton: 'Continue to Round 3',
  },

  round3: {
    title: 'Round 3 · Scale up',
    instructions:
      'Drag the slider to grow the deck. A classical computer that must be 100% sure needs half the cards + 1 checks. The quantum way always needs 1.',
    deckSize: (n) => `${n} cards`,
    classicalLabel: 'Classical\n(100% sure)',
    quantumLabel: 'Quantum',
    checks: (n) => `${n} ${n === 1 ? 'check' : 'checks'}`,
    finishButton: 'Finish chapter',
  },

  results: {
    title: 'What did we learn?',
    body:
      'Superposition alone gives no advantage; interference is what makes it useful. And it only works ' +
      'for a specific class of problems, so quantum computers are not a solution for everything.\n\n' +
      'However, the advantage here is certainty. With 1024 cards, the 513 vs 1 gap only holds against a ' +
      'classical computer that must be 100% certain. If it only needs to be very likely right, it can flip ' +
      'a handful of random cards and take a guess that will be wrong only with a small chance. So the real ' +
      'quantum advantage here is certainty in one check, not speed against every possible classical method.\n\n' +
      "Additionally, you only get one measurement, so you can't see all the paths at once. The algorithm has " +
      'to be built so that the one thing you can measure is the thing you want, which is why only certain ' +
      'problems get a quantum speedup.',
    replayButton: 'Replay chapter',
    exitButton: 'Back to chapters',
  },
};
