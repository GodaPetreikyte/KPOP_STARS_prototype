# Pick your position: sing it, rap it or dance it (the concert's core)

> From `/loop-revamp`, 2026-12-17 (`design/ideas/loop-revamp-2026-12-17-pick-position.md`, direction A, recommended). Replaces `line-distribution.md` as the default concert; its switching prototype becomes **Mix**.
> Audience: 6–12 (`design/audience.md`). Pillars: all three (immersive, a real rhythm game, "I am the idol"). Business frame as in `loop-revamp-2026-12-16.md`.
> Status: idea, ready for `/design-system`.

## The player's moment
She taps Tokyo. The girls are in the dressing room; she swaps a skirt for the one with stars, and the crowd
meter jumps. Then three big icons: a mic, a cap, a shoe. Last week she was a dancer, but yesterday her rap
badge turned gold, so she taps the cap. The lights go up, the girl in the cap steps forward, and circles
start popping over the stage, dots flying into them on the beat. Halfway through, a long trail of dots
appears: the chain she unlocked yesterday. She drags through it, and the crowd roars.

## How it reads without words
- **The positions:** three icons (mic, cap, shoe), the same in Training, on the city card and on the hub
  girls.
- **The ranks:** a badge colour per position (bronze, silver, gold, crystal, rainbow). The title is written
  under it for readers.
- **The gate:** the city pin shows the badge it needs. A position without it is greyed on the city card;
  the hint hand points to that Training room.
- **A new input:** at a rank-up the idol shows it once (about 5 s), then it is practised in Training.

## Rules
1. **One position per concert.** The whole song is played in the chosen minigame:
   - **Vocal:** Melody Keys tiles (`keys.js`), *which* note.
   - **Rap:** Beat Rings, the team's initial-idea mechanic (a dot flies in to a circle; tap as it lands),
     *when* and *where*. Ported from `Initial idea/stage/engine.js`.
   - **Dance:** the swipes (`swipe.js`, `chart.js`), *how*.
   The camera and spotlight follow your girl; the other two perform beside her.
2. **Three positions, never more** (the four-test stopping rule, `loop-revamp-2026-12-16-roles.md`).
3. **Every song is playable in every position.** Charts are generated: tiles from the lyrics
   (`IsKeys.tilesFor`), swipes from the moves (`IsChart.build`), rings by a seeded walk.
4. **Training is three ranked rooms.** Each is the concert's minigame without the crowd: a run of about
   45 s on a song you own, no tutorial, no fail. Every hit fills the rank bar. No daily cap, no energy.
5. **Titles, not numbers:**
   | Rank | Vocal | Dance | Rap |
   |---|---|---|---|
   | 1 bronze | Rookie Vocalist | Rookie Dancer | Rookie Rapper |
   | 2 silver | Rising Voice | Groove Maker | Beat Starter |
   | 3 gold | Star Singer | Main Dancer | Flow Rider |
   | 4 crystal | Crystal Voice | Dance Machine | Mic Master |
   | 5 rainbow | Legend Vocalist | Legend Dancer | Legend Rapper |
   Avoid "Golden" in titles: it is the *KPop Demon Hunters* hit.
6. **Ranks unlock inputs on stage**, and only Training unlocks them:
   | Rank | Vocal | Dance | Rap |
   |---|---|---|---|
   | 2 | hold notes | swirls | double taps |
   | 3 | slides (glide between keys) | twirls | chains (drag through dots) |
   | 4 | long high notes, the crowd waves | diagonals | call and response with the crowd |
   | 5 | a signature stage effect | a signature stage effect | a signature stage effect |
7. **The gate is a rank.** Each city needs a rank (a badge); it opens in every position that has it. The
   first city needs only rank 1, so onboarding leads straight to Seoul. A gate never asks more than about
   3–4 runs beyond the expected path.
8. **No prep but the dress-up.** Learning the song and Studio are cut; the outfit still adds fans.
9. **Mix ⭐ is hard mode.** Opens once all three positions have a rank. The song switches between positions
   by section (`sections.js`). Its reward: an All-Rounder star on the city and a stage effect or outfit
   piece earned only in Mix. No timer: it stays until earned.
10. **One result.** Fans, stars and medals as today; stars are kept per city and position.

## What changes in the build
| Today | Becomes |
|---|---|
| Prep: learn the song, Studio, dress-up | Dress-up only, then the position picker |
| Training: trace lessons (once) and a Songs shelf | Three ranked rooms, each a real minigame run |
| Cities need a level and a lesson | Cities need a rank badge (in any position) |
| The concert: swipes only | Swipes, keys over the whole song, or Beat Rings |
| Song parts muted until learned | Cut: the whole song always plays |
| The switching prototype as the next default | Mix, the hard mode |

Reused: the stage, crowd, fans and results (`concert.js`); `chart.js` building from learned moves (now
from Dance rank); `keys.js` tiles and judging; `sections.js` for Mix; the dress-up; medals; My Show.
New: the position picker; `rings.js` (Beat Rings); hold notes and slides in `keys.js`; doubles and chains
in `rings.js`; the room screen and the rank save; the city badge.

## Content per comeback
As today (a song with lyrics, looks, a stage, a city) plus a rank badge for the city and a section map for
Mix. A drop can add a new rank and input at the top of a ladder (code).

## Open questions
- Do kids grind a room with no crowd? (The test: the Dance room with Tokyo gated on Groove Maker.)
- Should concerts fill the rank bar too, or only Training?
- Is the XP level still needed, or only fans for the fan club and coins?
- Which position do kids pick first, and do they try the others?
- How are the tutorial moves of onboarding taught without tracing (a 5-second demo, or one trace)?
- Does the lead accept one position per concert, with Mix as the only mixing?
