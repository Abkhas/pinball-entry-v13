// MOTHERLODE — the simulation: fixed-timestep, sub-stepped physics.
// The accumulator steps at 1/240 s so a fast ball can never tunnel
// through a wall or a flipper, and the same input always plays the same
// way. One step: gravity, flippers, walls, caps, nodes, drops, spinner,
// slingshots, rollovers, ramp gates, drain.
import { TABLE, SCORE } from './config.js';
import { buildWalls, ROLLOVERS, clampToTable } from './walls.js';
import { collideCircleSegment, collideCircleCircle } from './collide.js';
import { hitNodes, applyNodeHit } from './nodes.js';
import { targetSegments, applyDropHit } from './drops.js';
import { collideSpinner, updateSpinner, spinnerScore } from './spinner.js';
import { hitSlingshots, checkDrain, updateTilt, slingScore } from './drain.js';
import { tryRampEntry, updateRide } from './ramps.js';
import { makeAward, aimedHit, whiff, updatePopups } from './scoring.js';
import { collectJackpot } from './multiball.js';
import { pushTrail } from './ball.js';

export class Sim {
  constructor(state) {
    this.state = state;
    this.walls = buildWalls();
    this.balls = [];
    this.flippers = null; // set by the game
    this.plunger = null;
    this.bumpers = null;
    this.accumulator = 0;
    this.rolloversLit = [false, false, false];
    this.onBallLost = null;
    this.onBallSaved = null;
    this.onJackpot = null;
  }

  addBall(ball) {
    this.balls.push(ball);
  }

  step(dt) {
    const s = this.state;
    s.time += dt;
    this.accumulator += dt;
    const h = TABLE.fixedDt;
    let guard = 0;
    while (this.accumulator >= h && guard < 40) {
      this.substep(h);
      this.accumulator -= h;
      guard += 1;
    }
    if (guard >= 40) this.accumulator = 0;
    updatePopups(s, dt);
    updateSpinner(s, dt);
    updateTilt(s, dt);
    for (const b of this.balls) pushTrail(b, dt);
    for (const n of s.nodes) n.flash = Math.max(0, n.flash - dt * 2.5);
    if (this.bumpers) this.bumpers.update(dt);
  }

  substep(h) {
    const s = this.state;
    const award = makeAward(s);
    for (const b of this.balls) {
      if (b.riding) {
        if (updateRide(b.riding, h)) {
          const key = b.riding.key;
          b.riding = null;
          if (key === 'motherlode') {
            award(SCORE.rampMotherlode, 584, 200, `MOTHERLODE +${SCORE.rampMotherlode * s.depth}`);
            aimedHit(s);
            if (s.jackpotLit) collectJackpot(s, award);
          } else {
            award(SCORE.rampHaulage, 576, 470, `HAULAGE +${SCORE.rampHaulage * s.depth}`);
            aimedHit(s);
          }
        }
        continue;
      }
      b.vy += TABLE.gravity * h;
      b.x += b.vx * h;
      b.y += b.vy * h;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > TABLE.maxSpeed) {
        b.vx = (b.vx / sp) * TABLE.maxSpeed;
        b.vy = (b.vy / sp) * TABLE.maxSpeed;
      }
      // Lane-exit kick: a ball rising out of the plunger lane is sent
      // over the dome and into play instead of falling back down it.
      if (b.x > 648 && b.y < 150 && b.vy < 0) {
        b.vx = -460;
        b.vy = -80;
      }
      // A ball drifting into the lane top from play is guided back in.
      if (b.x > 640 && b.y < 300 && b.y > 150 && b.vy > 0) {
        b.vx = -380;
      }
      // Orbit return: a ball that slips into the plunger lane during
      // play is sent back over the dome instead of falling down the
      // lane and sitting there with no way to launch it.
      if (s.mode !== 'launch' && b.x > 644) {
        if (b.y < 380) {
          b.vx = -500;
          b.vy = Math.min(b.vy, 0);
        } else {
          b.x = 620; b.y = 340; b.vx = -420; b.vy = -60;
        }
      }
      for (const w of this.walls) collideCircleSegment(b, w, w.rest);
      if (this.flippers) {
        this.flippers.left.collide(b);
        this.flippers.right.collide(b);
      }
      if (this.bumpers) {
        const cap = this.bumpers.collide(b);
        if (cap) {
          s.flashes.push({ x: cap.x, y: cap.y, r: cap.r + 14, life: 1, color: '#ffd97a' });
          award(SCORE.bumper, cap.x, cap.y - 30, `+${SCORE.bumper * s.depth}`);
          aimedHit(s);
          b.touchedTarget = true;
        }
      }
      const node = hitNodes(s, b);
      if (node) {
        applyNodeHit(s, node, award);
        aimedHit(s);
        b.touchedTarget = true;
      }
      // Drop targets: front face only, standing plates.
      for (const seg of targetSegments(s)) {
        if (seg.down) continue;
        const before = { x: b.x, y: b.y };
        if (collideCircleSegment(b, { ...seg, r: 0 }, seg.rest)) {
          applyDropHit(s, seg.index, award);
          aimedHit(s);
          b.touchedTarget = true;
          s.flashes.push({ x: before.x, y: before.y, r: 18, life: 1, color: '#fff3c4' });
        }
      }
      if (collideSpinner(s, b)) {
        award(spinnerScore(), 196, 600, `+${spinnerScore() * s.depth}`);
        aimedHit(s);
        b.touchedTarget = true;
      }
      const sling = hitSlingshots(s, b);
      if (sling) {
        award(slingScore(), b.x, b.y - 20, `+${slingScore() * s.depth}`);
        b.touchedTarget = true;
      }
      for (let i = 0; i < ROLLOVERS.length; i++) {
        const r = ROLLOVERS[i];
        if (!this.rolloversLit[i] && collideCircleCircle(b, r, 0.2)) {
          this.rolloversLit[i] = true;
          award(SCORE.rollover, r.x, r.y - 20, `${r.letter} +${SCORE.rollover * s.depth}`);
          aimedHit(s);
          b.touchedTarget = true;
          if (this.rolloversLit.every(Boolean)) {
            award(5000, 334, 170, 'O-R-E +5000');
            s.depth = Math.min(5, s.depth + 1);
            this.rolloversLit = [false, false, false];
          }
        }
      }
      const ride = tryRampEntry(b);
      if (ride) {
        b.riding = ride;
        b.touchedTarget = true;
      }
      clampToTable(b);
      // Whiff: the ball falls through the flipper gap at speed without
      // touching any paying target since it was last up-table. A ball
      // cradled on a flipper is slow, so it never counts as a whiff.
      if (b.y > 960 && b.vy > 400 && !b.touchedTarget) {
        whiff(s);
        b.touchedTarget = true; // charge once per trip down
      }
      if (b.y < 700) b.touchedTarget = false;
    }
    // Drain, after all balls moved.
    for (const b of [...this.balls]) {
      const result = checkDrain(s, b);
      if (result === 'saved') {
        b.x = 340; b.y = 700; b.vx = 0; b.vy = 0;
        b.trail = [];
        s.messages.push({ text: 'LANTERN LIGHT — BALL SAVED', life: 1.8 });
        if (this.onBallSaved) this.onBallSaved();
      } else if (result === 'lost') {
        this.balls.splice(this.balls.indexOf(b), 1);
        if (this.onBallLost) this.onBallLost(b);
      }
    }
  }
}
