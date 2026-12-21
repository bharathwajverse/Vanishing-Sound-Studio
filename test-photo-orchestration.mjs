import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import Vanish from './core.js';
import {pickHeldPair} from './held-pair.mjs';
import {createAdmissionGate} from './admission.js';
const source=fs.readFileSync('press-entry.js','utf8'),script=source.replace(/^import .*;$/gm,'');
const flush=async()=>{await Promise.resolve();await Promise.resolve();};
function setup({reduced=false,hash=''}={}){
 const all=new Map(),frames=new Map(),timers=new Map(),listeners={},clockListeners=new Set();
 let now=0,raf=0,tid=0,scroll=0,finish,readyResolve,phase=0,delay=0,frozen=null,starts=[];
 const phases=[],updates=[],places=[],statusHistory=[],exactRequests=[];
 function el(id){if(!all.has(id))all.set(id,{id,dataset:{},style:{setProperty(){}},attrs:{},handlers:{},hidden:false,value:({preset:'opposite',volume:'45',left:'.6',right:'-.6','null-a':'.6'})[id]??'',
   getBoundingClientRect(){return {top:(id==='proof'?1640:0)-scroll,height:100};},get offsetHeight(){return id==='visual'?2460:820;},
   addEventListener(type,cb){(this.handlers[type]??=[]).push(cb);},removeAttribute(k){delete this.attrs[k];if(k==='data-admission')delete this.dataset.admission;},
   getAttribute(k){return this.attrs[k];},setAttribute(k,v){this.attrs[k]=String(v);},querySelector(s){return el(id+' '+s);},focus(){},scrollIntoView(){scroll=1640;},click(){this.handlers.click?.forEach(fn=>fn({target:this}));},animate(){return {cancel(){}};}
 });return all.get(id);}
 const doc={getElementById:el,querySelectorAll:()=>[],querySelector:el,documentElement:el('html'),addEventListener(){},visibilityState:'visible'};
 const win={OpeningClock:{
  elapsed:t=>frozen===null?t-delay:frozen,isPaused:()=>frozen!==null,subscribe(fn){clockListeners.add(fn);return ()=>clockListeners.delete(fn);}
 }};
 const photo={ready:new Promise(r=>readyResolve=r),place:p=>places.push(p),update:(...args)=>updates.push(args),reset(){},refresh(){},setEntryProgress(p){phase=p;phases.push(p);},setExact(v){exactRequests.push(v);},inspect(){return {phase};}};
 const stubAdmission=opts=>{
  if(reduced||(!opts.force&&hash)){opts.onDone();finish=()=>{};return;}
  let cancel=()=>{},ended=false;
  finish=()=>{if(ended)return;ended=true;cancel();opts.onDone();};
  cancel=opts.waitForReady(mode=>{if(ended)return;starts.push(mode);if(mode==='photo'){delay=0;frozen=null;}opts.onStart(mode);if(mode==='unavailable')finish();});
 };
 const sandbox={document:doc,window:win,Vanish,pickHeldPair,
  createAdmissionGate:options=>createAdmissionGate({...options,schedule:(f,d)=>{timers.set(++tid,{f,d});return tid;},unschedule:i=>timers.delete(i)}),
  mountApprovedHero:()=>photo,mountAdmission:stubAdmission,createEntryCue:()=>({cancel(){},play(){}}),
  matchMedia:()=>({matches:reduced,addEventListener(){}}),performance:{now:()=>now},setTimeout:(f,d)=>{timers.set(++tid,{f,d});return tid;},clearTimeout:id=>timers.delete(id),
  addEventListener:(k,f)=>{listeners[k]=f;},requestAnimationFrame:f=>{frames.set(++raf,f);return raf;},cancelAnimationFrame:id=>frames.delete(id),
  ResizeObserver:class{observe(){}},location:{search:'?scene=photo',hash},URLSearchParams,innerHeight:820,get scrollY(){return scroll;},scrollTo({top}){scroll=top;listeners.scroll?.();},console};
 vm.runInNewContext(script,sandbox);
 return {win,el,frames,timers,starts,phases,updates,places,exactRequests,ready:readyResolve,skip:()=>finish(),get phase(){return phase;},tick(t){now=t;const batch=[...frames.values()];frames.clear();for(const f of batch)f(t);},
 pause(t){now=t;frozen=t-delay;for(const f of clockListeners)f();},resume(t){now=t;delay=t-frozen;frozen=null;for(const f of clockListeners)f();},
 get renderer(){return win.VanishRoom.inspect().status;}};
}
const cold=setup();
assert.equal(cold.renderer,'loading');
assert.equal(cold.phase,0);
cold.tick(300);assert.equal(cold.starts.length,0);
cold.ready(true);await flush();
assert.deepEqual(cold.starts,['photo']);assert.equal(cold.renderer,'photo');
cold.tick(2000);assert.ok(cold.phase>.45&&cold.phase<.55);
cold.pause(2000);const paused=cold.phase;cold.tick(2500);assert.equal(cold.phase,paused);
cold.resume(2700);cold.tick(3040);assert.ok(cold.phase>paused);
cold.skip();assert.equal(cold.phase,1);assert.equal(cold.places.at(-1),0,'leaving intro applies current main placement even at scroll zero');
cold.el('scope-view').click();assert.equal(cold.el('scope-view').getAttribute('aria-pressed'),'true');assert.equal(cold.el('scope-view-label').textContent,'20 ms · ±1 FS');assert.equal(cold.el('scope-view-action').textContent,'Show silk waves');
cold.el('scope-view').click();assert.deepEqual(cold.exactRequests,[true,false]);assert.equal(cold.el('scope-view-label').textContent,'VISUALIZER · NOT PCM');
const clip=Vanish.clip('layered');cold.el('preset').value='layered';cold.win.VanishRoom.state(clip,96,1,true,'layered');
assert.equal(cold.win.VanishRoom.update(clip,96,1,true),false,'studio remains sole actual playback RAF owner');
const args=cold.updates.at(-1);assert.equal(args[0],clip);assert.equal(args[1],96);assert.equal(args[2],1);assert.equal(args[3],true);assert.ok(Number.isInteger(args[4]),'same held sample forwarded into photo screen');
const skip=setup();skip.skip();skip.ready(true);await flush();assert.equal(skip.renderer,'photo');assert.deepEqual(skip.starts,[]);assert.equal(skip.phase,1,'early skip never restarts after late decode');
const failed=setup();failed.ready(false);await flush();assert.equal(failed.renderer,'unavailable');assert.deepEqual(failed.starts,['unavailable']);assert.equal(failed.phase,1);
const slow=setup();const timer=[...slow.timers.values()].find(t=>t.d===16000);assert.ok(timer);timer.f();assert.equal(slow.renderer,'unavailable');assert.deepEqual(slow.starts,['unavailable']);slow.ready(true);await flush();assert.equal(slow.renderer,'photo');assert.deepEqual(slow.starts,['unavailable'],'late approved photo does not replay automatically');
const reduce=setup({reduced:true});reduce.ready(true);await flush();assert.equal(reduce.renderer,'photo');assert.equal(reduce.phase,1);assert.deepEqual(reduce.starts,[]);
const direct=setup({hash:'#proof'});direct.ready(true);await flush();assert.equal(direct.phase,1);assert.deepEqual(direct.starts,[]);
const html=fs.readFileSync('index.html','utf8'),audio=fs.readFileSync('studio.js','utf8');
assert.match(html,/<div class="world" id="world" aria-hidden="true"><\/div>/);
for(const banned of ['id="fallback"','id="fallbackSignals"','id="scene"','assets/control-room-wide.webp','assets/control-room-portrait.webp','assets/studio-documentary.jpg','PREPARING 3D'])assert.ok(!html.includes(banned),banned+' must not occur');
assert.ok(!source.includes('mountPressWorld'));assert.ok(!source.includes('editorial-world.js'));assert.ok(!audio.includes('getContext'));assert.match(source,/photoStage\.setEntryProgress/);
console.log('PASS photo-only runtime: exact approved stage readiness, pause/resume/skip/warm late decode, explicit unavailable, reduced motion and direct link, one audio RAF, held sample forwarding, no legacy equipment/canvas.');
