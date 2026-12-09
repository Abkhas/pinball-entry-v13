// MOTHERLODE — the ore-vein lattice. Every vein node is a real target:
// a labelled circle on a glowing vein branch. Hitting one lights it and
// banks its ore; lighting a whole branch pays a branch bonus and advances
// that branch's shaft, so the lattice is the ore ladder's first rung.
import { SCORE } from './config.js';
import { collideCircleCircle } from './collide.js';
import { branchLitCount, branchTotal, shaftByBranch } from './state.js';

export function nodeRadius() {
  return 17;
}

// Returns the node hit, or null. A lit node still pays a small tick.
export function hitNodes(state, ball) {
  for (const n of state.nodes) {
    const c = { x: n.x, y: n.y, r: nodeRadius() };
    if (collideCircleCircle(ball, c, 0.55)) {
      n.flash = 1;
      return n;
    }
  }
  return null;
}

export function applyNodeHit(state, node, award) {
  const branch = shaftByBranch(state, node.ore);
  if (!node.lit) {
    node.lit = true;
    state.ore = Math.min(100, state.ore + 12);
    award(SCORE.node, node.x, node.y, `${node.label} +${SCORE.node}`);
    if (branch) {
      branch.progress += 1;
      if (branchLitCount(state, node.ore) >= branchTotal(node.ore)) {
        branch.lit = true;
        award(SCORE.shaftComplete, node.x, node.y - 24, `${branch.name} LIT`);
        state.jackpotLit = state.shafts.filter((s) => s.lit).length >= 3;
      }
    }
    if (state.ore >= 100) {
      state.ore = 0;
      state.cartTrips += 1;
      state.ingots += 1;
      award(SCORE.cartFullBonus, 340, 760, `CART HAULED +${SCORE.cartFullBonus}`);
      if (state.ingots >= 2) {
        state.ingots = 0;
        if (state.fuses < 3) {
          state.fuses += 1;
          award(SCORE.fuseLit, 340, 720, `FUSE ${state.fuses}/3 LIT`);
        }
      }
    }
  } else {
    award(100, node.x, node.y, '+100');
  }
}
