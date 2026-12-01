// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
// ─────────────────────────────────────────────────────────────
//  Automated checks for Chapter 4's simulation.js (not part of the game).
//  Run from the project root:   node src/chapters/chapter4/checks.mjs
// ─────────────────────────────────────────────────────────────

import {
  TOTAL_CLOCKS,
  TARGET_IDEAL,
  TARGET_NOISE,
  GROUP_SIZES,
  precisionIndependent,
  precisionEntangledIdeal,
  precisionWithNoise,
  meetsTarget,
  formatPrecision,
} from './simulation.js';

let failed = 0;
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`);
  if (!ok) failed++;
};
const twoDp = (x) => x.toFixed(2);
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);

// 1. Stage 1 table (√N)
{
  const cases = [[1, 1], [4, 2], [9, 3], [16, 4], [20, 4.47]];
  const got = cases.map(([n]) => twoDp(precisionIndependent(n)));
  check('1. Stage 1: n = 1, 4, 9, 16, 20 → 1, 2, 3, 4, 4.47',
    cases.every(([, e], i) => got[i] === twoDp(e)), got.join(', '));
}

// 2. Stage 2 table (N)
{
  const cases = [1, 4, 10, 16, 20];
  const got = cases.map((n) => twoDp(precisionEntangledIdeal(n)));
  check('2. Stage 2: n = 1, 4, 10, 16, 20 → same numbers', cases.every((n, i) => got[i] === twoDp(n)), got.join(', '));
}

// 3. Stage 3 table (noise)
{
  const expected = { 1: 4.05, 2: 5.18, 4: 6.0, 5: 6.07, 10: 5.2, 20: 2.71 };
  const got = GROUP_SIZES.map((k) => twoDp(precisionWithNoise(k)));
  check('3. Stage 3: k = 1, 2, 4, 5, 10, 20 → 4.05, 5.18, 6.00, 6.07, 5.20, 2.71',
    GROUP_SIZES.every((k, i) => got[i] === twoDp(expected[k])), got.join(', '));
}

// 4. k = 5 is the best group size
{
  const best = GROUP_SIZES.reduce((a, b) => (precisionWithNoise(b) > precisionWithNoise(a) ? b : a));
  check('4. Stage 3: k = 5 is the best group size', best === 5, `best k = ${best}`);
}

// 5. Stage 1 always fails
{
  const max = Math.max(...range(TOTAL_CLOCKS).map(precisionIndependent));
  check('5. Stage 1: no n ≤ 20 reaches 10×', range(TOTAL_CLOCKS).every((n) => !meetsTarget(precisionIndependent(n), TARGET_IDEAL)),
    `max ${twoDp(max)}`);
}

// 6. Stage 2 passes exactly from n = 10
{
  const passing = range(TOTAL_CLOCKS).filter((n) => meetsTarget(precisionEntangledIdeal(n), TARGET_IDEAL));
  check('6. Stage 2: passes when n ≥ 10', passing[0] === 10 && passing.length === 11, `first pass n = ${passing[0]}`);
}

// 7. Stage 3 passes only for k = 4 or 5
{
  const passing = GROUP_SIZES.filter((k) => meetsTarget(precisionWithNoise(k), TARGET_NOISE));
  check('7. Stage 3: passes only for k = 4 or k = 5', passing.join(',') === '4,5', `passing k = ${passing.join(', ')}`);
}

// 8. Display formatting
{
  const cases = [
    [precisionIndependent(16), '4×'],
    [precisionIndependent(20), '4.47×'],
    [precisionEntangledIdeal(10), '10×'],
    [precisionWithNoise(4), '6.00×'],
    [precisionWithNoise(5), '6.07×'],
    [precisionWithNoise(2), '5.18×'],
    [precisionWithNoise(20), '2.71×'],
  ];
  const got = cases.map(([x]) => formatPrecision(x));
  check('8. formatPrecision: 4×, 4.47×, 10×, 6.00×, 6.07×, 5.18×, 2.71×',
    cases.every(([, e], i) => got[i] === e), got.join(', '));
}

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
