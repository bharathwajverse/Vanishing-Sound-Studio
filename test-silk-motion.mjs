import assert from 'node:assert/strict';
import {routePoint,branchPoint,routeSignal,mountPhotoSignalRoute,ROUTE_ANCHORS} from './photo-signal-route.mjs';
import {audioRibbonSamples,flowingRibbonShape} from './ribbon-math.mjs';
const L=new Float32Array(12000).fill(.25),R=L.map(v=>-v),M=L.map(()=>0),clip={L,R,M,linear:true};
for(const phase of [0,.3,2,39.99,40,250])for(const activity of [0,.05,.5,1]){
 const opts={phase,activity};
 for(const f of [-1,0,1]){assert.deepEqual(routePoint(0,f,opts),ROUTE_ANCHORS.speaker);assert.deepEqual(routePoint(1,f,opts),ROUTE_ANCHORS.monitor);for(let lane=0;lane<3;lane++){assert.deepEqual(branchPoint(lane,0,f,opts),ROUTE_ANCHORS.monitor);assert.deepEqual(branchPoint(lane,1,f,opts),ROUTE_ANCHORS.lanes[lane]);}}
 if(!activity)assert.deepEqual(routePoint(.65,-1,opts),routePoint(.65,1,opts));
}
assert(routeSignal(clip,8000,1,false).activity>0);const quiet={L:L.map(v=>v*.16),R:R.map(v=>v*.16),M};const quietSignal=routeSignal(quiet,8000,1,false);assert(quietSignal.activity>.65);const maxSpread=spec=>Math.max(...Array.from({length:22},(_,i)=>{const u=.43+i*.025;return Math.abs(routePoint(u,1,spec)[1]-routePoint(u,-1,spec)[1])}));assert(maxSpread(quietSignal)>20,'ordinary quiet music retains a visible silk lobe');assert.equal(routeSignal(clip,8000,1,true).activity,0);
assert.notDeepEqual(routePoint(.67,1,{phase:0}),routePoint(.67,1,{phase:.4}));
const ambient=routeSignal(null,0,1);assert(maxSpread(ambient)>24,'wide ambient lobe in the open cabinet gap');assert(routePoint(.15,1,ambient)[1]-routePoint(.15,-1,ambient)[1]<3,'fine speaker neck');
const a=flowingRibbonShape(0,3.99),b=flowingRibbonShape(0,4.01);
assert(a.data.some((v,i)=>v!==b.data[i]));assert(Math.max(...a.data.map((v,i)=>Math.abs(v-b.data[i])))<.05,'no modulo jump in wave shape');
const live=audioRibbonSamples(0,clip,8000),silent=audioRibbonSamples(2,clip,8000);
assert(live.widths.some(v=>v>.08));assert(silent.data.every(v=>v===0)&&silent.widths.every(v=>v===0));
assert.deepEqual(audioRibbonSamples(0,clip,8000),live);
const make=(name,attrs={})=>({name,attrs:{...attrs},children:[],append(...c){this.children.push(...c)},setAttribute(k,v){this.attrs[k]=String(v)},remove(){this.removed=true}});
const svg=make('svg'),defs=make('defs'),route=mountPhotoSignalRoute(make,svg,defs);
route.update({progress:0,clip,index:8000});assert.equal(route.inspect().visible,false);
route.update({progress:.5,clip,index:6400});const initial=route.inspect(),path=svg.children[0].children[0].children[0].attrs.d;
route.update({progress:.5,clip,index:8000});assert.notEqual(svg.children[0].children[0].children[0].attrs.d,path);assert.equal(route.inspect().signal.sampled,true);
route.update({progress:.5,clip,index:6400});assert.deepEqual(route.inspect(),initial);
route.update({progress:.5,clip,index:6400,mono:true});assert.equal(route.inspect().signal.activity,0);
route.dispose();assert(defs.children.every(x=>x.removed));
console.log('PASS continuous silk geometry, interconnected satin contours, exact fixed source and destination, zero-energy flattening, clock-driven motion and deterministic reverse.');
