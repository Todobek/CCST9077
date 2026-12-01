// ─────────────────────────────────────────────────────────────
//  Chapter 3 rules (see Chapter3.md → "Simulation rule")
//  A simplified Deutsch–Jozsa algorithm played as a card game.
// ─────────────────────────────────────────────────────────────

/**
 * Make a deck of n cards: either all one colour (all red or all black)
 * or exactly half red and half black, each with 50% chance.
 * @returns {{ type: 'same'|'mixed', cards: ('red'|'black')[] }}
 */
export function makeDeck(n) {
  if (Math.random() < 0.5) {
    const color = Math.random() < 0.5 ? 'red' : 'black';
    return { type: 'same', cards: Array(n).fill(color) };
  }
  const cards = [...Array(n / 2).fill('red'), ...Array(n / 2).fill('black')];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return { type: 'mixed', cards };
}

// ── Round 1 (classical) is rigged so the player always hits the worst case ──
// The cards' colours are decided as they are flipped, not in advance:
//  • the first flipped card is a random colour,
//  • the second flipped card always matches it (so 2 checks can't settle it),
//  • after the player answers, the unflipped cards make the deck the opposite.
// Every deck the player sees is still a valid one (all same, or half and half).

const randomColor = () => (Math.random() < 0.5 ? 'red' : 'black');
const otherColor = (c) => (c === 'red' ? 'black' : 'red');

/** Colour of the next card the player flips in Round 1. */
export function classicalFlipColor(seen) {
  return seen.length ? seen[0] : randomColor();
}

/**
 * After the player answers, pick the deck type that makes the answer wrong
 * and the colour for the cards they did not flip.
 * @param {'same'|'mixed'} answer
 * @param {'red'|'black'} seenColor  colour of the cards already flipped
 */
export function classicalRevealAgainst(answer, seenColor) {
  return answer === 'same'
    ? { type: 'mixed', unflippedColor: otherColor(seenColor) }
    : { type: 'same', unflippedColor: seenColor };
}

/** First shake: every card gets an up arrow of equal size (+1). */
export const firstShake = (n) => Array(n).fill(1);

/** Ask once: arrows on red cards flip (+1 → −1). Costs exactly 1 check. */
export const askOnce = (cards, arrows) => arrows.map((a, i) => (cards[i] === 'red' ? -a : a));

/** Peek now: the deck collapses to one uniformly random card. */
export const peek = (n) => Math.floor(Math.random() * n);

/**
 * Second shake, then look: add up the arrows (+1 / −1) and divide by N.
 * That number squared is the chance of landing on the starting spot.
 * All same colour → 1 (always the start). Mixed → 0 (never the start).
 */
export function secondShakeAndLook(arrows) {
  const amplitude = arrows.reduce((sum, a) => sum + a, 0) / arrows.length;
  const pStart = amplitude * amplitude;
  return { amplitude, pStart, landsOnStart: Math.random() < pStart };
}

/** Worst-case checks for a classical computer that must be 100% sure. */
export const classicalWorstCase = (n) => n / 2 + 1;

/** Checks the quantum way needs, for any deck size. */
export const quantumChecks = () => 1;
