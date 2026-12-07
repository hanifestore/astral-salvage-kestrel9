// World simulation: ship physics, planets, asteroids, pirates, resources, log, win/lose.
// No drawing, no browser APIs here. step(dt, input, harmless) advances one fixed step.
// input: {ax, ay, brake, interact, waypoint:{x,y}|null, buy:0|1|2|3}
import { FIELD, PLANETS, SHIP, STATION, WIN, WORLD } from './config.js';
export const EVENT_HIT = 1, EVENT_MINE = 2, EVENT_SCAN = 4, EVENT_OVER = 8, EVENT_WIN = 16, EVENT_BUY = 32, EVENT_FLARE = 64;
function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
export function createWorld(random) {
  const stars = [], nebulae = [];
  for (let i = 0; i < 220; i++) stars.push({ x: random() * WORLD.width, y: random() * WORLD.height, r: 0.6 + random() * 1.8, tw: random() * 6.28, layer: 1 + (i % 3) * 0.25 });
  for (let i = 0; i < 7; i++) nebulae.push({ x: 300 + random() * 2000, y: 200 + random() * 1500, r: 260 + random() * 320, c: ['#1b2a6b', '#5b1b6b', '#0b4a5a', '#6b2a1b'][i % 4] });
  const state = {};
  function reset() {
    state.ship = { x: STATION.x + 70, y: STATION.y + 40, vx: 0, vy: 0, angle: -0.6, hull: 100, maxHull: 100, fuel: 100, invuln: 0, thrusting: false };
    state.credits = 120; state.ore = 0; state.xeno = 0; state.he3 = 0; state.relics = 0;
    state.elapsed = 0; state.surveyed = 0; state.mined = 0; state.kills = 0;
    state.won = false; state.lost = false; state.lostReason = ''; state.flare = 0; state.flareTimer = 45; state.flareWarn = 0;
    state.showMap = false; state.muted = false; state.waypoint = null; state.target = null;
    state.upgrades = { engine: 0, drill: 0, shield: 0 };
    state.log = [];
    state.planets = PLANETS.map((p) => ({ ...p, surveyed: false, scanT: 0 }));
    state.asteroids = [];
    for (let i = 0; i < 30; i++) {
      let x, y, ok = false;
      while (!ok) { x = 200 + random() * 2200; y = 200 + random() * 1500; ok = state.planets.every((p) => dist(x, y, p.x, p.y) > p.r + 90) && dist(x, y, WORLD.cx, WORLD.cy) > 180 && dist(x, y, STATION.x, STATION.y) > 120; }
      state.asteroids.push({ x, y, r: 10 + random() * 16, hp: 3, rich: random() < 0.25, rot: random() * 6.28, vr: (random() - 0.5) * 0.6, vx: (random() - 0.5) * 8, vy: (random() - 0.5) * 8 });
    }
    state.pirates = [];
    for (let i = 0; i < 3; i++) state.pirates.push({ x: 600 + random() * 1400, y: 700 + random() * 700, vx: 0, vy: 0, hp: 3, fireT: 2 + random() * 2, angle: 0 });
    state.bullets = []; state.particles = []; state.stars = stars; state.nebulae = nebulae;
    state.cam = { x: state.ship.x - FIELD.width / 2, y: state.ship.y - FIELD.height / 2 };
    log('08:00', 'Kestrel-9 launched from Kestrel Station. Survey all 6 worlds.');
    log('08:01', 'Objective: collect 7 Relics — scan planets, mine rich asteroids.');
  }
  function log(t, text) { state.log.unshift({ t, text }); if (state.log.length > 8) state.log.pop(); }
  function stamp() { const m = 8 + Math.floor(state.elapsed / 60); const s = Math.floor(state.elapsed % 60); return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; }
  function addRes(key, n) { if (key === 'ore') state.ore += n; else if (key === 'xeno') state.xeno += n; else if (key === 'he3') state.he3 += n; else if (key === 'relic') state.relics += n; }
  function sell() { const v = state.ore * 8 + state.xeno * 22 + state.he3 * 15; if (v > 0) { state.credits += v; log(stamp(), `Sold cargo at station: +${v} Cr`); state.ore = 0; state.xeno = 0; state.he3 = 0; } }
  function step(dt, inp, harmless) {
    let ev = 0; const s = state.ship;
    state.elapsed += dt;
    // solar flare cycle
    state.flareTimer -= dt;
    if (state.flareTimer <= 0) { state.flareWarn = 6; state.flareTimer = 55 + random() * 20; }
    if (state.flareWarn > 0) { state.flareWarn -= dt; if (state.flareWarn <= 0) { state.flare = 1.2; ev |= EVENT_FLARE; log(stamp(), 'SOLAR FLARE! Hull taking damage — hide behind a planet!'); } }
    if (state.flare > 0) { state.flare -= dt; if (!harmless) { s.hull -= 6 * dt; } }
    // thrust / waypoint autopilot
    let ax = inp.ax || 0, ay = inp.ay || 0;
    if (inp.waypoint) {
      const dx = inp.waypoint.x - s.x, dy = inp.waypoint.y - s.y, d = Math.hypot(dx, dy);
      if (d < 24) state.waypoint = null; else { ax = dx / d; ay = dy / d; }
    }
    const mag = Math.hypot(ax, ay);
    s.thrusting = mag > 0.1 && s.fuel > 0;
    if (s.thrusting) {
      const th = SHIP.thrust * (1 + 0.25 * state.upgrades.engine);
      s.vx += (ax / (mag || 1)) * th * dt; s.vy += (ay / (mag || 1)) * th * dt;
      s.angle = Math.atan2(ay, ax); s.fuel = Math.max(0, s.fuel - SHIP.fuelDrain * dt);
      if (random() < 0.5) state.particles.push({ x: s.x - Math.cos(s.angle) * 16, y: s.y - Math.sin(s.angle) * 16, vx: -Math.cos(s.angle) * 60 + (random() - 0.5) * 30, vy: -Math.sin(s.angle) * 60 + (random() - 0.5) * 30, life: 0.4, max: 0.4, c: '#ffb347' });
    }
    if (inp.brake) { s.vx *= Math.pow(0.12, dt); s.vy *= Math.pow(0.12, dt); }
    const sp = Math.hypot(s.vx, s.vy), max = SHIP.maxSpeed * (1 + 0.2 * state.upgrades.engine);
    if (sp > max) { s.vx *= max / sp; s.vy *= max / sp; }
    s.x += s.vx * dt; s.y += s.vy * dt;
    s.x = Math.max(40, Math.min(WORLD.width - 40, s.x)); s.y = Math.max(40, Math.min(WORLD.height - 40, s.y));
    if (s.invuln > 0) s.invuln -= dt;
    // station: refuel / repair / sell / buy
    const dStation = dist(s.x, s.y, STATION.x, STATION.y);
    if (dStation < STATION.r + 70) {
      s.fuel = Math.min(100, s.fuel + 22 * dt); s.hull = Math.min(s.maxHull, s.hull + 6 * dt);
      if (state.ore + state.xeno + state.he3 > 0 && Math.floor(state.elapsed * 2) !== Math.floor((state.elapsed - dt) * 2)) sell();
      if (inp.buy === 1 && state.credits >= 250 && state.upgrades.engine < 3) { state.credits -= 250; state.upgrades.engine++; ev |= EVENT_BUY; log(stamp(), 'Bought ENGINE Mk+' + state.upgrades.engine + ' — thrust up'); }
      if (inp.buy === 2 && state.credits >= 200 && state.upgrades.drill < 3) { state.credits -= 200; state.upgrades.drill++; ev |= EVENT_BUY; log(stamp(), 'Bought DRILL Mk+' + state.upgrades.drill + ' — mining yield up'); }
      if (inp.buy === 3 && state.credits >= 300 && state.upgrades.shield < 3) { state.credits -= 300; state.upgrades.shield++; state.maxHull += 25; s.hull = state.maxHull; ev |= EVENT_BUY; log(stamp(), 'Bought SHIELD Mk+' + state.upgrades.shield + ' — max hull +' + 25); }
    }
    // planets: scan / interact
    state.target = null;
    for (const p of state.planets) {
      const d = dist(s.x, s.y, p.x, p.y);
      if (d < p.r + 90) { state.target = { kind: 'planet', name: p.name, planet: p, dist: Math.round(d) }; }
      if (inp.interact && d < p.r + 80) {
        if (!p.surveyed) {
          p.surveyed = true; state.surveyed++; const y = p.yield * (1 + 0.3 * state.upgrades.drill);
          addRes(p.resKey, p.resKey === 'relic' ? 1 : Math.round(y)); state.credits += 120;
          if (p.resKey === 'relic') state.relics += 0; // relic counted via addRes above (1)
          // fix double-count: addRes already added 1 relic; credits bonus only
          log(stamp(), `Surveyed ${p.name} (${p.type}) — found ${p.res} +${p.resKey === 'relic' ? 1 : Math.round(y)}${p.resKey === 'relic' ? ' ◈ Relic' : ''} · +120 Cr`);
          ev |= EVENT_SCAN;
        } else { state.credits += 20; log(stamp(), `Re-scanned ${p.name} — survey data +20 Cr`); }
        inp.interact = false;
      }
    }
    // star hazard
    if (dist(s.x, s.y, WORLD.cx, WORLD.cy) < 130 && s.invuln <= 0 && !harmless) { s.hull -= 30 * dt; if (random() < 0.1) log(stamp(), 'WARNING: too close to Sol Prime!'); }
    // asteroids
    for (const a of state.asteroids) {
      a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.vr * dt;
      const d = dist(s.x, s.y, a.x, a.y);
      if (d < a.r + 70 && !state.target) state.target = { kind: 'asteroid', name: a.rich ? 'Rich Asteroid' : 'Asteroid', ast: a, dist: Math.round(d) };
      if (inp.interact && d < a.r + 55) {
        a.hp -= 1; const y = (a.rich ? 10 : 6) * (1 + 0.35 * state.upgrades.drill);
        state.ore += Math.round(y); state.credits += 15; state.mined++;
        log(stamp(), `Mined ${a.rich ? 'rich ' : ''}asteroid — Ore +${Math.round(y)} · +15 Cr`);
        ev |= EVENT_MINE;
        if (a.rich && random() < 0.5) { state.relics++; log(stamp(), 'Found Xenocrystal vein in asteroid — Relic +1 ◈'); }
        if (a.hp <= 0) { a.x = 200 + random() * 2200; a.y = 200 + random() * 1500; a.hp = 3; a.rich = random() < 0.25; }
        inp.interact = false;
      }
      if (d < a.r + s.radius && s.invuln <= 0 && !harmless) { s.hull -= 9; s.invuln = 1; s.vx = -s.vx * 0.5; s.vy = -s.vy * 0.5; ev |= EVENT_HIT; log(stamp(), 'Asteroid impact! Hull -9'); }
    }
    // pirates
    for (const pi of state.pirates) {
      const d = dist(s.x, s.y, pi.x, pi.y);
      if (d < 420) { const dx = (s.x - pi.x) / d, dy = (s.y - pi.y) / d; pi.vx += dx * 90 * dt; pi.vy += dy * 90 * dt; pi.fireT -= dt; if (pi.fireT <= 0) { pi.fireT = 1.6; state.bullets.push({ x: pi.x, y: pi.y, vx: dx * 260, vy: dy * 260, life: 2 }); } }
      else { pi.vx += (random() - 0.5) * 40 * dt; pi.vy += (random() - 0.5) * 40 * dt; }
      const ps = Math.hypot(pi.vx, pi.vy); if (ps > 130) { pi.vx *= 130 / ps; pi.vy *= 130 / ps; }
      pi.x += pi.vx * dt; pi.y += pi.vy * dt; pi.angle = Math.atan2(pi.vy, pi.vx);
      if (d < 26 && s.invuln <= 0 && !harmless) { s.hull -= 12; s.invuln = 1; ev |= EVENT_HIT; log(stamp(), 'Pirate drone rammed us! Hull -12'); }
    }
    for (const b of state.bullets) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (dist(b.x, b.y, s.x, s.y) < 18 && s.invuln <= 0 && !harmless) { s.hull -= 7; s.invuln = 0.8; b.life = 0; ev |= EVENT_HIT; log(stamp(), 'Pirate fire hit! Hull -7'); } }
    state.bullets = state.bullets.filter((b) => b.life > 0);
    for (const pt of state.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; }
    state.particles = state.particles.filter((p) => p.life > 0);
    // win / lose
    if (!state.won && state.relics >= WIN.relics) { state.won = true; state.credits += 500; log(stamp(), 'ALL 7 RELICS RECOVERED — mission complete! +500 Cr bonus'); ev |= EVENT_WIN; }
    if (!state.lost && !harmless && (s.hull <= 0 || s.fuel <= 0)) { state.lost = true; state.lostReason = s.hull <= 0 ? 'Hull destroyed' : 'Out of fuel — adrift in the dark'; ev |= EVENT_OVER; }
    // camera
    state.cam.x += ((s.x - FIELD.width / 2) - state.cam.x) * Math.min(1, dt * 5);
    state.cam.y += ((s.y - FIELD.height / 2) - state.cam.y) * Math.min(1, dt * 5);
    state.cam.x = Math.max(-80, Math.min(WORLD.width - FIELD.width + 80, state.cam.x));
    state.cam.y = Math.max(-80, Math.min(WORLD.height - FIELD.height + 80, state.cam.y));
    return ev;
  }
  reset();
  return { state, reset, step, log };
}
