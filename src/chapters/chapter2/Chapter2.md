# Chapter 2 – Beat the Referee (Bell inequalities)

## How to build this chapter (read first)

- This is Chapter 2 of **Exploring Quantum** (CCST9077). The game already exists: Phaser 3 + Vite + plain JavaScript. Build this chapter **inside the existing project**, the same way Chapters 1 and 3 are built. Do not make a separate HTML/CSS app.
- Only create or edit:
  - files in `src/chapters/chapter2/`
  - assets in `public/assets/chapter2/`
  - the Chapter 2 entry in `src/data/chapters.js` (title: `Beat the Referee`, description: `Can Alice and Bob win more than they should?`)
- Do not change shared files (`src/ui/*`, `src/config.js`, `BaseChapterScene.js`, `main.js`, `src/scenes/*`, `README.md`) or other chapters. If something shared seems necessary, stop and ask me first. Helpers only this chapter needs (rule card, dial, loop puzzle, etc.) go in the chapter2 folder.
- Use the same file layout as Chapter 1 and 3: `Chapter2Scene.js` (flow), `text.js` (every word the player reads), `simulation.js` (all maths, no Phaser), one file per game object.
- Use the existing look: `COLORS` / `FONT_FAMILY` from `config.js`, `showInfoCard` for story/explanation cards, `createButton`, `createSlider` if useful, `wait` / `tweenAsync` for animations, the same bottom title / info text / buttons layout as Chapter 3. Game is 1280 × 720.
- Art: simple filler SVGs for now (Alice, Bob, referee, photon/polarizer). I will draw final PNGs later.
- End of chapter: `this.exitToChapters()` (or start `Chapter3`), like the other chapters. No separate integration code.
- Commit nothing.

The target audience has no previous knowledge of quantum physics or maths. The chapter should take about 3–5 minutes. Prioritise gameplay over long explanations, and make every interaction functional.

## Physics and definition

A referee plays a game with Alice and Bob, who are far apart and cannot communicate. With ordinary (classical) strategies, the best possible winning chance is 75%. This limit is a Bell inequality (the CHSH inequality). With entangled photons and polarizers at the right angles, Alice and Bob can win about 85.36% of the time. They do not send any message: entanglement gives stronger correlations, not faster-than-light communication.

## Gameplay

### Intro card

**Title:** Chapter 2 · Beat the Referee

"A referee challenges Alice and Bob to a game. They are separated and cannot communicate during the game. However, they can agree on a strategy beforehand. Win more than 80% of 1,000 automatically played rounds to beat the referee."

**Rules card** (short sentences, with a small visual example):
- The referee randomly sends each player either a BLUE or a YELLOW question.
- Neither player can see the other player's question.
- Each player responds with LIGHT or DARK.
- If both receive BLUE, their answers must be opposite.
- In every other case, their answers must be the same.
- All four question combinations are equally likely.

Button: START. Understandable in about 20–30 seconds.

LIGHT and DARK tokens have a symbol as well as a colour (e.g. ☀ LIGHT / ● DARK). BLUE and YELLOW question cards also show a letter or shape, not just colour.

### Round 1 · Classical strategy

Two rule cards, one for Alice and one for Bob. Each card has:
- Answer to BLUE: LIGHT or DARK (click to toggle)
- Answer to YELLOW: LIGHT or DARK (click to toggle)

A PLAY button and an attempt counter. On PLAY, lock the cards until the simulation finishes.

Run 1,000 rounds. Show the first five rounds one by one with short animations: Alice's question, Bob's question, Alice's answer, Bob's answer, win or lose, and a short reason ("Both BLUE → must be opposite"). Then fast-forward the remaining 995 with an animated counter or progress bar. A SKIP button skips the animation.

**Results shown:** total rounds, wins, losses, observed win %, expected win % (calculated exactly from the four question combinations), and the target (> 80%).

The player can change the strategy and retry. After 3 completed attempts, unlock Round 2 regardless of score. A lucky classical run must not skip ahead.

### Round 2 · The Strategy Wall

