# makefun-best-spot-the-difference-game-20261216-0400

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Ldz177/makefun-best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Ldz177/makefun-best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Second Glance — The Cartographer's Atlas of Almosts

**160 spot-the-difference puzzles · 10 worlds · 12 ways a picture can lie · 5 modes**

Two pictures side by side. One of them is lying, a little. You are the
cartographer of almosts: find every difference before the light changes.

![Ember Harbour, mid-puzzle](screenshots/1-harbour.jpg)

## The numbers (all verified by `dev/test-logic.mjs`)

- **160 campaign puzzles** — 10 worlds × 16 puzzles, differences growing
  from 5 to 10 across each world, 3 stars each (480 stars in the Atlas).
- **10 hand-painted worlds** — Ember Harbour, Lantern Market, Alpine
  Village, Desert Observatory, Coral Reef, Autumn Forest, Orbital Station,
  Canal Quarter, Rain Garden and Clockwork City. Every scene is drawn
  procedurally on canvas (layered sky, silhouette, mid-ground and
  foreground, 40–53 elements per picture, grain and vignette) — no images.
- **12 difference types** — something vanished, something appeared, colour,
  size, moved, flipped, pattern, count, light toggled, number, shape and
  shadow changed. Each puzzle mixes as many kinds as it can.
- **5 modes** — Campaign (the Atlas), Daily (one date-seeded puzzle, 8
  differences, same for everyone), Zen (no timer, no penalties), Blitz
  (90-second chains, +8s per find, −3s per mistake) and Hint Lens
  (magnifying glass, 9 differences).
- **Auto-verified solvable** — the Node test imports the exact generation
  code the browser runs and proves all 160 campaign puzzles, 365 daily
  puzzles and 900 free-mode puzzles: exact difference counts, in bounds,
  non-overlapping hit areas, deterministic per seed, and completable by
  clicking each difference. All checks pass.

## How to play

Click a difference in **either** picture — gold rings mark it on both, and
the big counter shows how many are still hiding. Streaks raise your score
multiplier up to ×5; mistakes cost 40, hints 150 (free in Zen and Lens).

Keys: **H** hint · **Z** magnifying lens · **P** pause · **L** Atlas
(level select) · **N** next puzzle · **M** mute · **Esc** close.

Progress, stars and your place in the Atlas persist in `localStorage`.
Sound is synthesised live with WebAudio — no audio files.

## Run it

Static files, no build step, no network:

```sh
node serve.ts          # then open http://localhost:8080
```

or serve `game/` with any static file server and open `game/index.html`
in desktop Chrome. Node 22+ for `main.ts` / `serve.ts`.

To produce the hand-in bundle (copies `game/` + `screenshots/` and writes
`dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Verify the puzzle generator:

```sh
node dev/test-logic.mjs
```

## Layout

- `game/index.html`, `game/style.css` — page and HUD
- `game/src/worlds.js` — the 10 worlds: palettes, backdrops, element pools
- `game/src/scene.js` — seeded puzzle generation + validation (pure, DOM-free)
- `game/src/backdrop.js`, `game/src/elements-*.js`, `game/src/render.js` —
  canvas painting: 63 drawable element kinds, markers, hint pulse
- `game/src/main.js` — modes, scoring, lens, Atlas, `?shot=1..4` staging
- `game/src/audio.js` — synthesised sound effects
- `main.ts`, `vendor/makefun-game.ts` — hand-in program and vendored library
- `screenshots/` — real renders via `?shot=1..4` (see `shots.json`)

Original art, names and sounds throughout. MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?ref=Ldz177&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
