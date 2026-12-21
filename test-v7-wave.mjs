import assert from 'node:assert/strict';
import {waveFeatures,WAVE_VARIANTS,SELECTED_WAVE_VARIANT,foldProjection} from './wave-art-v7.mjs';
import {routePoint,branchPoint,ROUTE_ANCHORS,photoRouteState,mountPhotoSignalRoute,routeSignal} from './photo-signal-route.mjs';
import {audioRibbonSamples} from './ribbon-math.mjs';
import {createPhotoScope,photoScopeSvgFrame} from './photo-scope.mjs';
const n=12000,rate=48000;
const low=Float32Array.from({length:n},(_,i)=>.2*Math.sin(i*2*Math.PI*120/rate));
const high=Float32Array.from({length:n},(_,i)=>.2*Math.sin(i*2*Math.PI*5000/rate));
const zero=new Float32Array(n),minus=low.map(v=>-v),clip={L:low,R:minus,M:zero,linear:true,sampleRate:rate};
for(const v of WAVE_VARIANTS){
 for(const a of [0,.2,1])for(const phase of [0,.21,16.53,200]){
  for(const offset of [-1,0,1]){
   assert.deepEqual(routePoint(0,offset,{phase,activity:a,variant:v}),ROUTE_ANCHORS.speaker);
   assert.deepEqual(routePoint(1,offset,{phase,activity:a,variant:v}),ROUTE_ANCHORS.monitor);
   for(let i=0;i<3;i++){assert.deepEqual(branchPoint(i,0,offset,{phase,activity:a}),ROUTE_ANCHORS.monitor);assert.deepEqual(branchPoint(i,1,offset,{phase,activity:a}),ROUTE_ANCHORS.lanes[i]);}
  }
  if(!a)assert.deepEqual(routePoint(.7,1,{phase,activity:a,variant:v}),routePoint(.7,-1,{phase,activity:a,variant:v}));
 }
 const art=audioRibbonSamples(2,clip,8000,{variant:v});assert(art.silent&&art.gain===0&&art.data.every(x=>x===0)&&art.widths.every(x=>x===0));
 const frame=photoScopeSvgFrame({clip,index:8000,mode:'measured',mono:true});assert.equal(frame.lanes[2].outline,'');assert.equal(frame.lanes[2].core.match(/[ML]/g).length,960);
}
const ambient=routeSignal(null,0,.9),sampled=routeSignal(clip,8000,.9,false);
const spread=spec=>Math.max(...Array.from({length:21},(_,i)=>{const u=.4+i*.025;return Math.abs(routePoint(u,1,spec)[1]-routePoint(u,-1,spec)[1])}));
assert(spread(ambient)>1.15*spread({...ambient,sampled:true}));
assert(spread(ambient)<75,'single restrained satin lobe, not inflated visual energy');
assert.notEqual(Math.sign(routePoint(.46,1,ambient)[1]-routePoint(.46,-1,ambient)[1]),Math.sign(routePoint(.83,1,ambient)[1]-routePoint(.83,-1,ambient)[1]),'signed cloth edge turns and untwists');
assert.equal(spread({...sampled,activity:0}),0);
for(const f of [-1,0,1]){assert.deepEqual(routePoint(0,f,ambient),ROUTE_ANCHORS.speaker);assert.deepEqual(routePoint(1,f,ambient),ROUTE_ANCHORS.monitor);}
assert.equal(SELECTED_WAVE_VARIANT,'satin');
assert.notDeepEqual(foldProjection(.6,.5,2,33,'silk'),foldProjection(.6,.5,2,33,'volume'));
assert.notDeepEqual(foldProjection(.6,.5,2,33,'hybrid'),foldProjection(.6,.5,2,33,'volume'));
const lo=waveFeatures(low,8000,{linear:true}),hi=waveFeatures(high,8000,{linear:true}),silence=waveFeatures(zero,8000,{linear:true});
assert(lo.bass>hi.bass&&hi.brightness>lo.brightness);
assert(Math.abs(lo.rms-hi.rms)<.008);
assert.deepEqual(silence,{rms:0,attack:0,bass:0,brightness:0,segments:[0,0,0,0]});
assert.notDeepEqual(audioRibbonSamples(0,{...clip,L:low},8000).widths,audioRibbonSamples(0,{...clip,L:high},8000).widths);
const lowFirst=waveFeatures(low,0,{linear:true});assert.equal(lowFirst.rms,0);
assert.equal(photoRouteState(.08,{admitting:true,admissionScrub:.39}).visible,false);
assert(photoRouteState(.08,{admitting:true,admissionScrub:.5}).visible);
assert.deepEqual(photoRouteState(.08,{admitting:true,admissionScrub:1}),photoRouteState(.08));
assert.equal(photoRouteState(.08,{admitting:false,reduced:true}).visible,false);
const make=(name,attrs={})=>({name,attrs:{...attrs},children:[],append(...c){this.children.push(...c)},setAttribute(k,v){this.attrs[k]=String(v)},remove(){this.removed=true}});
const art=make('svg'),defs=make('defs'),route=mountPhotoSignalRoute(make,art,defs);
const projectPoint=(x,y)=>[x+12,y-8];
route.update({progress:.5,clip,index:8000,projectPoint,projectionKey:'a'});
const first=route.inspect(),d=art.children[0].children[0].children[0].attrs.d;
assert(d.startsWith('M447.00 520.00C')); // projected source at first vertex
assert.deepEqual(first.projectedAnchors.speaker,[447,520]);assert.deepEqual(first.projectedAnchors.monitor,[896,565]);
route.update({progress:.5,clip,index:8000,projectionKey:'identity'});assert(art.children[0].children[0].children[0].attrs.d.startsWith('M435.00 528.00'));
assert.equal(route.inspect().signal.activity,routeSignal(clip,8000,1,false).activity);
route.reset();assert.equal(route.inspect().visible,false);route.dispose();
const ctx={clearRect(){},createLinearGradient(){return{addColorStop(){}}},fillRect(){},fill(){},closePath(){},arc(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}};
const scope=createPhotoScope(ctx),changeL=Float32Array.from({length:n},(_,i)=>i<6000?.02:.24),changed={L:changeL,R:changeL,M:changeL,linear:true,sampleRate:rate};
scope.update({clip:changed,index:4500,mode:'reactive',playing:false,force:true});const soft=scope.inspect().gains[0];
scope.update({clip:changed,index:10500,mode:'reactive',playing:false,force:true});const loud=scope.inspect().gains[0];assert(loud>soft);
scope.update({clip:changed,index:10500,mode:'reactive',playing:false,force:true});assert.equal(scope.inspect().gains[0],loud);
console.log('PASS 5 geometric profiles; exact all endpoints and projected source/monitor; causal sound features; silence; scroll join; paused new-sample refresh.');
