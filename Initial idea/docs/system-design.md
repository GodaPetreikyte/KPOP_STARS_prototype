# Starlight Trio — system design

A k-pop idol game for children about 6–9. The Gloom has drained music and colour from the cities, and the people have turned into grumpy Gloom fans. The trio wins them back one comeback at a time.

## The loop at a glance

```
Hub (dorm) ──► Tour map ──► Comeback brief ──► Wardrobe (Style ★) ──► Show (rhythm) ──► Rank
   ▲  │                                                                                │
   │  └─ Practice: mini-games ─► training level ─► passive skills (fire in shows) ──────┤
   │                                                                     C or better ◄─┘
   └──────────── Blind box (clothes or decor) ◄── fans won, Sparkles, photocard ◄──┘
Each passed gig unlocks its song in the hub and fills its map area's fan bar; after every gig in an area has passed, the area is healed (fog lifts, trophy, Gold box) and the next area opens.
```

## 1. Name the system
- **The Comeback Loop**: hub → comeback (themed gig) → style → stage → rank → blind box → hub.
- Its growth subsystem is **Trainee Skills**: hub mini-games raise each girl's level, which powers a passive skill in shows.

## 2. The system's scaling problem
- **Player power outgrows the challenge.** Training levels, owned 3★ clothes and practice all push scores up. Once the trio is level 5 with a ★5 wardrobe, S is easy, the box pools are empty and gigs lose tension.
- **Content cost grows in a straight line.** Every area needs 3 themed gigs, new clothes and decor for its box pool, crowd art, and ideally new songs. There are only 4 songs today, so charts repeat and memory replaces skill.

## 3. Reset points
- **Small:** every comeback. A new theme makes the current outfit worth less, the crowd starts grey and grumpy again, and there's a new unopened box.
- **Medium:** every city. Difficulty goes up a level, there's a new box pool, a new fan bar to fill, and the map returns to fog.
- **Large:** healing an area. The last gig completes the fan bar, the fog lifts, a trophy and a Gold box arrive, and a new area opens.

## 4. How each reset can add variety
- New theme tags make the styling puzzle different.
- Venue, crowd size, song and difficulty change.
- Skill triggers are random, so no two runs play the same.
- Each city has its own box pool (new clothes and decor).
- Which song to replay from the hub's growing jukebox.
- Later: a gloom boss per area, new songs, remixed charts per difficulty.

## 5. Core and secondary concepts
- **Core:** timing taps to music (the stage).
- **Secondary:**
  - styling for a theme (Style ★ multiplier);
  - training growth (passive skills);
  - collection (blind boxes, photocards, decor);
  - caring for the trio in the hub (close-ups, decorating);
  - the story of healing (Gloom → colour).

## 6. Modules (each can work on its own)

| Module | What it does | Files |
|---|---|---|
| Rhythm engine | chart, timing judge, score, rank | `stage/engine.js` |
| Show presentation | camera director, combo events, HUD | `stage/show.js` |
| Crowd and healing | Gloom fans won back, venue colour | `stage/crowd.js` |
| Style evaluator | outfit vs theme → Style ★ (a pure function) | `Progress.style` in `shared/save.js` |
| Training | hub mini-games, levels | `dorm/train/*`, `dorm/training.js` |
| Skills | combo event → chance → effect on the engine | `stage/skills.js` |
| Rewards | rank rewards, blind boxes | `stage/results.js`, `stage/blindbox.js`, `Save.openBox` |
| Hub life | walking, close-ups, decor | `dorm/life.js`, `dorm/closeup.js`, `dorm/decor.js` |
| World | map and fog | `map/` |
| Save and progress | one save, derived reads | `shared/save.js` |

The engine runs with no skills, no style and no crowd. Those modules only read or adjust its numbers (the style multiplier, `engine.buffs`, the score ratio).

## 7. Maintenance needs: where the player could get frustrated, bored or confused
- **Frustration:**
  - A D on a later gig without knowing why. Show which lever helps: style stars or practice.
  - Targets under the girls or the HUD.
  - A random skill that "should have" fired. Skills must stay a bonus, never what decides a pass.
- **Boredom:**
  - Grinding mini-games. They're short (35 s), levels cap at 5, and thought bubbles nudge rather than demand.
  - Empty box pools that only give Sparkles.
  - Repeated songs.
- **Confusion:**
  - Too many kinds of stars: practice stars, Style ★, item ★, ranks. Give each its own icon and colour, and consider renaming practice stars to notes ♪.
  - Chance-based skills a 7-year-old can't read. The cut-in and voice line must make each trigger obvious.
  - No reading anywhere.

## 8. Player experience: what the system is trying to make the player feel, and how
- **Target feeling:** "I'm the trio's best friend and producer. I make them shine, and their shows make the world happy again."
- Pride in their looks: the music-video camera, the Concept badge.
- Mastery: ranks, combos.
- Delighted surprise: skill cut-ins, blind boxes.
- Care: hub close-ups, training together.
- Hope: grey turning to colour, horns popping off.

## 9. How the system resets the player's experience
- Each comeback starts the emotional arc again: a grumpy grey crowd, a new outfit puzzle, a closed box. A show turns that into cheering colour.
- Random skills make even a replay feel different.
- A new city puts the world back under the Gloom with a bigger crowd and an empty fan bar.

## 10. What problem the system ultimately solves
- It gives dress-up and character care a **purpose and a payoff**. Fashion choices and practice change how the show goes, and the show changes the world.
- It does this while keeping the rhythm game playable for a 7-year-old: one input, no juggling, no punishment.

