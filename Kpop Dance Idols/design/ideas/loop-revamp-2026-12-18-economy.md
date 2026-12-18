# Loop revamp: Idol Stage, the coin economy (meta)

> Date: 2026-12-18 · Build: branch `design-market-loop` at 5459c4a (plus uncommitted changes) · Skill: `/loop-revamp` (focus: meta, the economy; other layers checked)
> Evidence: `design/reviews/market-fit-whole-game-2026-12-15.md` · `design/audience.md` · README "Progression and balance" · the code (`save.js`, `consts.js`, `ranks.js`, `closet.js`; the live closet probed in headless Chrome) · the new rig in Drive (folder `19mf37BxrknnVI6JcM5NMCmi1qxVMS8eH`: `kpop_char.skel.bytes`, Spine 4.3.26, its atlas and `makeup_exports`), read, not yet in the game
> Business answers (the team, 2026-12-18): coins are **earned only** (any paid content is a separate pack behind the parent gate) · an engaged player owns the whole closet in **about 4–6 weeks** · items are bought **once for the band** · the new rig goes into the game after this brainstorm

## Today's economy

```
 show ──► fans ──► coins (5 per 100 fans) + XP ──► buy clothes ──► outfit match ──► more fans
   ▲                                                                                 │
   └────────────────────────── replay the biggest open city ◄────────────────────────┘
 Training runs ──► rank points ──► titles (big one-off coins)      (a run itself: 0 coins)
```

| Source | Rule (code) | Per star? Per role? |
|---|---|---|
| Concert | 5 coins per full 100 fans (`IS_REWARD.coinsPerHundredFans`, `save.js completeConcert`); fans = listeners × share hit × (1 + outfit fit × 0.5); paid in full on every replay | Neither: stars give XP (25 per new star, once); the role played gives that role's outfit rewards, not coins |
| Training room run | 0 | — |
| Rank titles | 100 / 200 / 300 / 500 at each role's Lv 4/7/10/13; 150 every 10th level after (`IS_LEVEL_COINS`) | Per role: 3,300 if all three reach Lv 13 |
| New song / move stars | 15 a song star, 5 a move star, once (285 at most) | — |
| Start | 100 (`IS_START_COINS`) | — |

**The only sink:** the closet, 48 items worth 1,445 coins (hair 8, 3 free · makeup 5 · tops 8 · bottoms 12 · shoes 9 · accessories 6; 20–90 coins each).

**The scale ahead, from the new rig:** brows 40 · eyeshadow 20 · lip colours 22 (one colour over 4 mouth shapes) · blush and face stickers 13 · iris 8 · lashes 5 (about 108 makeup items) · hair styles numbered up to at least 34 (template slots) · themed dressup (leopard, zebra, mermaid, neon, fairy, tiger, butterfly) and the three girls' sets, over jacket, sleeves, top, bottoms, shoes and 6 accessory spots. A realistic catalogue: **about 250–300 items in about 12 categories.** (The rig also brings 24 reaction clips and 7 idle moods, useful to `character-response.md`.)

| Layer | Does | Gets | Changes next time | Weak link (source) |
|---|---|---|---|---|
| Core | Hits notes | Fans | — | Coins don't follow the role or the stars (`save.js completeConcert`) |
| Session | A show (~3.5 min) or a run (~40 s) | 45–225 coins a show; 0 a run | The city | Replaying the biggest city is the best earning; Training runs are unpaid |
| Meta | Buys clothes | Outfit match, more fans | — | Today: the closet is used up mid-tour (~1,000–1,500 earned on a first pass vs 1,445). At the new scale: ~9,500 coins of items vs 45 a show early on |
| Live | — | — | — | No content unit for the shop |
| Between drops | Replays | Coins | Nothing | The shop has no shape: no sets, no themes tied to cities |

