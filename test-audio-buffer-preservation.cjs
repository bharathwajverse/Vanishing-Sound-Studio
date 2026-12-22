const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const studio = fs.readFileSync(path.join(__dirname, 'studio.js'), 'utf8');
const settle = async () => { for (let i = 0; i < 60; i++) await Promise.resolve(); await new Promise(r => setImmediate(r)); };

function make({ activations = [] } = {}) {
  const elms = new Map(), timers = new Map(), gainCalls = [];
  let now = 0, seq = 0, fetches = 0, decodes = 0;
  const setTimer = (fn, ms) => { const id = ++seq; timers.set(id, { fn, at: now + ms }); return id; };
  const clearTimer = id => timers.delete(id);
  const advance = async ms => {
    now += ms;
    for (;;) {
      const due = [...timers].filter(([, t]) => t.at <= now).sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      timers.delete(due[0]);
      due[1].fn();
      await settle();
    }
  };
  const element = id => {
    if (!elms.has(id)) elms.set(id, { value: id === 'volume' ? '45' : id === 'preset' ? 'opposite' : '', attrs: {}, callbacks: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(k, f) { this.callbacks[k] = f; } });
    return elms.get(id);
  };
  function buffer(ch, n, r = 48000) {
    const arr = Array.from({ length: ch }, () => new Float32Array(n));
    arr[0].fill(0.4); if (ch === 2) arr[1].fill(-0.2);
    return { numberOfChannels: ch, length: n, sampleRate: r, getChannelData: i => arr[i], copyToChannel: (d, i) => arr[i].set(d) };
  }
  class AC {
    constructor() { this.sampleRate = 48000; this.state = 'running'; this.currentTime = 1; this.destination = {}; }
    resume() { const p = activations.shift(); return p || Promise.resolve(); }
    createGain() { return { connect() {}, gain: { value: 0, setTargetAtTime: (v) => gainCalls.push(v) } }; }
    createBuffer(ch, n, r) { return buffer(ch, n, r); }
    async decodeAudioData() { decodes++; return buffer(2, 24000); }
    createBufferSource() { return { start() {}, connect() {}, disconnect() {}, stop() {} }; }
  }
  const window = { AudioContext: AC, VanishRoom: { state() {}, update() { return false; } }, setTimeout: setTimer, clearTimeout: clearTimer, navigator: {} };
  const document = { getElementById: element };
  vm.runInNewContext(studio, {
    window, document, AbortController,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    fetch: async () => { fetches++; return { status: 200, ok: true, headers: { get: () => 'audio/mpeg' }, arrayBuffer: async () => new ArrayBuffer(6324068) }; }
  });
  const hit = (id, k = 'click', ev = {}) => element(id).callbacks[k]({ target: element(id), ...ev });
  return { api: window.VanishAudio, element, hit, advance, gainCalls, counts: () => ({ fetches, decodes }) };
}

(async () => {
  // 1. Play -> Pause -> Play with activation timeout must preserve decoded samples
  const h = make({ activations: [Promise.resolve(), new Promise(() => {})] });
  h.hit('play'); await settle();
  assert.equal(h.api.inspect().playing, true);
  assert.equal(h.api.inspect().samples, 24000);

  // Pause
  h.hit('play'); await settle();
  assert.equal(h.api.inspect().playing, false);

  // Resume with stalled activation -> 5000ms timeout
  h.hit('play'); await settle();
  await h.advance(5000);
  assert.match(h.api.inspect().error, /activation timed out/);
  assert.equal(h.api.inspect().samples, 24000, 'Decoded samples must be preserved after activation timeout');

  // Retry succeeds without re-fetching or re-decoding
  h.hit('play'); await settle();
  assert.equal(h.api.inspect().playing, true);
  assert.deepEqual(h.counts(), { fetches: 1, decodes: 1 });

  // 2. Volume input listener clamps out-of-range values cleanly
  h.element('volume').value = '150';
  h.hit('volume', 'input');
  h.element('volume').value = '-20';
  h.hit('volume', 'input');
  assert.deepEqual(h.gainCalls, [1, 0]);

  console.log('PASS audio buffer preservation on activation timeout and volume gain clamping.');
})().catch(e => { console.error(e); process.exitCode = 1; });
