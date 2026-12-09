// MOTHERLODE — screenshot driver. Serves game/, opens each ?shot= URL in
// headless Chrome over CDP, waits for the staged frame to settle, and
// writes a JPEG into screenshots/. No game code is changed by it.
import { execSync, spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { writeFileSync, mkdirSync } from 'node:fs';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const PORT = 9224;
const SHOTS = [
  { name: '1-cover.jpg', query: '?shot=start&seed=1' },
  { name: '2-aim.jpg', query: '?shot=play&seed=1' },
  { name: '3-proof.jpg', query: '?shot=proof&seed=1' },
  { name: '4-multiball.jpg', query: '?shot=multi&seed=1' },
];

const server = spawn('node', ['serve.ts', '--port', '8080'], {
  cwd: '/home/hatch/workspace/pinball-entry-v13', stdio: 'ignore',
});
await sleep(1500);

const chrome = spawn(CHROME, [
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
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 500));
  return r.result?.result?.value;
}

try {
  await connect();
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Log.enable');
  const errors = [];
  // Collect console errors via Runtime.consoleAPICalled is noisy; use
  // exceptionThrown instead.
  const origOnMessage = ws.onmessage;
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(JSON.stringify(msg.params.exceptionDetails).slice(0, 300));
    }
    origOnMessage(ev);
  };

  mkdirSync('/home/hatch/workspace/pinball-entry-v13/screenshots', { recursive: true });
  for (const shot of SHOTS) {
    await send('Page.navigate', { url: `http://localhost:8080/${shot.query}` });
    await sleep(2500);
    const state = await evalJs(`(() => { const g = window.__motherlode; return g ? { shot: g.stagedShot, score: g.state.score, balls: g.sim.balls.length, mode: g.state.mode } : null; })()`);
    console.log(shot.name, JSON.stringify(state));
    const shot2 = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    const buf = Buffer.from(shot2.result.data, 'base64');
    writeFileSync(`/home/hatch/workspace/pinball-entry-v13/screenshots/${shot.name}`, buf);
    console.log(`  wrote ${buf.length} bytes`);
  }
  console.log('page errors:', errors.length ? errors : 'none');
} finally {
  chrome.kill();
  server.kill();
  process.exit(0);
}
