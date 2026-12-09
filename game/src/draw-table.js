// MOTHERLODE — the table's painted rock: background strata, the great
// MOTHERLODE vein across the dome, timber shoring, cart rails, hanging
// lamps and drifting lamp-light. The background sits clearly BEHIND the
// playfield; the timber edge and lamp spill sit in front of its lowest
// elements, so the table reads as depth in a still frame.
import { COLORS } from './config.js';
import { LIGHT, lampFill, lampGlow } from './palette.js';

export function drawBackground(ctx, state, t) {
  const W = 720; const H = 1080;
  // Deep rock gradient, hotter toward the MOTHERLODE dome.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2b1d0e');
  g.addColorStop(0.35, '#1d130a');
  g.addColorStop(1, '#120c06');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Distant shaft silhouettes behind the playfield.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#0e0803';
  for (const [x, y, w, h] of [[60, 120, 90, 180], [560, 100, 110, 200], [300, 90, 70, 130]]) {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Rock strata: soft horizontal bands across the dome.
  ctx.save();
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = i % 2 ? '#3a2c1a' : '#241a10';
    ctx.lineWidth = 10 + i * 3;
    ctx.beginPath();
    ctx.moveTo(40, 130 + i * 26);
    ctx.quadraticCurveTo(360, 105 + i * 26, 636, 130 + i * 26);
    ctx.stroke();
  }
  ctx.restore();

  drawMotherlodeVein(ctx, state, t);
  drawRails(ctx, t);
  drawTimber(ctx);
  drawMidLower(ctx, t);
  drawLamps(ctx, t);
}

