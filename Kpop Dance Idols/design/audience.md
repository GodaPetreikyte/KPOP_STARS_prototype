# Audience: Idol Stage

> Source: `Initial idea/docs/system-design.md` §7, §11, §14–15 (confirmed for Idol Stage by the team, 2026-12-14); age widened to 12 and experience goals added by the team, 2026-12-14; comparison games, trend, device, touch and timing updated from `design/reviews/market-fit-whole-game-2026-12-15.md`, 2026-12-15 · Last updated: 2026-12-15

## Who plays
- **Age:** about 6–12. The youngest (6) sets the floor for reading and motor skills; the oldest (10–12) raise the bar for depth, mastery and coolness.
- **Who they are:** children who like K-pop idols, music, dancing and dress-up.
- **Reading:** from early readers to fluent; the game must be playable without reading (the source says "No reading anywhere").
- **Device and setting:** both tablet and phone, landscape, short sessions at home. Of children 12 and under, 68% use a tablet and 61% a phone (Pew, 2025). Phone ownership climbs from 24% at 9 to 47% at 10 and 57% at 11 (Common Sense Census, 2026). So the youngest lean on tablets and the oldest on their own phone: **design for phone size**. *(Landscape and "at home" are still guessed.)*
- **Touch and timing floors:**
  - Touch targets at least about 2 × 2 cm, with hit areas larger than they look. 7–10-year-olds miss about 30% of 6.4 mm targets (NN/g 2018; Anthony et al. 2013).
  - Single-finger gestures; two controls at once is hard under 8.
  - A wide timing window by default: beat-keeping matures mainly between 6 and 9 (2022 study, ages 6–11). Tighter timing is something to earn, never a gate.

## What the game must feel like (team goals, 2026-12-14)
- **Immersive and interactive:** what the player does visibly changes what happens on stage.
- **A real music and rhythm game:** playing on the beat matters and feels good.
- **"I am the idol":** the child feels they are the performer, not a fan watching.

## What they love (and expect)
- Dress-up, dancing idols and collecting (source §15: "They expect dress-up, dancing idols and collecting").
- **Their K-pop right now (as of 2026-12-15):** *KPop Demon Hunters*, a girl-group-as-heroes film (June 2025). It was still a top-10 kids' Halloween costume in Oct 2026 (NRF), "Golden" won a Grammy and an Oscar, and a sequel is confirmed. In an Aug 2025 poll of Gen Alpha app users, 25% named K-pop their favourite genre (Zigazoo, not representative). Re-check this line every few months.
- **Games in the same conversation (as of 2026-12-15):**
  - The KPop Demon Hunters games: Netflix Playground's rhythm minigame (ages 8 and under) and the official Roblox experience.
  - Toca Boca World, whose KPop Demon Hunters Style Pack has run since Oct 2026.
  - Hatsune Miku: Colorful Stage! (9+, played by tweens).
  - Just Dance 2026 (families).

  The source's list (§12) is out of date. Love Live! School Idol Festival shut down on 2023-03-31 and its sequel on 2024-05-31. Just Dance has had no kids mode since about 2022. Project DIVA is aimed at teens.

## Who decides
- **Gatekeeper:** parents. They look for no pressure to spend and fair rewards (source §11).
- **Host / platform rules:** TutoBits; purchases only behind a parent gate, never on the child's path *(from the Initial idea spec)*.

## Lines we don't cross
- Nothing the player must read to proceed.
- No buy prompts on the child's path.
- Chance must be readable as fair; nothing that looks like gacha to parents (source §14).
- No more than about two steps beyond what the audience expects (source §15).

## Lens
`lens-young-kids.md` (in the audience-fit skill).
