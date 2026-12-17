# Loop revamp: Idol Stage, pick your position (vocal, rap or dance)

> Date: 2026-12-17 · Build: branch `design-market-loop` at a3a416c · Skill: `/loop-revamp` (focus: whole)
> The question (game designer): mixing mechanics mid-concert feels like a salad and may throw players off.
> Instead: the player chooses to play a concert as a vocalist, a rapper or a dancer, with an optional
> **Mix** as a hard mode for a special reward. Training in the hub is the same three minigames, with
> **title ranks** (Rookie Vocalist up to a top title) instead of "level 1, level 2". You need a rank to
> play a concert in that position. Ranks unlock new inputs on stage (a new swipe, a held note). No more
> concert prep (learning the song or the dance): only the dress-up, for a better score. The dance training
> is a real swiping minigame, not a tutorial, and new swipes come only from grinding it.
> Replaces as the default: `loop-revamp-2026-12-17-positions.md` direction A (line distribution). Its
> switching prototype (`idol-stage/sections.js`) is kept as Mix.
> Evidence: `design/audience.md`, `design/reviews/market-fit-whole-game-2026-12-15.md`, the code
> (`chart.js`, `keys.js`, `comebacks.js`, `consts.js` `IS_LESSONS`/`IS_TRAIN`, `sections.js`, README).
> Defaults used: the business frame of `loop-revamp-2026-12-16.md` (free, fixed-price packs behind a
> parent gate, a monthly drop, original songs; not asked again). Facts marked *(memory)* are general
> knowledge, not re-checked.

## Two findings from the code that change yesterday's scores
- **Every song is already playable in every position with no new data.** Vocal tiles are generated from
  the lyrics (`IsKeys.tilesFor`: one tile per word, a seeded lane walk), the swipes from the learned moves
  (`IsChart.build`, seeded), and the initial idea's Beat Rings by a seeded walk (`RHYTHM_FLOW`,
  `RhythmRng`). Yesterday's "Pick your position" scored 2 on updatability for "three charts per song";
  that cost is not real.
- **A city already has two locks:** a level and a lesson (`comebacks.js`: `level: 2, lesson: 'swirls'`).
  A rank gate replaces the lesson lock; it is not a new kind of lock.

## Today's loop

```
 HUB TRAINING                 PREP (every concert)                 CONCERT
 lessons: trace swipes   ->   1 Learn the song (Melody Keys)  ->   swipes (+ the keys chorus in the
 Songs shelf: keys            2 Studio: replay 3 moves              switching prototype)
                              3 Dress up                       ->   fan bonus
```

| Layer | Does | Gets | Changes next time | Weak link (source) |
|---|---|---|---|---|
| Core (seconds) | Swipes the moves on the beat | Hits, fans, combo tiers | The city's moves | **Mid-song switching is untested and risky** for 6–8 (`audience.md`: two controls at once is hard under 8; the designer's own worry) |
| Session (minutes) | Prep's three steps, a concert, results | Stars, fans, coins | A new city | **Prep is a chore every time:** "learn the song" only unlocks it, Studio repeats the lessons (`prep.js`) |
| Meta (days) | The tour, the fan club, the wardrobe, My Show | Cities, unlocks, looks | Level and lesson locks | **Training is a one-time tutorial:** trace, then done. Nothing to master for 10–12 (market-fit table stake 1) |
| Live (weeks) | A monthly comeback | A song, looks, a stage, a city | Data plus music | Holds |
| Between drops | Replays for stars and medals, My Show | Medals, saved shows | Nothing new | Thin: one ladder (stars) per city |

