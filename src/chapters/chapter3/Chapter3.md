# Chapter 3 – Quantum Computing
 
## Physics and definition
 
There is a popular myth that says quantum computers are fast because they try every answer at once. But this is not entirely true. A quantum superposition does explore many paths, but that alone is useless. You also need an operation where the paths interfere like waves, so the wrong answers cancel each other out and the right answer's amplitude (think of it as the height of a wave, which can be positive or negative) grows. This idea is captured by the Deutsch–Jozsa algorithm, which can be played as a simple card game.
 
## Gameplay
 
**Setting:** 4 cards lie face down.
 
**Intro card:**
> "Four cards lie face down. Either they're all the same color, or exactly two are red and two are black. You have only 2 checks. Can you be sure which?"
 
### Round 1 – Classical way
 
The player flips cards one at a time, each costing 1 check. With bad luck they can flip two of the same color and run out of checks without certainty, so they must guess. The game then says:
 
> "To be sure, a normal computer needs 3 checks in the worst case. The general rule: for any deck, you need half the cards + 1 checks."
 
### Round 2 – Quantum way
 
The player drags blocks into a track in this order:
 
1. **First shake** – an up arrow appears on every card (all cards are now in play at once).
2. **Ask once** – flip the arrow on every red card, all at the same time. This is one check, so the counter goes up only by one.
3. **Choose one action:**
   1. **Peek now** – the deck collapses to one random card. You can't see its arrow, so you learn nothing about the colors. This is no better than guessing, and even worse than the classical way, where flipping a card at least shows its color.
      Pop-up: *"Without interference, you're left guessing. This is why quantum computers can't just try every answer at once."*
   2. **Second shake, then look** – the arrows interfere:
      - If all arrows point the same way, they add up, and the result always lands on the starting spot, meaning the cards are all the same color.
      - If arrows are half up and half down, they cancel at the starting spot, so the result never lands there, meaning the deck is mixed.
      - Either way, the player is 100% certain after 1 check.
### Round 3 – Scale up
 
A slider grows the deck exponentially: 4, 8, 16, … up to 1024 cards. A counter shows the classical worst case (half the cards + 1) vs quantum (always 1).
 
## Results
 
Superposition alone gives no advantage; interference is what makes it useful. And it only works for a specific class of problems, so quantum computers are not a solution for everything.
 
However, the advantage here is certainty. With 1024 cards, the 513 vs 1 gap only holds against a classical computer that must be 100% certain. If it only needs to be very likely right, it can flip a handful of random cards and take a guess that will be wrong only with a small chance. So the real quantum advantage here is certainty in one check, not speed against every possible classical method.
 
Additionally, you only get one measurement, so you can't see all the paths at once. The algorithm has to be built so that the one thing you can measure is the thing you want, which is why only certain problems get a quantum speedup.
 
## Simulation rule (for the code)
 
- **Deck:** N cards (4, 8, 16, … 1024). The deck is either all the same color (all red or all black) or exactly half red and half black, chosen at random.
- **Round 1:** each flip shows that card's real color and adds 1 to the counter.
- **Round 2:**
  - *First shake:* every card gets an up arrow of equal size.
  - *Ask once:* arrows on red cards flip down. The counter goes up by exactly 1 for the whole step.
  - *Peek now:* show one card chosen uniformly at random. Do not show its arrow or its color.
  - *Second shake, then look:* add up the arrows (up = +1, down = −1) and divide by N. The chance of landing on the starting spot is that number squared. So all same color gives 1 (always the starting spot), and a mixed deck gives 0 (never the starting spot; show it landing somewhere else).
- **Round 3:** classical counter = N/2 + 1; quantum counter = 1.
 