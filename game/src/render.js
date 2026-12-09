// MOTHERLODE — the renderer: one draw call per frame, layers in order.
// Background rock and vein, then ramps and rails, then the scored
// targets, then the ball and flippers, then the HUD and the feedback
// layer, then the foreground timber edge in front of it all.
import { drawBackground, drawForeground } from './draw-table.js';
import { drawVeins, drawBumpers, drawMineBank, drawSpinner, drawRamps, drawRollovers, drawSlingshots, drawPlungerLane } from './draw-targets.js';
import { drawBall, drawFlipper, drawFeedback } from './draw-ball.js';
import { drawHUD, drawApron, drawJackpotBanner } from './draw-hud.js';
import { drawShotOverlay } from './shots.js';

export function render(ctx, game, t) {
  const state = game.state;
  ctx.clearRect(0, 0, 720, 1080);
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake * 6, (Math.random() - 0.5) * state.shake * 6);
  }
  drawBackground(ctx, state, t);
  drawRamps(ctx, state);
  drawVeins(ctx, state);
  drawBumpers(ctx, game.bumpers);
  drawMineBank(ctx, state);
  drawSpinner(ctx, state);
  drawRollovers(ctx, game.sim.rolloversLit);
  drawSlingshots(ctx, state);
  drawPlungerLane(ctx, game.plunger);
  for (const b of game.sim.balls) drawBall(ctx, b);
  drawFlipper(ctx, game.flippers.left);
  drawFlipper(ctx, game.flippers.right);
  drawHUD(ctx, state);
  drawApron(ctx, state);
  drawJackpotBanner(ctx, state);
  drawFeedback(ctx, state);
  drawForeground(ctx, state);
  drawShotOverlay(ctx, game);
  ctx.restore();
}
