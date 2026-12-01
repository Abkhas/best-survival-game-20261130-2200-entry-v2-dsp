// GREYMAW v2 — world: the pine island valley at dusk. Terrain, lake, pines,
// ruined cabin, rune stone circle, campfire, shelter, sign, storm front with
// lightning, and the signal beacon on the ridge. All geometry is seeded.
const T = window.THREE;

function valueNoise(rng, x, z) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const xf = x - xi, zf = z - zi;
  const h = (a, b) => {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  return h(xi, zi) * (1 - u) * (1 - v) + h(xi + 1, zi) * u * (1 - v) + h(xi, zi + 1) * (1 - u) * v + h(xi + 1, zi + 1) * u * v;
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

export function createWorld(scene, rng) {
  const world = { meshes: {}, lights: {}, fire: null, beaconFlame: null, lightning: null, smoke: [], birds: [] };
  const R = rng;

  // --- sky, fog, lights ---
  scene.fog = new T.Fog(0x1a2340, 40, 130);
  scene.background = new T.Color(0x1a2340);
  const hemi = new T.HemisphereLight(0x8a7a9a, 0x1c2418, 0.55);
  scene.add(hemi);
  const moon = new T.DirectionalLight(0xb8c8ff, 0.7);
  moon.position.set(-30, 40, -20);
  scene.add(moon);
  const sun = new T.DirectionalLight(0xff9a4a, 0.0);
  sun.position.set(40, 12, -30);
  scene.add(sun);
  world.lights = { hemi, moon, sun };

  // --- terrain: seeded hills, flat camp clearing, lake bowl to the west ---
  const terrGeo = new T.PlaneGeometry(140, 140, 56, 56);
  terrGeo.rotateX(-Math.PI / 2);
  const pos = terrGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const d = Math.sqrt(x * x + z * z);
    let y = (valueNoise(R, x * 0.06 + 9, z * 0.06 + 4) - 0.5) * 7;
    y += (valueNoise(R, x * 0.18 + 3, z * 0.18 + 7) - 0.5) * 1.6;
    const clear = Math.max(0, 1 - d / 14); // flat camp clearing
    y *= (1 - clear);
    const lakeD = Math.sqrt((x + 34) * (x + 34) + (z - 6) * (z - 6));
    if (lakeD < 16) y -= (16 - lakeD) * 0.35; // lake bowl
    if (z < -42) y += (-42 - z) * 0.35; // ridge rises to the north (beacon hill)
    pos.setY(i, y);
  }
  terrGeo.computeVertexNormals();
  const terrain = new T.Mesh(terrGeo, new T.MeshLambertMaterial({ color: 0x3d5a2e, flatShading: true }));
  terrain.position.y = 0;
  scene.add(terrain);
  world.meshes.terrain = terrain;

  // --- lake: a dark disc in the bowl ---
  const lake = new T.Mesh(new T.CircleGeometry(15, 40), new T.MeshLambertMaterial({ color: 0x1d3a5e }));
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(-34, -1.2, 6);
  scene.add(lake);
  world.meshes.lake = lake;

  // --- pines: instanced trunks + two cone layers, kept out of the clearing ---
  const pineSpots = [];
  let guard = 0;
  while (pineSpots.length < 70 && guard++ < 900) {
    const x = (R() - 0.5) * 120, z = (R() - 0.5) * 120;
    if (Math.sqrt(x * x + z * z) < 13) continue;
    if (Math.sqrt((x + 34) * (x + 34) + (z - 6) * (z - 6)) < 17) continue;
    pineSpots.push([x, z, 0.8 + R() * 0.9]);
  }
  const trunkGeo = new T.CylinderGeometry(0.22, 0.34, 2.4, 6);
  const trunkMat = new T.MeshLambertMaterial({ color: 0x4a2f1a, flatShading: true });
  const coneGeo = new T.ConeGeometry(1.9, 4.4, 7);
  const coneMat = new T.MeshLambertMaterial({ color: 0x1e3d1e, flatShading: true });
  const cone2Geo = new T.ConeGeometry(1.3, 3.2, 7);
  const trunks = new T.InstancedMesh(trunkGeo, trunkMat, pineSpots.length);
  const cones = new T.InstancedMesh(coneGeo, coneMat, pineSpots.length);
  const cones2 = new T.InstancedMesh(cone2Geo, coneMat, pineSpots.length);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pv = new T.Vector3();
  pineSpots.forEach(([x, z, s], i) => {
    const y = groundY(x, z);
    q.setFromAxisAngle(new T.Vector3(0, 1, 0), R() * Math.PI * 2);
    sc.set(s, s, s);
    pv.set(x, y + 1.1 * s, z); m4.compose(pv, q, sc); trunks.setMatrixAt(i, m4);
    pv.set(x, y + 3.4 * s, z); m4.compose(pv, q, sc); cones.setMatrixAt(i, m4);
    pv.set(x, y + 5.6 * s, z); m4.compose(pv, q, sc); cones2.setMatrixAt(i, m4);
  });
  scene.add(trunks, cones, cones2);
  world.meshes.pines = [trunks, cones, cones2];

  // --- ruined cabin: 3 walls, collapsed roof, chimney, smoke ---
  const cabin = new T.Group();
  const wallMat = new T.MeshLambertMaterial({ color: 0x5a4026, flatShading: true });
  const w1 = new T.Mesh(new T.BoxGeometry(7, 3.4, 0.4), wallMat); w1.position.set(0, 1.7, -3.4); cabin.add(w1);
  const w2 = new T.Mesh(new T.BoxGeometry(0.4, 3.4, 6.8), wallMat); w2.position.set(-3.4, 1.7, 0); cabin.add(w2);
  const w3 = new T.Mesh(new T.BoxGeometry(0.4, 3.4, 6.8), wallMat); w3.position.set(3.4, 1.7, 0); cabin.add(w3);
  const roof = new T.Mesh(new T.BoxGeometry(7.6, 0.3, 4.2), new T.MeshLambertMaterial({ color: 0x3a2a18, flatShading: true }));
  roof.position.set(0.6, 3.6, -1.2); roof.rotation.z = 0.28; roof.rotation.x = 0.1; cabin.add(roof);
  const chimney = new T.Mesh(new T.BoxGeometry(0.9, 2.6, 0.9), new T.MeshLambertMaterial({ color: 0x555560, flatShading: true }));
  chimney.position.set(2.4, 3.4, -2.6); cabin.add(chimney);
  cabin.position.set(16, groundY(16, -14), -14);
  cabin.rotation.y = 0.5;
  scene.add(cabin);
  world.meshes.cabin = cabin;

  // --- rune stone circle: 7 standing stones with carved runes ---
  const circle = new T.Group();
  const runeTex = canvasTexture(128, 256, (g) => {
    g.fillStyle = '#6a6a72'; g.fillRect(0, 0, 128, 256);
    g.strokeStyle = '#d8c890'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(64, 30); g.lineTo(64, 120); g.moveTo(64, 70); g.lineTo(30, 40); g.moveTo(64, 70); g.lineTo(98, 40); g.moveTo(64, 120); g.lineTo(30, 160); g.moveTo(64, 120); g.lineTo(98, 160); g.stroke();
    g.beginPath(); g.arc(64, 200, 26, 0, Math.PI * 2); g.stroke();
  });
  const stoneMat = new T.MeshLambertMaterial({ map: runeTex, flatShading: true });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const st = new T.Mesh(new T.BoxGeometry(1.1, 3.4 + (i % 3) * 0.5, 0.7), stoneMat);
    st.position.set(Math.cos(a) * 9, 1.7, Math.sin(a) * 9);
    st.rotation.y = -a + Math.PI / 2;
    circle.add(st);
  }
  circle.position.set(-13, groundY(-13, 12), 12);
  scene.add(circle);
  world.meshes.stoneCircle = circle;

  // --- campfire: stone ring, crossed logs, flame, embers, smoke, light ---
  const fire = new T.Group();
  const stoneRing = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const s = new T.Mesh(new T.BoxGeometry(0.5, 0.4, 0.4), new T.MeshLambertMaterial({ color: 0x777780, flatShading: true }));
    s.position.set(Math.cos(a) * 1.1, 0.2, Math.sin(a) * 1.1);
    s.rotation.y = -a;
    fire.add(s); stoneRing.push(s);
  }
  const logMat = new T.MeshLambertMaterial({ color: 0x3a2412, flatShading: true });
  const l1 = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 2.0, 6), logMat);
  l1.rotation.z = Math.PI / 2; l1.rotation.y = 0.5; l1.position.y = 0.35; fire.add(l1);
  const l2 = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 2.0, 6), logMat);
  l2.rotation.z = Math.PI / 2; l2.rotation.y = -0.5; l2.position.y = 0.35; fire.add(l2);
  const flame = new T.Mesh(new T.ConeGeometry(0.55, 1.6, 8), new T.MeshBasicMaterial({ color: 0xffa020 }));
  flame.position.y = 1.1; fire.add(flame);
  const flameIn = new T.Mesh(new T.ConeGeometry(0.3, 1.0, 8), new T.MeshBasicMaterial({ color: 0xffe080 }));
  flameIn.position.y = 1.0; fire.add(flameIn);
  const fireLight = new T.PointLight(0xff8c1a, 2.2, 26, 1.6);
  fireLight.position.y = 1.6; fire.add(fireLight);
  fire.position.set(0, groundY(0, 0), 0);
  scene.add(fire);
  world.fire = fire;
  world.meshes.flame = flame;
  world.meshes.flameIn = flameIn;
  world.lights.fire = fireLight;
  // smoke: soft grey sprites rising from the fire and the chimney
  const smokeTex = canvasTexture(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(200,200,200,0.55)'); gr.addColorStop(1, 'rgba(200,200,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
  for (let i = 0; i < 5; i++) {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0.5, depthWrite: false }));
    sp.position.set((R() - 0.5) * 0.8, 2 + i * 1.2, (R() - 0.5) * 0.8);
    sp.scale.set(2.2, 2.2, 1);
    fire.add(sp);
    world.smoke.push(sp);
  }

  // --- firelight ring: 64 small gold segments, each sitting on the terrain
  // at its own spot, so the ring follows the ground instead of being buried
  // by it. Radius = the live fire radius; the segments are re-laid every
  // frame in updateEnvironment. ---
  const ring = new T.Group();
  const ringMat = new T.MeshBasicMaterial({ color: 0xffc030 });
  const ringSegs = [];
  for (let i = 0; i < 64; i++) {
    const seg = new T.Mesh(new T.BoxGeometry(0.5, 0.12, 1.4), ringMat);
    ring.add(seg);
    ringSegs.push(seg);
  }
  scene.add(ring);
  world.meshes.ring = ring;
  world.meshes.ringSegs = ringSegs;

  // --- shelter: A-frame lean-to with plank gaps, bedroll, red cloth ---
  const shelter = new T.Group();
  const plankMat = new T.MeshLambertMaterial({ color: 0x6a4a26, flatShading: true });
  for (let i = 0; i < 6; i++) {
    const p = new T.Mesh(new T.BoxGeometry(0.5, 3.4, 0.18), plankMat);
    p.position.set(-1.4 + i * 0.56, 1.5, 0);
    p.rotation.x = -0.42;
    shelter.add(p);
  }
  const cloth = new T.Mesh(new T.PlaneGeometry(2.6, 1.4), new T.MeshLambertMaterial({ color: 0x8a1f1f, side: T.DoubleSide }));
  cloth.position.set(0, 1.1, 0.85); cloth.rotation.x = -0.42; shelter.add(cloth);
  const bedroll = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 1.8, 8), new T.MeshLambertMaterial({ color: 0x7a2a1a, flatShading: true }));
  bedroll.rotation.z = Math.PI / 2; bedroll.position.set(0, 0.35, 1.6); shelter.add(bedroll);
  shelter.position.set(6.5, groundY(6.5, 4.5), 4.5);
  shelter.rotation.y = -0.7;
  scene.add(shelter);
  world.meshes.shelter = shelter;

  // --- wooden sign, carved with the firelight ladder ---
  const signTex = canvasTexture(512, 256, (g) => {
    g.fillStyle = '#7a5a30'; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = '#3a2808'; g.lineWidth = 10; g.strokeRect(6, 6, 500, 244);
    g.fillStyle = '#2a1a08'; g.font = 'bold 44px Georgia'; g.textAlign = 'center';
    g.fillText('FIRELIGHT SHRINKS', 256, 62);
    g.font = 'bold 52px Georgia'; g.fillText('12m → 9m → 6m → 3m', 256, 132);
    g.font = 'italic 34px Georgia'; g.fillText('feed it or they come', 256, 196);
  });
  const sign = new T.Group();
  const board = new T.Mesh(new T.BoxGeometry(3.4, 1.7, 0.12), new T.MeshLambertMaterial({ map: signTex }));
  board.position.y = 2.0; sign.add(board);
  const post = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 2.2, 6), new T.MeshLambertMaterial({ color: 0x4a3018 }));
  post.position.y = 0.4; sign.add(post);
  sign.position.set(3.2, groundY(3.2, -3.4), -3.4);
  sign.rotation.y = -0.4;
  scene.add(sign);
  world.meshes.sign = sign;

  // --- signal beacon on the north ridge: stone tower + pyre, lit at stage 3 ---
  const beacon = new T.Group();
  const tower = new T.Mesh(new T.CylinderGeometry(1.6, 2.2, 5.5, 8), new T.MeshLambertMaterial({ color: 0x5a5a60, flatShading: true }));
  tower.position.y = 2.75; beacon.add(tower);
  const pyre = new T.Mesh(new T.ConeGeometry(1.1, 1.4, 8), new T.MeshLambertMaterial({ color: 0x3a2412, flatShading: true }));
  pyre.position.y = 6.0; beacon.add(pyre);
  const bflame = new T.Mesh(new T.ConeGeometry(0.7, 1.8, 8), new T.MeshBasicMaterial({ color: 0xffa020 }));
  bflame.position.y = 6.9; beacon.add(bflame);
  const beam = new T.Mesh(new T.CylinderGeometry(0.5, 1.4, 26, 10, 1, true), new T.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false }));
  beam.position.y = 19; beacon.add(beam);
  beacon.position.set(-6, groundY(-6, -46) + 0.4, -46);
  scene.add(beacon);
  world.meshes.beacon = beacon;
  world.beaconFlame = bflame;
  world.meshes.beam = beam;

  // --- storm front: dark slabs on the horizon + a lightning bolt that flashes ---
  const storm = new T.Group();
  const cloudMat = new T.MeshLambertMaterial({ color: 0x232838, flatShading: true });
  const cSpots = [[-40, 26, -58], [-12, 30, -64], [18, 24, -60], [44, 28, -56], [-58, 22, -48]];
  for (const [x, y, z] of cSpots) {
    const c = new T.Mesh(new T.BoxGeometry(26 + R() * 10, 5 + R() * 3, 8), cloudMat);
    c.position.set(x, y, z);
    storm.add(c);
  }
  const boltPts = [new T.Vector3(0, 0, 0), new T.Vector3(2.5, -7, 0), new T.Vector3(-1, -14, 0), new T.Vector3(2, -21, 0), new T.Vector3(0, -28, 0)];
  // A thick zigzag bolt (boxes, not a 1-px line) so the flash reads in frame.
  const bolt = new T.Group();
  const boltMat = new T.MeshBasicMaterial({ color: 0xffe890, transparent: true, opacity: 0 });
  for (let i = 0; i < boltPts.length - 1; i++) {
    const a = boltPts[i], b = boltPts[i + 1];
    const len = a.distanceTo(b);
    const seg = new T.Mesh(new T.BoxGeometry(0.7, len, 0.7), boltMat);
    seg.position.copy(a).lerp(b, 0.5);
    seg.rotation.z = -Math.atan2(b.x - a.x, b.y - a.y);
    bolt.add(seg);
  }
  bolt.position.set(8, 30, -60);
  storm.add(bolt);
  world.lightningMat = boltMat;
  scene.add(storm);
  world.meshes.storm = storm;
  world.lightning = bolt;

  // --- stars, moon, birds ---
  const starGeo = new T.BufferGeometry();
  const starPts = [];
  for (let i = 0; i < 420; i++) {
    const a = R() * Math.PI * 2, e = R() * Math.PI * 0.45 + 0.08, r = 150;
    starPts.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
  }
  starGeo.setAttribute('position', new T.Float32BufferAttribute(starPts, 3));
  const stars = new T.Points(starGeo, new T.PointsMaterial({ color: 0xdde4ff, size: 0.9 }));
  scene.add(stars);
  world.meshes.stars = stars;
  const moonDisc = new T.Mesh(new T.CircleGeometry(4, 24), new T.MeshBasicMaterial({ color: 0xe8ecff }));
  moonDisc.position.set(-60, 52, -90);
  moonDisc.lookAt(0, 0, 0);
  scene.add(moonDisc);
  world.meshes.moonDisc = moonDisc;
  // The low sun: a big warm disc on the horizon at dusk (west) and dawn
  // (east), so the golden hour reads in frame instead of a black sky.
  const sunDisc = new T.Mesh(new T.CircleGeometry(7, 24), new T.MeshBasicMaterial({ color: 0xffc860 }));
  sunDisc.position.set(-35, 12, -55);
  sunDisc.lookAt(0, 0, 0);
  scene.add(sunDisc);
  world.meshes.sunDisc = sunDisc;
  for (let i = 0; i < 5; i++) {
    const b = new T.Group();
    const wingMat = new T.MeshBasicMaterial({ color: 0x111111, side: T.DoubleSide });
    const w1 = new T.Mesh(new T.PlaneGeometry(1.4, 0.4), wingMat); w1.rotation.z = 0.5; b.add(w1);
    const w2 = new T.Mesh(new T.PlaneGeometry(1.4, 0.4), wingMat); w2.rotation.z = -0.5; b.add(w2);
    b.position.set((R() - 0.5) * 60, 24 + R() * 10, -20 - R() * 20);
    scene.add(b);
    world.birds.push(b);
  }
  return world;
}

