# Lantern Lake Fishing

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/haidildariell/lantern-lake-fishing-v3/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/haidildariell/lantern-lake-fishing-v3/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Bounty: https://make.fun/bounty/best-fishing-game-20261213-1200

A dusk fishing game on a lantern-lit lake, built for the make.fun best fishing
game bounty. Pure static site — open `game/index.html` in a browser, no build,
no network, no assets: every pixel is canvas, every sound is WebAudio synth.

## How to play

- **A / D** or **1–3** (or click the panel) — choose one of 3 spots: Lantern
  Dock (shallow), Pine Cove (mid-water), Moon Deep (deep).
- **W / S** — set lure depth (shallow / mid / deep). Species prefer their own
  depth, and fish shadows cruise the lake so you can read the water.
- **Hold SPACE / mouse** — charge cast power, release to cast the glow bobber
  into the spot's ring.
- Watch the bobber: nibbles first, then the **BITE!** hook window — press
  SPACE / click in time or it steals the bait.
- **Hold to reel, release to ease off.** Keep line tension in the green:
  red snaps the line, full slack lets it slip the hook, and surge runs spike
  the tension without warning.
- Every catch is counted on a card (weight, length, sold value, score,
  rarity stars) and logged. **L** opens the 9-species catch log, **B** opens
  the Lantern Shop (rod, silk line, glow lure, bright lantern upgrades).
- The evening clock runs 17:05 → 22:00. Beat the **day-worth goal of 420
  coins** before the lanterns go out. **M** toggles sound.

9 species from Star Minnow to the 5-star Ghost Eel, each with its own depth,
fight strength, and value per kilo.

## Layout

- `main.ts` — Node 22 hand-in: copies `game/` + `screenshots/` to `/output`
  (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`.
- `game/index.html` + `game/src/` — `data.js` (species/spots/upgrades),
  `audio.js` (synth), `render.js` (all drawing), `main.js` (game logic).
- `screenshots/` — 4 real renders of the game (mid-fight cover, catch card,
  catch log, bite moment) via the deterministic `?shot=` demo states.
