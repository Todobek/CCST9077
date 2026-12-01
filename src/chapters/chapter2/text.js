// ─────────────────────────────────────────────────────────────
//  CHAPTER 2 TEXT
//  Every piece of writing the player sees in Chapter 2 is here,
//  so wording can be changed without touching the game code.
//  Use \n for a line break and \n\n for a new paragraph.
//  Entries written as functions, like (a, b) => `...${a}...`,
//  insert values from the game: keep the ${...} parts.
//  Keep on-screen messages short (2 lines max) so they fit.
// ─────────────────────────────────────────────────────────────

export const TEXT = {
  steps: ['Intro', 'Round 1', 'Round 2', 'Round 3', 'Ending'],

  tags: {
    story: 'Story',
    sim: 'Simplified simulation',
    science: 'Real science',
  },

  names: { alice: 'Alice', bob: 'Bob', referee: 'Referee' },
  questions: { BLUE: 'BLUE', YELLOW: 'YELLOW' },
  questionLetter: { BLUE: 'B', YELLOW: 'Y' },
  answers: { LIGHT: 'LIGHT', DARK: 'DARK' },
  wall: 'no contact',

  intro: {
    title: 'Chapter 2 · Beat the Referee',
    body:
      'A referee challenges Alice and Bob to a game. They are separated and cannot communicate during ' +
      'the game. However, they can agree on a strategy beforehand.\n\n' +
      'Win more than 80% of 1,000 automatically played rounds to beat the referee.',
    button: 'Next',
  },

  rules: {
    title: 'The rules',
    body:
      '•  The referee randomly sends each player a BLUE or a YELLOW question.\n' +
      "•  Neither player can see the other player's question.\n" +
      '•  Each player responds with LIGHT or DARK.\n' +
      '•  If both receive BLUE, their answers must be OPPOSITE.\n' +
      '•  In every other case, their answers must be the SAME.\n' +
      '•  All four question combinations are equally likely.',
    exampleWin: 'B + Y  →  same  ✓ WIN',
    exampleLose: 'B + B  →  same  ✗ LOSE',
    button: 'START',
  },

  // Shared by Rounds 1 and 3
  play: 'PLAY',
  skip: 'SKIP',
  cardTitle: (name) => `${name}'s rule card`,
  roundLabel: (i, total) => `Round ${i} of ${total}`,
  win: '✓ WIN',
  lose: '✗ LOSE',
  reason: (qa, qb, opposite) =>
    opposite ? 'Both BLUE → must be opposite' : `${qa} + ${qb} → must be the same`,
  fastForward: 'Fast-forwarding the remaining rounds…',
  stats: {
    attempts: 'Attempts',
    rounds: 'Rounds',
    wins: 'Wins',
    losses: 'Losses',
    observed: 'Observed',
    expected: 'Expected',
    target: 'Target',
    targetValue: '> 80%',
  },

  round1: {
    title: 'Round 1 · Classical strategy',
    instructions:
      'Click the answers on the rule cards to choose a strategy, then press PLAY. 1,000 rounds will be played.',
    running: 'Playing 1,000 rounds…',
    resultFail: (obs) => `${obs}: not above 80%. Change the rule cards and try again.`,
    resultLucky: (obs, exp) =>
      `${obs} this time! But this strategy's expected win rate is only ${exp}: that was luck, not a better strategy.`,
    unlockHint: (left) =>
      `Try a different strategy. ${left} more ${left === 1 ? 'attempt' : 'attempts'} to unlock Round 2.`,
    unlocked: 'Stuck below 80%? You are not alone. Continue to find out why.',
    nextButton: 'Continue to Round 2',
  },

  round2: {
    title: 'Round 2 · The Strategy Wall',
    wallInstructions:
      "Every possible pair of rule cards, with its exact win chance. Eight reach 75%, eight only 25%. None is higher. Click any cell.",
    rowHeader: "Alice's card",
    colHeader: "Bob's card",
    cardShort: (blue, yellow) => `${blue === 'LIGHT' ? '☀' : '●'}${yellow === 'LIGHT' ? '☀' : '●'}`,
    cardLong: (card) => `B→${card.BLUE}, Y→${card.YELLOW}`,
    detailTitle: 'Selected strategy',
    detailPrompt: 'Click a cell to see\nwhich question pairs\nit wins.',
    comboLine: (qa, qb, win, a, b, opposite) =>
      `${win ? '✓' : '✗'}  ${qa[0]}-${qb[0]}:   ${a} / ${b}   (needs ${opposite ? 'opposite' : 'same'})`,
    detailScore: (wins, pct) => `Wins ${wins} of 4 pairs = ${pct}`,
    whyButton: 'Why no 100%?',
  },

  loop: {
    title: 'Round 2 · The Impossible Loop',
    challenge: 'Make all four connections green. Click a dot to switch it between LIGHT and DARK.',
    counter: (n) => `Connections satisfied: ${n} / 4`,
    dotLabel: { aliceBLUE: 'Alice · B', bobBLUE: 'Bob · B', aliceYELLOW: 'Alice · Y', bobYELLOW: 'Bob · Y' },
    same: 'SAME',
    opposite: 'OPPOSITE',
    afterExplain: 'Three out of four is the best anyone can do. Continue when you are ready.',
    continueButton: 'CONTINUE',
  },

  // The referee explains the loop (shown after 5 clicks or 20 seconds).
  loopExplain: [
    {
      speaker: 'referee',
      text:
        'Follow the loop around. Three links tell you to stay the same, and one tells you to switch. ' +
        "Go all the way around, and you'd have to come back to the opposite of where you started. That's impossible!",
    },
    {
      speaker: 'referee',
      text:
        'Each link represents one question combination. Three out of four is the best you can achieve. ' +
        "That's why the classical limit is 75%.",
    },
    {
      speaker: 'referee',
      tag: 'science',
      text:
        'This limit is called a Bell inequality, specifically the CHSH inequality. It applies to classical ' +
        "strategies where each player's answer depends only on their own question and any instructions or " +
        'randomness shared beforehand.',
    },
    {
      speaker: 'referee',
      text: 'Flipping coins only mixes these existing strategies. It cannot beat 75% either.',
    },
  ],

  round3Intro: [
    {
      speaker: 'alice',
      text: "What if our answers aren't decided until we measure? Let's try using quantum particles.",
    },
  ],

  photons: {
    title: 'Round 3 · Quantum strategy',
    body:
      'Each round, Alice and Bob each get one photon from a fresh entangled pair, and each has a polarizer ' +
      '(a filter that can be rotated). The game rules stay the same.\n\n' +
      'If a photon passes through the filter, the answer is LIGHT. Otherwise, the answer is DARK.',
    entangled: 'entangled pair',
    filter: 'polarizer',
    button: 'Set the angles',
  },

  round3: {
    title: 'Round 3 · Quantum strategy',
    instructions: 'Turn the filters with − / + for each question. Get the expected win rate above 80%, then press PLAY.',
    meterLabel: 'Expected win %',
    classicalMark: 'classical 75%',
    targetMark: 'target 80%',
    running: 'Playing 1,000 rounds, a fresh entangled pair each round…',
    hintButton: 'HINT',
    hints: [
      'Hint 1: For question combinations requiring the same answers, try keeping the angles close together.',
      'Hint 2: For question combinations requiring opposite answers, try separating the angles.',
      "Hint 3: Try setting Alice's BLUE angle to 0° and her YELLOW angle to 45°.",
      'Hint 4: The best set-up is Alice-BLUE 0°, Alice-YELLOW 45°, Bob-BLUE 67.5°, Bob-YELLOW 22.5° (expected 85.36%).',
    ],
    howButton: 'How it works',
    resultFail: (obs, exp) =>
      `${obs}: not above 80% (expected ${exp}). Change the angles and try again.`,
    resultWin: (obs) => `${obs}! You beat the referee!`,
    nextButton: 'Continue',
    passes: 'passes',
    blocked: 'blocked',
  },

  how: {
    title: 'How it works',
    body:
      'For a pair of entangled photons, the chance that both filters give the SAME answer depends only on ' +
      'the difference between the two filter angles:\n\n' +
      '      P(same) = cos²(Alice\'s angle − Bob\'s angle)\n\n' +
      'Equal angles → always the same. 90° apart → always opposite. 45° apart → 50/50.\n\n' +
      "On its own, each player's answer is still a 50/50 coin flip, so nothing can be read from it. " +
      'The pattern only shows up when the two lists of answers are compared afterwards.\n\n' +
      "This game computes those joint statistics directly. It is a simulation of what real photons do, " +
      'not a message from Alice to Bob.',
    button: 'Got it',
  },

  comparison: {
    title: 'You beat the referee!',
    rows: {
      classical: 'Classical limit',
      target: 'Target',
      quantum: 'Quantum limit',
      you: 'Your result',
    },
    values: { classical: '75%', target: '> 80%', quantum: '≈ 85.36%' },
    note: 'Even the best quantum strategy cannot reach 100%.',
    button: 'Continue',
  },

  victory: [
    { speaker: 'bob', text: "Wait... we didn't send each other any messages. How did we win?" },
    {
      speaker: 'alice',
      text: "We couldn't choose our answers, but our entangled particles produced stronger correlations.",
    },
    { speaker: 'referee', text: 'You have beaten the classical limit, not the speed of light.' },
  ],
  next: 'Next ▸',

  science: {
    title: 'Real science',
    body:
      'John Bell showed that quantum physics could be tested against our classical understanding of nature. ' +
      'Real experiments have confirmed that quantum correlations can exceed the classical limit.\n\n' +
      'In 2022, Alain Aspect, John Clauser, and Anton Zeilinger received the Nobel Prize in Physics for ' +
      'pioneering experiments involving entangled particles and Bell inequalities.\n\n' +
      'Bell experiments can also help certify unpredictable random numbers under appropriate assumptions. ' +
      'These numbers have applications in cryptography and cybersecurity.',
    button: 'Finish',
  },

  complete: {
    title: 'Chapter complete',
    body:
      'Classical strategies can win at most 75% on average. With entangled photons and the right angles, ' +
      'Alice and Bob win about 85.36%, without sending any message.',
    replayButton: 'Replay chapter',
    exitButton: 'Back to chapters',
  },
};