export function groundY(x, z) {
  const d = Math.sqrt(x * x + z * z);
  // Recompute the same terrain height the mesh uses (seeded, deterministic).
  const n = (a, b) => {
    const xi = Math.floor(a), zi = Math.floor(b);
    const xf = a - xi, zf = b - zi;
    const h = (p, q) => { const s = Math.sin(p * 127.1 + q * 311.7) * 43758.5453; return s - Math.floor(s); };
    const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    return h(xi, zi) * (1 - u) * (1 - v) + h(xi + 1, zi) * u * (1 - v) + h(xi, zi + 1) * (1 - u) * v + h(xi + 1, zi + 1) * u * v;
  };
  let y = (n(x * 0.06 + 9, z * 0.06 + 4) - 0.5) * 7 + (n(x * 0.18 + 3, z * 0.18 + 7) - 0.5) * 1.6;
  y *= (1 - Math.max(0, 1 - d / 14));
  const lakeD = Math.sqrt((x + 34) * (x + 34) + (z - 6) * (z - 6));
  if (lakeD < 16) y -= (16 - lakeD) * 0.35;
  if (z < -42) y += (-42 - z) * 0.35;
  return y;
}

// timeOfDay: {hour} 0..24 — dusk (19.5-20) is amber, night (4) is deep blue,
// dawn (6) is rose-gold. Sets sky, fog, lights and star visibility.
export function setTimeOfDay(world, tod) {
  const h = tod.hour;
  const dusk = h >= 18.5 && h < 21;
  const night = h >= 21 || h < 5.5;
  const dawn = h >= 5.5 && h < 7.5;
  const sky = dusk ? 0x4a3050 : night ? 0x16223e : dawn ? 0x7a4a58 : 0x6a7a9a;
  const fogC = dusk ? 0x4a3050 : night ? 0x16223e : dawn ? 0x7a4a58 : 0x6a7a9a;
  world.meshes.terrain.material.color.setHex(dusk ? 0x6a5a34 : night ? 0x3a4a38 : dawn ? 0x6a4a34 : 0x3d5a2e);
  world.meshes.stars.visible = night;
  world.meshes.moonDisc.visible = night || dusk;
  world.meshes.sunDisc.visible = dusk || dawn;
  world.meshes.sunDisc.position.set(dusk ? -35 : 45, dusk ? 12 : 18, dusk ? -55 : -40);
  world.lights.moon.intensity = night ? 1.3 : dusk ? 0.4 : 0.05;
  world.lights.sun.intensity = dusk ? 1.5 : dawn ? 1.7 : night ? 0 : 1.2;
  world.lights.hemi.intensity = dusk ? 1.1 : night ? 1.0 : dawn ? 1.2 : 0.9;
  const scene = world.meshes.terrain.parent;
  scene.background.setHex(sky);
  scene.fog.color.setHex(fogC);
  world.meshes.beacon.visible = true;
  world.beaconFlame.visible = true;
  world.meshes.beam.visible = true;
}

