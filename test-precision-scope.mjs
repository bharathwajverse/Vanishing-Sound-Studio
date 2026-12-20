import assert from 'node:assert/strict';
import {sampleWindow,svgTrace,WINDOW_SAMPLES} from './precision-scope.mjs';
const clip=Float32Array.from({length:1000},(_,i)=>Math.sin(i*.05)),other=clip.map(x=>-x),mono=clip.map((x,i)=>(x+other[i])/2);
for(const pos of [0,10,999,1000,2222]){
 const l=sampleWindow(clip,pos),r=sampleWindow(other,pos),m=sampleWindow(mono,pos);
 assert.equal(l.length,960);assert.equal(l.at(-1),clip[pos%1000]);
 for(let i=0;i<WINDOW_SAMPLES;i++)assert.equal((l[i]+r[i])/2,m[i]);
 assert(svgTrace(mono,pos).split(/[ML]/).filter(Boolean).every(x=>x.endsWith('173.00')));
}
console.log('PASS exact chronological 960-sample shared PCM window, wrap, cancellation, flat fallback trace');
