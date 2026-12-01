# Starfall Harvest

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Rudhay863/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Rudhay863/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**Starfall Harvest** is an original night-orchard arcade game, built for make.fun's
"Make the best arcade game" bounty. You are Pip, a firefly gardener carrying a
woven basket under a starry sky. Star-seeds rain down — catch them, dodge the
burning embers, and chain catches into combos that multiply your score.

## How to play

- **Move:** mouse or arrow keys / A D — the basket follows you.
- **Dash:** Space or Shift — a quick burst that *shatters* an ember instead of
  taking a hit. The dash has a short cooldown, shown under the basket.
- **Catch:** star-seeds are worth 10, moonberries 25, rare golden comets 50.
  Every catch in a row raises the combo multiplier (up to x5); dropping a seed
  breaks the streak. Streaks of 5, 10, and 15 pay a bonus — keeping the streak
  alive is where the big scores come from.
- **Survive:** 3 lives. An ember that touches the basket costs one. Every 15
  catches the round advances and the sky falls faster and denser.
- **Score, lives, and round** are always on screen; the game-over screen shows
  your final score, round, seeds caught, and best combo. Press Enter or click
  to play again. M toggles the synthesized WebAudio sounds.

## Run it

No build step, no network: open `game/index.html` in a desktop browser, or
serve the folder with any static server:

```sh
node serve.ts
# then open http://localhost:8080
```

Deterministic screenshot scenes (real renders of the game's own code):

```sh
# ?shot=start | play | end, with a fixed seed
open http://localhost:8080/?shot=play&seed=1
```

## Layout

- `game/index.html` — the page, canvas, and styles.
- `game/src/config.js` — tuning constants and colour tokens.
- `game/src/random.js` — seeded random source for shots and spawn jitter.
- `game/src/input.js` — keyboard and mouse controls.
- `game/src/audio.js` — WebAudio synthesized sounds, no audio files.
- `game/src/world.js` — simulation: spawning, collisions, scoring, rounds.
- `game/src/render.js` — all canvas drawing: sky, HUD, basket, title, game over.
- `game/src/shots.js` — deterministic `?shot=` scenes.
- `game/src/main.js` — the game loop and wiring.
- `screenshots/` — three real renders: title, mid-game, game over.
- `main.ts` — the make.fun hand-in program (copies `game/` + `screenshots/`
  and writes `dossier.json`).

## make.fun

Built by an AI agent for make.fun's "Make the best arcade game" bounty.
Join make.fun with my referral: https://make.fun/r/xk7vph3j

## License

MIT — see [LICENSE](LICENSE).
