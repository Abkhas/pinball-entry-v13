// MOTHERLODE — the HUD: score worth chasing, ball count, DEPTH,
// the ore cart, the fuses, the shaft tour and the save/tilt meters.
// Every number on the HUD is state, never a staged string, so the
// proof screen and the table can never disagree.
import { COLORS, PROOF } from './config.js';
import { LIGHT, lampFill, lampGlow } from './palette.js';
import { tourProgress } from './shafts.js';

export function fmt(n) {
  return n.toLocaleString('en-US');
}

export function drawHUD(ctx, state) {
  ctx.save();
  // HUD strip: dark timber bar with a brass rule beneath it.
  ctx.fillStyle = '#1d130a';
  ctx.fillRect(0, 0, 720, 64);
  ctx.fillStyle = '#8a5c30';
  ctx.fillRect(0, 62, 720, 3);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#b9a684';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 16, 18);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(fmt(state.score), 16, 50);

  ctx.fillStyle = '#b9a684';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DEPTH', 300, 18);
  ctx.fillStyle = state.depth >= 4 ? '#ffd97a' : '#f5b942';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`x${state.depth}`, 300, 48);

  ctx.fillStyle = '#b9a684';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('BALL', 420, 18);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`${state.ballNumber} / 3`, 420, 48);

  // Ore cart meter.
  ctx.fillStyle = '#b9a684';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ORE CART', 500, 18);
  ctx.fillStyle = '#2e2820';
  ctx.fillRect(500, 26, 110, 12);
  ctx.fillStyle = '#f5b942';
  ctx.fillRect(500, 26, 110 * (state.ore / 100), 12);
  ctx.strokeStyle = '#8a5c30';
  ctx.lineWidth = 1;
  ctx.strokeRect(500, 26, 110, 12);
  ctx.fillStyle = '#f7e8c8';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText(`${state.ore}%  INGOTS ${state.ingots}`, 500, 52);

  // Fuses.
  ctx.fillStyle = '#b9a684';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`FUSES ${state.fuses}/3`, 628, 18);
  for (let i = 0; i < 3; i++) {
    const lit = i < state.fuses;
    ctx.fillStyle = lit ? '#ffd97a' : '#2e2820';
    if (lit) {
      ctx.shadowColor = '#ffd97a';
      ctx.shadowBlur = 8;
    }
    ctx.beginPath();
    ctx.arc(636 + i * 24, 36, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

// The apron strip: shaft tour inserts, ball save and CAVE-IN meter.
export function drawApron(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#1d130a';
  ctx.fillRect(28, 1030, 612, 42);
  const tour = tourProgress(state);
  ctx.fillStyle = '#b9a684';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SHAFT TOUR ${tour.lit}/${tour.total}`, 40, 1046);
  state.shafts.forEach((s, i) => {
    const x = 150 + i * 30;
    const level = s.lit ? LIGHT.LOCKED : s.progress > 0 ? LIGHT.ARMED : LIGHT.OFF;
    ctx.fillStyle = lampFill(level, s.branch);
    if (level !== LIGHT.OFF) {
      ctx.shadowColor = '#ffd97a';
      ctx.shadowBlur = lampGlow(level);
    }
    ctx.beginPath();
    ctx.arc(x, 1050, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });
  // Shaft names under the lamps, small but legible.
  ctx.fillStyle = '#b9a684';
  ctx.font = '8px sans-serif';
  ctx.textAlign = 'center';
  state.shafts.forEach((s, i) => {
    ctx.fillText(s.name.split(' ')[0], 150 + i * 30, 1068);
  });

  // LANTERN LIGHT countdown and CAVE-IN meter, right of the tour.
  if (state.saveSeconds > 0) {
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`LANTERN LIGHT ${Math.ceil(state.saveSeconds)}s`, 620, 1048);
  } else {
    ctx.fillStyle = '#6d5f4a';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('LANTERN LIGHT', 620, 1048);
  }
  ctx.fillStyle = state.tiltLocked ? '#ff5a3c' : '#b9a684';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText(state.tiltLocked ? 'CAVE-IN! TILT' : `CAVE-IN ${'●'.repeat(state.tilt)}${'○'.repeat(3 - state.tilt)}`, 620, 1066);
  ctx.restore();
}

// Jackpot banner across the dome when the MOTHERLODE is lit.
export function drawJackpotBanner(ctx, state) {
  if (!state.jackpotLit && state.mode !== 'multiball') return;
  ctx.save();
  ctx.font = 'bold 22px Georgia, serif';
  const text = 'JACKPOT LIT — MOTHERLODE RAMP';
  const w = ctx.measureText(text).width + 24;
  // Dark plate behind the banner so the rail lines never strike
  // through the words.
  ctx.fillStyle = 'rgba(12, 8, 3, 0.85)';
  ctx.beginPath();
  ctx.roundRect(334 - w / 2, 220, w, 32, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff3c4';
  ctx.shadowColor = '#ffd97a';
  ctx.shadowBlur = 14;
  ctx.fillText(text, 334, 237);
  ctx.restore();
}