## 11. Who the system is meant to entertain
- **Children about 6–9** who like k-pop idols, music, dancing and dress-up.
- **Secondary:** parents, as gatekeepers. They look for no pressure to spend and fair rewards.

## 12. Games in the same conversation
- **Rhythm:** Hatsune Miku: Project DIVA, K-On! Houkago Live!!, Just Dance Kids.
- **Theme-matching rhythm:** SuperStar SMTOWN / SuperStar series.
- **Card skills that trigger on combos:** Love Live! School Idol Festival, The Idolmaster Cinderella Girls: Starlight Stage.
- **Theme-scored styling:** Love Nikki / Shining Nikki.
- **Kid-friendly room hub:** Toca Life, Animal Crossing.
- **Idols healing a corrupted crowd:** KPop Demon Hunters.

## 13. What in the system solves the problem
- Style ★ ties the wardrobe to the score.
- Passive skills tie hub training to the show with no extra input.
- Ranks give a clear goal and a reason to replay.
- Earned blind boxes add surprise and fill the collection.
- The visible healing (crowd, venue, area fan bar, map fog) shows progress as a story, without reading.

## 14. What doesn't solve it (yet)
- The rhythm skill floor (the D gate) can still stop some 7-year-olds.
- Chance-based skills are hard for young kids to read as fair.
- Four songs mean repetition.
- Most hub interactions (high five, decor) don't feed back into progression.
- Blind boxes, even earned ones, may look like gacha to parents.
- Much of the feeling depends on final art and animation; there are placeholders today.

## 15. What the audience expects, and how many steps beyond it we go
- **They expect** dress-up, dancing idols and collecting.
- **We go about two steps beyond:**
  1. Styling is scored against a theme and decides the show result.
  2. Training creates passive skills that change shows by chance.
- The healing story is framing, not an extra system.
- Going beyond two risks losing young players.

## 16. Who has done what we're attempting, and how far they got
- **Love Live! SIF and Idolmaster Starlight Stage:**
  - Almost exactly this skill system: card skills with a % chance on combo or time triggers, such as score up, perfect lock and heal.
  - It ran for years at huge scale, but it is gacha-driven and aimed at teens and adults.
- **SuperStar SMTOWN:**
  - Theme-matched cards raise scores, with ranks and rewards. A long-running live service, also gacha.
- **Love Nikki:**
  - Styling scored against a theme, with skills in stylist battles.
  - Very successful; its monetization is criticized.
- **Project DIVA:**
  - Outfits (modules) are purely cosmetic and never touch the score.
- **Our twist:** the same structures, but earned-only, readable without text, and grown through mini-games instead of card pulls.

---

## Setup / Goal / Obstacles / Decisions / Rules / Interactions

**Setup: how the game starts.**
- The game opens in the trio's dorm.
- The Gloom has drained colour and music from the first city, and the map is fogged.
- The trio has starter outfits, level-0 skills and a first comeback poster waiting.

**Goal: what the player is trying to do.**
- **Short term:** pass each comeback with C or better, chase S, win fans back.
- **Long term:** clear every gig in a city, fill every area's fan bar, heal every area, unlock every song, and grow and dress the trio.

**Obstacles: what stands in the way.**
- Timing accuracy under faster charts.
- Missing theme items (low Style ★).
- Untrained girls (no skills).
- The rank needed to pass.
- Combos broken by misses.

**Decisions: the choices the player makes.**
- Which comeback to play or replay.
- What each girl wears for the theme: owned items, Boutique buys, tints.
- Which girl to train, and when.
- Which gig to replay to win more fans for an area's bar.
- Whether to place gifts and how to decorate.
- When to tap: timing is the moment-to-moment decision.

**Rules: what the player is allowed to do.**
- Tap targets as the ring closes; Perfect / Great / Good / Miss.
- Score = grade × combo × Formation × style × active skills.
- C or better passes, D retries, and nothing is lost.
- Skills may trigger only at combo events, by level-based chance.
- Boxes are earned only and never repeat.
- Gigs unlock in order; an area is healed when every gig in it has passed, and the next area opens.

**Interactions: how the player talks to the game, and how it talks back.**
- **Player to game:** taps (notes, buttons, high five, dance limbs, beatbox pads), drag (girls, snacks), hold and slide (singing pitch), swipe (box tear).
- **Game to player:** grade words and sounds, combo counter and events, skill cut-ins, the fan meter and rank marks, fans turning from horned to happy, the venue regaining colour, voice lines, the rank stamp, the box reveal, and the girls' own reactions and close-ups.

---

## Appendix: Trainee Skills in numbers (tuning guesses, `GAME_DATA.economy`)

| Girl | Role | Hub mini-game | Skill | Per level 1–5 |
|---|---|---|---|---|
| Mina | Main Vocal | Sing Along: hold and slide to follow scrolling notes | 🎶 Golden Voice: score up | points ×1.2 / 1.3 / 1.4 / 1.5 / 1.6 for 6 s |
| Sora | Main Dancer | Copy the Move: tap her arm and leg pads on the beat | 💫 Perfect Step: perfect lock | every hit Perfect for 3 / 4 / 5 / 6 / 7 s |
| Luna | Main Rapper | Beatbox: tap the lit pad on the beat | 🛡️ Rhyme Save: combo guard | the next 1 / 2 / 2 / 3 / 3 misses saved as Good |

- **Levels:** reached at 3 / 7 / 12 / 18 / 25 practice stars, from 1–3 stars per 35-second game.
- **Trigger chance at each combo event:** 25 / 35 / 45 / 55 / 65% by level, +20% at a Killing Part.
- **Measured in headless tests:** with all three at level 5 and every roll forced, the same 98%-hit run scored about 16% more and kept a full combo.
