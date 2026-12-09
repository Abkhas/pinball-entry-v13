// MOTHERLODE — the SHAFT TOUR.
// Five mine shafts, each a drawn place on the table with its own lamp
// colour and its own progress insert. A shaft completes when its whole
// vein branch is lit; completing one lights an insert and advances the
// tour toward the jackpot. The tour is places, not a menu.
import { LIGHT } from './palette.js';

export function shaftLevel(shaft, totalNodes, litNodes) {
  if (shaft.lit) return LIGHT.LOCKED;
  if (litNodes > 0) return LIGHT.ARMED;
  return LIGHT.OFF;
}

export function tourProgress(state) {
  const lit = state.shafts.filter((s) => s.lit).length;
  return { lit, total: state.shafts.length };
}

export function tourComplete(state) {
  return state.shafts.every((s) => s.lit);
}

// Insert strip positions for the HUD: five lamps across the apron.
export function shaftInsertPositions() {
  return [0, 1, 2, 3, 4].map((i) => ({ x: 96 + i * 34, y: 1046 }));
}
