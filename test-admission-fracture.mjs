import assert from 'node:assert/strict';
import {fractureOrigin,fracturePlan,mountAdmissionFracture} from './admission-fracture.mjs';
import fs from 'node:fs';
const rect={left:900,top:700,width:160,height:46,right:1060,bottom:746};
const k=fractureOrigin({detail:0,clientX:0,clientY:0},rect,1440,900);
assert.equal(k.x,980/1440*100);assert.equal(k.y,723/900*100);
const mouse=fractureOrigin({detail:1,pointerType:'mouse',clientX:930,clientY:720},rect,1440,900);
assert.equal(mouse.x,930/1440*100);assert.equal(mouse.y,80);
assert.deepEqual(fractureOrigin({detail:1,pointerType:'touch',clientX:930,clientY:720},rect,1440,900),k);
const plan=fracturePlan(mouse,1440,900);assert.equal(plan.length,14);
const area=poly=>Math.abs(poly.reduce((s,p,i)=>s+p[0]*poly[(i+1)%poly.length][1]-p[1]*poly[(i+1)%poly.length][0],0))/2;
assert.ok(Math.abs(plan.reduce((s,p)=>s+area(p.polygon),0)-10000)<1e-7,'facets tile viewport without gaps');
for(const piece of plan){assert.deepEqual(piece.polygon[0],[mouse.x,mouse.y]);assert(piece.delay<=72);assert(Number.isFinite(piece.dx)&&Number.isFinite(piece.dy));}
const make=()=>({children:[],attrs:{},dataset:{},style:{setProperty(k,v){this[k]=v}},append(...n){this.children.push(...n)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.listener=f},removeEventListener(){this.listener=null},remove(){this.removed=true}});
const doc={createElement:make,createElementNS:make};let timer=null,finished=0;
const win={innerWidth:1440,innerHeight:900,setTimeout(f,d){assert.equal(d,860);timer=f;return 1},clearTimeout(){timer=null}};
const overlay=make(),dispose=mountAdmissionFracture({overlay,origin:mouse,onDone:()=>finished++,doc,win});
assert.equal(overlay.dataset.shattering,'true');assert.equal(overlay.children[0].children.length,15);
const group=overlay.children[0];group.listener({target:group.children[0]});assert.equal(finished,0);group.listener({target:group});assert.equal(finished,1);assert.equal(timer,null);assert(group.removed);dispose();assert.equal(finished,1);
const other=make(),cancel=mountAdmissionFracture({overlay:other,origin:k,onDone:()=>finished++,doc,win});cancel();assert.equal(timer,null);assert.equal(finished,1);
const admission=fs.readFileSync('admission.js','utf8'),press=fs.readFileSync('press-entry.js','utf8'),css=fs.readFileSync('entry-refinement.css','utf8');
assert.match(admission,/timeout\?\.dispose\(\);timeout=null;[\s\S]*?onCueEnter\?\.\(e\)/);
// Owner-authorized title narration is only entered on a trusted music gesture.
assert.match(press,/onCueEnter:e=>\{if\(e\?\.isTrusted\)\{/);
assert.match(press,/titleCue\?\.startFromGesture\(\{unlock:\(\)=>window\.VanishAudio\?\.unlock\?\.\(\),play:\(\)=>window\.VanishAudio\?\.playSelected\?\.\(\),volume:/);
assert.match(press,/&&!titleCue\?\.isActive\?\.\(\)\)window\.VanishAudio\?\.playSelected\?\.\(\);\}finishOpening\(\);\}/);
assert.match(css,/fracture-shell \.76s/);assert.match(css,/prefers-reduced-motion:reduce/);
console.log('PASS 14 tiled click-origin shards, mouse/keyboard/touch origin, one-shot completion/cancel, synchronous music gesture, reduced motion and exact 760ms reveal.');

assert.match(admission,/OpeningClock\.mount\(overlay,holdReady\)/);
assert.match(admission,/function holdReady\(\)[\s\S]*?dataset\.readyToEnter='true'[\s\S]*?timeout\?\.dispose\(\);timeout=null;button\?\.remove\(\)/);
assert.match(css,/data-ready-to-enter="true"\] \.admission__title\{[\s\S]*?animation:none;opacity:1/);

const {admissionScrollIntent}=await import('./admission.js');
const gesture=admissionScrollIntent();
assert.equal(gesture(12,0),false);assert.equal(gesture(18,32),false);assert.equal(gesture(35,60),true);
assert.equal(gesture(35,80),false);assert.equal(gesture(-10,90),false);assert.equal(gesture(35,105),false);
assert.equal(gesture(35,500),false);assert.equal(gesture(29,540),true);
const {admissionScrollProgress}=await import('./admission.js');
assert.equal(admissionScrollProgress(0,0,900),0);
assert.equal(admissionScrollProgress(99,0,900),.5);
assert.equal(admissionScrollProgress(49.5,0,900),.25);
assert.equal(admissionScrollProgress(198,0,900),1);
assert.equal(admissionScrollProgress(500,0,900),1);
assert.match(admission,/window\.addEventListener\('scroll',onNativeScroll,\{passive:true\}\)/);
assert.doesNotMatch(admission,/addEventListener\('wheel'/);
assert.match(admission,/if\(p>=1\)end\(\)/);
console.log('PASS native reversible position-driven scroll scrub and natural one-shot completion.');

assert.match(admission,/cinema\?\.setScrollProgress\(p\)/);
assert.doesNotMatch(admission,/cinema\?\.setProgress\(p\)/);
