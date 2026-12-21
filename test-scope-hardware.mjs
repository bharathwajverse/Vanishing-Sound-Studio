import assert from 'node:assert/strict';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {readScopeMeter,mountScopeHardware} from './scope-hardware.mjs';
import {SCOPE_HOUSING_BOUNDS as B,SCOPE_GEOMETRY as G} from './precision-scope.mjs';
const L=Float32Array.from({length:1000},()=>.2),R=L.map(v=>-v),M=L.map(()=>0),clip={L,R,M};assert.equal(readScopeMeter(clip,500,true,true,1).rms,0);assert(Math.abs(readScopeMeter(clip,500,false,true,.5).rms-.1)<1e-6);assert.deepEqual(readScopeMeter(clip,500,false,false,1),{rms:0,peak:0});assert.equal(readScopeMeter(clip,500,false,true,0).peak,0);
const panel=new T.Group(),hardware=mountScopeHardware(T,RoundedBoxGeometry,panel);panel.updateMatrixWorld(true);const box=new T.Box3().setFromObject(panel);assert(box.min.x>=B.minX-.001&&box.max.x<=B.maxX+.001);assert(box.min.y>=B.minY-.001&&box.max.y<=B.maxY+.001);assert(box.min.z>=B.minZ-.001&&box.max.z<=B.maxZ+.001);
hardware.update(clip,500,false,true,1);assert(hardware.inspect().lamps.every(v=>v>0));assert(hardware.inspect().peakLamps.slice(0,3).every(v=>v>0));hardware.update(clip,500,true,true,1);assert(hardware.inspect().lamps.every(v=>v===0)&&hardware.inspect().peakLamps.every(v=>v===0));hardware.update(clip,500,false,false,1);assert(hardware.inspect().lamps.every(v=>v===0)&&hardware.inspect().peakLamps.every(v=>v===0));assert(G.z>.381);hardware.dispose();
console.log('PASS exact 10ms actual selected-output RMS/peak, muted/paused/zero lamps, geometry bounds and visible inset display.');
