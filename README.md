# Sunpetal Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/DLiiMaGaming/gardening-game-20261201/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/DLiiMaGaming/gardening-game-20261201/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A complete, original gardening game for the [make.fun best gardening game bounty](https://make.fun/c/best-gardening-game-20261201-2200).

Plant it. Water it. Watch it grow. Sixteen beds, five crops with different harvest
schedules, four seasons that reward different crops, and soil moisture that carries
between days. Earn 300 coins by Day 28 for the Harvest Festival.

## Play

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

Click a bed to plant the selected seed, water with the watering can, harvest when a
gold star appears. Keys: `1-5` seeds, `C` watering can, `B` harvest basket,
`X` shovel, `Space` end day, `M` mute.

No network requests: every file the game loads lives under `game/`, and all art and
sound are drawn and synthesized in code.

## Layout

- `game/index.html` — the page and canvas
- `game/src/config.js` — tuning, palette, crop and season definitions
- `game/src/random.js` — seeded RNG
- `game/src/garden.js` — garden state and rules (plant / water / harvest / days)
- `game/src/render.js` — drawing: beds, plants, gardener, HUD, season calendar
- `game/src/input.js` — mouse and keyboard input
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/shots.js` — deterministic screenshot scenes behind `?shot=`
- `game/src/main.js` — boot and game loop
- `main.ts` — the make.fun entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
