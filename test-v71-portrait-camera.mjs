import assert from 'node:assert/strict';
import {portraitCameraFrame,photoCameraFrame} from './hero-plate.mjs';
const FULL=[0,0,1672,941],CONE=[305,333,610,724],SCREEN=[883,456,1336,701],HOUSING=[850,424,1511,829];
const has=([x,y,w,h],[l,t,r,b])=>x<=l&&y<=t&&x+w>=r&&y+h>=b;
assert.deepEqual(portraitCameraFrame(0),FULL);
assert.deepEqual(portraitCameraFrame(0,.85,{admitting:true}),FULL);
assert.deepEqual(portraitCameraFrame(0,1,{admitting:true}),photoCameraFrame(0,1,{admitting:true}));
assert(has(portraitCameraFrame(0,0,{admitting:true}),CONE));
assert(portraitCameraFrame(0,0,{admitting:true})[3]/portraitCameraFrame(0,0,{admitting:true})[2]>.9);
for(let i=0;i<=300;i++){const p=i/300,f=portraitCameraFrame(p);assert(f.every(Number.isFinite));assert.deepEqual(f,portraitCameraFrame(p));if(p<=.23)assert(has(f,CONE));if(p>=.23)assert(has(f,SCREEN));if(p>=.34)assert(has(f,HOUSING));}
for(const w of [320,390]){const source=portraitCameraFrame(.115),bench=portraitCameraFrame(.59);assert(w*source[3]/source[2]>w*.78);assert(w*bench[3]/bench[2]<=w*.601);}
assert.deepEqual(portraitCameraFrame(0,0,{admitting:true,reduced:true}),FULL);
console.log('Portrait 301 reversible frames: exact FULL join, complete source woofer, deliberate taller crop, full scope by arrival, 320px bench height capped at 60vw, reduced motion exact.');