## Seeds
1. Pay per play: a flat show fee each concert, plus a bonus per new star, per role.
2. Training runs pay a little every run.
3. Price tiers by how visible an item is: makeup cheap, statement jackets and hair dear.
4. Comeback collections: each city or comeback has its set in the shop, opened by playing there.
5. A set bonus: completing a collection unlocks a stage effect or a pose (no coins).
6. Skill items: a few signature pieces need a role title as well as coins.
7. A free weekly gift (Toca, market-fit): never a streak; a missed one stays claimable.
8. Recolours: buy a style once, its colours cheap after.
9. Spend fans instead of coins (rejected: fans are never spent, README).
10. A second currency (rejected: more than two steps beyond expectation, reads as mobile pressure design).

## Direction A: Fair pay for every play
**Pitch:** Every show and every practice pays, and a better show pays more.

| Layer | The new loop | Kept / changed / cut / new vs today |
|---|---|---|
| Core | As today | Kept |
| Session | Concert: a **show fee** of 20 + 2 per 100 fans (Seoul 27–38, New York 80–110) and **+20 per new star, per role, per city** (7 cities × 4 parts × 3 stars × 20 = 1,680). Training run: **1 coin per 2 rank points** (~10–15 a run) | Changed: the fans formula; new: star bonus per role, run pay |
| Meta | **Price tiers:** makeup 10–25 · shoes and small accessories 20–35 · tops and bottoms 35–60 · hair 50–80 · jackets and statement pieces 80–120; a ~270-item catalogue ≈ 9,500 coins | Changed: prices |
| Live | A drop adds items at tier prices | — |

**Trend hook:** none of its own. **Market gap:** fixed, visible prices against gacha rivals (market-fit "Clear: coins are earned only, and prices are fixed").
**Marketing:** nothing to show. **Updates:** data only.
**Between drops:** play: any mode pays; master: new stars per role; create and care: unchanged.
**Lines check:** clear on all.
**Risks:** a flat shop of 270 items with nothing to aim at. **Riskiest assumption:** ~19 coins a minute in every mode feels steady, not stingy.

## Direction B: Comeback collections
**Pitch:** Every city has its look: play there to open its collection, complete it for a stage effect.

| Layer | The new loop | Kept / changed / cut / new vs today |
|---|---|---|
| Session | Playing a city in any role opens its collection in the wardrobe | New |
| Meta | The catalogue in collections of ~15–25: one per comeback, "basics", makeup palettes. Coins only, every item visible, fixed prices. Completing a collection: its finale effect or a My Show pose (no coins) | New |
| Live | A drop = a comeback and its collection | New content unit |

**Trend hook:** "concept eras": each K-pop comeback has its look (the pattern, no IP). **Market gap:** Dress to Impress themes, but with a rhythm game that earns them.
**Marketing:** store screenshot: the three girls in a city's collection on its stage · search: "kpop dress up game for kids".
**Updates:** a collection is data plus the rig's art · monthly with a comeback · month 3: a "Beach Party" comeback and its 20-piece set.
**Between drops:** play: older cities' collections; create: My Show looks; master: finishing sets; care: the girls wear their favourites in the hub.
**Lines check:** completion pressure is not gacha (fixed prices, all visible); presented gently, no countdown.
**Risks:** a completion urge. **Riskiest assumption:** kids read collections as goals, not as chores.

## Direction C: Skill-locked style
**Pitch:** The coolest outfits are earned on stage.

| Layer | The new loop | Kept / changed / cut / new vs today |
|---|---|---|
| Meta | ~15% of items are signature pieces needing a role title (e.g. Star Singer) as well as coins; PERFECT medals open gold sets; other prices lower | New |

**Market gap:** depth for 10–12 (market-fit need 8). **Lines check:** a locked dress a 6-year-old can't reach: reshaped (locks only on signature pieces; every category keeps plenty of coin-only items).
**Risks:** frustration at 6. **Riskiest assumption:** locks motivate rather than shut out.

