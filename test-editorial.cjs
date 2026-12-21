const assert=require('node:assert/strict'),fs=require('node:fs');
const css=fs.readFileSync('editorial.css','utf8'),page=fs.readFileSync('index.html','utf8');
const files=['barlow-condensed-bold.ttf','space-grotesk-regular.ttf','space-grotesk-bold.ttf','OFL-Barlow.txt','OFL-Space-Grotesk.txt'];
for(const name of files){const buf=fs.readFileSync('dist/assets/fonts/'+name);assert.ok(buf.equals(fs.readFileSync('assets/fonts/'+name)),name+' matches source');if(name.endsWith('.ttf'))assert.equal(buf.readInt32BE(0),0x00010000);else assert.match(buf.toString(),/SIL OPEN FONT LICENSE Version 1.1|SIL Open Font License, Version 1.1/i);}
assert.ok(page.includes('rel="preload" href="assets/fonts/barlow-condensed-bold.ttf"'));assert.ok(page.indexOf('href="editorial.css"')>page.indexOf('href="theme.css"'));assert.equal(css.match(/@font-face/g).length,3);assert.ok(css.includes('prefers-reduced-motion:reduce'));assert.ok(!/https?:\/\//.test(css));
assert.equal((page.match(/class="ui-icon" aria-hidden="true" focusable="false"/g)||[]).length,4);assert.ok(page.includes("Skip animation")&&page.includes(">Replay</button>")&&page.includes("Back to top"));assert.ok(page.includes('<span>Enter &amp; play music</span><span aria-hidden="true"><svg'));
console.log('PASS three local fonts, both licenses, exact published bytes, late style import, preload and no remote font dependency.');
