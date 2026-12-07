// WebAudio only — oscillators, no external files. Created lazily on first user gesture.
export function createAudio() {
  let ctx = null, muted = false, thrustOsc = null, thrustGain = null;
  function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } } return ctx; }
  function beep(freq, dur, type, vol) {
    if (muted) return; const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.08, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  }
  return {
    get muted() { return muted; }, toggleMute() { muted = !muted; if (thrustGain) thrustGain.gain.value = 0; return muted; },
    unlock() { ac(); }, click() { beep(660, 0.08, 'square', 0.05); },
    mine() { beep(520, 0.12, 'triangle', 0.09); beep(780, 0.14, 'triangle', 0.06); },
    scan() { beep(880, 0.2, 'sine', 0.08); setTimeout(() => beep(1320, 0.2, 'sine', 0.06), 90); },
    hit() { beep(140, 0.25, 'sawtooth', 0.12); }, win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.3, 'triangle', 0.09), i * 120)); },
    thrust(on) {
      if (muted) on = false; const c = ac(); if (!c) return;
      if (on && !thrustOsc) { thrustOsc = c.createOscillator(); thrustGain = c.createGain(); thrustOsc.type = 'sawtooth'; thrustOsc.frequency.value = 55; thrustGain.gain.value = 0.025; thrustOsc.connect(thrustGain); thrustGain.connect(c.destination); thrustOsc.start(); }
      else if (!on && thrustOsc) { try { thrustOsc.stop(); } catch {} thrustOsc = null; thrustGain = null; }
    },
  };
}
