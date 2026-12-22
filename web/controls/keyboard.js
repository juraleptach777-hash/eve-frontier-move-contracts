export function initKeyboard() {
  const keys = { forward: false, back: false, left: false, right: false, up: false, down: false, boost: false, fire: false };

  const setKey = (code, state) => {
    if (code === 'KeyW' || code === 'ArrowUp') keys.forward = state;
    if (code === 'KeyS' || code === 'ArrowDown') keys.back = state;
    if (code === 'KeyA' || code === 'ArrowLeft') keys.left = state;
    if (code === 'KeyD' || code === 'ArrowRight') keys.right = state;
    if (code === 'KeyQ') keys.up = state;
    if (code === 'KeyE') keys.down = state;
    if (code === 'ShiftLeft' || code === 'ShiftRight') keys.boost = state;
    if (code === 'Space') keys.fire = state;
  };

  window.addEventListener('keydown', e => setKey(e.code, true));
  window.addEventListener('keyup', e => setKey(e.code, false));

  return keys;
}