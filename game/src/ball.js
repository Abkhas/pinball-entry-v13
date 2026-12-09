// MOTHERLODE — the ball: a gold nugget with weight.
// A bright near-white-amber core, a warm glow halo, and a motion trail
// whose segment gaps widen with speed, so the ball reads as fast when it
// is fast. A soft shadow sits 3–4 px down-right, subtle enough never to
// compete with the ball itself.
import { TABLE } from './config.js';

export function makeBall(x, y) {
  return {
    x, y, vx: 0, vy: 0, r: TABLE.ballRadius,
    trail: [], // {x, y, life}
    riding: null, // active ramp ride, if any
    touchedTarget: false, // set when a paying target is hit this trip down
  };
}

export function pushTrail(ball, dt) {
  ball.trail.unshift({ x: ball.x, y: ball.y, life: 1 });
  if (ball.trail.length > 14) ball.trail.pop();
  for (const t of ball.trail) t.life -= dt * 2.4;
  ball.trail = ball.trail.filter((t) => t.life > 0);
}

export function spawnBallAtPlunger() {
  return makeBall(674, 980);
}

export function spawnBallAtTop() {
  const b = makeBall(334, 220);
  b.vx = 160;
  b.vy = 60;
  return b;
}
