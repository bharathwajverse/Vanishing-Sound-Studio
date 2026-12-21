import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import Vanish from './core.js';
import {pickHeldPair} from './held-pair.mjs';
import {createAdmissionGate} from './admission.js';

// Exercise the real controller and renderer-facing state in an isolated DOM harness.
// Actual layout and hardware playback require separate browser/device tests.
const all = new Map();
const win = {};
let raf=0, phase=0;
const frames=new Map();
function tickFrame(){const batch=[...frames.values()];frames.clear();batch.forEach(fn=>fn(0));}
const viewport=820;
function el(id){
 if(!all.has(id))all.set(id,{
  id, dataset:{},style:{setProperty(){}},attrs:{},handlers:{},hidden:false,
  value:({preset:'opposite',volume:'45',left:'.6',right:'-.6','null-a':'.6'})[id]??'',
  getBoundingClientRect(){return {top:(id==='proof'?1640:0)-phase*1640,height:100};},
  get offsetHeight(){return id==='visual'?2460:820;},
  addEventListener(type,cb){(this.handlers[type]??=[]).push(cb);},
  removeAttribute(k){delete this.attrs[k];},getAttribute(k){return this.attrs[k];},setAttribute(k,v){this.attrs[k]=String(v);},
  querySelector(s){return el(id+' '+s);},focus(){},scrollIntoView(){phase=1;},
  click(){this.handlers.click?.forEach(fn=>fn({target:this}));},
  animate(){return {cancel(){}};}
 });
 return all.get(id);
}
const listenerMap = {};
const reduce={matches:true,addEventListener(){}};
const state={
 document:{getElementById:el,querySelectorAll:()=>[],querySelector:el,documentElement:el('html'),addEventListener(){},visibilityState:'visible'},
 window:win, Vanish, pickHeldPair, createAdmissionGate, mountApprovedHero:()=>({ready:Promise.resolve(true),place(){},update(){},reset(){},refresh(){},setEntryProgress(){},inspect(){return {available:true};}}),
 mountExperienceInteraction:()=>({refresh(){}}),mountAdmission:({onDone})=>onDone(),createEntryCue:()=>({cancel(){},play(){}}),
 svgTrace:()=>'',matchMedia:()=>reduce,performance:{now:()=>0},setTimeout:()=>0,clearTimeout(){},
 addEventListener:(k,f)=>{listenerMap[k]=f},requestAnimationFrame:fn=>{frames.set(++raf,fn);return raf;},cancelAnimationFrame:id=>frames.delete(id),
 ResizeObserver:class{observe(){}},location:{search:'?scene=photo'},URLSearchParams,innerHeight:viewport,
 get scrollY(){return phase*1640;},scrollTo({top}){phase=top/1640;listenerMap.scroll();},console
};
vm.runInNewContext(fs.readFileSync(process.env.PROOF_SOURCE || 'press-entry.js','utf8').replace(/^import .*;$/gm,''), state);
tickFrame(); // Allow initial deferred layout measurement to complete.
const set=(kind,i,m,p=false,c=Vanish.clip(kind))=>{el('preset').value=kind;if(win.VanishRoom.state)win.VanishRoom.state(c,i,m,p,kind);else win.VanishRoom.update(c,i,m,p);return c;};
const eq=()=>['eqL','eqR','eqOut'].map(k=>el(k).textContent).join(' ');
const fmt=v=>(Math.abs(v)<.0005?0:v).toFixed(3);
function pairExpected(c,i,w){let pair=pickHeldPair(c,i,w);return [pair.l,pair.r,pair.average].map(fmt).join(' ');}
const fixture=Vanish.clip('layered'), index157=fixture.M.findIndex(v=>v.toFixed(3)==='0.157');assert(index157>=0,'find a genuine 0.157 legacy sample');
let c=set('layered',index157,1,false,fixture);
assert.equal(eq(),pairExpected(c,index157,0),'regression: original default proof must not replace frozen recording sample');
assert.match(el('proof-source').textContent,/Bass \+ melody \/ Raw MONO \/ Frozen sample #/);
assert.equal(['carry-l','carry-r','carry-m'].map(k=>el(k).textContent).join(' '),eq(),'carryover rail matches the captured equation');
assert.equal(el('proof-carry').hidden,false);
const bridgePair=pickHeldPair(c,index157,0),bridgeScale=Math.max(.05,Math.abs(bridgePair.l),Math.abs(bridgePair.r),Math.abs(bridgePair.average));
for(const [id,v] of [['proof-point-l',bridgePair.l],['proof-point-r',bridgePair.r],['proof-point-m',bridgePair.average]])assert.equal(+el(id).attrs.cy,75-49*v/bridgeScale,'bridge uses full precision captured value');
assert.match(el('proof-wire-m').attrs.d,/^M448 .*H608$/);
const carried=el('carry-m').textContent;assert.equal(carried,'0.157','actual 0.157 held average survives transfer');
assert.equal(el('rms-label').textContent,'SELECTED MONO RMS');
el('left').value='.15';el('left').handlers.input[0]();
assert.match(el('proof-source').textContent,/Your example/);
const edited=eq();win.VanishRoom.update(c,2000,1,false);
assert.equal(eq(),edited,'manual edits survive drawing');assert.equal(el('carry-m').textContent,carried,'manual proof examples do not modify the recording carryover');
el('capture-sample').click();assert.equal(eq(),pairExpected(c,index157,0));
win.VanishRoom.update(c,1000,1,false);
el('capture-now').click();assert.equal(eq(),pairExpected(c,1000,0));
assert.match(el('proof-source').textContent,/Captured at the playhead/);
phase=1;listenerMap.scroll();tickFrame();
assert.match(el('chapter-title').innerHTML,/shared/);
win.VanishRoom.state(c,1100,0,false,'layered');
assert.equal(eq(),pairExpected(c,1000,0),'same recording mode changes keep held sample');
assert.equal(el('advance span').textContent,'Compare this recording');
assert.equal(el('rms-label').textContent,'THIS SONG AVERAGE RMS');
assert.match(el('chapter-story').textContent,/different song/);
c=set('same',4100,0,false);
assert.match(el('proof-source').textContent,/Mathematical example/);
assert.equal(el('capture-sample').disabled,true);
assert.equal(el('held-pair').hidden,true);assert.equal(el('proof-carry').hidden,true);
win.VanishRoom.state(c,4100,1,true,'same');
assert.match(el('chapter-title').innerHTML,/shared/);
assert.equal(eq(),pairExpected(c,4100,0));
c=set('opposite',4100,1,false);assert.equal(eq(),pairExpected(c,4100,0));assert.equal(el('eqOut').textContent,'0.000');
assert.match(el('chapter-title').innerHTML,/shared/);
const leading={L:Float32Array.from([0,.4,.2]),R:Float32Array.from([0,-.4,-.2]),M:Float32Array.from([0,0,0]),rms:0,title:'Prepared leading silence',recordingId:'test',prepared:true,sampleRate:48000};
win.VanishRoom.state(leading,0,1,true,'opposite');assert.equal(el('held-pair').hidden,true);assert.match(el('proof-source').textContent,/Waiting for a nonzero input/);win.VanishRoom.update(leading,1,1,true);assert.equal(el('held-pair').hidden,false);assert.equal(eq(),'0.400 -0.400 0.000');assert.equal(+el('proof-point-m').attrs.cy,75);assert.equal(+el('proof-point-l').attrs.cy + +el('proof-point-r').attrs.cy,150);assert.match(el('proof-source').textContent,/sample #1/);
console.log('PASS: automatic exact proof transfer; manual edit/restore; Capture now; all clip changes; distinct outcomes; stereo prediction; paused status.');
