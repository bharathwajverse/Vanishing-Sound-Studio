/* Original optional aperture cue. No external audio, no autoplay, no test-signal mixing. */
export function makeAperture(sr){
 const y=new Float32Array(Math.ceil(sr*.110));
 for(let i=0;i<y.length;i++){
  const t=i/sr,env=Math.min(1,t/.003)*Math.min(1,(y.length-1-i)/(sr*.009));
  y[i]=env*(.041*Math.sin(2*Math.PI*(115*t-95*t*t))*Math.exp(-t/.028)+.013*Math.sin(2*Math.PI*653*t)*Math.exp(-t/.009));
 }
 return y;
}
export function createEntryCue({canPlay,getVolume}){
 let token=0,ctx=null,source=null;
 function cancel(){++token;try{source?.stop();}catch{}try{source?.disconnect();}catch{}source=null;const old=ctx;ctx=null;try{old?.close()?.catch(()=>{});}catch{}}
 async function play(e){
  if(!e?.isTrusted||!canPlay())return;
  cancel();const id=token;
  try{
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   ctx=new AC();const own=ctx;
   const ok=await Promise.race([own.resume().then(()=>true),new Promise(r=>setTimeout(()=>r(false),200))]);
   if(!ok||id!==token||!canPlay()){if(id===token)cancel();return;}
   const samples=makeAperture(own.sampleRate),buffer=own.createBuffer(1,samples.length,own.sampleRate);buffer.copyToChannel(samples,0);
   source=own.createBufferSource();source.buffer=buffer;const gain=own.createGain();gain.gain.value=Math.max(0,Math.min(.65,Number(getVolume())||0));source.connect(gain).connect(own.destination);source.start();
   await new Promise(r=>setTimeout(r,125));if(id===token)cancel();
  }catch{if(id===token)cancel();}
 }
 return {play,cancel};
}
