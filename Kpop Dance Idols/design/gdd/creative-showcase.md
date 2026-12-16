# Creative Showcase

> **Status**: Designed, pending review (a new system: nothing is built yet; 10 open questions, see the end)
> **Creative Director Review (CD-GDD-ALIGN)**: skipped (Lean mode)
> **Author**: Goda + Claude
> **Last Updated**: 2026-12-15
> **Last Verified**: 2026-12-15
> **Implements Pillar**: Make it yours (primary) · Be the idol · Fans, not scores
>
> **Game pillars** (from `fan-club-unlocks.md`, approved 2026-12-14):
> 1. **Be the idol** — your moves are her moves, on the beat; hits are praised, never scored.
> 2. **Fans, not scores** — popularity is the measure; fans add up and are never spent or lost.
> 3. **Make it yours** — your choices show on stage: the outfit match, and the fandom's name, light stick and banners.
>
> **Source idea**: `design/ideas/creative-showcase.md` (team direction, 2026-12-15)

## Summary

The creative half of Idol Stage. Every concert on the tour gives the player assets (a song, a stage set, an effect, an ending pose, a trophy); the player uses them in **My Show** to build and direct or perform their own concert, in a **poster booth** (a fan-club unlock at 2,500 fans) to make a group poster, and in the **hub** to show it all off on posters, trophies, light sticks and albums. It exists to give players something to do with what they've earned between content drops, so the tour stays the main game while the child directs, dresses and decorates their own idol group.

> **Quick reference** — Layer: `Feature` · Priority: `Post-MVP` · Key deps: `Concert rewards, Concert, Chart, Stage styles, Save, Fan club unlocks, Wardrobe, Hub` · Category: Progression with Meta and UI parts (inferred; no systems index)

## Overview

- **What it is:** the creative half of the game. The **tour stays the main game**, and every concert gives the player assets in pictures: a song, a stage set, an effect, an ending pose and a trophy. **My Show** lets the player build their own concert from what they own. The **poster booth** (a fan-club unlock at 2,500 fans) lets them make a group poster. The **hub** shows it all off, in fixed slots for posters, trophies, light sticks and albums.
- **How the player meets it:** passively first, as new things on a concert's card and results. They act when they open My Show, make a poster or hang something in a hub slot. Nothing here is required to progress on the tour.
- **Data and player view:** one owned-assets list (`owned`) is written by the tour and read by My Show, the booth and the hub slots. Saved shows and posters are stored as choices (ids), never as pictures.
- **The one rule:** the tour is the only source of new assets. My Show and the hub only use what the tour gave. My Show gives **no fans, coins or XP**, so it never beats the tour as a way to progress, and fans are never spent.
- **Why it exists:** after a drop is played out, the tour has nothing new for days. This gives players something to do with what they own, makes replaying a city for 2 and 3 stars worth it, and turns "I am the idol" into roleplay: the child directs, dresses and decorates their own group.
- **Fantasy:** "This is *my* show, *my* poster, *my* room." The idols live with what the player made.
- **Scope:** this GDD covers the tour rewards, My Show, the poster booth and hub slots. Roleplay reactions, the fan requests board, Duet and Encore are later phases or other docs (provisional).
- **Pillars:** **Make it yours** (primary), **Be the idol**, **Fans, not scores**.

## Detailed Design

### Core Rules

**Assets (what the player owns)**
1. **Five asset kinds are stored as `owned`:** *song* (id = song key), and *stage set*, *effect*, *ending pose*, *trophy* (id = city id). Moves, looks and fan-club makes keep their current owners (Training, wardrobe, fan club); My Show only reads them.
2. **The tour is the only source of assets.** `completeConcert` grants them from the show's stars:

   | Stars reached in a city (best ever) | Grants |
   |---|---|
   | 1★ or more | its **song** (if not owned yet) and its **stage set** |
   | 2★ or more | its **effect** and its **ending pose** |
   | 3★ | its **trophy** |

   A concert always ends with 1 to 3 stars (3★ at 10% or fewer missed prompts, 2★ at 30% or fewer, else 1★; `IS_STARS`). The pose is at 2★ (decision, 2026-12-15) because an average player hits about 85% and earns 2★, so they can make posters; 3★ stays the mastery mark, shown on the trophy shelf. Grants are cumulative and use the best stars, so replaying for a better result grants only what is missing. The results screen shows each new asset as a picture chip.
