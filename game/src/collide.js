// MOTHERLODE — circle vs segment and circle vs circle collision.
// Pinball is circles against capsules and arcs; box checks would make
// the ball stick and jitter, so every solid here is a segment or a circle.
export function collideCircleSegment(ball, seg, restitution) {
  const dx = seg.x2 - seg.x1;
  const dy = seg.y2 - seg.y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((ball.x - seg.x1) * dx + (ball.y - seg.y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = seg.x1 + dx * t;
  const cy = seg.y1 + dy * t;
  const ox = ball.x - cx;
  const oy = ball.y - cy;
  const dist = Math.hypot(ox, oy);
  const minDist = ball.r + (seg.r || 0);
  if (dist >= minDist || dist === 0) return false;
  const nx = ox / dist;
  const ny = oy / dist;
  ball.x = cx + nx * minDist;
  ball.y = cy + ny * minDist;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + restitution) * vn * nx;
    ball.vy -= (1 + restitution) * vn * ny;
    return true;
  }
  return false;
}

export function collideCircleCircle(ball, c, restitution) {
  const ox = ball.x - c.x;
  const oy = ball.y - c.y;
  const dist = Math.hypot(ox, oy);
  const minDist = ball.r + c.r;
  if (dist >= minDist || dist === 0) return false;
  const nx = ox / dist;
  const ny = oy / dist;
  ball.x = c.x + nx * minDist;
  ball.y = c.y + ny * minDist;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + restitution) * vn * nx;
    ball.vy -= (1 + restitution) * vn * ny;
    return true;
  }
  return false;
}

// Point-in-segment test used for gates and lanes: is the ball's centre
// within `width` of the segment, on the side the normal points to?
export function nearSegment(ball, seg, width) {
  const dx = seg.x2 - seg.x1;
  const dy = seg.y2 - seg.y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((ball.x - seg.x1) * dx + (ball.y - seg.y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = seg.x1 + dx * t;
  const cy = seg.y1 + dy * t;
  return Math.hypot(ball.x - cx, ball.y - cy) < width;
}

export function distToSegment(px, py, seg) {
  const dx = seg.x2 - seg.x1;
  const dy = seg.y2 - seg.y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - seg.x1) * dx + (py - seg.y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (seg.x1 + dx * t), py - (seg.y1 + dy * t));
}
