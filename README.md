[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/JayZoo01/gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/JayZoo01/gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Entry for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

# Sunpetal Garden

A four-season gardening game. You are the keeper of a small walled garden
with four raised beds. Till the earth, sow seeds, water every day, shoo the
aphids, and harvest ripe crops before the year ends — pumpkins love autumn,
moonberries love winter, and rain waters every bed for free.

## How to play

- **Hoe (1 / Q)** — click bare earth to till a plot.
- **Seeds (2 / W)** — click a seed packet, then click a tilled plot to sow.
  Click a packet's **+** to buy 3 more seeds (coins shown on the packet).
- **Watering can (3 / E)** — click a plot to water it. Crops only grow on
  days they were watered, so water every morning.
- **Harvest basket (4 / B)** — click a glowing ripe crop to pick it and
  earn coins.
- **Trowel (5 / T)** — click a weed or an aphid to clear it away.
- **Space / N** — end the day. Watered crops grow; the weather rolls again.
- **P** pause · **M** mute · **R** start a new year.

Five crops, each with its own season: Sunpetal (any weather), Carrot
(spring and autumn), Tomato (summer sun), Pumpkin (autumn), Moonberry
(winter moons). A crop out of season grows slowly, so plant with the
calendar in mind — the season calendar on the right shows all 28 days.

Earn **150 coins** in 28 days to win the year. Your best year is kept on
your machine.

## Running it

Serve `game/` with any static server and open `index.html` in a desktop
browser — the game makes no network requests and needs no build step:

```
node serve.ts
```

then open http://localhost:8080

## Screenshot modes

For taking screenshots, the game accepts `?shot=title`, `?shot=play`
(a fixed mid-summer scene), `?shot=harvest` (an autumn harvest) or
`?shot=end` (the year-end summary). With no parameter it starts on the
normal title screen.

## Files

- `game/index.html` — the page, a 1280×720 canvas and nothing else
- `game/src/config.js` — tuning, palette, crops, seasons, layout
- `game/src/random.js` — seeded random (repeatable screenshot scenes)
- `game/src/input.js` — keyboard and mouse state
- `game/src/audio.js` — synthesized WebAudio sound effects and music loop
- `game/src/world.js` — garden state: plots, growth, days, weather, economy
- `game/src/render.js` — all canvas drawing: beds, crops, HUD, screens
- `game/src/shots.js` — staged scenes for the screenshots
- `game/src/main.js` — entry point: screens, clicks, day advance, main loop
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
