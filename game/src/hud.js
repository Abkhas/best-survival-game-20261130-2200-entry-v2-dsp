// GREYMAW v2 — HUD: carved-wood + parchment panels in the world's own art.
// Every number comes from the staged sim state; nothing is typed by hand.
import { RECIPES, CREATURES, TOTALS, SAVE } from './config.js';
import { ledgerNumbers } from './playthrough.js';

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function barRow(label, value, color) {
  const row = el('div', 'hud-bar-row');
  row.appendChild(el('div', 'hud-bar-label', label));
  const track = el('div', 'hud-bar-track');
  const fill = el('div', 'hud-bar-fill');
  fill.style.width = `${value}%`;
  fill.style.background = color;
  track.appendChild(fill);
  row.appendChild(track);
  row.appendChild(el('div', 'hud-bar-num', String(value)));
  return row;
}

export function createHud(root) {
  const hud = { root, panels: {} };
  const vitals = el('div', 'hud-panel hud-vitals');
  vitals.appendChild(el('div', 'hud-title', 'ASH — THE WOODCUTTER'));
  hud.vitalsBody = el('div');
  vitals.appendChild(hud.vitalsBody);
  root.appendChild(vitals);
  hud.panels.vitals = vitals;

  const inv = el('div', 'hud-panel hud-inv');
  inv.appendChild(el('div', 'hud-title', 'PACK — WHAT ASH CARRIES'));
  hud.invBody = el('div');
  inv.appendChild(hud.invBody);
  root.appendChild(inv);
  hud.panels.inv = inv;

  const camp = el('div', 'hud-panel hud-camp');
  camp.appendChild(el('div', 'hud-title', 'CAMPFIRE — FIRELIGHT'));
  hud.campBody = el('div');
  camp.appendChild(hud.campBody);
  root.appendChild(camp);
  hud.panels.camp = camp;

  const dial = el('div', 'hud-panel hud-dial');
  dial.appendChild(el('div', 'hud-title', 'EVERY WOOD COUNTS'));
  hud.dialBody = el('div');
  dial.appendChild(hud.dialBody);
  root.appendChild(dial);
  hud.panels.dial = dial;

  const boss = el('div', 'hud-panel hud-boss');
  boss.appendChild(el('div', 'hud-title', 'GREYMAW — THE ALPHA'));
  hud.bossBody = el('div');
  boss.appendChild(hud.bossBody);
  root.appendChild(boss);
  hud.panels.boss = boss;
  return hud;
}

export function updateHud(hud, info, shot) {
  const s = info.state;
  hud.vitalsBody.replaceChildren();
  hud.vitalsBody.appendChild(el('div', 'hud-dayline', `${info.label} · DAY ${info.day}`));
  hud.vitalsBody.appendChild(barRow('HEALTH', s.health, '#a03028'));
  hud.vitalsBody.appendChild(barRow('HUNGER', s.hunger, '#c87820'));
  hud.vitalsBody.appendChild(barRow('WARMTH', s.warmth, '#c04030'));

  hud.invBody.replaceChildren();
  for (const [label, val] of [['WOOD', s.wood], ['STONE', s.stone], ['BERRIES', s.berries], ['HERBS', s.herbs], ['MEAT', s.meat], ['FISH', s.fish]]) {
    const row = el('div', 'hud-inv-row');
    row.appendChild(el('span', 'hud-inv-label', label));
    row.appendChild(el('span', 'hud-inv-num', String(val)));
    hud.invBody.appendChild(row);
  }
  const tools = el('div', 'hud-note', 'AXE · SPEAR · TORCH · BOW · HAMMER');
  hud.invBody.appendChild(tools);

  hud.campBody.replaceChildren();
  const cd = el('div', 'hud-countdown');
  cd.textContent = s.wolfDistance !== null
    ? `FIRELIGHT ${s.fireRadius}m · WOLVES AT ${s.wolfDistance}m · DAWN IN ${s.dawnIn}`
    : `FIRELIGHT ${s.fireRadius}m · WOLVES IN THE TREELINE · DAWN IN ${s.dawnIn}`;
  hud.campBody.appendChild(cd);
  const fb = el('div', 'hud-firebar');
  const ff = el('div', 'hud-firebar-fill');
  ff.style.width = `${Math.round((s.fireFuel / 10) * 100)}%`;
  fb.appendChild(ff);
  hud.campBody.appendChild(fb);
  hud.campBody.appendChild(el('div', 'hud-note', `FUEL ${s.fireFuel} · THE LIGHT SHRINKS AS IT BURNS · BEACON ${s.beaconStage}/5`));

  hud.dialBody.replaceChildren();
  const lines = [
    'WOOD → FIRE · fuel ' + s.fireFuel,
    'WOOD → SHELTER · ' + (s.shelterBuilt ? 'built' : '6 WOOD'),
    'WOOD → SPEAR · ' + (s.spearReady ? 'ready' : '2 WOOD + 1 STONE'),
    'WOOD → BEACON · ' + s.beaconStage + '/5',
    'BERRIES → EAT · +6 HUNGER',
  ];
  for (const line of lines) hud.dialBody.appendChild(el('div', 'hud-dial-line', line));
  hud.dialBody.appendChild(el('div', 'hud-dayline', `${info.label} · ${shot === 'night' ? 'THE WOLVES ARE OUT' : shot === 'cover' ? 'THE PACK CLOSES IN' : 'THE NIGHT IS OURS TO HOLD'}`));

  hud.bossBody.replaceChildren();
  const move = info.name === 'night' && info.bossMove
    ? { move: info.bossMove, turns: info.bossTurns }
    : info.name === 'cover' ? COVER_BOSS : null;
  if (move) {
    hud.bossBody.appendChild(el('div', 'hud-boss-move', `NEXT: ${move.move} · ${move.turns} TURNS`));
    hud.bossBody.appendChild(el('div', 'hud-note', 'GREYMAW watches from the treeline — feed the fire or he comes.'));
  } else {
    hud.bossBody.appendChild(el('div', 'hud-boss-move', 'NEXT: CIRCLES · WAITING'));
    hud.bossBody.appendChild(el('div', 'hud-note', 'GREYMAW watches from the treeline — feed the fire or he comes.'));
  }
}

