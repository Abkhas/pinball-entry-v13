// MOTHERLODE — drawing the scored things: the ore-vein lattice, the
// blasting caps, the M-I-N-E rack, the dynamite spinner, both ramps,
// the O-R-E rollovers, the timber slingshots and the plunger lane.
// Every drawn target carries its label and its light level; nothing on
// the table is decoration without a payoff.
import { COLORS, BUMPERS } from './config.js';
import { ROLLOVERS } from './walls.js';
import { LIGHT, lampFill, lampGlow, lampRadius, lampText } from './palette.js';
import { MINE_TARGETS } from './drops.js';
import { SPINNER, spinnerSegment } from './spinner.js';
import { RAMPS } from './walls.js';
import { nodeRadius } from './nodes.js';

export function drawVeins(ctx, state) {
  // The vein branches themselves: glowing lines joining the nodes, so
  // the lattice reads as one connected ore body, not scattered dots.
  ctx.save();
  ctx.lineCap = 'round';
  const branches = {
    gold: [[292, 468], [348, 496], [404, 468], [458, 498]],
    ruby: [[246, 560], [296, 598], [350, 566]],
    emerald: [[420, 598], [472, 566], [522, 600]],
    sapphire: [[296, 682], [356, 706], [416, 682]],
    quartz: [[528, 470], [570, 512], [520, 530]],
  };
  for (const [branch, pts] of Object.entries(branches)) {
    const lit = state.nodes.filter((n) => n.ore === branch && n.lit).length;
    ctx.strokeStyle = lit > 0 ? '#8a6a2a' : '#3a2c1a';
    ctx.lineWidth = lit > 0 ? 7 : 5;
    ctx.shadowColor = lit > 0 ? '#f5b942' : 'transparent';
    ctx.shadowBlur = lit > 0 ? 10 : 0;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  ctx.restore();

  for (const n of state.nodes) {
    const level = n.lit ? LIGHT.LOCKED : LIGHT.OFF;
    const r = lampRadius(nodeRadius(), level) + (n.flash > 0 ? n.flash * 4 : 0);
    ctx.save();
    if (level !== LIGHT.OFF) {
      ctx.shadowColor = '#ffd97a';
      ctx.shadowBlur = lampGlow(level) + n.flash * 18;
    }
    ctx.fillStyle = lampFill(level, n.ore);
    ctx.beginPath();
    ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#1d1206';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = lampText(level);
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(n.label, n.x, n.y);
    ctx.restore();
  }
}

export function drawBumpers(ctx, bumpers) {
  for (const c of bumpers.caps) {
    ctx.save();
    const glow = c.flash > 0 ? 18 * c.flash : 6;
    ctx.shadowColor = '#ffd97a';
    ctx.shadowBlur = glow;
    ctx.fillStyle = c.flash > 0 ? '#fff3c4' : '#f5b942';
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#7a1f0e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r - 6, 0, Math.PI * 2);
    ctx.stroke();
    // Star burst on the cap face, drawn, not a glyph.
    ctx.fillStyle = '#7a1f0e';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rr = i % 2 === 0 ? 9 : 4;
      const px = c.x + Math.cos(a) * rr;
      const py = c.y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.font = 'bold 8px sans-serif';
    ctx.fillStyle = '#f7e8c8';
    ctx.fillText(c.label, c.x, c.y + c.r + 12);
    ctx.restore();
  }
}

export function drawMineBank(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#4a2d15';
  ctx.fillRect(52, 448, 52, 196);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(56, 452, 44, 188);
  ctx.fillStyle = '#f7e8c8';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MINE', 78, 442);
  for (let i = 0; i < 4; i++) {
    const t = MINE_TARGETS[i];
    const down = state.mineBank[i];
    const y = t.y + (down ? 14 : 0);
    ctx.fillStyle = down ? '#2e2820' : '#f5b942';
    if (!down) {
      ctx.shadowColor = '#ffd97a';
      ctx.shadowBlur = 10;
    }
    ctx.fillRect(t.x, y, t.w, t.h);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#1d1206';
    ctx.lineWidth = 2;
    ctx.strokeRect(t.x, y, t.w, t.h);
    ctx.fillStyle = down ? '#6d5f4a' : '#1d1206';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.letter, t.x + t.w / 2, y + t.h / 2 + 1);
  }
  ctx.restore();
}

export function drawSpinner(ctx, state) {
  const seg = spinnerSegment(state);
  ctx.save();
  // Timber base and grounding shadow first: the keg is bolted down.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(SPINNER.x, SPINNER.y + 30, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2d15';
  ctx.fillRect(SPINNER.x - 26, SPINNER.y + 18, 52, 10);
  // The keg: a red barrel with iron bands, spinning on its axle.
  ctx.translate(SPINNER.x, SPINNER.y);
  ctx.rotate(state.spinnerAngle);
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a1f0e';
  ctx.fillRect(-16, -8, 32, 4);
  ctx.fillRect(-16, 4, 32, 4);
  ctx.restore();
  // Fuse, drawn unrotated so it reads as a lit fuse line.
  ctx.save();
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(SPINNER.x, SPINNER.y - 30);
  ctx.quadraticCurveTo(SPINNER.x + 12, SPINNER.y - 44, SPINNER.x + 20, SPINNER.y - 38);
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(SPINNER.x + 20, SPINNER.y - 38, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7e8c8';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DYNAMITE', SPINNER.x, SPINNER.y + 48);
  ctx.restore();
}

