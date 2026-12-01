// ─────────────────────────────────────────────────────────────
//  Automated checks for Chapter 2's simulation.js (not part of the game).
//  Run from the project root:   node src/chapters/chapter2/checks.mjs
// ─────────────────────────────────────────────────────────────

import {
  ROUNDS,
  COMBOS,
  ANSWERS,
  isWin,
  allStrategies,
  bestLoopScore,
  loopScore,
  pSame,
  quantumExpected,
  quantumComboWin,
  simulateClassical,
  simulateQuantum,
  isVictory,
  OPTIMAL_ANGLES,
  allCards,
  classicalExpected,
} from './simulation.js';

let failed = 0;
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`);
  if (!ok) failed++;
};
const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

// 1. Win rule
{
  let ok = true;
  for (const [qa, qb] of COMBOS)
    for (const a of ANSWERS)
      for (const b of ANSWERS) {
        const expected = qa === 'BLUE' && qb === 'BLUE' ? a !== b : a === b;
        if (isWin(qa, qb, a, b) !== expected) ok = false;
      }
  check('1. BLUE-BLUE wins only with opposite answers; others only with the same', ok);
}

// 2. Strategy wall
{
  const s = allStrategies();
  const n75 = s.filter((x) => close(x.p, 0.75)).length;
  const n25 = s.filter((x) => close(x.p, 0.25)).length;
  const max = Math.max(...s.map((x) => x.p));
  check('2. 16 strategies, 8 × 75%, 8 × 25%, none higher', s.length === 16 && n75 === 8 && n25 === 8 && max <= 0.75,
    `count ${s.length}, 75%: ${n75}, 25%: ${n25}, max ${max}`);
}

// 3. Loop
{
  let any4 = false;
  for (let m = 0; m < 16; m++) {
    const v = [0, 1, 2, 3].map((i) => (m & (1 << i) ? 'DARK' : 'LIGHT'));
    if (loopScore(v) === 4) any4 = true;
  }
  check('3. No loop assignment satisfies all four links', !any4 && bestLoopScore() === 3, `best = ${bestLoopScore()}`);
}

// 4. Angle extremes
check('4. Equal angles → P(same) = 100%; 90° apart → P(opposite) = 100%',
  close(pSame(30, 30), 1) && close(1 - pSame(0, 90), 1) && close(1 - pSame(22.5, 112.5), 1));

// 5. Optimal angles
{
  const target = (2 + Math.SQRT2) / 4; // 0.853553...
  const e = quantumExpected(OPTIMAL_ANGLES);
  const each = COMBOS.every(([qa, qb]) => close(quantumComboWin(OPTIMAL_ANGLES, qa, qb), target));
  check('5. Optimal angles → 85.36% overall and for each pair', close(e.p, target) && each,
    `overall ${(e.p * 100).toFixed(4)}%, pairs ${e.perCombo.map((p) => (p * 100).toFixed(2)).join(', ')}`);
}

// 6. Exactly 1000 rounds, results vary between runs
{
  const alice = { BLUE: 'LIGHT', YELLOW: 'LIGHT' };
  const bob = { BLUE: 'LIGHT', YELLOW: 'LIGHT' };
  const c = Array.from({ length: 8 }, () => simulateClassical(alice, bob));
  const q = Array.from({ length: 8 }, () => simulateQuantum(OPTIMAL_ANGLES));
  const sizesOk = [...c, ...q].every((r) => r.total === ROUNDS && r.rounds.length === ROUNDS && r.wins + r.losses === ROUNDS);
  const cVaries = new Set(c.map((r) => r.wins)).size > 1;
  const qVaries = new Set(q.map((r) => r.wins)).size > 1;
  check('6. Every simulation is exactly 1,000 rounds; results vary', ROUNDS === 1000 && sizesOk && cVaries && qVaries,
    `classical wins ${c.map((r) => r.wins).join(' ')} | quantum wins ${q.map((r) => r.wins).join(' ')}`);
}

// 7. Exactly 80% is not a victory
check('7. Exactly 80% is not a victory', !isVictory(800, 1000) && isVictory(801, 1000));

// 8. Marginals ≈ 50% LIGHT
{
  let aLight = 0, bLight = 0, n = 0;
  for (let i = 0; i < 200; i++) {
    const r = simulateQuantum(OPTIMAL_ANGLES);
    r.rounds.forEach((x) => {
      if (x.a === 'LIGHT') aLight++;
      if (x.b === 'LIGHT') bLight++;
      n++;
    });
  }
  const pa = aLight / n, pb = bLight / n;
  check("8. Alice's and Bob's own answers are each ≈ 50% LIGHT", Math.abs(pa - 0.5) < 0.01 && Math.abs(pb - 0.5) < 0.01,
    `Alice ${(pa * 100).toFixed(2)}%, Bob ${(pb * 100).toFixed(2)}% over ${n} rounds`);
}

// Extra: the classical simulation agrees with the exact numbers on average
{
  const cards = allCards();
  let ok = true;
  for (const alice of cards) for (const bob of cards) {
    let wins = 0;
    for (let i = 0; i < 20; i++) wins += simulateClassical(alice, bob).wins;
    const exact = classicalExpected(alice, bob).p;
    if (Math.abs(wins / 20000 - exact) > 0.02) ok = false;
  }
  check('Extra: classical simulations average to the exact values', ok);
}

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
