const assert=require('node:assert/strict');
const Pair=require('./math-pair.js');
const SR=48000,N=SR*4,x=Float32Array.from({length:N},(_,i)=>.57*Math.sin(2*Math.PI*80*i/SR)+.39*Math.sin(2*Math.PI*900*i/SR));
for(const kind of ['opposite','layered','same']){
 const l=new Float32Array(N),r=new Float32Array(N),m=new Float32Array(N);
 const p=Pair.prepare(kind,x,SR,l,r,m);
 let energy=0;
 for(let i=0;i<N;i++){
  assert(Math.abs(l[i])<=.98&&Math.abs(r[i])<=.98);
  assert.equal(m[i],Math.fround((l[i]+r[i])*.5));energy+=m[i]*m[i];
  if(kind==='opposite'){assert(l[i]===-r[i]);assert.equal(Math.abs(m[i]),0);}
  if(kind==='same'){assert.equal(l[i],r[i]);assert.equal(l[i],m[i]);}
  if(kind==='layered'){assert.equal(m[i]*Pair.grid,Math.round(m[i]*Pair.grid));assert.equal((l[i]-r[i])*.5*Pair.grid,Math.round((l[i]-r[i])*.5*Pair.grid));}
 }
 assert.equal(p.rms,Math.sqrt(energy/N));
 if(kind==='layered'){assert(p.rms>.12);assert.equal(p.approximation,true);assert.equal(p.cutoff,150);}
 console.log(kind,p.rms,p.gain,p.peak);
}
console.log('PASS 576,000 prepared Stereo/Mono sample pairs; exact dyadic b/m decomposition, no clipping.');
