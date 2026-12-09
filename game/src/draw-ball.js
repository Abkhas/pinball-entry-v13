// MOTHERLODE — drawing the gold-nugget ball, the flippers and the
// feedback layer: trail, flash rings, score popups and banner messages.
// The ball is the brightest object on the table in every frame: a
// near-white-amber core with a warm halo that falls off smoothly.
import { COLORS } from './config.js';

export function drawBall(ctx, ball) {
  // Motion trail: faded gold ghosts along the path, gaps widening
  // with speed because the trail is sampled per frame.
  for (let i = ball.trail.length - 1; i >= 0; i--) {
    const t = ball.trail[i];
    const a = Math.max(0, t.life) * 0.55;
    if (a <= 0) continue;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(t.x, t.y, ball.r * (0.55 + 0.6 * t.life), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Soft shadow, displaced down-right, kept subtle.
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 3, ball.y + 4, ball.r * 0.9, ball.r * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Halo, then the nugget itself: bright core, warm rim, hot glint.
  ctx.save();
  const halo = ctx.createRadialGradient(ball.x, ball.y, 2, ball.x, ball.y, ball.r + 14);
  halo.addColorStop(0, 'rgba(255, 243, 196, 0.85)');
  halo.addColorStop(0.45, 'rgba(245, 185, 66, 0.45)');
  halo.addColorStop(1, 'rgba(245, 185, 66, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r + 14, 0, Math.PI * 2);
  ctx.fill();
  const core = ctx.createRadialGradient(ball.x - 3, ball.y - 4, 1, ball.x, ball.y, ball.r);
  core.addColorStop(0, '#fffbe8');
  core.addColorStop(0.55, '#ffd97a');
  core.addColorStop(1, '#d18f1f');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5c10';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Facet lines: it is a nugget, not a billiard ball.
  ctx.strokeStyle = 'rgba(138, 92, 16, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ball.x - 6, ball.y + 2);
  ctx.lineTo(ball.x + 1, ball.y - 5);
  ctx.lineTo(ball.x + 7, ball.y + 1);
  ctx.stroke();
  ctx.restore();
}

export function drawFlipper(ctx, flipper) {
  const tip = flipper.tip();
  ctx.save();
  // Shadow under the flipper, then the body with a lit top edge.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(flipper.pivot.x + 2, flipper.pivot.y + 4);
  ctx.lineTo(tip.x + 2, tip.y + 4);
  ctx.stroke();
  ctx.strokeStyle = '#f5b942';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(flipper.pivot.x, flipper.pivot.y);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(flipper.pivot.x, flipper.pivot.y - 4);
  ctx.lineTo(tip.x, tip.y - 4);
  ctx.stroke();
  ctx.fillStyle = '#8a5c30';
  ctx.beginPath();
  ctx.arc(flipper.pivot.x, flipper.pivot.y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFeedback(ctx, state) {
  for (const f of state.flashes) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.strokeStyle = f.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r * (1.6 - f.life * 0.6), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  for (const p of state.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = '#fff3c4';
    ctx.shadowColor = '#f5b942';
    ctx.shadowBlur = 8;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.restore();
  // Banner messages across the apron.
  ctx.save();
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  let y = 1010;
  for (const m of state.messages) {
    ctx.globalAlpha = Math.max(0, Math.min(1, m.life));
    ctx.fillStyle = '#ffd97a';
    ctx.shadowColor = '#f5b942';
    ctx.shadowBlur = 10;
    ctx.fillText(m.text, 360, y);
    y -= 26;
  }
  ctx.restore();
}