function drawMotherlodeVein(ctx, state, t) {
  // The great glowing gold seam arcing across the dome.
  const pulse = 0.75 + 0.25 * Math.sin(t * 1.6);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.shadowColor = '#f5b942';
  ctx.shadowBlur = 22 * pulse;
  ctx.strokeStyle = '#f5b942';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(70, 330);
  ctx.quadraticCurveTo(200, 120, 334, 96);
  ctx.quadraticCurveTo(480, 120, 606, 330);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(70, 330);
  ctx.quadraticCurveTo(200, 120, 334, 96);
  ctx.quadraticCurveTo(480, 120, 606, 330);
  ctx.stroke();
  // Gold nugget clusters studding the vein.
  ctx.fillStyle = '#ffd97a';
  for (const [x, y, r] of [[180, 190, 7], [300, 118, 9], [420, 140, 7], [520, 210, 8], [250, 140, 6]]) {
    ctx.beginPath();
    ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // MOTHERLODE banner, clear of the M-I-N-E bank (left) and the ramp
  // mouth (right): centred, high in the dome.
  ctx.save();
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a';
  ctx.shadowColor = '#f5b942';
  ctx.shadowBlur = 14;
  ctx.fillText('— MOTHERLODE —', 334, 168);
  ctx.restore();
}

function drawRails(ctx, t) {
  // Cart rails: two iron lines diving across the mid-table, with
  // sleepers, so the HAULAGE ramp reads as a rail line, not a stripe.
  ctx.save();
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 3;
  for (const off of [-5, 5]) {
    ctx.beginPath();
    ctx.moveTo(96, 242 + off);
    ctx.quadraticCurveTo(300, 380 + off, 576, 470 + off);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5c4a26';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const x = (1 - u) * (1 - u) * 96 + 2 * (1 - u) * u * 300 + u * u * 576;
    const y = (1 - u) * (1 - u) * 242 + 2 * (1 - u) * u * 380 + u * u * 470;
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 8);
    ctx.lineTo(x + 4, y + 8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMidLower(ctx, t) {
  // The mid-lower field is a working mine floor, not bare rock: a rail
  // siding with a loaded ore cart, kegs, tools and lamp pools fill the
  // band between the lattice and the slingshots.
  ctx.save();
  // Rail siding across the band, with sleepers.
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 800);
  ctx.lineTo(620, 800);
  ctx.stroke();
  ctx.strokeStyle = '#5c4a26';
  ctx.lineWidth = 4;
  for (let x = 80; x <= 600; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 792);
    ctx.lineTo(x, 808);
    ctx.stroke();
  }
  // Loaded ore cart on the siding, left of centre.
  ctx.fillStyle = '#4a2d15';
  ctx.fillRect(252, 776, 76, 24);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(252, 776, 76, 7);
  ctx.fillStyle = '#f5b942';
  for (const [x, y, r] of [[268, 774, 7], [284, 770, 8], [302, 774, 7], [316, 772, 6]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2e1c0c';
  for (const x of [268, 312]) {
    ctx.beginPath();
    ctx.arc(x, 796, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Powder kegs stacked right of centre, clear of the slingshot.
  for (const [x, y] of [[392, 786], [420, 786], [406, 762]]) {
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5c30';
    ctx.fillRect(x - 13, y - 3, 26, 3);
  }
  // Pickaxe and lantern on the left edge, lamp pools under the band.
  ctx.strokeStyle = '#8a5c30';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(120, 816);
  ctx.lineTo(158, 782);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(158, 782);
  ctx.quadraticCurveTo(176, 776, 182, 792);
  ctx.stroke();
  for (const [x, y] of [[180, 830], [540, 830]]) {
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 60);
    glow.addColorStop(0, 'rgba(245, 185, 66, 0.22)');
    glow.addColorStop(1, 'rgba(245, 185, 66, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 60, y - 60, 120, 120);
  }
  // Scattered nuggets and rock chips along the band.
  ctx.fillStyle = '#8a6a2a';
  for (const [x, y, r] of [[90, 786, 4], [210, 812, 5], [480, 812, 4], [580, 784, 5], [560, 814, 4]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTimber(ctx) {
  // Timber shoring frames the playfield edges and the mid-lower field.
  ctx.save();
  ctx.fillStyle = '#4a2d15';
  ctx.fillRect(28, 76, 8, 990);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(30, 76, 4, 990);
  // Cross beams with bolt heads, low on the table.
  for (const y of [760, 920]) {
    ctx.fillStyle = '#4a2d15';
    ctx.fillRect(40, y, 596, 14);
    ctx.fillStyle = '#8a5c30';
    ctx.fillRect(40, y, 596, 3);
    ctx.fillStyle = '#2e1c0c';
    for (const x of [70, 200, 334, 470, 600]) {
      ctx.beginPath();
      ctx.arc(x, y + 7, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Pickaxe and powder kegs tucked into the lower corners.
  ctx.strokeStyle = '#8a5c30';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(52, 1000);
  ctx.lineTo(96, 962);
  ctx.stroke();
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.arc(596, 1000, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5c30';
  ctx.fillRect(580, 992, 32, 4);
  ctx.restore();
}

function drawLamps(ctx, t) {
  // Hanging lamps: warm pools of light, swaying almost imperceptibly.
  const lamps = [[120, 130], [560, 130], [334, 96]];
  for (const [x, y] of lamps) {
    const sway = Math.sin(t * 0.7 + x) * 3;
    ctx.save();
    const glow = ctx.createRadialGradient(x + sway, y + 26, 4, x + sway, y + 26, 90);
    glow.addColorStop(0, 'rgba(245, 185, 66, 0.30)');
    glow.addColorStop(1, 'rgba(245, 185, 66, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x + sway - 90, y - 60, 180, 180);
    ctx.strokeStyle = '#3a2c1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y - 40);
    ctx.lineTo(x + sway, y + 14);
    ctx.stroke();
    ctx.fillStyle = '#f5b942';
    ctx.shadowColor = '#ffd97a';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(x + sway, y + 22, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Foreground layer: timber edge and lamp spill in FRONT of the lowest
// playfield elements, so the layers separate in a still.
export function drawForeground(ctx, state) {
  // Foreground layer: a slim timber edge at the very bottom, in front
  // of the lowest playfield elements. It never covers the apron.
  ctx.save();
  ctx.fillStyle = '#4a2d15';
  ctx.fillRect(0, 1074, 720, 6);
  ctx.fillStyle = '#8a5c30';
  ctx.fillRect(0, 1074, 720, 2);
  ctx.restore();
}
