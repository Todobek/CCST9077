// ─────────────────────────────────────────────────────────────
//  Chapter 1 physics rules (see Chapter1.md → "Simulation rule")
//
//  For each entangled pair:
//   • Bob's ball is always random 50/50, no matter what Alice did.
//   • Alice opens normally  → Alice's ball is on the same side as Bob's.
//   • Alice shakes first    → Alice's ball is an independent 50/50,
//                             so they match only about half the time.
// ─────────────────────────────────────────────────────────────

/** 'L' or 'R' with equal odds. */
export function randomSide() {
  return Math.random() < 0.5 ? 'L' : 'R';
}

/**
 * Measure one entangled pair.
 * @param {boolean} aliceShakes  true if Alice gives her box a big shake first
 * @returns {{ alice: 'L'|'R', bob: 'L'|'R', match: boolean }}
 */
export function measurePair(aliceShakes) {
  const bob = randomSide();
  const alice = aliceShakes ? randomSide() : bob;
  return { alice, bob, match: alice === bob };
}

export const sideName = (side) => (side === 'L' ? 'Left' : 'Right');
