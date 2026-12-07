// Drawing only. 1280x720 logical canvas, camera follows ship in a 2600x1900 system.
import { FIELD, FONT, PALETTE, PLANETS, STATION, WIN, WORLD } from './config.js';
export const SCREEN_TITLE = 'title', SCREEN_PLAY = 'play', SCREEN_PAUSED = 'paused', SCREEN_OVER = 'over', SCREEN_WIN = 'win';
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const fonts = new Map();
  function text(v, x, y, size, color, align, bold) { const k = size + (bold ? 'b' : ''); if (!fonts.has(k)) fonts.set(k, `${bold ? '700 ' : ''}${size}px ${FONT}`); ctx.font = fonts.get(k); ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(String(v), x, y); }
  function panel(x, y, w, h) { ctx.fillStyle = PALETTE.panel; ctx.strokeStyle = PALETTE.panelBorder; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke(); }
  function bar(x, y, w, h, frac, color, bg) { ctx.fillStyle = bg || 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 4); ctx.fill(); ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w * Math.max(0, Math.min(1, frac)), h, 4); ctx.fill(); }
  function drawSpace(s, t) {
    ctx.fillStyle = PALETTE.bg; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const cam = s.cam;
    for (const n of s.nebulae) { const g = ctx.createRadialGradient(n.x - cam.x, n.y - cam.y, 10, n.x - cam.x, n.y - cam.y, n.r); g.addColorStop(0, n.c + '55'); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.fillRect(n.x - cam.x - n.r, n.y - cam.y - n.r, n.r * 2, n.r * 2); }
    for (const st of s.stars) { const x = st.x - cam.x * st.layer * 0.4, y = st.y - cam.y * st.layer * 0.4; const sx = ((x % FIELD.width) + FIELD.width) % FIELD.width, sy = ((y % FIELD.height) + FIELD.height) % FIELD.height; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t / 500 + st.tw); ctx.fillStyle = '#fff'; ctx.fillRect(sx, sy, st.r, st.r); }
    ctx.globalAlpha = 1;
    // central star
    const sx = WORLD.cx - cam.x, sy = WORLD.cy - cam.y;
    const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 220); sg.addColorStop(0, 'rgba(255,220,120,0.95)'); sg.addColorStop(0.25, 'rgba(255,160,60,0.55)'); sg.addColorStop(1, 'transparent'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 220, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(sx, sy, 88, 0, 7); ctx.fill(); ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sx, sy, 62, 0, 7); ctx.fill();
    text('SOL PRIME', sx - 38, sy + 112, 13, '#ffd166', 'left', true);
    // station
    drawStation(s);
    // planets
    for (const p of s.planets) drawPlanet(p, cam, t);
    // asteroids
    for (const a of s.asteroids) { ctx.save(); ctx.translate(a.x - cam.x, a.y - cam.y); ctx.rotate(a.rot); ctx.fillStyle = a.rich ? '#c78bff' : '#8a7f74'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const an = i / 8 * 6.28, rr = a.r * (0.75 + ((i * 37) % 10) / 40); const px = Math.cos(an) * rr, py = Math.sin(an) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fill(); ctx.fillStyle = a.rich ? '#e9d5ff' : '#b8a99a'; ctx.beginPath(); ctx.arc(-a.r * 0.2, -a.r * 0.2, a.r * 0.25, 0, 7); ctx.fill(); ctx.restore(); if (a.rich) { ctx.fillStyle = '#c78bff'; ctx.font = '11px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('◆ RICH', a.x - cam.x, a.y - cam.y - a.r - 6); } }
    // pirates
    for (const pi of s.pirates) { const x = pi.x - cam.x, y = pi.y - cam.y; ctx.save(); ctx.translate(x, y); ctx.rotate(pi.angle); ctx.fillStyle = '#ff5d6c'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, -9); ctx.lineTo(-5, 0); ctx.lineTo(-10, 9); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.fillStyle = '#ff8a94'; ctx.font = '10px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('PIRATE', x, y - 18); }
    for (const b of s.bullets) { ctx.fillStyle = '#ff8080'; ctx.beginPath(); ctx.arc(b.x - cam.x, b.y - cam.y, 4, 0, 7); ctx.fill(); }
    // waypoint
    if (s.waypoint) { const x = s.waypoint.x - cam.x, y = s.waypoint.y - cam.y; ctx.strokeStyle = '#4fd8ff'; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#4fd8ff'; ctx.font = '11px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('WAYPOINT', x, y - 18); }
    // ship + particles
    for (const pt of s.particles) { ctx.globalAlpha = pt.life / pt.max; ctx.fillStyle = pt.c; ctx.beginPath(); ctx.arc(pt.x - cam.x, pt.y - cam.y, 3, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    drawShip(s, cam);
    // flare overlay
    if (s.flare > 0 || s.flareWarn > 0) { ctx.fillStyle = s.flare > 0 ? 'rgba(255,80,40,0.18)' : 'rgba(255,160,40,0.10)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height); }
  }
  function drawStation(s) { const cam = s.cam, x = STATION.x - cam.x, y = STATION.y - cam.y; ctx.strokeStyle = '#4fd8ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, STATION.r, 0, 7); ctx.stroke(); ctx.fillStyle = '#12324a'; ctx.beginPath(); ctx.arc(x, y, STATION.r - 6, 0, 7); ctx.fill(); ctx.fillStyle = '#4fd8ff'; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.fillRect(x - STATION.r - 14, y - 3, 12, 6); ctx.fillRect(x + STATION.r + 2, y - 3, 12, 6); text('KESTREL STATION', x - 52, y - STATION.r - 10, 12, '#4fd8ff', 'left', true); }
  function drawPlanet(p, cam, t) {
    const x = p.x - cam.x, y = p.y - cam.y;
    const g = ctx.createRadialGradient(x - p.r * 0.3, y - p.r * 0.3, 4, x, y, p.r * 1.6); g.addColorStop(0, p.color + '44'); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, p.r * 1.6, 0, 7); ctx.fill();
    const pg = ctx.createRadialGradient(x - p.r * 0.35, y - p.r * 0.35, 4, x, y, p.r); pg.addColorStop(0, p.color); pg.addColorStop(1, p.dark); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.3 + p.r) * p.r * 0.5, y + Math.cos(i * 1.7) * p.r * 0.45, p.r * 0.16, 0, 7); ctx.fill(); }
    if (p.name === 'Jovara') { ctx.strokeStyle = 'rgba(232,176,106,0.85)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(x, y, p.r * 1.55, p.r * 0.32, -0.35, 0, 7); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, p.r * 1.35, p.r * 0.26, -0.35, 0, 7); ctx.stroke(); }
    if (p.surveyed) { ctx.strokeStyle = '#5df2a6'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(x, y, p.r + 7, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    text(p.name.toUpperCase(), x, y - p.r - 22, 15, '#fff', 'center', true);
    text(p.type + ' · ' + p.res, x, y - p.r - 7, 11, '#cfe0ff', 'center');
    if (!p.surveyed) { text('◈ UNSURVEYED — press E nearby', x, y + p.r + 18, 11, '#ffd166', 'center'); } else { text('✓ SURVEYED', x, y + p.r + 18, 11, '#5df2a6', 'center', true); }
  }
  function drawShip(s, cam) {
    const sh = s.ship, x = sh.x - cam.x, y = sh.y - cam.y;
    if (sh.invuln > 0 && Math.floor(sh.invuln * 10) % 2 === 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sh.angle);
    if (sh.thrusting) { ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(-14, -5); ctx.lineTo(-26 - Math.random() * 8, 0); ctx.lineTo(-14, 5); ctx.closePath(); ctx.fill(); }
    const g = ctx.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, '#2b6cb0'); g.addColorStop(1, '#9be8ff'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-12, -11); ctx.lineTo(-6, 0); ctx.lineTo(-12, 11); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(6, 0, 3.5, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#eaf2ff'; ctx.font = '11px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('KESTREL-9', x, y - 22);
  }
  function drawHud(s, best) {
    panel(0, 0, FIELD.width, 64); ctx.fillStyle = '#0a1428'; ctx.fillRect(0, 0, FIELD.width, 64);
    text('ASTRAL SALVAGE', 16, 26, 20, '#fff', 'left', true); text('KESTREL-9', 16, 46, 12, '#4fd8ff', 'left', true);
    const items = [['◈ RELICS', s.relics + ' / ' + WIN.relics, '#c78bff'], ['⬡ CREDITS', s.credits + ' Cr', '#ffd166'], ['▣ ORE', s.ore, '#e07840'], ['◆ XENO', s.xeno, '#5df2a6'], ['◐ He-3', s.he3, '#4fd8ff']];
    let x = 210; for (const [l, v, c] of items) { text(l, x, 22, 11, PALETTE.muted, 'left', true); text(v, x, 46, 19, c, 'left', true); x += l.includes('CREDITS') ? 130 : 105; }
    const sh = s.ship;
    text('HULL', 880, 20, 11, PALETTE.muted, 'left', true); bar(930, 11, 92, 10, sh.hull / sh.maxHull, sh.hull > 40 ? '#5df2a6' : '#ff5d6c'); text(Math.round(sh.hull) + '%', 1028, 21, 12, '#fff', 'left', true);
    text('FUEL', 880, 44, 11, PALETTE.muted, 'left', true); bar(930, 35, 92, 10, sh.fuel / 100, '#ff9f43'); text(Math.round(sh.fuel) + '%', 1028, 45, 12, '#fff', 'left', true);
    text('OBJ ' + s.surveyed + '/6 worlds · ' + s.relics + '/' + WIN.relics + ' relics', 1080, 22, 11, '#ffd166', 'left', true); text('BEST ' + best + ' Cr', 1080, 44, 11, PALETTE.muted, 'left');
    // minimap
    const mx = FIELD.width - 218, my = 76, mw = 202, mh = 132;
    panel(mx, my, mw, mh); text('STAR MAP  [M]', mx + 10, my + 18, 11, '#9fb4d8', 'left', true);
    const kx = mw / WORLD.width, ky = mh / WORLD.height;
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(mx + WORLD.cx * kx, my + 18 + WORLD.cy * ky * 0.85, 5, 0, 7); ctx.fill();
    for (const p of s.planets) { ctx.fillStyle = p.surveyed ? '#5df2a6' : p.color; ctx.beginPath(); ctx.arc(mx + p.x * kx, my + 18 + p.y * ky * 0.85, p.surveyed ? 4 : 3, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#4fd8ff'; ctx.beginPath(); ctx.arc(mx + STATION.x * kx, my + 18 + STATION.y * ky * 0.85, 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mx + s.ship.x * kx, my + 18 + s.ship.y * ky * 0.85, 4, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(mx + s.ship.x * kx, my + 18 + s.ship.y * ky * 0.85, 7, 0, 7); ctx.stroke();
    // log panel bottom-left
    panel(12, FIELD.height - 168, 430, 156); text('▤ MISSION LOG', 26, FIELD.height - 144, 13, '#ffd166', 'left', true);
    s.log.slice(0, 5).forEach((e, i) => { text(e.t + '  ' + e.text, 26, FIELD.height - 122 + i * 22, 12.5, i === 0 ? '#fff' : '#b9c9e8', 'left'); });
    // context hint bottom-centre
    let hint = 'WASD / Arrows fly · Click = autopilot · Space brake · E scan/mine · M map · P pause · R restart · N mute';
    if (s.target) hint = `▶ ${s.target.name} — ${s.target.dist}m away · press E to ${s.target.kind === 'planet' ? 'SCAN' : 'MINE'}`;
    if (Math.hypot(s.ship.x - STATION.x, s.ship.y - STATION.y) < STATION.r + 70) hint = '★ DOCKED AT STATION — refuelling + repairing · cargo auto-sold · 1 Engine 250Cr · 2 Drill 200Cr · 3 Shield 300Cr';
    if (s.flareWarn > 0) hint = '⚠ SOLAR FLARE INCOMING — ' + Math.ceil(s.flareWarn) + 's — hide behind a planet!';
    panel(462, FIELD.height - 36, 806, 24); text(hint, 474, FIELD.height - 19, 12.5, '#eaf2ff', 'left');
    if (s.showMap) drawBigMap(s);
  }
  function drawBigMap(s) {
    ctx.fillStyle = 'rgba(2,6,16,0.82)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(240, 80, 800, 560); text('STAR MAP — SOL PRIME SYSTEM', 640, 122, 24, '#fff', 'center', true);
    const ox = 280, oy = 150, kx = 720 / WORLD.width, ky = 460 / WORLD.height;
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(ox + WORLD.cx * kx, oy + WORLD.cy * ky, 16, 0, 7); ctx.fill(); text('SOL PRIME', ox + WORLD.cx * kx, oy + WORLD.cy * ky + 30, 12, '#ffd166', 'center', true);
    for (const p of s.planets) { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(ox + p.x * kx, oy + p.y * ky, 14, 0, 7); ctx.fill(); text(p.name + ' — ' + p.type, ox + p.x * kx, oy + p.y * ky - 20, 12, '#fff', 'center', true); text((p.surveyed ? '✓ SURVEYED · ' : '◈ UNSURVEYED · ') + p.res, ox + p.x * kx, oy + p.y * ky + 26, 11, p.surveyed ? '#5df2a6' : '#ffd166', 'center'); }
    ctx.fillStyle = '#4fd8ff'; ctx.beginPath(); ctx.arc(ox + STATION.x * kx, oy + STATION.y * ky, 10, 0, 7); ctx.fill(); text('KESTREL STATION', ox + STATION.x * kx, oy + STATION.y * ky + 28, 12, '#4fd8ff', 'center', true);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ox + s.ship.x * kx, oy + s.ship.y * ky, 6, 0, 7); ctx.fill(); text('YOU — KESTREL-9', ox + s.ship.x * kx, oy + s.ship.y * ky + 22, 12, '#fff', 'center', true);
    text('Press M to close · Click a planet on the main view to autopilot there', 640, 612, 13, PALETTE.muted, 'center');
  }
  function drawCenterPanel(title, lines, prompt, accent) {
    panel(340, 130, 600, 460); text(title, 640, 190, 40, accent || '#fff', 'center', true);
    lines.forEach((l, i) => text(l, 640, 240 + i * 30, 17, i === 0 ? '#fff' : '#b9c9e8', 'center'));
    text(prompt, 640, 560, 18, '#ffd166', 'center', true);
  }
  function draw(state, screen, best, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PALETTE.bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - FIELD.width * scale) / 2, (canvas.height - FIELD.height * scale) / 2);
    drawSpace(state, t || 0);
    drawHud(state, best);
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(2,6,16,0.55)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawCenterPanel('ASTRAL SALVAGE', ['KESTREL-9  ·  a salvage run in the Sol Prime system', '', 'Survey all 6 worlds. Recover 7 Relics. Reach 5,000 Cr.', 'Mine asteroids · dodge pirates · watch for solar flares', 'Dock at Kestrel Station to refuel, repair and upgrade.', ''], 'Press SPACE or CLICK to launch', '#4fd8ff');
      text('★ $175 BOUNTY ENTRY — MAKE THE BEST SPACE EXPLORATION GAME', 640, 500, 13, '#ffd166', 'center', true);
    } else if (screen === SCREEN_PAUSED) drawCenterPanel('PAUSED', ['The system waits for you.', 'Hull ' + Math.round(state.ship.hull) + '% · Fuel ' + Math.round(state.ship.fuel) + '% · ' + state.credits + ' Cr'], 'Press P to resume · R to restart', '#ffd166');
    else if (screen === SCREEN_WIN) drawCenterPanel('MISSION COMPLETE ★', ['All 7 Relics recovered — the Kestrel-9 is legend.', 'Credits ' + state.credits + ' Cr · Worlds surveyed ' + state.surveyed + '/6 · Asteroids mined ' + state.mined, 'Pirates dodged · Hull ' + Math.round(state.ship.hull) + '% · Time ' + Math.floor(state.elapsed / 60) + ':' + String(Math.floor(state.elapsed % 60)).padStart(2, '0')], 'Press SPACE or CLICK to fly again', '#5df2a6');
    else if (screen === SCREEN_OVER) drawCenterPanel('KESTREL-9 LOST', [state.lostReason || 'Hull destroyed', 'Credits ' + state.credits + ' Cr · Relics ' + state.relics + '/7 · Worlds ' + state.surveyed + '/6'], 'Press SPACE or CLICK to try again · R to restart', '#ff5d6c');
  }
  function resize() { const r = window.devicePixelRatio || 1; canvas.width = Math.round(window.innerWidth * r); canvas.height = Math.round(window.innerHeight * r); canvas.style.width = '100%'; canvas.style.height = '100%'; }
  resize(); window.addEventListener('resize', resize);
  return { draw };
}
