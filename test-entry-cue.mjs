import assert from 'node:assert/strict';
import {makeAperture,createEntryCue} from './entry-cue.mjs';
let starts=0,closes=0,creates=0,allowed=true,volume=.45;
class AC{constructor(){creates++;this.sampleRate=48000;this.destination={};}resume(){return Promise.resolve();}createBuffer(){return{copyToChannel(a){assert.equal(a[0],0);assert.equal(a.at(-1),0);}}}createBufferSource(){return{connect(){return this},start(){starts++},stop(){},disconnect(){}}}createGain(){return{gain:{value:0},connect(){return this}}}close(){closes++;return Promise.resolve()}}
globalThis.window={AudioContext:AC};
for(const sr of [44100,48000]){const a=makeAperture(sr);assert.equal(a[0],0);assert.equal(a.at(-1),0);assert(Math.max(...a.map(Math.abs))<.04);}
let c=createEntryCue({canPlay:()=>allowed,getVolume:()=>volume});
await c.play({isTrusted:false});assert.equal(creates,0);
allowed=false;await c.play({isTrusted:true});assert.equal(creates,0);
allowed=true;await c.play({isTrusted:true});assert.equal(starts,1);assert.equal(closes,1);
const pending=c.play({isTrusted:true});c.cancel();await pending;assert.equal(starts,1);assert.equal(closes,2);
console.log('PASS: optional sound bounded, trusted gesture gate, silent disabled, pending cue cancellation, context close.');
