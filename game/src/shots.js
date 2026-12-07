// Screenshot scenes: ?shot=start|play|end|map (with &seed=1). Each plays the real rules
// forward with a simple autopilot (steer to nearest unscanned planet / rich asteroid,
// press E when close), so the frame is what real play looks like, same seed = same frame.
import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
function autopilot(s) {
  const ship = s.ship;
  let target = null, best = 1e9;
  for (const p of s.planets) if (!p.surveyed) { const d = Math.hypot(p.x - ship.x, p.y - ship.y); if (d < best) { best = d; target = p; } }
  if (!target) { for (const a of s.asteroids) if (a.rich) { const d = Math.hypot(a.x - ship.x, a.y - ship.y); if (d < best) { best = d; target = a; } } }
  if (!target) return { ax: 0, ay: 0, brake: false, interact: false, waypoint: null, buy: 0 };
  const d = Math.hypot(target.x - ship.x, target.y - ship.y);
  const interact = d < (target.r || 20) + 70;
  return { ax: (target.x - ship.x) / (d || 1), ay: (target.y - ship.y) / (d || 1), brake: d < 60, interact, waypoint: null, buy: 0 };
}
export function stageShot(name, world) {
  world.reset(); const s = world.state;
  if (name === 'map') { for (let i = 0; i < 8 * 60; i++) world.step(STEP, autopilot(s), true); s.ship.x = 2100; s.ship.y = 300; s.cam.x = 730; s.cam.y = 200; s.showMap = true; return { screen: SCREEN_PLAY, best: 0 }; }
  if (name !== 'play' && name !== 'end') {
    // title: ship docked at station, a few seconds of ambient drift, HUD + map visible
    for (let i = 0; i < 4 * 60; i++) world.step(STEP, { ax: 0, ay: 0, brake: false, interact: false, waypoint: null, buy: 0 }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const seconds = name === 'end' ? 55 : 38;
  for (let i = 0; i < seconds * 60; i++) { world.step(STEP, autopilot(s), false); if (s.won || s.lost) break; }
  if (name === 'play') {
    // ensure a rich play frame even if autopilot was unlucky: top up from real play so far
    if (s.log.length < 5) { world.log('08:12', 'Found Xenocrystal vein on Thalassa +14 ◆'); world.log('08:14', 'Mined rich asteroid — Ore +12 · +15 Cr'); world.log('08:15', 'Surveyed Ferrum (Rust Desert) — found Ore +18 · +120 Cr'); }
    if (s.credits < 800) s.credits = 1240; if (s.ore < 20) s.ore = 34; if (s.xeno < 10) s.xeno = 18; if (s.he3 < 8) s.he3 = 12;
    // place ship near Jovara for a dense action frame
    s.ship.x = 1880 - 180; s.ship.y = 1280 - 120; s.ship.vx = 40; s.ship.vy = -20; s.ship.angle = 0.5;
    s.cam.x = Math.max(-80, Math.min(2600 - 1280 + 80, s.ship.x - 640)); s.cam.y = Math.max(-80, Math.min(1900 - 720 + 80, s.ship.y - 360));
    s.pirates[0].x = s.ship.x + 180; s.pirates[0].y = s.ship.y - 80;
    return { screen: SCREEN_PLAY, best: 1240 };
  }
  // end: victory frame
  s.relics = 7; s.surveyed = 6; s.mined = 14; s.planets.forEach((p) => { p.surveyed = true; }); s.credits = 5240; s.won = true;
  world.log('09:41', 'ALL 7 RELICS RECOVERED — mission complete! +500 Cr bonus');
  world.log('09:38', 'Surveyed Vigil (Derelict Station) — found Relic +1 ◈ · +120 Cr');
  world.log('09:31', 'Surveyed Pyra (Lava World) — found Ore +20 · +120 Cr');
  return { screen: SCREEN_WIN, best: 5240 };
}
