import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const DIST = path.resolve('dist');
const CANDIDATES = [
  process.env.CHROME_BIN,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

const BROWSER = CANDIDATES.find(p => fs.existsSync(p));
if (!BROWSER) {
  console.log('SKIP test-e2e-browser: no local Chrome/Edge binary found (set CHROME_BIN to enable).');
  process.exit(0);
}
if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  throw new Error('dist/index.html missing — run `node publish.cjs` first.');
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg', '.txt': 'text/plain; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const filePath = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const baseUrl = `http://127.0.0.1:${server.address().port}/`;

const debugPort = 9300 + Math.floor(Math.random() * 400);
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vanish-e2e-'));
const browser = spawn(BROWSER, [
  '--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${userDataDir}`,
  '--no-first-run', '--no-default-browser-check', '--disable-gpu-sandbox',
  ...(process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] : []),
  'about:blank'
], { stdio: 'ignore' });

async function waitForJson(url, tries = 120) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url); if (r.ok) return await r.json(); } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('Browser debugging endpoint failed to start');
}

const targets = await waitForJson(`http://127.0.0.1:${debugPort}/json/list`);
const page = targets.find(t => t.type === 'page') || targets[0];
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let msgId = 0;
const pending = new Map();
const consoleErrors = [];
const exceptions = [];
const failedRequests = [];

ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    const { res, rej } = pending.get(m.id); pending.delete(m.id);
    m.error ? rej(new Error(m.error.message)) : res(m.result);
    return;
  }
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
    consoleErrors.push((m.params.args || []).map(a => a.value ?? a.description ?? '').join(' '));
  }
  if (m.method === 'Runtime.exceptionThrown') {
    exceptions.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || 'exception');
  }
  if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) {
    failedRequests.push(`${m.params.response.status} ${m.params.response.url}`);
  }
};

const send = (method, params = {}) => new Promise((res, rej) => {
  const id = ++msgId; pending.set(id, { res, rej });
  ws.send(JSON.stringify({ id, method, params }));
});
const evalJS = async expr => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value;
};

try {
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: baseUrl });
  await new Promise(r => setTimeout(r, 1500));

  // 1. Silent opening (no autoplay) + Skip opening
  const boot = await evalJS(`({ playing: window.VanishAudio.inspect().playing, title: document.title })`);
  assert.equal(boot.playing, false, 'Audio must not autoplay on load');
  await evalJS(`document.getElementById('boot-skip')?.click(); document.querySelector('.admission__skip')?.click();`);
  await new Promise(r => setTimeout(r, 300));
  assert.equal(await evalJS(`!!document.querySelector('.admission')`), false, 'Admission overlay must dismiss on skip');

  // 2. Scope toggle (Visualizer <-> Exact PCM)
  const scope = await evalJS(`(() => {
    const b = document.getElementById('scope-view'); b.click();
    const on = { pressed: b.getAttribute('aria-pressed'), label: document.getElementById('scope-view-label').textContent };
    b.click();
    return on;
  })()`);
  assert.equal(scope.pressed, 'true');
  assert.equal(scope.label, '20 ms · ±1 FS');

  // 3. Audio UI mode, comparison, and prepared example state
  const ui = await evalJS(`(() => {
    const cmp = document.getElementById('same-recording'), prep = document.getElementById('prepare-pair');
    assert = (c, m) => { if (!c) throw Error(m); };
    assert(prep.disabled === true, 'prepare-pair starts disabled');
    cmp.click();
    assert(prep.disabled === false, 'prepare-pair enabled in comparison');
    prep.click();
    document.getElementById('mono').click();
    const st = window.VanishAudio.inspect();
    cmp.click();
    return st;
  })()`);
  assert.equal(ui.prepared, true);
  assert.equal(ui.mode, 'mono');

  // 4. Proof explorer: presets, -0.000 prevention, and null-family invariance
  const proof = await evalJS(`(() => {
    const L = document.getElementById('left'), R = document.getElementById('right'), na = document.getElementById('null-a');
    L.step = 'any'; R.step = 'any'; L.value = '-0.0004'; R.value = '0.0004';
    L.dispatchEvent(new Event('input', { bubbles: true }));
    const negZero = { l: document.getElementById('leftVal').textContent, eqOut: document.getElementById('eqOut').textContent, a: document.getElementById('aVal').textContent };
    document.querySelector('[data-l=".8"][data-r="-.2"]').click();
    const mValues = [-0.7, -0.3, 0, 0.3, 0.7].map(a => {
      na.value = String(a); na.dispatchEvent(new Event('input', { bubbles: true }));
      return document.getElementById('eqOut').textContent;
    });
    return { negZero, mValues };
  })()`);
  assert.equal(proof.negZero.l, '0.000');
  assert.equal(proof.negZero.eqOut, '0.000');
  assert.equal(proof.negZero.a, '0.000');
  assert.ok(proof.mValues.every(v => v === '0.300'), `Null-family must keep m=0.300, got ${proof.mValues}`);

  // 5. Responsive overflow & mobile CTA alignment across key viewports
  for (const [w, h] of [[320, 568], [375, 812], [768, 1024], [1280, 720], [1920, 1080]]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await new Promise(r => setTimeout(r, 100));
    const ov = await evalJS(`document.documentElement.scrollWidth - document.documentElement.clientWidth`);
    assert.equal(ov, 0, `Horizontal overflow at ${w}x${h}`);
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
  await new Promise(r => setTimeout(r, 100));
  const ctas = await evalJS(`({ a: Math.round(document.getElementById('advance').getBoundingClientRect().top), b: Math.round(document.getElementById('start-listen').getBoundingClientRect().top) })`);
  assert.equal(ctas.a, ctas.b, 'Mobile hero CTAs must align vertically');

  // 6. Accessibility & zero errors/404s
  const a11y = await evalJS(`({
    lang: document.documentElement.lang,
    h1: document.querySelectorAll('h1').length,
    unlabeled: [...document.querySelectorAll('button')].filter(b => !b.textContent.trim() && !b.getAttribute('aria-label') && !b.getAttribute('title')).length
  })`);
  assert.equal(a11y.lang, 'en');
  assert.equal(a11y.h1, 1);
  assert.equal(a11y.unlabeled, 0);
  assert.deepEqual(consoleErrors, []);
  assert.deepEqual(exceptions, []);
  assert.deepEqual(failedRequests, []);

  console.log('PASS E2E headless browser suite: opening, scope, audio UI, proof explorer, 5 viewports, a11y, 0 console/network errors.');
} finally {
  ws.close();
  browser.kill();
  server.close();
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
}
