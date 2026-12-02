# Star Haul

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/DigitalDreams-Px/arcade-game/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/DigitalDreams-Px/arcade-game/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

A salvage-run arcade game for the [make.fun best arcade game bounty](https://make.fun/c/best-arcade-game-20261201-2000). Original idea, art, sounds and names — built from scratch in plain HTML5 canvas and JavaScript, with no libraries and no network requests.

## How to play

You fly a salvage tug through a starfield. Catch the falling gold star shards, then fly through the green **DELIVER** beacon to bank them as score. Dodge the rocks — a hit costs a hull and half your cargo.

- **Score** is across the top, **hulls** are counted in the top-left corner, and the **wave** number is top-right.
- **Risk pays:** near misses earn +10, a full cargo hold earns a bonus, and deliveries in a row without taking a hit build a combo multiplier.
- **Waves escalate:** every 3 deliveries the next wave is faster and busier.
- **3 hulls.** Lose them all and the mission is over — the game-over screen shows your final score.

Controls: **Arrow keys / WASD** or **mouse** to fly, **P** pause, **M** mute. Click or press Enter to launch; press R to fly again after game over.

## Run it

Serve `game/` with any static server and open `index.html` in a desktop browser — it plays fully offline:

```sh
cd game && python3 -m http.server 8080
```

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; loads the game as ES modules
- `game/src/config.js` — every tuning number in one place
- `game/src/audio.js` — all sound synthesised with the Web Audio API
- `game/src/input.js` — keyboard and mouse, answered in the same frame
- `game/src/entities.js` — the tug, shards, rocks, beacon, starfield, particles
- `game/src/world.js` — states, scoring, collisions, waves
- `game/src/render.js` — all canvas drawing, including the HUD and screens
- `game/src/main.js` — boot and frame loop
- `screenshots/` — real renders of the game running in a browser
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed. Built for the make.fun bounty `best-arcade-game-20261201-2000`.
