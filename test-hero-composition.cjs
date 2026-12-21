const assert=require('node:assert/strict'),fs=require('node:fs');
const css=fs.readFileSync('editorial.css','utf8'),html=fs.readFileSync('index.html','utf8');
assert.match(css,/top:87px;left:5vw;right:5vw;bottom:auto;width:90vw/);
assert.match(css,/grid-template-areas:"eyebrow eyebrow eyebrow eyebrow" "title story action play"/);
assert.match(css,/journey\[data-phase="0"\] \.hero-lettering,\s*html\[data-theme\] \.journey\[data-phase="0"\] \.object-tag\{display:none\}/);
assert.match(css,/journey\[data-phase="0"\] \.chapter-copy h1 br\{display:none\}/);
assert.match(css,/top:auto;bottom:var\(--hero-copy-offset\);left:5vw;right:5vw;width:90vw/);
assert.match(css,/--hero-copy-offset:clamp\(54px,calc\(\(100svh - 560px\)\*\.42\),134px\)/);
assert.match(css,/transparent calc\(var\(--hero-copy-offset\) \+ 212px\)/);
assert.match(css,/journey\[data-phase="0"\] \.world\{inset:0\}/);
assert.match(css,/object-fit:contain;object-position:center;mask-image:none/);
assert.match(html,/id="copy"[\s\S]*id="chapter-title"[\s\S]*id="chapter-story"[\s\S]*id="advance"[\s\S]*id="start-listen"/);
// Commander V7 binds preferred A (Midnight Navy / mineral) instead of the old Archive default.
assert.ok(html.includes('content="#081629"')&&html.includes('aliases[requested]:"mineral"'));
console.log('PASS hero top register, mobile bottom copy, neutral object visibility policy, accessible controls and Commander A default. Browser geometry verification still required.');
