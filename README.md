[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/hanifestore/astral-salvage-kestrel9/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/hanifestore/astral-salvage-kestrel9/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

# ASTRAL SALVAGE: Kestrel-9

Entry for the make.fun bounty **“Make the best space exploration game”** ($175, ends Mon 7 Dec 2026, 12:00 UTC / 19:00 WIB). Top 50 share $175; 1st $35.

## The game

You pilot the salvage ship **Kestrel-9** in the Sol Prime star system. Survey all
**6 worlds**, recover **7 Relics**, and reach **5,000 Cr**.

- **Worlds:** Thalassa (Verdant Haven, Xenocrystals), Ferrum (Rust Desert, Ore),
  Glaciem (Ice World, Helium-3), Jovara (ringed gas giant, Helium-3),
  Pyra (Lava World, Ore), Vigil (Derelict Station, Relic) — plus Kestrel Station
  and a central star, Sol Prime.
- **Fly:** inertia + thrust, click anywhere to set an autopilot waypoint.
- **Scan / mine:** press **E** near a planet to survey it (first survey gives a
  Relic + resources + 120 Cr); press **E** near an asteroid to mine Ore.
  Rich (purple) asteroids can hide a Xenocrystal Relic.
- **Resources:** Ore, Xenocrystals, Helium-3, Fuel, Hull %, Credits. Cargo is
  auto-sold when docked at Kestrel Station. Fuel drains on thrust; docking
  refuels and repairs.
- **Hazards:** pirate drones (they ram and shoot), asteroid collisions,
  solar-flare warnings (hide behind a planet), and Sol Prime itself burns you
  if you fly too close.
- **Upgrades at the station (keys 1 / 2 / 3):** Engine 250 Cr, Drill 200 Cr,
  Shield 300 Cr (up to Mk+3 each).
- **Win:** collect 7 Relics → Mission Complete screen with stats.
  **Lose:** hull 0% or fuel 0% → Kestrel-9 Lost screen.
- **Sound:** procedural WebAudio beeps / thrust hum only, **N** to mute.
  No external files, fonts, images, sounds, or network requests — everything
  is local and procedural, so the game works offline from static files.
- **Seeded world:** `?seed=1` gives the same system every time, so the
  screenshots are reproducible.

## Controls

| Key / input | Action |
|---|---|
| WASD / Arrow keys | Thrust |
| Mouse click | Autopilot waypoint |
| Space | Brake |
| E | Scan planet / mine asteroid |
| M | Star map (full-screen) |
| P / Esc | Pause |
| R | Restart |
| 1 / 2 / 3 | Buy Engine / Drill / Shield at station |
| N | Mute sound |

## Play locally

```sh
node serve.ts          # then open http://localhost:8080
```

## Screenshots

`shots.json` stages 4 shots (first is the cover):

| File | Scene |
|---|---|
| `screenshots/1-start.jpg` | Title screen, ship docked at station, HUD + star map |
| `screenshots/2-play.jpg` | Mid-game near Jovara: pirates, rich asteroids, log, high resources |
| `screenshots/3-end.jpg` | Mission Complete (7/7 Relics, 5,240 Cr) |
| `screenshots/4-map.jpg` | Full-screen star map of all 6 worlds |

They are real renders of this game at 1280×720 (headless Chromium,
`?shot=…&seed=1`, JPEG quality 80, each < 256 KiB) — not mock-ups.

## Submit (you do this — needs your own accounts)

This entry is **not** submitted. To submit it yourself:

1. Create a GitHub repo containing this `entry/` folder (or push it as-is).
2. Follow the kit’s submit flow for this bounty (kit CLI `bundle` / `submit`
   steps in the make.fun docs / `make.fun/skill.md`) — it copies `game/` +
   `screenshots/` and writes `dossier.json` via `main.ts`.
3. You need your own make.fun account, a linked Solana wallet, and your own
   API key for the kit CLI. **No credentials are stored in this repo.**

Verify the bundle locally first:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # must exit 0, writes out/dossier.json
```
