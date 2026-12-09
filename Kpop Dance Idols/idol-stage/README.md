# Idol Stage

You perform *with* the idols. Swipe the moves you learned, on the beat, and turn passive listeners into fans.
The game combines the flow of the Initial idea (hub, map, concert) with Tour Loop's art. It plays like a
movement game (Just Dance or Beat Saber), not an arcade rhythm game: there is no score, a hit's word
(PERFECT, GREAT or NICE) is only praise, and stars come only from missed swipes.

Open `../idol-stage.html` by double-clicking it (it works from file://).

## Built so far: milestone 1, the concert

1. **Intro.** A "LIVE" tag, then the idols walk onto a dark stage as silhouettes, lit only by the LED
   screen, and take a starting pose ("Places, everyone!"). "It's showtime!" invites the tap that
   turns the lights on, and the idols greet the city ("Hello, Seoul! · Dance with us!").
2. **Play.** Guides fade in a little before their beat:
   - **two-handed swipes**, the same move on both sides at once, one finger each: ↑↑, ↓↓ or ←→ (the
     most common);
   - **swirls** in the middle, one hand, now and then.

   A hand counts when its swipe starts on its half of the screen and goes the arrow's way. Straightness
   and position don't matter, but a wrong-way swipe doesn't count (its trail turns grey) and that hand
   can try again. A swiped arrow disappears at once (a quick gold blink). Both hands make a hit; one hand only is a missed
   move for the stars but keeps the combo; no hand is a miss. A swirl's shape only chooses the praise
   word. Each hit wins listeners as fans, and the idols dance the move being prompted.
3. **Combo ("moves").** It resets only when a move passes with no right swipe at all. At 5, 10 and 16 the stage
   turns golden, then gets sparkle sounds and confetti, then fever lasers and flames.
   **Camera.** It's directed like a K-pop live stage, after the Initial idea's music-video director.
   Every phrase is a moving take (push in, pan across the girls, crane up from waist to face,
   drifting close-up, duo shot), cut with a flash and rotating through the girls. Hits bump the zoom.
   A **center moment** (combo 5, 13, 21, ...) puts one girl on camera with a lower-third name caption.
   When fever starts, the **killing part** brings black bars, the group's name and a hero shot. In
   fever, cuts come every bar and the camera pulses on the beat. Dutch and mirrored shots are left
   out, because CSS-rotating the Spine overlay misplaces the idols.
4. **Finale.** The idols hold their end pose. "Final pose!" asks for a swipe up, which sets off confetti and a "Thank you, Seoul!". The three throw
   their arms up (a frame from the dance one-shots, since the rig has no hug or cheer clip), close into a shoulder-to-shoulder
   huddle and hop together while the camera pushes in (`IS_CHEER` in `consts.js`). Then the results show
   1 to 3 stars (from the share of missed swipes), fans, XP and coins.

## Milestone 2: Training

The player learns each move by doing the exact swipe the concert asks for, with the concert's rules
(`IsSwipe.judge` is shared), while the girls dance that move in the daylight studio. On a fresh save the
hub's Training button pulses, because a concert only uses the moves that have been learned.

- **Picker** (the cards are Tour Loop's Dance Practice's). Three lessons (`IS_LESSONS`). Each card shows
  the moves' swipes (↑↑, ↓↓, ←→ or the swirl's line) and the best stars. First Steps (Hands Up, Drop,
  Open Arms) is open from the start; Swirls opens after Seoul's concert and Twirls after Tokyo's. The
  button below and the home button go to the world map.