export function drawRamps(ctx, state) {
  for (const key of ['motherlode', 'haulage']) {
    const ramp = RAMPS[key];
    const pts = ramp.path;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // The MOTHERLODE ramp glows once the first shaft is lit and blazes
    // at jackpot; the HAULAGE ramp lights from DEPTH x3 up.
    const lit = key === 'motherlode'
      ? state.jackpotLit || state.shafts.some((s) => s.lit)
      : state.depth >= 3;
    ctx.strokeStyle = lit ? '#ffd97a' : '#6b4423';
    ctx.shadowColor = lit ? '#ffd97a' : 'transparent';
    ctx.shadowBlur = lit ? 14 : 0;
    ctx.lineWidth = 12;
    // Smooth polyline through the rail's points.
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = lit ? '#fff3c4' : '#8a5c30';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    ctx.stroke();
    // Label pill at the ramp mouth, on a dark plate so it reads over
    // any line behind it.
    const label = key === 'motherlode' ? 'MOTHERLODE RAMP' : 'HAULAGE RAMP';
    const lp = key === 'motherlode' ? { x: 556, y: 196 } : { x: 100, y: 265 };
    ctx.font = 'bold 11px sans-serif';
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(12, 8, 3, 0.85)';
    ctx.beginPath();
    ctx.roundRect(lp.x - w / 2, lp.y - 10, w, 20, 10);
    ctx.fill();
    ctx.strokeStyle = lit ? '#ffd97a' : '#8a5c30';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = lit ? '#fff3c4' : '#f7e8c8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lp.x, lp.y + 1);
    ctx.restore();
  }
}

export function drawRollovers(ctx, lit) {
  ROLLOVERS.forEach((r, i) => {
    ctx.save();
    ctx.fillStyle = lit[i] ? '#ffd97a' : '#3a2c1a';
    if (lit[i]) {
      ctx.shadowColor = '#ffd97a';
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#8a5c30';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = lit[i] ? '#1d1206' : '#b9a684';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.letter, r.x, r.y + 1);
    ctx.restore();
  });
}

export function drawSlingshots(ctx, state) {
  // Timber housings with a curved kick face, a bolt and a lit edge:
  // physical objects with depth, not flat triangles.
  const faces = [
    { pts: [[150, 830], [236, 862], [158, 924]], label: 'TIMBER' },
    { pts: [[530, 830], [444, 862], [522, 924]], label: 'TIMBER' },
  ];
  for (const f of faces) {
    const [a, b, c] = f.pts;
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const cx = (a[0] + b[0] + c[0]) / 3;
    const cy = (a[1] + b[1] + c[1]) / 3;
    ctx.save();
    // Body: curved outer face bowing toward the playfield.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(mx + (b[0] - a[0]) * 0.12, my + 14, b[0], b[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a2d15';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Lit kick face along the curved edge.
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ffd97a';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(mx + (b[0] - a[0]) * 0.12, my + 14, b[0], b[1]);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Bolt head at the housing's centre.
    ctx.fillStyle = '#2e1c0c';
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.label, cx, cy + 16);
    ctx.restore();
  }
}

export function drawPlungerLane(ctx, plunger) {
  ctx.save();
  ctx.fillStyle = '#241a10';
  ctx.fillRect(648, 120, 52, 892);
  ctx.fillStyle = '#3a2c1a';
  ctx.fillRect(648, 120, 4, 892);
  // Skill-shot tier bands in the lane.
  const bands = [
    { y0: 180, y1: 260, color: '#ffd97a', label: 'SKILL 50K' },
    { y0: 260, y1: 340, color: '#f0a832', label: 'SKILL 25K' },
    { y0: 340, y1: 420, color: '#8a6a2a', label: 'SKILL 10K' },
  ];
  for (const b of bands) {
    ctx.fillStyle = b.color;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(650, b.y0, 48, b.y1 - b.y0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f7e8c8';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, 674, (b.y0 + b.y1) / 2);
  }
  // Plunger spring + power meter.
  const power = plunger ? plunger.power : 0;
  ctx.fillStyle = '#8d8578';
  ctx.fillRect(668, 960, 12, 52);
  ctx.fillStyle = power > 0.8 ? '#ffd97a' : '#f0a832';
  const mh = 52 * power;
  ctx.fillRect(652, 1012 - mh, 6, mh);
  ctx.fillStyle = '#f7e8c8';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PLUNGER', 674, 1040);
  ctx.restore();
}
