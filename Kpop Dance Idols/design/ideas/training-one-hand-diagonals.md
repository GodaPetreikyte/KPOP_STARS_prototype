# One hand leads, two hands shine (plus diagonal moves)

> From `/audience-fit brainstorm` on the Training minigame, 2026-12-14. Picked: ideas #1 (one hand is always enough, two hands earn a bonus) and #2 (diagonal one-hand moves).
> Audience: 6–12 (`design/audience.md`). Pillar: **Be the idol**.

## Why
- Hitting both sides at once on a beat is the hardest gesture in the young-kids lens, and many 6–7-year-olds can't do it reliably. On a tablet lying flat, kids use index fingers, not two thumbs.
- Today one hand on a two-arrow move keeps the combo but costs the move's star (`miss()` → `half`).
- Training gets boring once all 7 moves are learned. New one-sided moves add a lesson and a reason to come back.

## The player's moment
A 6-year-old with the tablet on her lap swipes ↑ with one finger. The move counts: the girls hit the pose, PERFECT, and fans cheer. Her 11-year-old cousin swipes both sides at once and gets a bonus "DOUBLE!" pop with extra fans. Later, a new lesson called **Points** brings an arrow on just one side, ↗. She swipes it with the thumb already on that side, and her idol points up at the crowd.

## Rules
1. **One hand is always enough.** Any move is a full hit as soon as one hand swipes it right: fans, combo, pose, praise word, and no lost star.
2. **Two hands are a bonus.** If the other side is also swiped inside the window, "DOUBLE!" pops with extra fans (a quarter of a hit's worth, `IS_DOUBLE.fans`, so a skilled player's fans grow by at most a quarter and the fan club's pacing holds). It never affects stars.
3. **Diagonal moves are one arrow in the middle of the screen**, like the swirls: ↗ Point Up, ↖ Shine, ↙ Swoop (moved from the sides on the team's call, 2026-12-14: an arrow on one side looked lopsided). A swipe from anywhere counts. Each prompt shows one arrow. A phrase never mixes a diagonal with ↑ or ↓.
4. **The direction check stays generous.** A swipe close to the arrow counts; only a swipe going the opposite way is "Other way!". Timing grades the praise word, as in the concert.
5. **Training teaches one hand first.** A two-arrow move is learned when one side is traced; the other track is optional.

## How it reads without words
- One arrow means one finger. Two arrows mean you *can* use two, and the DOUBLE pop shows the reward.
- The idol's pose mirrors the arrow, pointing the way you swiped.

## Needs from existing systems
| Area | Change | Files |
|---|---|---|
| Hit rule | A hit on the first correct hand; the second hand adds DOUBLE and bonus fans; a half-hit no longer costs a star | `concert.js` (`hand`, `hit`, `miss`), `training.js` |
| One-sided prompts | Moves with a single direction (`dirs: { R: [1, -1] }`); guides, teach hands and autoplay handle one side | `consts.js IS_MOVES`, `swipe.js`, `chart.js` |
| New lesson | Points: three moves, opening after Seoul, tracing one track | `IS_LESSONS`, `trace.js` |
| Dance clips | Loops the current moves don't use, chosen by eye | `IS_MOVES[].clips` |
| Tuning | DOUBLE bonus share | `consts.js` |

## Risks for this audience
- **The left edge.** TutoBits has a slider strip on the left, so a left-side diagonal that starts near the edge could land under it. Keep left guides inset.
- **Mirrored stages.** Some cities show the side girls as mirror images. The idol's pose must still point the same way as the arrow, or it reads as wrong.
- **DOUBLE might read as "I did it wrong" to the youngest.** Keep it as a pure extra: a bonus pop, never a "half" or a grey arrow.

## Playtest questions
1. On a tablet lying flat, do 6–7-year-olds finish a whole show with one finger, and do they notice and try DOUBLE on their own?
2. Do kids swipe ↗ diagonally, or straight up? Does the idol's pose show them the difference?
3. Holding a phone, do kids swipe one-sided arrows with the thumb on that side, or move their whole hand across?
