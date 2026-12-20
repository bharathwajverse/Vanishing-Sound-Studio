import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
let path;
try{path=require.resolve('three')}catch{
  path=process.env.THREE_TEST_MODULE;
}
assert.ok(path,'Install pinned dependencies or supply THREE_TEST_MODULE');
const T=await import(new URL('file://'+path).href);
const esbuild=require('esbuild');
const src=esbuild.buildSync({entryPoints:['press-world.js'],bundle:true,platform:'node',format:'esm',write:false,logLevel:'silent'}).outputFiles[0].text;
const {pressPose,pressEntrance,pressSample,ribbonPosition,OUTPUT_BED,mountPressWorld,bassMotion}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const clip={L:Float32Array.from({length:2048},(_,i)=>.6*Math.sin(i*.17)),R:Float32Array.from({length:2048},(_,i)=>-.6*Math.sin(i*.17)),M:new Float32Array(2048)};
for(const mode of [0,1])for(const mobile of [false,true]){
  let last;
  for(let j=0;j<=1000;j++){
    const p=pressPose(j/1000,mode,mobile);
    assert.ok([...p.position,...p.aim,p.fov].every(Number.isFinite));
    assert.ok(p.fov>30&&p.fov<70);
    if(last)assert.ok(Math.hypot(...p.position.map((v,i)=>v-last.position[i]))<.15,'no pose teleport');
    last=p;
  }
}
for(const [w,h] of [[1440,900],[390,844],[768,1024]]){
  const mobile=w/h<1.17,camera=new T.PerspectiveCamera(42,w/h,.05,78);
  for(const p of [0,.24,.48,.61,.77,1]){
    const q=pressPose(p,0,mobile);
    camera.position.set(...q.position);camera.lookAt(...q.aim);camera.fov=q.fov;
    camera.setViewOffset(w,h,mobile?0:-w*.14*(1-Math.min(1,Math.max(0,(p-.1)/.38))),0,w,h);
    camera.updateMatrixWorld();
    const focal=new T.Vector3(...q.aim).project(camera);
    assert.ok(Math.abs(focal.x)<.8&&Math.abs(focal.y)<.8);
  }
}
const sampleIndex=27;
let L=0,R=0,M=0;
for(let i=0;i<=96;i++){
  const u=i/96, triplet=['L','R','M'].map(c=>pressSample(clip,c,sampleIndex,u));
  L+=triplet[0]**2;R+=triplet[1]**2;M+=triplet[2]**2;
  assert.equal(triplet[0],-triplet[1]);
  assert.equal(ribbonPosition(clip,'M',sampleIndex,u,.5,1)[1],OUTPUT_BED,'zero should be a perfectly flat surface');
}
assert.ok(L>0&&R>0&&M===0);
const stereo=ribbonPosition(clip,'R',sampleIndex,1,.5,0)[0]-ribbonPosition(clip,'L',sampleIndex,1,.5,0)[0];
const mono=ribbonPosition(clip,'R',sampleIndex,1,.5,1)[0]-ribbonPosition(clip,'L',sampleIndex,1,.5,1)[0];
assert.ok(mono<stereo*.35,'spatial width truly collapses');
assert.ok(stereo>3);
assert.equal(mountPressWorld(null),null);
console.log('PASS: camera motion sampled at 1,001 states per mode/viewport, viewport projection, exact PCM parity, planar silence, dimensional collapse, absent renderer fallback.');

assert.ok(pressEntrance(0).x>1 && pressEntrance(740).x<pressEntrance(0).x);
assert.ok(pressEntrance(700).y>.2 && pressEntrance(700).light<1);
assert.ok(Object.values(pressEntrance(2000)).every(v=>Math.abs(v)<1e-8));
console.log('PASS: opening has a real lateral/vertical camera and key-light sweep, plus a settled rest pose.');

assert.equal(bassMotion(clip,"M",1000),0); assert.ok(Math.abs(bassMotion(clip,"L",1000))<=.6);
for (const name of ['opposite','layered','same']){
  const audio=require('./core.js').clip(name);
  for(let frame=0;frame<48000;frame+=431)
    for(let j=0;j<96;j++)
      assert.ok(ribbonPosition(audio,'M',frame,j/95,.5,1)[1]>-1.49,'output always clears the engraved bed');
}
const camera=new T.PerspectiveCamera(42,390/844,.05,78);
for(const p of [.66,.77,1]){
  const pose=pressPose(p,p===1?1:0,true);
  camera.position.set(...pose.position); camera.lookAt(...pose.aim);camera.fov=pose.fov;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  for(const c of ['L','R'])for(const u of [.43,.82]){
     const v=new T.Vector3(...ribbonPosition(null,c,0,u,.5,p===1?1:0)).project(camera);
     assert.ok(Math.abs(v.x)<.97 && Math.abs(v.y)<.97,c+' centreline within portrait chamber viewport p='+p);
  }
}
console.log('PASS: zero driver motion for opposite mono, edge-safe portrait centreline, and exact output stays above the clamped bed for all original presets.');

const {addRealisticDriver}=await import('./realistic-driver.mjs');const d=addRealisticDriver(T,{radius:4.3});const before=d.group.scale.clone();d.update(.6,.04,true);assert.ok(d.inspect().axialDisplacement>0);d.update(-.6,.04,true);d.update(-.6,.04,true);assert.ok(d.inspect().axialDisplacement<0);d.update(.6,.04,false);assert.equal(d.inspect().axialDisplacement,0);assert.ok(d.group.scale.equals(before));d.dispose();console.log('PASS: driver movement is axial, reduced-motion zero, fixed outer scale.');
