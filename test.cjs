const assert=require("node:assert/strict");
const {clip,mix,rms,N,sampleIndex,SR}=require("./core.js");
assert.equal(mix(.6,-.6),0);
assert.equal(mix(.6,.6),.6);
assert.equal(mix(.8,-.2),.30000000000000004);
assert.equal(sampleIndex(-.025),0);
assert.equal(sampleIndex(0),0);
assert.equal(sampleIndex(1),SR);
assert.equal(sampleIndex(4),0);
assert.equal(sampleIndex(4.125),6000);
assert.equal(sampleIndex(NaN),0);
const fixtures={};
for(const key of ["opposite","layered","same"]){
  const {L,R,M}=clip(key);
  assert.equal(L.length,N);assert.equal(R.length,N);assert.equal(M.length,N);
  for(let i=0;i<N;i++){
    assert.equal(M[i],Math.fround(mix(L[i],R[i])));
    if(key==="opposite")assert.equal(M[i],0);
    if(key==="same")assert.equal(M[i],L[i]);
    if(key==="layered")assert.ok(Math.abs(M[i]-.16*Math.sin(2*Math.PI*110*i/48000)*(.7+.3*Math.cos(Math.PI*4*i/48000)))<=3e-8);
    assert.ok(Math.max(Math.abs(L[i]),Math.abs(R[i]),Math.abs(M[i]))<=1);
  }
  assert.ok(rms(L)>.01);
  fixtures[key]=[L,R,M].map(a=>Array.from(a));
}
console.log("PASS: 576,000 stereo-to-mono outputs, intended cancellations, no clipped samples, and loop timing.");
if(process.argv[2])require("fs").writeFileSync(process.argv[2],JSON.stringify(fixtures));
