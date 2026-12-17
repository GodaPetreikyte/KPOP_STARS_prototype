# Loop revamp: Idol Stage, the core (positions: vocal, rap, dance)

> Date: 2026-12-17 · Build: branch `design-market-loop` at 61bae2b · Skill: `/loop-revamp` (focus: core, whole loop checked)
> The question (game designer, for the project lead's standard): Training in the hub doesn't match the
> training before a concert, and the concert's mechanic no longer matches what is trained. Should the
> concert have roles (singer, rapper, dancer), with each section of the song its own minigame?
> Builds on: `loop-revamp-2026-12-16-roles.md` (the four-test stopping rule; its "Medley" direction, scored
> low there, is reshaped here), `loop-revamp-2026-12-16-practice.md`, `loop-revamp-2026-12-16.md`.
> Evidence: `design/audience.md`, `design/reviews/market-fit-whole-game-2026-12-15.md`, the code
> (`concert.js`, `keys.js`, `training.js`, `prep.js`, `comebacks.js`, `lyrics.js`, README).
> Business frame as in `loop-revamp-2026-12-16.md` (free, fixed-price packs behind a parent gate, a monthly
> drop, original songs; not asked again). Facts marked *(memory)* are general knowledge, not re-checked.

## Today's loop

```
 HUB TRAINING                         PREP (before a concert)               CONCERT
 lessons: trace new swipes            1 Learn the song: Melody Keys  --X-->  swipes only
 Songs shelf: Melody Keys             2 Studio: replay 3 moves  ------------>  (keys never appear)
 (two different screens)              3 Dress up  ---------------------------> fan bonus
```

| Layer | What the player does | What they get | Weak link (evidence) |
|---|---|---|---|
| Core (seconds) | Swipes the moves on the beat | Hits, fans, combo tiers | **Only one skill is used on stage.** Melody Keys is practised but never played in a concert; on stage it only unmutes the song (`concert.js` song parts; README "On stage") |
| Session (minutes) | Prep's three steps, then a concert | Stars, fans, coins, assets | **Hub Training and prep look different for the same skills**: lessons + a Songs shelf vs "Sing it" + Studio (`training.js`, `prep.js`). The lead's standard "what you train is what you play" fails |
| Meta (days) | The tour, the fan club, the wardrobe, My Show | Cities, unlocks, looks, shows | Holds |
| Live (weeks) | A monthly comeback | A song, looks, a stage, a city | Holds; a section map per song is data |
| Between drops | Replays for 3 stars and medals, My Show, the hub | Medals, saved shows | Holds; positions would add a mastery goal per position |

This is a core problem, not a whole-loop one: fix what the concert asks for, and make Training and prep the
same practice for it.

## Seeds
1. **Line distribution:** each section of the song belongs to a position (rap, vocal, dance) and has its own minigame. (The designer's proposal.)
2. **Pick your position:** choose vocal, rap or dance, and play the whole song in that mechanic.
3. **Minimal fix:** swipes only on stage; Training and prep become one screen.
4. **Swipes plus a sung chorus:** a two-role medley.
5. **A spotlight relay:** each girl owns a position, and the spotlight hands the song between them (a variant of 1).
6. **"Pass the mic":** any section can be handed to the group, who play it themselves, for fewer fans.
7. **Roles unlocked along the tour:** Seoul has dance and vocal, Tokyo adds rap.
8. **A duet:** two players split the positions on one tablet (`duet-one-tablet.md`).

## Direction A: Line distribution, made safe (recommended)
**Pitch:** "Sing it, rap it, dance it: every part of the show is yours."

**The loop, rebuilt:**
- **Core:** a song is split into sections, each owned by a K-pop position. The spotlight and the camera
  move to the girl who owns it, and its minigame takes over:

  | Position | Minigame | What it tests | Built? |
  |---|---|---|---|
  | **Vocal** (chorus) | Melody Keys tiles over the stage | *which* note: pitch on three keys | yes, `keys.js` |
  | **Rap** (verse) | **Beat Rings** (the team's initial-idea mechanic): a dot flies in to a circle on the stage; tap the circle as the dot lands, on the beat | *when* and *where*: pure timing, at a spot on the stage | in the initial idea (`Initial idea/stage/engine.js`, 271 lines); port it |
  | **Dance** (dance break) | the swipes on the beat | *how*: the gesture's direction | yes |

  Each minigame tests one different side of rhythm: three instruments in one band, not three random games.
- **Session:** prep is "Your parts for this city": the three position rooms, filtered to this comeback.
- **Meta:** Training becomes three **position rooms**: Vocal, Rap, Dance, each with its minigame, its
  lessons and its medals. The same room screen is used in the hub and in prep.
- **Live:** a comeback adds a section map (data) and, for a rap verse, its lyrics (text).

**The three fixes that make it safe:**
1. **Positions arrive one at a time along the tour.** Seoul has dance and vocal; Tokyo adds rap. The
   youngest learn one switch before two.
2. **Every section is at least about 15 s, and each switch is wordless:** the girl steps into the
   spotlight, her position's icon pops up, then two beats of count-in.
3. **"Pass the mic."** A child who dislikes one minigame taps the mic icon and hands that section to the
   group: it plays itself, for fewer fans. This answers the lead's "what if they don't want to play like
   that" without another mechanic.

**Kept / changed / cut / new:**
- Kept: the concert's stage, crowd, fans, stars, results; the swipes; Melody Keys; the tour; My Show.
- Changed: the concert switches minigames by section; Training and prep become the position rooms.
- Cut: Studio as its own screen (prep *is* the rooms, filtered); Melody Keys as a gate only.
- New: the section switcher, Beat Rings (rap, ported from the initial idea), "pass the mic", the position rooms.

> **Changed 2026-12-17 (team):** the rap position uses the initial idea's beat mechanic, where a dot flies
> to a circle and you tap it on the beat, instead of the "Flow" pad first proposed. It is the team's own
> mechanic, it is already written (`Initial idea/stage/engine.js`: targets around the screen, a shrinking
> ring, a comet that lands on the beat, Perfect / Great / Good / Miss, a hit radius 1.35× the target for
> small fingers), and the initial idea already had the same three positions (Mina main vocal, Sora main
> dancer, Luna main rapper; `Initial idea/docs/system-design.md`).

**Trend and gap:** K-pop fans know positions and line distribution *(memory)*: the current film's trio
splits into a main vocalist, a main dancer and a main rapper *(memory)*. We take the pattern and keep our
own girls and names. No kid-safe game puts sing, rap and dance into one song (market-fit report: the
Netflix minigame is taps only; Toca has no mechanic).

**Marketable:**
- 3-second hook: the spotlight jumping girl to girl as the input changes.
- Store screenshot: three panels of one song: tiles, the rap pad, a swipe.
- Trailer beat: the chorus drops, the tiles fall, the crowd sings along.
- Shareable (on device): a saved My Show with all three positions.
- Search words: kpop rhythm game, sing and dance game for kids, idol game.

**Updatable:** the content unit is still the comeback. Its song needs a section map and maybe a rap verse
(data and text). Cadence: monthly, as today. Month 3: a new comeback whose dance break uses a new move.

**Between drops:**
- Play: replay any city; pass the mic less each time.
- Create: My Show sets, now with three positions per song.
- Master: three stars and a medal *per position* per song.
- Care: the hub; the girls show their position (mic, cap, dance shoes).
- A sample week in month 2 with no drop: Monday a gold Vocal medal on Mirror Mirror; Wednesday the Rap
  lesson for Shanghai's verse; Saturday a My Show set.

**Risks:** switching mid-song is hard under 8 (`audience.md`: two controls at once is hard under 8, and
the 2026-12-16 roles doc scored a medley low for this); a third minigame to build and tune; the rap verse
must be written well for each song.
**Riskiest assumption:** children aged 6–8 follow a mid-song switch without words, and it feels exciting,
not confusing.

## Direction B: Pick your position
**Pitch:** "Be the singer, the rapper or the dancer."
Choose a position before the show and play the whole song in its minigame while the others perform.
Simplest to learn (no switching), and Training lines up the same way. But a vocal player never dances,
which weakens "I am the idol", and every song must be fully playable in all three mechanics: three charts
per song.

## Direction C: Minimal fix, one mechanic aligned
**Pitch:** "Dance the show."
Swipes stay the only input on stage. Training and prep become one screen, and Melody Keys becomes an
optional warm-up instead of a gate. Cheap and coherent, but it does not meet the lead's request, so it is
likely to be refused.

## Direction D: Swipes plus a sung chorus
**Pitch:** "Dance the verses, sing the chorus."
Swipes for the song, with the chorus as Melody Keys tiles: two positions, one switch per song. Cheaper than
A, but no rap and thin variety.

## Scores
| | **A Line distribution, made safe** | B Pick a position | C Minimal | D Swipes + chorus |
|---|---|---|---|---|
| Audience fit | **4**: switching is a risk under 8, mitigated by fixes 1–3 | 4: no switching | 5: one gesture | 4 |
| Team goals (immersive, real rhythm, "I am the idol") | **5**: you perform every part, and the stage follows you | 3: you never dance as a vocalist | 4 | 4 |
| Lead's standard (train = play) | **5**: one room per position, all used on stage | 5 | 3: drops the keys from the stage | 4 |
| Trend | **5**: positions and line distribution are K-pop's own idea | 4 | 2 | 3 |
| Market gap | **5**: no kid-safe game has sing, rap and dance in one song | 4 | 3 | 4 |
| Marketable | **5**: "Sing it, rap it, dance it" | 4 | 2 | 3 |
| Updatable | **4**: a section map and a rap verse per song (data) | 2: three full charts per song | 5 | 4 |
| Build cost from today | **3**: the switcher, porting Beat Rings, the rooms | 3 | 5 | 4 |
| Risk | **3**: 6-year-olds and mid-song switches | 3 | 4: the lead says no | 4 |

## Recommendation
**A, with the three fixes.** It meets the lead's standard (every trained skill is played on stage), and it
passes the four-test stopping rule from `loop-revamp-2026-12-16-roles.md`: vocal, rap and dance are
performance roles, on the same song and beat, feeding the same results, practised in Training.

**Cut from it:**
- No fourth position, ever: the rule caps it at the three performance roles.
- No choosing your own sections: the song decides.
- No separate Studio screen: prep is the Training rooms, filtered.

## Systems of direction A

**Essential:** the line-distribution concert, Beat Rings (rap), the position rooms (Training and prep).
**Secondary:** "pass the mic" (essential once the test confirms switching works for the youngest, see
below); per-position medals and Encore; the girls' position props in the hub; a duet split by position.

### 1. The line-distribution concert
| # | Question | Answer |
|---|---|---|
| 1 | Name | **Line distribution**: the song's sections each belong to a position; the spotlight moves to that girl and her minigame takes over |
| 2 | Scaling problem | Every song needs a section map; a song with no rap or no dance break has fewer positions. Data only (`IS_SONG_PARTS` already has line ranges) |
| 3 | Reset point | Each section; each song |
| 4 | Variety at each reset | The next position's minigame; a new song changes the order and lengths (data) |
| 5 | Core and secondary | Core: sections, the switch cue, one shared result. Secondary: pass the mic, per-position fans in the results |
| 6 | Modules | The section map (`comebacks.js`), the switcher (`concert.js`), the three inputs (`swipe.js`, `keys.js`, a `rings.js` ported from `Initial idea/stage/engine.js`), the shared results (`concert.js`, `save.js`). Watch mode already runs a concert with no input |
| 7 | Maintenance | **Confused:** "which game is this?", fixed by the spotlight, the position icon and the count-in. **Frustrated:** a disliked minigame, fixed by pass the mic. **Bored:** denser sections and Encore in later cities |
| 8 | Player experience | "Every part of the show is mine": the stage follows whoever has the spotlight, and that is always you |
| 9 | How it resets the experience | Each switch is a small fresh start inside a song |
| 10 | The problem it solves | Training and the concert no longer match (the lead's standard); one input for every child (`audience.md` touch floors) |
| 11 | Who it entertains | 6–8 (short sections, pass the mic); 10–12 (three positions to master); pairs later (a duet) |
| 12 | Games in the conversation | The Netflix KPop Demon Hunters minigame (taps only), Just Dance (dance only), Rhythm Heaven and WarioWare (medleys) *(memory)*, Rock Band (parts in one song) *(memory)* |
| 13 | What solves it | One song, three positions, one result: what you train is exactly what the stage asks for |
| 14 | What doesn't | A child who dislikes rhythm itself (My Show and the wardrobe serve them); the switching risk under 8 needs the playtest |
| 15 | Expectation and steps beyond | Kids expect one input per rhythm game; a switch per section is 1–2 steps beyond, eased by introducing positions one at a time |
| 16 | Who has done it | WarioWare and Rhythm Heaven's remixes switch games mid-song for years *(memory)*; Rock Band split parts per song *(memory)*. No kids' idol game has done it (market-fit report) |

### 2. Beat Rings (the rap minigame, from the initial idea)
| # | Question | Answer |
|---|---|---|
| 1 | Name | **Beat Rings**: a circle appears on the stage, a dot (comet) flies in to it and a ring closes; tap the circle as the dot lands, on the beat |
| 2 | Scaling problem | Each rap section needs its beats laid out on the stage; the initial idea places them by a seeded walk (`RHYTHM_FLOW`, `RhythmRng`), so a new song is data. A rap verse's words, if shown, are text |
| 3 | Reset point | Each rap section |
| 4 | Variety at each reset | New rhythms and new paths across the stage per song (seeded, data) |
| 5 | Core and secondary | Core: one target at a time, the closing ring, the flying dot, Perfect / Great / Good / Miss. Secondary: the rap words lighting up per hit, the crowd answering a call |
| 6 | Modules | The engine (`Initial idea/stage/engine.js`: note layout, timing, judging), its drawing (DOM targets, `rh-approach`), its hit feedback (`stage/fx.js`). Port to the concert's beat clock (`IsConcert.beat()`) |
| 7 | Maintenance | **Frustrated:** small targets or fast notes, so a target at least 15% of the short side, hits 1.35× its size, lead time by level (all already in the engine). **Confused:** it looks like a different game from the swipes, so the cue (Luna-style rapper steps forward, a cap icon) comes first. **Bored:** denser beats and wider jumps across the stage in later cities |
| 8 | Player experience | "I'm keeping the beat": each landing dot is a beat you nail, the words pop as you do |
| 9 | How it resets the experience | A new rhythm and path each comeback |
| 10 | The problem it solves | A third, distinct position; the team's own mechanic back in the game; rhythm depth for 10–12 (market-fit table stake 1) |
| 11 | Who it entertains | 6–12: the closing ring is the most readable timing cue for the youngest *(memory: as in osu!-style games)* |
| 12 | Games in the conversation | The Netflix KPop Demon Hunters minigame: tap icons as they reach a shrinking golden ring (market-fit report); osu! *(memory)* |
| 13 | What solves it | Pure timing at a spot on the stage: different from the keys (three fixed lanes, which note) and the swipes (gesture direction) |
| 14 | What doesn't | It is close to the Netflix minigame's ring, so its look must stay ours (the comet, our icons, the stage); and it is a tap like the keys, which the switching test must check |
| 15 | Expectation and steps beyond | Tap when the ring closes: kids already expect it (the Netflix minigame); 0–1 steps |
| 16 | Who has done it | osu! and its many followers *(memory)*; the Netflix minigame (market-fit report); our own initial idea, built and tested headless |

### 3. The position rooms (Training and prep)
| # | Question | Answer |
|---|---|---|
| 1 | Name | **Position rooms**: Vocal, Rap, Dance, one room each, in Training and (filtered to the city) in prep |
| 2 | Scaling problem | Each comeback adds lessons per position; the rooms list grows. Group by comeback |
| 3 | Reset point | Each comeback (new parts to learn); each visit (replays) |
| 4 | Variety at each reset | The new comeback's parts (data); medals per position |
| 5 | Core and secondary | Core: the three rooms, the same screen in hub and prep. Secondary: medals, Encore, the girls' props |
| 6 | Modules | The room screen (a new `rooms.js`, from `training.js`'s picker), each room's minigame (existing plus Beat Rings), prep's filter (`prep.js`) |
| 7 | Maintenance | **Confused:** which room for this city, shown by a glow on the rooms this city needs. **Bored:** medals. **Frustrated:** none gate the show except the parts the city uses |
| 8 | Player experience | "I'm practising for my show": each room is exactly a part on stage |
| 9 | How it resets the experience | New parts each comeback |
| 10 | The problem it solves | Hub Training and prep looking like different things (the lead's complaint) |
| 11 | Who it entertains | All; 10–12 for the medals |
| 12 | Games in the conversation | Just Dance's practice (none for kids), Colorful Stage's practice *(memory)* |
| 13 | What solves it | One screen, two doors: the hub shows all rooms, prep shows this city's |
| 14 | What doesn't | Nothing about the concert itself: it relies on system 1 |
| 15 | Expectation and steps beyond | Practice rooms are expected; 0 steps |
| 16 | Who has done it | Practice modes are common in rhythm games *(memory)* |

## Test first

**The riskiest assumption:** children aged 6–8 can follow a mid-song switch between two minigames without
words, and the switch feels exciting, not confusing.

### Playtest plan: the switch

**Prototype (no rap yet):** Mirror Mirror only.
- Lines 0–5: dance (swipes).
- Lines 6–9: the chorus, Melody Keys tiles over the stage (the girls keep dancing, as in My Show's Watch mode).
- Lines 10–11: dance again.
- The switch cue: the vocal girl steps forward, a mic icon pops, two beats of count-in. No words.
- Reuses the swipe and `keys.js` code; the only new part is the switcher.

**Who:** 6–8 kids aged 6–12, at least 3 aged 6–8. One at a time, on a phone-sized device in landscape.

**Session (about 10 minutes):**
1. Training first: one dance lesson and one Melody Keys run (as today). Nobody explains the concert.
2. Play the prototype concert twice.
3. Ask, with pictures if needed: "What were you doing on stage?" "Which part was the best?" "Want to play again?"

**Watch for:**
| What | Pass |
|---|---|
| Do they keep playing through the switch? | Most tap the first tiles within 2 beats of the chorus starting |
| Misses in the first bar after each switch | The youngest miss no more than about twice their normal rate, and it drops on the second play |
| What they say they did | "I was singing and dancing", not "I was pressing tiles" |
| Faces at the switch | Excited or focused, not lost; no one looks to the adult for help |
| Replay | Most want a second play |

**Decisions it drives:**
- Pass: build stage 1 (below).
- The youngest fail at the switch: make "pass the mic" essential, start them with one position (dance),
  and test again.
- The tiles feel like a different game, not singing: rethink the vocal minigame before adding rap.

**Build stages if it passes:**
1. **The section switcher** for vocal and dance, plus "pass the mic". *Proves:* switching works, and the
   dislike problem is handled.
2. **Beat Rings (rap)**, ported from the initial idea, and the Tokyo rap section. *Proves:* the third position is distinct and fun.
3. **The position rooms** in Training, with prep as the same rooms filtered to the city. *Proves:* "what
   you train is what you play".

## Questions for playtests and the project lead
- Does the switch excite or confuse the 6-year-olds?
- Do kids pass the mic a lot? Which position?
- Are Beat Rings different enough from the tiles (both are taps), or do they feel like the same game?
- Does the ring look too close to the Netflix minigame's? Keep the comet and our own icons.
- Does the lead accept three positions as the end of the list?
- Should a song with no rap verse simply have two positions, or should every song have all three?
