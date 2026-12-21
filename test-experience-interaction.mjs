import assert from 'node:assert/strict';
import {mountExperienceInteraction,magneticOffset,CONTROL} from './experience-interaction.mjs';
class Target {
 constructor(){this.handlers={};}
 addEventListener(k,fn){(this.handlers[k]??=new Set()).add(fn);}
 removeEventListener(k,fn){this.handlers[k]?.delete(fn);}
 emit(k,e={}){for(const fn of this.handlers[k]||[])fn(e);}
}
class Element extends Target {
 constructor(type='div'){super();this.type=type;this.style={};this.dataset={};this.children=[];this.attrs={};}
 appendChild(e){this.children.push(e);e.parent=this;}
 remove(){this.parent.children=this.parent.children.filter(e=>e!==this);}
 setAttribute(k,v){this.attrs[k]=v;}
 closest(s){if(s===CONTROL)return this.type==='button'?this:null;return this.type==='input'?this:null;}
 matches(){return false;}
 getBoundingClientRect(){return {left:0,top:0,width:120,height:40};}
 animate(keyframes,options){this.animation={keyframes,options,canceled:false,finished:new Promise(()=>{}),cancel(){this.canceled=true;}};return this.animation;}
}
const doc=new Target(),win=new Target();
doc.body=new Element();const proof=new Element(),button=new Element('button'),input=new Element('input');
doc.createElement=t=>new Element(t);doc.querySelectorAll=()=>[proof];let hit=button;doc.elementFromPoint=()=>hit;
const fine=new Target(),reduce=new Target();fine.matches=true;reduce.matches=false;win.matchMedia=s=>s.includes('reduce')?reduce:fine;
let id=0;const frames=new Map(),timers=new Map();
win.requestAnimationFrame=fn=>{frames.set(++id,fn);return id;};win.cancelAnimationFrame=id=>frames.delete(id);
win.setTimeout=fn=>{timers.set(++id,fn);return id;};win.clearTimeout=id=>timers.delete(id);
let obs;win.IntersectionObserver=class{constructor(cb){this.cb=cb;obs=this;}observe(n){this.observed=n;}unobserve(n){this.unobserved=n;}disconnect(){this.disconnected=true;}};
const flush=()=>{for(const [k,f] of [...frames]){frames.delete(k);f();}};
const api=mountExperienceInteraction({doc,win}),ring=doc.body.children[0];
assert.equal(ring.attrs['aria-hidden'],'true');assert.equal(obs.observed,proof);
assert.deepEqual(magneticOffset(1000,-1000,{left:0,top:0,width:1,height:2}),{x:-3,y:3});
doc.emit('pointermove',{pointerType:'mouse',buttons:0,clientX:10,clientY:20});
doc.emit('pointermove',{pointerType:'mouse',buttons:0,clientX:20,clientY:20});
assert.equal(frames.size,1);flush();
assert.equal(ring.dataset.visible,'true');assert.equal(ring.dataset.hover,'true');assert.equal(ring.style.transform,'translate3d(21.8px,20.0px,0)');assert.equal(frames.size,0);
// Admission removal and stationary mouse during scroll retain the same global ring.
hit=new Element();api.refresh();flush();assert.equal(ring.dataset.visible,'true');assert.equal(ring.dataset.hover,'false');assert.equal(ring.style.transform,'translate3d(20.0px,20.0px,0)');
const focusVisible={matches:()=>true};doc.emit('focusin',{target:focusVisible});assert.equal(ring.dataset.visible,'true');
 hit=button;doc.emit('scroll');doc.emit('scroll');assert.equal(frames.size,1);flush();assert.equal(ring.dataset.visible,'true');assert.equal(ring.dataset.hover,'true');
 doc.emit('pointermove',{pointerType:'mouse',buttons:1,clientX:22,clientY:25});assert.equal(ring.dataset.visible,'false');doc.emit('pointerup',{pointerType:'mouse',buttons:0,clientX:22,clientY:25});flush();assert.equal(ring.dataset.visible,'true');
hit=input;doc.emit('pointermove',{pointerType:'mouse',buttons:0,clientX:12,clientY:30});flush();assert.equal(ring.dataset.visible,'false');
hit=button;const click={target:button,isTrusted:true,detail:1,button:0,pointerType:'mouse',clientX:20,clientY:30};
doc.emit('click',{...click,isTrusted:false});doc.emit('click',{...click,detail:0});doc.emit('click',{...click,pointerType:'touch'});assert.equal(doc.body.children.length,1);
doc.emit('click',click);assert.equal(doc.body.children.length,2);const pulse=doc.body.children[1];assert.equal(pulse.style.left,'20px');pulse.emit('animationend');assert.equal(doc.body.children.length,1);assert.equal(timers.size,0);
doc.emit('pointermove',{pointerType:'mouse',buttons:0,clientX:10,clientY:20});doc.emit('keydown');assert.equal(frames.size,0);
obs.cb([{target:proof,isIntersecting:true}]);assert.equal(obs.unobserved,proof);assert.equal(proof.animation.keyframes[0].opacity,.74);
reduce.matches=true;reduce.emit('change');assert.equal(obs.disconnected,true);assert.equal(proof.animation.canceled,true);
doc.emit('pointermove',{pointerType:'mouse',buttons:0,clientX:10,clientY:20});doc.emit('click',click);assert.equal(frames.size,0);assert.equal(doc.body.children.length,1);
reduce.matches=false;reduce.emit('change');fine.matches=false;fine.emit('change');doc.emit('pointermove',{pointerType:'mouse',buttons:0,clientX:10,clientY:20});assert.equal(frames.size,0);
api.dispose();assert.equal(doc.body.children.length,0);assert.equal(doc.handlers.pointermove.size,0);assert.equal(doc.handlers.pointerup.size,0);assert.equal(doc.handlers.scroll.size,0);
console.log('PASS precise cursor: coalesced RAF, 3px magnet cap, native inputs untouched, trusted click only, reduced/coarse/keyboard gate and scroll persistence, proof reveals and cleanup');
