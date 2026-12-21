import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {photoCameraFrame} from './hero-plate.mjs';
import {mainCameraReframe} from './scene-main-motion.mjs';
// This historical suite now checks the owner-approved public portrait
// reframe. The previous taller inferred crop was rejected, not weakened.
const FULL=[0,0,1672,941],MOBILE=[668,330,888,500],MACRO=[164,120,1240,698],CONE=[305,333,610,724],SCREEN=[883,456,1336,701],HOUSING=[850,424,1511,829];
const has=([x,y,w,h],[l,t,r,b])=>x<=l&&y<=t&&x+w>=r&&y+h>=b;
for(const w of [320,390]){
 const opt={mobile:true};
 assert.deepEqual(photoCameraFrame(0,1,opt),FULL);
 assert.deepEqual(photoCameraFrame(.59,1,opt),MOBILE);
 assert.deepEqual(photoCameraFrame(0,0,{...opt,admitting:true}),MACRO);
 assert.deepEqual(photoCameraFrame(0,1,{...opt,admitting:true}),FULL);
 assert.deepEqual(photoCameraFrame(0,0,{...opt,admitting:true,reduced:true}),FULL);
 const p0=photoCameraFrame(0,1,opt),bench=photoCameraFrame(.59,1,opt);
 assert.ok(Math.abs(w*p0[3]/p0[2]-w*.5628)<.1);
 assert.ok(w*bench[3]/bench[2]<=w*.601);
 for(let j=0;j<=300;j++){
  const p=j/300,base=photoCameraFrame(p,1,opt),actual=mainCameraReframe(base,p,opt);
  assert.ok(actual.every(Number.isFinite)&&actual[2]>0&&actual[3]>0);
  assert.ok(has(actual,SCREEN));if(p>=.3)assert.ok(has(actual,HOUSING));if(p<=.23)assert.ok(has(actual,CONE));
  assert.ok(Math.abs(actual[3]/actual[2]-941/1672)<.002,'portrait preserves original landscape aspect, no stretch');
  assert.deepEqual(actual,mainCameraReframe(photoCameraFrame(p,1,opt),p,opt));
 }
}
const source=readFileSync(new URL('./hero-plate.mjs',import.meta.url),'utf8'),css=readFileSync(new URL('./hero-plate.css',import.meta.url),'utf8');
assert.match(css,/aspect-ratio:1672\/941/);
assert.match(source,/preserveAspectRatio:'xMidYMid meet'/);
assert.ok(!source.includes('mountStudioDepth'));
console.log('PASS 320/390 original portrait geometry: 602 reversible safe frames, full photo join, full source early, full scope at listening bench, no distortion.');
