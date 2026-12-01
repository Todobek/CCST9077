// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
// ─────────────────────────────────────────────────────────────
//  Chapter 4 rules (spec Section 3). Plain functions, no Phaser.
//  Precision is always "times better than one clock" (one clock = 1×).
//  Everything is deterministic: the numbers always match the spec tables.
// ─────────────────────────────────────────────────────────────

export const TOTAL_CLOCKS = 20;
export const TARGET_IDEAL = 10; // Stage 1 & 2 target: 10× one clock
export const TARGET_NOISE = 5.5; // Stage 3 target
export const NOISE_RATE = 0.1; // per-clock noise strength in Stage 3 (game value)
export const GROUP_SIZES = [1, 2, 4, 5, 10, 20]; // divisors of 20
export const METER_MAX = 20; // the meter's scale goes from 0× to 20×

/** Stage 1 – independent clocks: standard quantum limit, precision ∝ √N. */
export function precisionIndependent(n) {
  return n <= 0 ? 0 : Math.sqrt(n);
}

/** Stage 2 – entangled clocks, no noise: Heisenberg scaling, precision ∝ N. */
export function precisionEntangledIdeal(n) {
  return n <= 0 ? 0 : n;
}

/**
 * Stage 3 – 20 clocks split into equal entangled groups of size k, with noise.
 * Each group: sensitivity k, damped by exp(-NOISE_RATE * k) (bigger groups decohere faster).
 * Groups are independent, so they combine like independent clocks: × √(number of groups).
 * precision = √(20/k) * k * exp(-0.1k) = √(20k) * exp(-0.1k)
 */
export function precisionWithNoise(k, total = TOTAL_CLOCKS, rate = NOISE_RATE) {
  const groups = total / k;
  return Math.sqrt(groups) * k * Math.exp(-rate * k);
}

export const groupCount = (k, total = TOTAL_CLOCKS) => total / k;

export function meetsTarget(value, target) {
  return value >= target - 1e-9;
}

/** 4 → "4×", 4.472 → "4.47×", 5.9955… → "6.00×" (only exact integers drop the decimals). */
export function formatPrecision(x) {
  return Number.isInteger(x) ? `${x}×` : `${x.toFixed(2)}×`;
}
