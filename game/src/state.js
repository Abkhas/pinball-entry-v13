// MOTHERLODE — the whole run's state in one object.
// Every system reads and writes here, so a shot's outcome changes what
// the next shot is worth: nodes fill the cart, the cart feeds the smelter,
// ingots light fuses, fuses open the MOTHERLODE, jackpots re-feed DEPTH.
import { NODES, SHAFTS } from './config.js';

export function createState() {
  return {
    mode: 'attract', // attract | launch | play | multiball | gameover
    score: 0,
    ballNumber: 1,
    ballsLeft: 3,
    depth: 1, // DEPTH multiplier, 1..5
    depthStreak: 0, // consecutive aimed hits
    ore: 0, // ore in the cart, 0..100
    ingots: 0,
    fuses: 0, // 0..3, then MOTHERLODE multiball
    cartTrips: 0,
    shafts: SHAFTS.map((s) => ({ ...s, lit: false, progress: 0 })),
    nodes: NODES.map((n) => ({ ...n, lit: false, flash: 0 })),
    mineBank: [false, false, false, false], // M I N E drop targets
    spinnerAngle: 0,
    spinnerVel: 0,
    saveSeconds: 0, // LANTERN LIGHT ball save countdown
    tilt: 0, // CAVE-IN warnings, 0..3
    tiltLocked: false,
    tiltTimer: 0,
    jackpotLit: false,
    multiballBalls: 0,
    skillShotArmed: false,
    skillShotTier: 0,
    bonus: 0,
    popups: [], // {x, y, text, life}
    flashes: [], // {x, y, r, life, color}
    messages: [], // banner lines {text, life}
    shake: 0,
    time: 0,
  };
}

export function shaftByBranch(state, branch) {
  return state.shafts.find((s) => s.branch === branch);
}

export function branchLitCount(state, branch) {
  return state.nodes.filter((n) => n.ore === branch && n.lit).length;
}

export function branchTotal(branch) {
  return NODES.filter((n) => n.ore === branch).length;
}

export function allNodesLit(state) {
  return state.nodes.every((n) => n.lit);
}
