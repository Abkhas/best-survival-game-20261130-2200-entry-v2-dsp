// GREYMAW v2 — creatures: Ash in a deep red cloak, GREYMAW the boss, the
// named pack, and the other species. Box-built with glowing eyes, posed per
// shot: circling, lunging, recoiling from a spear hit.
import { groundY } from './world.js';

const T = window.THREE;

function textSprite(text, color, size) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.font = `bold ${size}px Georgia`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeStyle = 'rgba(0,0,0,0.85)'; g.lineWidth = 10;
  g.strokeText(text, 128, 64);
  g.fillStyle = color; g.fillText(text, 128, 64);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  sp.scale.set(4.4, 2.2, 1);
  return sp;
}

function makeWolf(color, scale, scarred) {
  const g = new T.Group();
  const mat = new T.MeshLambertMaterial({ color, flatShading: true });
  const body = new T.Mesh(new T.BoxGeometry(1.7, 0.75, 0.6), mat);
  body.position.y = 0.75; g.add(body);
  const head = new T.Mesh(new T.BoxGeometry(0.62, 0.55, 0.55), mat);
  head.position.set(1.05, 1.0, 0); g.add(head);
  const snout = new T.Mesh(new T.BoxGeometry(0.42, 0.3, 0.34), mat);
  snout.position.set(1.5, 0.9, 0); g.add(snout);
  const earMat = new T.MeshLambertMaterial({ color: 0x1a1a1a, flatShading: true });
  for (const s of [-1, 1]) {
    const ear = new T.Mesh(new T.ConeGeometry(0.14, 0.34, 4), earMat);
    ear.position.set(0.95, 1.38, s * 0.2); g.add(ear);
  }
  const eyeMat = new T.MeshBasicMaterial({ color: 0xffb020 });
  for (const s of [-1, 1]) {
    const eye = new T.Mesh(new T.SphereGeometry(0.11, 6, 6), eyeMat);
    eye.position.set(1.3, 1.08, s * 0.24); g.add(eye);
  }
  const tail = new T.Mesh(new T.BoxGeometry(0.7, 0.16, 0.16), mat);
  tail.position.set(-1.05, 0.9, 0); tail.rotation.z = 0.5; g.add(tail);
  const legMat = new T.MeshLambertMaterial({ color: 0x222222, flatShading: true });
  for (const [lx, lz] of [[0.6, 0.2], [0.6, -0.2], [-0.6, 0.2], [-0.6, -0.2]]) {
    const leg = new T.Mesh(new T.BoxGeometry(0.16, 0.7, 0.16), legMat);
    leg.position.set(lx, 0.35, lz); g.add(leg);
  }
  if (scarred) {
    const scar = new T.Mesh(new T.BoxGeometry(0.05, 0.5, 0.1), new T.MeshBasicMaterial({ color: 0xe8e0d0 }));
    scar.position.set(1.36, 1.05, 0.1); scar.rotation.z = 0.4; g.add(scar);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeBoar(color, scale) {
  const g = new T.Group();
  const mat = new T.MeshLambertMaterial({ color, flatShading: true });
  const body = new T.Mesh(new T.BoxGeometry(1.5, 0.9, 0.8), mat);
  body.position.y = 0.85; g.add(body);
  const head = new T.Mesh(new T.BoxGeometry(0.6, 0.6, 0.6), mat);
  head.position.set(0.95, 0.95, 0); g.add(head);
  const snout = new T.Mesh(new T.BoxGeometry(0.35, 0.3, 0.4), new T.MeshLambertMaterial({ color: 0x8a6a50, flatShading: true }));
  snout.position.set(1.35, 0.85, 0); g.add(snout);
  const tuskMat = new T.MeshBasicMaterial({ color: 0xf0e8d0 });
  for (const s of [-1, 1]) {
    const tusk = new T.Mesh(new T.ConeGeometry(0.07, 0.4, 5), tuskMat);
    tusk.position.set(1.3, 0.8, s * 0.22); tusk.rotation.z = -0.7; g.add(tusk);
  }
  const eyeMat = new T.MeshBasicMaterial({ color: 0xff8020 });
  for (const s of [-1, 1]) {
    const eye = new T.Mesh(new T.SphereGeometry(0.06, 6, 6), eyeMat);
    eye.position.set(1.15, 1.1, s * 0.26); g.add(eye);
  }
  for (const [lx, lz] of [[0.55, 0.25], [0.55, -0.25], [-0.55, 0.25], [-0.55, -0.25]]) {
    const leg = new T.Mesh(new T.BoxGeometry(0.18, 0.7, 0.18), mat);
    leg.position.set(lx, 0.35, lz); g.add(leg);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeBear(scale) {
  const g = new T.Group();
  const mat = new T.MeshLambertMaterial({ color: 0x3a2418, flatShading: true });
  const body = new T.Mesh(new T.BoxGeometry(2.2, 1.3, 1.1), mat);
  body.position.y = 1.15; g.add(body);
  const head = new T.Mesh(new T.BoxGeometry(0.8, 0.8, 0.8), mat);
  head.position.set(1.35, 1.6, 0); g.add(head);
  const snout = new T.Mesh(new T.BoxGeometry(0.4, 0.35, 0.45), new T.MeshLambertMaterial({ color: 0x6a4a30, flatShading: true }));
  snout.position.set(1.8, 1.45, 0); g.add(snout);
  const eyeMat = new T.MeshBasicMaterial({ color: 0xff9020 });
  for (const s of [-1, 1]) {
    const eye = new T.Mesh(new T.SphereGeometry(0.08, 6, 6), eyeMat);
    eye.position.set(1.65, 1.75, s * 0.32); g.add(eye);
  }
  for (const [lx, lz] of [[0.8, 0.35], [0.8, -0.35], [-0.8, 0.35], [-0.8, -0.35]]) {
    const leg = new T.Mesh(new T.BoxGeometry(0.3, 1.0, 0.3), mat);
    leg.position.set(lx, 0.5, lz); g.add(leg);
  }
  g.scale.setScalar(scale);
  return g;
}

function makeRaven() {
  const g = new T.Group();
  const mat = new T.MeshLambertMaterial({ color: 0x0d0d12, flatShading: true });
  const body = new T.Mesh(new T.ConeGeometry(0.22, 0.9, 6), mat);
  body.rotation.x = Math.PI / 2.4; body.position.y = 0.45; g.add(body);
  const wingMat = new T.MeshBasicMaterial({ color: 0x0d0d12, side: T.DoubleSide });
  for (const s of [-1, 1]) {
    const w = new T.Mesh(new T.PlaneGeometry(0.9, 0.35), wingMat);
    w.position.set(0, 0.55, s * 0.45); w.rotation.x = s * 0.5; g.add(w);
  }
  const eyeMat = new T.MeshBasicMaterial({ color: 0xffd020 });
  const eye = new T.Mesh(new T.SphereGeometry(0.05, 6, 6), eyeMat);
  eye.position.set(0.1, 0.75, 0.12); g.add(eye);
  return g;
}

function makeSnake() {
  const g = new T.Group();
  const mat = new T.MeshLambertMaterial({ color: 0x2a4a22, flatShading: true });
  const coil = new T.Mesh(new T.TorusGeometry(0.45, 0.16, 6, 12), mat);
  coil.rotation.x = Math.PI / 2; coil.position.y = 0.16; g.add(coil);
  const neck = new T.Mesh(new T.CylinderGeometry(0.1, 0.14, 0.7, 6), mat);
  neck.position.set(0.3, 0.5, 0); neck.rotation.z = -0.4; g.add(neck);
  const head = new T.Mesh(new T.BoxGeometry(0.28, 0.2, 0.22), mat);
  head.position.set(0.55, 0.85, 0); g.add(head);
  const eyeMat = new T.MeshBasicMaterial({ color: 0xffe020 });
  for (const s of [-1, 1]) {
    const eye = new T.Mesh(new T.SphereGeometry(0.04, 6, 6), eyeMat);
    eye.position.set(0.62, 0.9, s * 0.09); g.add(eye);
  }
  return g;
}

function makeAsh() {
  const g = new T.Group();
  // Deep red hooded cloak — the hero reads at a glance, even at 256 px.
  const cloakMat = new T.MeshLambertMaterial({ color: 0x8a1f1f, flatShading: true });
  const cloak = new T.Mesh(new T.ConeGeometry(0.85, 2.2, 8), cloakMat);
  cloak.position.y = 1.1; g.add(cloak);
  const hood = new T.Mesh(new T.ConeGeometry(0.42, 0.8, 8), cloakMat);
  hood.position.y = 2.35; g.add(hood);
  const face = new T.Mesh(new T.SphereGeometry(0.26, 8, 8), new T.MeshLambertMaterial({ color: 0xd8a880, flatShading: true }));
  face.position.set(0.08, 2.2, 0); g.add(face);
  const beard = new T.Mesh(new T.ConeGeometry(0.2, 0.5, 6), new T.MeshLambertMaterial({ color: 0x6a4a30, flatShading: true }));
  beard.position.set(0.2, 1.95, 0); beard.rotation.z = -0.5; g.add(beard);
  const pack = new T.Mesh(new T.BoxGeometry(0.5, 0.6, 0.3), new T.MeshLambertMaterial({ color: 0x5a3a1a, flatShading: true }));
  pack.position.set(-0.35, 1.5, 0); g.add(pack);
  const bootMat = new T.MeshLambertMaterial({ color: 0x2a1a10, flatShading: true });
  for (const s of [-1, 1]) {
    const boot = new T.Mesh(new T.BoxGeometry(0.28, 0.3, 0.4), bootMat);
    boot.position.set(0, 0.15, s * 0.25); g.add(boot);
  }
  // Spear: shaft + steel tip, held across the body; the cover raises it.
  const spear = new T.Group();
  const shaft = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.6, 6), new T.MeshLambertMaterial({ color: 0x6a4a26, flatShading: true }));
  spear.add(shaft);
  const tip = new T.Mesh(new T.ConeGeometry(0.09, 0.45, 6), new T.MeshBasicMaterial({ color: 0xd8d8d8 }));
  tip.position.y = 1.5; spear.add(tip);
  spear.position.set(0.5, 1.4, 0.35);
  spear.rotation.z = -0.9;
  g.add(spear);
  g.userData.spear = spear;
  return g;
}

export function createCreatures(scene, rng) {
  const c = { ash: makeAsh(), wolves: {}, others: {}, hitSprite: null, pickupSprite: null };
  scene.add(c.ash);
  c.wolves.GREYMAW = makeWolf(0xd8d8d0, 1.35, true);
  c.wolves.ASHEN = makeWolf(0x6a6a62, 1.0, false);
  c.wolves.BRAMBLE = makeWolf(0x8a6a42, 1.05, false);
  c.wolves.FROST = makeWolf(0xa8a8a0, 0.95, false);
  for (const w of Object.values(c.wolves)) scene.add(w);
  c.others.TUSK = makeBoar(0x4a3220, 1.0);
  c.others.BRISTLE = makeBoar(0x5a4030, 0.9);
  c.others.URSOK = makeBear(1.2);
  c.others.KRAA = makeRaven();
  c.others.VIPER = makeSnake();
  for (const o of Object.values(c.others)) scene.add(o);
  // Live-action sprites, hidden until their shot stages them.
  c.hitSprite = textSprite('—12', '#ff5040', 64);
  c.hitSprite.visible = false;
  scene.add(c.hitSprite);
  c.pickupSprite = textSprite('+2 WOOD', '#ffd23c', 56);
  c.pickupSprite.visible = false;
  scene.add(c.pickupSprite);
  return c;
}

function placeOnGround(obj, x, z, ry) {
  obj.position.set(x, groundY(x, z), z);
  obj.rotation.y = ry;
}

// Stage one shot's creature placement. Ash is always the hero, near the fire.
export function stageCreatures(creatures, shot, state) {
  const { ash, wolves, others } = creatures;
  const R = state.fireRadius;
  ash.userData.baseScale = 1; // the cover raises this to 1.35 below
  ash.rotation.x = 0;
  if (shot === 'cover') {
    // Live encounter: Ash mid-strike on BRAMBLE, ASHEN mid-lunge, GREYMAW at the edge.
    ash.userData.baseScale = 1.35; // the hero reads big on the cover
    placeOnGround(ash, -1.5, 2.5, -0.9);
    ash.userData.spear.rotation.z = -2.2; // spear raised high, striking down
    ash.rotation.x = 0.12; // leaning into the strike
    placeOnGround(wolves.BRAMBLE, 1.8, 1.2, Math.PI * 0.85);
    wolves.BRAMBLE.rotation.z = -0.35; // recoiling from the hit
    wolves.BRAMBLE.rotation.x = 0.15;
    creatures.hitSprite.visible = true;
    creatures.hitSprite.position.set(1.8, groundY(1.8, 1.2) + 2.6, 1.2);
    creatures.pickupSprite.visible = true;
    creatures.pickupSprite.position.set(-2.6, groundY(-2.6, 3.4) + 2.0, 3.4);
    placeOnGround(wolves.ASHEN, 4.5, -1.5, -2.2);
    wolves.ASHEN.position.y += 1.1; // mid-lunge, airborne
    wolves.ASHEN.rotation.z = 0.55; // paws forward, body angled
    wolves.ASHEN.rotation.x = -0.2;
    placeOnGround(wolves.GREYMAW, -6.0, -3.5, 0.7);
    placeOnGround(wolves.FROST, 9.5, 5.5, -2.6);
    placeOnGround(others.TUSK, -12, 8, 1.2);
    placeOnGround(others.BRISTLE, 12, -9, -1.8);
    placeOnGround(others.URSOK, -16, -12, 0.9);
    placeOnGround(others.KRAA, 3.2, -3.4, 0); // perched on the sign post
    others.KRAA.position.y += 3.4;
    placeOnGround(others.VIPER, -11, 10, 0.4);
  } else if (shot === 'night') {
    creatures.hitSprite.visible = false;
    creatures.pickupSprite.visible = false;
    ash.userData.spear.rotation.z = -0.9;
    ash.rotation.x = 0;
    placeOnGround(ash, -1.2, 1.8, -0.6);
    // Two wolves circling at radius + 2 (11 m), three in the treeline.
    placeOnGround(wolves.GREYMAW, -8.0, -7.6, 0.7);
    placeOnGround(wolves.ASHEN, 8.2, -7.4, -2.4);
    placeOnGround(wolves.BRAMBLE, -10.5, 4.5, 1.9);
    placeOnGround(wolves.FROST, 10.8, 4.2, -2.9);
    placeOnGround(others.TUSK, -14, 9, 1.2);
    placeOnGround(others.URSOK, 15, -11, -1.5);
    placeOnGround(others.KRAA, 3.2, -3.4, 0);
    others.KRAA.position.y += 3.4;
    placeOnGround(others.BRISTLE, -12, -10, 0.5);
    placeOnGround(others.VIPER, -11, 10, 0.4);
  } else if (shot === 'ledger') {
    creatures.hitSprite.visible = false;
    creatures.pickupSprite.visible = false;
    ash.userData.spear.rotation.z = -0.9;
    ash.rotation.x = 0;
    placeOnGround(ash, 5.5, 6.5, -1.2);
    placeOnGround(wolves.GREYMAW, -9, -8, 0.7);
    placeOnGround(wolves.ASHEN, 9, -6, -2.4);
    placeOnGround(wolves.BRAMBLE, -11, 5, 1.9);
    placeOnGround(wolves.FROST, 11, 6, -2.9);
    placeOnGround(others.TUSK, -14, 9, 1.2);
    placeOnGround(others.BRISTLE, 13, -9, -1.8);
    placeOnGround(others.URSOK, -16, -12, 0.9);
    placeOnGround(others.KRAA, 3.2, -3.4, 0);
    others.KRAA.position.y += 3.4;
    placeOnGround(others.VIPER, -11, 10, 0.4);
  } else { // dawn: wolves retreating into the treeline
    creatures.hitSprite.visible = false;
    creatures.pickupSprite.visible = false;
    ash.userData.spear.rotation.z = -0.9;
    ash.rotation.x = 0;
    placeOnGround(ash, -1.0, 2.0, 0.4);
    placeOnGround(wolves.GREYMAW, -18, -14, 0.7);
    placeOnGround(wolves.ASHEN, 18, -12, -2.4);
    placeOnGround(wolves.BRAMBLE, -19, 8, 1.9);
    placeOnGround(wolves.FROST, 19, 9, -2.9);
    placeOnGround(others.TUSK, -14, 9, 1.2);
    placeOnGround(others.BRISTLE, 13, -9, -1.8);
    placeOnGround(others.URSOK, -16, -12, 0.9);
    placeOnGround(others.KRAA, 3.2, -3.4, 0);
    others.KRAA.position.y += 3.4;
    placeOnGround(others.VIPER, -11, 10, 0.4);
  }
}

export function updateCreatures(creatures, timeSec) {
  // A slow breathing sway on Ash's cloak and a tail flick on the boss.
  const ash = creatures.ash;
  const base = ash.userData.baseScale || 1;
  ash.scale.set(base, base * (1 + Math.sin(timeSec * 1.4) * 0.012), base);
  const g = creatures.wolves.GREYMAW;
  if (g) g.rotation.y += Math.sin(timeSec * 0.5) * 0.001;
}
