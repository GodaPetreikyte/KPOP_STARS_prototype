# Loop lenses: layers, seed prompts, scoring

## The four layers

| Layer | Time | Question | In Idol Stage today (check the README) |
|---|---|---|---|
| **Core** | seconds | What do the hands do, and what answers them? | Swipe the move on the beat → the idol strikes the pose, fans light up |
| **Session** | 1–10 min | What is one sitting, and how does it end? | Prep (song, dance, outfit) → concert → results |
| **Meta** | days | Why come back tomorrow, and what grows? | Map cities, levels, coins → clothes, fan club unlocks, move and song stars |
| **Live** | weeks | What is new next month, and what does it cost to make? | Nothing yet: 7 fixed cities |

| **Between drops** | the weeks after a drop is done | What does a player who finished everything new do today, and why is it different from yesterday? | Replays only: the same shows for better stars |

For each layer, note: the action, the reward, what changes next time, and the weak link (cite a review).

**Between drops is the layer that decides "one and done".** A live drop is played out in a day or two, so most
days a player is *between* drops. A direction needs at least one answer from each of these:
- **Play: new combinations of what they own.** Generated goals from existing content (song × stage × look ×
  moves), so content multiplies rather than runs out. They refresh when finished, never on a clock.
- **Create: something that is theirs.** Choreography, set lists, looks, posters, a stage: open-ended, no end state.
- **Master: a long ladder.** Stars, medals, collections earned by skill, never by chance; it gets harder for older kids.
- **Care: a reason to visit the idols.** The hub's life: they want things, react to the player, change over time
  (no punishment for being away).

Write a **sample week in month 2** with no new drop: what the player does on three different days.
A loop is healthy when each layer feeds the next (core skill → better sessions → meta growth → reasons to
want the next live drop) and nothing needs pressure tactics to bring kids back.

## Seed prompts (diverge: aim for 8+ different seeds)

- **Different fantasy:** the debut and rise of a group; a world tour; a TV audition show; a fan-made
  concert; heroes whose songs save something; a music-video director; a dance academy.
- **Different "come back" reason:** a new song every week, a growing stage or venue, a group of friends
  to grow, a season story, a collection to complete, a show to plan, a family duet.
- **Different content unit:** a song, a city, a dance move, an outfit set, a stage, a music video, an
  idol member, an episode of a story, a theme week.
- **Different social shape (on the device, no chat):** a duet on one tablet, a family showcase, a
  fan-club crowd made from your own choices, a "show your parent" replay.
- **Steal a pattern from the market-fit report:** a free weekly gift (Toca), a theme then a reveal
  (Dress to Impress), medals for timing (Rhythm Heaven), misses that turn into stars (Netflix's minigame).
- **Invert something:** no map; the hub is the stage; the player writes the choreography; the crowd
  decides the encore.

## Marketability checklist (per direction)

- **One-line pitch** a 9-year-old and a parent both understand.
- **The 3-second hook:** the first moment of a video ad or store video that makes a kid stop scrolling.
- **The store screenshot:** one frame that says the genre and the fantasy with no text.
- **The trailer beat:** the 10–15 s moment that sells it (e.g. the killing part, the ending fairy).
- **The shareable moment:** something kids want to show, kept on the device (a replay, a pose, a poster);
  no photos or voice leave the device (COPPA).
- **Search words:** the words parents and kids type (e.g. "kpop dance game for kids").
- **Trend hook, dated and sourced**, and how it ages: what is left when the trend fades.

## Updatability checklist (per direction)

- **The content unit:** what one update adds.
- **Its cost**, by the kind of work: data only (a row in `consts.js`) · light art (recolours, banners) ·
  heavy art or animation (Spine clips, new stage) · music (a new song with lyrics and timing) · code.
- **Realistic cadence** for the team (from the business constraints), and month 3 as an example.
- **What is generated or reused:** charts from `chart.js`, stage styles as data, songs cut into parts.
- **Events without pressure:** themed weeks are fine; never countdowns, streaks or "lose it if you miss it".
  A missed event's content comes back or stays earnable later.

## Scoring (1–5, each with a reason)

| Criterion | 5 means |
|---|---|
| Audience fit | Playable at 6 with no reading, with depth for 12; parents would approve on sight |
| The team's goals | Immersive, a real rhythm game, "I am the idol": all three stronger than today |
| Trend | Rides a current, sourced trend without copying it, and survives the trend fading |
| Market gap | Claims a gap from the report that no competitor meets |
| Marketability | The hook, the screenshot and the pitch are obvious |
| Updatability | Cheap content unit (mostly data or light art), a steady cadence possible |
| Between drops | Something new to do every day with what they own (play, create, master, care), with no pressure tactics |
| Build cost from today | Mostly reuses what is built (5 = small change) |
| Risk | The riskiest assumption is cheap to test (5 = low risk) |

Weigh audience fit, the team's goals and between drops double: the first two are why the game exists,
and the third is whether it is still played in month 2.
