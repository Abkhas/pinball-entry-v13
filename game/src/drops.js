// MOTHERLODE — the M-I-N-E drop-target bank on its timber rack.
// Each letter is a big high-contrast plate; a hit drops it with a spark.
// All four down pays the bank bonus and resets the rack lit.
import { SCORE } from './config.js';

export const MINE_LETTERS = ['M', 'I', 'N', 'E'];
export const MINE_TARGETS = MINE_LETTERS.map((letter, i) => ({
  letter,
  x: 76,
  y: 462 + i * 46,
  w: 36,
  h: 40,
  down: false,
  fall: 0,
}));

// A drop target is a plate: the ball hits its front face segment.
export function targetSegments(state) {
  return MINE_TARGETS.map((t, i) => ({
    x1: t.x, y1: t.y, x2: t.x + t.w, y2: t.y, rest: 0.4, index: i,
    down: state.mineBank[i],
  }));
}

export function applyDropHit(state, index, award) {
  if (state.mineBank[index]) return;
  state.mineBank[index] = true;
  award(SCORE.dropTarget, 96, MINE_TARGETS[index].y, `${MINE_LETTERS[index]} +${SCORE.dropTarget}`);
  if (state.mineBank.every(Boolean)) {
    award(SCORE.mineBankBonus, 96, 440, `M-I-N-E +${SCORE.mineBankBonus}`);
    state.mineBank = [false, false, false, false];
    state.depth = Math.min(5, state.depth + 1);
  }
}
