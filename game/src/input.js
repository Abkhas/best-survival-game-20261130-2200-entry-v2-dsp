// GREYMAW v2 — input: keyboard for live play. WASD/arrows move, E gathers
// the nearest node, F feeds the fire (1 wood → +3 m), Q eats a berry,
// 1/2/3 craft axe/torch/spear. Space is the interact key.
export function createInput() {
  const keys = {};
  const pressed = {};
  window.addEventListener('keydown', (e) => {
    if (!keys[e.code]) pressed[e.code] = true;
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  return {
    move() {
      const x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
      const z = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
      return { x, z };
    },
    consume(code) {
      const hit = !!pressed[code];
      pressed[code] = false;
      return hit;
    },
    isPaused() { return false; },
  };
}
