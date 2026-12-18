# Fair pay and comeback collections (the coin economy)

> From `/loop-revamp` 2026-12-18 (`loop-revamp-2026-12-18-economy.md`): A's numbers inside B's structure, plus a pinch of C, picked by the team 2026-12-18.
> Business answers: coins earned only · the whole closet in about 4–6 weeks for an engaged player · items bought once for the band. Ready for `/design-system`.

## The player's moment
A 7-year-old finishes her first Seoul show as the Vocalist: "+38 coins" and "+60 for 3 new stars". In the wardrobe the Seoul collection is open: she buys glitter lips for 15 and star blush for 10, and still has coins left. A week later she trains the Rap room between shows, 12 coins a run, saving for the Seoul jacket (100). The day she buys the last Seoul piece, the finale gets its cherry-blossom confetti.

## Rules
1. **Concert pay:** a show fee of 12 + 1 per 100 fans, every show; plus 12 per new star, per role, per city (paid once per star).
2. **Training pay:** 14 coins times the run's share of hits, every run (not by rank points: Dance runs win a third of Vocal's and Rap's points); title coins 30/60/90/150, 50 every 10th endless level.

   *Tuned 2026-12-18 with `tools/coin_sim.py` against the new rig's 10,445-coin closet (the first draft, 20 + 2 per 100, 20 a star, 1 per 2 points and today's titles, bought it in about 5 hours). Built: `IS_ECON` in `consts.js`.*
3. **Song and move stars:** as today (15 and 5, once).
4. **Price tiers:** makeup 10–25 · shoes and small accessories 20–35 · tops and bottoms 35–60 · hair 50–80 · jackets and statement pieces 80–120. Bought once for the band.
5. **Collections:** each comeback has a collection of ~15–25 items, open once its city is played in any role; plus "basics" and makeup palettes, open from the start. Every item visible with its fixed price. Completing a collection gives a no-coin reward (its finale effect or a My Show pose).

   *Built 2026-12-18 (`IS_COLLECTIONS`, `closet.js`): 7 comeback sets of 19–24 pieces; the basics are three open sets (Street, Party, Dreamy) and the make-up three palettes (Sweet, Glam, Bold). A comeback's set gives its city's finale effect and ending pose (whichever not yet won); the open sets and palettes give only a crown so far.*
6. **Signature pieces:** 1–2 per role need a title (e.g. Star Singer) as well as coins.
7. **Never:** a second currency, spending fans, per-girl ownership, timers, random rewards.

## Targets
~19 coins a minute on average in every mode; a ~270-item catalogue ≈ 9,500 coins; the first session buys 2–3 items; ~13% of the closet after the first tour pass (~2 hours); the whole closet in ~500 minutes of play (4–6 weeks).

## Needs from existing systems
| Area | Change | Files |
|---|---|---|
| Concert pay | The fee and the per-role star bonus replace 5 per 100 fans | `consts.js` (`IS_ECON`), `save.js completeConcert`, `setPosStars` |
| Training pay | Coins per run from rank points | `ranks.js add`, `training.js`, `keys.js` |
| Prices | A tier per item, the price from the tier | `closet.js` |
| Collections | Sets per comeback, open by playing, progress and reward | `comebacks.js`, `wardrobe.js`, `save.js` |
| Catalogue | The new rig's makeup, hair and dressup | the rig (`kpop_char`), `closet.js` |

## Test first
An economy simulator (three profiles over six weeks) once the new rig's catalogue is in the game.
