# Fan Club Unlocks

> **Status**: Designed, pending review (documents the built system in `idol-stage/fandom.js`; one known bug, see Open Questions #1). **Planned change, not built (2026-12-15):** a fifth unlock, the Poster booth at 2,500 fans, from `creative-showcase.md`; every "(planned)" below is that change.
> **Creative Director Review (CD-GDD-ALIGN)**: skipped (Lean mode)
> **Author**: Goda + Claude
> **Last Updated**: 2026-12-15
> **Last Verified**: 2026-12-14
> **Implements Pillar**: Fans, not scores (primary) · Make it yours · Be the idol
>
> **Game pillars** (drafted from the README, approved 2026-12-14):
> 1. **Be the idol** — your moves are her moves, on the beat; hits are praised, never scored. *(Renamed from "Dance with the idols", 2026-12-14: the team's goal is that the child is the idol.)*
> 2. **Fans, not scores** — popularity is the measure; fans add up and are never spent or lost.
> 3. **Make it yours** — your choices show on stage: the outfit match, and the fandom's name, light stick and banners.

## Summary

The fan club is every fan the group has ever won, added up and never spent. At 500, 1,500, 2,500 (planned), 4,000 and 8,000 fans the player makes something for their fans (a fandom name, a light stick, a group poster (planned), banners, a deluxe stick), and every later concert's crowd shows it (the poster hangs in the hub). It's the game's measure of success in place of a score, and it turns a number into a fandom the player designed.

> **Quick reference**: Layer: `Feature` · Priority: `MVP` · Key deps: `Concert rewards, Save, Onboarding` · Category: Progression (inferred from the README; no systems index)

## Overview

- **What it is:** the fan club is every fan the group has ever won at concerts, added up. It only grows; fans are never spent. Reaching set sizes (500, 1,500, 2,500 (planned), 4,000 and 8,000 fans) unlocks something for the player to **make** for their fans: a fandom name, a light stick, a group poster (planned), fan banners, and a deluxe light stick.
- **How the player meets it:** passively, at first. Fans come from dancing shows. The player acts at each unlock: an "UNLOCKED!" popup leads to a maker screen where they pick words, colours and shapes. From then on every concert shows those choices: the crowd is called by the fandom name, waves the player's light stick and raises their banners.
- **Data and player view:** one number (`fans`) and a list of reached and made unlocks drive what the hub card, the results and the concert crowd show.
- **Why it exists:** coins are spent and XP turns into levels, but nothing showed the group *getting popular*. The fan club turns the fan total into a visible identity that grows show by show. It also gives replays a reason beyond coins.
- **Fantasy:** "These are *my* fans." The faceless crowd becomes a fandom with a name, a light stick and slogans the player chose.
- **Pillars:**
  - **Fans, not scores** (primary): the club size is the measure of success.
  - **Make it yours:** every unlock is something the player makes, shown on stage.
  - **Be the idol:** the payoff appears during the show, not in a menu.

## Detailed Design

### Core Rules

1. **Fan club size** = `IsSave.d.fans`: every fan won at every concert, added up, replays included. It never goes down and is never spent. A save from before the fan club existed starts from the sum of each city's best show.
2. **Unlocks** (`IS_FAN_UNLOCKS`, in order). An unlock is **reached** when fans ≥ its threshold:

   | Fans | Unlock | Effect |
   |---|---|---|
   | 500 | Fandom name | Two words (10 × 10) plus a colour (6). Concert lines and the hub card call the fans by it. |
   | 1,500 | Light stick | Shape (heart, star, round, moon) plus glow (6 colours). Every won fan in the crowd waves it. |
   | 2,500 *(planned)* | Poster booth | A group-poster maker (background, pose, logo, stickers). Its posters hang in the hub, not in the crowd. Defined in `creative-showcase.md`. |
   | 4,000 | Fan banners | Slogan (6) plus colour (6). Three banners rise once 25% of the crowd is won. |
   | 8,000 | Deluxe stick | Adds crown and bunny shapes plus a rainbow glow to the light stick maker. It has no maker of its own. |

3. **Announce:** on entering the hub, after the coin count-up, the first unlock that is reached but not yet *seen* gets the "UNLOCKED!" popup. That unlock is then marked seen, so it shows only once. There's at most one popup per hub visit.
4. **Make:** "Let's make it!", or "Make it!" on the club road, opens that unlock's maker. It's marked **made** on opening. Choices save live; Done returns to the hub. Deluxe opens the light stick maker, and opening the light stick maker after 8,000 fans also marks deluxe made.
5. **Edit:** a made unlock can be reopened any time from the club road ("Edit"). Choices never lock.
6. **At concerts:**
   - The **fandom name** is used only when it's reached *and* made. Otherwise the crowd is "fans".
   - **Light stick and banners** show once reached, made or not, using the saved choices or the defaults: pink heart stick, lemon "We ♥ [group]!" banner. *(Intended, decided 2026-12-14: the payoff shows at the very next show even after "Later".)*
   - The onboarding audition shows none of these.
7. **Player can't:** spend or lose fans, skip ahead to an unlock, or turn off an unlock once reached.

### States and Transitions

Per unlock:

| State | Means | Shown as | Goes to |
|---|---|---|---|
| Locked | fans < threshold, and not the next unlock | road: lock + "4,000 fans" | Next (when the one before it is reached) |
| Next | the lowest unreached threshold | card and road: bar + "N more fans" | Reached-unseen (a show crosses the threshold) |
| Reached, unseen | reached, popup not shown yet | results chip "unlocked!"; card NEW! | Reached, seen (popup shown in hub) |
| Reached, seen, not made | popup shown, maker never opened ("Later") | card NEW!, hint "New: X! Tap to make it" | Made (maker opened) |
| Made | maker opened at least once | road "Edit" | Made (edits) |

A show can cross several thresholds at once. They all become reached-unseen together, then announce on successive hub visits.

### Interactions with Other Systems

| System | In | Out | Owner |
|---|---|---|---|
| Concert rewards (`IsSave.completeConcert`) | fans won this show → `d.fans += fans`; returns `fanClub` | — | save.js |
| Save (`IsSave.d.fandom`) | — | choices `w1, w2, color, stick, stickColor, slogan, bannerColor`; `seen[]`, `made[]` | save.js (schema), fandom.js (writes) |
| Concert / crowd | — | `concertLook()` = `{ name, stick, banner }` or nulls | fandom.js |
| Results screen | `fanClub`, show fans | club bar from before to now, "N to go", a chip per unlock crossed | concert.js |
| Hub | hub enter | `renderCard()`, `announce()` after the count-up | hub.js |
| Hints | — | `ready()[0]` → hint over the card (highest priority in the hub) | hints.js |
| Onboarding | — | makers reuse its panel, tabs, cards and dice | onboard.js |
| Creative Showcase *(planned)* | the `poster` entry in `IS_FAN_UNLOCKS` (2,500); the maker opens through phase `fanMake` | `made` includes `poster`; posters in `IsSave.d.posters` | fandom.js (entry and routing), `creative-showcase.md` (the maker) |

> `economy-designer`, `systems-designer`, `game-designer` not consulted — Lean mode. Review manually before production.

## Formulas

The **fan_club** formula is defined as:

`fan_club_after = fan_club_before + show_fans`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| fan_club_before | int | 0 – unbounded | calculated (save) | club size before the show (`IsSave.d.fans`) |
| show_fans | int | 0 – 4,500 | calculated (Concert rewards) | this show's fans = listeners × hit share × (1 + outfit fit × 0.5); owned by concert rewards, not redefined here |

**Output Range:** 0 upward. It never decreases and has no cap.
**Example:** 1,200 + 956 (Tokyo, 85% hits, half match) = 2,156.

The **unlock_reached** formula is defined as:

`reached(u) = fan_club ≥ u.fans`

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| fan_club | int | 0 – unbounded | calculated | current club size |
| u.fans | int | 500 / 1,500 / 2,500 (planned) / 4,000 / 8,000 | data file (`IS_FAN_UNLOCKS`) | the unlock's threshold; must strictly increase |

**Output Range:** true or false. Exactly at the threshold counts as reached.
**Example:** 1,500 fans gives Light stick reached.

The **unlock_progress** formula is defined as:

`progress = (fan_club − prev) / (next − prev)`, or 1 when every unlock is reached

**Variables:**
| Variable | Type | Range | Source | Description |
|----------|------|-------|--------|-------------|
| fan_club | int | 0 – unbounded | calculated | current club size |
| prev | int | 0 / 500 / 1,500 / 2,500 (planned) / 4,000 | data file | the last threshold reached (0 before the first) |
| next | int | 500 / 1,500 / 2,500 (planned) / 4,000 / 8,000 | data file | the lowest threshold not yet reached |

**Output Range:** 0 to just under 1, or exactly 1 once all are reached. This fills the hub card bar, the club road's "next" bar and the results bar. A show that crosses a threshold fills the results bar from 0. Thresholds must strictly increase, or this divides by zero.
**Example:** 2,700 fans gives (2,700 − 2,500) / (4,000 − 2,500) = 0.13 with the planned Poster unlock. Without it, as built today, it is (2,700 − 1,500) / (4,000 − 1,500) = 0.48.

**Pacing** (unlock lands after…, first passes only; replays add fans too):

| Player (per show) | Name 500 | Stick 1,500 | Poster 2,500 (planned) | Banners 4,000 | Deluxe 8,000 |
|---|---|---|---|---|---|
| Perfect, full match (1.5 × listeners) | Seoul | Tokyo | Shanghai | Shanghai | Paris |
| Expected (85% hits, half match ≈ 1.06 ×) | Seoul | Tokyo (+94 spare) | Shanghai (+362 spare) | Sydney | London |
| Weaker (80% hits, no match = 0.8 ×) | Tokyo | Shanghai | Sydney | Paris | New York |

- **1,500 is tight on purpose** (decided 2026-12-14): an average player clears it after Tokyo by about 6%, and weaker players get it one city later. Every unlock still arrives within one city of the expected path.
- **Feedback loop:** fans → coins → clothes → outfit match → more fans. It's intended and capped at 1.5×. Unlocks are cosmetic and give no bonus, so the fan club adds no loop of its own.

## Edge Cases

- **If a show crosses two or more thresholds** (a big show, or replays at a high fan count): the results show a chip for each and fill the bar from 0 toward the next unlock. The hub announces one per visit, lowest first. The others show NEW! and the hint until announced.
- **If another popup is open when the announce timer fires** (e.g. the player tapped the coin pill during the count-up), or the player leaves the hub first: no popup this visit. It shows on the next hub visit, since it's still unseen.
- **If the player taps "Later":** the unlock is seen but not made. The card keeps NEW! and the hint "New: X! Tap to make it" stays (top priority among hub hints) until the maker is opened. Stick and banners still show at concerts with defaults; the name doesn't.
- **If a save from before the fan club loads:** `fans` = the sum of each city's best show. Every threshold already passed becomes reached-unseen and announces one per hub visit. With 9,000 fans that's 4 visits of popups as built, 5 with the planned Poster unlock.
- **If a save is missing `fandom`, or some of its keys:** defaults fill in (Starlights, pink; pink heart stick; lemon slogan 0; nothing seen or made).
- **If the player opens a maker and taps Done without choosing:** it counts as made with the defaults. That's intended, since the defaults are valid choices.
- **If deluxe is reached and the light stick maker is opened** (Make or Edit): both stick and deluxe are marked made. Crown, bunny and rainbow stay available for good, because they depend on fans, not on made.
- **If the player tapped "Later" on the stick, then makes Deluxe:** opening the light stick maker by any route marks **stick** made too. **Known bug:** as built, `openMaker('deluxe')` marks only `deluxe`, so a stale NEW! and "New: Light stick!" hint remain until the stick is opened from the road.
- **If fans equal a threshold exactly:** it's reached (≥).
- **If a show wins 0 fans:** the club doesn't change, the bar doesn't move and there's no chip.
- **If fewer than 25% of the crowd is won at a show:** banners don't rise that show, even if unlocked.
- **If all are reached (four as built, five with the planned Poster unlock):** the card says "Every unlock reached!" with a full bar. Fans keep adding up with nothing further to unlock (see Open Questions).
- **Degenerate strategy, replaying Seoul:** at most 900 fans per replay, so about 9 replays reach 8,000. It's harmless (cosmetic only, and fans are never spent), so no guard.

> `systems-designer` not consulted — Lean mode. Review manually before production.

## Dependencies

No other system has a GDD yet: every link below is **provisional** (designed only in code and the README).

**Upstream (this system needs):**

| System | Hard/soft | Interface |
|---|---|---|
| Concert rewards | **Hard**: the only source of fans | `IsSave.completeConcert(city, stars, fans)` adds `fans` and returns `fanClub` |
| Save | **Hard** | `IsSave.d.fans`, `IsSave.d.fandom`, `IsSave.setFandom(patch)`; defaults merged on load |
| Onboarding (debut) | **Hard** for the makers | reuses its panel, tabs, cards and dice; `isGroupName()`, `isMeName()` for slogans and the club title |
| Outfit match | Soft, indirect | raises fans per show by up to 1.5× (via concert rewards) |

**Downstream (needs this system):**

| System | Hard/soft | Interface |
|---|---|---|
| Concert crowd and lines | Soft: works with nulls | `IsFandom.concertLook()` → `{ name, stick, banner }` |
| Results screen | Soft | `IS_FAN_UNLOCKS`, `IsFandom.next()`, `progress()`, `icon()` |
| Hub | Soft | `renderCard()`, `announce()`, `openClub()` |
| "What next" hints | Soft | `IsFandom.ready()` |
| Creative Showcase (poster booth) *(planned)* | **Hard** for the booth | needs the 2,500 `IS_FAN_UNLOCKS` entry and the `fanMake` routing; GDD: `creative-showcase.md` |

**Not a dependency, but kept consistent:** the coin wallet. Coins come from the same fans but are a separate track, and its explainer promises "Fans are never spent". This system must never spend fans.

## Visual/Audio Requirements

[To be designed]

## Game Feel

[To be designed]

## UI Requirements

[To be designed]

## Cross-References

| Document | Element referenced | Nature |
|---|---|---|
| `design/gdd/creative-showcase.md` | the planned 2,500 Poster booth unlock, its maker, the asset rewards | planned change; that GDD owns the booth, this one owns the thresholds and formulas |

No other system has a design doc yet. Link concert rewards, save, onboarding and concert crowd here once they get one.

## Acceptance Criteria

**[A]** means a criterion can be checked automatically in a headless browser through `IsSave` and `IsFandom`; **[S]** means it needs a screenshot or a manual check. Setting a fan count needs the proposed `?fans=N` switch (see Open Questions); until then use `?autoplay` shows or edit the save.

**Core rules**
1. **[A]** **GIVEN** a club of 1,200 fans, **WHEN** a show wins 956 fans, **THEN** `IsSave.d.fans` = 2,156 and the results say "Fan club 2,156".
2. **[A]** **GIVEN** 1,000 fans and 200 coins, **WHEN** the player buys a 150-coin piece in the wardrobe, **THEN** fans stay 1,000.
3. **[A]** **GIVEN** 499 fans, **WHEN** a show wins 1 fan, **THEN** Fandom name is reached (`has('fandom')` true) and the results show a "Fandom name unlocked!" chip. At 499 it was false.
4. **[S]** **GIVEN** a just-reached, unseen unlock, **WHEN** the player returns to the hub, **THEN** the "UNLOCKED!" popup appears only after the coin count-up, with "Later" and "Let's make it!", and confetti.
5. **[A]** **GIVEN** that popup was shown once, **WHEN** the player leaves and re-enters the hub, **THEN** it does not appear again (`seen` includes the id).
6. **[A]** **GIVEN** Light stick reached and not made, **WHEN** the player opens its maker and picks star and mint, **THEN** `made` includes `stick` before Done is tapped, and `fandom.stick` = star, `stickColor` = mint.
7. **[A]** **GIVEN** a made Fandom name, **WHEN** the player opens the club road, **THEN** that node shows "Edit", and changing the words in the maker updates the hub card's name.
8. **[S]** **GIVEN** 1,500 fans, stick not made, **WHEN** a concert is played, **THEN** every won fan waves a pink heart stick and the lines say "fans", not a fandom name.
9. **[S]** **GIVEN** the Fandom name made as Honeylights, **WHEN** a concert starts, **THEN** its lines use "Honeylights" (e.g. "The Honeylights are waiting…").
10. **[S]** **GIVEN** 4,000 or more fans, **WHEN** a concert passes 25% of the crowd won, **THEN** three banners rise with the saved slogan and colour. Below 25%, none show.
11. **[S]** **GIVEN** 8,000 or more fans, **WHEN** the light stick maker opens, **THEN** crown, bunny and rainbow are selectable. Below 8,000, the two shapes show locked with "8,000".
12. **[A]** **GIVEN** any club size, **WHEN** the onboarding audition is played, **THEN** `concertLook` is all nulls (no sticks, banners or name).

**Formulas**

13. **[A]** **GIVEN** 0 / 2,700 / 8,000 / 20,000 fans, **WHEN** `progress()` is read, **THEN** it returns 0 / 0.48 / 1 / 1 as built (0 / 0.13 / 1 / 1 with the planned Poster unlock), and the hub card says "Every unlock reached!" at 8,000 and above.
14. **[A]** **GIVEN** 1,400 fans, **WHEN** a show wins 3,000, **THEN** the results show chips for Light stick and Fan banners (and Poster booth, once planned), and the bar fills from 0 to (4,400 − 4,000) / 4,000 = 10%.

**Edge cases**

15. **[A]** **GIVEN** a show that crossed two thresholds, **WHEN** the player enters the hub twice, **THEN** the first visit announces the lower unlock and the second visit the higher one.
16. **[S]** **GIVEN** an unlock where the player tapped "Later", **WHEN** the hub shows, **THEN** the card shows NEW! and the hint "New: [name]! Tap to make it ✨" stays until its maker is opened.
17. **[A]** **GIVEN** stick "Later", then 8,000 reached, **WHEN** the player taps "Let's make it!" on Deluxe, **THEN** `made` includes both `deluxe` and `stick`, and NEW! clears. *(This fails as built; it's the known bug.)*
18. **[A]** **GIVEN** an old save without `fans` and with city bests of 600 / 900 / 1,200, **WHEN** it loads, **THEN** fans = 2,700, Fandom name and Light stick are reached and unseen (and Poster booth, once planned), and nothing is made.

Feel ("is the popup exciting?") is left to playtest, not a criterion.

## Open Questions

| # | Question | Owner | Resolve by |
|---|---|---|---|
| 1 | **Deluxe bug fix:** make opening the light stick maker by any route mark `stick` made (Edge Cases, criterion 17). Small code change in `IsFandom.openMaker`. | Goda | next release build |
| 2 | **`?fans=N` test switch:** add it (plus a debug-panel "+1,000 fans") so testers can set up the criteria without playing shows. | Goda | next release build |
| 3 | **Nothing after 8,000:** an expected player passes 8,000 after London and keeps winning fans with nothing more to unlock. Add later unlocks (e.g. 15,000), or is "Every unlock reached!" the intended end? | Goda | before the next content milestone |
| 4 | **1,500 is tight:** after a playtest, check whether players below average feel the stick arriving "late" (Formulas pacing table). | Goda | first playtest |
| 5 | **Old saves get a popup per hub visit:** is announcing up to 4 unlocks over 4 visits OK for returning players, or should they be grouped into one popup? | Goda | next release build |
