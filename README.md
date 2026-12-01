# GREYMAW — Survive the Night

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/Abkhas/best-survival-game-20261130-2200-entry-v2-dsp/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/Abkhas/best-survival-game-20261130-2200-entry-v2-dsp/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

ASH the woodcutter holds a pine-island valley for seven days against
GREYMAW's wolf pack. Gather by day — wood, stone, berries, herbs, meat,
fish. Craft by dusk — 32 recipes across tools, structures, food and gear.
Keep the campfire burning by night: the firelight **shrinks 12m → 9m →
6m → 3m** as it burns, and the wolves close in as it shrinks. GREYMAW the
alpha watches from the treeline, his next move written on the boss card —
*LUNGE AT THE FIRE · 2 TURNS*. Build the Signal Beacon (3/5) and hold
until DAY 8 DAWNS.

**One save state, every shot:** DAY 7 · HEALTH 82 · HUNGER 64 · WARMTH 71 ·
WOOD 118 · STONE 64 · BERRIES 53 · CRAFTED 12 · WOLVES REPELLED 12 ·
NIGHTS SURVIVED 6 · BEACON 3/5.

> "THE NIGHT IS OURS TO HOLD." — ASH

## How to play

- **WASD / arrows** — walk the valley
- **E** — gather the nearest node (+2 wood, +1 of anything else)
- **F** — light the campfire (3 wood + 2 stone) or feed it (1 wood → +3 fuel)
- **Q** — eat a berry (+6 hunger)
- **1 / 2 / 3** — craft axe / torch / spear

## The four shots

1. **Cover** — dusk, live encounter: Ash's spear lands on BRAMBLE (**—12**),
   a pickup pops (**+2 WOOD**), ASHEN is mid-lunge at the ring's edge,
   GREYMAW's next move on the boss card.
2. **Night** — the pack circles at FIRELIGHT 9m · WOLVES AT 11m · DAWN IN 1:58.
3. **Ledger** — the proof screen: DAYS 7 · WOOD 118 · RECIPES 32 · CREATURES 9 ·
   WOLVES REPELLED 12 · NIGHTS SURVIVED 6 · BEACON 3/5, with the full
   recipe list and creature counters.
4. **Dawn** — DAY 8 DAWNS, the wolves retreat, the beacon stands at 3/5.

## Scale (all real sim constants)

- **32 recipes** — tools 10, structures 10, food 6, gear 6
- **9 named creatures** — GREYMAW (boss), ASHEN, BRAMBLE, FROST, TUSK,
  BRISTLE, URSOK, KRAA, VIPER
- **7 nights**, 12 wolves repelled, 1,050 sim steps, 19 events
- **Deterministic** — seed 7, mulberry32 only, no `Math.random()`, no network

## Run it

```sh
node serve.ts
# open http://localhost:8080 — or ?shot=cover|night|ledger|dawn&seed=7
```

## License

MIT — see [LICENSE](LICENSE).
