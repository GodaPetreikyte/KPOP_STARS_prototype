---
name: market-fit
description: "Researches what the game's audience needs (kids and the parents who decide) and reviews competing games in the same and nearby genres, then compares Idol Stage against both: table stakes, differentiators, gaps, red flags. Use when asked to review audience needs, research the target audience, look at competitors or similar games, do a market or competitor analysis, or check whether a feature is something the genre already does better."
argument-hint: "[full|audience|competitors] [focus: whole game or a feature, e.g. concert, dress-up]"
user-invocable: true
allowed-tools: Read, Glob, Grep, Write, Edit, WebSearch, Agent, AskUserQuestion
---

<!-- Written for this project 2026-12-15. It complements /audience-fit (which judges the build
against a child-audience lens): this skill looks outward, at research and at other games. -->

# Market fit: audience needs and the competition

Two questions, answered with sources:
1. **What does the audience need?** Children about 6–12 who like K-pop, music, dancing and
   dress-up, and the parents who decide what gets installed and paid for.
2. **What do similar games already give them?** And where does Idol Stage stand: what it must
   have, what makes it different, what nobody does yet, and what to avoid.

The report is evidence for the team, not a verdict on the build. Every outside fact has a source;
everything else is marked as an inference.

## Phase 0: Parse arguments

- **Mode** (default `full`): `audience` runs Phases 1–2 and 4–5; `competitors` runs Phases 1, 3,
  4 and 5; `full` runs everything.
- **Focus** (default: the whole game): a feature such as `concert`, `training`, `dress-up`,
  `prep`, `fan club`. A focus narrows the research questions and the feature matrix to that
  feature, but always keep the whole-game context (genre, monetization, age rating).
- If the request is unclear about either, use the defaults and say so. Do not ask.

## Phase 1: Load what the team already knows

Read, in this order:
- `Kpop Dance Idols/design/audience.md`: who plays, the team's goals, the lines not to cross.
  These are the **team's decisions**: research can question them, but never overrides them silently.
- The sections of `Kpop Dance Idols/idol-stage/README.md` for the focus: what is built today.
- The newest reviews in `Kpop Dance Idols/design/reviews/` (audience-fit, earlier market-fit) and
  the ideas in `Kpop Dance Idols/design/ideas/` about the focus.
- **A prior market-fit report** (`design/reviews/market-fit-*.md`): if one exists, reuse its
  competitor set and sources, and only re-check what is dated (ratings, prices, live/shut down,
  new entrants). Say what changed since that report rather than redoing it.

## Phase 2: Audience needs

Work through `references/audience-needs.md` (the dimensions and the research questions). For each
dimension:
- Search the web (WebSearch, `standard` mode; send the searches for several dimensions in one turn).
  Prefer research, child-development and platform-policy sources, store-review patterns and
  parent-facing reviews (e.g. Common Sense Media) over marketing copy.
- Write each need as **"[who] needs [what], because [evidence]"**, with the source and a confidence:
  `sourced` (research or policy says it), `observed` (seen in competitor reviews or design),
  `assumed` (team belief or your inference, no source).
- Compare with `audience.md`: what it confirms, what it is missing, what the evidence questions.
  These become **proposed updates**, never edits (Phase 5 asks).

Trends move fast in this audience (which groups, films, shows and songs kids follow): search for
current ones with the date, and never state a trend from memory.

## Phase 3: The competition

**Build the set (6–10 games)** in three rings, and say why each is in:
- **Direct:** K-pop / idol / dance rhythm games playable by kids.
- **Same genre, other theme:** rhythm and dance games for kids; mainstream rhythm games kids play.
- **Same audience, other genre:** idol and dress-up / stylist games, and where these kids actually
  spend time (popular kid-safe app brands, platform experiences on e.g. Roblox).

Seeds: the games named in `audience.md` (verify each is still live; some may have shut down) and
the prior report's set. Find the rest by searching; prefer games with many players or strong
ratings, plus one or two recent entrants.

**Research each game** with the profile in `references/competitor-profile.md`. Fill it from store
pages, the developer's site, rating boards, parent reviews and player reviews. For more than four
games, spread the store-page reading over `web-fetch` agents (one per game, launched together in one
message), each told exactly which fields to return with a source URL per field.

**Rules for this phase:**
- Store ratings, download counts, prices and live status are **dated**: write "as of [today]".
- Summarize review patterns (what players praise and complain about); quote at most one short line
  per game.
- Study mechanics and patterns, not assets: the report never proposes copying a game's characters,
  names, songs, art or levels.
- A field that could not be found is `unknown`, not a guess.

## Phase 4: Compare and decide what matters

1. **Feature matrix:** rows are the dimensions that matter to the audience (from Phase 2, or the
   audience.md goals in `competitors` mode); columns are the competitors plus **Idol Stage today**.
   Use ✓ / partial / ✗ / unknown, each with a few words.
2. Sort the findings:
   - **Table stakes:** most competitors do it, the audience expects it, and Idol Stage lacks or
     weakens it.
   - **Differentiators:** Idol Stage does it, few or none do. Is it something the audience values?
   - **Open gaps:** an audience need that no competitor meets well. These are the opportunities.
   - **Red flags:** competitor patterns that players or parents complain about (pressure to buy,
     gacha, ads on the child's path, too hard to read, unfair difficulty). Check Idol Stage is clear.
3. **Check every recommendation against `audience.md`'s "Lines we don't cross"** and the team's
   goals (immersive, a real rhythm game, "I am the idol"). If the evidence suggests crossing a line,
   report the tension; do not recommend crossing it.
4. **Top 3 moves:** the smallest changes with the biggest gain, each tied to a finding.
5. **Questions only real players can answer:** for the next playtest or parent interview.

## Phase 5: Write it down

Show the report in the reply first (the summary table, the top 3 moves and the open gaps), then use
`AskUserQuestion`:
- Save the full report to `Kpop Dance Idols/design/reviews/market-fit-[focus or game]-YYYY-MM-DD.md`
  (format: `references/report-template.md`)?
- Apply the proposed `audience.md` updates? List each one with its source. Apply only the ones
  picked, add the source and date to the file's source line, and keep every team decision unless
  the person explicitly changes it.
- Turn a top move into an idea doc in `design/ideas/` (`/design-system` can make it a GDD later)?

When the findings point at the loop itself (no reason to come back, nothing new to ship, no hook),
name `/loop-revamp` as the next step: it reads this report.

Never commit. Never publish the report outside the repo unless asked.