3. **A shared song is owned once.** Sydney (`mirror`) grants no song, because Seoul already did; its card shows the song as a check mark. Every other asset is per city.
4. **Assets are never spent, sold, lost or bought with coins or fans.** Fans are never spent (fan-club GDD).
5. **The concert card shows in pictures** what each star tier grants, with a check on what is owned.

**My Show (the set-list mode)**
6. **Opens after the first concert** (any city with 1★ or more). Before that there is no button, so nothing looks locked.
7. **Builder, in picture steps:**
   - **Songs:** 1 to 3 owned songs, in the player's order (the set list).
   - **Stage:** one owned stage set.
   - **Effect:** 0 or 1 owned effect.
   - **Sticks and banners:** the player's fandom makes, applied as in the concert.
   - **Looks:** the three girls' current wardrobe looks (changed in the wardrobe, not here).
   - **Dance:** v1 has no picker. Each song's chart is built from the learned moves with `IsChart.build`, seeded by the show, in the stage's own dance clips. *My routine* (a move per 8-beat phrase) is **phase 2**.
8. **Quick show:** a dice fills every step from what is owned. One tap on the dice, one on Watch: a show with no choices made.
9. **Songs play in full**, with every part and its lyrics, whatever the player has learned (decision, 2026-12-15). The comeback prep's muffling does not apply.
10. **Two ways to show it:**
    - **Watch and direct** (roleplay): the girls perform every phrase and the camera directs itself in the stage's style. No prompts and no score. Four big picture cues: *confetti*, *next camera shot*, *spotlight the next girl*, *crowd cheers*. Each has a short cooldown, and mashing one never breaks anything.
    - **Perform** (rhythm): the show is played as a concert, with the concert's swipes, timing words, combo and ending pose. It shows no numbers afterward.
11. **My Show grants nothing:** no fans, coins, XP, stars or assets, and it never counts toward the fan club or a city's best stars. It also never changes `cities`.
12. **Saved shows:** up to **6**. A show stores ids only: songs, stage, effect. Its cover is its poster if one was made, else a tile from the stage and the first song's icon. At 6, adding a show asks which one to replace, by cover.

**Poster booth (a fan-club unlock)**
13. **Unlock at 2,500 fans** (`IS_FAN_UNLOCKS`, between the light stick and the banners), made through the fan makers (`fanMake`), with the same popup, card and road as the other unlocks.
14. **The poster maker:**
    - **Background:** an owned stage set.
    - **Pose:** one owned ending pose. The three ending-fairy poses (😉 ✌️ 🫶) are always owned.
    - **Looks:** snapshotted from the girls' current looks when the poster is saved, so later wardrobe changes don't alter old posters.
    - **Logo:** a shape in the fandom colour. Text is never required.
    - **Stickers:** up to 6, from hearts, stars and the player's light stick.
15. **Posters are stored as choices** (ids and positions), not pictures. The drawer holds up to **8**. Exporting a picture off the device is **not in v1**.

**Hub showcase (fixed slots, no free placement)**
16. **Slots in v1:**
    - **3 poster frames** on the wall: the player picks from the drawer.
    - **Trophy shelf:** fills itself, one trophy per 3★ city.
    - **Light-stick stand:** shows the player's stick once made.
    - **Album shelf:** the covers of saved shows. Tapping one opens that show.
17. **Slot interaction:** an empty slot shows a soft "+". Tapping it opens a picker of owned items, and tapping one places it. Tapping a filled slot reopens the picker with a remove option. Hit areas are at least **96 CSS px** on their shorter side (about 2 cm on a phone, the audience floor).
18. **Room theme** (wallpaper, rug, sofa colour) and the **girls' reactions** (stopping at a poster, waving the stick, rehearsing a saved show) are **phase 2**. They depend on the provisional Comeback Seasons gifts and packs.

**The player cannot:** place anything freely, buy assets, earn anything in My Show, enter text to proceed, spend fans, or lose an asset.

### States and Transitions

