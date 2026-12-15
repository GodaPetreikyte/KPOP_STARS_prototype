# Encore: a harder show for older kids (concert)

> From `/market-fit full`, 2026-12-15 (`design/reviews/market-fit-whole-game-2026-12-15.md`, top move 2).
> Audience: the 10–12 end of 6–12 (`design/audience.md`). Pillar: **A real music and rhythm game.** Every rhythm competitor has difficulty levels or medals (Colorful Stage 6 levels, Rhythm Hive 3, Rhythm Heaven medals); Idol Stage has stars only. Beat-keeping matures mainly between 6 and 9, so tighter timing must be something to earn, never a gate.

## The player's moment
An 11-year-old 3-stars Tokyo. On the map, the Tokyo card now shows a glowing ENCORE ticket. She plays it: the same song, but the moves come twice as often, with some on the off-beats, and every PERFECT rings gold. At the end, a medal drops: bronze, silver or gold for how many swipes were PERFECT. Gold earns the idols a special encore pose.

## How it reads without words
- **The ticket and the medal are pictures.** The ticket is gold with stars; the medal's metal shows the tier.
- **The PERFECT ring and chime** already exist. In an encore they are the score, so make them stronger.
- **The ENCORE ticket only appears after 3 stars**, so a 6-year-old never meets it by accident.

## Rules
1. **Unlock.** A city's encore opens with 3 stars on its concert. It is optional and never needed to progress.
2. **Denser chart.** Prompts come every 2 beats instead of `IS_CHART.step` 4, with some on the off-beats. Swirls and diagonals are allowed from the first phrase. Only moves already learned are used, as now.
3. **The medal.** It comes from the share of swipes that were PERFECT (`IS_SWIPE.beatPerfect`, 0.25 beat). For example: bronze 40%, silver 65%, gold 85% (to be tuned). Stars and fans work as in a normal show.
4. **The hit window stays wide.** Timing changes the medal, never whether a move counts. Misses still never end the show.
5. **Rewards.** XP for a new medal, and the medal on the map card. Possible later: a gold medal unlocks an encore pose for the ending fairy. Never coins that would make it a grind.

## Needs from existing systems
| Area | Change | Files |
|---|---|---|
| Chart | An `encore` option: a smaller step, off-beat prompts, swirls earlier; the same seed | `chart.js`, `consts.js` (`IS_ENCORE`) |
| Concert | Count PERFECTs, the medal at the results, a stronger PERFECT effect | `concert.js` |
| Save | `encoreMedal[city]` (the best kept) | `save.js` |
| Map / prep | The ENCORE ticket on a 3-star city; the medal on the card | `map.js`, `prep.js` |
| Tests | `?encore` switch and `__game` state for the medal | `main.js` |

## Risks for this audience
- **Too hard, too fast:** doubling the prompts may overwhelm. Tune with playtests, and consider a 3-beat step first.
- **Younger siblings feeling left out:** the ticket only appears at 3 stars, and normal shows stay the main path.
- **Medal pressure:** keep the medal a replay goal. It never takes away stars, fans or anything earned.

## Playtest questions
1. Do 10–12-year-olds replay a city to improve a medal?
2. Can they tell what makes a PERFECT without being told?
3. Does a 6–8-year-old who unlocks an encore enjoy it, or quit it?
