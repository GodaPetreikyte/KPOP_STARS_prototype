# Loop revamp, part 2: where we are and where we head (Idol Stage)

> Date: 2026-12-16 · Build: branch `design-market-loop` at 3699aa2 · Skill: `/loop-revamp` (whole loop, synthesis: no new directions)
> Sums up: `design/reviews/market-fit-whole-game-2026-12-15.md`, `design/ideas/loop-revamp-2026-12-15.md`, `comeback-seasons.md`, `creative-showcase.md`, `duet-one-tablet.md`, `encore-for-older-kids.md`, `design/gdd/creative-showcase.md`, `design/gdd/fan-club-unlocks.md`.
> Business frame (team, 2026-12-15): free with fixed-price packs behind a parent gate; a monthly drop; original songs only; the App Store and Google Play.
> New here (team, 2026-12-16): every system is checked with **the 16 system questions** (`.claude/skills/loop-revamp/references/system-questions.md`).
> Facts marked *(memory)* are from general knowledge and were not re-checked today; everything else is from the sources above.

## 1. What we've decided so far
| When | What | Where it lives |
|---|---|---|
| Built | The concert (swipe on the beat, fans, stars), Training, the 7-city map, the wardrobe and coins, the fan club (500 / 1,500 / 4,000 / 8,000), the hub with the girls' life, the onboarding | `idol-stage/README.md` |
| Built (12-15) | **Comeback prep:** learn the song (Melody Keys, by song part), learn the dance (Studio, move stars), dress for the theme | branch `comeback-prep`, now in `design-market-loop` |
| 12-15 | **Market fit:** our edge is *performing on the beat, kid-safe, with a dressed idol of your own*. We lack depth for 10–12, a steady stream of new things, and wordless instructions in prep and hints | market-fit report |
| 12-15 | **The loop:** of three directions, the merge won: *Comeback Seasons on a stage your fans build* | `loop-revamp-2026-12-15.md`, `comeback-seasons.md` |
| 12-15 | **Not one and done:** the 28 days between drops need play, create, master and care | same, "Between drops" |
| 12-15 | **The tour is the main game.** Concerts give assets; **My Show** builds your own concert from them; a **poster booth** (fan unlock, 2,500 fans); the **hub** shows it off in fixed slots | `gdd/creative-showcase.md` (designed, not reviewed); `gdd/fan-club-unlocks.md` |
| 12-15 | **Depth and family:** Encore (older kids, medals) and Duet (two players, one tablet) | idea docs |
| 12-16 | Every new system gets the 16-question check | this doc |

## 2. The direction
**"Tour the world one comeback at a time, and turn everything you win into your own show."**

```
            MONTHLY DROP: a new comeback (song, concept, 3 looks, stage, city)
                                   |
 PREP (learn the song, the dance,  v                         BETWEEN DROPS
 dress for the theme)  ->  CONCERT on tour  ->  fans, coins, stars  ->  ASSETS (song, stage,
        ^                  (the main game)        fan-club unlocks         effect, pose, trophy)
        |                                                                         |
        |     replay for 2 and 3 stars (master)      MY SHOW (create): build, watch and direct,
        +-------------------------------------------  or perform your own concert
                                                     HUB (care): the girls live with your stuff
```

Three rules hold it together:
1. **The tour is the only source of new things.** Everything else only uses what the tour gave.
2. **Fans are never spent and nothing is lost by staying away.** No timers, streaks, energy, gacha or prices on the child's path.
3. **The comeback is the content unit:** one a month, and a comeback, once released, never leaves.

## 3. Essential and secondary systems
**Essential** = the game doesn't hold up without it. **Secondary** = it makes the game better, and the game works without it at first.

### Tier 1: the core (built; polish only)
1. **Concert** – the rhythm game.
2. **Comeback prep** – what you learn is how the concert plays.
3. **Tour and comebacks** – the map, the content unit, the replay shelf.
4. **Fans and growth** – the fan club, coins, levels, the wardrobe.
5. **The hub** – home, and the girls' life.

Onboarding is built and stays. It isn't a loop system, so it gets no card.