export function updateEnvironment(world, timeSec, fireRadius, fireLit) {
  const ring = world.meshes.ring;
  const segs = world.meshes.ringSegs;
  const r = fireLit ? fireRadius : 0.01;
  // Lay each ring segment on the terrain at its own angle, so the circle
  // follows the ground instead of cutting through it.
  ring.visible = fireLit;
  for (let i = 0; i < segs.length; i++) {
    const a = (i / segs.length) * Math.PI * 2;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const seg = segs[i];
    seg.position.set(x, groundY(x, z) + 0.1, z);
    seg.rotation.y = -a;
    seg.scale.set(1, 1, Math.max(r / 12, 0.25));
  }
  const flick = 1 + Math.sin(timeSec * 9) * 0.12 + Math.sin(timeSec * 23) * 0.06;
  world.meshes.flame.scale.set(flick, flick * (1 + Math.sin(timeSec * 7) * 0.08), flick);
  world.meshes.flameIn.scale.set(flick, flick, flick);
  world.lights.fire.intensity = fireLit ? 4.0 * flick : 0;
  world.meshes.flame.visible = fireLit;
  world.meshes.flameIn.visible = fireLit;
  for (let i = 0; i < world.smoke.length; i++) {
    const sp = world.smoke[i];
    sp.position.y = 2 + ((timeSec * 0.7 + i * 1.2) % 6);
    sp.material.opacity = 0.5 * (1 - ((timeSec * 0.7 + i * 1.2) % 6) / 7);
  }
  // Lightning: a flash every ~7 s, fading over 0.4 s.
  const phase = timeSec % 7;
  world.lightningMat.opacity = phase < 0.12 ? 0.9 : phase < 0.4 ? 0.9 * (1 - (phase - 0.12) / 0.28) : 0;
  for (let i = 0; i < world.birds.length; i++) {
    const b = world.birds[i];
    b.position.x += Math.sin(timeSec * 0.3 + i * 2) * 0.02;
    b.position.z -= 0.015;
    if (b.position.z < -70) b.position.z = -10;
  }
}
