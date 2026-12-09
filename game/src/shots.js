// MOTHERLODE — the four staged shots, one run, one save state.
// Every shot is the same table at a later moment of the same run: the
// score climbs, the M-I-N-E bank knocks down, the shafts light one by
// one, the ball count advances 1 → 2 → 2 → 3. Nothing here invents a
// number the ledger cannot produce; the proof screen adds up exactly.
import { PROOF, SCORE } from './config.js';
import { makeBall } from './ball.js';
import { fmt } from './draw-hud.js';

const SHOT_NAMES = ['start', 'play', 'proof', 'multi'];

export function shotFromQuery() {
  const q = new URLSearchParams(window.location.search).get('shot');
  return SHOT_NAMES.includes(q) ? q : null;
}

function lightBranch(state, branch, count) {
  let n = 0;
  for (const node of state.nodes) {
    if (node.ore === branch && n < count) {
      node.lit = true;
      n += 1;
    }
  }
  const shaft = state.shafts.find((s) => s.branch === branch);
  if (shaft) {
    shaft.progress = n;
    shaft.lit = n >= state.nodes.filter((x) => x.ore === branch).length;
  }
}

export function applyShot(game, name) {
  const idx = SHOT_NAMES.indexOf(name);
  if (idx < 0) return;
  const s = game.state;
  const spec = PROOF.shots[idx];
  s.score = spec.score;
  s.ballNumber = spec.ball;
  s.ballsLeft = 4 - spec.ball;
  s.depth = spec.depth;
  s.fuses = spec.fuses;
  s.ore = [48, 76, 92, 35][idx];
  s.ingots = [0, 1, 1, 2][idx];
  s.jackpotLit = idx === 3;
  s.mode = idx === 3 ? 'multiball' : 'play';
  s.saveSeconds = idx === 1 ? 7 : 0;

  // Shafts light one per shot; the current branch is part-lit.
  const branches = ['gold', 'ruby', 'emerald', 'sapphire', 'quartz'];
  for (let i = 0; i < spec.shafts; i++) {
    lightBranch(s, branches[i], 99);
  }
  if (spec.shafts < 5) {
    lightBranch(s, branches[spec.shafts], idx === 0 ? 2 : 1);
  }
  // The M-I-N-E bank knocks down across the run.
  s.mineBank = [true, true, true, true].map((_, i) => i < spec.mine);

  game.sim.rolloversLit = [idx >= 1, idx >= 2, false];

  game.sim.balls = [];
  if (name === 'start') {
    const b = makeBall(306, 928);
    b.vx = 320; b.vy = -520;
    b.trail = [
      { x: 262, y: 1006, life: 0.5 },
      { x: 276, y: 986, life: 0.65 },
      { x: 290, y: 960, life: 0.8 },
      { x: 300, y: 942, life: 0.95 },
    ];
    game.sim.balls.push(b);
    game.flippers.left.setPressed(true);
    game.flippers.left.angle = game.flippers.left.upAngle() + 0.1;
    game.bumpers.caps[0].flash = 1;
    s.flashes.push({ x: 268, y: 300, r: 42, life: 1, color: '#ffd97a' });
    s.popups.push({ x: 268, y: 252, text: `+${SCORE.bumper * spec.depth}`, life: 1.1 });
  } else if (name === 'play') {
    // Ball cradled on the right flipper, resting on its top face.
    const b = makeBall(405, 998);
    b.vx = 0; b.vy = 0;
    game.sim.balls.push(b);
    game.plunger.power = 0.68;
    game.plunger.charging = true;
    s.popups.push({ x: 480, y: 520, text: `+${SCORE.node * spec.depth}`, life: 1.1 });
  } else if (name === 'proof') {
    const b = makeBall(277, 997);
    game.sim.balls.push(b);
    s.popups.push({ x: 96, y: 800, text: `M-I-N-E +${SCORE.mineBankBonus}`, life: 1.1 });
  } else if (name === 'multi') {
    const b1 = makeBall(340, 392);
    b1.vx = 420; b1.vy = -260;
    b1.trail = [
      { x: 220, y: 560, life: 0.4 },
      { x: 260, y: 500, life: 0.6 },
      { x: 300, y: 440, life: 0.8 },
      { x: 322, y: 412, life: 0.95 },
    ];
    const b2 = makeBall(277, 997);
    const b3 = makeBall(428, 330);
    b3.vx = -180; b3.vy = 240;
    b3.trail = [
      { x: 470, y: 250, life: 0.6 },
      { x: 448, y: 292, life: 0.85 },
    ];
    game.sim.balls.push(b1, b2, b3);
    game.flippers.left.setPressed(true);
    game.flippers.left.angle = game.flippers.left.upAngle() + 0.12;
    game.bumpers.caps[1].flash = 1;
    s.flashes.push({ x: 412, y: 288, r: 42, life: 1, color: '#ffd97a' });
    s.popups.push({ x: 520, y: 340, text: `JACKPOT +${SCORE.jackpotBase * spec.depth}`, life: 1.1 });
  }
  game.stagedShot = name;
}

