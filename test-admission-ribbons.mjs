import {admissionRibbonPaths,admissionPaths} from './admission.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const L=admissionRibbonPaths(0),R=admissionRibbonPaths(1);
assert.equal(L.length,11);assert.equal(R.length,11);
for(let i=0;i<L.length;i++){
 assert.ok(L[i].startsWith('M42.00 106.00'));assert.ok(L[i].endsWith('678.00 106.00'));
 const nums=d=>d.match(/-?\d+\.\d+/g).map(Number);
 const a=nums(L[i]),b=nums(R[i]);assert.equal(a.length,b.length);assert.equal(a.length,242);
 for(let j=0;j<a.length;j++){if(j%2===0)assert.equal(a[j],b[j]);else{assert.ok(Math.abs(a[j]+b[j]-212)<.03);assert.ok(a[j]>60&&a[j]<152)}}
}
assert.deepEqual(L,admissionRibbonPaths(0));
const clip={L:Float32Array.from({length:64},(_,i)=>Math.sin(i*.4)),R:Float32Array.from({length:64},(_,i)=>-Math.sin(i*.4)),M:new Float32Array(64)};
const raw=admissionPaths(clip);assert.equal(raw.length,3);assert.ok(raw[2].match(/-?\d+\.\d+/g).map(Number).every((v,i)=>i%2===0||v===106));
const css=fs.readFileSync('admission.css','utf8'),page=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('admission.js','utf8');
const ambient=page.match(/<figure class="ambient-study"[\s\S]*?<\/figure>/)?.[0];
assert.ok(ambient);assert.equal((ambient.match(/<path /g)||[]).length,18);
assert.match(ambient,/aria-hidden="true"/);assert.match(ambient,/AMBIENT SIGNAL STUDY · NO AUDIO/);assert.ok(ambient.length<6000);assert.ok(!/<filter|<animate|<script|id="[^"]*gradient/.test(ambient));
assert.match(js,/copy.removeAttribute\('id'\)/);
assert.match(js,/STYLIZED SIGNAL STUDY/);assert.match(js,/LIVE PCM IN STUDIO/);assert.match(js,/monoPath.setAttribute\('d',paths\[2\]\)/);
assert.match(css,/studio-ribbon-upper 4\.08s/);assert.match(css,/studio-ribbon-lower 4\.08s/);assert.match(css,/studio-ribbon-output 4\.08s/);assert.match(css,/prefers-reduced-motion:reduce/);
console.log('PASS static lightweight three-lane ambient graphic, 22 finite mirrored cinematic strands, exact zero mono line, 4.08s registered CSS timeline and reduced-motion policy.');
