import assert from 'node:assert/strict';
import {sampleWindow} from './precision-scope.mjs';
import {rollingRibbonRms} from './ribbon-math.mjs';
import {pickHeldPair} from './held-pair.mjs';
import {photoScopeProbes} from './photo-scope.mjs';
import {readScopeMeter} from './scope-hardware.mjs';
const L=Float32Array.from([.2,.3,.9]),R=Float32Array.from([.2,.3,-.9]),M=L.map((l,i)=>(l+R[i])*.5),clip={L,R,M,linear:true};
assert.deepEqual([...sampleWindow(L,0,4,true)],[0,0,0,L[0]]);
assert.equal(rollingRibbonRms(L,0,4,true),Math.abs(L[0])/2);
assert.equal(pickHeldPair(clip,0,1).index,0); // never captures final song sample
assert.equal(photoScopeProbes(clip,0,2).held,null);
assert.ok(Math.abs(readScopeMeter(clip,0,false,true,1).rms-Math.abs(L[0])/Math.sqrt(3))<1e-7);
console.log('PASS non-loop song start: no earlier end-of-song samples in PCM, RMS, LEDs or proof capture.');