- **A move, step 1: trace it** (`trace.js`, Tour Loop's tracing pad). The swipe's tracks sit where the
  concert puts its guides: both arrows for a basic move, the line in the middle for a swirl. Each has
  numbered dots and a star at the end, and fills in behind the finger. A heart paces along each track
  on the beat, and the hint hand traces it when the player has been idle for 6 beats. While tracing,
  the idols hold the move's pose as far as it has been traced. Corrections:
  - a start away from dot 1: "Start at 1!";
  - a lift before the star: the track empties ("Almost! Again from 1").
  The two arrows may be traced one at a time ("Now the other side!").
- **Step 2: on the beat.** Three prompts exactly as on stage, with the closing ring, the concert's
  window and its rules (a wrong-way swipe doesn't count: "Other way!"). Two hits pass; otherwise the
  run repeats once, then the move passes anyway.
- **Step 3: learned.** The move's name and how it's done on stage. It's saved at once and used in
  concerts from then on.
- **The end.** A popup with stars from the on-the-beat hits, XP for new stars, the new moves' swipes, and
  buttons for Training and the world map. The concert's results popup has a Training button too.

Each move has one dance clip (`IS_MOVES[].clips`), the same in Training and on stage. Tuning is in
`IS_TRAIN`.

## Milestone 3: the world map

The map is where the tour goes from city to city. The hub's World Tour button opens it, and so do the
concert's results ("World map") and Training's buttons.

- **The map.** A stylised Earth (`world.js`: coastlines traced from memory at a few points each, and
  smoothed into round shapes): pastel land on a deep blue sea, twinkling sparkles, drifting clouds, and
  a dotted route through the tour. The route turns gold where both cities are played. Drag to pan; the
  mouse wheel zooms.
- **One pin per city** (`IS_CITIES`: Seoul, Tokyo, Shanghai, Sydney, Paris, London, New York). Each pin
  has the city's banner as a name card, with its best stars, NEXT, or a lock. The band's plane is
  parked where it last landed.
- **Opening cities.** A city opens once the one before it is played and its lesson's moves are
  learned: Seoul needs First Steps, Tokyo needs Swirls, Shanghai needs Twirls.
- **The card.** Tapping a pin opens its comeback card, framed in the theme's colour: COMEBACK, the
  banner, the city, the concept (CUTIE POP...), the theme chip with the wardrobe's star, the song, the
  fans to win and the best stars. Then either **Prepare for concert** (fly there and dress up), or why the city
  is locked ("Learn Swirls in Training first", with a Training button). The next city's card opens by
  itself.
- **The flight.** The plane flies an arc to the city, banking into turns and climbing (its shadow
  drops away), with a dashed trail behind it and a wind sound. The camera frames the whole trip and
  follows the plane. On landing, the camera zooms into the city ("Tokyo!", confetti) and the plane
  stays parked there (`IsSave.flyTo`). Then the screen fades into that city's comeback dress-up.

Tuning is in `IS_MAP`.

## The comeback dress-up (before every concert)

After landing, the trio dresses for the city's theme before going on stage (after the Initial idea's
comeback brief).

- **The how-to (first comeback only).** The map's card already shows the theme, so the first
  comeback ever opens a picture popup: COMEBACK, the concept, and three numbered steps with a few
  words: pick star clothes, fill the bar, go on stage (`IsSave.d.tips.comeback` marks it seen).
  Later comebacks just pop the concept ("ROCK STAR NIGHT!") over the wardrobe.
- **The wardrobe in comeback mode.**
  - Every piece that suits the theme has a pulsing star in the theme's colour; a category button has
    one when the girl wears something in the theme there.
  - A piece another girl already wears shows her face.
  - The bar at the bottom fills with how well the group fits the theme ("Getting there", "Almost
    there!", "PERFECT VIBE!"), and each girl's chip has her own little meter.
  - A girl who reaches her pieces gets a cheer ("Mina: CUTIE!"), and the whole group fitting gets
    "FULL CUTIE VIBE!" with confetti.
  - **Go on stage!** starts the concert. The home button goes back to the map.
- **The fit** (`IsCloset.fit`, `IS_STYLE`). Each girl needs a number of pieces in the theme, fewer for
  the first cities: 2 in Seoul, then 3, 4 and 5 later. A piece worn by two girls counts half for
  each, so a perfect fit takes different clothes for each girl, and that means buying.
  - The fans won on stage are multiplied by 1 + fit × 0.6.
  - A full fit unlocks the theme's finale (flames for ROCK, sparklers for the rest).
- **The closet** (`closet.js`). Six categories: hair, makeup, top, bottom, shoes and accessories ("bling").
  Pieces mix freely, and a category she hasn't changed keeps her own clothes.
  - Tour Loop's 8 outfits are split into their top, skirt and shoes.
  - The rig's own art adds plaid cargo pants, mermaid shorts, a long neon skirt, a tutu, fairy boots,
    and the accessories: cat ears, butterfly earrings, neon shades, a choker, a chain belt and a gold
    jacket. Accessories stack, one per body spot.
  - Each piece suits one or more themes (`IS_CLOSET_TAGS`, `IS_RIG_PIECES`). Every theme has at least
    two pieces in every category.
  - An outfit's price is split over its pieces; hair, makeup and the street outfit's pieces start free.

## Milestone 4: the hub, life and interactions

The page opens here, in the lounge where the three spend their downtime. Concerts, Training, the map
and the wardrobe all have a way home to it.

- **Life** (`life.js`). Each girl has her own small state machine (`IsLife.st[i].mode`: act, walk,
  held, show). She settles at a spot in the room (`IS_HUB.spots`) for half a minute or more. Only one
  girl strolls to another spot at a time, slowly, every 16 to 30 s. At a spot she does one of these:
  - **lounge:** a calm resting loop, with now and then a little something played once (a stretch, a shy
    look, a giggle), blended slowly. Two lounging girls close together turn to each other and talk:
    3 to 5 bubbles in turn;
  - **hum:** a singing idle, floating music notes and a soft hummed phrase under the hub music;
  - **dance:** one of the learned moves, at the rug or the shelf, at a lighter pace.
- **Moods after a concert** (`IS_MOOD`). Each girl comes home **excited** or **tired**; the more stars,
  the more of them excited. They greet in turn ("We did it!!", "Phew…"), and now and then one says
  how she feels.
  - Excited girls bounce (a happy idle, cheers) and pulse the World Tour button.
  - Tired girls breathe slowly, yawn and stretch, and don't stroll, dance or hum.
  - A mood lasts 150 s of hub time ("Feeling better!") and ends when the next concert starts.
- **Close-up** (`closeup.js`). Tapping a girl zooms the room in on her face; the others dim and an
  action bar slides up. The rig has no high-five or heart clip, so the nearest pose clips stand in.
  - **High five:** she raises her palm and a ring closes on it. A tap as it closes is a perfect five;
    too early is "Wait for the ring!", too late is "Too slow!".
  - **Hand heart:** a finger heart, a small cloud of hearts and "Love you!".
  - **Pose:** a cycle of camera poses, with a shutter flash.
  - **Back** returns her to her day. Every interaction adds to her bond (`IsSave.d.bond`), shown under
    her name.
- **Top bar:** World Tour (the main button), Training, Wardrobe, Songs, the level and coins, and the
  settings gear (Music and Sound FX on or off, saved).
- **Songs** (a jukebox). The girls line up on the rug and dance to the picked song: a learned move per
  8-beat phrase, timed to the beat, with confetti every two phrases. Stop sends them back to their day.
  A karaoke bar at the bottom (`lyrics.js`) shows original sing-along lyrics: a line a phrase, each word
  filling gold as it is sung (its share of the line by syllables), the next line under it, looping with
  the song. Lyrics and timing are in `IS_LYRICS`.
- **Wardrobe** (`wardrobe.js`, Tour Loop's style screen, forked). The closet's six categories, just for
  dressing the girls up at home; no theme shows here. A piece is bought once with coins, then is free
  for all three; with too few coins, the price shakes. Looks are kept, so a look put together at home
  still counts at the next comeback.

There is no food anywhere. Tuning is in `IS_HUB`, `IS_LIFE`, `IS_LIFE_CLIPS`, `IS_MOOD` and `IS_CLOSEUP`.

## Files

| file | what |
|---|---|
| `consts.js` | moves → clips, cities, the director (`IS_DIRECTOR`), the show's lines (`IS_LINES`), every tuning value |
| `save.js` | `IsSave`, key `kpopIdolStage.v1` |
| `audio.js` | Tour Loop's `TlAudio`, forked: same name (the shared `TlUI` calls it), mute settings from `IsSave`, concert sfx |
| `chart.js` | `IsChart.build`: seeded prompts from the city and the learned moves |
| `stagecam.js` | `IsStage`: formation, the camera director (`IS_TAKES`), the room and LED-screen framing |
| `swipe.js` | `IsSwipe`: pointer input, guides, trails, the shared swipe rules (`judge`) |
| `trace.js` | `IsTrace`: Training's tracing pad, the swipe's tracks with numbered dots, the fill and the pacing heart |
| `crowd.js` | `IsCrowd`: listener silhouettes that light up as fans |
| `concert.js` | `IsConcert`: the phase machine intro → ready → lights → play → finale → outro → results |
| `training.js` | `IsTrain`: Training, the picker and a lesson's trace → on the beat → learned steps |
| `world.js` | `IS_LAND`, `IS_SEAS`: the map's coastlines, data only |
| `map.js` | `IsMap`: the world map, pins, a city's card, the flight |
| `life.js` | `IsLife`: the hub girls' spots, activities, walks and chats |
| `closeup.js` | `IsCloseup`: the close-up camera, its high five, hand heart and poses |
| `lyrics.js` | `IS_LYRICS`, `IsKaraoke`: the jukebox's lyrics and the karaoke line |
| `hub.js` | `IsHub`: the lounge, its camera, top bar, settings and the jukebox |
| `closet.js` | `IsCloset`: every piece and its themes, putting a look on the rig, icons, the theme fit |
| `wardrobe.js` | `IsWardrobe`: Tour Loop's style screen, forked: dressing up at home, and the comeback |
| `debug.js` | `IsDebug`: the in-game debug panel |
| `main.js` | boot, URL switches, frame loop, `window.__game` |

Shared, loaded unchanged from `../tour-loop/`: `consts.js`, `rules.js`, `idols.js`, `ui.js`, `fx.js`, `showfx.js`,
`ms/consts.js` (the clip names and the band's lineup), and the asset bundles. Tour Loop itself is not
modified.

## Test switches

`?reset` · `?concert=tokyo` (straight on stage, no dress-up) · `?map` · `?wardrobe` · `?comeback=tokyo` · `?training` · `?lesson=basics` (straight into a lesson, even a locked one) ·
`?learned=all` · `?autoplay` / `?autoplay=0.3` (leaves that share of the timed prompts unswiped; a lesson too) ·
`?speed=2` · `?level=N` · `?coins=N` · `?timer` (headless runs, where animation frames stall) ·
`?onehand` (one-hand debug mode, this visit only).

**Debug panel.** The small **DEBUG** button in the bottom-right corner (or the ` key) opens it:
- **One hand counts for both:** for testing with a mouse, one swipe on either side completes a
  two-handed move. It is remembered on that browser, and a "DEBUG · one hand" badge shows while
  it is on.
- **All moves learned:** every move, swirls too. Off means nothing is learned, as on a fresh save.
- **All lessons open:** every Training lesson, without playing their cities (this visit only).
- **All cities open:** every city on the map, whatever was played or learned (this visit only).
- **City:** jump to any city's concert.
- **Hub**, **World map**, **Comeback dress-up**, **Training** and **Restart concert.**

From the browser console, `__game.oneHand(true)` does the same as the first option.

`window.__game.state()` returns the concert's phase, beat, combo, hits, misses, fans and outcome. In
Training it returns `lesson:<step>`, the move, how far each track is traced, the prompts' states, the on-the-beat hits and
the learned moves. On the map it returns `map:<phase>`, the open card, where the plane is, the camera,
the flight's progress and the open cities. `__game.map('tokyo')` opens the map with that card, and
`__game.fly('tokyo')` flies there. In the hub it returns `hub`, `hub:closeup` or `hub:song`, each
girl's mode, activity, spot and clip, the close-up and the bonds. `__game.hub()` goes home and
`__game.closeup(1)` opens a girl's close-up. `__game.tap('#prConcert')` taps an element through `elementFromPoint`, as a finger would.
`__game.errors` holds the page errors.

**Headless gotchas.** The screenshot pass resizes the window, and that clears every canvas. To capture
the guides, copy `#swipeCv` into an `<img>` before the capture. CSS transitions don't run in the
`--dump-dom` pass, so the map's card and the close-up's action bar stay off screen there: call `__game.fly` or
`IsCloseup.highFive()` instead of tapping them. Spine's clock doesn't run in a screenshot either, so a
shot shows the start of a clip's mix unless the track's `mixDuration` is set to 0 first. Where
the AudioContext doesn't run (headless), the concert and Training both run the song clock on their
own timer.
