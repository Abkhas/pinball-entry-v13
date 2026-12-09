// MOTHERLODE — flippers. A flipper is a rotating capsule: the ball
// collides against the segment from pivot to tip, and a snap adds the
// tip's angular velocity at the contact point, so a struck ball leaves
// the tip instead of being teleported.
import { TABLE } from './config.js';
import { collideCircleSegment } from './collide.js';

export class Flipper {
  constructor(side) {
    this.side = side; // 'left' | 'right'
    this.pivot = side === 'left' ? { x: 225, y: 985 } : { x: 455, y: 985 };
    this.length = 100;
    this.angle = side === 'left' ? TABLE.flipperRest : -TABLE.flipperRest;
    this.target = this.angle;
    this.angularVel = 0;
    this.pressed = false;
  }

  restAngle() {
    return this.side === 'left' ? TABLE.flipperRest : -TABLE.flipperRest;
  }

  upAngle() {
    return this.side === 'left' ? TABLE.flipperUp : -TABLE.flipperUp;
  }

  tip() {
    return {
      x: this.pivot.x + Math.cos(this.angle) * this.length,
      y: this.pivot.y + Math.sin(this.angle) * this.length,
    };
  }

  setPressed(down) {
    this.pressed = down;
    this.target = down ? this.upAngle() : this.restAngle();
  }

  // A snap is fast on the way up and eases back down.
  update(dt) {
    const speed = this.pressed ? 1 / TABLE.flipperSnap : 1 / 0.16;
    const prev = this.angle;
    const diff = this.target - this.angle;
    const step = Math.max(-speed * dt, Math.min(speed * dt, diff));
    this.angle += step;
    this.angularVel = dt > 0 ? (this.angle - prev) / dt : 0;
  }

  collide(ball) {
    const tip = this.tip();
    const seg = { x1: this.pivot.x, y1: this.pivot.y, x2: tip.x, y2: tip.y, r: 9 };
    const hit = collideCircleSegment(ball, seg, 0.2);
    if (hit && Math.abs(this.angularVel) > 1) {
      // Push the ball along with the sweep: tip speed at the contact.
      const dir = this.side === 'left' ? 1 : -1;
      const push = this.angularVel * this.length * 0.55;
      ball.vx += dir * Math.abs(push) * 0.9;
      ball.vy -= Math.abs(push) * 0.75;
      const sp = Math.hypot(ball.vx, ball.vy);
      if (sp > TABLE.maxSpeed) {
        ball.vx = (ball.vx / sp) * TABLE.maxSpeed;
        ball.vy = (ball.vy / sp) * TABLE.maxSpeed;
      }
    }
    return hit;
  }
}
