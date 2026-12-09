// MOTHERLODE — the game itself: boot, the fixed-step loop, and the
// wiring between input, simulation and renderer. The loop runs at the
// display's pace; the simulation underneath always steps at 1/240 s.
import { createState } from './state.js';
import { Sim } from './physics.js';
import { Flipper } from './flipper.js';
import { Plunger } from './plunger.js';
import { Bumpers } from './bumper.js';
import { spawnBallAtPlunger, spawnBallAtTop } from './ball.js';
import { render } from './render.js';
import { bindInput, bindMouse } from './input.js';
import { startBallSave, nudge } from './drain.js';
import { canOpenMotherlode, openMotherlode, endMultiballIfDrained } from './multiball.js';
import { applyShot, shotFromQuery } from './shots.js';
import { recordScore, loadHighScores } from './save.js';
import { TABLE } from './config.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = createState();
    this.sim = new Sim(this.state);
    this.flippers = { left: new Flipper('left'), right: new Flipper('right') };
    this.plunger = new Plunger();
    this.bumpers = new Bumpers();
    this.sim.flippers = this.flippers;
    this.sim.plunger = this.plunger;
    this.sim.bumpers = this.bumpers;
    this.stagedShot = null;
    this.frozen = false;
    this.lastTime = 0;
    this.highScores = loadHighScores();
    this.sim.onBallLost = (ball) => this.onBallLost(ball);
    this.sim.onBallSaved = () => { this.state.shake = 0.4; };
    bindInput(this);
    bindMouse(this, canvas);
    this.resetToAttract();
    const shot = shotFromQuery();
    if (shot) {
      applyShot(this, shot);
      this.frozen = true;
    }
  }

  resetToAttract() {
    this.state = createState();
    this.sim = new Sim(this.state);
    this.sim.flippers = this.flippers;
    this.sim.plunger = this.plunger;
    this.sim.bumpers = this.bumpers;
    this.sim.onBallLost = (ball) => this.onBallLost(ball);
    this.sim.onBallSaved = () => { this.state.shake = 0.4; };
    this.flippers.left = new Flipper('left');
    this.flippers.right = new Flipper('right');
    this.sim.flippers = this.flippers;
    const demo = spawnBallAtTop();
    demo.vx = 120;
    this.sim.addBall(demo);
  }

  startGame() {
    if (this.state.mode === 'play' || this.state.mode === 'multiball') return;
    if (this.state.mode === 'gameover') {
      this.resetToAttract();
    }
    this.state.mode = 'launch';
    this.state.score = 0;
    this.state.ballNumber = 1;
    this.state.ballsLeft = 3;
    this.sim.balls = [spawnBallAtPlunger()];
    this.plunger.reset();
    this.state.messages.push({ text: 'BALL 1 — LAUNCH!', life: 1.6 });
  }

  setFlipper(side, down) {
    if (this.state.tiltLocked) return;
    this.flippers[side].setPressed(down);
  }

  startPlunger() {
    if (this.state.mode !== 'launch') return;
    this.plunger.startCharge();
  }

  releasePlunger() {
    if (this.state.mode !== 'launch') return;
    const ball = this.sim.balls[0];
    if (!ball) return;
    const speed = this.plunger.release(ball);
    if (speed > 0) {
      this.state.mode = 'play';
      this.state.skillShotArmed = true;
      this.state.skillShotTier = this.plunger.tier();
      startBallSave(this.state, 12);
      if (this.state.skillShotTier > 0) {
        const value = this.plunger.tierValue() * this.state.depth;
        this.state.score += value;
        this.state.popups.push({ x: 560, y: 200, text: `SKILL SHOT +${value}`, life: 1.4 });
      }
    }
  }

  nudge(dx, dy) {
    if (this.state.mode !== 'play' && this.state.mode !== 'multiball') return;
    const result = nudge(this.state, dx, dy, this.sim.balls);
    if (result === 'tilt') {
      this.state.messages.push({ text: 'CAVE-IN! FLIPPERS LOCKED', life: 2 });
      this.flippers.left.setPressed(false);
      this.flippers.right.setPressed(false);
    }
  }

  onBallLost() {
    const s = this.state;
    endMultiballIfDrained(s, this.sim.balls.length);
    if (s.mode === 'multiball' && this.sim.balls.length > 0) return;
    if (canOpenMotherlode(s)) {
      openMotherlode(s, () => this.sim.addBall(spawnBallAtTop()));
      return;
    }
    if (s.ballsLeft > 1) {
      s.ballsLeft -= 1;
      s.ballNumber += 1;
      s.mode = 'launch';
      s.depth = Math.max(1, s.depth - 1);
      s.tilt = 0;
      s.tiltLocked = false;
      this.sim.balls = [spawnBallAtPlunger()];
      this.plunger.reset();
      s.messages.push({ text: `BALL ${s.ballNumber} — LAUNCH!`, life: 1.6 });
      return;
    }
    s.mode = 'gameover';
    const result = recordScore(s.score);
    this.highScores = result.rows;
    s.messages.push({ text: `GAME OVER — RANK ${result.rank}`, life: 3 });
  }

  update(dt) {
    const s = this.state;
    this.flippers.left.update(dt);
    this.flippers.right.update(dt);
    if (this.frozen) return;
    if (s.mode === 'attract') {
      // Demo ball orbits the table until someone starts a game.
      if (this.sim.balls.length === 0) this.sim.addBall(spawnBallAtTop());
    }
    this.plunger.update(dt);
    this.sim.step(dt);
    if (s.mode === 'gameover') {
      // Let the last ball settle, then hold the table still.
    }
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000 || 0.016);
    this.lastTime = now;
    this.update(dt);
    render(this.ctx, this, now / 1000);
    requestAnimationFrame((t) => this.frame(t));
  }

  run() {
    requestAnimationFrame((t) => this.frame(t));
  }
}