## Seeds
1. **Pick your position per concert**, title ranks in Training, Mix as hard mode. (The designer's proposal.)
2. **Your idol's main position:** chosen once like a class, switched in the hub.
3. **Dance only, with title ranks:** swipes on stage, a ranked Dance room, positions later.
4. **Line distribution** as the default (yesterday's direction A).
5. **A position per girl:** the girl you pick decides the minigame.
6. **An open ladder:** any position's rank opens cities, no per-position gate.
7. **Mix as a duet:** two players on one tablet each take a position (`duet-one-tablet.md`).
8. **Inputs by city, not rank:** each new city brings one new input.

## Direction A: Pick your position (recommended)
**Pitch:** "Be the singer, the rapper or the dancer, and train to be the best."

**The four layers:**
| Layer | The new loop | Kept / changed / cut / new vs today |
|---|---|---|
| Core | Before the show, tap one of three big icons: 🎤 Vocal (Melody Keys tiles), 🧢 Rap (Beat Rings), 👟 Dance (swipes). The whole song is played in that minigame; the camera and spotlight follow your girl while the other two perform. A fourth icon, **Mix ⭐**, is the switching concert (`sections.js`), open once all three positions have a rank | Kept: swipes, keys. Changed: the switch becomes opt-in. New: rap on stage, the picker |
| Session | City → dress-up (the only prep, optional) → position → concert → results | Cut: Learn the song, Studio, song-part muting |
| Meta | Training = three rooms, each a real minigame run on a training song. Each has a **title ladder** shown as a badge colour. Rank-ups unlock new inputs on stage. Cities are gated by a rank in any position | Changed: Training from tutorial to ladder. Cut: the XP level gate on cities (fans and XP keep feeding the fan club and coins) |
| Live | A comeback: a song, looks, a stage, a city. Charts for all three positions are generated. A drop can add a new input to the top of a ladder | Kept |

**The title ladders:**
| Rank (badge) | Vocal | Dance | Rap | Unlocks on stage |
|---|---|---|---|---|
| 1 bronze | Rookie Vocalist | Rookie Dancer | Rookie Rapper | the basics (taps; up, down, out; single rings) |
| 2 silver | Rising Voice | Groove Maker | Beat Starter | Vocal: **hold notes** · Dance: swirls · Rap: double taps |
| 3 gold | Star Singer | Main Dancer | Flow Rider | Vocal: **slides** (glide between keys) · Dance: twirls · Rap: **chains** (drag through dots) |
| 4 crystal | Crystal Voice | Dance Machine | Mic Master | Vocal: long high notes with a crowd wave · Dance: diagonals · Rap: call and response with the crowd |
| 5 rainbow | Legend Vocalist | Legend Dancer | Legend Rapper | a signature stage effect (a light trail, a confetti burst) |

The badge colour is the rank for a child who can't read; the title is for those who can. "Golden Voice"
is avoided: "Golden" is the *KPop Demon Hunters* hit (`audience.md`), and the list stays clear of it.

**The rank-up moment:** the idol shows the new input once, about 5 s, no words; from then on it appears in
the charts. A new swipe comes **only** from Dance training. This is how `chart.js` already works: the
chart is built from the learned moves.

**The gate:** each city shows a badge on its pin (Tokyo: silver). It opens in every position that has that
rank. Only trained Vocal? Then you sing every city.

**Mix's reward:** an "All-Rounder" star on the city and a stage effect or outfit piece earned only in Mix.
Earned by skill, kept until earned, no timer.

**Trend hook:** K-pop positions (main vocal, main rapper, main dancer) are how fans talk about groups
*(memory)*; the current film's trio splits that way *(memory)* (`audience.md`: *KPop Demon Hunters*, still
a top-10 costume in Oct 2026, NRF). When the film fades, positions stay: they are K-pop's own vocabulary.
Our own girls, names and look.
**Market gap:** depth for older kids (table stake 1) and timing that grows with the child (open gap 3):
three ladders, each adding inputs. A kid-safe performance game (open gap 1) where you choose how you perform.
**Marketing:** 3-second hook: three icons, a tap, and the stage turns to tiles, rings or swipes · store
screenshot: three panels, one per position, same stage · trailer beat: a rank-up, "Main Dancer", and the
new swipe lands in the next show · shareable (on device): the badge wall in the hub, a My Show replay ·
search words: kpop rhythm game for kids, sing and dance game, idol game.
**Updates:** content unit: the comeback (song, looks, stage, city), with all three charts generated ·
cost: music + light art + data, as today · cadence: monthly · month 3: a comeback whose drop adds a
rank-6 Dance title and one new swipe at its top · events: theme weeks ("Rap week" with a stage effect),
never timed.
**Between drops:** play: the same city in another position, or in Mix · create: My Show sets · master:
three ladders of 5 ranks each, stars per position per city, Mix stars, the PERFECT medals · care: the hub
girls wear their position badges and react to a rank-up.
Sample week in month 2: Monday, Rap training to reach Flow Rider; Wednesday, Tokyo again as a rapper, now
with chains; Saturday, the first Mix clear for the All-Rounder star.
**Lines check:** reading: titles are badges, the gate is a badge on the pin, clear · buy prompts: none ·
gacha: none, ranks by skill and play · steps beyond: choosing a role is expected (0–1); Mix is opt-in ·
no streaks, energy or FOMO: training is unlimited, nothing times out.
**Risks:** a rank gate on a city stops a 6-year-old; training without a crowd gets boring; a vocalist never
dances ("I am the idol" is still met: the stage follows you); four new inputs to build.
**Riskiest assumption:** kids replay a Training room with no crowd because the rank and the new input are
worth it, and a city behind a rank doesn't make a 6-year-old quit.

**Guardrails:**
1. "Grinding" never means time: a run is about 45 s, can't fail, and fills the rank bar by hits. No daily
   cap, no energy. Every rank shows on stage.
2. The first concert needs only Rookie in any position: onboarding leads straight to Seoul. A gate never
   asks more than about 3–4 runs beyond the expected path.
3. Titles are badges first, words second.

## Direction B: Your idol's main position
**Pitch:** "Choose who you are: the singer, the rapper or the dancer."
Chosen once at onboarding, like a class; all concerts use it; switched in the hub. Training: one ladder
matters most.
| Layer | The new loop | vs today |
|---|---|---|
| Core | One minigame per save | Changed |
| Session | City → dress-up → concert | Cut: prep |
| Meta | Your position's ladder; the others optional | Changed |
| Live | As A | Kept |
**Between drops:** master the one ladder; the other two are hidden behind a menu. **Risk:** most content
unseen; a child who chose wrong never finds the switch. **Riskiest assumption:** kids find and use the switch.

## Direction C: Dance only, with title ranks
**Pitch:** "Train to be the best dancer."
One mechanic on stage (swipes). Training is a ranked Dance room (Rookie Dancer to Legend Dancer); new
swipes from ranks; keys stay a side game. Vocal and rap later.
| Layer | The new loop | vs today |
|---|---|---|
| Core | Swipes | Kept |
| Session | City → dress-up → concert | Cut: prep |
| Meta | One ladder | Changed |
| Live | A comeback | Kept |
**Between drops:** one ladder, stars, My Show. **Risk:** doesn't answer the lead's "what if they don't like
swipes". **Riskiest assumption:** the lead accepts one mechanic.

## Scores
| Criterion (weight) | **A Pick your position** | B Main position | C Dance only + ranks |
|---|---|---|---|
| Audience fit (×2) | **5** | 5 | 5 |
| Team goals (×2) | **4** | 4 | 4 |
| Trend | **5** | 5 | 2 |
| Market gap | **5** | 4 | 4 |
| Marketability | **5** | 4 | 3 |
| Updatability | **5** | 5 | 5 |
| Between drops (×2) | **5** | 3 | 3 |
| Build cost from today | **3** | 3 | 4 |
| Risk | **3** | 3 | 4 |
| **Weighted total (of 60)** | **54** | 49 | 42 |

Reasons:
- **Audience fit:** all three play one mechanic per show (no mid-song switch); A's Mix is opt-in.
- **Team goals:** immersive and a real rhythm game in all; "I am the idol" a little weaker for a vocalist
  who doesn't dance, but the camera and spotlight follow your girl.
- **The lead's "what if they don't want this mechanic":** A answers it per concert; B once; C not at all
  (not a scored criterion; it is why C is likely refused).
- **Trend:** A and B use K-pop positions; C is a generic dance game.
- **Market gap:** A has three ladders for older kids; B and C one.
- **Marketability:** "Sing, rap or dance" is the clearest pitch; C has no hook beyond dancing.
- **Updatability:** charts are generated for every position (see the findings above).
- **Between drops:** A gives three ladders plus Mix plus other positions per city; B and C one ladder.
- **Build cost:** A and B need Beat Rings, hold notes and slides, ranks and the picker; C needs ranks and
  the Dance room only.
- **Risk:** A and B rest on training being fun to grind and on a rank gate; C on the lead.

## Recommendation
**A, with the three guardrails.** It answers both the designer's worry (no salad: one mechanic per show)
and the lead's (a child who dislikes swipes sings or raps instead), and it still passes the four-test
stopping rule from `loop-revamp-2026-12-16-roles.md` (three performance roles, the same song and beat,
the same results, practised in Training). Mix keeps the switching prototype as a reason to master all three.

**Cut from it:** choosing your own sections in Mix; a fourth position; song learning in any form; the XP
level as a city gate (keep XP for the fan club and coins only).

## Systems of direction A

**Essential:** 1. the position picker and full charts per position; 2. the ranked Training rooms;
3. rank unlocks feeding the charts; 4. the rank gate.
**Secondary:** 5. Mix (the switching concert as hard mode); hold notes and slides, rap chains and call and
response (inside system 3, built one at a time); stars per position on each city; badges on the hub girls.

### 1. The position picker and full charts
| # | Question | Answer |
|---|---|---|
| 1 | Name | **Pick your position**: before a concert, tap Vocal, Rap or Dance; the whole song is that minigame |
| 2 | Scaling problem | Each position needs a full chart per song: generated (`IsKeys.tilesFor` from lyrics, `IsChart.build` from moves, a seeded ring walk), so none runs out. Balance between positions must be tuned once |
| 3 | Reset point | Each concert |
| 4 | Variety at each reset | Another position on the same city; a new city's song (generated charts, data) |
| 5 | Core and secondary | Core: three complete positions, one shared result. Secondary: stars per position, Mix |
| 6 | Modules | The picker (a card on the city screen, `map.js`/`prep.js`), the three inputs (`swipe.js`/`chart.js`, `keys.js` over the whole song, a new `rings.js` from `Initial idea/stage/engine.js`), the shared results (`concert.js`) |
| 7 | Maintenance | **Confused:** "which is which?", three icons that match the hub rooms and the girls' badges. **Frustrated:** a locked position, shown by its badge. **Bored:** another position on the same city |
| 8 | Player experience | "I chose who I am in this show" |
| 9 | How it resets the experience | A city replayed in another position is a new show |
| 10 | The problem it solves | The lead's "what if they don't want this mechanic"; the designer's "no salad" |
| 11 | Who it entertains | All: 6–8 pick their favourite and stay; 10–12 collect all three |
| 12 | Games in the conversation | Rock Band's instrument choice *(memory)*; Just Dance (dance only); the Netflix KPop Demon Hunters minigame (taps only) |
| 13 | What solves it | Choice before the show, never during it |
| 14 | What doesn't | A child who dislikes rhythm itself (the wardrobe and My Show serve them) |
| 15 | Expectation and steps beyond | Choosing a role is expected; 0–1 steps |
| 16 | Who has done it | Rock Band, Guitar Hero band modes *(memory)*; no kid-safe idol game |

### 2. The ranked Training rooms
| # | Question | Answer |
|---|---|---|
| 1 | Name | **Training rooms**: Vocal, Rap, Dance; each a real minigame run (about 45 s) on a training song, with a title ladder |
| 2 | Scaling problem | 5 ranks run out; later ranks come with drops (a new input at the top) |
| 3 | Reset point | Each run; each rank-up |
| 4 | Variety at each reset | Rotating training songs (all the songs you own), the inputs you unlocked, faster tempo at higher ranks (data) |
| 5 | Core and secondary | Core: the three rooms, the rank bar, badges. Secondary: medals, the girls' reactions |
| 6 | Modules | The room screen (from `training.js`'s picker), each room's run (the concert's input without the crowd), the rank save (`save.js`: rank and bar per position) |
| 7 | Maintenance | **Bored:** a run with no crowd; fix: short runs, the rank bar moves every run, the girl in the room reacts. **Frustrated:** a slow bar; fix: every hit counts, no fail. **Confused:** which room; three big icons |
| 8 | Player experience | "I'm getting better, and I can see it" |
| 9 | How it resets the experience | Each rank brings a new input to practise |
| 10 | The problem it solves | Training is a one-time tutorial (README milestone 2); no depth for 10–12 (table stake 1) |
| 11 | Who it entertains | 10–12 most (the ladders); 6–8 for the badges |
| 12 | Games in the conversation | Rhythm Heaven's medals, Colorful Stage's difficulty levels (market-fit report) |
| 13 | What solves it | A visible ladder that pays out on stage |
| 14 | What doesn't | Why to play a concert (the gate and the fans do that) |
| 15 | Expectation and steps beyond | Practice modes are expected; titles are 0–1 steps |
| 16 | Who has done it | Rank titles are common in kids' and rhythm games *(memory)* |

### 3. Rank unlocks feeding the charts
| # | Question | Answer |
|---|---|---|
| 1 | Name | **New inputs**: a rank-up adds an input (hold note, slide, swirl, twirl, double tap, chain) to that position's charts |
| 2 | Scaling problem | Each new input is code (judging, drawing); a few per position, then they come with drops |
| 3 | Reset point | Each rank-up |
| 4 | Variety at each reset | The charts mix in the new input (data: rates per city, as `swirl` rates today) |
| 5 | Core and secondary | Core: dance's new swipes (built: `IS_LESSONS`, `chart.js`). Secondary: hold notes, slides, chains, call and response |
| 6 | Modules | `chart.js` (moves), `keys.js` (holds, slides), `rings.js` (doubles, chains), a 5-second demo per input |
| 7 | Maintenance | **Confused:** a new input mid-show; fix: shown at the rank-up and in training first. **Frustrated:** a hard input; fix: wide windows, appears rarely at first |
| 8 | Player experience | "My show grew because I trained" |
| 9 | How it resets the experience | Each new input makes old cities feel new |
| 10 | The problem it solves | Training and the concert match (the lead's standard) |
| 11 | Who it entertains | All |
| 12 | Games in the conversation | Piano-tile games' hold notes *(memory)*; osu!'s sliders *(memory)* |
| 13 | What solves it | The input exists on stage only after training unlocks it |
| 14 | What doesn't | Nothing for a child who never trains (rank 1 still plays every unlocked city) |
| 15 | Expectation and steps beyond | Holds and slides are expected in tile games; 0–1 |
| 16 | Who has done it | Unlocking moves by training is common in RPGs *(memory)* |

### 4. The rank gate
| # | Question | Answer |
|---|---|---|
| 1 | Name | **City badges**: a city needs a rank in any one position, and opens in every position that has it |
| 2 | Scaling problem | New cities need higher ranks; the ladder must grow with drops |
| 3 | Reset point | Each new city |
| 4 | Variety at each reset | A different badge (data: `comebacks.js` `rank` in place of `lesson`/`level`) |
| 5 | Core and secondary | Core: the badge on the pin. Secondary: per-position stars on the city |
| 6 | Modules | `comebacks.js` (the badge), `map.js` (the pin), `hints.js` (the hint hand points to the room) |
| 7 | Maintenance | **Frustrated:** stuck before a city; fix: a gate is never more than 3–4 runs past the expected path, and the hint hand points to the right room |
| 8 | Player experience | "I earned my way into Tokyo" |
| 9 | How it resets the experience | Each city is a new goal |
| 10 | The problem it solves | Gives Training a reason; one lock instead of two (level and lesson) |
| 11 | Who it entertains | All; the playtest checks 6-year-olds |
| 12 | Games in the conversation | Map-gated levels in most kids' games *(memory)* |
| 13 | What solves it | A visible badge you already know from Training |
| 14 | What doesn't | A child who only wants concerts must still train (the guardrails limit it) |
| 15 | Expectation and steps beyond | Locked levels are expected; 0 steps |
| 16 | Who has done it | Common *(memory)* |

### 5. Mix (secondary)
| # | Question | Answer |
|---|---|---|
| 1 | Name | **Mix**: the song switches between positions by section (`sections.js`), as hard mode |
| 2 | Scaling problem | A section map per song (data) |
| 3 | Reset point | Each Mix concert |
| 4 | Variety at each reset | The song's section map; the inputs you unlocked |
| 5 | Core and secondary | Core: the switch cue (built). Secondary: the All-Rounder reward |
| 6 | Modules | `sections.js` (built for vocal and dance), rap sections after `rings.js` |
| 7 | Maintenance | **Confused:** only open after all three ranks, so every input is known |
| 8 | Player experience | "I can do it all" |
| 9 | How it resets the experience | Every city has its own Mix |
| 10 | The problem it solves | A top goal for older kids; reuses the prototype |
| 11 | Who it entertains | 10–12 |
| 12 | Games in the conversation | WarioWare, Rhythm Heaven remixes *(memory)* |
| 13 | What solves it | Opt-in difficulty with its own reward |
| 14 | What doesn't | Nothing for the youngest (by design) |
| 15 | Expectation and steps beyond | 1–2 steps; opt-in |
| 16 | Who has done it | Rhythm Heaven's remixes *(memory)* |

## Test first
1. **The smallest test:** the Dance room only (today's swipes without the crowd, as a ranked room with a
   badge, a rank bar and swirls at rank 2), with Tokyo gated on Groove Maker. Watch whether kids train to
   open it, or stop. If most stop, loosen the gate or let concerts fill the rank bar too.
2. **Build stages:**
   1. The Dance room with ranks and the gate. *Proves:* training is fun to grind.
   2. Vocal on stage (Melody Keys over the whole song) and the position picker; hold notes at rank 2.
      *Proves:* choosing works, and the keys hold a whole song.
   3. Rap: port Beat Rings (`Initial idea/stage/engine.js`) and its room. *Proves:* the third position.
   4. Mix as hard mode, from `sections.js`, with its reward.

## Questions for playtests and the project lead
- Which position do kids pick first, and do they ever try another?
- Does a 6-year-old understand a locked city with a badge they don't have yet?
- How many training runs before boredom: 3, or 10?
- Does the lead accept one position per concert, with Mix as the only mixing?
- Should concerts fill the rank bar too, or only training?
- Is the XP level still needed, or only fans for the fan club?
