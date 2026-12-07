// ASTRAL SALVAGE: Kestrel-9 — tuning, colours, planets. Logical playfield is 1280x720;
// the world itself is a 2600x1900 star system, the camera follows the ship.
export const FIELD = { width: 1280, height: 720 };
export const WORLD = { width: 2600, height: 1900, cx: 1300, cy: 950 };
export const STEP = 1 / 60;
export const BEST_KEY = 'astral-salvage-kestrel9.best';
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const PALETTE = {
  bg: '#04060f', panel: 'rgba(8,16,34,0.88)', panelBorder: '#2b4a7a',
  text: '#eaf2ff', muted: '#9fb4d8', accent: '#ffd166', cyan: '#4fd8ff',
  green: '#5df2a6', red: '#ff5d6c', orange: '#ff9f43', purple: '#c78bff',
};
export const SHIP = { thrust: 260, maxSpeed: 320, brake: 3.2, radius: 14, fuelDrain: 1.6 };
export const WIN = { relics: 7, credits: 5000 };
export const PLANETS = [
  { name: 'Thalassa', type: 'Verdant Haven', x: 940, y: 620, r: 52, color: '#3ecf8e', dark: '#0e5c38', res: 'Xenocrystals', resKey: 'xeno', yield: 14, blurb: 'Living oceans, crystal reefs' },
  { name: 'Ferrum', type: 'Rust Desert', x: 1760, y: 640, r: 46, color: '#e07840', dark: '#7a2e12', res: 'Ore', resKey: 'ore', yield: 18, blurb: 'Iron dunes, old mining rigs' },
  { name: 'Glaciem', type: 'Ice World', x: 760, y: 1250, r: 44, color: '#bfe9ff', dark: '#3a6d8f', res: 'Helium-3', resKey: 'he3', yield: 12, blurb: 'Frozen seas, He-3 vents' },
  { name: 'Jovara', type: 'Ringed Gas Giant', x: 1880, y: 1280, r: 78, color: '#e8b06a', dark: '#8a5a24', res: 'Helium-3', resKey: 'he3', yield: 16, blurb: 'Storm bands, ring ice' },
  { name: 'Pyra', type: 'Lava World', x: 1300, y: 1650, r: 40, color: '#ff5d3a', dark: '#6e1400', res: 'Ore', resKey: 'ore', yield: 20, blurb: 'Magma flows, rare metals' },
  { name: 'Vigil', type: 'Derelict Station', x: 1300, y: 330, r: 34, color: '#9fb4d8', dark: '#33415e', res: 'Relic', resKey: 'relic', yield: 1, blurb: 'Silent station, lost crew' },
];
export const STATION = { name: 'KESTREL STATION', x: 1300, y: 520, r: 30 };
