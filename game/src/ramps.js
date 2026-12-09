// MOTHERLODE — the two ramps as scripted rides.
// A ramp is a drawn rail line with a named mouth; entering it fast
// enough rides the ball along the rail to the far end, where it leaves
// with speed. A slow ball bounces off the mouth instead of teleporting
// through, so the ramp is a shot you earn with pace. The ride walks the
// rail's polyline at constant speed, so the ball follows the drawn line
// instead of cutting across it.
import { RAMPS } from './walls.js';
import { nearSegment } from './collide.js';

// Walk a polyline by distance: returns the point `dist` along it.
export function pointAlong(path, dist) {
  let remaining = dist;
  for (let i = 0; i < path.length - 1; i++) {
    const [x1, y1] = path[i];
    const [x2, y2] = path[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (remaining <= len) {
      const u = len === 0 ? 0 : remaining / len;
      return { x: x1 + (x2 - x1) * u, y: y1 + (y2 - y1) * u };
    }
    remaining -= len;
  }
  const last = path[path.length - 1];
  return { x: last[0], y: last[1] };
}

export function pathLength(path) {
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    total += Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
  }
  return total;
}

// Returns a ride object when the ball enters a ramp gate fast enough.
export function tryRampEntry(ball) {
  for (const key of Object.keys(RAMPS)) {
    const ramp = RAMPS[key];
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed >= ramp.minSpeed && nearSegment(ball, ramp.gate, 26)) {
      return { key, ramp, dist: 0, length: pathLength(ramp.path), duration: 0.85, ball };
    }
  }
  return null;
}

export function updateRide(ride, dt) {
  const speed = ride.length / ride.duration;
  ride.dist += speed * dt;
  const pos = pointAlong(ride.ramp.path, Math.min(ride.dist, ride.length));
  ride.ball.x = pos.x;
  ride.ball.y = pos.y;
  ride.ball.vx = 0;
  ride.ball.vy = 0;
  if (ride.dist >= ride.length) {
    ride.ball.vx = ride.ramp.exitVel[0];
    ride.ball.vy = ride.ramp.exitVel[1];
    return true; // ride finished
  }
  return false;
}
