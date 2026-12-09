// MOTHERLODE — the three BLASTING CAPS. A cap is a fat circle with a lit
// rim; a hit kicks the ball away hard, flashes, pops its points, and feeds
// the DEPTH meter, so bumper play pays into the aimed game instead of
// sitting beside it.
import { BUMPERS, SCORE } from './config.js';
import { collideCircleCircle } from './collide.js';

export class Bumpers {
  constructor() {
    this.caps = BUMPERS.map((b) => ({ ...b, flash: 0 }));
  }

  update(dt) {
    for (const c of this.caps) c.flash = Math.max(0, c.flash - dt * 3);
  }

  // Returns the cap hit, or null. The kick is stronger than a wall bounce.
  collide(ball) {
    for (const c of this.caps) {
      const hit = collideCircleCircle(ball, c, 0.9);
      if (hit) {
        const sp = Math.hypot(ball.vx, ball.vy);
        const minKick = 620;
        if (sp < minKick) {
          const nx = (ball.x - c.x) / (c.r + ball.r);
          const ny = (ball.y - c.y) / (c.r + ball.r);
          ball.vx = nx * minKick;
          ball.vy = ny * minKick;
        }
        c.flash = 1;
        return c;
      }
    }
    return null;
  }

  scoreFor() {
    return SCORE.bumper;
  }
}
