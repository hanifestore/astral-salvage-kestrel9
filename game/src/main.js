// Boot + loop. ?seed=N fixes the world. ?shot=start|play|end|map stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_HIT, EVENT_MINE, EVENT_OVER, EVENT_SCAN, EVENT_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_INTERACT, ACTION_MAP, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
function readBest() { try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; } }
function saveBest(v) { try { window.localStorage.setItem(BEST_KEY, String(v)); } catch {} }
function runShot(name) {
  const scene = stageShot(name, world); let painted = 0;
  function paint() { renderer.draw(world.state, scene.screen, scene.best, performance.now()); painted += 1; if (painted < 2) requestAnimationFrame(paint); else window.__shotReady = true; }
  requestAnimationFrame(paint);
}
function runGame() {
  let screen = SCREEN_TITLE, best = readBest(), acc = 0, last = performance.now();
  const input = createInput(canvas, (lx, ly) => {
    audio.unlock(); audio.click();
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_WIN) { world.reset(); screen = SCREEN_PLAY; return; }
    if (screen !== SCREEN_PLAY) return;
    // logical -> world via camera
    world.state.waypoint = { x: world.state.cam.x + lx, y: world.state.cam.y + ly };
  });
  function announce(m) { status.textContent = m; }
  function handle() {
    const a = input.takeActions();
    if (a & ACTION_MUTE) { const m = audio.toggleMute(); world.state.muted = m; announce(m ? 'Sound off.' : 'Sound on.'); }
    if (a & ACTION_MAP && screen === SCREEN_PLAY) world.state.showMap = !world.state.showMap;
    if (a & ACTION_RESTART && screen !== SCREEN_TITLE) { world.reset(); screen = SCREEN_PLAY; announce('Restarted.'); return; }
    if (a & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_WIN)) { audio.unlock(); world.reset(); screen = SCREEN_PLAY; announce('Playing. Survey all 6 worlds, collect 7 relics.'); }
    else if (a & ACTION_PAUSE && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
    else if (a & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); }
    if (a & ACTION_INTERACT && screen === SCREEN_PLAY) world._interact = true;
  }
  function frame(now) {
    requestAnimationFrame(frame); acc += Math.min((now - last) / 1000, MAX_FRAME); last = now; handle();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (acc >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        const v = input.vector();
        const inp = { ax: v.x, ay: v.y, brake: input.brake(), interact: !!world._interact, waypoint: world.state.waypoint, buy: input.takeBuy() };
        world._interact = false;
        const ev = world.step(STEP, inp, screen === SCREEN_TITLE);
        audio.thrust(screen === SCREEN_PLAY && world.state.ship.thrusting);
        if (ev & EVENT_SCAN) audio.scan(); if (ev & EVENT_MINE) audio.mine(); if (ev & EVENT_HIT) audio.hit();
        if (ev & EVENT_WIN) { screen = SCREEN_WIN; audio.win(); if (world.state.credits > best) { best = world.state.credits; saveBest(best); } announce('Mission complete!'); }
        else if (ev & EVENT_OVER) { screen = SCREEN_OVER; audio.hit(); announce('Kestrel-9 lost. ' + world.state.lostReason); }
        acc -= STEP;
      }
    } else acc = 0;
    renderer.draw(world.state, screen, best, now);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && screen === SCREEN_PLAY) screen = SCREEN_PAUSED; });
  announce('Astral Salvage: Kestrel-9. Press Space or click to launch.');
  requestAnimationFrame(frame);
}
if (shot) runShot(shot); else runGame();
