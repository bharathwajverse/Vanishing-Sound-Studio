import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createPhotoScope,photoScopeProbes,photoScopeSvgFrame,PHOTO_SCOPE_LAYOUT} from './photo-scope.mjs';
import {WINDOW_SAMPLES} from './precision-scope.mjs';
const require=createRequire(import.meta.url),Vanish=require('./core.js');
let labels=[],strokes=[],path=[],arcs=0;
const ctx={clearRect(){},createLinearGradient(){return{addColorStop(){}}},fillRect(){},fill(){},closePath(){},arc(){arcs++},fillText(t){labels.push(t)},beginPath(){path=[]},moveTo(x,y){path.push([x,y])},lineTo(x,y){path.push([x,y])},stroke(){strokes.push({points:[...path],alpha:this.globalAlpha??1})}};
const scope=createPhotoScope(ctx),opp=Vanish.clip('opposite'),layered=Vanish.clip('layered'),same=Vanish.clip('same');
assert.ok(scope.update({mode:'ambient',now:100}));assert.ok(labels.includes('AMBIENT SIGNAL STUDY · NO AUDIO'));assert.ok(!labels.some(t=>t.includes('±1 FS')));assert.equal(arcs,0);
labels=[];arcs=0;strokes=[];
assert.ok(scope.update({clip:opp,index:2000,mode:'reactive',playing:true,now:101}));assert.equal(scope.inspect().mode,'reactive');assert.ok(labels.includes('AUDIO-REACTIVE VISUALIZER · NOT PCM'));assert.equal(scope.inspect().probes,null);assert.equal(arcs,0);assert.equal(scope.inspect().gains[2],0);assert.ok(scope.inspect().gains[0]>.55);
const frozen=scope.inspect().gains;
assert.ok(scope.update({clip:opp,index:2000,mode:'reactive',playing:false,now:102}));assert.deepEqual(scope.inspect().gains,frozen);
for(const clip of [layered,same]){assert.ok(scope.update({clip,index:2000,mode:'reactive',playing:true,now:103}));assert.ok(scope.inspect().gains.every(v=>v>0));}
assert.equal(scope.inspect().gains[0],scope.inspect().gains[1]);assert.equal(scope.inspect().gains[1],scope.inspect().gains[2]);
labels=[];strokes=[];arcs=0;
assert.ok(scope.update({clip:opp,index:2000,mode:'measured',mono:true,playing:true,heldIndex:1990,now:104}));assert.equal(scope.inspect().mode,'measured');assert.ok(labels.includes('ALIGNED PCM · 20 ms · ±1 FS'));assert.ok(arcs>=3);
const traces=strokes.filter(s=>s.points.length===WINDOW_SAMPLES&&s.alpha===1);
assert.equal(traces.length,3);
for(let ch=0;ch<3;ch++){const source=opp[['L','R','M'][ch]],n=source.length;for(let i=0;i<WINDOW_SAMPLES;i++){const k=((2000-WINDOW_SAMPLES+1+i)%n+n)%n;assert.equal(traces[ch].points[i][0],PHOTO_SCOPE_LAYOUT.left+(PHOTO_SCOPE_LAYOUT.right-PHOTO_SCOPE_LAYOUT.left)*i/(WINDOW_SAMPLES-1));assert.equal(traces[ch].points[i][1],PHOTO_SCOPE_LAYOUT.lanes[ch]-PHOTO_SCOPE_LAYOUT.amp*source[k]);}}
assert.equal(scope.inspect().probes.held[0].index,1990);assert.equal(scope.inspect().probes.live[2].value,0);
assert.equal(photoScopeProbes(opp,2000,1).held,null);
for(const clip of [opp,layered,same]){
 for(const mode of ['ambient','reactive','measured']){
  const frame=photoScopeSvgFrame({clip,index:2000,mode,playing:true});
  assert.equal(frame.lanes.length,3);
  if(mode==='measured')assert.ok(frame.lanes.every(l=>l.core.match(/[ML]/g).length===WINDOW_SAMPLES));
  else assert.equal(frame.probes,null);
  if(clip===opp&&mode!=='ambient'){assert.equal(frame.lanes[2].outline,'');assert.ok(frame.lanes[2].core.match(/[ML][\d.]+ 180\.00/g).length>200);}
 }
}
assert.equal(photoScopeSvgFrame({clip:opp,index:2000,mode:'reactive',mono:true}).mode,'reactive');
const reactiveMono=photoScopeSvgFrame({clip:opp,index:2000,mode:'reactive',mono:true});assert.equal(reactiveMono.lanes[2].outline,'');assert.equal(reactiveMono.gains[2],0);assert.equal(photoScopeSvgFrame({clip:opp,index:2000,mode:'ambient',mono:true}).mode,'reactive');
scope.reset();assert.equal(scope.inspect(),null);
console.log('PASS persistent photo scope: ambient/reactive/measured modes, truthful labels, exact aligned 960 centerline, held sample mapping, flat zero, same RMS, pause hold, SVG compatibility and reactive Mono zero and explicit exact view.');
