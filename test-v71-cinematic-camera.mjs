import assert from 'node:assert/strict';
import {photoCameraFrame} from './hero-plate.mjs';
import {mainCameraReframe} from './scene-main-motion.mjs';
const full=[0,0,1672,941],cone=[305,333,610,724],screen=[883,456,1336,701],housing=[850,424,1511,829];
const includes=([x,y,w,h],[l,t,r,b])=>x<=l&&y<=t&&x+w>=r&&y+h>=b;
assert(includes(photoCameraFrame(0,0,{admitting:true}),cone),'opening shows entire woofer');
assert(photoCameraFrame(0,0,{admitting:true})[2]<900,'opening actual macro rather than near-wide');
assert.deepEqual(photoCameraFrame(0,.85,{admitting:true}),full,'held exactly aligned with main');
assert.deepEqual(photoCameraFrame(0,1,{admitting:true}),photoCameraFrame(0));
assert.deepEqual(photoCameraFrame(0,0,{admitting:true,reduced:true}),full);
for(const mobile of [false,true]){
 const options={mobile},source=mainCameraReframe(photoCameraFrame(.115,1,options),.115,options);
 assert(source[2]<1300);assert(includes(source,cone));assert(includes(source,screen));
 for(let j=0;j<=300;j++){const progress=j/300,base=photoCameraFrame(progress,1,options),frame=mainCameraReframe(base,progress,options);
 assert(frame.every(Number.isFinite));assert(includes(frame,screen));assert.deepEqual(frame,mainCameraReframe(base,progress,options));if(progress>=.3)assert(includes(frame,housing));}
}
const bench=photoCameraFrame(.59),close=mainCameraReframe(photoCameraFrame(1),1);
assert(bench[0]<=435&&bench[0]+bench[2]>=1511&&bench[2]>=1120&&bench[2]<=1150,"bench retains recognizable cone center and complete housing");assert(includes(bench,housing));assert(close[2]<820);assert(includes(close,housing));assert.deepEqual(photoCameraFrame(.59,1,{reduced:true}),photoCameraFrame(1,1,{reduced:true}));console.log('V7.1 602 cinematic frames: full woofer macro, exact opening join, larger source and monitor shots, screen/housing safety and deterministic reverse pass.');