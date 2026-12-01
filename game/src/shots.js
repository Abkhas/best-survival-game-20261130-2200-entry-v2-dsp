// GREYMAW v2 — shots: the 4 staged shots. Each is one moment of the same
// 7-day run, so the numbers agree wherever the sim says they do.
import { shotInfo } from './playthrough.js';

export const SHOTS = ['cover', 'night', 'ledger', 'dawn'];

export function stageShot(shot) {
  const info = shotInfo(shot);
  return info;
}
