// Keyboard + mouse. Held keys = thrust vector; one-shot presses queued as flags.
export const ACTION_CONFIRM = 1, ACTION_PAUSE = 2, ACTION_INTERACT = 4, ACTION_MAP = 8, ACTION_RESTART = 16, ACTION_MUTE = 32;
export function createInput(canvas, onWaypoint) {
  const keys = new Set(); let actions = 0; let buy = 0;
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
    if (e.repeat) { keys.add(e.code); return; }
    keys.add(e.code);
    if (e.code === 'Space' || e.code === 'Enter') actions |= ACTION_CONFIRM;
    else if (e.code === 'KeyP' || e.code === 'Escape') actions |= ACTION_PAUSE;
    else if (e.code === 'KeyE') actions |= ACTION_INTERACT;
    else if (e.code === 'KeyM') actions |= ACTION_MAP;
    else if (e.code === 'KeyR') actions |= ACTION_RESTART;
    else if (e.code === 'KeyN') actions |= ACTION_MUTE;
    else if (e.code === 'Digit1') buy = 1; else if (e.code === 'Digit2') buy = 2; else if (e.code === 'Digit3') buy = 3;
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    // convert screen px -> 1280x720 logical -> world via camera stored on canvas
    const lx = (e.clientX - r.left) / r.width * 1280, ly = (e.clientY - r.top) / r.height * 720;
    if (onWaypoint) onWaypoint(lx, ly); else actions |= ACTION_CONFIRM;
  });
  return {
    vector() { let x = 0, y = 0; if (keys.has('ArrowLeft') || keys.has('KeyA')) x -= 1; if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1; if (keys.has('ArrowUp') || keys.has('KeyW')) y -= 1; if (keys.has('ArrowDown') || keys.has('KeyS')) y += 1; return { x, y }; },
    brake() { return keys.has('Space'); },
    takeActions() { const a = actions; actions = 0; return a; },
    takeBuy() { const b = buy; buy = 0; return b; },
  };
}
