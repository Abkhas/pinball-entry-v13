// MOTHERLODE — the table's fixed geometry: outer walls, lane dividers,
// inlane slopes, outlane posts, slingshot faces and ramp gates.
// The ball only ever meets segments and circles, so nothing here can
// snag it in a corner the renderer did not draw.
import { TABLE } from './config.js';

export function buildWalls() {
  const segs = [];
  const add = (x1, y1, x2, y2, rest = 0.35) => segs.push({ x1, y1, x2, y2, rest });

  // Dome arc: centre (334, 380), radius 300, top of the table.
  const cx = 334; const cy = 380; const r = 300;
  const steps = 14;
  let prev = { x: cx - r, y: cy };
  for (let i = 1; i <= steps; i++) {
    const a = Math.PI - (Math.PI * i) / steps;
    const p = { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
    add(prev.x, prev.y, p.x, p.y, 0.3);
    prev = p;
  }

  // Left outer wall, down to the outlane opening.
  add(34, 380, 34, 880, 0.3);
  // Right side: the plunger-lane divider.
  add(640, 380, 640, 880, 0.3);
  // Plunger lane outer wall and floor.
  add(700, 120, 700, 1012, 0.3);
  add(648, 1012, 700, 1012, 0.3);
  // Plunger lane top: short guide that turns a launch over the dome.
  add(700, 120, 676, 96, 0.3);
  add(676, 96, 640, 108, 0.3);

  // Inlane slopes feeding the flippers.
  add(100, 880, 200, 975, 0.25);
  add(580, 880, 480, 975, 0.25);
  // Outlane posts: the gap between wall and post is the outlane.
  add(100, 800, 100, 880, 0.4);
  add(580, 800, 580, 880, 0.4);

  // Slingshot faces — timber housings above the flippers.
  add(150, 830, 236, 862, 0.55);
  add(236, 862, 158, 924, 0.55);
  add(530, 830, 444, 862, 0.55);
  add(444, 862, 522, 924, 0.55);

  // M-I-N-E rack back board (left mid-table).
  add(58, 448, 58, 636, 0.3);
  return segs;
}

// Slingshot hit faces, kept apart from the walls so a hit can pay.
export const SLINGSHOTS = [
  { id: 'left', segs: [{ x1: 150, y1: 830, x2: 236, y2: 862 }, { x1: 236, y1: 862, x2: 158, y2: 924 }] },
  { id: 'right', segs: [{ x1: 530, y1: 830, x2: 444, y2: 862 }, { x1: 444, y1: 862, x2: 522, y2: 924 }] },
];

// Ramp gates: crossing the gate fast enough starts a scripted ramp ride.
export const RAMPS = {
  motherlode: {
    name: 'MOTHERLODE',
    gate: { x1: 552, y1: 236, x2: 616, y2: 196 },
    minSpeed: 320,
    // Hugs the dome arc: the rail coils along the vein, never sagging
    // across the banner or the rollovers.
    path: [[584, 216], [520, 140], [334, 104], [180, 140], [118, 250]],
    exitVel: [-260, 380],
  },
  haulage: {
    name: 'HAULAGE',
    gate: { x1: 62, y1: 262, x2: 128, y2: 222 },
    minSpeed: 300,
    path: [[96, 242], [220, 330], [360, 420], [500, 452], [576, 470]],
    exitVel: [320, 300],
  },
};

// Rollover lanes under the dome, spelling O-R-E.
export const ROLLOVERS = [
  { x: 180, y: 216, r: 15, letter: 'O' },
  { x: 334, y: 198, r: 15, letter: 'R' },
  { x: 490, y: 216, r: 15, letter: 'E' },
];

// The drain: centre gap below the flippers, plus both outlane channels.
export function isDrained(ball) {
  if (ball.y > 1052 && ball.x > 300 && ball.x < 380) return true;
  if (ball.y > 1000 && ball.x < 96) return true;
  if (ball.y > 1000 && ball.x > 584 && ball.x < 640) return true;
  return false;
}

// Last-resort guard: nothing may ever leave the table's silhouette.
export function clampToTable(ball) {
  const r = TABLE.ballRadius;
  if (ball.x < 24 + r) { ball.x = 24 + r; ball.vx = Math.abs(ball.vx) * 0.5; }
  if (ball.x > 706 - r) { ball.x = 706 - r; ball.vx = -Math.abs(ball.vx) * 0.5; }
  if (ball.y < 70 + r) { ball.y = 70 + r; ball.vy = Math.abs(ball.vy) * 0.5; }
  if (ball.y > 1072 - r) { ball.y = 1072 - r; ball.vy = -Math.abs(ball.vy) * 0.5; }
}
