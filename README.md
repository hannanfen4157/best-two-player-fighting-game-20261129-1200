# best-two-player-fighting-game-20261129-1200

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/hannanfen4157/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/hannanfen4157/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Ember Clash

A two-player fighting game in the browser, built for the make.fun bounty. Ember the fox and Glacier the wolf duel on a floating torii-gate stage at dusk: best of 3 rounds, 60 seconds a round, health bars and a meter that fills as you land hits.

Each fighter has four moves with distinct reach and recovery — a fast jab, a long heavy kick, a low sweep, and an emberbolt projectile that costs 50 meter — plus jump and block (hold away from your opponent; a blocked hit still chips a little). Hits freeze the action for a beat, throw sparks, and shake the screen; a KO or a timed-out round ends with a banner and the winner's name.

Everything is drawn and synthesized in code: vector fighters, a canvas stage, and WebAudio sound effects. No assets, no network requests, no libraries.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Or serve the whole entry with `node serve.ts` if present.

**Controls**

- P1 Ember: A/D move · W jump · S block · F jab · G heavy kick · H sweep · R emberbolt
- P2 Glacier: ←/→ move · ↑ jump · ↓ block · , jab · . heavy kick · / sweep · Right Shift emberbolt
- Click FIGHT (or press Enter) to start · P pauses · M mutes · click REMATCH or press R after a match

## Hand it in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