| System | State | Transition |
|---|---|---|
| My Show | **Closed** (no concert yet) | first concert with ≥1★ → **Idle** |
| My Show | **Idle** (hub button) | tap → **Building** |
| My Show | **Building** | Watch → **Watching**; Perform → **Performing**; Back → Idle |
| My Show | **Watching** / **Performing** | the show ends (or Stop) → **Show page** (Replay, Save, Make a poster) |
| My Show | **Show page** | Save → Idle (saved); Replay → Watching/Performing; Back → Idle |
| Poster booth | **Locked** (fans < 2,500) | club reaches 2,500 → **Reached** ("NEW!" on the hub card) |
| Poster booth | **Reached** | "Let's make it!" → **Making** |
| Poster booth | **Making** | Done → **Made**; Later → Reached |
| Poster booth | **Made** | tap on the club road → **Making** (edit or a new poster, up to 8) |
| Hub slot | **Empty** ("+") | pick an item → **Filled** |
| Hub slot | **Filled** | tap → picker; remove → Empty |

### Interactions with Other Systems

| System | Data in | Data out | Owner of the interface |
|---|---|---|---|
| Concert rewards (`IsSave.completeConcert`) | the city and stars | `newAssets` added to the outcome; `owned` updated | this system adds the grants; rewards own the call |
| Save | — | new `owned`, `shows`, `posters`, `hub` (slots); defaults merged on load; a save with none starts empty, with assets granted from `cities` stars (migration) | Save |
| Fan club unlocks | the club size | a 5th `IS_FAN_UNLOCKS` entry (`poster`, 2,500) and its maker | Fan club (GDD to be updated, see Dependencies) |
| Wardrobe | the three looks | — | Wardrobe |
| Training / Studio | learned moves | — | Training |
| Concert and chart | a **synthetic city** `{ id, song, swirl, listeners, vibe, name, stage }`; `onDone` no-reward mode | `onDone` at the end | Concert. Needs a way for the stage style to come from `stage`, not `city.id` |
| Map and results | the grant table | asset chips and the card's tier pictures | Map / results |
| Hub | slots and pickers | — | Hub |

**Provisional assumptions** (undesigned dependencies): Comeback Seasons (room themes, monthly gift, requests, wishes), Duet and Encore are idea docs only. Nothing in this section needs them.

## Formulas

**1. The asset grant**

The asset_grants formula is defined as:

`assets_owned(city, best) = { song(city), stage(city) if best ≥ T1 ; effect(city), pose(city) if best ≥ T2 ; trophy(city) if best ≥ T3 }`
`new_assets = assets_owned(city, max(best_before, stars)) − owned`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| city | id | one of `IS_CITIES` | data file | the city played |
| stars | int | 1 – 3 | calculated (concert) | this show's stars; never 0 (`concert.js:648`) |
| best_before | int | 0 – 3 | calculated (save, `cities[id].stars`) | the city's best stars before this show |
| T1, T2, T3 | int | 1 / 2 / 3 | data file (`IS_ASSETS.tiers`) | stars needed for each tier; must strictly increase |
| owned | set of asset ids | 0 – 31 | calculated (save, `owned`) | what the player already has |

**Output Range:** 0 to 5 new assets per show. 5 is a first pass at 3★ in a city whose song isn't owned yet (a shared-song city gives at most 4). A replay gives only the missing ones.
**Example:** Tokyo, first pass at 2★: grants song `hearts`, stage, effect and pose → 4 new. A replay at 3★ → the trophy only (1 new). Sydney at 1★ after Seoul: the song `mirror` is already owned, so only the stage → 1 new.
**Boundaries:**
- A best of 3 and a replay at 1★ gives `max = 3`, so nothing new.
- **Migration:** an existing save gets `owned` from `assets_owned(city, cities[id].stars)` for every played city. It is idempotent.
- **Whole tour:** 3 songs + 7 × 4 per-city assets = **31 assets**. They're a finite faucet and are never spent.

