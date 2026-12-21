"use strict";
const VanishMathPair=(()=>{
 const grid=1048576, max=.98, cutoff=150;
 const labels={opposite:"Prepared opposite channels",layered:"Prepared bass approximation + opposite remainder",same:"Prepared identical channels"};
 // x is the approved recording's normalized left channel, not a separate song.
 // For the layered example, b is two cascaded causal low-pass sections;
 // m=x-b is the residual. This is a spectral approximation, not stem separation.
 function prepare(kind,x,rate,L,R,M){
  if(!Object.hasOwn(labels,kind)||!x.length||![L,R,M].every(a=>a.length===x.length))throw Error("Invalid example buffers.");
  let peak=0;
  if(kind==="layered"){
   const a=1-Math.exp(-2*Math.PI*cutoff/rate);let b1=0,b2=0;
   for(let i=0;i<x.length;i++){b1+=a*(x[i]-b1);b2+=a*(b1-b2);L[i]=b2;R[i]=x[i]-b2;peak=Math.max(peak,Math.abs(L[i]+R[i]),Math.abs(L[i]-R[i]));}
  }else for(let i=0;i<x.length;i++)peak=Math.max(peak,Math.abs(x[i]));
  const gain=Math.min(1,(max-2/grid)/Math.max(peak,.000001));let sum=0;
  for(let i=0;i<x.length;i++){
   if(kind==="layered"){
    // Shared dyadic quantization gives exact b?m and exact b recovery
    // in Float32, rather than presenting a rounded target as exact.
    const b=Math.round(L[i]*gain*grid)/grid,m=Math.round(R[i]*gain*grid)/grid;
    L[i]=b+m;R[i]=b-m;
   }else{
    const v=Math.fround(x[i]*gain);L[i]=v;R[i]=kind==="opposite"?-v:v;
   }
   M[i]=(L[i]+R[i])*.5;sum+=M[i]*M[i];
  }
  return {L,R,M,rms:Math.sqrt(sum/M.length),gain,peak,kind,label:labels[kind],cutoff:kind==="layered"?cutoff:null,approximation:kind==="layered"};
 }
 return {prepare,labels,grid,cutoff};
})();
if(typeof module!=="undefined")module.exports=VanishMathPair;
