# The Glasshouse at Dusk

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/labibhanafi/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/labibhanafi/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

[![GitHub repo](https://img.shields.io/badge/GitHub-labibhanafi%2Fbest--point--and--click--game--20261206--2000--entry-181717?logo=github)](https://github.com/labibhanafi/best-point-and-click-game-20261206-2000-entry)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![make.fun bounty](https://img.shields.io/badge/make.fun-best%20point%20and%20click%20game-orange)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A point-and-click story in one dusk hour. Pippa Fern, apprentice keeper of a Victorian
glasshouse, has until the light goes to water the Moonbloom orchid — it opens tonight,
for rainwater only, or sleeps another year. The watering can is in the shed. The shed
key is missing. And Bramble, the glasshouse cat, is sitting exactly where Pippa left
it. He trades in fish.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and visit
<http://localhost:8080>). No network, no build step.

- **Click** the floor to walk; **click a glowing thing** to use it.
- **Click an inventory object** to carry it in hand, then click where it belongs.
- **Talk to Bramble.** He remembers what you asked, what you fed him, and where you
  scratched. The sundial explains his rates.
- Keys: **arrows / A,D** walk, **Enter / Space** use or continue, **1–4** choose a
  line of dialogue, **H** names everything on screen, **Esc** puts an object away.

The chain, if you want it spoiled: bench → cat → shed → barrel → Moonbloom.

## The entry

- `main.ts` — the handover program (Node 22, standard library only): copies `game/`
  and `screenshots/` to the output directory and writes `dossier.json` with the
  vendored make.fun library. Run it with `MAKEFUN_OUTPUT_DIR=out node main.ts`.
- `game/` — the game itself, plain static files. Its source is split one job per file:
  `src/config.js` (stage, palette, type), `src/story.js` (every word: items, hotspots,
  dialogue), `src/world.js` (the rules: walking, inventory, Bramble's memory, the
  puzzle chain), `src/render.js` (the painting), `src/input.js` (mouse and keyboard
  hit-testing), `src/shots.js` (the deterministic screenshot scenes), `src/main.js`
  (the loop and the wiring).
- `screenshots/` — four real renders of the game, staged by playing its own rules
  forward (`?shot=cover|bench|bloom|end`, see `shots.json`).
- `vendor/makefun-game.ts` — the kit's library, unchanged.

Built for the make.fun bounty
[best-point-and-click-game-20261206-2000](https://make.fun/c/best-point-and-click-game-20261206-2000).

## License

MIT — see [LICENSE](./LICENSE).