Show all 16 deterministic strategies (Alice's 4 cards × Bob's 4 cards: LIGHT-LIGHT, LIGHT-DARK, DARK-LIGHT, DARK-DARK) as a compact 4 × 4 grid with each one's exact win %: eight show 75%, eight show 25%, none higher. Clicking a cell shows its answers and which question combinations it wins. Keep it brief.

**The Impossible Loop.** Four dots in a square, clockwise:
- top-left: Alice-BLUE, top-right: Bob-BLUE, bottom-right: Alice-YELLOW, bottom-left: Bob-YELLOW

Four links between neighbouring dots:
- Alice-BLUE ↔ Bob-BLUE: OPPOSITE
- Bob-BLUE ↔ Alice-YELLOW: SAME
- Alice-YELLOW ↔ Bob-YELLOW: SAME
- Bob-YELLOW ↔ Alice-BLUE: SAME

Each dot shows LIGHT or DARK; clicking it switches. A link is green with ✓ when its rule is met, red with ✗ when not. Challenge text: "Make all four connections green." Live counter: "Connections satisfied: X / 4". It is impossible to get 4.

After 5 clicks or 20 seconds (whichever is first), the referee explains:

"Follow the loop around. Three links tell you to stay the same, and one tells you to switch. Go all the way around, and you'd have to come back to the opposite of where you started. That's impossible!"

"Each link represents one question combination. Three out of four is the best you can achieve. That's why the classical limit is 75%."

Then: "This limit is called a Bell inequality, specifically the CHSH inequality. It applies to classical strategies where each player's answer depends only on their own question and any instructions or randomness shared beforehand."

Optional: "Flipping coins only mixes these existing strategies. It cannot beat 75% either."

CONTINUE button. The player does not need to solve the puzzle.

### Round 3 · Quantum strategy

Alice: "What if our answers aren't decided until we measure? Let's try using quantum particles."

Short illustration: Alice and Bob each get one photon of an entangled pair and a polarizer (a filter that can be rotated). The game rules stay the same.

"If a photon passes through the filter, the answer is LIGHT. Otherwise, the answer is DARK."

Reuse the Round 1 rule cards, but each of the four settings (Alice-BLUE, Alice-YELLOW, Bob-BLUE, Bob-YELLOW) is now a rotating dial with − / + buttons, in 7.5° steps, with the angle shown next to it. A live meter shows the expected win % and updates whenever an angle changes. Goal: expected win % above 80%.

**Hints** (a HINT button, one more each time):
1. "For question combinations requiring the same answers, try keeping the angles close together."
2. "For question combinations requiring opposite answers, try separating the angles."
3. "Try setting Alice's BLUE angle to 0° and her YELLOW angle to 45°."
4. Reveal the optimal set-up: Alice-BLUE 0°, Alice-YELLOW 45°, Bob-BLUE 67.5°, Bob-YELLOW 22.5° (expected 85.36%).

PLAY locks the dials and simulates 1,000 rounds (a fresh entangled pair each round). First five animated, then fast-forward, with SKIP. Show both measurements as separate local actions: **never animate anything travelling between Alice and Bob.**

Victory: observed win % strictly above 80% (exactly 80% is not a win). Otherwise the player can change the angles and retry. Always show expected and observed %.

After winning, show a comparison: classical limit 75% · target > 80% · quantum limit ≈ 85.36% · your result. Add one line: even the best quantum strategy cannot reach 100%.

### Victory dialogue

Bob: "Wait... we didn't send each other any messages. How did we win?"
Alice: "We couldn't choose our answers, but our entangled particles produced stronger correlations."
Referee: "You have beaten the classical limit, not the speed of light."

Make it feel like a story moment (characters, short lines, click to advance), not a textbook.

### Ending · Real science

"John Bell showed that quantum physics could be tested against our classical understanding of nature. Real experiments have confirmed that quantum correlations can exceed the classical limit."

"In 2022, Alain Aspect, John Clauser, and Anton Zeilinger received the Nobel Prize in Physics for pioneering experiments involving entangled particles and Bell inequalities."

