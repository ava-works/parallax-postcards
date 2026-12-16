# Parallax Postcards — 96 Postcards, 1,440 Differences, 6 Modes

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ava-works/parallax-postcards/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ava-works/parallax-postcards/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference voyage through a postcard atlas. Every card is
painted in code — three depth bands of props, far, mid and near, the
parallax the title promises — and its twin hides exactly fifteen quiet
lies. Differences hide across three parallax depth layers — far,
mid and near — so a careful eye reads the card in strata, not in one flat
scan.

## The atlas, in true numbers

- **96 postcards** — 12 realms × 8 cards: Lantern Harbor, Observatory
  Desert, Alpine Cableway, Coral Post Office, Neon Alley, Orchard Fair,
  Arctic Relay, Volcano Bakery, Clockwork Library, Carnival Pier,
  Firefly Swamp and Orbital Greenhouse.
- **1,440 differences** — exactly 15 per card, each one a different
  difference from **18 difference types**: vanished, recolored, grew,
  shrank, flipped, tilted, swapped shape, gained a ring, lost its
  stripes, moved house, turned ghost-pale, gained a twin shadow,
  changed its letter, started glowing, lost its outline, turned upside
  down, gained a halo, swapped pattern.
- **8,832 painted props** — 92 per card across three depth bands,
  drawn from **46 shape kinds** (sails, telescopes, igloos, volcanoes,
  clocks, frogs…) with plain canvas paths. No images, no network.
- **6 modes**, each with its own mechanic — Voyage (all 96 in order),
  Sprint 120s (race the clock), Zen (no clock, no penalties, free hints),
  Daily Postcard (date-seeded card), Mirror Twin (altered card flipped
  left-to-right) and Marathon (streaks multiply, misses cost extra).
- Every card is deterministic from its index and machine-verified:
  `verifyWholeAtlas()` forges all 96 cards and proves 1,440 real,
  distinct differences before a single screenshot is taken.

## How to play

Open `game/index.html` in a desktop browser. Click either postcard
where the two disagree; found differences wear a red ring and a check
on both cards, and the spine between the panels counts found vs. left.
Hints breathe a gold dashed ring (−150, free in Zen; a hint-found
difference does not raise the streak), misses cost points outside Zen
and drop the streak one tier instead of clearing it, streaks multiply
up to ×5, holding Shift hides the found marks for a clean look, and cleared cards earn gold rings in
the 96-dot atlas at the foot of the page. Keyboard: arrows move the
crosshair, Enter marks, H hints, N next card, Space pauses, 1–6 switch
modes. Progress is kept in localStorage; the game runs fully offline.

## Layout

- `game/index.html` + `game/style.css` — the page: masthead proof
  strip, eight-cell HUD, twin panels with a found/left spine, mode bar
  and the atlas grid.
- `game/src/realms.js` — the twelve realms, trick deck and mode table.
- `game/src/scene-forge.js` — seeded card forging, trick application,
  and the whole-atlas verifier.
- `game/src/painters.js` — backdrop bands and all 46 shape painters.
- `game/src/game.js` — state, scoring, input, sound and screenshot
  staging (`?shot=cover|realm|mirror|atlas`).
- `main.ts` — copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` with `vendor/makefun-game.ts`.

Entered in [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) on make.fun.
