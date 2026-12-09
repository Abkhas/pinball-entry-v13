// MOTHERLODE — input: keyboard and mouse, nothing else.
// Left flipper: Z or Left Shift or ArrowLeft. Right flipper: / or
// Right Shift or ArrowRight. Plunger: hold Space or ArrowDown, release
// to launch. Nudge: A/D or arrow keys with a tap — the CAVE-IN meter
// charges per tap. N starts a new game from attract or game over.
export function bindInput(game) {
  const keys = new Set();
  const down = (e) => {
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'KeyZ' || e.code === 'ShiftLeft' || e.code === 'ArrowLeft') {
      game.setFlipper('left', true);
    }
    if (e.code === 'Slash' || e.code === 'ShiftRight' || e.code === 'ArrowRight') {
      game.setFlipper('right', true);
    }
    if (e.code === 'Space' || e.code === 'ArrowDown') {
      e.preventDefault();
      game.startPlunger();
    }
    if (e.code === 'KeyA') game.nudge(-1, 0);
    if (e.code === 'KeyD') game.nudge(1, 0);
    if (e.code === 'KeyW') game.nudge(0, -1);
    if (e.code === 'KeyN' || e.code === 'Enter') game.startGame();
  };
  const up = (e) => {
    keys.delete(e.code);
    if (e.code === 'KeyZ' || e.code === 'ShiftLeft' || e.code === 'ArrowLeft') {
      game.setFlipper('left', false);
    }
    if (e.code === 'Slash' || e.code === 'ShiftRight' || e.code === 'ArrowRight') {
      game.setFlipper('right', false);
    }
    if (e.code === 'Space' || e.code === 'ArrowDown') {
      game.releasePlunger();
    }
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}

// Mouse: click the left or right half of the lower table to flip;
// hold the plunger lane to charge, release to launch.
export function bindMouse(game, canvas) {
  const pos = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 720,
      y: ((e.clientY - rect.top) / rect.height) * 1080,
    };
  };
  canvas.addEventListener('pointerdown', (e) => {
    const p = pos(e);
    if (p.x > 648 && p.y > 900) { game.startPlunger(); return; }
    if (p.y > 800) game.setFlipper(p.x < 360 ? 'left' : 'right', true);
  });
  canvas.addEventListener('pointerup', (e) => {
    const p = pos(e);
    if (p.x > 648 && p.y > 900) { game.releasePlunger(); return; }
    game.setFlipper('left', false);
    game.setFlipper('right', false);
  });
}
