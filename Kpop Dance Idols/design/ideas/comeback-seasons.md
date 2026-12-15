# Comeback Seasons on a stage your fans build (the whole loop)

> From `/loop-revamp`, 2026-12-15 (`design/ideas/loop-revamp-2026-12-15.md`, the recommended merge of directions A, B and C). Evidence: `design/reviews/market-fit-whole-game-2026-12-15.md`.
> Audience: 6–12 (`design/audience.md`). Pillars: all three. Business frame (team, 2026-12-15): free with fixed-price packs behind a parent gate, a monthly drop, original songs only, the App Store and Google Play.

## The player's moment
A new poster glows on the hub's wall: the group in silver jackets under stars. She taps it. The prep board opens on a song she has never heard, so she learns its chorus on the keys, the new move in the studio, and dresses the three in the space look. On stage, every hit sends colour washing over a sleepy, grey crowd until the whole arena is glowing with her fans' light sticks. At the results, a gold trophy drops: FIRST WIN! Back home, the comeback's album slides onto her shelf next to the others. The new lights she picked for her stage last week were up there tonight.

## How it reads without words
- **A comeback is a poster:** the group in the look, a stage behind them. A new one glows. A locked one has a small lock and no price.
- **The shelf is albums with covers.** Tapping one replays that comeback, and an earned Encore ticket shows on its cover.
- **Stage upgrades are three pictures per slot** (lights, LED screen, banners). Pick one; you can swap any time.
- **Colour coming back needs no explanation:** you hit, and colour spreads.

## Rules
1. **The comeback is the unit.** It has:
   - a song (cut into parts) and a concept;
   - an outfit set (3 looks);
   - a stage style and a city;
   - a move, if the rig has a new clip.

   It plays through today's prep → concert.
2. **The first win.** The first 3-star show of a comeback gives its trophy, shown on its album. Replays never lose it.
3. **The discography shelf** in the hub holds every comeback played. Any comeback can be replayed at any time, including Encore (`encore-for-older-kids.md`).
4. **The stage grows with the fans.** The fan-club sizes (`IS_FAN_UNLOCKS`) also open stage-upgrade slots: lights, LED screen, banners, light sticks. Each slot is a pick of 3, changeable at any time. These are cosmetic only: never fans, timing or stars.
5. **Colour comes back.** The concert starts dimmer and greyer, and each hit restores colour to the crowd and stage. At a full show, the arena is in full colour. Purely visual.
6. **Money, without pushing:**
   - The first 3 comebacks are free; each later one is a fixed-price pack. The prices live only in a parent corner behind the parental gate.
   - Kids see locked posters with no price; tapping one opens only the parent gate.
   - A free monthly gift (a clothing piece or a stage prop) waits in the hub and never expires.
   - No ads, no gacha, no currency for sale, no countdowns.
7. **A monthly drop.** One comeback a month, or a prop-and-outfit drop in a month without a new song. A comeback, once released, never leaves.
8. **Duet** (`duet-one-tablet.md`) works in every comeback.

## Between drops: what a player does on the other 28 days
A drop is played out in a day or two. Everything below runs on what the player already owns, so every
comeback they own multiplies it. **Developed further in `creative-showcase.md`** (team direction, 2026-12-15):
- the tour gives assets;
- **My Show** is the creative set-list mode (rules 10–11 below);
- the poster booth is a fan unlock (rule 12);
- the hub becomes a showcase decorated by slots. **Nothing refreshes on a clock, and nothing is lost by staying away.**

9. **Fan requests board (play).**
   - Three requests in pictures, each a song + a stage + a look + a move, generated from what the player owns.
   - Finishing one brings the next; there is no timer.
   - Rewards: a stage prop, a fan letter (a drawing), or a photocard. Each photocard is earned by one specific request, never at random.
10. **Set-list show (play).** Two or three owned songs in one longer concert, in the player's own order and looks, alone or as a duet.
11. **My routine (create).** Pick the move for each 8-beat phrase of a song, by picture, from the moves learned. Then perform it, and keep it on the shelf.
12. **Poster booth (create).** Pose the three in any owned look on any owned stage, add stickers, and keep the poster on the shelf. Saving to the device only behind the parent gate.
13. **The mastery ladder (master).** Song-part stars → move stars → Encore medals per comeback. A photocard album where every card shows, in pictures, how it is earned.
14. **The idols' wishes (care).**
    - Now and then, a girl in the hub shows a thought bubble in pictures: a song, a look or a move she wants.
    - Doing it makes her glow and thank you, and the wish joins the requests board.
    - Ignoring it costs nothing, and nothing decays while the player is away.

**A week in month 2 with no new drop:**
- **Monday:** a wish in the hub leads to a request and a new LED panel.
- **Wednesday:** a routine of her own, and a poster of it.
- **Saturday:** a duet set-list show with a parent.

## Needs from existing systems
| Area | Change | Files |
|---|---|---|
| Data | `IS_CITIES` becomes a list of comebacks (song, concept, outfit set, stage style, city, poster) | `consts.js`, `map.js`, `prep.js` |
| Hub | The poster wall (new, locked, played) and the discography shelf | `hub.js`, `idol-stage.html` |
| Results | The first-win trophy; it's saved | `concert.js`, `save.js` |
| Stage | Upgrade slots read in the concert (lights, LED, banners, sticks); colour coming back as a filter that lifts with hits | `fandom.js`, `concert.js`, `crowd.js`, `stagecam.js` |
| Between drops | The requests generator and board; the set list; my routine (a phrase-by-phrase picker feeding `chart.js`); the poster booth; the photocard album; wishes in the hub | new `requests.js`, `chart.js`, `life.js`, `hub.js`, `save.js` |
| Money | A parent corner with packs behind the parental gate; the monthly gift | new `parent.js`; `save.js` |
| Content pipeline | A checklist for one comeback: song, lyrics timing, parts, 3 skins, stage style, poster | README |

## Risks for this audience
- **A song a month:** the most expensive part. Test it first (the brainstorm's Test 1); fill thin months with props and outfits.
- **Locked posters as pressure:** keep them calm (no price, no "buy", no glow), and watch parents' reactions in Test 2.
- **Grey at the start:** keep it sleepy and soft, never dark or scary.
- **Too much at once for 6-year-olds:** the shelf, upgrades and posters all arrive after the first concerts, not in the onboarding.

## Playtest questions
1. Can kids say what a comeback is about from its poster alone?
2. Do they replay old comebacks from the shelf?
3. Does the colour coming back read as "I did that"?
4. Do parents see one pack a month as fair, and do locked posters bother them?
5. In a week with no new drop, on how many days do kids open the game, and what do they do?
