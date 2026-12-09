// MOTHERLODE — headless playtest driver. Drives the live game in Chrome
// over CDP and asserts the loop: serve, launch, flip, bumpers, ramp ride,
// drain, ball save, next ball, multiball, game over. No game code is
// changed by it.
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME_PATH = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const PORT = 9225;

const server = spawn('node', ['serve.ts', '--port', '8080'], {
  cwd: '/home/hatch/workspace/pinball-entry-v13', stdio: 'ignore',
});
await sleep(1500);

const chrome = spawn(CHROME_PATH, [
  '--headless=new', '--disable-gpu', '--no-sandbox',
  `--remote-debugging-port=${PORT}`, '--window-size=760,1140',
  'http://localhost:8080/',
], { stdio: 'ignore' });

let id = 0;
const pending = new Map();
let ws;
async function connect() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://localhost:${PORT}/json`)).json();
      const page = list.find((t) => t.type === 'page');
      ws = new WebSocket(page.webSocketDebuggerUrl);
      await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.id && pending.has(msg.id)) {
          pending.get(msg.id)(msg);
          pending.delete(msg.id);
        }
        if (msg.method === 'Runtime.exceptionThrown') {
          errors.push(JSON.stringify(msg.params.exceptionDetails).slice(0, 300));
        }
      };
      return;
    } catch { await sleep(300); }
  }
  throw new Error('no CDP target');
}
function send(method, params = {}) {
  return new Promise((res) => {
    const mid = ++id;
    pending.set(mid, res);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
}
async function evalJs(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 500));
  return r.result?.result?.value;
}

const results = [];
const errors = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

