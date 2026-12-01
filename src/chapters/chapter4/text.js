// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
// ─────────────────────────────────────────────────────────────
//  CHAPTER 4 TEXT
//  Every piece of writing the player sees in Chapter 4 is here,
//  so wording can be changed without touching the game code.
//  Use \n for a line break and \n\n for a new paragraph.
//  Entries written as functions, like (k, g) => `...${k}...`,
//  insert values from the game: keep the ${...} parts.
//  Tags: 'story' | 'sim' | 'science'.
// ─────────────────────────────────────────────────────────────

export const TEXT = {
  steps: ['Intro', 'Stage 1', 'Stage 2', 'Stage 3', 'Ending'],

  tags: {
    story: 'Story',
    sim: 'Simplified simulation',
    science: 'Real science',
  },
  tooltips: {
    science: 'This is true in the real world and has been tested by experiments.',
    sim: 'A real idea, simplified so it can be played. The exact numbers are chosen for the game.',
    story: 'Fiction, for fun.',
  },

  names: { alice: 'Alice', bob: 'Bob' },
  next: 'Next ▸',
  restart: 'Restart chapter',

  intro: {
    title: 'Chapter 4 · Clock Swarm',
    sections: [
      { tag: 'story', text: 'Bob is approaching a black hole.' },
      {
        tag: 'science',
        text: "According to Einstein's theory of relativity, time for Bob moves slower compared to Alice's time on Earth.",
      },
      {
        tag: 'story',
        text:
          'To see this difference, Bob needs a highly precise timing system to compare his clock readings ' +
          'with timing signals from Alice.\n\n' +
          "Bob: \"My instruments aren't precise enough. I have 20 clocks. Can you help me build a timing system?\"\n\n" +
          'Mission: Achieve the required measurement precision using no more than 20 atomic clocks.',
      },
    ],
    button: 'Start',
  },

  // Board labels
  supplyLabel: 'CLOCK SUPPLY',
  trayLabel: 'CLOCK TRAY',
  trayCount: (n, total) => `${n} / ${total} clocks in use`,
  add: '+ Add',
  remove: '− Remove',
  entangleOff: 'ENTANGLE: OFF',
  entangleOn: 'ENTANGLE: ON ✓',
  entangleToast: 'ENTANGLE unlocked!',

  meter: {
    title: 'PRECISION',
    target: (t) => `Target: ${t}`,
    reached: 'Target reached ✓',
    notReached: 'Below target',
    caption: 'Times better than one clock',
  },

  stage1: {
    title: 'Stage 1: Independent clocks',
    instruction:
      'Put clocks into the tray. The meter shows how much better the combined measurement is compared to one clock. ' +
      'Goal: 10× better.',
    honesty: 'Each atomic clock is already quantum, but here they tick on their own, with no links between them.',
    hint: '4 clocks → 2× better.\n16 clocks → only 4× better.',
  },

  stage1Fail: [
    { speaker: 'bob', text: "I've used every clock on the ship and we're still nowhere near the target!" },
    {
      speaker: 'alice',
      text:
        'Adding independent clocks helps, but not as much as you might expect. ' +
        'What if we make them work together as one quantum system?',
    },
  ],

  stage2: {
    title: 'Stage 2: Quantum entanglement',
    instruction:
      'Turn on ENTANGLE and add clocks. Under ideal conditions, the precision increases directly with the number ' +
      'of entangled clocks.',
  },

  stage2Success: [
    {
      speaker: 'alice',
      tag: 'science',
      text: 'With independent clocks, we would need 100 clocks to reach this precision. With entanglement, we only need 10!',
    },
  ],

  heisenberg: {
    title: 'Heisenberg scaling',
    sections: [
      {
        tag: 'science',
        text: 'Under ideal conditions, entanglement allows measurement precision to improve directly with the number of clocks.',
      },
      { tag: 'sim', text: 'In real experiments, the atoms inside a clock are entangled, not whole clocks.' },
    ],
    button: 'Continue',
  },

  stormStart: [{ speaker: 'bob', text: "Something's wrong. The environment is interfering with our quantum system!" }],

  stage3: {
    title: 'Stage 3: The noise storm',
    stormLabel: 'Noise storm',
    stormCaption: 'Environmental noise disturbs the entangled clocks.',
    allEntangled: 'All 20 entangled: precision drops to 2.71×.',
    prompt:
      'Instead of entangling all the clocks at once, split them into smaller groups of equal size. ' +
      "Each group is entangled internally. The groups don't affect each other. Goal: 5.5× better.",
    groupCaption: (k, g) => `${k} clock${k === 1 ? '' : 's'}\n× ${g} group${g === 1 ? '' : 's'}`,
  },

  stage3Success: [
    { speaker: 'bob', text: "So connecting everything together isn't always the solution?" },
    {
      speaker: 'alice',
      tag: 'science',
      text:
        'Exactly. Entanglement improves precision, but larger entangled systems can also be more vulnerable to noise. ' +
        'We need to find the right balance.',
    },
  ],

  result: {
    title: 'Mission accomplished',
    sections: [
      {
        tag: 'science',
        text:
          'With noise, entanglement still helps, but only by a modest amount. ' +
          'Here: 6.07× instead of 4.05× with independent clocks, not 20×.',
      },
    ],
    button: 'Finish mission',
  },

  ending: {
    title: 'Chapter complete',
    sections: [
      {
        tag: 'science',
        text:
          'Quantum sensing can reach higher precision than independent clocks using the same resources. ' +
          'But noise reduces this advantage, so in practice the gain is smaller than the ideal.',
      },
    ],
    finalMessage:
      'Quantum technology is not about using as much entanglement as possible. ' +
      'It is about using quantum resources wisely.',
    replayButton: 'Replay chapter',
    exitButton: 'Back to chapters',
  },
};
