# Idol Stage

You *are* the idol. Swipe the moves you learned, on the beat, and turn passive listeners into fans.
The game combines the flow of the Initial idea (hub, map, concert) with Tour Loop's art. It plays like a
movement game (Just Dance or Beat Saber), not an arcade rhythm game: there is no score, a hit's word
(PERFECT, GREAT or NICE) says how near the beat the swipe was, and stars come only from missed swipes.

Open `../idol-stage.html` by double-clicking it (it works from file://).

## Built so far: milestone 1, the concert

1. **Intro.** A "LIVE" tag, then the idols walk onto a dark stage as silhouettes, lit only by the LED
   screen, and take a starting pose ("Places, everyone!"). "It's showtime!" invites the tap that
   turns the lights on, and the idols greet the city ("Hello, Seoul! · Dance with us!").
2. **Play.** Guides fade in a little before their beat:
   - **straight swipes**: an arrow on each side (↑↑, ↓↓ or ←→, the most common) or, for the Points
     lesson's diagonals, one arrow in the middle of the screen, as the swirls (↗ Point Up, ↖ Shine, ↙ Swoop);
   - **swirls** in the middle, one hand, now and then.

   A hand counts when its swipe starts on its half of the screen and goes the arrow's way. Straightness
   and position don't matter, but a wrong-way swipe doesn't count (its trail turns grey) and that hand
   can try again. A one-arrow move takes a swipe from either half. A swiped arrow disappears at once (a
   quick gold blink). **One hand is always enough:** the first right swipe is the full hit (fans, combo,
   pose, no lost star). On a two-arrow move the other arrow stays up until the window closes; swiping it
   too is a **DOUBLE** (a gold pop, a bell, and a quarter of a hit's fans more, `IS_DOUBLE`; never
   stars), and left alone it just fades (never grey). On ↑↑ and ↓↓ one swipe on either side clears
   both arrows as one hand (no DOUBLE). No right swipe is a miss. Each hit wins
   listeners as fans, and the idols dance the move being prompted. The fan bar shows the hits and the
   outfit; DOUBLE fans go to the fan number and the show's total.

   **Be the idol.** The moment a hit lands, the whole group strikes, together, the key pose of the dance
   they are doing (`IS_HIT_POSE`: `kpop poses/0A pose B` for the loop `0A pose B dance`, on track 1 over
   the dance), then flows back into it; a missed move gives no pose. The player's idol is the middle
   girl. The word is the timing's: a stroke
   starting within 0.25 beat of the ring closing is PERFECT (a gold ring at the arrow and a bell on the
   combo's note), within 0.6 GREAT, else NICE (`IS_SWIPE.beatPerfect` / `beatGreat`). The hit window
   itself is unchanged, so timing never costs a move or a star. (Training still praises the angle or
   the swirl's shape.)
3. **Combo ("moves").** It resets only when a move passes with no right swipe at all. At 5, 10 and 16 the stage
   turns golden, then gets sparkle sounds and confetti, then fever lasers and flames.
   **Camera.** It's directed like a K-pop live stage, after the Initial idea's music-video director.
   Every phrase is a moving take (push in, pan across the girls, crane up from waist to face,
   drifting close-up, duo shot), cut with a flash and rotating through the girls. Hits bump the zoom.
   A **center moment** (combo 5, 13, 21, ...) puts one girl on camera with a lower-third name caption:
   the player's idol first and every other time (`IS_DIRECTOR.centerOrder`), captioned "LEADER".
   When fever starts, the **killing part** brings black bars, the group's name and a hero shot. In
   fever, cuts come every bar and the camera pulses on the beat. Dutch and mirrored shots are left
   out, because CSS-rotating the Spine overlay misplaces the idols.

   **Every city has its own stage** (its comeback's `stage` in `comebacks.js`), so each song looks new: its
   formation (a line, a V, a staircase, ...), its own loop dance for each move, the director's takes and
   pace (Tokyo glides in pans, Shanghai cranes and close-ups, Sydney and New York cut every bar, Paris
   holds long takes), its opening and ending poses, and in some (Shanghai, London, New York) the side
   girls dance as each other's mirror image. Seoul is the house style, dancing Training's own clips.

   **Hint hands** (`teachhands.js`) swipe along the guides with the player for a save's first 3
   straight hits and first 2 swirl hits (`IS_TEACH`, counted down in the save's `teach`): one hand on
   the first arrow (one is enough; the DOUBLE is left to find), the right hand on a swirl. The
   audition uses up the two-handed ones; the swirls come at the first concert that has one.
4. **Finale.** The idols hold their end pose. "Final pose!" asks for a swipe up, which sets off confetti and a "Thank you, Seoul!". The three throw
   their arms up (a frame from the dance one-shots, since the rig has no hug or cheer clip), close into a shoulder-to-shoulder
   huddle and hop together while the camera pushes in (`IS_CHEER` in `consts.js`).
   **The bow:** "Take a bow!" and chevrons running down; a swipe down (or 6 beats with none) makes the
   group bow, a dip down and back up in a hands-together pose (a stand-in: the rig has no bow clip),
   with applause. **The ending fairy:** the camera closes on the player's idol, the other two fall into
   shadow, and three picture bubbles (😉 ✌️ 🫶, 16cqh) pick her closing pose (a wink behind the head, a
   winking V, a finger heart; or a random one after 6 beats). A camera flash, sparkles round her face and
   "<name> ♥ LEADER", then the results (`IS_ENDING`). The audition skips both. Then the results show
   1 to 3 stars (from the share of missed swipes), fans, XP and coins. The bow and the pose never change them.

## Milestone 2: Training

The player learns each move by doing the exact swipe the concert asks for, with the concert's rules
(`IsSwipe.judge` is shared), while the girls dance that move in the daylight studio. On a fresh save the
hub's Training button pulses, because a concert only uses the moves that have been learned.

- **Picker** (the cards are Tour Loop's Dance Practice's). Four lessons (`IS_LESSONS`). Each card shows
  the moves' swipes (↑↑, ↓↓, ←→, a one-arrow diagonal or the swirl's line) and the best stars. First
  Steps (Hands Up, Drop, Open Arms) is open from the start; Swirls and Points (Point Up ↗, Shine ↖,
  Swoop ↙, one finger) open after Seoul's concert, and Twirls after Tokyo's. No city needs Points. The
  button below and the home button go to the world map.
- **A move, step 1: trace it** (`trace.js`, Tour Loop's tracing pad). The swipe's tracks sit where the
  concert puts its guides: the move's arrows (two or one), the line in the middle for a swirl. Each has
  numbered dots and a star at the end, and fills in behind the finger. A heart paces along each track
  on the beat, and the hint hand traces it when the player has been idle for 6 beats. The idols learn it
  with the player: they stand still on the move's first frame and move only as far as the arrow or line
  has been traced (eased, `IS_TRAIN.poseEase`; back again if the track starts over), then dance it once
  it is traced. Corrections:
  - a start away from dot 1: "Start at 1!";
  - a lift before the star: the track empties ("Almost! Again from 1").
  One traced arrow is enough for a two-arrow move (one hand is, on stage).
- **Step 2: on the beat.** Three prompts exactly as on stage, with the closing ring, the concert's
  window and its rules (a wrong-way swipe doesn't count: "Other way!"; one hand is a hit, both a
  DOUBLE). Two hits pass; otherwise the
  run repeats once, then the move passes anyway.
- **Step 3: learned.** The move's name and how it's done on stage. It's saved at once and used in
  concerts from then on.
- **The end.** A popup with stars from the on-the-beat hits, XP for new lesson stars, coins for new move
  stars, the PERFECT medal of a 3-star lesson (see below), the new moves' swipes, and buttons for Training
  and the world map. The concert's results popup has a Training button too.

- **Replays: the tracing is a tutorial once.** A move already learned skips steps 1 and 3: straight to
  one run of 6 prompts, two beats apart instead of four once the move has 2 stars. Every run gives the
  move stars from its share of hits (the best is kept, `IsSave.d.moveStars`), and a 3-star move is
  **mastered**: on stage its NICE timing counts as GREAT (`IS_MASTERY`). The comeback prep's Studio is
  this run (see "The comeback prep").

- **The Songs shelf.** Under the lessons, one card a song in tour order: Melody Keys on the whole song
  (see "The comeback prep"), open once a city with that song is open on the map (else a lock and the
  city's name). Its stars and medal show on the card; Back and the popup return to Training. Play it as
  often as wanted.
- **Coins and medals from practice.** New stars pay once: **15 coins** for each new song star
  (`IS_KEYS.coinsPerNewStar`) and **5 coins** for each new move star, in a lesson or Studio
  (`IS_TRAIN.coinsPerMoveStar`). A replay that beats nothing pays nothing, so there is no farming and no
  daily cap to explain. After three stars the goal is the **PERFECT medal**: a 3-star run's share of
  PERFECT hits wins bronze (40%), silver (65%) or gold (85%) (`IS_MEDAL`). The best is kept per song and
  lesson (`IsSave.d.medals`) and shows on the cards; it pays nothing.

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
  stays parked there (`IsSave.flyTo`). Then the screen fades into that city's comeback prep.

Tuning is in `IS_MAP`.

## The comeback prep (before every concert, `prep.js`)

After landing, the group gets ready for the city's concert on the prep board: three step cards over the
studio, and **Go on stage!** under them. Everything practised shows on stage.

1. **Learn the song** (Melody Keys, `keys.js`). One run is **the whole song** (`IS_SONG_PARTS` has one
   part a song, all its lyric lines). One star learns it and **unlocks the concert**: until then Go on
   stage shakes the song card ("Learn the song first!"). The same game is on Training's Songs shelf.
   - **The game.** The song plays from 4 beats before its first line. Its sung words fall as tiles onto three
     big keys (one tile a word, timed by the karaoke's syllables; the keys walk a little seeded tune per
     line). Tapping the key as a tile lands sings it: the word turns gold in the line at the top
     (PERFECT within 0.18 beats, GOOD within 0.45). Stars from the share of words sung: 40% / 70% / 90%.
     A run is 12 to 16 lines (about a minute). The hint hand taps the keys in a save's first game.
     5 XP and 15 coins for each new star, and the PERFECT medal after three (see Training). Tuning in
     `IS_KEYS`.
   - **On stage.** A learned song plays full, its lyrics show over the crowd (`#cKaraoke`, the hub's
     karaoke code), and the fans chant "hey! hey!" as it starts.
   - **The crowd sings along at 3★.** Once the song has three stars, its chorus lines (`chorus` in
     `IS_SONG_PARTS`) are the crowd's: "SING ALONG!" as a chorus starts, every won fan's light stick
     high and swaying in unison, the lyric bar glowing gold (`body.crowdSings`), and a crowd "ahh" on each
     word (filtered noise through vowel formants, so it never clashes with the song's key). Volume in
     `IS_SING_ALONG`. My Show sings along too. The part code stays: a song split into
     parts again would play an unlearned part **muffled** (a low-pass, `IS_SONG_LEARN`) with no lyrics.
2. **Learn the dance.** Every learned move with its stars; **Studio** runs Training's replay of the 3
   least practised moves on the city's song (no tracing, one run each) and returns to the prep.
   Mastered moves count more on stage.
3. **Dress up.** The theme, how well the group fits it, and the comeback wardrobe below (optional: its
   bonus is fans, never a lock). The wardrobe's Back returns to the prep; its Go on stage checks the song.

**Wordless prep.** Each card leads with its picture (the mic, the dancer, the clothes) and says what it
gives in pictures, not sentences (`IsPrep.gives`): ★ ➜ the show and ★★★ ➜ a medal on the song card,
★★★ ➜ ✨ on the dance card, the fit bar ➜ ♥ on the dress-up card (the words are in a tooltip). Locked,
Go on stage shows 🔒 ← 🎤; tapping it shakes the song card and the hint hand taps "Sing it!" for a moment
(`IsHint.demo`), instead of the old "Learn the song first!" text.

The hint bubble points at the song until it is learned, then at Go on stage for a city never played.
A save from before song learning has every played city's song; a save from the part-by-part build keeps
its best part's stars as the song's.

## Line distribution: the switching prototype (`sections.js`)

The first step of `design/ideas/line-distribution.md`: a song's sections belong to positions, and the
concert's minigame changes with them. Built: **dance** (the swipes) and **vocal** (the Melody Keys tiles
over the stage). Now the **Mix** mode of the ranks prototype (below), which adds rap.

- **Data:** `sections` on a song's part in `IS_SONG_PARTS` (`comebacks.js`): `[{ lines: [6, 10], role:
  'vocal' }]`, lyric lines like the part's own. Every other line is dance. The content check catches a
  bad role or lines outside the part.
- **On stage:** a vocal section's beats lose their swipe prompts (and the first swipe after it, a breath to
  switch back); its words fall as the same tiles on the same three keys as Melody Keys
  (`IsKeys.drawTiles`), lighter lanes so the girls show through. The girls keep dancing. A touch on the
  stage is a key press while the keys are live.
- **The switch, without words** (`IS_SECTIONS`): 2 beats before a section, its position's icon (the mic,
  or the dancer for the way back) pops in the middle with a tick on each beat; into vocal, the camera goes
  to Mina for a phrase.
- **Scoring:** a tile is scored like a swipe (`IsConcert.keyHit` / `keyMiss`): the same combo, crowd,
  tiers, fans and stars, out of the prompts plus the tiles (`IsConcert.total()`).
- **Off:** a Dance audition, Watch and direct, songs with no sections, and `?nosections` (to compare).
- Measured (headless, autoplay, Seoul): 21 tiles in beats 56–88 and 13 swipes, 34 of 34 hit, 3 stars;
  real taps through the stage's touch layer hit all 21 tiles.

## She does what I do: the character reactions prototype (`react.js`)

*Design: `design/ideas/character-response.md`, from `loop-revamp-2026-12-18-character-response.md`.*
Every judged input moves the player's character, over the loop she is already on, so the beat under
it never breaks (track 0 the loop, track 1 the body's reaction, track 2 the mouth; mixed in over 0.08 s,
out over 0.3 s; `IS_REACT`):
- **Dance** (Training rooms and lessons): the dancers strike the move's key pose (`isPoseOf` the phrase's
  loop clip), held ¾ of a beat, a PERFECT 1¼. The concert's own hit pose (`strikePose`) does the same.
- **Vocal** (the Vocal room, Melody Keys): a tap is a stretch of a singing loop (4 variants in turn) and
  her mouth opening; a PERFECT, she reaches to the crowd. A hold or a slide: her arm rises slowly while
  the finger stays down and her mouth stays open; kept to its end she reaches to the crowd, let go early
  the arm comes down.
- **Rap** (the Rap room): a tap is a fist pump or a point up (in turn); a PERFECT, a point and cheer.
- A miss plays nothing: her loop goes on. A reaction within 0.16 s of the last one on her is skipped
  (rap rings every half beat).
Not yet: a concert's vocal and rap stretches (`sections.js`), the combo face, signature sets.

## Pick your position: the ranks prototype (`ranks.js`, `pads.js`)

`design/ideas/pick-your-position.md`, all four build stages: you pick one position for a concert
(Vocal, Dance or Rap), each position has its own Training room and title ladder, and Mix (the old line
distribution, above) is the hard mode. On by default; `?noranks` gives the old flow (lessons, song
learning, level locks, Seoul's vocal section) to compare.

- **Training** is three room cards (Vocal, Dance, Rap), each with its badge, title, **level** and level
  bar, the inputs it plays, and the next unlock locked with its level ("🔒 ×2 Lv 5"). A card with an
  input to learn pulses with NEW and "Learn Doubles!". A tap opens its **level track** (below), whose
  button ("Train ▶") starts a run on the song of an open city (the next
  one each run). No tracing and no fail; every hit fills the level bar live (+1, PERFECT +2, a finished
  hold +1).
  - **Dance:** the concert's swipes without the crowd (about 12 prompts, 35–40 s), every taught move,
    swirls at `IS_RANK.swirl`. A move with no stars yet always appears; the hint hand swipes its first 2
    hits.
  - **Vocal:** Melody Keys on 7 lyric lines (`IS_RANK.runLines`), Mina singing. **Holds** (a line's last
    word is a ribbon to keep pressed), then **slides** (every other hold bends to another key: drag
    along it).
  - **Rap:** the beat rings ported from the initial idea (`IS_RINGS`): rings pop on the beat along a
    flowing path, a star (the comet) flies into each, tap as it lands. Luna raps. **Doubles** (a second
    ring half a beat later, ×2), then **chains** (three rings half a beat apart).
- **Levels** (`IS_LEVEL_RUNS`): level n needs `IS_LEVEL_RUNS[n-1]` good runs of points (the position's
  `perRun`: Vocal 55, Dance 20, Rap 60), so a level or two a run at first, then slower. **They never
  end:** past Lv 13 (the last title) each level is `IS_LEVEL_ENDLESS` (1.6) more runs, so a player can be
  Legend Vocalist Lv 50. Most levels only raise the number; the grind is the point.
- **Coins for the big steps** (`IS_LEVEL_COINS`, `IsRank.levelReward`, paid in `IsRank.add`): a new title
  pays 30 / 60 / 90 / 150 (silver, gold, crystal, rainbow), and every 10th endless level (Lv 20, 30,
  40…) pays 50. The run's end shows "+60 Star Singer!" and the coin pills count it up. Every run also
  pays `IS_ECON.run` (14) times its share of hits, the same in every room (see "Progression and balance").
- **Titles** (`ladder[].level`), bronze → silver → gold → crystal → rainbow at levels 1, 4, 7, 10, 13:
  Rookie Vocalist → Rising Voice → Star Singer → Crystal Voice → Legend Vocalist; Rookie Dancer → Groove
  Maker → Main Dancer → Dance Machine → Legend Dancer; Rookie Rapper → Beat Starter → Flow Rider → Mic
  Master → Legend Rapper. A title's points (`need`) come from its level. Cities still open by title.
- **Unlocks** (`unlocks`), spread out so one is at home before the next: Vocal holds at Lv 5, slides at
  Lv 9; Rap doubles at Lv 5, chains at Lv 9; Dance Wave Arm and Flow at Lv 3, Spiral and Figure Eight at
  Lv 6, Point, Shine and Swoop at Lv 9. Levels 10–13 unlock nothing yet.
- **Shown in the next run, no separate lesson** (`IS_NEW_INPUT`): an unlocked input is played in
  concerts (`IsRank.kit`) once it was shown (`IsSave.d.taughtInputs`). The next run of its room has it
  early (pads.js puts one in the first line: the first ring a double, a chain, the first hold a slide;
  Dance picks the chart whose first new prompt comes soonest), and the run **freezes** as its first one
  lands: the song stops, a bubble over the stage says "NEW: Doubles! Tap the ring twice, quick!" (Dance:
  the move's how-to), and the hint hand does it. The player's own tap (both of a double's, all of a
  chain's), press (a hold or slide: the song goes on while it is held, the hand still sliding) or swipe
  is the hit, "Nice! Doubles learned", and the song goes on from there. Taps anywhere else wait. Two new
  moves (Dance Lv 3) freeze once each. `?autoplay` does it after 0.8 s.
- **The level track** (`IsRank.track` / `trackHtml`, `track.css`): every level a dot on a road that fills
  to where you are ("YOU"), each title's badge and name under its level, each unlock's picture over its
  level (grey until reached), each reward's coins over its level, and the level bar. Under it, the next
  step: "Doubles at Lv 5 · 1 level to go", else the next title or coins ("Crystal Voice at Lv 10"). It
  shows every title and unlock, then the endless levels (square dots, "Endless levels" under the first)
  up to the next coin milestone at least 6 past yours, and an ∞ at the end. Each level has a fixed width,
  so the road is wider than the popup: it scrolls sideways (finger, mouse wheel, mouse drag, or the ‹ ›
  buttons at its ends while there is more that way), opens with your level in the middle
  (`IsRank.centerTrack` / `bindTrack`; a new level at a run's end glides there), and its edges fade.
- **The run's end** (`IsRank.runEnd`, shared): "Level 5!" (or the new title's badge, or the stars when no
  level was won), the points, the level track filling, the next unlock or the new input marked NEW, and
  "Train again ▶". A new input is marked "NEW · next run".
- **The level track's road** fills to her dot, then the stretch to the next dot (ringed) by her points
  toward it: a level takes a few runs, and each run's share shows there (no separate bar).
- **City locks:** the city before played, and **any** position at the city's rank (`rank` in
  `IS_COMEBACKS`: Seoul 1, Tokyo 2, Shanghai, Sydney and Paris 3, London and New York 4). The pin shows
  the badge it needs; the card shows the closest position's bar and the hint "Become Groove Maker to fly
  to Tokyo!". XP and levels still count (the fan club, coins) but lock nothing.
- **Picking the part, on the map's card** (pictures first, for 6–12): a line saying where things stand ("Pick
  your part"; or "Play Seoul first", with a Seoul ✈ button; or "Rank up in one part!" with the badge it
  needs and a Training button), with the song any part's first clear gives at its end. Then a tile per part
  in its own colour (Vocal pink, Dance violet, Rap cyan, Mix gold): its big icon on your rank's badge, its
  name, your stars there; or, locked, a lock on the icon and your bar ending in the badge the city needs
  (Mix: the three badges). Then the part's own reward. The words (your title, the one needed, the points)
  are in the tile's tooltip. Tapping an open tile picks it (ringed; kept between cities); a locked one shakes
  and a bubble over it says why (`IsMap.lockTip`): your badge ➜ the badge it needs, "Reach Groove Maker to play
  Dance!" (Mix: each part's stars in the city, a tick where it has 3, and a button that picks the next part short), and Train ▶; it goes after `IS_MAP.tipSec`. **Prepare for concert** flies there and goes
  straight to the comeback dress-up, whose **Go on stage!** shows the part's badge and starts the concert in
  it; Back returns to the city's card. No prep screen in between (`prep.js` is kept for `?prep` and
  `?noranks`).
- Under the map's top bar, `#mapParts` (`IsMap.renderParts`) always shows your rank in each part: its badge,
  name, title and the bar to the next badge; a tap opens that part's Training room. Hidden with `?noranks`.
- **The concert** (`IsSections.build` with the position): Dance is the swipes; Vocal and Rap play the
  whole song as tiles or rings over the stage (no swipes), with the camera on the singer or rapper.
  Scoring is the same as the swipes (combo, crowd, fans, stars).
- **Each part's own reward** (`IS_ROLE_REWARDS`, comebacks.js): a first clear in any part gives the city's
  song (for My Show); Vocal at 3 stars its stage (the background), Rap at 3 its effect (confetti and
  lights), Dance at 3 its ending pose; a first Mix clear its trophy (the albums shelf) and an outfit piece
  put straight into the closet (`isGiftItem`: the theme's priciest clothes or accessory no earlier city
  gives, e.g. Seoul the Doll top, Tokyo the Mermaid shorts), with the All-Rounder title. The map card shows
  each part's reward on its tile (its stars ➜ the chips, ticked once owned) and the song as "any part".
  `?noranks` keeps the old star tiers (`IS_ASSET_TIERS`).
- **Mix (hard mode):** opens in a city once Vocal, Dance and Rap each have 3 stars there (`IS_RANK.mixStars`,
  `IsRank.canPlay`); no rank of its own. Locked, its tile shows each part's stars there ("1/3★", a tick when
  done), and its bubble's button picks the next part still short. My Show's Mix opens with the first city's Mix.
  The song's sections switch between vocal, rap and dance (`sections` in `IS_SONG_PARTS`, on all three
  songs, so every city). The first Mix clear makes the city **All-Rounder**: a line on the results, a rainbow star on
  the pin and the prep, and the city's finale gets lasers and sparklers.
- **Save:** `IsSave.d.ranks` (points per position), `IsSave.d.taughtInputs` ('position:input' unlocks whose
  lesson is done), `IsSave.d.posStars[city][position]`. The taught Dance moves are kept learned
  (`IsRank.sync`). A save from before levels keeps its points (it may now be a lower level, with fewer
  unlocks) and is taught what it has unlocked at its next run in each room.
- Measured (headless, autoplay; before levels): Vocal 27 taps, 3 holds, 3 slides in a run; Rap 26 rings,
  15 chain rings, 4 doubles. With levels: a perfect Rap run is +84 (Lv 4 → 5). Rap Lv 5: the run's
  first note is a double and it freezes there; Vocal Lv 5 and 9: the 4th note (the first line's last
  word) is the hold or slide; Dance Lv 3: Wave Arm at the 3rd prompt, then Flow. Seoul at rank
  3, all hit and 3 stars: Vocal 68 tiles (6 holds, 6 slides), Rap 89 notes, Mix 9 swipes plus 37 notes
  (rap 24–40, vocal 56–88), All-Rounder on the first clear. No errors.
- Not built: runs getting harder with the level (they change only by unlocks); sound for holds and slides
  beyond the tap.

## The comeback dress-up (the prep's step 3)

From the comeback prep, the trio dresses for the city's theme before going on stage (after the Initial
idea's comeback brief).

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
  - The fans won on stage are multiplied by 1 + fit × 0.5, above the city's listeners (see
    "Progression and balance"). The theme bar shows the bonus as fans, never as a percentage:
    "+150 bonus fans", and under it "full match: +300".
  - A full fit unlocks the theme's finale (flames for ROCK, sparklers for the rest).
- **The closet** (`closet.js`): the artists' character rig and its whole dress-up catalogue, 319 pieces.
  Pieces mix freely, and a slot she hasn't changed keeps her own part.
  - **The rig** (`assets/rig.js`) is the artists' Spine 4.3 export (`new rig/Export 4_3`), put in by
    `tools/make_idol_stage_rig.py`. Only Idol Stage loads it: Tour Loop and Idol Debut keep the older
    `tour-loop/assets/idol-bundle.js`. Its idles are now `idle/<mood>/idle NN`, so Idol Stage sets each
    idol's own (`IS_IDLE`, `consts.js`).
  - **Hair and clothes** (`assets/closet-art.js`, from the same script): each piece's images at the atlas's
    scale, put on the rig's template attachments, with its icon. Hair 35; tops 33, jackets 11 (their
    sleeves come with them); skirts 26, pants 4, shorts 4; shoes 24; and the accessories, one per body
    spot: hair bling 17, earrings 20, glasses 8, necklaces 11, belts 18.
  - **Make-up** needs no images: brows 40, eyeshadow 20, lips 22 (one colour on all four mouth shapes),
    cheeks 13, eye colour 8 and lashes 5 are regions of the rig's own atlas, swapped onto its `makeup/*`
    templates.
  - **The wardrobe** keeps its six buttons (hair, make-up, top, bottom, shoes, bling); a button with more
    than one slot or cut shows tabs above the cards (`IS_CLOSET_GROUPS`).
  - **Themes:** clothes by family (a theme's families in `TL_THEMES`, else `IS_CLOSET_FAMILY_TAGS`), hair by
    `IS_CLOSET_HAIR_TAGS`, make-up by the words in its name. Every theme has pieces in every main slot.
  - **Prices:** the economy plan's tiers (`IS_CLOSET_PRICE`, design/ideas/coin-economy.md): make-up 10–25,
    shoes and accessories 20–35, tops and bottoms 35–60, hair 50–80, jackets 80–120. The whole closet is
    10,445 coins. Free from the start: hair_19, hair_11, hair_05 and the graffiti top, skirt and shoes; the
    onboarding's picks are hers to keep too.
  - **Collections** (`IS_COLLECTIONS`, `IsCloset.shareSets`): every piece is in one set, shown under the
    wardrobe's seventh button, SETS (a tab each: a city's banner, a lock until it opens, a crown when done;
    the title shows the set's bar, "7/22", and what completing it gives).
    - A comeback's set (Seoul … New York, 19–24 pieces: one to three clothing families, 2–3 hairstyles and
      3–4 make-up pieces in the city's theme) opens once the city is played in any part. The results say
      so ("New set in the wardrobe!"). Until then its pieces show the city's banner and a lock instead of a
      price; a tap shakes the card and the coin pill's bubble shows the city (`IsWardrobe.locked`). So a
      city's first comeback dress-up is done from the other sets.
    - Open from the start: STREET, PARTY and DREAMY (the other clothing families and the hairstyles left),
      and the make-up palettes SWEET, GLAM and BOLD (the make-up left, by its first theme).
    - Completing a comeback's set (bought or free, `IsCloset.completeSets` after each buy; once,
      `IsSave.d.setsDone`) gives its city's finale effect and ending pose for My Show, the ones not won
      yet (`IS_SET_REWARD`), with a popup. The open sets and palettes give only their crown.
  - **Older saves:** their pieces are renamed to today's (`IsCloset.renamed`, `IS_CLOSET_RENAMED`): an
    outfit's top, bottom and shoes go to its family's; the old make-up sets are gone.