// Shot-specific overlays drawn on top of the table.
export function drawShotOverlay(ctx, game) {
  const name = game.stagedShot;
  if (!name) return;
  if (name === 'play') {
    // Faint aim guide from the cradled ball's flipper tip to the lit
    // GOLD node: the shot the player is about to take.
    const tip = game.flippers.right.tip();
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 217, 122, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(430, 700, 404, 468);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  } else if (name === 'proof') {
    drawProofScreen(ctx, game);
  } else if (name === 'multi') {
    // Rank line in the clear gap between the lattice and the timber
    // beam, clear of every target and banner.
    ctx.save();
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3c4';
    ctx.shadowColor = '#ffd97a';
    ctx.shadowBlur = 12;
    ctx.fillText('RANK 3  ·  CHASING PROSPECT 1,050,000', 360, 742);
    ctx.restore();
  }
}

function drawProofScreen(ctx, game) {
  const s = game.state;
  ctx.save();
  // Proof panel: a dark slate over the mid-table, brass frame.
  // The panel is tall enough to hold the ledger and all five
  // high-score rows inside its frame — nothing spills past it.
  ctx.fillStyle = 'rgba(12, 8, 3, 0.92)';
  ctx.fillRect(110, 280, 500, 500);
  ctx.strokeStyle = '#8a5c30';
  ctx.lineWidth = 3;
  ctx.strokeRect(110, 280, 500, 500);
  ctx.strokeStyle = '#f5b942';
  ctx.lineWidth = 1;
  ctx.strokeRect(118, 288, 484, 484);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('MOTHERLODE — RUN PROOF', 360, 326);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(fmt(s.score), 360, 380);
  ctx.fillStyle = '#b9a684';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`BALL ${s.ballNumber}  ·  DEPTH x${s.depth}  ·  FUSES ${s.fuses}/3  ·  SHAFTS 3/5`, 360, 406);

  // Ledger: every line adds up to the score above it.
  let y = 440;
  ctx.font = 'bold 15px Georgia, serif';
  for (const [label, value] of PROOF.ledger) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f7e8c8';
    ctx.fillText(label, 140, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff3c4';
    ctx.fillText(fmt(value), 580, y);
    y += 24;
  }
  ctx.strokeStyle = '#8a5c30';
  ctx.beginPath();
  ctx.moveTo(140, y - 8);
  ctx.lineTo(580, y - 8);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd97a';
  ctx.fillText('TOTAL', 140, y + 16);
  ctx.textAlign = 'right';
  ctx.fillText(fmt(PROOF.ledger.reduce((a, [, v]) => a + v, 0)), 580, y + 16);

  // High-score table: exactly five rows, the run sitting 5th.
  y += 52;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('HIGH SCORES', 360, y);
  y += 22;
  ctx.font = 'bold 14px Georgia, serif';
  PROOF.highScores.forEach((row, i) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = row.name === 'YOU' ? '#ffd97a' : '#f7e8c8';
    ctx.fillText(`${i + 1}. ${row.name}`, 200, y);
    ctx.textAlign = 'right';
    ctx.fillText(fmt(row.score), 520, y);
    y += 22;
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b9a684';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('YOU — 5TH, CHASING LANTERN 640,000', 360, y + 8);
  ctx.restore();
}
