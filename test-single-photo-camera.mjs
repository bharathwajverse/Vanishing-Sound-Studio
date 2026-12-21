import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {photoCameraFrame,heroPlateOpacity,approvedScreenTrace} from './hero-plate.mjs';
const same=[0,0,1672,941],screen=[883,456,1336,701],bounds=[850,424,1511,829];
assert.deepEqual(photoCameraFrame(0),same);
assert.deepEqual(photoCameraFrame(.23),same);
assert.deepEqual(photoCameraFrame(0,1,{admitting:true}),same);
assert.notDeepEqual(photoCameraFrame(0,0,{admitting:true}),same);
assert.deepEqual(photoCameraFrame(0,0,{admitting:true,reduced:true}),same);
for(const mobile of [false,true]){
 for(let n=0;n<=100;n++){
  const p=n/100,frame=photoCameraFrame(p,1,{mobile});
  assert(frame.every(Number.isFinite));assert.equal(heroPlateOpacity(p),1);
  const [x,y,w,h]=frame;assert(x<=screen[0]&&y<=screen[1]&&x+w>=screen[2]&&y+h>=screen[3],JSON.stringify({p,mobile,frame}));
  if(p>=.3)assert(x<=bounds[0]&&y<=bounds[1]&&x+w>=bounds[2]&&y+h>=bounds[3],JSON.stringify({p,mobile,frame}));
  assert.deepEqual(photoCameraFrame(p,1,{mobile}),frame,'fully deterministic reversible');
 }
}
const d=approvedScreenTrace(new Float32Array(960),959,2);assert.equal((d.match(/[ML]/g)||[]).length,960);assert(d.endsWith('431.00 180.00'));
const source=readFileSync(new URL('./hero-plate.mjs',import.meta.url),'utf8'),css=readFileSync(new URL('./hero-plate.css',import.meta.url),'utf8');
assert.equal((source.match(/const photo=svg\('image'/g)||[]).length,1);
assert(!source.includes('mountPressWorld'));assert(!css.includes('mask-image'));assert(!css.includes('url("assets/approved-studio-hero.png")'));
console.log('Single exact photo camera: 202 desktop/mobile samples preserve physical monitor, deterministic reverse, exact PCM zero and no matte/duplicate photo.');