## Scores
| Criterion (weight) | A | B | C |
|---|---|---|---|
| Audience fit (×2) | 5 | 4 | 3 |
| The team's goals (×2) | 4 | 4 | 4 |
| Trend | 3 | 4 | 3 |
| Market gap | 3 | 4 | 4 |
| Marketability | 2 | 4 | 3 |
| Updatability | 4 | 5 | 3 |
| Between drops (×2) | 3 | 4 | 4 |
| Build cost from today | 5 | 3 | 3 |
| Risk | 5 | 4 | 3 |
| **Weighted** | **43** | **44** | **38** |

- Audience fit: A simplest; B adds browsing; C's locks can frustrate a 6-year-old.
- The team's goals: all three reward performing.
- Trend: B's concept eras are K-pop's own pattern.
- Market gap: B and C keep fixed visible prices against gacha rivals.
- Marketability: B's "a new look every city" is a screenshot; A has nothing to show.
- Updatability: B's content unit is the live cadence.
- Between drops: B sets to finish, C a ladder; A only steadier pay.
- Build cost: A data only; B and C need wardrobe UI.
- Risk: A almost none; B's completion urge; C's locks.

## Recommendation
**A's numbers inside B's structure, plus a pinch of C.** A first (data only): the show fee, the new-star bonus per role, Training run pay, price tiers. Then B: collections per comeback plus basics and makeup palettes, each with a no-coin completion reward. From C, only 1–2 signature pieces per role at title levels (ties with the signature sets in `character-response.md`).
**Cut:** a second currency, spending fans, per-girl ownership, anything on a timer.

**The target, checked against 4–6 weeks:** ~25 min a day, 4 days a week, 5 weeks ≈ 500 minutes; ~9,500 coins ÷ 500 ≈ **19 coins a minute** on average. Concert 10–30 a minute (higher early with new-star bonuses), Training ~15–20 a minute, titles and endless levels as lumps on top. The first session buys 2–3 items (100 + ~60 against makeup at 10–25); after the first tour pass (~2 hours) ~1,300 coins, ~13% of the closet.

### The systems

**Essential: coin flow**

| # | Question | Answer |
|---|---|---|
| 1 | Name | **Coin flow**: coins in from shows, practice and titles; out to the wardrobe |
| 2 | Scaling problem | The catalogue grows each drop: tiered prices keep income flat per minute while it scales |
| 3 | Reset point | Each show and run (the fee); each new star (the bonus) |
| 4 | Variety at each reset | City, role, stars change the pay: data |
| 5 | Core and secondary | Core: fee, new-star bonus, run pay, tiers. Secondary: collections, the weekly gift |
| 6 | Modules | `consts.js` (`IS_REWARD`, a new `IS_ECON`), `save.js` (`completeConcert`, `setPosStars`), `ranks.js` (run pay), `closet.js` (tiers) |
| 7 | Maintenance | **Frustrated:** poor early → cheap makeup the first sink. **Bored:** farming one city → a flattened fee. **Confused:** where coins come from → the wallet's hint (exists) |
| 8 | Player experience | "Every show and practice moves me toward the next look" |
| 9 | Fresh again | New cities and comebacks open new collections |
| 10 | The problem it solves | Unpaid grinding; a closet too small today and too stingy at the new scale |
| 11 | Who it entertains | 6–8 (frequent small buys), 10–12 (sets, signature pieces) |
| 12 | Games in the conversation | Toca Boca World (fixed prices, weekly gift), Dress to Impress (themes), Colorful Stage (gacha: avoided) |
| 13 | What solves it | Flat pay per minute in every mode; tiered prices |
| 14 | What doesn't | Wanting specific items (collections); content volume (the rig) |
| 15 | Steps beyond expectation | 0 |
| 16 | Who has done it | Toca Boca World: fixed-price packs, a free weekly gift (market-fit) |

**Essential: price tiers**

