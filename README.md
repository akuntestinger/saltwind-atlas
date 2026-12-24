# saltwind-atlas

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/akuntestinger/saltwind-atlas/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/akuntestinger/saltwind-atlas/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Saltwind Atlas** — *chart the tide, light the way home.*

An open-world sailing and charting game in the browser. You are Pell, a young
tide-mapper with a red scarf, sailing the skiff **Mothwing** around the Vessra
archipelago to relight five tide lanterns before the Long Dusk festival. The
world is open from the first minute: walk the villages and sandbars, sail the
straits, and ink in the fogged atlas wherever you roam.

## The world

Five zones — Brinehome harbour, the Gullspit sandbar, the Reef Teeth, Mangrove
Hollow and the white Salt Cathedral cliffs — and eight named landmarks: the
Listening Lighthouse, Widow's Arch, the Three Sisters, the Sunken Observatory,
the Great Conch, Bell Reef, the Windmill of Tides and the Great Lantern.

Route choice is the game. The **wind** veers all day, so a crossing that is a
gift downwind becomes a tacking puzzle upwind. The **tide** turns every ninety
seconds, drowning and revealing the Gullspit sandbar and the reef shortcuts.
**Currents** run through the arch strait and out of the mangrove river, and
turquoise **reef water** drags and shakes the hull. Six tasks chain the voyage
together — the three middle flames may be lit in any order the wind allows —
with twelve glass shells hidden on the shores and a fog-of-war atlas that
fills in as you explore. Day runs into dusk and night, when the lanterns you
have lit become your beacons home.

## Controls

| Input | Action |
|---|---|
| WASD / arrows | Walk; under sail A/D steer, W/S trim the sail |
| Shift | Sprint on foot; full canvas under sail (fast, wide turns) |
| E | Talk, board or step ashore, light lanterns, dig, tow |
| Space | Anchor the skiff; hop on foot |
| Mouse | Aim the hand lantern; click to lay a gold course line |
| Right-drag / wheel | Peek the camera / zoom |
| M or Tab | The atlas (click a lit lantern to ride its light there) |
| F / Q / V | Hand lantern / clear course / sound |
| Esc | Pause and help |

## Running it

The game is static files with no build step and no network requests. Serve
the `game/` folder with any static HTTP server and open it in desktop Chrome,
or simply open `game/index.html` from disk:

```sh
python3 -m http.server --directory game 8080
# then open localhost:8080 in Chrome
```

`main.ts` at the repository root is the make.fun hand-in program: it copies
`game/` and `screenshots/` to the output directory (`MAKEFUN_OUTPUT_DIR`, or
`/output`) and writes `dossier.json` with the vendored library in
`vendor/makefun-game.ts`. It needs Node 22.18 or later:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; loads the classic scripts below in order.
- `game/src/boot-and-game-loop.js` — state, fixed-step loop, screens.
- `game/src/world-map-data.js` — the archipelago: islands, landmarks, lanterns.
- `game/src/terrain-heightfield.js` — one heightfield for walking, sailing,
  the minimap, the atlas and the pre-rendered ground.
- `game/src/tide-and-wind-systems.js` — veering wind, tide cycle, currents.
- `game/src/player-on-foot.js` — walking, sprinting, wading, swimming.
- `game/src/sail-skiff-physics.js` — heading vs. velocity, tacking, reef
  grounding, towing.
- `game/src/quest-chain.js` — the six tasks and every interaction.
- `game/src/npc-dialogue.js` — Saro, Wren, Toma, Ilya and Bram.
- `game/src/input-keyboard-mouse.js`, `game/src/camera-oblique.js` — input and
  the north-up oblique camera.
- `game/src/render-*.js` — ocean and route line, landmarks, Pell and Mothwing.
- `game/src/hud-minimap-and-compass.js` — quest card, compass, minimap, gauges.
- `game/src/full-chart-map-screen.js` — the fog-of-war atlas and fast travel.
- `game/src/particles-and-weather.js` — gulls, foam, dusk, lantern glow.
- `game/src/ambient-audio-synth.js` — procedural WebAudio, no audio files.
- `game/src/save-and-shot-states.js` — progress saving and staged shot states.
- `screenshots/` — four renders of the game itself; the first is the cover.

Everything — names, art, sounds and code — is original to this entry.
Licensed under the MIT License (see `LICENSE`).
