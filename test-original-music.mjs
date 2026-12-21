import assert from 'node:assert/strict';
import {SR,N,ORIGINAL_TRACKS,getOriginalClip,renderOriginalStems} from './original-music.mjs';
const rms=x=>Math.sqrt(x.reduce((a,b)=>a+b*b,0)/x.length);
const records={};
for(const kind of Object.keys(ORIGINAL_TRACKS)){
 const t=performance.now(),c=getOriginalClip(kind),elapsed=performance.now()-t;
 assert.equal(SR,48000);assert.equal(N,576000);assert.equal(ORIGINAL_TRACKS[kind].duration,N/SR);
 assert.deepEqual(Object.keys(c),['L','R','M']);for(const arr of Object.values(c)){assert.equal(arr.length,N);assert.equal(Math.abs(arr[0]),0);assert.equal(Math.abs(arr.at(-1)),0);}
 assert.strictEqual(getOriginalClip(kind),c);
 const {shared,side}=renderOriginalStems(kind);let peak=0,error=0,variation=0,last=0;
 for(let i=0;i<N;i++){
  let l=c.L[i],r=c.R[i],m=c.M[i];
  assert(Number.isFinite(l)&&Number.isFinite(r)&&Number.isFinite(m));
  assert.equal(m,Math.fround((l+r)*.5));assert.equal(l,Math.fround(shared[i]+side[i]));assert.equal(r,Math.fround(shared[i]-side[i]));
  error=Math.max(error,Math.abs(m-shared[i]));peak=Math.max(peak,Math.abs(l),Math.abs(r));
  variation+=Math.abs(l-last);last=l;
  if(kind==='opposite'){assert(l===-r);assert.equal(Math.abs(m),0);}
  if(kind==='same'){assert.equal(l,r);assert.equal(l,m);}
 }
 assert(peak>.40&&peak<.48);assert(error<4e-8);assert(variation>1000);
 if(kind==='layered'){assert(rms(c.M)>.07);assert(rms(side)>.04);}
 assert(rms(c.L)>.07);
 records[kind]={renderMs:Math.round(elapsed),peak,rmsL:rms(c.L),rmsR:rms(c.R),rmsM:rms(c.M),maxSharedError:error};
}
assert.throws(()=>getOriginalClip('invalid'),RangeError);
console.log(JSON.stringify(records,null,2));
console.log('PASS 1,728,000 exact sample comparisons; matching stereo and mono versions, stem invariants, finite headroom, seam and cache.');
