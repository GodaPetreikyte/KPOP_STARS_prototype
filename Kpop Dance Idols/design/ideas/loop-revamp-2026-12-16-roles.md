# Loop revamp: Idol Stage, the concert's core (one mechanic or many?)

> Date: 2026-12-16 · Build: branch `design-market-loop` at 9498173 · Skill: `/loop-revamp` (focus: core)
> The question (game designer): the project lead doesn't want the concert to rest on one mechanic ("what if
> some players want piano tiles instead of swipes?"). Where does adding mechanics end, and how do we avoid a
> mixed salad with no link between its parts?
> Evidence: `design/audience.md`, `design/reviews/market-fit-whole-game-2026-12-15.md`,
> `loop-revamp-2026-12-16.md`, `loop-revamp-2026-12-16-practice.md`, the code (`keys.js`, `myshow.js`,
> `concert.js`). Business frame as in `loop-revamp-2026-12-16.md` (not asked again).
> Facts marked *(memory)* are general knowledge, not re-checked today.

## The disagreement, read as goals

**The lead is right about the worry.** A 6-year-old and a 12-year-old don't have the same hands
(`audience.md`: touch and timing floors), and a child bored of swiping has nowhere else to go *inside* a
concert today.

**The designer is right about the cure.** "Add a mechanic for every player who might not like one" has no
stopping rule. Each mechanic needs its own charts, judging, teaching and testing, and each one added makes
the others shallower. The successful games point the same way:
- Rhythm Heaven: dozens of minigames, but one or two buttons. The variety is in content, not input *(memory)*.
- The Netflix KPop Demon Hunters rhythm minigame: taps only (market-fit report).
- None of the market-fit set lets you pick your input per song.

**What she wants, as requirements instead of a mechanic:**
1. **No child is shut out of the concert by one gesture** (accessibility).
2. **A child tired of swiping still has something to play** (variety).

Neither needs a mechanic per taste. Both need a rule for which mechanics may enter at all.

## The stopping rule: roles, not mechanics

A mechanic enters the concert only if it passes **all four**:
1. **It is a real part of an idol's performance**: singing, dancing, maybe the fans' call-and-response. It keeps "I am the idol".
2. **It plays on the same song and beat** the stage already follows.
3. **It feeds the same results**: the same fans, stars and stage reactions. One game with several ways in, not several games.
4. **It is already practised in prep or Training.** No new tutorial.

Piano tiles passes: it is the **Sing** role, Melody Keys from prep. A match-3 or a puzzle never passes,
however many players might like it. That is where it ends: a performance has only a few roles, so the list
stops at two or three by definition, not by taste. Precedent: Rock Band, where one band plays one song and
each player picks guitar, drums or vocals *(memory)*.

## Today's loop (the core)

```
 PREP: learn the song (Melody Keys), the dance (Studio), dress up
        |
        v
 CONCERT: swipe the moves on the beat  ->  fans, stars, coins  ->  replay for 3 stars / medal
        ^                                                              |
        +-------------- the next city, My Show, Training ---------------+
```

**The weak link** in the core: one input for every child. A 6-year-old who finds swipes hard, or a
10-year-old bored of them, has no other way into the concert. Melody Keys is played only in prep and
Training, and it never reaches the stage.

## Seeds
1. One deep mechanic: swipes only, with variety from content.
2. Choose your mechanic before each concert.
3. Roles: pick Dance or Sing, and the group performs the rest.
4. Medley: the song's structure switches the input (verse swipes, chorus tiles).
5. Difficulty modes only: Easy, Normal, Encore.
6. An assist mode that plays one hand for you.
7. A third role: the fans' cheer (call-and-response taps).
8. A two-player duet, each player taking a role on one tablet (builds on `duet-one-tablet.md`).

## Direction A: One mechanic, deep
**Pitch:** "Dance the show." Swipes only; variety from new songs, moves, swirls and stages; Easy for the
youngest, Encore and medals for the oldest (`encore-for-older-kids.md`).
**Kept / changed / cut / new:** keeps today's concert; new: Easy and Encore modes.
**Updatable:** a comeback is a song and moves, data plus music.
**Risk:** the lead's goal 2 stays unmet inside the concert.

## Direction B: Choose your mechanic
**Pitch:** "Play it your way." Swipes, tiles or more, picked before each concert.
**Cost:** each mechanic needs its own charts, judging and balance, for every song.
**Risk:** tiles are about words, not the dance, so "I am the idol" weakens in tile concerts. This is the
mixed salad.

