// MOTHERLODE — the plunger and the skill shot.
// Holding the key charges the launch; three marked tiers pay 10k / 25k /
// 50k when the ball lands in the matching lane band, so the launch itself
// is a shot worth aiming instead of a formality.
import { SCORE } from './config.js';

export class Plunger {
  constructor() {
    this.power = 0; // 0..1
    this.charging = false;
    this.chargeDir = 1;
    this.launched = false;
  }

  startCharge() {
    if (this.launched) return;
    this.charging = true;
    this.power = 0;
    this.chargeDir = 1;
  }

  update(dt) {
    if (!this.charging) return;
    this.power += this.chargeDir * dt * 1.4;
    if (this.power >= 1) { this.power = 1; this.chargeDir = -1; }
    if (this.power <= 0) { this.power = 0; this.chargeDir = 1; }
  }

  // Release: the ball leaves the lane at a speed set by the charge.
  // Returns the launch speed, or 0 if nothing was charged.
  release(ball) {
    if (!this.charging) return 0;
    this.charging = false;
    this.launched = true;
    const speed = 620 + this.power * 780;
    ball.vx = 0;
    ball.vy = -speed;
    ball.x = 674;
    return speed;
  }

  reset() {
    this.power = 0;
    this.charging = false;
    this.launched = false;
  }

  // Which skill-shot tier the charge sits in right now.
  tier() {
    if (this.power >= 0.82) return 3;
    if (this.power >= 0.58) return 2;
    if (this.power >= 0.3) return 1;
    return 0;
  }

  tierValue() {
    return [0, SCORE.skillShotTier1, SCORE.skillShotTier2, SCORE.skillShotTier3][this.tier()];
  }
}