## Progression and balance

One loop: **a show → fans (more with a matching outfit) → XP and coins → levels open cities, coins buy
clothes → a better outfit match → more fans.** The numbers are in `consts.js` (`IS_REWARD`, `IS_LEVEL`),
`comebacks.js` (each comeback's `level`, `listeners` and `outfitNeed`) and `closet.js` (`IS_STYLE.fanBonus`).

- **Fans per show:** listeners × share of moves hit × (1 + outfit fit × 0.5). A perfect show gives the
  listeners; a perfect show with a full outfit match gives 1.5 times that. Every hit wins the same
  number (listeners ÷ prompts × the outfit's bonus), so the live count ends on the show's total.
- **The fan bar** (the concert's top bar, in place of a song timer): its scale is a full match's most.
  It fills pink up to the listeners (a white mark, "♥ 600" under it), then gold into the outfit's
  bonus (striped as far as this outfit reaches, "👚 +150" under it; the rest of a full match stays
  dim, and with no match the tag is grey "+0"). Each hit sends a "+29" up from the bar's tip, and the
  first gold hit pops "Outfit bonus fans!". The results show the outfit's part ("new fans (outfit +450)").
- **The fan club** (`IsSave.d.fans`): every fan won at every show, added up (replays too). A save from
  before it starts from the sum of each city's best show. Fans are never spent: they measure how popular the
  group is, and reaching a size unlocks something to make (see "The fan club and its unlocks").
- **Coins** (`IS_ECON`, `consts.js`), sized to the closet (10,445) with `tools/coin_sim.py`:
  - a show: 12, plus 1 per full 100 fans, plus 12 for each star above the best in that city **in the part
    played** (Vocal, Dance, Rap and Mix each pay their own stars, once: 7 cities × 4 parts × 3 stars = 1,008);
  - a Training run: 14 times its share of hits (about 12), whatever room, plus the level coins above;
  - practice coins (below).
  An average player (85% hits, half a theme match, a show then two runs) makes about 18 coins a minute
  either way: about 13% of the closet after an hour, a quarter after two, all of it after about 10 hours
  (4–6 weeks of 15–20 minute days). The wardrobe is the only place to spend them.
- **XP:** 1 per 10 fans, plus 25 for each new star in a city (stars above its best, so only once).
  Lessons give 10 XP per new lesson star. Replays pay in full, apart from the star bonus.
- **Practice coins:** 15 per new song star (Melody Keys), 5 per new move star (lessons, Studio), once
  each: at most 285 (135 over the three songs, 150 over the ten moves), a second way to earn besides the tour.
- **Levels:** XP from level L to L+1 is 100 + 50 × (L − 1).

  | Level | 1→2 | 2→3 | 3→4 | 4→5 | 5→6 | 6→7 | 7→8 | 8→9 | 9→10 |
  |---|---|---|---|---|---|---|---|---|---|
  | XP | 100 | 150 | 200 | 250 | 300 | 350 | 400 | 450 | 500 |
  | Total XP | 100 | 250 | 450 | 700 | 1000 | 1350 | 1750 | 2200 | 2700 |

- **What is locked by what.** Only cities need a level. Clothes need only coins, and lessons open with
  the cities.

  | City | Needs level | Also needs | Listeners | Max fans with a full match | Coins, perfect show (no / full match) + 12 per new star in the part | XP, perfect show (no / full match) + new stars |
  |---|---|---|---|---|---|---|
  | Seoul | 1 | First Steps lesson | 600 | 900 | 18 / 21 | 60 / 90 + 75 |
  | Tokyo | 2 | Seoul played, Swirls lesson | 900 | 1350 | 21 / 25 | 90 / 135 + 75 |
  | Shanghai | 3 | Tokyo played, Twirls lesson | 1200 | 1800 | 24 / 30 | 120 / 180 + 75 |
  | Sydney | 4 | Shanghai played | 1500 | 2250 | 27 / 34 | 150 / 225 + 75 |
  | Paris | 5 | Sydney played | 1900 | 2850 | 31 / 40 | 190 / 285 + 75 |
  | London | 7 | Paris played | 2400 | 3600 | 36 / 48 | 240 / 360 + 75 |
  | New York | 8 | London played | 3000 | 4500 | 42 / 57 | 300 / 450 + 75 |

  Swirls opens after Seoul and Twirls after Tokyo.
- **The expected path** for an average player (about 85% of moves hit, half an outfit match, about 2.5
  stars, so about the listeners in fans): the onboarding leaves 30 XP. Then Seoul gives level 2, Tokyo
  level 3, Shanghai level 4, Sydney level 5 and Paris level 6. London (level 7) and New York (level 8)
  each take about one or two replays, or a better outfit. A full match pays 50% more XP and more coins.
- **Coins over the tour:** 100 at the start; see Coins above for the pace against the 10,445 closet.
- **On screen:**
  - The level pills (hub and map) show an XP bar.
  - A locked pin shows its level ("Lv 7"), and its card says "Reach Lv 7" with the bar.
  - The card shows the most a show there can win: "up to 900 fans", "up to 57 coins" (the stars still to win in the part included), and "★ outfit =
    more fans!".
  - After a show that levels up, a level-up popup names the cities it opened.
- **Coins on screen** (`wallet.js`):
  - The hub and the map have a coin pill; the wardrobe's is the same. Fans are not a pill: they live on
    the fan club card (below).
  - Tapping a coin pill opens a picture explainer: Dance a show → Win fans → Get coins → Buy clothes,
    "Every ♥100 new fans = 5 coins", and "Fans are never spent".
  - The results show the new fans and the coins as separate rewards, then the fan club line.
  - Back in the hub or on the map, the pill counts the show's coins up, with "+30".
  - A piece that costs too much shakes its price and the coin pill, and a bubble under the pill says
    "Need 10 more! Win fans at concerts".

## The fan club and its unlocks (fandom.js)

Fans add up and are never spent. The fan club's size is the group's popularity, and each size unlocks
something to make (`IS_FAN_UNLOCKS`):

| Fans | Unlock | What it does |
|---|---|---|
| 500 | Fandom name | Two words (Honey + lights) and a colour. The concert's lines use it ("The Honeylights are waiting…", "Hi, Honeylights!"), and the hub card calls the fans by it. |
| 1,500 | Light stick | A shape (heart, star, round, moon, crown, bunny) and a glow colour (the rainbow too). Every won fan in the concert crowd waves it. |
| 4,000 | Poster maker | A sticker book: up to 3 posters, each a paper, up to 12 stickers (the charms, the girls' faces, the fandom badge, the light stick) and words. Tap a sticker to stick it on, drag it about, drag it off the poster to peel it away; a tapped one gets turn, bigger, smaller and bin. The posters hang in the lounge (the star panel, the window, the balcony: `IS_POSTER.spots`, on `#bgDeco`, which moves with the room's camera), and fans hold them up over the crowd once a quarter of it is won. |
| 8,000 | Fan T-shirt | A colour, a back print (a shape, or the fandom's name and 07) and a style (plain, stripe, raglan, dots). Every won fan in the concert crowd wears it (seen from behind). |

On the expected path these land after Seoul, Tokyo, Sydney and London.

- **The hub card** (bottom left): the club size, called by the fandom name once made; a bar to the
  next unlock, with its icon and "Light stick at 1,500"; "NEW!" while an unlock waits to be made.
  Tapping it opens the club road: every unlock as reached, next (with its bar) or locked, with
  "Make it!" or "Edit".
- **Reaching an unlock:** back in the hub, after the count-up, an "UNLOCKED!" popup offers "Let's make
  it!" or "Later". A hint bubble over the card waits until it is made.
- **The makers** (phase `fanMake`) reuse the onboarding's panel, tabs, cards and dice: a big preview on
  the left, choices on the right, Done back to the hub. The choices are saved in `IsSave.d.fandom`. A save
  from the fan banners and the deluxe stick gets its banner as its first poster (the colour its paper, the
  slogan its words); the deluxe shapes and glow are the light stick's now.
- **The results** show "Fan club 3,600", a bar filling from before the show to now, what is next with
  "400 to go", and a chip for each unlock the show crossed.
- The onboarding's audition concert uses none of these.

## "What next" hints (hints.js)

Gentle hints so the player doesn't have to remember what to do next. A small bubble with an arrow points
at the button to press. It never blocks anything: taps go through it, it fades in after a moment, and
it goes as soon as its reason is gone. One at a time, the first that applies:

**Wordless first.** Kids of 6–8 follow pictures and demonstrations, not text (market-fit table stake 3).
Every bubble leads with a **picture strip** (`isHintPics`): icons with arrows, the next city's photo, a
lesson's swipes, the level star with its number, "the show" (a spotlight on a dark disc, `isShowPic`).
The words stay, small, under it, for readers and parents. If the hint has shown for 2.5 s untouched,
the **hint hand taps its button** (`IS_HINT.handSec`).

- **Hub:**
  - A lesson is open and not tried yet: at Training, "New training: Swirls! ✨" ("Learn your first
    moves here!" before any).
  - A city is open and not played yet: at World Tour, "Go on your first concert! ♪" (then "Tokyo is
    waiting for you! ✈").
  - The next city needs a level: at World Tour, "Play a concert again to reach Lv 7 ★".
- **Map:**
  - The next city needs a lesson: at Training, "Learn Swirls to fly to Tokyo".
  - The next city is open: at its pin, "Tap Tokyo to start!".
  - The next city needs a level: at the level pill.
  - With the next city's card open, the hint goes under the card's Training or "Prepare for concert"
    button instead.
- **Training picker:** a lesson not tried yet glows with a gold ring next to its NEW tag (no bubble, so
  the cards stay readable).

No hints during the onboarding (it leads the way itself), a close-up, the hub's songs, or a popup.

## Milestone 4: the hub, life and interactions

The page opens here, in the lounge where the three spend their downtime. Concerts, Training, the map
and the wardrobe all have a way home to it.

Under the level pill, **each part's level** (Vocal, Dance, Rap: its icon, Lv N and a thin bar to the
next level), a small row for show only (no tap).
On 4:3 screens the Shop button shows as its icon only, so the bar fits.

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
- **Top bar:** World Tour (the main button), Training, Wardrobe, Songs, the level, the coin pill, and the
  settings gear (Music and Sound FX on or off, saved).
- **Songs** (a jukebox). The girls line up on the rug and dance to the picked song: a learned move per
  8-beat phrase, timed to the beat, with confetti every two phrases. Stop sends them back to their day.
  A karaoke bar at the bottom (`lyrics.js`) shows original sing-along lyrics: a line a phrase, each word
  filling gold as it is sung (its share of the line by syllables), the next line under it, looping with
  the song. Lyrics and timing are in `IS_LYRICS`.
- **Wardrobe** (`wardrobe.js`, Tour Loop's style screen, forked). The closet's six categories and their tabs, just for
  dressing the girls up at home; no theme shows here. A piece is bought once with coins, then is free
  for all three; with too few coins, the price shakes. Looks are kept, so a look put together at home
  still counts at the next comeback.

There is no food anywhere. Tuning is in `IS_HUB`, `IS_LIFE`, `IS_LIFE_CLIPS`, `IS_MOOD` and `IS_CLOSEUP`.

## Milestone 5: the first-time onboarding (the player's debut)

A new save opens on the onboarding, not the hub (`onboard.js`; its current step is saved, so a reload
resumes there). It reuses the Idol Debut prototype's screens (markup and CSS in `onboard.css`, tables
in `onboard-data.js`, art copied to `onboard/assets/`) and Idol Stage's own training and concert.
A **♫ music button** sits bottom-left through every step (over popups too) and turns the music off
and on (the same setting as the hub gear's Music); it goes away once the onboarding is done.

1. **Create your idol.** Laid out and drawn as the wardrobe (its room, category buttons, panel, cards
   and camera). Categories: hair, eyes (3: the rig's eye skins), top, bottom, shoes (4 each), and likes and
   dislikes (3 likes, 2 dislikes, Idol Debut's topics). She starts with a random name from a list of 12; the name pill opens the list, with a
   dice for a surprise. The categories go in order: Next opens the next one (the ones not reached yet are
   locked), and any reached one can be reopened. From likes, Next shows the name list once (her random name is already picked, so one tap on it keeps it), then goes on to training. She is the rig's **Mina slot**: her look is
   `IsSave.d.looks.mina` (with a new `eyes` field), and her name replaces Mina's everywhere. The pieces
   she debuts in are hers to keep in the wardrobe.
2. **Training: a taste of each position**, her alone (`IS_OB_TASTES`), so she has tried all three before
   she chooses. **Dance**: a Training Dance room run of ←→, ↓↓, ↑↑ mixed (no tracing,
   no lesson HUD); the hint hand swipes along each move's arrows until 2 of it are hit
   (`IS_RANK.handHits`); 3 phrases, 6 swipes (`IS_OB_TASTE.beats`); at its end all three are
   learned (a star each). **Vocal** and **Rap** (the hint hand taps the first 3 notes,
   `IS_KEYS.teachHits`): short Training room runs (`IsKeys.start` with `solo` and `onDone`; 3 lines of
   Mirror Mirror, about 20 s each, rank 1 notes). The tastes give no rank points, XP or coins: each
   popup shows the Rookie title of that position (its badge) and that's all. Each popup says what
   the next one is ("Singers tap the words! Try it!"). The step is saved as `training.<taste>`, so a
   reload resumes at that taste. Then **"Which one felt like you?"**, a tile per position. The pick is
   `IsSave.d.me.role`, and the map card's part starts on it.
3. **Audition**, in the picked position only. A Mix in the first minutes would be too much, so it is one
   role. A short solo concert (48 beats of Mirror Mirror, about 26 s) in front of three judges (Idol
   Debut's silhouettes), who react to her hits. Vocal and Rap play their whole stretch as the tiles or
   rings they just tried (`IsConcert` `position` with `onDone`). Under 35% hit means "So close!", a tip
   for that position (`IS_OB_RETRY`) and a retry. Nothing is saved for it (no city, no rewards). The fan bar has no outfit-bonus part (the
   concert's `opts.plainBar`) and there is no crowd on stage, only the judges (`opts.noCrowd`).
4. **Meet the group.** In the lounge, Luna and then Sora walk in, each with her bio card ("Hi Lily,
   I'm Luna!", likes they share are marked). Then the line-up, with the player's girl as LEADER.
5. **Group name** (two words) and **logo** (lettering, colour, charm), each with a dice.
6. A debut popup with the logo, then the hub. The logo sits in the hub's bottom-left corner, and the
   group's name is on the concert's killing-part banner and final cheer.

A save from before the onboarding that has learned moves skips it (the girl keeps the name Mina).
Tuning is in `onboard-data.js` (`IS_OB_*`).

## The tour's rewards, My Show and the albums (`rewards.js`, `myshow.js`, `albums.js`)

The tour gives; My Show creates (`design/gdd/creative-showcase.md`). Nothing here gives fans, coins or XP.

- **Rewards.** A city's best stars grant its assets (`IS_ASSET_TIERS`, `isAssetIds` in `comebacks.js`):
  - ★: its song (a shared song only once) and its stage;
  - ★★: its effect (each comeback's `effect`) and its ending pose;
  - ★★★: its trophy.

  `IsSave.completeConcert` grants the missing ones, and the results show them as chips ("New for My Show!").
  The map card shows each tier's chips, ticked when owned. An older save gets its assets from its
  cities' stars on load. Saved in `IsSave.d.assets`; they are never spent.
- **My Show** (`myshow.js`): a stage of your own, opened once a concert has given a song. The hub's pink
  button opens the **setup**, like dressing a girl: the stage lit and still, the girls on their spots in
  their start poses, the chosen song playing as a loop. A dock of picture tabs runs down the right edge
  (`#msDock`); each opens a tray (`#msTray`):
  - **Song:** each owned song, heard at once.
  - **Stage:** the city's stage room (its backdrop, `tour-loop/assets/stage/<id>.webp`, `IsStage.setRoom`) with
    its formation and poses (the girls step onto their new spots); or the house stage.
  - **Effects:** pick up to 3 (`IS_MYSHOW.effects`; numbered in the order picked; tap again to drop one, a
    fourth drops the oldest). Each fires when picked, to try it.
  - **Outfits:** the girl, the category, then the pieces the closet owns (no buying here).
  - 🎲 a Quick look (song, stage, effects at random; each effect fires to show it); ⭐ Save the setup (6 at
    most; when full, pick one to replace). Saved shows keep their effects and how they were last played
    (`IsSave.d.shows`; one saved before several effects has `effect`, still read).

  **▶ Showtime** (bottom left) asks how to play it: **Watch**, or a part: Vocal, Dance, Rap (at your rank's
  inputs) or Mix once it's open. The show then starts from the walk-in; nothing is won (the concert's
  `onDone` path with `myShow.position`). Its effects fire by themselves in turn every 4 phrases, at the
  killing part and at the end. **Watching**, the 🎉 tab opens the live tray: Confetti, each picked effect
  (each with a 1.5 s cooldown ring) and Lyrics on/off. A show ends on "What a show!" (a part's stars) with
  Again or Set up. ↩ (top left) goes back to the setup during a show; ⌂ in the setup goes to the hub.
- **Albums.** (No button in the prototype for now; `__game.albums()` opens them.) Every comeback played, with its stars and trophy. Tapping one opens
  its comeback prep, to replay it. Below them are the saved shows: tap to open one in the builder, or
  "+" for a new show.
- **Not built yet (the GDD's later parts):** the poster booth, hub decoration slots, my routine.

## The Shop (real-money purchases, `shop.js`)

A **🛍️ Shop** button in the hub and on the tour map (beside Home and Training), and a green **+** on every coin pill (hub, map, wardrobe; opens the Coins tab). Four tabs:

| Tab | What it sells | Price (placeholder) |
|---|---|---|
| **Looks** | 6 **theme packs** (the 8 priciest closet pieces of one theme, not in any city set); 2 **star packs** (Diva Superstar, Y2K Icon), whose pieces are sold only here and **suit every theme** (`it.allTheme`: they count as a theme match on any stage) | $1.99 / $4.99 |
| **Show** | 3 **show packs** (Neon Night, Candy Pop, Galaxy): a My Show stage (a city's room re-lit by a CSS filter, `tint`) and its effect | $1.99 |
| **Coins** | 500 / 1,200 / 3,000 / 7,000 coins (can be bought again) | $0.99–$9.99 |
| **Cities** | **London** and **New York** (`IS_SHOP_CITIES`) are locked on the map until bought, alone or both as "World Star Tour". Once bought, a city follows the normal map rules (play the city before it first). | $2.99 / $4.99 |

- **Every purchase passes a parent gate** ("Grown-ups only": tap three numbers given as words; a wrong tap
  asks a new question), then a store sheet. **Prototype: no real payment is taken**: "Buy" grants the goods.
- Saved in `IsSave.d.iap` (product ids); goods go into `owned` (closet pieces), `assets` (`stage:show_x`,
  `effect:show_x`) or `coins`. A star pack's piece is hidden in the wardrobe until bought and is never a gift.
- The city sets changed to make room for the star packs: New York is now mermaid + neon, Party is newspaper + zebra.
- Not built: **props** for My Show (they need art and a placement system), real store billing, restore purchases.

## Adding a comeback (content only, no code)

A comeback is one entry in `IS_COMEBACKS` (`comebacks.js`); the map, prep, concert, dress-up and save
all read it. Its fields are documented above the list. Where it goes in the list is where it sits on the
route.

**With an existing song**, it's the entry alone:
1. Copy an entry, give it a new `id` and `name`, and put it where it belongs on the route. `level` must
   not be lower than the entry before it.
2. Set:
   - `song`, `vibe` (a theme) and `outfitNeed`;
   - `listeners` (see "Progression and balance");
   - the pin (`at`, `tag`) and `banner`: a picture at `tour-loop/assets/city/<banner>.webp`;
   - `backdrop` (optional): its stage room at `tour-loop/assets/stage/<backdrop>.webp`, 1600x900 with the round
     platform where the others have it (floor y about 555-730, `IS_FLOOR`); it is also the My Show stage it gives.
     Without one it plays on the house stage;
   - `effect`, its reward for My Show: a name, an icon, the stage effects (`IS_SHOW_FX`) and confetti colours.
3. Set `stage`: `{}` for the house style, or a formation, a clip per move, camera takes and poses,
   picked from the rig's clips.
4. Open `idol-stage.html?map`, then `?prep=<id>` and `?concert=<id>&autoplay`.

**With a new song**, three more things first:
1. Its audio in tour-loop's music bundle (`tools/make_loop_music.py`).
2. Its `TL_SONGS` entry (bpm, beats, bundle key).
3. Its lyrics in `IS_LYRICS` (`lyrics.js`), and its one part in `IS_SONG_PARTS`: `lines` [0, the
   number of lyric lines], `key: true` (it opens the concert), and `chorus`, the line ranges the crowd sings at 3★.

**The content check** (`IsContent`) runs at every load. Anything a comeback names that doesn't exist
shows as a red strip at the top of the page, in the console, and in `__game.errors`, so headless runs
fail on it too. It checks:
- ids;
- themes, songs and their audio;
- song-part lines against the lyrics;
- lessons;
- camera takes;
- formations;
- moves;
- every animation name against the rig;
- that each banner picture loads.

## Files

| file | what |
|---|---|
| `consts.js` | moves → clips, the director (`IS_DIRECTOR`), the show's lines (`IS_LINES`), every tuning value |
| `comebacks.js` | the content: every comeback (`IS_COMEBACKS`, read as `IS_CITIES`: city, song, theme, crowd, unlock, stage) and the songs' parts (`IS_SONG_PARTS`); `IsContent`, the content check at boot |
| `shop.js` | the Shop: products (`IS_SHOP_*`), the parent gate, the store sheet, the grants (`IsShop`); `isPlace(id)` finds a city or a shop show pack |
| `save.js` | `IsSave`, key `kpopIdolStage.v1` |
| `audio.js` | Tour Loop's `TlAudio`, forked: same name (the shared `TlUI` calls it), mute settings from `IsSave`, concert sfx |
| `chart.js` | `IsChart.build`: seeded prompts from the city and the learned moves |
| `stagecam.js` | `IsStage`: formation, the camera director (`IS_TAKES`), the room and LED-screen framing |
| `swipe.js` | `IsSwipe`: pointer input, guides, trails, the shared swipe rules (`judge`) |
| `trace.js` | `IsTrace`: Training's tracing pad, the swipe's tracks with numbered dots, the fill and the pacing heart |
| `crowd.js` | `IsCrowd`: listener silhouettes that light up as fans |
| `react.js` | `IsReact`: she does what I do. Each judged input plays a short reaction on the player's character over her loop (track 1 the body, track 2 the mouth): Dance the move's key pose, Vocal a singing gesture and the mouth (a hold raises her arm until let go), Rap a fist pump or a point. Wired into the Training rooms and lessons and the Vocal and Rap rooms; the concert keeps its own hit pose for now (`design/ideas/character-response.md`) |
| `concert.js` | `IsConcert`: the phase machine intro → ready → lights → play → finale → outro → results |
| `training.js` | `IsTrain`: Training, the picker and a lesson's trace → on the beat → learned steps |
| `world.js` | `IS_LAND`, `IS_SEAS`: the map's coastlines, data only |
| `map.js` | `IsMap`: the world map, pins, a city's card, the flight |
| `life.js` | `IsLife`: the hub girls' spots, activities, walks and chats |
| `closeup.js` | `IsCloseup`: the close-up camera, its high five, hand heart and poses |
| `wallet.js` | `IsWallet`: the coin pills, their explainer, count-ups, the "need more coins" hint |
| `fandom.js` | `IsFandom`: the fan club unlocks, the hub card, the club road, the makers, the concert's look |
| `fandom.css` | the fan club card, road, makers, light sticks, posters, T-shirts, the lounge's posters and the crowd's |
| `lyrics.js` | `IS_LYRICS`, `IsKaraoke`: the songs' lyrics and the karaoke line (the hub's jukebox, and the concert's learned parts) |
| `keys.js` | `IsKeys`: Melody Keys, learning a whole song by tapping its words on three keys (prep and Training's Songs shelf); `drawTiles` also draws the concert's vocal sections |
| `ranks.js` | `IsRank`: the ranks prototype, the levels (`IS_LEVEL_RUNS`), titles and unlocks per position (`IS_RANKS`), the taught kit, the city locks by rank, the badges, bars, level track and run end; a new input's first-run freeze (`IS_NEW_INPUT`, `introBubble`) |
| `track.css` | the level bar's tags, the level track, the run end's level-up, a new input's bubble in a run |
| `pads.js` | `IsPad`: the Vocal tiles (taps, holds, slides) and the Rap beat rings (doubles, chains), shared by the rooms and the concert: notes, input, drawing |
| `sections.js` | `IsSections`: the concert's position (Vocal or Rap over the whole song, or Mix's switching sections), the switch's cue |
| `prep.js` | `IsPrep`: the comeback prep board, song → dance → dress up → on stage |
| `hub.js` | `IsHub`: the lounge, its camera, top bar, settings and the jukebox |
| `closet.js` | `IsCloset`: every piece and its themes and price, putting a look on the rig, icons, the theme fit |
| `assets/rig.js`, `assets/closet-art.js` | generated by `tools/make_idol_stage_rig.py`: the artists' rig (`TL_IDOL_RAW`) and the hair and clothes art (`IS_CLOSET_ART`) |
| `wardrobe.js` | `IsWardrobe`: Tour Loop's style screen, forked: dressing up at home, and the comeback |
| `onboard-data.js` | the onboarding's tables (`IS_OB_*`) and the logo, like and bio-card HTML |
| `onboard.js` | `IsOnboard`: the first-time onboarding, create → training (Dance, Vocal, Rap tastes, then the pick) → audition → members → name → logo |
| `onboard.css` | the onboarding's screens (Idol Debut's CSS, ported) |
| `rewards.js` | `IsRewards`: the tour's assets as pictures (results, map card, builder) |
| `myshow.js`, `myshow.css` | `IsMyShow`: My Show's live stage: the dock and its trays, Quick show, Watch and direct's cues, playing a part, saved shows (the CSS also styles the rewards and albums) |
| `albums.js` | `IsAlbums`: the hub's albums, the played comebacks and saved shows |
| `hints.js` | `IsHint`: the "what next" hint bubbles on the hub and map |
| `debug.js` | `IsDebug`: the in-game debug panel |
| `fonts.css`, `fonts/` | the type: Fredoka (real bold weights) for all text, Lilita One for the big headlines; embedded in `fonts.css` so the page works from a file and as one file (both SIL OFL, licences in `fonts/`) |
| `teachhands.js` | `IsTeachHands`: the concert's teaching hint, a hand on each arrow (`hint_hand.png`, mirrored for the left) |
| `main.js` | boot, URL switches, frame loop, `window.__game` |

Shared, loaded unchanged from `../tour-loop/`: `consts.js`, `rules.js`, `idols.js`, `ui.js`, `fx.js`, `showfx.js`,
`ms/consts.js` (the clip names and the band's lineup), and the asset bundles. Tour Loop itself is not
modified.

## Test switches

`?reset` · `?onboard` (a fresh save, the onboarding from the start) · `?onboard=audition` (one step, the save kept; also `training.vocal`, `training.rap`, `training.pick`) · `?concert=tokyo` (straight on stage, no dress-up) · `?map` · `?wardrobe` · `?comeback=tokyo` · `?training` · `?lesson=basics` (straight into a lesson, even a locked one) ·
`?learned=all` · `?autoplay` / `?autoplay=0.3` (leaves that share of the timed prompts unswiped; a lesson too) ·
`?speed=2` · `?level=N` · `?coins=N` · `?timer` (headless runs, where animation frames stall) ·
`?onehand` (one-hand debug mode, this visit only) · `?prep=tokyo` (the comeback prep) ·
`?keys=hearts` (Melody Keys on a whole song) · `?nosections` (the concert without line distribution) · `?noranks` (the old flow without the ranks prototype) · `?rank=2` (every position at that rank, its inputs taught) · `?rank=vocal:2` (one position) · `?lv=rap:5` (a level, endless ones too: `?lv=vocal:47`; its new inputs still to learn) · `?concert=seoul&position=rap` (a concert as vocal, dance, rap or mix) · `?songs=1` (every song at that many stars; 0 forgets) ·
`?shop` / `?shop=looks|show|coins|cities` (the Shop over the hub) · `?assets=all` (every city's rewards) · `?myshow` (its setup) · `?myshow=watch` / `?myshow=vocal|dance|rap|mix` (a Quick look, started in that mode). Hooks: `__game.showtime(mode)`, `__game.cue('confetti' | 'fx:<city>' | 'lyrics')`.

**Debug panel.** The ` key opens it (there is no button on screen):
- **One hand counts for both:** for testing with a mouse, one swipe on either side completes a
  two-handed move. It is remembered on that browser, and a "DEBUG · one hand" badge shows while
  it is on.
- **All moves learned:** every move, swirls too. Off means nothing is learned, as on a fresh save.
- **All lessons open:** every Training lesson, without playing their cities (this visit only).
- **All cities open:** every city on the map, whatever was played or learned (this visit only).
- **City:** jump to any city's concert.
- **All songs learned:** every part of every song at one star. Off forgets them.
- **Hub**, **World map**, **Comeback prep**, **Comeback dress-up**, **Training** and **Restart concert.**
- **+1 level**: XP to the start of the next level, to test the city locks.
- **Onboarding from the start** (the save kept), and **Skip the onboarding** while in it.
- **Reset game**: wipes the save (tap it twice) and reloads; a fresh start, like `?reset`.

From the browser console, `__game.oneHand(true)` does the same as the first option.

`window.__game.state()` returns the concert's phase, beat, combo, hits, misses, fans and outcome. In
Training it returns `lesson:<step>`, the move, how far each track is traced, the prompts' states, the on-the-beat hits and
the learned moves. On the map it returns `map:<phase>`, the open card, where the plane is, the camera,
the flight's progress and the open cities. `__game.map('tokyo')` opens the map with that card, and
`__game.fly('tokyo')` flies there. In the hub it returns `hub`, `hub:closeup` or `hub:song`, each
girl's mode, activity, spot and clip, the close-up and the bonds. `__game.hub()` goes home and
`__game.closeup(1)` opens a girl's close-up. `__game.tap('#prConcert')` taps an element through `elementFromPoint`, as a finger would.
On the prep it returns `prep`, the city, its song, whether it is open, the part and move stars and
Studio's moves; in Melody Keys `keys:<phase>`, the part, the beat, the tiles and hits and the result.
`__game.prep('tokyo')` and `__game.keys('hearts')` open them, and `__game.press(0.5, 0.8)`
presses the stage at a share of its size (Melody Keys' keys).
In My Show, `state()` adds `myshow` (the run, the builder's show, the saved count, the cues). `__game.myshow(k)`
opens the builder (with saved show k), `__game.quickShow('watch')` starts a Quick show, `__game.cue('confetti')`
uses a cue and `__game.albums()` opens the albums.
`__game.errors` holds the page errors.

**Headless gotchas.** The screenshot pass resizes the window, and that clears every canvas. To capture
the guides, copy `#swipeCv` into an `<img>` before the capture. CSS transitions don't run in the
`--dump-dom` pass, so the map's card and the close-up's action bar stay off screen there: call `__game.fly` or
`IsCloseup.highFive()` instead of tapping them. Spine's clock doesn't run in a screenshot either, so a
shot shows the start of a clip's mix unless the track's `mixDuration` is set to 0 first. Where
the AudioContext doesn't run (headless), the concert and Training both run the song clock on their
own timer.
