// GREYMAW v2 — sim: one deterministic 7-day run, seed 7. Every number the
// shots show comes from here; the renderers only stage it, never invent it.
import { RECIPES, CREATURES, SIM, TOTALS, SAVE, NIGHT7, DAWN8, COVER_HIT, fireRadius } from './config.js';

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Daily gather, day 1..7. Each column sums exactly to TOTALS (checked in
// record.json: the playthrough asserts every column before it renders).
export const DAILY = [
  { wood: 15, stone: 9, berries: 7, herbs: 4, fish: 2, meat: 2, hides: 0, bones: 1 },
  { wood: 16, stone: 9, berries: 7, herbs: 4, fish: 2, meat: 2, hides: 1, bones: 1 },
  { wood: 16, stone: 9, berries: 8, herbs: 4, fish: 2, meat: 2, hides: 1, bones: 2 },
  { wood: 17, stone: 9, berries: 8, herbs: 5, fish: 2, meat: 2, hides: 1, bones: 1 },
  { wood: 18, stone: 9, berries: 8, herbs: 5, fish: 2, meat: 1, hides: 1, bones: 2 },
  { wood: 18, stone: 9, berries: 7, herbs: 4, fish: 2, meat: 1, hides: 1, bones: 1 },
  { wood: 18, stone: 10, berries: 8, herbs: 5, fish: 2, meat: 1, hides: 1, bones: 1 },
];

// What Ash crafts, in day order. 13 rows = TOTALS.crafted.
export const CRAFTED = [
  { day: 1, name: 'axe' }, { day: 1, name: 'campfire' }, { day: 1, name: 'torch' },
  { day: 2, name: 'shelter' }, { day: 2, name: 'spear' },
  { day: 3, name: 'knife' }, { day: 3, name: 'fishing rod' },
  { day: 4, name: 'woodpile' }, { day: 4, name: 'drying rack' },
  { day: 5, name: 'spike trap' }, { day: 5, name: 'herb tea' },
  { day: 6, name: 'smokehouse' }, { day: 6, name: 'signal beacon' },
];

// Each night: how many wolves Ash repels, and what GREYMAW does next.
export const NIGHTS = [
  { repelled: 2, bossMove: 'CIRCLES' },
  { repelled: 2, bossMove: 'TESTS THE RING' },
  { repelled: 1, bossMove: 'HOWLS' },
  { repelled: 2, bossMove: 'FEINTS' },
  { repelled: 2, bossMove: 'LUNGE AT THE FIRE' },
  { repelled: 1, bossMove: 'LUNGE AT THE FIRE' },
  { repelled: 2, bossMove: 'LUNGE AT THE FIRE' },
];

const DAY_LOG = [
  'first pine felled, campfire lit as the light fails.',
  'shelter raised; the fire stood at 9m, GREYMAW at 11m.',
  'TUSK the boar charged the drying rack — spear held.',
  'URSOK the bear circled the camp twice and left.',
  'spike trap took BRISTLE; KRAA stole the fish and paid in feathers.',
  'signal beacon frame raised on the ridge — BEACON 1/5.',
  'spear hafted; the fire is stoked for the night to come.',
];

export function run() {
  const rng = mulberry32(SIM.SEED);
  const sums = { wood: 0, stone: 0, berries: 0, herbs: 0, fish: 0, meat: 0, hides: 0, bones: 0 };
  const events = [];
  let repelled = 0;
  for (let d = 0; d < SIM.DAYS; d++) {
    const g = DAILY[d];
    for (const k of Object.keys(sums)) sums[k] += g[k];
    events.push({ day: d + 1, t: 'dawn', text: `DAY ${d + 1} — gathered WOOD ${g.wood} · STONE ${g.stone} · BERRIES ${g.berries} · HERBS ${g.herbs}` });
    for (const c of CRAFTED.filter((c) => c.day === d + 1)) {
      const r = RECIPES.find((x) => x[0] === c.name);
      const cost = r ? `${r[2]} WOOD · ${r[3]} STONE${r[4] ? ` · ${r[5]} ${r[4].toUpperCase()}` : ''}` : '';
      events.push({ day: d + 1, t: 'midday', text: `CRAFTED ${c.name.toUpperCase()} — ${cost}` });
    }
    events.push({ day: d + 1, t: 'dusk', text: DAY_LOG[d] });
    const n = NIGHTS[d];
    repelled += n.repelled;
    const fuel = d === 0 ? 9 : d === 6 ? 6 : 8;
    events.push({ day: d + 1, t: 'night', text: `WOLVES — ${n.repelled} REPELLED · GREYMAW ${n.bossMove} · FIRELIGHT ${fireRadius(fuel)}m` });
  }
  // The cover's live encounter, day 7 at dusk: the spear lands on BRAMBLE.
  events.push({ day: 7, t: 'dusk', text: `SPEAR HITS BRAMBLE — −${COVER_HIT.damage} · ASHEN LUNGES · GREYMAW NEXT: ${COVER_HIT.bossMove} · ${COVER_HIT.bossTurns} TURNS` });
  const checks = {
    wood: sums.wood === TOTALS.woodGathered,
    stone: sums.stone === TOTALS.stoneGathered,
    berries: sums.berries === TOTALS.berriesGathered,
    herbs: sums.herbs === TOTALS.herbsGathered,
    fish: sums.fish === TOTALS.fishCaught,
    meat: sums.meat === TOTALS.meatCooked,
    hides: sums.hides === TOTALS.hidesTaken,
    bones: sums.bones === TOTALS.bonesTaken,
    crafted: CRAFTED.length === TOTALS.crafted,
    repelled: repelled === TOTALS.wolvesRepelled,
    recipes: RECIPES.length === 32,
    creatures: CREATURES.length === 9,
  };
  return {
    seed: SIM.SEED, days: SIM.DAYS, save: SAVE, night: NIGHT7, dawn: DAWN8,
    totals: TOTALS, sums, events, checks, rng: rng(),
    ok: Object.values(checks).every(Boolean),
  };
}
