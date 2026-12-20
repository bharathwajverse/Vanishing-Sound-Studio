"use strict";
const Vanish = (() => {
  const SR=48000, N=SR*4;
  const mix = (l,r) => (l+r)*.5;
  function clip(kind) {
    const L=new Float32Array(N), R=new Float32Array(N), M=new Float32Array(N);
    for(let i=0;i<N;i++){
      const t=i/SR, beat=t%0.5, note=Math.floor(t*2);
      const f=[392,523,587,523,349,466,523,466][note];
      const env=(1-Math.exp(-beat*100))*Math.exp(-beat*5)*Math.min(1,(.5-beat)*80);
      const pad=.24*env*(Math.sin(2*Math.PI*f*beat)+.3*Math.sin(4*Math.PI*f*beat));
      const bass=.16*Math.sin(2*Math.PI*110*t)*(.7+.3*Math.cos(Math.PI*4*t));
      L[i]=kind==="layered"?bass+pad:pad;
      R[i]=kind==="layered"?bass-pad:kind==="same"?pad:-pad;
      M[i]=mix(L[i],R[i]);
    }
    return {L,R,M};
  }
  const rms = samples => Math.sqrt(samples.reduce((sum,a)=>sum+a*a,0)/samples.length);
  function sampleIndex(seconds){
    if(!Number.isFinite(seconds)||seconds<=0)return 0;
    return Math.floor(seconds*SR)%N;
  }
  return {SR,N,mix,clip,rms,sampleIndex};
})();
if (typeof module!=="undefined") module.exports=Vanish;