## Direction C: Roles: Dance or Sing (recommended)
**Pitch:** "Sing it or dance it: you're the star either way."
**The loop:** before the show you pick **Dance** (today's swipes) or **Sing** (Melody Keys tiles over the
stage). The group performs the other part on its own. Everything else is shared: the song and chart, fans,
stars, the stage, the crowd sing-along at 3★.
**Kept:** the whole concert, prep, the rewards. **New:** the role picker (pictures only), the Sing input on
stage, "try the other role" on the results.
**Reuses what's built:** My Show's Watch mode already has the girls dance without prompts
(`concert.js` `watching()`); `keys.js` already makes the tiles from the lyrics and judges them.
**Cap:** two roles at launch. A third (the fans' cheer) only if a playtest asks for it.
**Marketable:** "Sing it or dance it" reads in 3 seconds; the store shot is the same stage with the tiles
over it.
**Updatable:** a comeback still adds one song; the Sing tiles come from its lyrics, so no extra charting.
**Risk / riskiest assumption:** that Sing feels like being the idol as much as Dance does, and that kids
use the choice.

## Direction D: Medley
**Pitch:** "Every part of the song plays differently." Swipes in the verse, tiles in the chorus.
**Risk:** variety without choice; the hardest to teach; switching inputs mid-song is hard under 8
(`audience.md`: two controls at once is hard under 8).

## Scores
| | A One deep | B Choose | C Roles | D Medley |
|---|---|---|---|---|
| Audience fit | 4: one gesture to learn | 3: more to learn | **5**: a fallback for every hand | 2: switching is hard under 8 |
| Team goals (immersive, real rhythm, "I am the idol") | 5: dancing *is* the idol | 3: tiles lose the dance | **5**: singing and dancing are both the idol | 4 |
| Market gap (rhythm depth, kid-safe) | 4 | 3: shallower in each mechanic | **5**: no kid-safe game offers it | 3 |
| Marketable | 3 | 3 | **5**: "Sing it or dance it" fits in 3 seconds | 3 |
| Updatable (one comeback = one song) | 5 | 2: every song charted per mechanic | **4**: Sing tiles come from the lyrics | 3 |
| Build cost from today | 5 | 2 | **4**: Watch mode plus `keys.js` | 2 |
| Risk | 3: goal 2 unmet | 2: salad, balance | **4** | 2 |

## Recommendation
**C, capped at two roles, with A's depth inside each role** (Easy and Encore, medals).
**Cut:** a per-concert mechanic picker beyond the roles; a third role unless a playtest shows the need; any
mechanic that isn't a performance role, ever.
**To the lead:** *"Yes, players can play the concert the way they like: as the dancer or as the singer.
And here's the rule for why it stays at those two."*

## Systems of direction C

**Essential:** the role system (below), the shared chart and results (built).
**Secondary:** the "try the other role" button; a third role (the cheer); a duet where two players take a
role each.

### The role system through the 16 questions
| # | Question | Answer |
|---|---|---|
| 1 | Name | **Roles**: before a concert you pick Dance (swipe the moves) or Sing (tap the words); the group performs the rest |
| 2 | Scaling problem | Each role doubles tuning and testing per song. Capped by the four-test rule; Sing's tiles are generated from the lyrics (`keys.js` `tilesFor`), so a new song costs no extra charting |
| 3 | Reset point | Each concert, at the role pick |
| 4 | Variety at each reset | The other role on the same song (data: the same chart, a different input); a new comeback brings new moves and new words for both |
| 5 | Core and secondary | Core: two roles, one shared result. Secondary: the role picker's art, "try the other role", the cheer role, duet |
| 6 | Modules | The chart (`chart.js`), the Dance input (`concert.js`, `swipe.js`), the Sing input (`keys.js` drawn over the stage), the shared results (`concert.js` results, `save.js`). Each runs alone; Watch mode already runs the concert with no input |
| 7 | Maintenance | **Frustrated:** picks a role that's too hard and doesn't know they can switch, so the results show the other role as a picture button. **Bored:** the other role, then Encore. **Confused:** which role am I? The picker shows the girl with a mic or dancing, no words |
| 8 | Player experience | "I'm the star whichever way I perform": the stage reacts the same to a sung word as to a swiped move |
| 9 | How it resets the experience | Switching role makes a known song new: new hands, same music |
| 10 | The problem it solves | No child is shut out of the concert by one gesture; a child tired of swiping has something else to play (the lead's two goals; `audience.md` touch and timing floors) |
| 11 | Who it entertains | 6–8 (tiles are a single tap, easiest for small hands); 10–12 (two roles to master, medals in each); pairs (a duet later) |
| 12 | Games in the conversation | Netflix's KPop Demon Hunters minigame (taps only), Just Dance (dance only), Rhythm Heaven (one input, much content) *(memory)*, Rock Band (roles) *(memory)* |
| 13 | What solves it | One chart and one result with two inputs: variety of input, unity of output |
| 14 | What doesn't | A child who dislikes rhythm itself. My Show and the wardrobe are the answer for them, not a third mechanic |
| 15 | Expectation and steps beyond | Kids expect one way to play a rhythm game; picking singer or dancer is one step beyond, and it matches how they pretend-play idols |
| 16 | Who has done it | Rock Band and Guitar Hero: instruments as roles on one song, a long-running series *(memory)*. No kid-safe idol game offers it (market-fit report) |

## Test first
**The riskiest assumption:** Sing feels like being the idol as much as Dance does, and kids use the choice.

**The smallest test:** one city, one song. Watch mode (the girls dance alone) plus the `keys.js` tiles on
stage. 6–8 kids aged 6–12 play both roles.

**What to watch for:**
- Which role they pick first.
- Which one they replay.
- Whether they say "I was singing" or "I was dancing", against "I was pressing tiles".
- Whether the youngest do better with Sing than with Dance.

**Stages if it passes:**
1. The Sing role for all three songs. *Proves:* it works for every song without hand charting.
2. The role picker with pictures and "try the other role" on the results. *Proves:* kids switch on their
   own, without words.
3. Encore and medals per role. *Proves:* the oldest have depth in each role.

## Questions for playtests and the project lead
- Did a playtest show kids rejecting swipes, or is it a guess?
- When a child "doesn't want to swipe", is that because swiping is too hard (fixed by Easy) or because it
  gets repetitive (fixed by content and the other role)?
- Would "dance or sing, both are you on stage" meet what she means?
- If one role is clearly preferred in the test, do we keep both, or make the preferred one the main role?
