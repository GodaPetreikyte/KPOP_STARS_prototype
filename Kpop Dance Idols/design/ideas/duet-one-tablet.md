# Duet: two players, one tablet (concert)

> From `/market-fit full`, 2026-12-15 (`design/reviews/market-fit-whole-game-2026-12-15.md`, top move 1).
> Audience: 6–12 (`design/audience.md`). Pillar: **Be the idol**, now as a pair. It meets an open gap: families share KPop Demon Hunters, but no kid-safe idol game lets two people perform together on one device. Just Dance has co-play, but it dropped its kids mode, and it needs a console.

## The players' moment
Mum and her 7-year-old sit with the tablet between them. Before the show, they tap the two-hands picture: two hearts light up, one on each half of the screen. ←→ comes up, and each swipes their own arrow at the same moment. A gold DUET! pops up, and their two idols turn to each other on stage. At the end, the ending fairy shows both idols side by side.

## How it reads without words
- The duet switch is a picture: two hands, or two little idols. Tapping it splits the screen with a soft line and a colour per half.
- Each half keeps its colour for the whole show. The arrow on your side is yours.
- No new gestures: the same swipes as solo.

## Rules
1. **Sides.** Player 1 owns the left half and player 2 the right, as `IsSwipe.judge` already splits them.
2. **Two-arrow moves (←→, ↑↑, ↓↓).** Each player swipes their own arrow. Both in time makes a **DUET** (today's DOUBLE, renamed and louder in duet mode). One alone is still a full hit, as today ("one hand is always enough"), so a 6-year-old never fails their partner.
3. **One-arrow moves (diagonals, swirls).** Either player may take it. Alternative to try in playtests: they alternate sides, marked by the colour of the arrow.
4. **Shared show.** One fan count, one combo and one set of stars, all as solo. There is no score per player: a duet is never a contest.
5. **Off by default.** Turning it on is a choice before the show. The one-hand debug mode and its tests must keep working.

## Needs from existing systems
| Area | Change | Files |
|---|---|---|
| Input | A duet flag: a pair's other side stays open for the second player (as `IsMain.oneHand` is today, inverted); ↑↑/↓↓ stop clearing both arrows with one swipe in duet mode | `swipe.js`, `main.js` |
| Reward | DOUBLE becomes DUET in duet mode (`IS_DOUBLE.fans`, maybe a bigger share); the idols' paired pose | `concert.js`, `consts.js` |
| Screen | The duet switch on the prep board or the ready screen; side colours; a soft centre line | `prep.js`, `concert.js`, `idol-stage.html` |
| Ending | The ending fairy frames two idols (the player's and the one beside her) | `concert.js`, `stagecam.js` |
| Save | Remember the last choice (`IsSave.d.duet`) | `save.js` |

## Risks for this audience
- **Hands crossing:** two children reaching across. The sides follow where a swipe starts, so that already works. Watch for it in playtests.
- **Small screens:** a phone is tight for two. Offer duet on tablets first, or let a phone duet work with thumbs only.
- **An older sibling dominating:** they may grab both sides. A DUET only counts when each side is swiped, which rewards sharing.

## Playtest questions
1. Given one tablet and no instructions, do two kids split the halves on their own?
2. Does a parent and child pair stay for a second song?
3. Do one-arrow moves cause fights? Which works better: either player, or alternating?
