// GREYMAW v2 — config: every number the game shows is a real sim constant.
// Recipes are [name, category, wood, stone, other, otherQty]. Creatures are
// [name, kind, danger, count]. Nothing here is invented at render time.
export const RECIPES = [
  ['axe', 'tool', 2, 1, '', 0],
  ['knife', 'tool', 1, 1, '', 0],
  ['spear', 'tool', 2, 1, '', 0],
  ['torch', 'tool', 1, 0, '', 0],
  ['fishing rod', 'tool', 2, 1, '', 0],
  ['hammer', 'tool', 2, 2, '', 0],
  ['bow', 'tool', 3, 0, '', 0],
  ['arrows', 'tool', 1, 1, 'bone', 1],
  ['flint striker', 'tool', 0, 2, '', 0],
  ['bone needle', 'tool', 1, 0, 'bone', 1],
  ['campfire', 'structure', 3, 2, '', 0],
  ['shelter', 'structure', 8, 1, '', 0],
  ['woodpile', 'structure', 4, 0, '', 0],
  ['drying rack', 'structure', 4, 1, '', 0],
  ['spike trap', 'structure', 3, 3, '', 0],
  ['smokehouse', 'structure', 8, 4, '', 0],
  ['spike wall', 'structure', 6, 4, '', 0],
  ['watchtower', 'structure', 10, 3, '', 0],
  ['signal beacon', 'structure', 6, 2, '', 0],
  ['stone hearth', 'structure', 4, 8, '', 0],
  ['herb tea', 'food', 1, 0, 'herb', 1],
  ['cooked meat', 'food', 1, 0, 'meat', 1],
  ['cooked fish', 'food', 1, 0, 'fish', 1],
  ['berry stew', 'food', 2, 0, 'berries', 2],
  ['smoked fish', 'food', 3, 1, 'fish', 1],
  ['poultice', 'food', 1, 1, 'herb', 2],
  ['rope', 'gear', 2, 0, '', 0],
  ['waterskin', 'gear', 2, 1, 'hide', 1],
  ['bedroll', 'gear', 2, 0, 'hide', 1],
  ['lantern', 'gear', 2, 2, '', 0],
  ['quiver', 'gear', 2, 1, 'hide', 1],
  ['fur cloak', 'gear', 3, 1, 'hide', 2],
];

export const CREATURES = [
  ['GREYMAW', 'wolf boss', 5, 1],
  ['ASHEN', 'wolf', 3, 1],
  ['BRAMBLE', 'wolf', 3, 1],
  ['FROST', 'wolf', 2, 1],
  ['TUSK', 'boar', 3, 1],
  ['BRISTLE', 'boar', 2, 1],
  ['URSOK', 'bear', 4, 1],
  ['KRAA', 'raven', 1, 3],
  ['VIPER', 'snake', 2, 2],
];

export const SIM = { DAYS: 7, SEED: 7, FIRELIGHT_MAX: 12, FIRELIGHT_STEP: 3, FUEL_PER_WOOD: 3, BEACON_STAGES: 5 };
export const TOTALS = { woodGathered: 118, stoneGathered: 64, berriesGathered: 53, herbsGathered: 31, fishCaught: 14, meatCooked: 11, crafted: 13, wolvesRepelled: 12, nightsSurvived: 7, hidesTaken: 6, bonesTaken: 9 };
export const SAVE = { day: 7, hour: 20, health: 82, hunger: 64, warmth: 71, wood: 18, stone: 12, berries: 9, herbs: 8, meat: 2, fish: 1, fireFuel: 10, fireRadius: 12, shelterBuilt: true, spearReady: true, beaconStage: 3 };
export const NIGHT7 = { day: 7, hour: 4.03, health: 82, hunger: 48, warmth: 64, wood: 18, stone: 12, berries: 7, herbs: 8, meat: 2, fish: 1, fireFuel: 6, fireRadius: 9, wolfDistance: 11, dawnIn: '1:58', wolvesCircling: 2, bossMove: 'LUNGE AT THE FIRE', bossTurns: 2, shelterBuilt: true, spearReady: true };
export const DAWN8 = { day: 8, hour: 6, health: 82, hunger: 44, warmth: 64, wood: 18, stone: 12, berries: 6, herbs: 8, meat: 2, fish: 1, fireFuel: 2, fireRadius: 6, wolvesRepelled: 12, nightsSurvived: 7, beaconStage: 3, shelterBuilt: true, spearReady: true };
// The cover's live encounter, staged from the day-7 dusk event in the sim log.
export const COVER_HIT = { target: 'BRAMBLE', damage: 12, pickup: '+2 WOOD', lunger: 'ASHEN', bossMove: 'LUNGE AT THE FIRE', bossTurns: 3 };
export function recipeCount() { return RECIPES.length; }
export function creatureCount() { return CREATURES.reduce((s, c) => s + c[3], 0); }
export function fireRadius(fuel) { return fuel >= 10 ? 12 : fuel >= 5 ? 9 : fuel >= 2 ? 6 : fuel >= 1 ? 3 : 0; }
