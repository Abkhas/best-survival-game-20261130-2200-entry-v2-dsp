// GREYMAW v2 — boot + loop. Staged shots: ?shot=cover|night|ledger|dawn&seed=7
// — the sim is staged to the shot's verified state, the camera is set, the
// HUD is filled, two frames are painted, then window.__shotReady = true.
// No shot param: live play from day 1, third-person camera behind Ash.
import { mulberry32 } from './random.js';
import { stageShot, SHOTS } from './shots.js';
import { createRenderer, createCamera, applyShotCamera, renderFrame, createScene } from './render.js';
import { createHud, updateHud, showLedger, showDawn } from './hud.js';
import { createInput } from './input.js';
import { groundY } from './world.js';
import { fireRadius } from './config.js';
import { NIGHTS } from './sim.js';

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seed = parseInt(params.get('seed') || '7', 10) || 7;

const canvas = document.getElementById('game');
const hudRoot = document.getElementById('hud');
const rng = mulberry32(seed);
const hud = createHud(hudRoot);
const input = createInput();
let timeSec = 0;

function paint(ctx) {
  renderFrame(ctx, timeSec);
  timeSec += 1 / 30;
}

if (shotParam && SHOTS.includes(shotParam)) {
  const info = stageShot(shotParam);
  const renderer = createRenderer(canvas);
  const camera = createCamera();
  const ctx = createScene(rng, shotParam, info.state);
  ctx.renderer = renderer;
  ctx.camera = camera;
  applyShotCamera(camera, shotParam);
  updateHud(hud, info, shotParam);
  if (shotParam === 'ledger') showLedger(hud, info);
  if (shotParam === 'dawn') showDawn(hud, info);
  paint(ctx);
  paint(ctx);
  window.__shotReady = true;
  window.__greymaw = { shot: shotParam, info };
} else {
  // ---- live play: day 1, Ash on foot, the same systems as the sim ----
  const renderer = createRenderer(canvas);
  const camera = createCamera();
  const live = {
    day: 1, hour: 10, health: 100, hunger: 80, warmth: 80,
    wood: 0, stone: 0, berries: 0, herbs: 0, meat: 0, fish: 0,
    fireFuel: 0, fireRadius: 0, fireLit: false, shelterBuilt: false, spearReady: false,
    beaconStage: 0, wolvesRepelled: 0, x: 0, z: 4, msg: '',
  };
  const startInfo = {
    name: 'live', day: 1, hour: 10, label: 'DAY 1 — MORNING', state: live,
    bossMove: null, bossTurns: null,
  };
  const ctx = createScene(mulberry32(seed + 1), 'ledger', { ...live, hour: 10, fireRadius: 0, fireFuel: 0 });
  ctx.renderer = renderer;
  ctx.camera = camera;
  // Gather nodes, seeded and fixed: wood piles, stone, berry bushes, herbs.
  const nodeRng = mulberry32(seed + 5);
  const nodes = [];
  const kinds = ['wood', 'wood', 'wood', 'stone', 'stone', 'berries', 'berries', 'herbs'];
  for (const kind of kinds) {
    const a = nodeRng() * Math.PI * 2, d = 14 + nodeRng() * 14;
    nodes.push({ kind, x: Math.cos(a) * d, z: Math.sin(a) * d, left: 3 });
  }
  const nodeMeshes = [];
  const T = window.THREE;
  for (const n of nodes) {
    const color = n.kind === 'wood' ? 0x6a4a26 : n.kind === 'stone' ? 0x777780 : n.kind === 'berries' ? 0xa03040 : 0x3a7a3a;
    const m = new T.Mesh(new T.SphereGeometry(0.7, 8, 8), new T.MeshLambertMaterial({ color, flatShading: true }));
    m.position.set(n.x, groundY(n.x, n.z) + 0.5, n.z);
    ctx.scene.add(m);
    nodeMeshes.push(m);
  }
  const liveInfo = () => {
    const isNight = live.hour >= 20 || live.hour < 6;
    const toDawn = live.hour >= 20 ? (30 - live.hour) : (6 - live.hour);
    const dh = Math.floor(toDawn), dm = Math.round((toDawn - dh) * 60);
    const dawnIn = isNight ? `${dh}:${String(dm).padStart(2, '0')}` : '10:00';
    return {
      name: 'live', day: live.day, hour: live.hour,
      label: `DAY ${live.day} — ${isNight ? 'NIGHT' : live.hour < 12 ? 'MORNING' : live.hour < 18 ? 'MIDDAY' : 'DUSK'}`,
      state: { ...live, wolfDistance: isNight ? live.fireRadius + 2 : null, dawnIn, beaconStage: live.beaconStage },
      bossMove: isNight ? NIGHTS[(live.day - 1) % 7].bossMove : null,
      bossTurns: isNight ? 2 : null,
    };
  };
  let last = performance.now();
  let msgTimer = 0;
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    timeSec += dt;
    live.hour += dt / 20; // a full day takes 8 real minutes
    if (live.hour >= 24) { live.hour -= 24; live.day += 1; }
    const isNight = live.hour >= 20 || live.hour < 6;
    const mv = input.move();
    if (mv.x || mv.z) {
      live.x += mv.x * dt * 7;
      live.z += mv.z * dt * 7;
      const d = Math.sqrt(live.x * live.x + live.z * live.z);
      if (d > 45) { live.x *= 45 / d; live.z *= 45 / d; }
    }
    // Gather: E near a node takes 1 of it (2 wood, 1 of anything else).
    if (input.consume('KeyE')) {
      let best = null, bestD = 3.2;
      for (const n of nodes) {
        if (n.left <= 0) continue;
        const dd = Math.hypot(n.x - live.x, n.z - live.z);
        if (dd < bestD) { bestD = dd; best = n; }
      }
      if (best) {
        best.left -= 1;
        const gain = best.kind === 'wood' ? 2 : 1;
        if (best.kind === 'wood') live.wood += gain;
        else if (best.kind === 'stone') live.stone += gain;
        else if (best.kind === 'berries') live.berries += gain;
        else live.herbs += gain;
        live.msg = `+${gain} ${best.kind.toUpperCase()}`;
        msgTimer = 2;
      } else { live.msg = 'Nothing to gather here — walk to a node.'; msgTimer = 2; }
    }
    // Feed the fire: F with wood lights it (3 wood) or feeds it (1 wood → +3 fuel).
    if (input.consume('KeyF')) {
      if (!live.fireLit && live.wood >= 3 && live.stone >= 2) {
        live.wood -= 3; live.stone -= 2; live.fireLit = true; live.fireFuel = 5;
        live.msg = 'CAMPFIRE LIT — FIRELIGHT 9m';
      } else if (live.fireLit && live.wood >= 1) {
        live.wood -= 1; live.fireFuel = Math.min(10, live.fireFuel + 3);
        live.msg = 'FED THE FIRE +3 FUEL';
      } else if (!live.fireLit) { live.msg = 'No fire lit — need 3 WOOD + 2 STONE (F).'; }
      else { live.msg = 'No wood to feed the fire.'; }
      msgTimer = 2;
    }
    // Eat: Q eats a berry (+6 hunger).
    if (input.consume('KeyQ') && live.berries > 0) {
      live.berries -= 1; live.hunger = Math.min(100, live.hunger + 6);
      live.msg = 'ATE A BERRY +6 HUNGER'; msgTimer = 2;
    }
    // Craft: 1 axe, 2 torch, 3 spear.
    if (input.consume('Digit1') && live.wood >= 2 && live.stone >= 1) { live.wood -= 2; live.stone -= 1; live.msg = 'CRAFTED AXE — fells pines, 2× wood'; msgTimer = 2; }
    if (input.consume('Digit2') && live.wood >= 1) { live.wood -= 1; live.msg = 'CRAFTED TORCH — carry the light out'; msgTimer = 2; }
    if (input.consume('Digit3') && live.wood >= 2 && live.stone >= 1) { live.wood -= 2; live.stone -= 1; live.spearReady = true; live.msg = 'CRAFTED SPEAR — repel wolves at the fire edge'; msgTimer = 2; }
    // Fire drains at night; wolves close in as it shrinks.
    if (isNight && live.fireLit) {
      live.fireFuel = Math.max(0, live.fireFuel - dt / 15);
      if (live.fireFuel <= 0) { live.fireLit = false; live.msg = 'THE FIRE WENT OUT — feed it or they come'; msgTimer = 3; }
    }
    live.fireRadius = live.fireLit ? fireRadius(Math.floor(live.fireFuel)) : 0;
    if (isNight) { live.hunger = Math.max(0, live.hunger - dt * 0.4); live.warmth = Math.max(0, live.warmth - dt * (live.fireLit ? 0.2 : 0.8)); }
    if (msgTimer > 0) msgTimer -= dt;
    // Ash + wolves follow the live state.
    const ash = ctx.creatures.ash;
    ash.position.set(live.x, groundY(live.x, live.z), live.z);
    ash.rotation.y = mv.x || mv.z ? Math.atan2(mv.x, mv.z) : ash.rotation.y;
    const w = ctx.creatures.wolves;
    const positions = isNight
      ? { GREYMAW: [-8, -7.6], ASHEN: [8.2, -7.4], BRAMBLE: [-10.5, 4.5], FROST: [10.8, 4.2] }
      : { GREYMAW: [-18, -14], ASHEN: [18, -12], BRAMBLE: [-19, 8], FROST: [19, 9] };
    for (const [name, [x, z]] of Object.entries(positions)) {
      w[name].position.set(x, groundY(x, z), z);
      w[name].rotation.y = Math.atan2(-x, -z);
    }
    ctx.world.fireRadius = live.fireRadius;
    ctx.world.fireLit = live.fireLit;
    camera.position.set(live.x + 10, 8, live.z + 14);
    camera.lookAt(live.x, 1.5, live.z);
    updateHud(hud, liveInfo(), 'live');
    if (msgTimer > 0) {
      const note = document.querySelector('.hud-msg');
      if (!note) {
        const m = document.createElement('div');
        m.className = 'hud-panel hud-msg';
        m.textContent = live.msg;
        hud.root.appendChild(m);
      } else note.textContent = live.msg;
    }
    paint(ctx);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.__shotReady = false;
  window.__greymaw = { shot: 'live' };
}
