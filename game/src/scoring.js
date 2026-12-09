// MOTHERLODE — scoring and the DEPTH ladder.
// DEPTH climbs on consecutive aimed hits and steps DOWN on a whiff:
// a shot that touches nothing but walls costs a rung. The pressure is
// real — every shot is worth more than the last while you stay accurate,
// and a miss costs you. No timer ever touches DEPTH; only the player does.
import { SCORE } from './config.js';

export function makeAward(state) {
  return function award(base, x, y, text) {
    const value = base * state.depth;
    state.score += value;
    state.bonus += value;
    if (x !== undefined) {
      state.popups.push({ x, y, text: text || `+${value}`, life: 1.1 });
      if (state.popups.length > 8) state.popups.shift();
    }
    return value;
  };
}

// An aimed hit: anything that pays through a target, ramp or lane.
export function aimedHit(state) {
  state.depthStreak += 1;
  if (state.depthStreak >= 4 && state.depth < 5) {
    state.depth += 1;
    state.depthStreak = 0;
    state.messages.push({ text: `DEPTH x${state.depth}`, life: 1.6 });
  }
}

// A whiff: the ball came back down past the flippers without touching
// any paying target since the last flip. Steps DEPTH down one rung.
export function whiff(state) {
  if (state.depthStreak > 0) state.depthStreak = 0;
  if (state.depth > 1) {
    state.depth -= 1;
    state.messages.push({ text: `DEPTH DOWN x${state.depth}`, life: 1.4 });
  }
}

export function updatePopups(state, dt) {
  for (const p of state.popups) {
    p.life -= dt;
    p.y -= 34 * dt;
  }
  state.popups = state.popups.filter((p) => p.life > 0);
  for (const f of state.flashes) f.life -= dt * 2.2;
  state.flashes = state.flashes.filter((f) => f.life > 0);
  for (const m of state.messages) m.life -= dt;
  state.messages = state.messages.filter((m) => m.life > 0);
  if (state.saveSeconds > 0) state.saveSeconds -= dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 6);
}

export function jackpotValue(state) {
  return SCORE.jackpotBase * state.depth;
}
