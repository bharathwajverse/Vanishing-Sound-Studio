import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Vanish = require('./core.js');
const VanishMathPair = require('./math-pair.js');

// Deterministic PRNG (Mulberry32) for reproducible randomized linear-algebra checks
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261222);
const randSigned = () => rand() * 2 - 1;
const T = (l, r) => Vanish.mix(l, r);

// 1. Matrix representation A = [0.5, 0.5], Rank = 1, Nullity = 1, Rank + Nullity = 2
const A = [0.5, 0.5];
const matMul = (l, r) => A[0] * l + A[1] * r;
const rank = 1;
const inputDim = 2;
const nullity = inputDim - rank;
assert.equal(rank + nullity, inputDim);

// 2. Randomized linearity: T(u + v) = T(u) + T(v) and T(c * u) = c * T(u)
for (let i = 0; i < 1000; i++) {
  const u1 = randSigned(), u2 = randSigned();
  const v1 = randSigned(), v2 = randSigned();
  const c = randSigned() * 5;
  assert.ok(Math.abs(T(u1 + v1, u2 + v2) - (T(u1, u2) + T(v1, v2))) < 1e-12, 'Additivity failed');
  assert.ok(Math.abs(T(c * u1, c * u2) - c * T(u1, u2)) < 1e-12, 'Homogeneity failed');
  assert.equal(T(u1, u2), matMul(u1, u2), 'Matrix A=[0.5,0.5] must match T(L,R)');
}

// 3. Kernel / Null space: span{(1, -1)} -> T(v, -v) = 0; Range: T(v, v) = v
const edgeValues = [0, -0, 1, -1, 0.6, -0.6, 0.0001, -0.0001, 0.123456, -0.987654];
for (const v of edgeValues) {
  assert.equal(T(v, -v), 0, `Opposite channels must cancel for v=${v}`);
  assert.equal(T(v, v), v, `Identical channels must preserve v=${v}`);
}

for (let i = 0; i < 500; i++) {
  const v = randSigned();
  const b = randSigned() * 0.5;
  const m = randSigned() * 0.5;
  assert.equal(T(v, -v), 0);
  assert.equal(T(v, v), v);
  assert.ok(Math.abs(T(b + m, b - m) - b) < 1e-12, 'Layered T(b+m, b-m) must equal b');
}

// 4. VanishMathPair.prepare boundary & zero/negative/decimal verification
const n = 4800;
const sr = 48000;
const zeros = new Float32Array(n);
const decimals = Float32Array.from({ length: n }, (_, i) => -0.75 * Math.sin(2 * Math.PI * 110 * i / sr) + 0.25 * Math.cos(2 * Math.PI * 880 * i / sr));
const boundary = Float32Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 1.0 : -1.0));

for (const [label, src] of [['zeros', zeros], ['decimals', decimals], ['boundary', boundary]]) {
  for (const kind of ['opposite', 'layered', 'same']) {
    const L = new Float32Array(n), R = new Float32Array(n), M = new Float32Array(n);
    const out = VanishMathPair.prepare(kind, src, sr, L, R, M);
    assert.equal(out.kind, kind);
    for (let i = 0; i < n; i++) {
      assert.ok(Math.abs(L[i]) <= 0.980001 && Math.abs(R[i]) <= 0.980001, `${label}/${kind} exceeded 0.98 headroom`);
      assert.ok(Math.abs(M[i] - (L[i] + R[i]) * 0.5) < 1e-7, `${label}/${kind} mean mismatch at ${i}`);
      if (kind === 'opposite') assert.equal(M[i], 0, `${label} opposite must cancel exactly`);
      if (kind === 'same') assert.equal(L[i], R[i], `${label} same must have L === R`);
    }
    if (label === 'zeros') assert.equal(out.rms, 0, `Zero input ${kind} must have 0 RMS`);
  }
}

// 5. Vanish.rms & Vanish.sampleIndex boundary conditions
assert.equal(Vanish.rms(new Float32Array([0, 0, 0, 0])), 0);
assert.ok(Math.abs(Vanish.rms(new Float32Array([0.6, -0.6])) - Math.fround(0.6)) < 1e-7);
assert.equal(Vanish.sampleIndex(-1), 0);
assert.equal(Vanish.sampleIndex(0), 0);
assert.equal(Vanish.sampleIndex(NaN), 0);
assert.equal(Vanish.sampleIndex(Infinity), 0);
assert.equal(Vanish.sampleIndex(1), Vanish.SR);
assert.equal(Vanish.sampleIndex(4), 0);

console.log('PASS randomized linearity (1000 pairs), null-space/range/layered identities (500 pairs), and prepare/RMS/sampleIndex boundaries.');