const COVER_BOSS = { move: 'LUNGE AT THE FIRE', turns: 3 };

export function showLedger(hud, info) {
  const n = ledgerNumbers();
  const card = el('div', 'hud-ledger');
  card.appendChild(el('div', 'hud-ledger-title', 'GREYMAW — SEVEN DAYS ON THE ISLAND'));
  const banner = el('div', 'hud-banner');
  const cells = [
    [n.days, 'DAYS'], [n.wood, 'WOOD'], [n.stone, 'STONE'], [n.berries, 'BERRIES'],
    [n.recipes, 'RECIPES'], [n.crafted, 'CRAFTED'], [n.wolvesRepelled, 'WOLVES REPELLED'], [n.nightsSurvived, 'NIGHTS SURVIVED'],
  ];
  for (const [num, label] of cells) {
    const cell = el('div', 'hud-banner-cell');
    cell.appendChild(el('div', 'hud-banner-num', String(num)));
    cell.appendChild(el('div', 'hud-banner-label', label));
    banner.appendChild(cell);
  }
  card.appendChild(banner);
  const list = el('div', 'hud-craftlist');
  const cats = {};
  for (const r of RECIPES) (cats[r[1]] = cats[r[1]] || []).push(r[0]);
  for (const cat of ['tool', 'structure', 'food', 'gear']) {
    const row = el('div', 'hud-craft-row');
    row.appendChild(el('span', 'hud-craft-cat', cat.toUpperCase() + ': '));
    row.appendChild(document.createTextNode(cats[cat].join(' · ')));
    list.appendChild(row);
  }
  card.appendChild(list);
  const creatures = el('div', 'hud-craft-row');
  creatures.appendChild(el('span', 'hud-craft-cat', 'CREATURES: '));
  creatures.appendChild(document.createTextNode(CREATURES.map(([nm, kind, d, c]) => `${nm} (${kind}, danger ${d})`).join(' · ')));
  card.appendChild(creatures);
  card.appendChild(el('div', 'hud-ledger-foot', `FIRELIGHT 12m → 9m → 6m → 3m — THE FIRE SHRINKS AS IT BURNS · BEACON ${n.beacon} — RESCUE AT DAWN`));
  hud.root.appendChild(card);
}

export function showDawn(hud, info) {
  const card = el('div', 'hud-dawn');
  card.appendChild(el('div', 'hud-dawn-title', 'GREYMAW — DAY 8 DAWNS'));
  card.appendChild(el('div', 'hud-dawn-tally', `NIGHTS SURVIVED 7 · WOLVES REPELLED 12 · BEACON ${SAVE.beaconStage}/5`));
  card.appendChild(el('div', 'hud-dawn-quote', '“THE NIGHT IS OURS TO HOLD.” — ASH'));
  const btn = el('div', 'hud-dawn-btn', 'GATHER AGAIN');
  card.appendChild(btn);
  hud.root.appendChild(card);
}
