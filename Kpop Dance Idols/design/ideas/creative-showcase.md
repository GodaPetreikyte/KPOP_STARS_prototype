# The tour gives, My Show creates, the hub shows it off

> From the team's direction on the loop revamp, 2026-12-15 ("the concert tour is the main game; completing a concert gives assets you use in your own set list; a poster booth as a fan unlock beside the light stick; your group poster shown off in a decoratable hub"). Builds on `comeback-seasons.md` (it becomes that doc's between-drops layer) and `loop-revamp-2026-12-15.md`.
> Audience: 6–12 (`design/audience.md`). Pillars: **"I am the idol"**, now also the idol's director, stylist and fan; **immersive and interactive**, with roleplay. The market-fit report found Toca kids stage pretend concerts with nothing to play. This gives them both: the real show on tour, and the pretend show at home.

## The player's moment
Tokyo is done with 3 stars. The results show what she won, in pictures: the Tokyo song, the neon stage, a rainbow confetti and the Tokyo ending pose. Back home she opens **My Show** and builds her own concert:
1. **Songs:** the Seoul song, then the Tokyo song.
2. **Stage:** the neon stage with the rainbow confetti.
3. **Looks:** the three in the looks she put together.
4. **Moves:** for the chorus, her own routine.

She taps **Watch** and directs her idols live: a tap for confetti, a tap to put Luna in the spotlight, the crowd waving her own heart light sticks. Then she makes a group poster: the three in the Tokyo ending pose under neon, with heart stickers. She hangs it in the big frame over the sofa. Later, one of the girls stops at the poster, points at it and giggles.

## Three parts, one loop
```
 TOUR (main game)           MY SHOW (create)              THE HUB (show off and roleplay)
 a concert -> rewards   ->  build a show from what     ->  hang posters, stand light sticks,
 shown on the card          you own; watch & direct,       shelve trophies and albums;
 before you play            or perform it; poster booth    the girls live with it, rehearse
        ^                                                   your shows, ask for new ones
        +---------------- wishes and requests send you back on tour ---------+
```
**The tour is the only place new things come from.** My Show and the hub only use what the tour gave,
so the main game stays the main game, and every concert makes the creative side bigger.

## Rules

### 1. The tour gives assets
Every concert's card shows, in pictures, exactly what it gives. Nothing is random.

| Earned by | Gives (for My Show, the poster booth and the hub) |
|---|---|
| Finishing the concert (any stars) | The city's **song** and its **stage set** (backdrop, formation) |
| 2 stars | The city's **effect** (a confetti colour, a light show, an LED visual) |
| 3 stars | The city's **ending pose** (for posters and show endings) and its **first-win trophy** (for the hub) |
| Learning moves (Training, Studio) | The **moves** for routines |
| Coins (wardrobe) | **Looks**, as today |
| Fan club sizes | **Light sticks, banners, the poster booth**, and more parts for each (see 3) |

Replaying a city for more stars is the way to finish its set. That links mastery to creativity.

