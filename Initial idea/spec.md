# Starlight Trio — HTML prototype spec

Working title. Game loop board: https://claude.ai/artifact/98WbvDLnfUup78CBGjMfZu

Put this file in the repo root (as `SPEC.md` if you like) and `game-data.js` in `shared/`.

**Revision 2 (loop reset):** the dorm is the hub; training happens in the hub (one mini-game per girl) and powers passive show skills; shows are ranked (pass at C); passed shows give a blind box; the world is under the Gloom and the crowd is Gloom fans to win back. Sections below describe this revision. Design rationale: `docs/system-design.md`.

## 1. What the prototype must prove

1. A 7-year-old can play one gig (**hub → pick a comeback → dress for its theme → show → rank → blind box → hub**) in about 10 minutes without reading.
2. Dressing for the theme matters: a well-styled trio scores visibly more (Style ★), so the wardrobe is part of the game, not a detour.
3. Every win shows progress: the area's fan bar fills, the fog thins, a song is unlocked for the hub, and passing every gig in an area heals it.
4. Purchases live only behind the parent gate. The child's path never contains a buy prompt.

Out of scope for the prototype: real in-app purchases, final art, final music, analytics, accounts, microphone input.

## 2. How to run

Double-click `index.html` (it opens `dorm.html`). No server, no build, no install. VS Code's Live Server is fine for auto-reload while editing, but always check the page from `file://` as well, because that is how it must keep working.

## 3. Layout

```
dorm.html           the hub: girls live there; close-ups, decorate, collection
map.html            tour map under the Gloom, pick a comeback
wardrobe.html       comeback brief, dress for the theme (Style ★), save looks
stage.html          the show (rhythm game), rank, blind box
parents.html        parent gate + shop (fake purchases in the prototype)

shared/game-data.js content tables, one global GAME_DATA (hand-edited)
shared/save.js      Save: the one localStorage save; Progress: derived reads
shared/nav.js       Nav.go(page, params): the only way to change page
shared/ui.js        big buttons, top bar (Sparkles, fans), sounds, Gloom fans

<page>/*.js         page scripts, in load order; <page>/main.js boots the page
stage/*.js          the rhythm engine, show, crowd, skills, results, blind box
assets/             art and audio
README.md           what it is, how to run it, one line per page, which checks to run
```

## 4. Hard rules (keep it runnable from disk)

- **Classic `<script src>` tags only.** ES modules and `fetch`/`XMLHttpRequest` fail on `file://`, so data ships as JS files that set one global (`GAME_DATA`).
- **One global scope per page.** A top-level `const`/`let`/`class`/`function` name is declared in exactly one file. Each page lists its scripts in load order; nothing that runs at load time may call into a later file. The page's last script (`<page>/main.js`) starts it.
- **One page per scene.** Moving on is a plain page change through `Nav.go`, so the old scene stops completely.
- **State between pages:** what persists goes in the save; what the next page needs to start goes in the URL (`stage.html?gig=harbor_1`).
- **Save only through `Save`.** Wrap every `localStorage` read and write in `try`. Firefox gives each `file://` page its own storage, so `Nav.go` also carries the save in the hash (`#save=<json>`) and the arriving page writes it back, then removes the hash with `history.replaceState`.
- **Numbers that are guesses** carry a tuning-guess comment where they are defined.

## 5. Loop → pages

| Step | Page | Opens with | Reads | Writes | Goes to |
|---|---|---|---|---|---|
| Hub | `dorm.html` | `?from=`, `?decorate=` | looks, decor, photocards, next gig | decor, photocards (close-up photo) | map, wardrobe |
| Pick a comeback | `map.html` | — | city, gigs passed, best ranks | — | `wardrobe.html?gig=` |
| Dress | `wardrobe.html` | `?gig=` | owned clothes, looks, Sparkles | current looks, saved looks, Sparkles (boutique) | `stage.html?gig=` |
| Show, rank, box | `stage.html` | `?gig=` | current looks, gig theme | (pass only) fans won (best per gig), Sparkles, photocard, best rank, gig passed (its song unlocked), box gift; last gig of an area: area healed, trophy, next area | `dorm.html` (or wardrobe / decorate with the gift) |
| Parent area | `parents.html` | — | owned packs | owned packs, settings | `dorm.html` |

