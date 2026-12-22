import assert from 'node:assert/strict';
import fs from 'node:fs';

const press = fs.readFileSync('press-entry.js', 'utf8');
assert.match(press, /fmt=v=>\(Math\.abs\(v\)<\.0005\?0:v\)\.toFixed\(3\)/, 'sample() must clamp |v| < 0.0005 to avoid -0.000');
assert.match(press, /\$\('aVal'\)\.textContent=\(Math\.abs\(a\)<\.0005\?0:a\)\.toFixed\(3\)/, 'null-a input handler must avoid -0.000');
assert.match(press, /Math\.max\(-1,Math\.min\(1,fixedM\+a\)\)/, 'null-a must clamp L to [-1, 1]');
assert.match(press, /Math\.max\(-1,Math\.min\(1,fixedM-a\)\)/, 'null-a must clamp R to [-1, 1]');

// Verify formatting logic directly across negative-zero edge cases
const fmt = v => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(3);
for (const edge of [-0.00049, -0.0004, -0.0001, -0, 0, 0.0001, 0.00049]) {
  assert.equal(fmt(edge), '0.000', `Expected 0.000 for ${edge}`);
}
assert.equal(fmt(-0.0005), '-0.001');
assert.equal(fmt(0.0005), '0.001');

console.log('PASS proof explorer negative-zero formatting and null-family bounds.');