try {
  await connect();
  await send('Runtime.enable');
  await sleep(1200);

  // 1. Boot: attract mode, demo ball on the table.
  let st = await evalJs(`(() => { const g = window.__motherlode; return g ? { mode: g.state.mode, balls: g.sim.balls.length } : null; })()`);
  check('boot attract mode', st && st.mode === 'attract' && st.balls >= 1, JSON.stringify(st));

  // 2. Start a game and launch.
  await evalJs(`window.__motherlode.startGame()`);
  st = await evalJs(`window.__motherlode.state.mode`);
  check('start game -> launch', st === 'launch', st);
  await evalJs(`window.__motherlode.startPlunger()`);
  await sleep(900);
  await evalJs(`window.__motherlode.releasePlunger()`);
  await sleep(500);
  st = await evalJs(`(() => { const g = window.__motherlode; return { mode: g.state.mode, ball: g.sim.balls[0] ? { x: Math.round(g.sim.balls[0].x), y: Math.round(g.sim.balls[0].y), vy: Math.round(g.sim.balls[0].vy) } : null, save: g.state.saveSeconds }; })()`);
  check('plunger launch -> play, ball save armed', st.mode === 'play' && st.ball && st.ball.vy < 0 && st.save > 0, JSON.stringify(st));

  // 3. Free play for 25s with flips: the ball must stay in play and
  // score must move (bumpers, nodes, slingshots all pay).
  await evalJs(`(async () => {
    const g = window.__motherlode;
    const t0 = Date.now();
    while (Date.now() - t0 < 25000) {
      g.setFlipper('left', true); g.setFlipper('right', false);
      await new Promise(r => setTimeout(r, 120));
      g.setFlipper('left', false); g.setFlipper('right', true);
      await new Promise(r => setTimeout(r, 120));
      g.setFlipper('right', false);
      await new Promise(r => setTimeout(r, 200));
    }
    return true;
  })()`);
  st = await evalJs(`(() => { const g = window.__motherlode; return { mode: g.state.mode, score: g.state.score, balls: g.sim.balls.length, ball: g.sim.balls[0] ? { x: Math.round(g.sim.balls[0].x), y: Math.round(g.sim.balls[0].y) } : null }; })()`);
  check('25s free play scores and ball alive', st.score > 0 && st.balls >= 1, JSON.stringify(st));

  // 4. Ramp ride: place the ball at the MOTHERLODE gate with pace.
  const before = await evalJs(`window.__motherlode.state.score`);
  await evalJs(`(() => { const g = window.__motherlode; const b = g.sim.balls[0]; b.x = 584; b.y = 216; b.vx = 400; b.vy = -200; b.riding = null; return true; })()`);
  await sleep(1500);
  const after = await evalJs(`window.__motherlode.state.score`);
  check('MOTHERLODE ramp ride pays', after > before, `${before} -> ${after}`);

  // 5. Ball save: drain while the save is armed, ball must re-serve.
  await evalJs(`(() => { const g = window.__motherlode; g.state.saveSeconds = 10; const b = g.sim.balls[0]; b.x = 340; b.y = 1040; b.vx = 0; b.vy = 300; return true; })()`);
  await sleep(600);
  st = await evalJs(`(() => { const g = window.__motherlode; return { mode: g.state.mode, balls: g.sim.balls.length, ball: g.sim.balls[0] ? Math.round(g.sim.balls[0].y) : null }; })()`);
  check('LANTERN LIGHT re-serves a drained ball', st.balls >= 1 && st.mode === 'play', JSON.stringify(st));

  // 6. Drain without a save: next ball launches.
  const ballNo = await evalJs(`window.__motherlode.state.ballNumber`);
  await evalJs(`(() => { const g = window.__motherlode; g.state.saveSeconds = 0; const b = g.sim.balls[0]; b.x = 340; b.y = 1040; b.vx = 0; b.vy = 300; return true; })()`);
  await sleep(600);
  st = await evalJs(`(() => { const g = window.__motherlode; return { mode: g.state.mode, ball: g.state.ballNumber, balls: g.sim.balls.length }; })()`);
  check('drain advances to next ball', st.mode === 'launch' && st.ball === ballNo + 1, JSON.stringify(st));

  // 7. Multiball: three fuses lit, then drain -> MOTHERLODE opens.
  // Re-seed a ball via the launch path, then drain it with fuses lit.
  await evalJs(`(() => { const g = window.__motherlode; g.state.mode = 'launch'; g.state.ballsLeft = 3; g.sim.balls = [{ x: 674, y: 980, vx: 0, vy: 0, r: 13, trail: [], riding: null, touchedTarget: false }]; g.state.fuses = 3; return true; })()`);
  await evalJs(`(() => { const g = window.__motherlode; g.state.mode = 'play'; const b = g.sim.balls[0]; b.x = 340; b.y = 1040; b.vx = 0; b.vy = 300; g.state.saveSeconds = 0; return true; })()`);
  await sleep(800);
  st = await evalJs(`(() => { const g = window.__motherlode; return { mode: g.state.mode, balls: g.sim.balls.length, jackpot: g.state.jackpotLit }; })()`);
  check('3 fuses + drain opens MOTHERLODE multiball', st.mode === 'multiball' && st.balls === 3 && st.jackpot, JSON.stringify(st));

  // 8. Game over: last ball drains with no fuses.
  await evalJs(`(() => { const g = window.__motherlode; g.state.mode = 'play'; g.state.fuses = 0; g.state.ballsLeft = 1; g.sim.balls = [{ x: 340, y: 1040, vx: 0, vy: 300, r: 13, trail: [], riding: null, touchedTarget: false }]; g.state.saveSeconds = 0; return true; })()`);
  await sleep(800);
  st = await evalJs(`(() => { const g = window.__motherlode; return { mode: g.state.mode, score: g.state.score }; })()`);
  check('last ball drains -> game over', st.mode === 'gameover', JSON.stringify(st));

  // 9. Nudge / tilt: three nudges lock the flippers.
  await evalJs(`(() => { const g = window.__motherlode; g.startGame(); g.state.mode = 'play'; return true; })()`);
  await evalJs(`window.__motherlode.nudge(1, 0)`);
  await evalJs(`window.__motherlode.nudge(1, 0)`);
  await evalJs(`window.__motherlode.nudge(1, 0)`);
  st = await evalJs(`window.__motherlode.state.tiltLocked`);
  check('three nudges -> CAVE-IN tilt lock', st === true, String(st));

  check('0 page errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exitCode = failed ? 1 : 0;
} catch (e) {
  console.log('PLAYTEST ERROR', e.message);
  process.exitCode = 1;
} finally {
  chrome.kill();
  server.kill();
}
