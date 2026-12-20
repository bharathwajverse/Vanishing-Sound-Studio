// Execute the shipped room bundle with a deterministic clock and Canvas adapter.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const Vanish=require('./core.js');
const bundle=fs.readFileSync('room.bundle.js','utf8');
function setup(width, height, reduce){
  const children=[], entries={}, raf=new Map();
  let time=0, nextID=0, lines=0;
  const stub=()=>({hidden:true,textContent:'',dataset:{},callbacks:{},
    addEventListener(k,cb){this.callbacks[k]=cb;},focus(){document.activeElement=this;},classList:{add(){},remove(){}},
    prepend(node){children.push(node);},
    getBoundingClientRect(){return {width,height};}});
  const ctx={
    fillRect(){}, beginPath(){},moveTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));},lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));lines++;},closePath(){},
    fill(){},stroke(){},fillText(){},clearRect(){},drawImage(){},createRadialGradient(){return {addColorStop(){}};}
  };
  const canvas=()=>({...stub(),getContext(kind){if(kind==='2d')return ctx;return null;},setAttribute(){}});
  const document={contains(n){return children.includes(n);},getElementById(id){return entries[id]??=stub();},
    querySelector(id){return this.getElementById(id);},createElement(tag){assert.equal(tag,'canvas');return canvas();}};
  const motion={matches:reduce,callbacks:{},addEventListener(k,cb){this.callbacks[k]=cb;}};
  const window={};
  vm.runInNewContext(bundle,{window,document,matchMedia:()=>motion,devicePixelRatio:1,
    performance:{now(){return time;}},requestAnimationFrame(cb){raf.set(++nextID,cb);return nextID;},
    ResizeObserver:class{constructor(cb){this.cb=cb;}observe(){this.cb();}}});
  const tick=t=>{time=t;const b=[...raf.values()];raf.clear();b.forEach(f=>f(t));};
  const click=id=>entries[id].callbacks.click();
  return {entries,window,tick,click,active:()=>document.activeElement,polygons:()=>lines,pending:()=>raf.size};
}
const clip=Vanish.clip('opposite');
for(const [w,h] of [[1160,455],[349,305],[296,305]]){
  const s=setup(w,h,false), e=s.entries;
  s.tick(16);
  assert.equal(e.visual.dataset.shot,'intro');
  assert.equal(e['skip-entry'].hidden,false);
  assert.equal(e['render-mode'].textContent,'Live 3D · software mode');
  assert.ok(s.polygons()>500);
  s.window.VanishRoom.update(clip,9000,0,true);
  s.tick(40);
  assert.equal(e.visual.dataset.shot,'1');
  s.window.VanishRoom.update(clip,9000,1,true);
  s.tick(56);
  assert.equal(e.visual.dataset.shot,'2');
  assert.equal(e['stage-label'].textContent,'03 / Mono output');
  s.click('replay-entry');s.tick(72);
  assert.equal(e.visual.dataset.shot,'intro');
  e['skip-entry'].focus();
  s.click('skip-entry');s.tick(88);
  assert.equal(s.active(),e.play,'finishing intro must not strand focus on a hidden control');
  assert.equal(e.visual.dataset.shot,'2');
  assert.equal(e['skip-entry'].hidden,true);
  s.click('a[href="#proof"]');s.tick(100);
  assert.equal(e.visual.dataset.shot,'3');
  assert.equal(e['stage-label'].textContent,'04 / Behind the mix');
}
const timed=setup(349,305,false);
timed.tick(16);
timed.entries['skip-entry'].focus();
timed.tick(2400);
assert.equal(timed.active(),timed.entries.play,'natural completion also preserves focus');
const untouched=setup(349,305,false);
untouched.tick(16);
untouched.entries['replay-entry'].focus();
untouched.tick(2400);
assert.equal(untouched.active(),untouched.entries['replay-entry'],'do not take focus from other controls');
const reduced=setup(349,305,true);
reduced.tick(16);
assert.equal(reduced.entries['skip-entry'].hidden,true);
assert.equal(reduced.entries['replay-entry'].hidden,true);
reduced.window.VanishRoom.update(clip,9000,1,true);
reduced.tick(32);
assert.equal(reduced.entries.visual.dataset.shot,'2');
assert.equal(reduced.pending(),0,'reduced motion must not sustain an animation loop');
console.log('PASS: shipped room bundle projects finite 3D coordinates at 3 widths; intro, replay, skip, mono, proof, and reduced-motion camera states behave correctly in the simulated canvas.');