## 6. Pages

### `dorm.html` — the hub
- The girls walk between activity spots (sofa, mic, easel, mirror, window, rug) and loop a matching clip there. Thought bubbles suggest the next comeback, the wardrobe, decorating, music or a snack.
- Tap a girl: a close-up with high five (a timing tap), finger heart, pose, photo (a photocard), practice and back.
- **Practice** (💪 Trio cards, a close-up, or a training prop): each girl's own 35-second mini-game. Sing Along (Mina, main vocal: hold and slide to follow scrolling notes), Copy the Move (Sora, main dancer: tap arm and leg pads on the beat), Beatbox (Luna, main rapper: tap the lit pad on the beat). 1–3 practice stars; levels at `economy.trainLevels`. Her level powers her passive skill.
- Bar: tour map, wardrobe, collection (fans won, photocards, clothes, decor), decorate, jukebox. A poster is the next step.
- Decorate: pick an owned room theme; put owned stickers into fixed slots.
- No rewards for idling, no needs meters, no "she missed you" messages.

### `map.html` — tour map
- The city under the Gloom's purple fog. Passed gigs clear a circle of fog and show their best rank; the next gig glows; later ones wait (Gloom fan, wiggle on tap).
- A gig opens its comeback card (concept, theme chips, best rank) and Play → `wardrobe.html?gig=`.
- The area fan bar shows fans won back at the area's gigs (best per gig) out of everyone there; the fog thins as it fills. When every gig has passed the area is healed: no fog, a trophy, healing Sparkles, a Gold box and the next area (if owned).
- Cities not owned show a plain lock on the city picker; tapping gives a wiggle, no message and no price.

### `wardrobe.html` — dress for the comeback
- Opens on the comeback brief: the concept name, two theme chips, venue and song.
- Slots: hair, top, bottom, shoes, accessory. Owned items per slot; a Boutique tab sells items for Sparkles (earned only). Tints on items with `tint: true`.
- **Style ★ (0–5):** each worn item scores its style stars (1–3) × 2 if it has a theme tag, else × 1; the trio's total crosses `economy.styleStarAt`. Each ★ adds `economy.styleBonusPerStar` to every point in the show. A girl with `economy.conceptItems` matching items gets the Concept badge (a bigger Center Moment).
- Save look: up to `economy.savedLooksPerGirl` per girl. **Go on stage** → `stage.html?gig=`.

### `stage.html` — the show
- Targets pop up around the screen on the beat; tap each as its ring closes. Grades Perfect / Great / Good / Miss (`economy.timingWindowsMs`, `gradeMult`). Points × combo bonus × Formation × style.
- The fan meter shows score against an all-Perfect run with the rank marks. As it rises, Gloom fans in the crowd are won back and the venue's colour returns.
- Combo events (`economy.comboEvents`): Center Moment, Formation (+20% points), Killing Part.
- **Passive skills** (`economy.skills`): at each combo event every trained girl rolls her chance; a hit triggers her skill with no input: Golden Voice (score up), Perfect Step (perfect lock), Rhyme Save (misses saved as Good). Skills are a bonus; every gig must stay passable untrained.
- The camera cuts like a music video so the child sees the outfits.
- The song always plays to the end. **Rank** (`economy.ranks`): S/A/B/C pass, D does not ("So close!": retry or restyle, nothing lost).
- Pass: fans won, Sparkles by rank, a photocard from the best close-up, gig passed, then a **blind box** (Pink for C/B, Silver for A/S) to tear open.

### `parents.html` — parent area
- Gate: a task a young child can't do, e.g. "Type the number seventy-three". Wrong answer → back to the hub.
- Shop: the products in `GAME_DATA.packs`, each with its exact contents and a real-money price. In the prototype, **Buy** just adds the pack id to `save.ownedPacks`. Add a Restore button stub.
- Settings: music and sound volume, reset save.

## 7. Data

`shared/game-data.js` holds `GAME_DATA`:
- girls (with their Center Moment clip);
- anims, songs and vibes;
- cities: gigs with a concept, colour, theme and crowd size, and a healing reward (outfit set and Sparkles);
- fan looks;
- clothes, each with a source and optional style stars;
- outfit sets;
- decor: room themes and stickers, plus the decor slots;
- boxes;
- hub spots;
- packs;
- the economy numbers.

