import assert from 'node:assert/strict';
import * as T from 'three';
import {mountSampleBridge,bridgeOpacity,handoffOpacity,tracePoint,silkPoint,SILK_SEGMENTS,SILK_ACROSS} from './sample-bridge.mjs';
assert.equal(bridgeOpacity(0),1);
assert.equal(bridgeOpacity(.63),0);
assert.equal(bridgeOpacity(.2,false),0);
assert.equal(bridgeOpacity(.2,true,true),0);assert.equal(bridgeOpacity(0,false,false,true,0),0);assert.ok(bridgeOpacity(0,false,false,true,1)>.5);assert.equal(bridgeOpacity(0,false,true,true,1),0);
assert.ok(tracePoint(0,0,.25)[1]>tracePoint(0,0,0)[1]);
assert.equal(tracePoint(0,0,.25)[0],tracePoint(0,0,-.25)[0]);
assert.ok(tracePoint(0,959,0)[0]>tracePoint(0,0,0)[0]);
const first=[0,-.23,.8],end=[1.6,-.55,-.3];
for(const v of [0,.5,1]){
 assert.deepEqual(silkPoint(first,end,0,v),first);
 const tip=silkPoint(first,end,1,v);assert.ok(tip.every((x,i)=>Math.abs(x-end[i])<1e-8));
}
const scene=new T.Scene(),object=new T.Group(),panel=new T.Group();scene.add(object,panel);panel.position.set(2.85,-.8854,-.55);panel.scale.setScalar(.42);
const stack=new T.Group(),cap=new T.Mesh(new T.BoxGeometry(.03,.01,.03));cap.name='Thin_cellulose_dustcap';stack.add(cap);object.add(stack);
const b=mountSampleBridge(T,scene,object,panel);
const clip={L:Float32Array.from({length:1000},(_,i)=>Math.sin(i/30)*.2),R:Float32Array.from({length:1000},(_,i)=>-Math.sin(i/30)*.2),M:new Float32Array(1000)};
const route=scene.getObjectByName('Illustrative single silk sound route (not PCM)'),snapshot=()=>Array.from(route.geometry.attributes.position.array);
assert.ok(route);
assert.equal(route.geometry.attributes.position.count,(SILK_SEGMENTS+1)*SILK_ACROSS);
assert.equal(scene.children.filter(o=>o.isLine).length,0);assert.equal(panel.children.filter(o=>o.name.includes('measured in-screen handoff')).length,3);
b.update(clip,42,0);assert.equal(route.visible,false,'silent non-ambient mode must not simulate sound');
b.update(clip,42,0,{ambient:true,entryProgress:1});assert.ok(route.visible);const ambient=snapshot();b.update(clip,84,0,{ambient:true,entryProgress:1});assert.deepEqual(snapshot(),ambient,'hero guide has no audio-independent motion while paused');
b.update(clip,42,0,{playing:true});assert.equal(route.visible,true);
assert.equal(b.inspect().meshCount,1);assert.equal(b.inspect().illustrative,true);
assert.ok(snapshot().every(Number.isFinite));
const before=snapshot(),state=b.inspect(),target=new T.Vector3(...tracePoint(1,0,0)).applyMatrix4(panel.matrixWorld);
assert.ok(state.end.every((x,i)=>Math.abs(x-target.toArray()[i])<1e-9),'route fades at physical measuring face');
assert.match(route.material.fragmentShader,/1\.0-smoothstep\(\.68,\.96,u\)/,'fade before screen');
stack.position.y+=.002;b.update(clip,42,0,{playing:true});assert.ok(b.inspect().start[1]-state.start[1]>.0019);
stack.position.y-=.002;b.update(clip,80,.3,{playing:true});b.update(clip,42,0,{playing:true});assert.deepEqual(snapshot(),before,'reversible deterministic path');
b.update(clip,449,.25,{playing:true});assert.deepEqual(b.inspect().inScreenHandoff,[true,true,false],'cancelled M retains a flat zero trace with no decorative highlight');
const layered={L:Float32Array.from(clip.L,v=>v+.1),R:Float32Array.from(clip.R,v=>v+.1),M:Float32Array.from(clip.M,()=>.1)};
b.update(layered,449,.25,{playing:true});assert.ok(b.inspect().inScreenHandoff.every(Boolean),'all three nonzero measured lanes receive the travelling handoff');
for(let ch=0;ch<3;ch++){const lane=panel.children.find(o=>o.name===['L','R','M'][ch]+' measured in-screen handoff highlight'),attr=lane.geometry.attributes.position,idx=(449-959+1000)%1000,val=layered[['L','R','M'][ch]][idx],actual=tracePoint(ch,0,val);
 assert.ok(Math.abs(attr.getX(0)-actual[0])<1e-6);assert.ok(Math.abs((attr.getY(0)+attr.getY(1))*.5-actual[1])<1e-6);
}
b.update(clip,42,0,{playing:true});
const phase0=b.inspect().phase;
b.update(clip,900,0,{ambient:true,entryProgress:1});assert.equal(b.inspect().phase,phase0,'paused hero freezes last travelling phase');assert.ok(!b.inspect().inScreenHandoff.some(Boolean));b.update(clip,42,0,{playing:true});
b.update(clip,1042,0,{playing:true});assert.deepEqual(snapshot(),before);assert.equal(b.inspect().phase,phase0,'looped playback changes no geometry discontinuity');
for(const [p,options] of [[.7,{playing:true}],[.3,{playing:false}],[.3,{playing:true,reduced:true}]]){b.update(clip,42,p,options);assert.equal(route.visible,false);}
b.dispose();assert.equal(scene.getObjectByName('Illustrative single silk sound route (not PCM)'),undefined);assert.equal(panel.children.filter(o=>o.name.includes('measured in-screen handoff')).length,0);
console.log('PASS one directional silk mesh, physical anchor/target, deterministic phase/loop/reverse, silence/pause/reduced/bench visibility, measured trace mapping unchanged and disposal.');