### Tier 2: essential for launch (new, small)
6. **Creative showcase v1** – tour rewards plus My Show (Quick show, the city's dance, Watch and direct, Perform).
7. **Parent corner and packs** – needed by the first paid comeback, not before.

Plus two fixes from the market-fit report, needed before any playtest with 6-year-olds:
- **Wordless prep and hints** (table stake 3).
- **The trio checked against KPop Demon Hunters** (red flag).

Why tier 2 is enough to avoid one-and-done, with no other new system:

| Between drops | Covered at launch by |
|---|---|
| **Play** | Replay a city for its 2★ and 3★ assets |
| **Create** | My Show |
| **Master** | Song-part and move stars (built) |
| **Care** | The girls' life in the hub (built) |

### Tier 3: secondary (the game works without them)
| System | What it adds | Scaling problem | Reset point | Build it when |
|---|---|---|---|---|
| **Poster booth** (2,500 fans, planned) | Create; a shareable picture | Finite poses and backgrounds | Each comeback's pose and stage | My Show is used. First after launch: the GDD is done |
| **Hub decoration slots** | Show off | 3 frames + shelves fill up | New trophies and posters | With the poster booth (in the GDD's v1) |
| **Encore** | Depth for 10–12 | Medals per city run out | Each new comeback's encore | Playtests show older kids finish 3★ fast |
| **Duet** | Family play, the open gap | Same content, two players | Each comeback | Tablet playtests show two kids share |
| **Fan requests board** | Play with goals between drops | Combinations repeat | Each finished request, each new asset | Test 3 shows a no-drop week is empty |
| **Stage upgrade slots** | Your stage grows with fans | Slots × 3 picks run out | Extends the fan road each drop | Fans pass 8,000 with nothing to unlock |
| **Colour comes back** | Trailer hook; "I did that" | None (visual only) | Every show | When making the store trailer |
| **The idols' wishes + reactions** | Care; roleplay | Wishes repeat | New owned things | Hub decoration exists |
| **Photocard album** | Collecting, the master track | Cards per comeback | Each comeback | Requests board exists (cards come from requests) |
| **My routine** | Choreographer fantasy | Moves × phrases | Each new move | Kids use My Show's Perform |
| **Prep fallback games** (Echo Mic, Mirror Me, Rhythm Runway, Jacket Shoot, Light-stick designer) | Variety in prep | Each is another mini-game to keep up | — | Playtests show kids skip or tire of one prep step |
| **Monthly gift** | A reason to come back, no pressure | Needs one item a month | Each month | With the parent corner and packs |

## 4. The systems through the 16 questions
The questions:
1. Name
2. Scaling problem
3. Reset point
4. Variety each reset
5. Core and secondary concepts
6. Modules
7. Maintenance (frustrated, bored, confused)
8. Player experience
9. How it resets the experience
10. The problem it solves
11. Who it entertains
12. Games in the conversation
13. What solves the problem
14. What doesn't
15. Expectation, and steps beyond it
16. Who has done it, and how far they got

### 4.1 Concert (tier 1)
| # | |
|---|---|
| 1 | **Concert:** swipe the idol's moves on the beat in front of a crowd. |
| 2 | Content grows only with songs, and a song is the costliest thing we make. Skill doesn't scale: stars cap at 3, and PERFECT is only a word, so 10–12-year-olds have nothing left to master. |
| 3 | Each show (about 60 s); each new comeback (new song, moves, stage). |
| 4 | New tempo and song parts; new moves; the city's stage style (formation, camera takes, poses); the outfit match. Later: Encore density, Duet. |
| 5 | **Core:** the prompt and swipe on the beat, the hit pose, fans rising. **Secondary:** the timing word, combo and DOUBLE, the ending fairy, lyrics, the crowd. |
| 6 | Chart (`chart.js`), input judging (`swipe.js`), fan scoring (`concert.js`), staging (`stagecam.js`, `crowd.js`), lyrics. Each can change alone; the chart already feeds My Show. |
| 7 | **Frustrated:** missed swipes on a small phone (the ≥2 cm floors; check on phone size). **Bored:** the same 3 songs across 7 cities. **Confused:** two-arrow moves for under-8s ("one hand is always enough" helps). |
| 8 | "I am the idol, and the crowd loves me": every hit is a pose and a cheer, and misses never stop the show. |
| 9 | Every show starts with a fresh crowd, and each comeback brings a new song and a new stage. |
| 10 | Kids who love K-pop have no kid-safe game where they *perform* on the beat (open gap 1). |
| 11 | Both ends: 6–8 through the wide window and no fail; 10–12 through timing (only once Encore exists). |
| 12 | The KPop Demon Hunters Netflix minigame, Rhythm Hive, Hatsune Miku: Colorful Stage!, Just Dance, Magic Tiles 3, Rhythm Heaven Groove. |
| 13 | Graded timing with no fail, your own dressed idol, no gacha or ads: the combination no competitor has. |
| 14 | Original songs aren't known songs, and every K-pop competitor licenses its music. No depth for 10–12 yet. |
| 15 | Kids expect taps to music (Netflix, Magic Tiles). Swiping a dance move and seeing the idol do it is **about 1 step beyond**. |
| 16 | **Netflix's minigame:** 3 songs, taps, ages 8 and under, no depth. **Colorful Stage and Rhythm Hive:** deep, but gacha and pay-to-win. **Love Live! SIF:** shut down 2023-03-31, after about 10 years *(start year: memory)*. Nobody holds the kid-safe space. |

### 4.2 Comeback prep (tier 1)
| # | |
|---|---|
| 1 | **Comeback prep:** learn the song (by part), learn the dance (move stars), dress for the theme, then perform. |
| 2 | Three steps before every new city. Each step is one mini-game, which gets old with nothing new in it. |
| 3 | Each new comeback (new song parts and moves); each part or move mastered (3 stars). |
| 4 | A new song's melody in Melody Keys, a new move in Studio, a new theme for dress-up. Later: fallback games for the same step (Echo Mic, Mirror Me). |
| 5 | **Core:** learning shows on stage (unlearned parts play bare; learned ones have vocals and the crowd's chant). **Secondary:** move stars and the timing bonus, the outfit-fit fans. |
| 6 | Song (`keys.js`, song parts), Dance (`training.js`, Studio), Dress (`closet.js`, `wardrobe.js`). The prep board (`prep.js`) just lists them. Any step can get a second game without touching the others. |
| 7 | **Frustrated:** being made to learn before the fun part (only the chorus gates the show). **Bored:** the same game every city. **Confused:** prep text, "Learn the Chorus first!" (table stake 3). |
| 8 | "I'm rehearsing for my comeback, like a real idol", and seeing the rehearsal pay off on stage. |
| 9 | Each comeback starts with a song you've never heard and a move you can't do yet. |
| 10 | It makes the concert yours to earn: progress means learning, not buying. Differentiator 2. |
| 11 | 6–8 for the learning and dress-up; 10–12 for mastering every part to 3 stars. |
| 12 | Rhythm Heaven Groove (practise a pattern, then the real stage), Just Dance, Toca and Dress to Impress (dress-up). |
| 13 | What you practise changes the show visibly and audibly. |
| 14 | Prep hasn't been playtested. Three steps before the first concert of a city may feel like homework. |
| 15 | Kids expect dress-up and "learn then play" (Rhythm Heaven) *(memory)*. Learning by song part with a visible effect on stage is **about 1–2 steps beyond**. Watch it. |
| 16 | Rhythm Heaven: practise before every stage, for about 20 years *(memory)*. Competitors' progression is cards and currency, not learning (market-fit). |

### 4.3 Tour and comebacks (tier 1, reshaped)
| # | |
|---|---|
| 1 | **Tour and comebacks:** a world map of cities; each comeback brings a song, a concept, 3 looks, a stage and a city, and stays on the album shelf for replay. |
| 2 | **The costliest system.** A song a month needs new music. Today 7 cities share 3 songs, and the tour is a line that ends. |
| 3 | The monthly drop. In a month without a song: props and outfits. |
| 4 | A new concept (space, neon, school), a new city, looks, stage style, a move (if the rig has the clip). |
| 5 | **Core:** the comeback as one data unit, the map, the album shelf. **Secondary:** the first-win trophy, locked posters with no price. |
| 6 | Data (`IS_CITIES` → comebacks), the map (`map.js`), the shelf (hub), the content checklist (README). Adding a comeback is data and assets, no code (Stage 1). |
| 7 | **Bored:** a drop is played out in a day or two (hence tier 2). **Frustrated:** a month with no new song. **Confused:** a locked poster that looks like an ad (keep it calm). |
| 8 | "We have a new comeback!": a K-pop fan's anticipation and reveal. |
| 9 | Every month a new era starts: a new look, a new song, a new stage. |
| 10 | The table stake "a steady stream of new things", and the business: a comeback is both the update and the pack. |
| 11 | Everyone. Parents see what they pay for: one pack, one comeback. |
| 12 | Toca Boca World (monthly content, a free Friday gift), the KPop Demon Hunters Roblox game (updates about every 2 weeks), Dress to Impress (events). |
| 13 | The real K-pop rhythm (comebacks, eras) is a structure kids recognize and that never runs out. |
| 14 | It doesn't fill the days between drops by itself. Originals need to be catchy to matter. |
| 15 | Fans expect comebacks; kids expect new stuff in Toca. **About 0–1 step beyond.** |
| 16 | Toca has shipped monthly for years *(memory: the Friday gift is sourced)*. **Love Live! SIF** shut down: even a long live game ends when content stops paying. |

### 4.4 Fans and growth (tier 1)
| # | |
|---|---|
| 1 | **Fans and growth:** fans from shows grow the fan club (fandom name, light stick, banners, deluxe stick); coins buy clothes; XP opens cities. |
| 2 | The road ends. The last unlock is at 8,000 fans, while a full tour gives about 12,000. The closet costs 1,475 coins, about all of one tour plus replays. After that, fans and coins mean nothing. |
| 3 | Each fan-club size; each new comeback (new looks to buy). |
| 4 | Each drop extends the road: new looks, light-stick parts per city, stage upgrade slots (tier 3). |
| 5 | **Core:** fans are never spent and they measure popularity; coins go to the wardrobe. **Secondary:** XP and levels (they only gate cities). |
| 6 | Fan club (`fandom.js`), coins and wardrobe (`wallet.js`, `wardrobe.js`), levels (`IS_LEVEL`). Separate counters, separate unlocks. |
| 7 | **Bored:** nothing to unlock after 8,000. **Frustrated:** "Need 10 more!" when a piece costs too much. **Confused:** two currencies plus XP for 6-year-olds (the coin explainer helps). |
| 8 | "We're getting famous": a bigger crowd and fandom things you made. |
| 9 | Each unlock opens a new thing to make; each comeback, new things to buy. |
| 10 | It makes replays and better outfits worth it, without pressure. |
| 11 | 6–8 for dress-up and making; 10–12 for the fan count. |
| 12 | Toca (no currency), Dress to Impress (ranks), Colorful Stage (cards, gacha: the red flag). |
| 13 | Fans that are never spent make progress something you keep, not something you trade. |
| 14 | It needs content added every drop, or it runs dry. |
| 15 | Kids expect coins and a shop. A fan club that makes things is **about 1 step beyond**. |
| 16 | Most idol games tie growth to gacha cards (Colorful Stage, Rhythm Hive). A kid-safe fandom road is our own. |

### 4.5 The hub (tier 1)
| # | |
|---|---|
| 1 | **The hub:** the group's home, where the girls live (idle life, interactions) and everything else starts. |
| 2 | Life clips repeat. Nothing in the room changes as you progress. |
| 3 | Each visit; each new owned thing (with tier 3 decoration). |
| 4 | New things they can use: posters, sticks, trophies (tier 3 reactions). |
| 5 | **Core:** home base, the girls' life, the way to every mode. **Secondary:** the shelf, the slots. |
| 6 | Room (`hub.js`), life (`life.js`), interactions, hints (`hints.js`). |
| 7 | **Confused:** too many buttons for 6-year-olds (things arrive after the first concerts, not at onboarding). **Bored:** a static room. |
| 8 | "This is our home, and they're real": care and roleplay. |
| 9 | The girls are doing something different each time you come home. |
| 10 | The care part of between drops, and a calm start to every session. |
| 11 | 6–8 most (Toca-style pretend play). |
| 12 | Toca Boca World, Animal Crossing *(memory)*. |
| 13 | Living characters make the group feel real off stage. |
| 14 | On its own it doesn't create goals. |
| 15 | Expected (Toca). **About 0 steps beyond.** |
| 16 | Toca Boca World: years of pretend play, the market's model for this *(memory)*. |

### 4.6 Creative showcase v1 (tier 2: tour rewards + My Show)
| # | |
|---|---|
| 1 | **Creative showcase v1:** every concert gives assets in pictures; My Show builds a concert from 1–3 owned songs, a stage and an effect, then you Watch and direct it (no score) or Perform it (no rewards). |
| 2 | **Choice overload** for 6-year-olds as the assets grow. And Watch-and-direct has no goal, so its novelty may wear off. |
| 3 | Each new asset (each concert star tier, each comeback); each show built. |
| 4 | A new song, stage, effect or pose changes what shows can be. The combinations grow with content, not code. |
| 5 | **Core:** the tour gives, My Show uses; Quick show (one tap). **Secondary:** Perform, the cue buttons, saved shows on the shelf. |
| 6 | Rewards (`owned`, results chips), the builder, Watch and direct (concert in no-score mode), Perform (concert with a custom set list). The poster booth and the hub slots are separate later modules. |
| 7 | **Confused:** too many steps (dice at every step, Quick show). **Bored:** no score in Watch (a playtest question). **Frustrated:** a missing 3★ asset (the card shows how to earn it). |
| 8 | "This is *my* show": director, stylist and fan in one. |
| 9 | Every concert hands you new toys for the next show of your own. |
| 10 | One-and-done: the 28 days between drops. It also makes 2★ and 3★ replays worth it. |
| 11 | 6–8 (pretend play, Watch); 10–12 (Perform, set lists). |
| 12 | Toca (kids stage pretend concerts with nothing to play: a market-fit finding), Dress to Impress (posing, runway). |
| 13 | It runs on what you already own, so every comeback multiplies it. |
| 14 | No goals to chase (that's the requests board, tier 3). No sharing off the device (COPPA). |
| 15 | Kids expect pretend play (Toca) and a rhythm game, separately. Putting them together is **about 2 steps beyond**: the edge of our line. Keep Quick show front and centre. |
| 16 | No kids' game we found joins a real rhythm game to a set-list creator. Music games with editors are for teens and adults *(memory)*. Unproven: test it early. |

### 4.7 Parent corner and packs (tier 2, by the first paid drop)
| # | |
|---|---|
| 1 | **Parent corner and packs:** prices and fixed-price comeback and decor packs live only behind the parent gate; kids see calm locked posters with no price. |
| 2 | Each pack needs a comeback, and a comeback is costly. Pressure creeps in if locks multiply. |
| 3 | Each new comeback or decor pack. |
| 4 | Comeback packs (song, stage, looks, poses); cheap decor packs in months without a song. |
| 5 | **Core:** the parent gate, fixed prices, no prompts on the child's path. **Secondary:** the monthly free gift. |
| 6 | Gate, store (`parent.js`, new), ownership (`save.js`), lock display (map and shelf). |
| 7 | **Frustrated:** a child taps a locked poster and gets nowhere (the gate must explain it in pictures). Parents may read locks as pressure (Test 2). |
| 8 | **For parents:** "fair, no tricks". **For kids:** calm, with nothing to beg for. |
| 9 | — (this is business, not play) |
| 10 | Pays for monthly content within the Kids-category store rules. |
| 11 | Parents. |
| 12 | Toca (packs; Common Sense Media criticized its always-visible buy button); Kpopsies (a $119.99 lifetime subscription). |
| 13 | Prices only behind the gate; the first 3 comebacks free; no ads, gacha or energy. |
| 14 | It doesn't make the game fun. Revenue depends on parents valuing "no tricks". |
| 15 | Parents expect ads or pressure in kids' apps. **About 1 step beyond, in a good way.** |
| 16 | Toca: packs, a long-running business *(memory)*, with the buy-button criticism as the warning. |

## 5. What to test next (unchanged, now in order)
1. **Production test:** can the team make one comeback in a month? (Test 1, `loop-revamp-2026-12-15.md`)
2. **Fixes, then the kids' playtest of prep and the concert:** the wordless prep and hints, and the trio look check.
3. **Tier 2 prototype → Test 3:** a week at home with no drop. Do tour rewards and My Show bring kids back? If not, build the requests board next.
4. **Poster test (Test 2):** do kids want "the next one", and do parents mind locked posters?

## 6. Questions that would change this
1. Do 6-year-olds get through prep without help, or is it homework? (Decides whether prep stays mandatory.)
2. In Watch and direct, do kids feel like the director, or are they bored without a score? (Decides whether My Show is enough between drops at launch.)
3. Does a no-drop week bring kids back on 3 or more days? (Decides whether the requests board moves to tier 2.)
4. Can the team actually ship a song a month? (Decides whether the drop is a song or props.)
