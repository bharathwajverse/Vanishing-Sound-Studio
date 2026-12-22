import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
const publish = fs.readFileSync('publish.cjs', 'utf8');
const css = fs.readFileSync('field-notes.css', 'utf8');

assert.match(html, /<link rel="icon" href="signal\.svg" type="image\/svg\+xml">/, 'index.html must reference signal.svg icon');
assert.match(publish, /"signal\.svg"/, 'publish.cjs must copy signal.svg into dist/');
assert.ok(fs.existsSync('dist/signal.svg'), 'dist/signal.svg must exist after publish');
assert.match(css, /#start-listen\{vertical-align:middle;margin-top:0\}/, 'mobile hero CTAs must align vertically');

console.log('PASS UI polish fixes: favicon wired & published, mobile hero CTAs vertically aligned.');