**2. Poster unlock (the fan club's formulas, one more row of data)**

Nothing in the fan-club formulas changes except the data. `reached(u) = fan_club ≥ u.fans` and `progress = (fan_club − prev) / (next − prev)` stay as they are, with `u.fans ∈ {500, 1,500, 2,500, 4,000, 8,000}` (strictly increasing).

| Player (per show) | Name 500 | Stick 1,500 | **Poster 2,500** | Banners 4,000 | Deluxe 8,000 |
|---|---|---|---|---|---|
| Perfect, full match (1.5×) | Seoul | Tokyo | **Shanghai** (4,050) | Shanghai | Paris |
| Expected (≈1.06×) | Seoul | Tokyo | **Shanghai** (2,862) | Sydney | London |
| Weaker (0.8×) | Tokyo | Shanghai | **Sydney** (3,360) | Paris | New York |

- On the expected path there is one unlock per city from Seoul to Sydney (name, stick, poster, banners), then London for the deluxe stick.
- **This changes the fan-club GDD:** its worked example "2,700 fans → 0.48" becomes **(2,700 − 2,500) / (4,000 − 2,500) = 0.13**, and its pacing table gains a column (follow-up edit, see Dependencies).

**3. My Show's variety (a planning formula, not computed in code)**

The setups formula is defined as:

`setups = L(n) × S × (E + 1)`, where `L(n) = Σ for k = 1..min(3, n) of n! / (n − k)!`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| n | int | 1 – 3 at launch | calculated (owned songs) | unique songs owned; grows with each new comeback |
| S | int | 1 – 7 | calculated (owned stages) | stage sets owned |
| E | int | 0 – 7 | calculated (owned effects) | effects owned; the `+1` is "no effect" |
| set-list max | int | 3 | data file (`IS_MYSHOW.setMax`) | songs per show |

**Output Range:** 1 to **840** at launch content (n = 3, S = 7, E = 7: 15 × 7 × 8). Each new song multiplies it: n = 4 gives L = 40, so 2,240.
**Example:** after Seoul (1★): n = 1, S = 1, E = 0 → **1**. After Shanghai at 2★ each: n = 3, S = 3, E = 3 → 15 × 3 × 4 = **180**.
**What it shows:** My Show is empty at first and rich later, which suits "the tour gives, My Show creates".

**4. Direction cues**

The cue_ready formula is defined as:

`cue_ready(c) = (now − last_cue[c]) ≥ cooldown`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| now, last_cue[c] | float, seconds | 0 – ∞ | calculated (show clock) | time of this tap and of cue *c*'s last use |
| cooldown | float, seconds | 0.5 – 3 | data file (`IS_MYSHOW.cueCooldownSec`) | wait between uses of one cue; starting value **1.5**, to be tuned in playtests |

**Output Range:** true or false. A cue that isn't ready is ignored and its icon shows a ring filling. Cues don't block each other.
**Boundaries:** at 0 a child can spam confetti (harmless but noisy); above about 3 s the buttons feel dead to a 6-year-old.

**Data values** (`IS_MYSHOW` and `IS_ASSETS`; every one is a tuning knob):

| Value | Starting | Notes |
|---|---|---|
| `tiers` T1, T2, T3 | 1, 2, 3 | strictly increasing |
| `setMax` | 3 | songs per show |
| `shows` | 6 | saved shows |
| `posters` / `frames` / `stickers` | 8 / 3 / 6 | drawer, wall frames, stickers per poster |
| `cueCooldownSec` | 1.5 | see formula 4 |

**Feedback loops:** there is none, on purpose: My Show gives no fans, coins or XP, so assets cannot grow the fan club.
**Costs check:** assets are free rewards with no price, so there's nothing to afford. Their sink is attention: 3 frames, 6 shows, 8 posters.

## Edge Cases

**Assets and grants**
- **If a show earns more stars than the city's best**: only the missing assets are granted, and the results show a chip only for those.
- **If a city's song is already owned (Sydney after Seoul)**: the song isn't granted again and no empty chip appears. The card shows the song with a check mark.
- **If a save from before this system has played cities and no `owned`**: it is migrated on load from each city's best stars (formula 1). It's silent (no chips or popups), the migration is idempotent, and My Show appears if any city has 1★ or more.
- **If a player replays one city again and again**: after its 3 tiers are owned the show grants nothing more. Assets are finite (31), so repeating one city is never a way to farm.
- **If the player has 3★ in a city and later plays it at 1★**: the best stays 3, so nothing is lost and nothing is granted.

**My Show**
- **If a builder step has only one owned choice (after Seoul: one song, one stage, no effect)**: the step is filled automatically and skipped. If every step is single, the builder shows only the show's pictures with Watch and Perform.
- **If the set list would repeat a song**: a song appears at most once per show.
- **If the dice is tapped**: it fills every step from what is owned and never repeats the last setup when more than one exists (formula 3). With only one setup it fills the same.
- **If a show is replayed**: its chart is seeded by the show, so the same show gives the same prompts, as for a city (`chart.js`).
- **If the player leaves a show before it ends (Stop, Back or closing the page)**: nothing is saved and nothing is granted. They return to the builder.
- **If Perform ends**: `completeConcert` is not called, and `cities`, fans, coins and XP are untouched. It uses the concert's no-reward path (`onDone`) and shows no results screen, only the ending and the Show page.
- **If two cues are tapped at once**: both run, each with its own cooldown (formula 4). A cue still cooling down is ignored.
- **If 6 shows are saved and another is saved**: a picker asks which one to replace, by cover. Cancel keeps all six, and the unsaved show can still be replayed from its Show page until the player leaves it.
- **If a saved show's song, stage or effect id is missing from the data (a future data change)**: that entry is replaced by the first owned one. If no song survives, the show is hidden but kept in the save.
- **If the learned-moves list is empty**: the chart falls back to `IS_START_MOVES`, as in the concert.

**Poster booth and hub**
- **If a show crosses two unlock sizes at once (e.g. 1,400 → 2,700 passes the stick and the poster)**: the results show a chip for each, and the popups queue in size order (existing fan-club behaviour).
- **If the poster is Reached but not made**: it stays "NEW!" on the hub card until made, like the other unlocks, and the hint bubble waits.
- **If the drawer holds 8 posters and another is made**: a picker asks which one to replace, by picture.
- **If a poster is deleted while hung or used as a cover**: its frame empties, and any show using it as a cover goes back to its tile.
- **If the girls' looks change after a poster is made**: the poster keeps its snapshot of the old looks.
- **If the light stick isn't made yet**: the sticker list and the stand leave it out. The stand shows a faded outline and does nothing when tapped.
- **If a slot has no owned item to pick (no posters yet)**: it shows no "+", and the frames appear only once a poster exists.

## Dependencies

Only Fan club unlocks has a GDD, so every other link is **provisional** (designed only in code and the README).

**Upstream (this system needs):**

| System | Hard/soft | Interface |
|---|---|---|
| Concert rewards (`IsSave.completeConcert`) | **Hard**: the only source of assets | the star result drives `new_assets` (formula 1), returned in the outcome |
| Concert (`concert.js`) | **Hard** | runs My Show's Perform mode through the no-reward `onDone` path; needs a synthetic city and a stage id separate from `city.id` |
| Chart (`IsChart.build`) | **Hard** | builds each song's prompts from a city-shaped object, seeded by the show |
| Stage styles (each comeback's `stage` in `comebacks.js`, `isStageStyle`) | **Hard** | a *stage set* asset is one of its entries; it must be looked up by stage id |
| Save | **Hard** | new `owned`, `shows`, `posters`, `hub`; defaults merged on load; migration from `cities` |
| Fan club unlocks (GDD exists) | **Hard** for the booth | a 5th `IS_FAN_UNLOCKS` entry at 2,500 and its maker (`fanMake`) |
| Wardrobe (`IsSave.d.looks`) | **Hard** | the three current looks, read by My Show and snapshotted by posters |
| Hub (`hub.js`, `life.js`) | **Hard** | the slots as room layers, with pickers |
| Stage camera and crowd (`stagecam.js`, `crowd.js`) | **Hard** for Watch and direct | the auto-director and the four cues |
| Training / Studio | Soft | the learned moves the charts use |
| Lyrics (`lyrics.js`) | Soft | My Show shows a song's lyrics in full |

**Downstream (needs this system):**

| System | Hard/soft | Interface |
|---|---|---|
| Map and results | Soft | the tier pictures on a city's card; asset chips on the results |
| Hints (`hints.js`) | Soft | a hub hint for the My Show button and the "NEW!" booth |
| Comeback Seasons (requests board, wishes, room themes) | Provisional (idea doc) | would read `owned` and `shows`; cannot be hard until it has a GDD |
| Duet, Encore | Provisional (idea docs) | My Show could host a duet; Encore medals could join the trophy shelf |

**Not a dependency, but kept consistent:** the coin wallet and the fan club's rule that fans are never spent. This system adds no coin or fan faucet or sink.

**Follow-up: edits `fan-club-unlocks.md` needs** (decided 2026-12-15; **applied 2026-12-15**, marked "(planned)" there because the booth is not built):
1. **Summary and Overview (lines 17 and 23):** "500, 1,500, 4,000 and 8,000" gains 2,500 and "a poster booth".
2. **Core Rules unlock table:** a new row: 2,500, Poster booth.
3. **Formulas:** `u.fans` and `prev`/`next` ranges gain 2,500; the example "2,700 → 0.48" becomes 0.13; the pacing table gains a Poster column.
4. **Edge Cases (line 150):** "if all four are reached" becomes "all five".
5. **Acceptance Criteria 13 and 14:** `progress()` at 2,700 returns 0.13 (not 0.48); 1,400 plus 3,000 now shows three chips (stick, poster, banners), and the bar still fills to 10%.
6. **Dependencies:** this system under Downstream.

## Visual/Audio Requirements

- **Asset chips (results):** one picture chip per new asset: a music note on a stage disc (song), a mini stage (stage set), sparkles (effect), a girl's silhouette (pose), a cup (trophy). They use the fan-club unlock-chip look and appear one after another with the same bell.
- **Tier row (concert card):** three star tiers with their asset pictures; a check on each owned one; unowned ones are plain outlines (no lock icon, no price).
- **Watch and direct:** four large cue icons with a ring that fills during the cooldown. The effects reuse the concert's: confetti and sparklers (`TlShowFx`), the camera-cut flash, a spotlight cone on one girl, and the crowd's "hey! hey!" chant (`sfxChant`).
- **Poster:** a framed portrait in the Tour Loop pastel style: stage background, the three girls posed, a logo shape in the corner, stickers on top.
- **Hub:** poster frames on the wall above the horizon (`IS_HUB.horizon`), the trophy shelf near the `shelf` spot, a light-stick stand and the album shelf. They are new light art. Empty slots show a soft "+" outline.
- **Audio:** reuse the unlock bell for new assets, a soft pop when an item is placed, the existing shutter and chant sounds. No new music.
- **Needs from art:** frames, shelf, stand, trophy icons (7), asset-chip icons, logo shapes and stickers.

## Game Feel

- **Cue response:** the effect starts within 2 frames (≈ 33 ms at 60 fps) of the tap.
- **Placing an item:** the item shows in the slot on the tap frame, with a pop under 150 ms. A picker opens in under 200 ms.
- **Chips:** one per 0.25 s, so five chips add about 1.25 s to the results.
- **No dead taps:** every tap on a slot, cue, card or sticker gives a visible or audible response, even when the action is ignored (a cooling-down cue shakes its ring).
- **Dice:** the steps fill in sequence, about 0.15 s apart, like a slot-machine-free shuffle.

## UI Requirements

- **Screens:**
  1. the concert card's tier row (map);
  2. the results' asset chips;
  3. My Show **builder**: the fan-makers' panel (tabs: Songs, Stage, Effect), the dice, Watch and Perform;
  4. **Watch** screen: four cues, Stop; **Perform** is the concert HUD;
  5. the **Show page**: Replay, Save, Make a poster;
  6. the **poster maker**: the same panel (tabs: Background, Pose, Logo, Stickers);
  7. the **hub**: the My Show button, the slots, the picker overlay;
  8. the shelves: saved shows and the poster drawer, with a replace picker at the cap.
- **No reading:** every control is a picture; the only text is a city or song name already shown elsewhere. Shows and posters have no names; covers identify them.
- **Targets and sizes:** at least 96 CSS px on the shorter side; works at 16:9, 4:3 and 844×390.
- **Navigation:** Back always goes one step back, and the hub is always reachable.

> **📌 UX Flag — Creative Showcase**: this system has UI requirements. When the build starts, a UX spec per screen (`/ux-design`, not installed in this project) would help.

## Cross-References

| Document | Element referenced | Nature |
|---|---|---|
| `design/gdd/fan-club-unlocks.md` | the unlock table, `reached`/`progress` formulas, `fanMake` maker, "fans are never spent" | data dependency; 6 follow-up edits listed in Dependencies |
| `design/audience.md` | touch floor (≈ 2 cm → 96 CSS px), no reading, no buy prompts on the child's path | rule dependency |
| `idol-stage/README.md` (progression) | the average player's 85% hits, 1.06× fans, `IS_STARS` | ownership of values: this GDD reads, never redefines |
| `design/ideas/creative-showcase.md` | source idea | provenance |
| `design/ideas/comeback-seasons.md`, `duet-one-tablet.md`, `encore-for-older-kids.md` | requests board, room themes, duet, Encore | provisional (idea docs, not GDDs) |

## Acceptance Criteria

**[A]** means a criterion can be checked automatically in a headless browser through `IsSave` and the test hook `__game`; **[S]** means it needs a screenshot or a manual check. Several [A] checks need test switches that don't exist yet (see Open Questions): `?assets=...` to set `owned`, `?fans=N`, and `?myshow`.

**Core rules**
1. **[A]** **GIVEN** a fresh save, **WHEN** Seoul is finished at 1★, **THEN** `owned` holds exactly the song `mirror` and the Seoul stage; no effect, pose or trophy.
2. **[A]** **GIVEN** Seoul owned at 1★, **WHEN** it is replayed at 2★ and then at 3★, **THEN** the 2★ show adds the Seoul effect and pose, the 3★ show adds the trophy, and each results screen shows chips only for those new assets.
3. **[A]** **GIVEN** Seoul done (song `mirror` owned), **WHEN** Sydney is finished at 1★ for the first time, **THEN** the new assets are the Sydney stage only (1 chip), and `mirror` is not listed twice.
4. **[A]** **GIVEN** any `owned` set and 1,000 fans, **WHEN** the player spends all their coins in the wardrobe, **THEN** `owned` and fans are unchanged.
5. **[S]** **GIVEN** the map's Tokyo card, **WHEN** opened, **THEN** it shows the 3 star tiers with their asset pictures, and a check on each asset owned.
6. **[A]** **GIVEN** a fresh save, **WHEN** the hub is shown, **THEN** there is no My Show button in the DOM; after a concert finished at 1★ or more, there is one.
7. **[A]** **GIVEN** exactly 1 song, 1 stage and 0 effects owned, **WHEN** My Show opens, **THEN** the builder skips every step and shows Watch and Perform only.
8. **[A]** **GIVEN** 3 songs owned, **WHEN** the player tries to add a 4th song or a duplicate, **THEN** the set list stays at ≤ 3 songs with no repeats.
9. **[A]** **GIVEN** 180 possible setups, **WHEN** the dice is tapped 20 times in a row, **THEN** every step is filled with owned ids only, and no tap repeats the previous setup.
10. **[A]** **GIVEN** a song with no parts learned, **WHEN** My Show plays it, **THEN** `muffled` is false for the whole song and every lyric line shows.
11. **[A]** **GIVEN** a Watch show, **WHEN** it runs to the end, **THEN** no swipe prompt appears, and `cities`, fans, coins, XP and `owned` are all unchanged.
12. **[A]** **GIVEN** a Watch show running, **WHEN** the confetti cue is tapped twice 1.0 s apart, **THEN** only the first fires; a tap at 1.5 s fires; a different cue tapped during that cooldown fires at once.
13. **[A]** **GIVEN** a Perform show, **WHEN** it ends, **THEN** `completeConcert` is not called, no results screen shows, the Show page appears, and fans, coins, XP and `cities` are unchanged.
14. **[A]** **GIVEN** a Perform show, **WHEN** Back is tapped mid-show, **THEN** nothing is saved and the builder shows.
15. **[A]** **GIVEN** 6 saved shows, **WHEN** a 7th is saved, **THEN** a picker shows 6 covers; choosing one replaces it, and Cancel keeps all 6.
16. **[A]** **GIVEN** a saved show, **WHEN** it is replayed twice, **THEN** both charts have identical prompt beats and moves.
17. **[A]** **GIVEN** 2,499 fans, **WHEN** a show wins 1 fan, **THEN** `has('poster')` becomes true, the results show a Poster chip, and the hub card shows NEW!.
18. **[A]** **GIVEN** the poster reached, **WHEN** the maker opens and Done is tapped, **THEN** `posters` holds 1 entry with a stage id, a pose id, a snapshot of the 3 looks, a logo and ≤ 6 stickers.
19. **[A]** **GIVEN** a poster made, **WHEN** a girl's look is changed in the wardrobe, **THEN** the poster's stored looks are unchanged.
20. **[A]** **GIVEN** 8 posters, **WHEN** a 9th is made, **THEN** a replace picker shows and `posters` stays at 8.
21. **[A]** **GIVEN** no posters, **THEN** no frame "+" shows; **WHEN** the first poster is made, **THEN** 3 frames show.
22. **[A]** **GIVEN** a poster placed in frame 2, **WHEN** the page reloads, **THEN** frame 2 still shows it.
23. **[A]** **GIVEN** 3★ in Seoul and Tokyo only, **THEN** the trophy shelf shows exactly 2 trophies.
24. **[A]** **GIVEN** a poster that is hung and is a show's cover, **WHEN** it is deleted, **THEN** its frame is empty and the show's cover is its tile.

**Formulas**
25. **[A]** *(formula 1, maximum)* **GIVEN** nothing owned, **WHEN** Tokyo is finished at 3★ first, **THEN** the new assets are 5: song `hearts`, stage, effect, pose, trophy.
26. **[A]** *(formula 1, boundary)* **GIVEN** Tokyo's best is 3★, **WHEN** it is played at 1★, **THEN** the best stays 3 and no assets are granted.
27. **[A]** *(migration)* **GIVEN** an old save with Seoul 2★, Tokyo 3★, Sydney 1★ and no `owned`, **WHEN** it loads, **THEN** `owned` holds 10 assets (2 songs, 3 stages, 2 effects, 2 poses, 1 trophy), no chips appear, and loading again leaves it at 10.
28. **[A]** *(whole tour)* **GIVEN** 3★ in all 7 cities, **THEN** `owned` holds exactly 31 assets.
29. **[A]** *(formula 2)* **GIVEN** 0 / 2,499 / 2,500 / 2,700 / 8,000 fans, **WHEN** `reached('poster')` and `progress()` are read, **THEN** reached is false / false / true / true / true, and progress is 0 / 0.999 / 0 / 0.13 / 1.
30. **[A]** *(formula 2, data)* **GIVEN** `IS_FAN_UNLOCKS`, **THEN** its thresholds strictly increase (500 < 1,500 < 2,500 < 4,000 < 8,000).
31. **[A]** *(formula 3)* **GIVEN** (n, S, E) = (1,1,0) / (3,3,3) / (3,7,7) / (4,7,7), **THEN** `setups` = 1 / 180 / 840 / 2,240.
32. **[A]** *(formula 4, boundary)* **GIVEN** the cooldown at its minimum 0.5 s, **WHEN** one cue is tapped at 0 s, 0.4 s and 0.5 s, **THEN** only the taps at 0 s and 0.5 s fire.

**Cross-system**
33. **[A]** **GIVEN** the Tokyo stage with the Seoul song, **WHEN** My Show starts, **THEN** the camera and dance style are Tokyo's (`isStageStyle` by stage id), the audio is `mirror`, and `__game.errors` is empty.
34. **[A]** **GIVEN** the onboarding audition, **WHEN** it ends, **THEN** `owned` is unchanged (the audition grants nothing).
35. **[S]** **GIVEN** the hub slots at 844×390 and 1024×768, **WHEN** a "+" or a filled slot is measured, **THEN** every hit area is at least 96 px on its shorter side.

**Not covered on purpose:** rule 18 and the phase 2 items (room theme, my routine, the girls' reactions). **Playtest questions, not criteria:** whether Watch and direct feels like directing, and whether the cues feel responsive.

## Open Questions

| # | Question | Owner | Target |
|---|---|---|---|
| 1 | **Effects catalogue:** one effect per city; what kind (confetti colour, light pattern, LED visual) and who makes them? | Goda | before the build |
| 2 | **Seoul's stage is `{}` (the house style).** It has no own formation or camera set; does it count as a distinct stage set, or does Seoul need one? | Goda | before the build |
| 3 | **Trophy shelf:** seven faint outlines (a collection goal) or empty until earned? | Goda | before UI work |
| 4 | **Does Watch and direct hold kids without a score?** If not, hub rehearsals and posters carry the roleplay. | Goda | first playtest |
| 5 | **Test switches** for [A] criteria: `?assets=...`, `?fans=N` (also proposed by the fan-club GDD), `?myshow`. | Goda | before the build |
| 6 | **Implementation check:** `isStageStyle(city)` and `IsCloset.fit(city.id)` key on `city.id`; a synthetic city needs a separate stage id. Becomes an ADR or a code task. | Goda | before the build |
| 7 | **Posters off the device:** if exporting a picture is ever added, it needs the parent gate and a COPPA review. | Goda | not v1 |
| 8 | **Poster poses:** do the rig's ending-fairy stills work for each of the three girls (per-girl poses)? | Goda | before art |
| 9 | **Phase 2** (my routine, room themes, the girls' reactions) needs the Comeback Seasons GDD for themes and gifts. | Goda | after this GDD |
| 10 | ~~Fan-club GDD follow-up edits~~ **Done 2026-12-15** (the 6 listed in Dependencies, marked "(planned)" in `fan-club-unlocks.md`). When the booth is built, remove the "(planned)" marks and the "as built" 0.48 example. | Goda | at the booth's build |
