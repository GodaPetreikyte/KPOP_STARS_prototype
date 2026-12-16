# Loop revamp: the practice room (song learning, Training, and coins)

> Date: 2026-12-16 · Build: branch `design-market-loop` at afb4b99 · Skill: `/loop-revamp`, focused on the practice minigames and the coin question (a focused brainstorm, not new whole-loop directions)
> Evidence: `design/reviews/market-fit-whole-game-2026-12-15.md`; business frame as answered 2026-12-15 (free + parent-gated packs, monthly drop, original songs, app stores).
> **Team decisions (2026-12-16):**
> - The song's parts are one piano-tiles run over the whole song.
> - The minigames are replayable from Hub > Training.
> - Practice gives coins for **new stars only** (option B).

## The team's direction
"I don't like the vocal minigame being separated into different parts: overwhelming and repetitive. One piano-tile minigame is enough. Those minigames should be in the hub's Training, so players can repeat them as much as they want. Should they give coins, so a player who doesn't want to tour, or is waiting for an update, has another way to earn?"

## Today (from the code)
```
 land -> PREP: Verse (keys) + Chorus (keys, opens the show) + Finale (keys) -> Studio (dance) -> dress -> CONCERT
 Hub > Training: dance lessons only (replayable). Melody Keys: only inside a city's prep.
 Coins: concerts only (5 per 100 fans) -> the wardrobe (whole closet: 1,475 coins).
```
| Weak link | Source |
|---|---|
| A song is learned in 3 runs of the same game, so the 3 songs over 7 cities make 9 runs | `IS_SONG_PARTS`; the team |
| Melody Keys can't be replayed from the hub | `prep.js`, `hub.js` |
| A replay earns nothing once its stars are done | `IS_KEYS.xpPerNewStar`, `IS_TRAIN.xpPerNewStar` (XP only) |

Song sizes: Mirror Mirror 12 lines / 68 words; Three Hearts 15 / 72; Dance Idol 16 / 83, so a whole-song run is about 60–65 s.

## The change
1. **One piano-tiles run per song** (Melody Keys over the whole song). One star learns it and opens the concert.
   - **Stars:** as today, by the share of words sung: 40% / 70% / 90%.
   - **Dropped:** the per-part muffling on stage. A song is learned or not.
   - **Kept:** song stars can show on stage. At 3★ the crowd sings along every chorus.
   - **Also dropped:** the planned Echo Mic and Sing Along variants. One piano-tiles game is enough.
2. **Hub > Training becomes the practice room, with two shelves:**
   - **Songs:** Melody Keys for every song of an open city.
   - **Dance:** lessons and Studio runs per move.

   Both can be replayed any time. The prep still points to them for a new city's song and moves.
3. **Coins for new stars only (option B).**
   - Each new star pays coins and XP: about 15 coins per song star and 5 per move star.
   - Today that's 3 songs × 3★ × 15 + 10 moves × 3★ × 5 ≈ **285 coins**, about 19% of the closet. Each new comeback adds about 45–60.
   - After 3★, a **PERFECT medal** (bronze, silver, gold, by the share of PERFECT hits), shared with the Encore idea (`encore-for-older-kids.md`).
   - Every value is a starting guess, to tune.

## The coin options
| Criterion (weight) | A. No coins | **B. New stars only** | C. Every run |
|---|---|---|---|
| Audience fit (×2) | 3: kids expect something for playing | 5: earn by getting better; a medal to chase | 3: becomes repeating the easiest song |
| The team's goals (×2) | 4: the tour stays the main game | 5: the tour stays the main coin source | 2: practice beats the tour, which weakens "I am the idol on stage" |
| Between drops (×2) | 2: nothing after the stars | 4: medals, and each new song's stars | 4: always pays, until the closet is bought out |
| Economy | 5 | 4: the closet fills a little sooner | 1: the closet in about 50 runs; the outfit-to-fans loop collapses |
| Red flags (market fit) | 5 | 5 | 3: Magic Tiles' grind-for-coins loop |
| Build cost | 5 | 4 | 5 |
| Risk | 3: the room gets ignored | 4 | 2 |
| **Weighted total** | **36** | **45** | **29** |

