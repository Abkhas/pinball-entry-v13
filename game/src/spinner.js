// MOTHERLODE — the DYNAMITE spinner. A powder keg with a fuse, bolted to
// the table on a timber base with a shadow that grounds it. The ball spins
// it; each spin tick pays, and a fast spin feeds DEPTH.
import { SCORE } from './config.js';
import { collideCircleSegment } from './collide.js';

export const SPINNER = { x: 196, y: 640, halfLen: 34 };

export function spinnerSegment(state) {
  const a = state.spinnerAngle;
  return {
    x1: SPINNER.x - Math.cos(a) * SPINNER.halfLen,
    y1: SPINNER.y - Math.sin(a) * SPINNER.halfLen,
    x2: SPINNER.x + Math.cos(a) * SPINNER.halfLen,
    y2: SPINNER.y + Math.sin(a) * SPINNER.halfLen,
    r: 7,
  };
}

export function updateSpinner(state, dt) {
  state.spinnerVel *= Math.pow(0.4, dt);
  state.spinnerAngle += state.spinnerVel * dt;
  if (Math.abs(state.spinnerVel) > 6) {
    state.spinnerVel = Math.sign(state.spinnerVel) * 6;
  }
}

// Returns true when the ball struck the spinner this step.
export function collideSpinner(state, ball) {
  const seg = spinnerSegment(state);
  const before = state.spinnerAngle;
  const hit = collideCircleSegment(ball, seg, 0.3);
  if (hit) {
    const side = ball.vx >= 0 ? 1 : -1;
    state.spinnerVel += side * 2.2;
    if (Math.abs(state.spinnerAngle - before) > 0.4 || Math.abs(state.spinnerVel) > 1.5) {
      return true;
    }
  }
  return false;
}

export function spinnerScore() {
  return SCORE.spinnerTick;
}