Every name and number in it is a placeholder.

The save (`shared/save.js`), one key, version 3:

```js
{
  version: 3,
  sparkles: 0,
  ownedClothes: [...start items],
  currentLooks: { singer: {}, dancer: {}, rapper: {} }, // slot -> { item, tint }
  savedLooks:   { singer: [], dancer: [], rapper: [] },
  fansWon: 0,
  photocards: [],        // { gig, girl, at, look, anim, t }
  city: 'city_harbor',
  gigsDone: [],          // gigs passed (C or better)
  citiesDone: [], trophies: [],
  bestRanks: {},         // gig id -> rank letter
  gigFans: {},           // gig id -> most fans won there (area fan bar)
  decor: { owned: [...start decor], room: 'room_lilac', slots: {} },
  boxesOpened: 0,
  ownedPacks: [],
  settings: { music: 0.8, sound: 1 },
}
```

Load = defaults deep-merged with what is stored. Migrations are keyed by the version they upgrade from: v2 → v3 drops training stars and folds fan types into `fansWon`.

## 8. Monetization rules (prototype acceptance checks)

- [ ] No premium currency anywhere. Sparkles are earned only and never sold.
- [ ] Everything in an owned city can be earned by playing.
- [ ] Nothing paid is random. **Blind boxes are earned by playing only and are never sold**, and they never repeat a gift until the pool is empty.
- [ ] No price, buy button or "ask a grown-up" text outside `parents.html`.
- [ ] No character asks for purchases; no countdowns or limited-time offers.
- [ ] Locked content shows a plain lock and nothing else.
- [ ] The free area can be fully healed without buying anything.

Not legal advice: have the real purchase flow checked before launch.

## 9. Kid UX rules (acceptance checks)

- [ ] Every action works without reading: icons plus a voice line (placeholder text in a `data-say` attribute for now).
- [ ] Only tap, drag, hold (and slide, in Sing Along) and the box swipe. Tap targets are big (start at 64 CSS px, a tuning guess).
- [ ] A show can be "not passed" (rank D) but never punishes: the song always finishes, nothing is lost, and retry and restyle are one tap away. (Changed in revision 2; the original rule was "nothing can be failed".)
- [ ] Each gig ends on a results screen and returns to the hub: a natural stopping point. No energy timers.
- [ ] Gloom fans look grumpy-cute, never scary.
- [ ] No microphone in v1.

## 10. Test hook and URL switches

Each page exposes `window.__game` (declared in its last script, after everything it touches):

- `save()` returns the current save; `reset()` clears it.
- `pause(on)` and `step(dt, n)` drive the page's loop by hand.
- Stage pages: `autoplay(ratio)` plays the song at a given hit ratio, for testing ranks and rewards.

URL switches, read once at boot and never used in normal play: `?gig=<id>`, `?city=<id>`, `?sparkles=500`, `?allclothes`, `?alldecor`, `?autoplay=0.8`, `?brief=0`, `?decorate=<id>`.

Each page logs one ready line when it has built, e.g. `[stage] ready: gig harbor_3, 92 notes`.

## 11. Build order (revision 2)

1. Data and save v3.
2. Scoring and rank (pass at C); results and "So close!".
3. Style ★ and the comeback brief in the wardrobe.
4. Combo events with the girls.
5. Gloom crowd and fan meter; the venue's colour returns as fans are won.
6. Blind box.
7. Hub: walking girls, close-up, decorate, collection.
8. Map under the Gloom.
9. Areas instead of a Final Concert: three gigs per area, songs unlocked by gigs, the area fan bar, healing an area (trophy, Gold box, next area).
10. Hub training mini-games and passive skills.
11. Playtest with children around 7: session length, where they hesitate, whether D feels fair, what they replay.

## 12. Open questions

- Working title for the game and the trio? (guess: Starlight Trio, placeholder)
- How many gigs per city? (now 3)
- Pass rank and Style ★ thresholds after playtests?
- Full Tour price? (guess: set after testing with parents)
- Singing into the mic in the prototype? (guess: no, tap only for v1)
