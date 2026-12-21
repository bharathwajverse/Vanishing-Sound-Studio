import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {photoCameraFrame,heroPlateOpacity} from './hero-plate.mjs';
import {mainCameraReframe} from './scene-main-motion.mjs';
// Historical filename retained for package compatibility. V7.5 deliberately
// restores owner-approved public 6.18 (acf997b) camera, not V7.1 inferred relief.
const FULL=[0,0,1672,941],MACRO=[164,120,1240,698],DESKTOP=[465,235,1090,614],MOBILE=[668,330,888,500];
const SCREEN=[883,456,1336,701],HOUSING=[850,424,1511,829],CONE=[305,333,610,724];
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const has=([x,y,w,h],[l,t,r,b])=>x<=l&&y<=t&&x+w>=r&&y+h>=b;
function publicCrop(p,mobile,reduced){
 const base=mix(FULL,mobile?MOBILE:DESKTOP,reduced?Number(p>=.34):ease((p-.23)/.36));
 if(reduced)return base;
 const discovery=ease((p-.70)/.29),approach=ease((p-.035)/.195)*(1-ease((p-.23)/.36));
 const lens=(mobile?.035:.075)*approach+(mobile?0:.035)*discovery;
 if(lens===0)return base;
 const [x,y,w,h]=base,nw=w*(1-lens),nh=h*(1-lens),pan=ease((p-.025)/.40);
 return [x+(w-nw)*(.32+(.66-.32)*pan),y+(h-nh)*(.48+(.58-.48)*pan),nw,nh];
}
const close=(a,b,tag)=>a.forEach((x,i)=>assert.ok(Math.abs(x-b[i])<1e-8,tag+' '+JSON.stringify({actual:a,expected:b})));
assert.equal(createHash('sha256').update(readFileSync(new URL('./assets/approved-studio-hero.png',import.meta.url))).digest('hex'),'4332ffb2399dde156b65ce2f61a2a608c41933ec099cbc4ee8aaae4f280cda6d');
assert.deepEqual(photoCameraFrame(0),FULL);
assert.deepEqual(photoCameraFrame(0,0,{admitting:true}),MACRO);
assert.deepEqual(photoCameraFrame(0,1,{admitting:true}),FULL);
assert.deepEqual(photoCameraFrame(.59),DESKTOP);
assert.deepEqual(photoCameraFrame(.59,1,{mobile:true}),MOBILE);
let frames=0;
for(const mobile of [false,true]) for(const reduced of [false,true]){
 const opts={mobile,reduced}; const forward=[];
 for(let i=0;i<=600;i++){
  const p=i/600,actual=mainCameraReframe(photoCameraFrame(p,1,opts),p,opts);
  close(actual,publicCrop(p,mobile,reduced),`public 6.18 p=${p}, mobile=${mobile}, reduced=${reduced}`);
  assert.ok(actual.every(Number.isFinite)&&actual[2]>0&&actual[3]>0);
  assert.ok(has(actual,SCREEN),'physical scope glass remains visible');
  if(p>=.3)assert.ok(has(actual,HOUSING),'complete monitor housing on arrival');
  if(p<=.23&&!reduced)assert.ok(has(actual,CONE),'source woofer during early approach');
  assert.equal(heroPlateOpacity(p),1);
  forward.push(actual);frames++;
 }
 for(let i=600;i>=0;i--){const p=i/600;assert.deepEqual(mainCameraReframe(photoCameraFrame(p,1,opts),p,opts),forward[i]);}
 for(let i=0;i<=300;i++){const t=i/300,frame=photoCameraFrame(0,t,{...opts,admitting:true});close(frame,reduced?FULL:mix(MACRO,FULL,ease(t)),'exact public opening');assert.ok(has(frame,CONE)&&has(frame,SCREEN));}
}
const source=readFileSync(new URL('./hero-plate.mjs',import.meta.url),'utf8');
assert.match(source,/const photo=svg\('image',\{id:'approved-original-photo',href:'assets\/approved-studio-hero\.png',x:0,y:0,width:1672,height:941,preserveAspectRatio:'none'\}\)/);
assert.equal((source.match(/const photo=svg\('image'/g)||[]).length,1);
assert.ok(!/mountStudioDepth|depthCanvas|depthFO|projectStudioPoint|photo\.setAttribute\('visibility','hidden'\)/.test(source),'default photo never becomes warped/relief canvas');
assert.match(source,/preserveAspectRatio:'xMidYMid meet'/);
console.log(`PASS original artwork SHA, ${frames} exact public 6.18 camera frames + reverse and 1204 entrance frames, fixed equipment geometry, full monitor, no inferred depth.`);