### 2. My Show (the set-list mode)
- **When it opens:** after the first concert (Seoul). It's a big button in the hub.
- **Building a show,** in picture steps (the fan makers' panel, cards and dice):
  1. **Songs:** 1 to 3 owned songs (the set list).
  2. **Stage:** an owned stage set, plus an effect and the light sticks.
  3. **Looks:** the wardrobe.
  4. **Moves:** "the city's dance" (one tap), or **my routine**: pick a move for each 8-beat phrase from the moves learned.
- **Quick show:** the dice fills every step from what you own, so a 6-year-old gets a show in one tap.
- **Two ways to show it:**
  - **Watch and direct (roleplay).** The girls perform the show and the camera directs itself (`stagecam.js`). The child taps big picture buttons to cue confetti, switch the camera, spotlight a girl, or make the crowd cheer. No score, no fail.
  - **Perform (rhythm).** Play your own show with the concert's swipes. You get a timing word and an end pose, but **no fans, coins or XP**, so My Show never becomes a better way to grind than the tour. A fan request (see `comeback-seasons.md`) can ask for a show, and doing it gives that request's reward.
- **Saved shows** go on the shelf with their poster as the cover. Replay them at any time, alone or as a duet.

### 3. Fan unlocks: the fan club makes things
The existing road (fandom name 500, light stick 1,500, banners 4,000, deluxe stick 8,000) gains:
- **Group poster booth at 2,500** (between Tokyo and Sydney on the expected path):
  - **Background:** any owned stage set.
  - **Poses:** any owned pose, including the ending-fairy poses and every city's ending pose.
  - **Looks:** any owned look.
  - **Group logo:** a shape and the fandom colour. Text is optional, so it can be made without reading.
  - **Stickers:** hearts, stars, your light sticks.
  - Posters are saved as choices, not pictures, so they stay small. Saving a picture to the device is only possible behind the parent gate.
- **The light stick grows with the tour.** Some cities give a light-stick part (a Tokyo charm, a Paris bow) for the existing maker, so each city leaves its mark on your fandom.

### 4. The hub becomes your showcase (decoration by slots)
- **No free placement.** The hub has fixed decoration slots. A slot shows a soft "+" outline; tap it and pick from what you own. Big targets, no dragging precision (the market-fit floors: about 2 cm or more).
- **The slots:**
  - **Poster frames** (2–3 on the walls): your group posters.
  - **The trophy shelf:** first-win trophies, Encore medals.
  - **The light-stick stand:** your sticks.
  - **The album shelf:** your comebacks and saved shows.
  - **The room theme:** wallpaper, rug, sofa colour. These are earned on tour, come as the monthly gift, or come in decor packs.
- **The girls live with it (roleplay):**
  - They stop at a poster and react ("That's us!").
  - They pick up a light stick and wave it while humming.
  - On the rug they rehearse one of your saved shows, reusing the jukebox's dance-to-the-song code.
  - Their wishes (`comeback-seasons.md`, rule 14) ask for things you can make: a poster in the Paris pose, a show with the Tokyo song.

## Needs from existing systems
| Area | Change | Files | Size |
|---|---|---|---|
| Rewards | A reward table per city and star tier; the card and results show it in pictures; `IsSave.d.owned` | `consts.js`, `map.js`, `concert.js`, `save.js` | S |
| My Show builder | Picture steps on the fan makers' panel; my routine as a phrase picker feeding `chart.js` | new `myshow.js`, `fandom.js` panel, `chart.js` | M |
| Watch and direct | The concert in a no-score mode with cue buttons; the stage and effects from the show's choices | `concert.js`, `stagecam.js`, `crowd.js` | M |
| Perform | The concert with a custom set list and no rewards | `concert.js`, `chart.js` | S |
| Poster booth | A fan unlock and its maker: background, three posed girls, logo, stickers; saved as choices | `fandom.js`, `IS_FAN_UNLOCKS` | M |
| Hub decoration | Decoration slots as room layers with hit areas; owned-item pickers | `hub.js`, `consts.js` (`IS_HUB.decor`), `idol-stage.html` | M |
| Roleplay | New life actions: look at a poster, wave a stick, rehearse a saved show | `life.js`, `IS_LIFE_CLIPS` | S–M |

## Money (the team's frame: fixed-price packs behind the parent gate)
- **Comeback packs** now also sell creative value: a new song, stage, effect and pose for My Show and posters.
- **Decor packs** (room themes, frame styles, sticker sets) are a cheap kind of pack that's mostly light art. They fit months without a new song.
- **What kids see:** owned things only, plus calm locked outlines with no price. Prices live only in the parent corner.

## Risks for this audience
- **Splitting attention from the tour:** new things come only from the tour, and My Show gives no fans, coins or XP.
- **Too many choices for 6-year-olds:** a dice at every step and a one-tap Quick show; My Show opens only after the first concert.
- **The cost of decorating:** fixed slots, not free placement (the reason the earlier brainstorm cut direction B's decoration screen).
- **A cluttered hub:** few slots, and the room stays readable for the girls' life.
- **Rig limits:** posing three girls in the poster booth uses the rig's pose clips. Poses it doesn't have aren't offered.

## Playtest questions
1. After a concert, do kids go to My Show on their own? Do they Watch or Perform more?
2. In Watch and direct, do kids feel they're putting on a show ("I am the idol's director"), or are they bored without a score?
3. Do kids replay a city to finish its set (the 2★ and 3★ assets)?
4. Do kids make more than one poster, and do they change what hangs in the hub?
5. Do the girls' reactions to the decor get noticed ("she's looking at our poster!")?
