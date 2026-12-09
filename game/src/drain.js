// MOTHERLODE — slingshots, drain, ball save and nudge/tilt.
// Slingshots are timber housings with a lit kick face; a hit pays and
// kicks the ball across the table. The drain takes a ball that falls
// through the centre gap or an outlane; LANTERN LIGHT re-serves once per
// ball while its countdown runs. CAVE-IN is the nudge budget: three
// warnings and the flippers lock out.
import { SCORE } from './config.js';
import { SLINGSHOTS, isDrained } from './walls.js';
import { collideCircleSegment, distToSegment } from './collide.js';

export function hitSlingshots(state, ball) {
  for (const s of SLINGSHOTS) {
    for (const seg of s.segs) {
      if (distToSegment(ball.x, ball.y, seg) < ball.r + 4) {
        const mid = { x: (seg.x1 + seg.x2) / 2, y: (seg.y1 + seg.y2) / 2 };
        const nx = ball.x - mid.x;
        const ny = ball.y - mid.y;
        const d = Math.hypot(nx, ny) || 1;
        ball.vx = (nx / d) * 520;
        ball.vy = (ny / d) * 520 - 120;
        ball.x += (nx / d) * 6;
        ball.y += (ny / d) * 6;
        return s.id;
      }
    }
  }
  return null;
}

export function slingScore() {
  return SCORE.slingshot;
}

// Drain handling. Returns 'saved' | 'lost' | null.
export function checkDrain(state, ball) {
  if (!isDrained(ball)) return null;
  if (state.saveSeconds > 0) {
    state.saveSeconds = 0;
    return 'saved';
  }
  return 'lost';
}

export function startBallSave(state, seconds) {
  state.saveSeconds = seconds;
}

// Nudge: a shove that costs CAVE-IN budget. Three warnings tilt the
// table and lock the flippers until the ball drains.
export function nudge(state, dx, dy, balls) {
  if (state.tiltLocked) return false;
  state.tilt += 1;
  state.tiltTimer = 1.2;
  for (const b of balls) {
    b.vx += dx * 260;
    b.vy += dy * 160;
  }
  if (state.tilt >= 3) {
    state.tiltLocked = true;
    return 'tilt';
  }
  return true;
}

export function updateTilt(state, dt) {
  if (state.tiltTimer > 0) {
    state.tiltTimer -= dt;
    if (state.tiltTimer <= 0 && state.tilt > 0 && !state.tiltLocked) {
      state.tilt = Math.max(0, state.tilt - 1);
    }
  }
}
