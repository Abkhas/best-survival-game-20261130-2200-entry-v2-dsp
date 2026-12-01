// GREYMAW v2 — render: renderer, per-shot cameras, the frame update.
import { createWorld, setTimeOfDay, updateEnvironment } from './world.js';
import { createCreatures, updateCreatures, stageCreatures } from './creatures.js';

const T = window.THREE;

export const SHOT_CAMERAS = {
  // COVER: low and close, Ash the hero mid-strike, the ring + wolves in frame.
  cover: { pos: [7, 4, 11], look: [-0.5, 1.5, -0.5] },
  // NIGHT: close on the fire and the wolves at the shrinking light's edge.
  night: { pos: [8, 5, 13], look: [0, 1, 0] },
  // LEDGER: wide valley backdrop behind the proof card.
  ledger: { pos: [20, 13, 28], look: [0, 0, 0] },
  // DAWN: low, looking east toward the rising sun and the fire.
  dawn: { pos: [-14, 6, 22], look: [4, 2, -6] },
};

export function createRenderer(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(1280, 800, false);
  renderer.setPixelRatio(1);
  return renderer;
}

export function createCamera() {
  return new T.PerspectiveCamera(55, 1280 / 800, 0.1, 400);
}

export function applyShotCamera(camera, shot) {
  const preset = SHOT_CAMERAS[shot];
  camera.position.set(preset.pos[0], preset.pos[1], preset.pos[2]);
  camera.lookAt(preset.look[0], preset.look[1], preset.look[2]);
}

export function renderFrame(ctx, timeSec) {
  const { renderer, scene, camera, world, creatures } = ctx;
  updateEnvironment(world, timeSec, world.fireRadius, world.fireLit);
  updateCreatures(creatures, timeSec);
  renderer.render(scene, camera);
}

export function createScene(rng, shot, state) {
  const scene = new T.Scene();
  const world = createWorld(scene, rng);
  const creatures = createCreatures(scene, rng);
  world.fireRadius = state.fireRadius;
  world.fireLit = state.fireFuel > 0;
  setTimeOfDay(world, { hour: state.hour ?? 20 });
  stageCreatures(creatures, shot, state);
  return { scene, world, creatures };
}