- **Dropped, a daily coin cap:** a clock that resets each day works like energy, which the lines rule out (market-fit red flags).
- **Fallback if replays should pay something:** a fixed 2–3 coins per finished run. That keeps the tour at least 10× better per minute (a show pays 30–225 coins).

## The practice room through the 16 system questions
| # | Question | Answer |
|---|---|---|
| 1 | Name | **Practice room** (Hub > Training): one piano-tiles run per song, plus dance runs per move, replayable |
| 2 | Scaling problem | The songs (3 today) and moves run out. It grows only with new comebacks |
| 3 | Reset point | Every run; every new comeback's song and move |
| 4 | Variety at each reset | A new melody and words; a new move. The medal gives a mastered song a fresh target. All data apart from the song's audio |
| 5 | Core / secondary | **Core:** one run per song, stars, replay any time. **Secondary:** medals, coins, crowd sing-along at 3★ |
| 6 | Modules | Songs shelf (`keys.js`); Dance shelf (`training.js`); rewards (`save.js`). Each works without the others |
| 7 | Maintenance | **Frustrated:** 60 s is long for a 6-year-old who misses (stars from 40% of words, no fail). **Bored:** only 3 songs. **Confused:** two shelves (use pictures, no words) |
| 8 | Player experience | "I'm rehearsing like a real idol and getting better": every star is a visible step up, on stage too |
| 9 | How it resets the experience | Each comeback brings a song never heard; each medal tier is a new target |
| 10 | The problem it solves | The between-drops "master" layer, a way to make progress without touring, and a shorter prep |
| 11 | Who it entertains | 6–8: learning and the first stars. 10–12: medals |
| 12 | Games in the conversation | Magic Tiles 3, the KPop Demon Hunters Netflix minigame, Rhythm Heaven Groove |
| 13 | What solves it | Coins only for getting better (bounded), and a learned song shows on stage |
| 14 | What doesn't | It adds no new content; only comebacks do. Medals mean little to 6-year-olds |
| 15 | Expectation, steps beyond | Piano tiles of a K-pop song: **about 0 steps beyond** (Magic Tiles, the Netflix minigame) |
| 16 | Who has done it, how far | **Magic Tiles 3:** endless, but monetized by ads and revives (the red flag). **Rhythm Heaven:** practice and medals for about 20 years *(memory)* |

**Essential or secondary:**
- **Essential:** one run per song; the Songs shelf in Training; coins and XP for new stars.
- **Secondary:** the PERFECT medal; crowd sing-along at 3★.

## What it changes in existing docs and code (later, not here)
| Where | Change |
|---|---|
| `idol-stage/README.md` | Prep step 1 and the Melody Keys text |
| The comeback-prep plan | The song-parts and fallback-games sections are replaced |
| `comebacks.js` | `IS_SONG_PARTS` becomes one part per song, or goes. The content check follows |
| `concert.js` | The muffling and per-part lyrics |
| `keys.js` | A whole-song run |
| `prep.js` | One song card |
| `training.js`, `hub.js` | The Songs shelf in Training |
| `save.js` | Song stars per song; coins for new stars |
| `design/gdd/creative-showcase.md` | Rule 9 ("the prep's muffling does not apply") becomes moot |

## Test first
1. **Paper or video test:** a 60 s run against three 20 s runs. Which do kids replay, and do 6-year-olds finish the long one?
2. **Build:**
   - Merge the parts into one run.
   - Add the Songs shelf to Training.

   This proves a shorter prep, and a song learned in one go.
3. **Build:**
   - Coins for new stars.
   - The PERFECT medal.

   This proves whether kids open Training in a week with no new comeback.

## Questions that would change this
1. Do 6–8-year-olds finish a 60 s run, or give up midway?
2. Do kids pick Training on their own when there is nothing new?
3. Do parents see coins from practice as fair, and does a kid who skips the tour still feel the wardrobe is reachable?
