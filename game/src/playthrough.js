// playthrough: one continuous run, staged into the 4 shots. Every shot reads
// the same sim run, so every number is identical where the sim says it is —
// and moves only where the sim says it moves (firelight, hunger, the night).
import { run } from './sim.js';
import { SAVE, NIGHT7, DAWN8, TOTALS, RECIPES, CREATURES, COVER_HIT, fireRadius } from './config.js';

const SHOTS = {
  cover: {
    name: 'cover', day: 7, hour: 20, label: 'DAY 7 — DUSK',
    state: { ...SAVE, fireRadius: 12, fireFuel: 10, wolfDistance: null, dawnIn: '10:00', wolvesCircling: 0 },
    hit: COVER_HIT,
  },
  night: {
    name: 'night', day: 7, hour: 4.03, label: 'DAY 7 — NIGHT',
    state: { ...NIGHT7, fireRadius: 9, fireFuel: 6, wolfDistance: 11, dawnIn: '1:58', wolvesCircling: 2, beaconStage: SAVE.beaconStage },
  },
  ledger: {
    name: 'ledger', day: 7, hour: 20, label: 'DAY 7 — DUSK',
    state: { ...SAVE, fireRadius: 12, fireFuel: 10, wolfDistance: null, dawnIn: '10:00', wolvesCircling: 0 },
  },
  dawn: {
    name: 'dawn', day: 8, hour: 6, label: 'DAY 8 — DAWN',
    state: { ...DAWN8, fireRadius: 6, fireFuel: 2, wolfDistance: null, dawnIn: '0:00', wolvesCircling: 0, beaconStage: SAVE.beaconStage },
  },
};

export function shotInfo(name) {
  const sim = run();
  const shot = SHOTS[name];
  if (!shot) return { name, ok: false, mismatches: ['unknown shot ' + name] };
  const mismatches = [];
  if (!sim.ok) mismatches.push('sim checks failed: ' + Object.entries(sim.checks).filter(([, v]) => !v).map(([k]) => k).join(','));
  const s = shot.state;
  // The firelight ladder is the mechanic moving, not an inconsistency: the
  // radius is fuel/3 steps (12/9/6/3) and the wolves sit 2 m outside it.
  if (fireRadius(s.fireFuel) !== s.fireRadius) mismatches.push(`fireRadius ${s.fireRadius} != ladder ${fireRadius(s.fireFuel)} for fuel ${s.fireFuel}`);
  if (s.wolfDistance !== null && s.wolfDistance !== s.fireRadius + 2) mismatches.push('wolves do not sit 2 m outside the light');
  return {
    name: shot.name, ok: mismatches.length === 0, mismatches,
    day: shot.day, hour: shot.hour, label: shot.label,
    state: s,
    health: s.health, hunger: s.hunger, warmth: s.warmth,
    wood: s.wood, stone: s.stone, berries: s.berries, herbs: s.herbs, meat: s.meat, fish: s.fish,
    fireRadius: s.fireRadius, fireFuel: s.fireFuel, fireStatus: {
      fuel: s.fireFuel, radius: s.fireRadius, wolfDistance: s.wolfDistance,
      dawnIn: s.dawnIn, wolvesCircling: s.wolvesCircling,
    },
    bossMove: s.bossMove || null, bossTurns: s.bossTurns || null,
    beaconStage: s.beaconStage ?? SAVE.beaconStage,
    totals: { ...TOTALS },
    recipes: RECIPES.length,
    creatures: CREATURES.map(([n, k, d, c]) => ({ name: n, kind: k, danger: d, count: c })),
    hit: shot.hit || null,
    events: sim.events.length,
  };
}

export function ledgerNumbers() {
  return {
    days: 7, wood: TOTALS.woodGathered, stone: TOTALS.stoneGathered,
    berries: TOTALS.berriesGathered, recipes: RECIPES.length,
    crafted: TOTALS.crafted, wolvesRepelled: TOTALS.wolvesRepelled,
    nightsSurvived: TOTALS.nightsSurvived, creatures: CREATURES.length,
    beacon: `${SAVE.beaconStage}/5`,
  };
}
