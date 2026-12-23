import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

// 1. Validate vercel.json config & security/cache headers
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
assert.equal(vercel.outputDirectory, 'dist', 'vercel.json must output to dist');
assert.equal(vercel.buildCommand, 'node publish.cjs', 'vercel.json must run node publish.cjs');
assert.ok(Array.isArray(vercel.headers) && vercel.headers.length >= 2, 'vercel.json must define security and asset cache headers');
const globalRule = vercel.headers.find((h) => h.source === '/(.*)');
assert.ok(
  globalRule?.headers?.some((h) => h.key.toLowerCase() === 'x-content-type-options' && h.value === 'nosniff'),
  'vercel.json must include X-Content-Type-Options: nosniff'
);

// 2. Verify all 6 owner-supplied MP3 tracks remain byte-identical to release-manifest.json
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'release-manifest.json'), 'utf8'));
assert.ok(Array.isArray(manifest.media) && manifest.media.length === 6, 'Expected 6 media entries in manifest');
for (const entry of manifest.media) {
  const fullPath = path.join(root, entry.path);
  assert.ok(fs.existsSync(fullPath), `Missing audio track: ${entry.path}`);
  const buf = fs.readFileSync(fullPath);
  assert.equal(buf.length, entry.bytes, `Byte mismatch for ${entry.path}`);
  const digest = crypto.createHash('sha256').update(buf).digest('hex');
  assert.equal(digest, entry.sha256, `SHA-256 mismatch for ${entry.path}`);
}

// 3. Enforce esbuild bundle presence & size guardrails
const bundleLimits = [
  { file: 'press.bundle.js', maxBytes: 250 * 1024 },
  { file: 'real-model.bundle.js', maxBytes: 1500 * 1024 },
];
for (const { file, maxBytes } of bundleLimits) {
  const stat = fs.statSync(path.join(root, file));
  assert.ok(stat.size > 1024 && stat.size <= maxBytes, `${file} size ${stat.size} outside (1KB, ${maxBytes}]`);
}

// 4. Syntax-check test scripts & staged Node entrypoints (explicit .mjs / .cjs files)
const rootFiles = fs.readdirSync(root).filter((f) => f.endsWith('.mjs') || f.endsWith('.cjs'));
for (const file of rootFiles) {
  if (file.endsWith('.bundle.js')) continue;
  execFileSync(process.execPath, ['--check', path.join(root, file)], { stdio: 'pipe' });
}

console.log(`PASS lint/integrity: vercel.json OK, 6/6 MP3 SHA-256 verified, ${rootFiles.length} .mjs/.cjs scripts syntax-checked.`);
