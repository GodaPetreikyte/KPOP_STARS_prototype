# Line distribution: sing it, rap it, dance it (the concert's core)

> From `/loop-revamp`, 2026-12-17 (`design/ideas/loop-revamp-2026-12-17-positions.md`, direction A, recommended). Builds on the four-test stopping rule in `loop-revamp-2026-12-16-roles.md`.
> Audience: 6–12 (`design/audience.md`). Pillars: all three (immersive, a real rhythm game, "I am the idol"). Business frame as in `loop-revamp-2026-12-16.md`.
> Status: **replaced as the default concert by `pick-your-position.md` (2026-12-17)**: one position per concert, and this switching concert becomes its opt-in hard mode, **Mix**. Its rules still describe Mix. Earlier: idea, ready for `/design-system`. **The switching prototype is built** (2026-12-17, `idol-stage/sections.js`: Seoul's chorus as Melody Keys tiles between swipes; README "Line distribution"). Next: run the playtest plan in the brainstorm.

## The player's moment
The lights go up in Tokyo. She swipes the girls through the opening moves, *up, out, swirl*. Then the
music lifts, the camera swings to the blonde girl, a pink mic pops over her head, and coloured tiles start
falling over the stage: the chorus is hers to sing. Every word she taps lights up over the crowd. Then the
beat drops hard, the girl in the cap steps forward, and a ball starts bouncing along the rap line, faster
than anything she's tapped before. She gets most of it. The dance break swings back to swipes, and as the
final chorus starts, the whole crowd sings it with her.

## How it reads without words
- **Whose part it is:** the girl who owns the section steps into the spotlight and the camera follows her.
- **The rap's circles:** a circle appears where the rapper points, a dot flies in and a ring closes on it;
  the moment it lands is the tap. Kids know it from the shrinking-ring games.
- **Which game:** her position's icon pops over her (mic for vocal, cap for rap, shoe for dance), then two
  beats of count-in, then the game appears where the hands go.
- **Pass the mic:** a mic button glows at the side during a section; a tap hands it to the group, who play
  it themselves. No text, no penalty screen, just fewer fans.
- **Practice:** Training and prep show the same three rooms with the same three icons.

## Rules
1. **Three positions, never more.** Vocal, rap and dance are the performance roles. A new mechanic enters
   only if it passes the four tests (a performance role; the same song and beat; the same results; practised
   in Training). Nothing else passes.
2. **The song decides the order.** Each song has a section map: line ranges, each with a position
   (`IS_SONG_PARTS` already holds line ranges per song). Sections last at least about 15 s.
3. **Each position tests one side of rhythm:**
   - **Vocal** (chorus): Melody Keys tiles, three keys, *which* note.
   - **Rap** (verse): **Beat Rings**, the team's initial-idea mechanic: a dot flies in to a circle on the
     stage and you tap the circle as it lands, on the beat. *When* and *where*. Ported from
     `Initial idea/stage/engine.js`.
   - **Dance** (dance break and verses): the swipes, *how*.
4. **One result.** Every hit in any position wins the same fans and stars; the stage, crowd and combo don't
   care which position earned them.
5. **Positions arrive along the tour.** Seoul: dance and vocal. Tokyo: rap joins. A child meets one switch
   before two.
6. **Pass the mic.** Any section can be handed to the group. It plays itself (as My Show's Watch mode) and
   wins the section's fans at a lower rate. Never a fail, never a lock.
7. **What you train is what you play.** Training is three position rooms; prep shows the same rooms,
   filtered to this city's parts ("Your parts for Tokyo"). A city's show opens when each of its positions has
   one star.
8. **Mastery per position.** Stars and the PERFECT medal are kept per song and position; Encore later
   (`encore-for-older-kids.md`).

## What changes in the build
| Today | Becomes |
|---|---|
| Concert: swipes for the whole song | Sections switch between swipes, tiles and Beat Rings |
| Melody Keys only gates the concert | Melody Keys is the vocal part on stage |
| Hub Training (lessons, Songs shelf) and prep (Sing it, Studio) look different | One position-room screen, in the hub and filtered in prep |
| Studio | Cut: prep's dance room is the same practice |
| Song parts: one part per song | A section map per song, each section with a position |

Reused: the stage, crowd, fans and results (`concert.js`), Watch mode for passed sections, `keys.js`
tiles and judging, the swipes, the syllable timing (`lyrics.js` `isSyllables`), the medals and practice
coins.
New: the section switcher and its cue, Beat Rings (`rings.js`, ported from `Initial idea/stage/engine.js`:
layout, timing, Perfect / Great / Good / Miss, forgiving hit areas), pass the mic, the room screen, a rap
section per song.
The initial idea already had these three positions (Mina main vocal, Sora main dancer, Luna main rapper;
`Initial idea/docs/system-design.md`).

## Content per comeback
- A section map (data).
- A rap verse's lyrics if the song has one (text; the songs are instrumental, so no audio change).
- Everything else as today: song audio, looks, stage, city.

## Open questions
- Does the switch excite or confuse 6-year-olds? (The playtest decides; if it confuses, pass the mic
  becomes essential and the youngest start with dance only.)
- Are Beat Rings distinct enough from the tiles? Both are taps; the rings move around the stage, the tiles
  fall into three fixed keys.
- The ring is close to the Netflix KPop Demon Hunters minigame's: keep the comet and our own look.
- Must every song have all three positions, or can a song have two?
- How many fans does a passed section win: half, or a fixed share?
- Does a child pick which girl is "theirs", or are they the whole group?
