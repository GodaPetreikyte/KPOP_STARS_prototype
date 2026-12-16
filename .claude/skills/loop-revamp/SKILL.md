---
name: loop-revamp
description: "Brainstorms how to rework Idol Stage's whole game loop (moment to moment, session, meta, and live updates) so it fits the audience, rides a current trend, claims a gap in the market, is easy to market and cheap to keep updating. Maps today's loop, proposes distinct whole-loop directions, scores them, and recommends one with a test-first plan. Use when asked to rethink, revamp or restructure the game loop, the core or meta loop, progression, retention, live ops or content updates, or to make the game more marketable."
argument-hint: "[focus: whole loop (default), core, meta, live] [--directions N]"
user-invocable: true
allowed-tools: Read, Glob, Grep, Write, Edit, WebSearch, AskUserQuestion
---

<!-- Written for this project 2026-12-15. It sits after /market-fit (evidence) and before
/design-system (a GDD for the chosen direction). -->

# Loop revamp: a game loop that fits, sells and keeps going

Proposes how Idol Stage's whole loop could change so that it:
1. **fits the audience** (`design/audience.md`: ages 6–12, no reading, parents decide);
2. **rides a trend** without copying anyone's IP;
3. **claims a market gap** (from the latest market-fit report);
4. **is marketable**: a hook you see in 3 seconds, a store screenshot, a trailer moment, a one-line pitch;
5. **is updatable**: new content is cheap to make and ships on a steady rhythm, without pressure tactics.

This is a brainstorm with a recommendation, not a decision. It writes nothing until asked.

## Phase 0: Parse arguments

- **Focus** (default `whole`): `whole` covers all four loop layers; `core`, `meta` or `live` goes deep on one
  layer but still checks that the others connect.
- **Directions** (default 3, at most 5): how many whole-loop directions to develop in full.
- Unclear → defaults, and say so.

## Phase 1: Load the evidence and the constraints

Read:
- `Kpop Dance Idols/design/audience.md`: goals and **Lines we don't cross** (hard limits).
- The newest `Kpop Dance Idols/design/reviews/market-fit-*.md`: needs, competitors, gaps, red flags,
  tensions. **If there is none, or it is older than about 90 days**, say so and recommend running
  `/market-fit` first. Then carry on with a quick, dated trend check only (2–4 WebSearch calls, `standard`
  mode, sent together). Mark everything from it as fresh but thin.
- The newest audience-fit reviews in `design/reviews/` and the ideas in `design/ideas/` (don't re-propose
  what is already there; build on it and name it).
- `Kpop Dance Idols/idol-stage/README.md`: what is built (the concert, Training/Studio, prep, map,
  wardrobe, fan club, hub, onboarding) and the progression section.
- **Content cost, from the code:** what a new city, song, move, outfit or stage costs today. Grep
  `idol-stage/comebacks.js` (`IS_COMEBACKS` with each `stage`, `IS_SONG_PARTS`), `consts.js` (`IS_LESSONS`), `closet.js`
  and `lyrics.js` for which content is **data only** (a table row) and which needs **new art, animation,
  music or code**. This decides what is cheap to update.

**Business constraints** that the docs don't settle (monetization model, how often the team can ship,
platform rules beyond TutoBits, whether licensing music or IP is possible): ask once, in one
`AskUserQuestion` with up to 4 questions, each with a recommended default. Anything left unanswered
takes its default, and the report says which defaults were used.

## Phase 2: Map today's loop

Use the five layers in `references/loop-lenses.md` (core seconds → session minutes → meta days → live
weeks → **between drops**, the days after a drop is played out). For each layer write: what the player does, what they get, what changes next time, and the
**weak link**, citing the review or finding that shows it (e.g. "nothing to master for 10–12": market-fit
table stake 1). Draw it as a short ASCII loop diagram.

## Phase 3: Diverge (directions)

Generate **at least 8 seeds** first, one line each, deliberately different. Use the seed prompts in
`references/loop-lenses.md` (different fantasies, different "why come back", different content units).
Then pick the N most different and promising and develop each as a **whole-loop direction**, following
`references/direction-template.md`:
- a name and a one-line pitch a parent and a kid both get;
- the four layers, rebuilt, and what is **kept, changed, cut or new** compared with today;
- the trend hook (dated, sourced) and the market gap it claims (from the report);
- marketability: the 3-second hook, the store screenshot, the trailer beat, the shareable moment (kept
  on the device, COPPA-safe), the search words;
- updatability: the **content unit** (what one update adds), its cost from Phase 1 (data / light art /
  heavy art and animation / music / code), a realistic cadence, and what an update looks like in month 3;
- **between drops**: what a player who has finished everything new does, with at least one answer each for
  play, create, master and care (`references/loop-lenses.md`), and a sample week in month 2 with no drop.
  A direction with no answer here is "one and done": fix it or drop it;
- the risks and the riskiest assumption;
- **its systems, sorted as essential (the game doesn't hold up without it) or secondary (the game
  works without it at first), each run through the 16 system questions**
  (`references/system-questions.md`, the team's standing check, 2026-12-16). Full answers go in the
  saved file; the reply shows a summary.

**Rules:**
- **Lines we don't cross are hard limits**: no reading to proceed, no buy prompts on the child's path, no
  gacha or anything that looks like it, nothing more than about two steps beyond what kids expect. Also
  no streaks, energy or FOMO countdowns (the market-fit evidence). A direction that needs one of these is
  dropped, or reshaped and the reshaping said.
- **Ride a trend, don't copy one.** Take the pattern (e.g. girl group as heroes, performing as power),
  never another property's names, characters, songs, story or look. Licensing a property or music is a
  business choice: list it as an option with its cost and risk, never as the plan.
- **Keep the team's three goals**: immersive and interactive, a real rhythm game, "I am the idol".
- **Reuse what is built.** Say which systems survive. A direction that throws away the concert needs a
  very strong reason.

## Phase 4: Converge (score and recommend)

1. Score every direction 1–5 on the criteria in `references/loop-lenses.md` (audience fit, the team's
   goals, trend, market gap, marketability, updatability, build cost from today, risk). Show the table,
   with a short reason for each score; no score without a reason.
2. **Recommend one** (or a merge of two, said explicitly), and say what you would cut from it.
3. **A test-first plan:** the smallest prototype that tests the riskiest assumption (one screen, one city,
   a paper or video test), then 2–3 build stages from today's code, each with what it proves.
4. **Playtest and parent questions** that would change the decision.

## Phase 5: Write it down

Show in the reply: today's loop with its weak links, a one-paragraph summary of each direction, the
score table, the recommendation and the test-first plan. Then use `AskUserQuestion`:
- Save the brainstorm to `Kpop Dance Idols/design/ideas/loop-revamp-YYYY-MM-DD.md`
  (format: `references/direction-template.md`)?
- Which direction (or merge) should become an idea doc of its own, ready for `/design-system`?
- Turn the riskiest assumption into a playtest plan in the same file?

Never edit `audience.md` or code here, and never commit.