| # | Question | Answer |
|---|---|---|
| 1 | Name | **Price tiers**: an item's price from how much of her it changes |
| 2 | Scaling problem | Hundreds of items: a tier rule, not hand prices |
| 3 | Reset point | Each new item (priced by its tier) |
| 4 | Variety | Five tiers: data |
| 5 | Core and secondary | Core: the tiers. Secondary: recolour discounts |
| 6 | Modules | `closet.js` (`IS_CLOSET_TIERS`, each item's `tier`) |
| 7 | Maintenance | **Frustrated:** a wanted jacket far off → cheap makeup meanwhile. **Confused:** why it costs more → bigger items cost more, seen at a glance |
| 8 | Player experience | Small buys often, a big buy now and then |
| 9 | Fresh again | Each drop adds every tier |
| 10 | Problem | A 9,500-coin catalogue that still lets a first session buy something |
| 11 | Who | All |
| 12 | Games | Toca (fixed prices) |
| 13 | What solves it | Cheap makeup early, dear statement pieces late |
| 14 | What doesn't | What to aim at (collections) |
| 15 | Steps beyond | 0 |
| 16 | Who has done it | Most dress-up games (*memory*) |

**Secondary: comeback collections**

| # | Question | Answer |
|---|---|---|
| 1 | Name | **Collections**: the wardrobe sorted into sets per comeback, basics and makeup palettes; complete one for a stage effect or a pose |
| 2 | Scaling problem | One set per comeback: grows with drops |
| 3 | Reset point | Each comeback |
| 4 | Variety | A new set: data plus the rig's art |
| 5 | Core and secondary | Core: sets, opening by playing. Secondary: the completion reward |
| 6 | Modules | `comebacks.js` (each comeback's `collection`), `wardrobe.js` (set tabs, progress), `save.js` |
| 7 | Maintenance | **Frustrated:** one piece left and poor → no timer, it waits. **Confused:** where a set comes from → its city's banner on the tab |
| 8 | Player experience | "I'm building the Seoul look" |
| 9 | Fresh again | A new comeback, a new set |
| 10 | Problem | A shop with no shape at 270 items |
| 11 | Who | 8–12 |
| 12 | Games | Dress to Impress themes, Toca packs |
| 13 | What solves it | Goals inside the shop, tied to playing |
| 14 | What doesn't | Income (coin flow) |
| 15 | Steps beyond | 1 |
| 16 | Who has done it | Toca's themed packs (market-fit) |

**Secondary: signature pieces**

| # | Question | Answer |
|---|---|---|
| 1 | Name | **Signature pieces**: 1–2 items per role that need a title as well as coins |
| 2 | Scaling problem | Few by design |
| 3 | Reset point | Each title |
| 4 | Variety | Data |
| 5 | Core and secondary | Secondary as a whole |
| 6 | Modules | `ranks.js` (the title), `closet.js` (`needs`) |
| 7 | Maintenance | **Frustrated:** locked at 6 → only a handful, shown with the title they need |
| 8 | Player experience | "I earned this on stage" |
| 9 | Fresh again | Each title |
| 10 | Problem | Depth for 10–12 (market-fit need 8) |
| 11 | Who | 10–12 |
| 12 | Games | Rhythm Heaven medals (market-fit) |
| 13 | What solves it | A skill gate on a few cosmetic items |
| 14 | What doesn't | The economy at large |
| 15 | Steps beyond | 1 |
| 16 | Who has done it | Medal unlocks in Rhythm Heaven (*memory*) |

## Test first
1. **An economy simulator (~half a day):** three profiles (a casual 6-year-old, an average player, a 12-year-old grinder) over 6 weeks with the new numbers and the real catalogue counts; out: closet % over time, coins per minute by mode, days to the first jacket. If the casual player owns under 25% by week 4, prices come down.
2. **The new rig in the game** (chosen next): the real catalogue in the wardrobe, real counts for the simulator.
3. **Stage 1 (data only):** show fee, new-star bonus per role, run pay, price tiers. Proves every mode feels worth playing.
4. **Stage 2:** collections in the wardrobe, completion rewards, signature pieces. Proves the shop has goals.

## Questions for playtests and parents
1. After 3 sessions, can kids say where coins come from? Do they choose Training to earn?
2. Does a 6-year-old buy something in the first session and wear it on stage?
3. Does completing a collection feel fun or like pressure?
4. Do parents read fixed, visible prices and no gacha as fair, and would they pay once for a drop?
