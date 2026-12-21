import assert from 'node:assert/strict';
import * as T from 'three';
import {mountSampleBridge,bridgeOpacity,tracePoint} from './sample-bridge.mjs';
assert.equal(bridgeOpacity(.1),0);assert.equal(bridgeOpacity(.66),0);
assert.ok(bridgeOpacity(.39)>.98);
assert.ok(tracePoint(0,0,.25)[1]>tracePoint(0,0,0)[1]);
assert.equal(tracePoint(0,0,.25)[0],tracePoint(0,0,-.25)[0]);
assert.ok(tracePoint(0,959,0)[0]>tracePoint(0,0,0)[0]);
const scene=new T.Scene(),object=new T.Group(),panel=new T.Group();
scene.add(object,panel);panel.position.set(7.35,-.26,0);panel.scale.setScalar(.83);
const movingStack=new T.Group(),cap=new T.Mesh(new T.BoxGeometry(.03,.01,.03));cap.name='Thin_cellulose_dustcap';movingStack.add(cap);object.add(movingStack);
const b=mountSampleBridge(T,scene,object,panel);
const clip={L:Float32Array.from({length:1000},(_,i)=>Math.sin(i/30)*.2),R:Float32Array.from({length:1000},(_,i)=>-Math.sin(i/30)*.2)};
const ls=scene.children.filter(o=>o.isLine), snapshot=()=>ls.map(l=>[...l.geometry.attributes.position.array]);
b.update(clip,42,.18);const mark=scene.getObjectByName('Tracked physical dustcap landmark');assert(mark.visible);const before=mark.position.clone();movingStack.position.y+=.002;b.update(clip,42,.18);assert(Math.abs(mark.position.y-before.y-.002)<1e-9);
b.update(clip,42,.39);assert.equal(ls.every(l=>l.visible),true);
assert.ok(snapshot().flat().every(Number.isFinite));
const first=snapshot();b.update(clip,80,.5);b.update(clip,42,.39);assert.deepEqual(snapshot(),first);
b.update(clip,42,.53);
for(let ch=0;ch<2;ch++){
 const source=clip[ch===0?'L':'R'],attr=ls[ch].geometry.attributes.position;
 for(const i of [0,48,400,959]){
  const j=((42-959+i)%source.length+source.length)%source.length;
  const exact=new T.Vector3(...tracePoint(ch,i,source[j])).applyMatrix4(panel.matrixWorld);
  assert.ok(Math.abs(attr.getX(i)-exact.x)<1e-6);
  assert.ok(Math.abs(attr.getY(i)-exact.y)<1e-6);
  assert.ok(Math.abs(attr.getZ(i)-exact.z)<1e-6);
 }
}
b.update(clip,42,.53,{compact:true});
for(let ch=0;ch<2;ch++){
 const source=clip[ch===0?'L':'R'],attr=ls[ch].geometry.attributes.position;
 for(const i of [0,48,400,959]){
  const j=((42-959+i)%source.length+source.length)%source.length;
  const exact=new T.Vector3(...tracePoint(ch,i,source[j],true)).applyMatrix4(panel.matrixWorld);
  assert.ok(Math.abs(attr.getX(i)-exact.x)<1e-6);
  assert.ok(Math.abs(attr.getY(i)-exact.y)<1e-6);
  assert.ok(Math.abs(attr.getZ(i)-exact.z)<1e-6);
 }
}
b.update(clip,42,.39,{reduced:true});assert.equal(ls.every(l=>!l.visible),true);
b.update(clip,42,.72);assert.equal(ls.every(l=>!l.visible),true);
b.dispose();assert.equal(scene.children.filter(o=>o.isLine).length,0);assert.equal(scene.getObjectByName('Tracked physical dustcap landmark'),undefined);assert.equal(scene.getObjectByName('L measured PCM route'),undefined);
console.log('Sample bridge: real sample alignment, reverse replay, reduced motion and disposal passed');
