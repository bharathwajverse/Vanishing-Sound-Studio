import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {heroPlateOpacity,approvedScreenTrace} from './hero-plate.mjs';
const asset=fs.readFileSync('assets/approved-studio-hero.png');
assert.equal(crypto.createHash('sha256').update(asset).digest('hex'),'4332ffb2399dde156b65ce2f61a2a608c41933ec099cbc4ee8aaae4f280cda6d');
assert.equal(heroPlateOpacity(0),1);assert.equal(heroPlateOpacity(.035),1);assert.equal(heroPlateOpacity(.18),0);assert.equal(heroPlateOpacity(0,true),0);
let prior=1;for(let i=0;i<=100;i++){const o=heroPlateOpacity(i/100);assert.ok(o<=prior);prior=o;}
const zero=new Float32Array(960);const d=approvedScreenTrace(zero,959,2);assert.equal(d.match(/[ML]/g).length,960);assert.ok(d.match(/[ML][\d.]+ 199\.00/g).length===960);
const sample=Float32Array.from({length:960},(_,i)=>Math.sin(i*.03));const points=approvedScreenTrace(sample,959,0).match(/[ML][\d.]+ [\d.]+/g);assert.equal(points.length,960);assert.ok(points.at(-1).endsWith((54-50*sample[959]).toFixed(2)));
const html=fs.readFileSync('index.html','utf8'),publish=fs.readFileSync('publish.cjs','utf8');assert.match(html,/hero-plate\.css/);assert.match(publish,/approved-studio-hero\.png/);assert.match(fs.readFileSync('hero-plate.mjs','utf8'),/AMBIENT SIGNAL STUDY/);
console.log('PASS approved original image checksum, admission-hidden state, reversible handoff, exact 960-point PCM and zero output, packaged assets.');
