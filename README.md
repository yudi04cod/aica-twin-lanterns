# Aica Twin Lanterns

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yudi04cod/aica-twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yudi04cod/aica-twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game for the make.fun bounty "Make the best spot the
difference game". Two near-identical lantern-festival pictures sit side by
side — an ORIGINAL and its TWIN — and you click every spot where they differ
before the clock runs out.

## How to play

- **3 rounds**: Harbour Dusk (5 differences), Festival Peak (7), and
  Moonrise Finale (9), each with its own palette and seeded starfield.
- Click a difference in **either** picture. Found spots get a green ring and
  tick on both pictures, and the big counter at the top shows how many
  differences remain, with progress pips underneath.
- **Scoring**: +200 per find, +10 per second left when a round is cleared.
  A wrong click costs 50 points and 5 seconds.
- **Hints** (H) ring one hidden difference in gold for a moment, for 150
  points; each round grants only a few.
- **Keyboard**: arrow keys move a reticle (Shift for bigger steps), Enter or
  Space guesses there; P pauses, R restarts, M toggles sound.
- Sound is a tiny WebAudio synth (chimes, buzzes, a win arpeggio) — no audio
  files, no network requests, everything drawn procedurally on canvas:
  pagoda, bridge lamps, sail boats, market stalls, a pier cat, a leaping
  koi, fireworks, and sixteen possible difference spots in all.

## Running it

Serve `game/` with any static file server and open `index.html`, e.g.
`python3 -m http.server -d game 8080`. The entry program `main.ts`
(Node 22+) copies `game/` and `screenshots/` to `/output` (or
`$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored
make.fun library in `vendor/makefun-game.ts`.

Screenshot staging: `?shot=start`, `?shot=play`, `?shot=play2` and
`?shot=end` render fixed mid-game states used for `screenshots/`
(see `shots.json`).

## Licence

MIT — see `LICENSE`.

Referral code: 38m33ybw
