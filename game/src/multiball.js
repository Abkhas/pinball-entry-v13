// MOTHERLODE — fuse locks and the MOTHERLODE multiball.
// Three fuses light through the ore ladder (ingots from hauled carts).
// The third fuse opens the MOTHERLODE: three balls on the table, the
// jackpot lit on the MOTHERLODE ramp at 5x, and the ramp feeding DEPTH
// back so the multiball pays for the next ladder.
import { SCORE } from './config.js';
import { jackpotValue } from './scoring.js';

export function canOpenMotherlode(state) {
  return state.fuses >= 3 && state.mode !== 'multiball';
}

export function openMotherlode(state, spawnBall) {
  state.mode = 'multiball';
  state.jackpotLit = true;
  state.multiballBalls = 3;
  state.messages.push({ text: 'MOTHERLODE MULTIBALL', life: 2.2 });
  // Three balls on the table: the drained ball is gone, so all three
  // are served fresh from the top.
  spawnBall();
  spawnBall();
  spawnBall();
}

export function collectJackpot(state, award) {
  if (!state.jackpotLit) return 0;
  const value = jackpotValue(state);
  state.jackpotLit = false;
  state.depth = Math.min(5, state.depth + 1);
  award(value, 584, 200, `JACKPOT +${value}`);
  return value;
}

export function endMultiballIfDrained(state, ballsAlive) {
  if (state.mode === 'multiball' && ballsAlive <= 1) {
    state.mode = 'play';
    state.multiballBalls = 1;
    state.jackpotLit = state.shafts.filter((s) => s.lit).length >= 3;
  }
}

export function fuseLampLevels(state) {
  return [0, 1, 2].map((i) => (i < state.fuses ? 2 : i === state.fuses ? 1 : 0));
}
