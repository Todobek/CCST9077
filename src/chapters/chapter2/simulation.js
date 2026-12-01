// ─────────────────────────────────────────────────────────────
//  Chapter 2 rules (see Chapter2.md → "Simulation rule")
//  The CHSH game. Plain functions, no Phaser.
//
//  Questions: 'BLUE' | 'YELLOW'      Answers: 'LIGHT' | 'DARK'
//  A classical rule card is { BLUE: answer, YELLOW: answer }.
//  Quantum angles are { aliceBLUE, aliceYELLOW, bobBLUE, bobYELLOW } in degrees.
// ─────────────────────────────────────────────────────────────

export const ROUNDS = 1000;
export const TARGET = 0.8; // must be strictly above this
export const ANGLE_STEP = 7.5;
export const CLASSICAL_LIMIT = 0.75;

export const QUESTIONS = ['BLUE', 'YELLOW'];
export const ANSWERS = ['LIGHT', 'DARK'];

/** The four question combinations, all equally likely. */
export const COMBOS = [
  ['BLUE', 'BLUE'],
  ['BLUE', 'YELLOW'],
  ['YELLOW', 'BLUE'],
  ['YELLOW', 'YELLOW'],
];

export const randomQuestion = () => (Math.random() < 0.5 ? 'BLUE' : 'YELLOW');
export const randomAnswer = () => (Math.random() < 0.5 ? 'LIGHT' : 'DARK');
export const flip = (answer) => (answer === 'LIGHT' ? 'DARK' : 'LIGHT');

/** Both BLUE → answers must be opposite. Every other combination → the same. */
export const needsOpposite = (qa, qb) => qa === 'BLUE' && qb === 'BLUE';

export function isWin(qa, qb, a, b) {
  return needsOpposite(qa, qb) ? a !== b : a === b;
}

// ── Classical ────────────────────────────────────────────────

/** Exact expected win chance: how many of the 4 combinations the cards win, / 4. */
export function classicalExpected(alice, bob) {
  const perCombo = COMBOS.map(([qa, qb]) => isWin(qa, qb, alice[qa], bob[qb]));
  const wins = perCombo.filter(Boolean).length;
  return { wins, perCombo, p: wins / 4 };
}

/** One classical round: random questions, answers read from the rule cards. */
export function classicalRound(alice, bob) {
  const qa = randomQuestion();
  const qb = randomQuestion();
  const a = alice[qa];
  const b = bob[qb];
  return { qa, qb, a, b, win: isWin(qa, qb, a, b) };
}

/** Exactly ROUNDS classical rounds. Results are never capped or adjusted. */
export function simulateClassical(alice, bob, n = ROUNDS) {
  return summarize(Array.from({ length: n }, () => classicalRound(alice, bob)));
}

/** All 16 deterministic strategies (4 Alice cards × 4 Bob cards) with exact win chance. */
export function allCards() {
  const cards = [];
  for (const blue of ANSWERS) for (const yellow of ANSWERS) cards.push({ BLUE: blue, YELLOW: yellow });
  return cards; // LIGHT-LIGHT, LIGHT-DARK, DARK-LIGHT, DARK-DARK
}

export function allStrategies() {
  const cards = allCards();
  const list = [];
  cards.forEach((alice, row) =>
    cards.forEach((bob, col) => list.push({ row, col, alice, bob, ...classicalExpected(alice, bob) }))
  );
  return list;
}

// ── The Impossible Loop ──────────────────────────────────────
// Dots clockwise from top-left. Each link is one question combination
// and uses the same rule (opposite only for BLUE-BLUE).

export const LOOP_DOTS = [
  { id: 'aliceBLUE', player: 'alice', q: 'BLUE' }, // top-left
  { id: 'bobBLUE', player: 'bob', q: 'BLUE' }, // top-right
  { id: 'aliceYELLOW', player: 'alice', q: 'YELLOW' }, // bottom-right
  { id: 'bobYELLOW', player: 'bob', q: 'YELLOW' }, // bottom-left
];

export const LOOP_LINKS = [
  { from: 0, to: 1, qa: 'BLUE', qb: 'BLUE' },
  { from: 1, to: 2, qa: 'YELLOW', qb: 'BLUE' },
  { from: 2, to: 3, qa: 'YELLOW', qb: 'YELLOW' },
  { from: 3, to: 0, qa: 'BLUE', qb: 'YELLOW' },
].map((l) => ({ ...l, opposite: needsOpposite(l.qa, l.qb) }));

/** Which links are satisfied for dot answers [a0, a1, a2, a3]. */
export function loopLinks(values) {
  return LOOP_LINKS.map((l) => (l.opposite ? values[l.from] !== values[l.to] : values[l.from] === values[l.to]));
}

export const loopScore = (values) => loopLinks(values).filter(Boolean).length;

/** Best score over all 16 assignments (it is 3: 4/4 is impossible). */
export function bestLoopScore() {
  let best = 0;
  for (let mask = 0; mask < 16; mask++) {
    const values = [0, 1, 2, 3].map((i) => (mask & (1 << i) ? 'DARK' : 'LIGHT'));
    best = Math.max(best, loopScore(values));
  }
  return best;
}

// ── Quantum ──────────────────────────────────────────────────

export const normalizeAngle = (deg) => ((deg % 180) + 180) % 180; // a polarizer at 180° = 0°

/** Chance that both filters give the same answer: cos²(Alice's angle − Bob's angle). */
export function pSame(aliceDeg, bobDeg) {
  const r = ((aliceDeg - bobDeg) * Math.PI) / 180;
  return Math.cos(r) ** 2;
}

const angleFor = (angles, player, q) => angles[player + q];

/** Win chance for one question combination. */
export function quantumComboWin(angles, qa, qb) {
  const s = pSame(angleFor(angles, 'alice', qa), angleFor(angles, 'bob', qb));
  return needsOpposite(qa, qb) ? 1 - s : s;
}

/** Expected win chance = average of the four combinations. */
export function quantumExpected(angles) {
  const perCombo = COMBOS.map(([qa, qb]) => quantumComboWin(angles, qa, qb));
  return { perCombo, p: perCombo.reduce((s, x) => s + x, 0) / 4 };
}

/**
 * One quantum round with a fresh entangled pair. This reproduces the joint
 * measurement statistics; it is NOT Alice sending anything to Bob.
 */
export function quantumRound(angles) {
  const qa = randomQuestion();
  const qb = randomQuestion();
  const s = pSame(angleFor(angles, 'alice', qa), angleFor(angles, 'bob', qb));
  const a = randomAnswer();
  const b = Math.random() < s ? a : flip(a);
  return { qa, qb, a, b, win: isWin(qa, qb, a, b) };
}

export function simulateQuantum(angles, n = ROUNDS) {
  return summarize(Array.from({ length: n }, () => quantumRound(angles)));
}

export const OPTIMAL_ANGLES = { aliceBLUE: 0, aliceYELLOW: 45, bobBLUE: 67.5, bobYELLOW: 22.5 };

// ── Shared ───────────────────────────────────────────────────

function summarize(rounds) {
  const wins = rounds.filter((r) => r.win).length;
  return { rounds, total: rounds.length, wins, losses: rounds.length - wins, p: wins / rounds.length };
}

/** Victory needs strictly more than 80% (800 / 1000 is not enough). */
export const isVictory = (wins, total) => wins / total > TARGET;

/** 0.85355 → "85.36%"; whole numbers drop the decimals ("75%"). */
export function formatPct(p, digits = 2) {
  const v = p * 100;
  const s = Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(digits);
  return `${s}%`;
}