"Bell experiments can also help certify unpredictable random numbers under appropriate assumptions. These numbers have applications in cryptography and cybersecurity."

Then a "Chapter complete" card with buttons: Replay chapter / Back to chapters (same as Chapter 1 and 3).

Small labels on cards where it fits: **Story**, **Simplified simulation**, **Real science**. A small step indicator (Intro · Round 1 · Round 2 · Round 3 · Ending) near the top.

## Results

Classical strategies can win at most 75% on average: every one of the 16 rule-card combinations scores 75% or 25%, and the loop shows why no strategy can satisfy all four question pairs. With entangled photons, the best angles win about 85.36% on average, which beats the 80% target. A single run of 1,000 rounds fluctuates around the expected value, so a lucky classical run might pass 75% and an unlucky quantum run might fall below 80%. Nothing is sent between Alice and Bob.

## Simulation rule (for the code)

All in `simulation.js`, plain functions, no Phaser:

- Questions: each player independently gets BLUE or YELLOW with 50/50 chance.
- Win rule: BLUE-BLUE wins only if answers are opposite. The other three combinations win only if answers are the same.
- Classical expected win % = (number of the 4 question combinations the strategy wins) / 4. Calculate it exactly, do not simulate.
- Classical simulation: 1,000 rounds with random questions, answers read from the rule cards. Never cap or adjust the results.
- Strategy wall: all 16 strategies with exact win %. Must give exactly 8 × 75% and 8 × 25%.
- Loop: a link is satisfied by the same rule as its question combination. 4/4 must be impossible.
- Quantum: P(same) = cos²(Alice's angle − Bob's angle) (convert degrees to radians). P(opposite) = 1 − P(same). BLUE-BLUE wins with P(opposite), the other three with P(same). Expected win % = average of the four. Never hardcode percentages.
- Quantum simulation, per round: random questions → the two angles → P(same) → Alice's answer is LIGHT/DARK 50/50 → an independent random number: if below P(same), Bob gives the same answer, otherwise the opposite → check win. This is a simulation of the joint measurement statistics, not Alice sending information to Bob. Don't present it that way in the game.
- Every simulation is exactly 1,000 rounds. Victory needs observed > 80%.

## Scientific accuracy (must follow)

- Keep expected (theoretical) and observed (simulated) results clearly separate.
- Never force classical results below 75% or quantum results to 85.36%.
- Do not suggest faster-than-light communication, or that photons communicate.
- Do not describe the quantum strategy as choosing better predetermined answers.
- Do not claim Bell's theorem rules out every deterministic interpretation, or that browser randomness is certified quantum randomness.
- Formulas stay behind the scenes, unless the player opens an optional "How it works" card.

## Player experience

- SKIP for the 5-round animations. PLAY cannot be double-clicked into two simulations. Cards and dials are locked during a simulation.
- Clear feedback on both win and fail. Short, smooth animations.
- Never use colour alone (✓/✗, symbols, letters).
- Replay resets everything (scene objects are reused: reset all state in `create()`).

## Checks before finishing

Automated checks of `simulation.js` (a small Node script is fine; do not add it to the game):
1. BLUE-BLUE wins only with opposite answers; the others only with the same answers.
2. 16 strategies generated; exactly 8 at 75%, 8 at 25%, none higher.
3. No loop assignment satisfies all four links.
4. Equal angles → P(same) = 100%. Angles 90° apart → P(opposite) = 100%.
5. Optimal angles → 85.36% overall and for each of the four question pairs.
6. Every simulation is exactly 1,000 rounds; classical and quantum results vary between runs.
7. Exactly 80% is not a victory.
8. Over many quantum rounds, Alice's and Bob's own answers are each about 50% LIGHT.

Then `npm run build`, and play the whole chapter through in a headless browser: angle steps of 7.5°, loop explanation after 5 clicks or 20 s, Round 2 unlocking after 3 attempts, double-click protection, replay, and no console errors.

Report: files created/changed, what to test, anything you decided that is not in this doc.
