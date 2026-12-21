/** Visual shading shared by measured scope, photo overlay and illustrative 3D route.
 *  Only the unshifted centerline is a measured signal. Filaments/width are ink
 *  treatment, never separate samples, gain, output, confidence or reconstruction.
 */
export const RIBBON_STYLE=Object.freeze({
 colors:Object.freeze(['#e4b997','#a9d0fa','#c4f5d8']),
 cores:Object.freeze(['#ffe2c8','#d9efff','#e4ffed']),
 route:'#c9ae88',routeHighlight:'#eee2ce'
});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
// Soft tubular ends; no per-frame blur or particle system.
export function ribbonEnvelope(t){
 if(!Number.isFinite(t)||t<=0||t>=1)return 0;
 return smooth(Math.min(t,1-t)/.16);
}
export function ribbonLobeWidth(t,amplitude=1){
 const a=Number.isFinite(amplitude)?clamp(Math.abs(amplitude)):0;
 return ribbonEnvelope(t)*a*(.72+.28*Math.sin(Math.PI*t*2.2+.4)**2);
}
// Ambient artistic study only, never PCM. Broad overlapping silky lobes matching
// the original hero concept. Different channel phases/widths preserve identity.
export function ambientRibbonSamples(channel,count=241){
 const n=Math.max(3,Math.min(481,Math.trunc(count)||241)),data=new Float32Array(n),widths=new Float32Array(n);
 const ch=clamp(Math.trunc(channel)||0,0,2),phase=[.02,.31,.58][ch];
 for(let i=0;i<n;i++){
  const t=i/(n-1),edge=Math.pow(Math.max(0,Math.sin(Math.PI*t)),1.14);
  const env=.63+.37*Math.max(Math.exp(-(((t-.34)/.15)**2)),Math.exp(-(((t-.69)/.14)**2)));
  const a=edge*env*(.31*Math.sin(2*Math.PI*(2.72*t+.05+phase))+.06*Math.sin(2*Math.PI*(4.65*t+.2+phase*.35)));
  const b=edge*env*(.26*Math.sin(2*Math.PI*(2.39*t+.35+phase))+.05*Math.sin(2*Math.PI*(3.76*t+.1-phase*.25)));
  const c=edge*env*(.19*Math.sin(2*Math.PI*(4.08*t+.14+phase*.5)));
  const lo=Math.min(a,b,c),hi=Math.max(a,b,c);
  data[i]=(lo+hi)*.5;widths[i]=(hi-lo)*.5+edge*.018;
 }
 data[0]=data[n-1]=widths[0]=widths[n-1]=0;
 return {data,widths};
}
const alphaHex=(color,alpha)=>color+Math.round(clamp(alpha)*255).toString(16).padStart(2,'0');
const opacityGradient=(ctx,left,right,color,alpha,edge=true)=>{
 const g=ctx.createLinearGradient(left,0,right,0);
 g.addColorStop(0,alphaHex(color,edge?0:alpha*.5));g.addColorStop(.15,alphaHex(color,alpha*.72));g.addColorStop(.5,alphaHex(color,alpha));g.addColorStop(.85,alphaHex(color,alpha*.72));g.addColorStop(1,alphaHex(color,edge?0:alpha*.5));return g;
};
/** Draw a single silk-like band. All measured centerline vertices are exact.
 *  Decoration is sampled at a lower density for speed and is subordinate to
 *  amplitude. A truly zero trace receives NO fill, contour, halo or fake signal.
 *  widths is supplied only for explicitly labelled ambient artwork.
 */
export function drawSilkRibbon(ctx,{data,left,right,y,amp,color,compact=false,decorative=false,widths=null,mainWidth=5,motionPhase=0}){
 const n=data?.length||0;if(!ctx||n<2||!Number.isFinite(amp))return;
 const span=right-left,step=Math.max(1,Math.ceil((n-1)/240));
 let peak=0;for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(data[i]));
 const hasInk=decorative?Boolean(widths?.some(v=>v>0)):peak>1e-7;
 const xAt=i=>left+span*i/(n-1),center=i=>y-amp*data[i];
 const widthAt=i=>{
  if(decorative)return Math.max(0,Math.min(.35,widths?.[i]??0))*Math.abs(amp);
  // A width estimate of adjacent exact values is only a translucent visual edge,
  // not an extra waveform. At silence peak==0 prevents every subordinate stroke.
  const a=(2*Math.abs(data[i])+Math.abs(data[Math.max(0,i-step)])+Math.abs(data[Math.min(n-1,i+step)]))*.25;
  return Math.abs(amp)*Math.min(.125,a*.29)*ribbonEnvelope(i/(n-1));
 };
 const forward=fn=>{for(let i=0;i<n-1;i+=step)fn(i);fn(n-1)};
 const reverse=fn=>{for(let i=n-1;i>0;i-=step)fn(i);fn(0)};
 const polygon=(fraction,alpha,drift=0)=>{
  ctx.beginPath();let first=true;
  forward(i=>{const yy=center(i)+widthAt(i)*drift*Math.sin(Math.PI*i/(n-1)*2-motionPhase*.9)-fraction*widthAt(i);first?(ctx.moveTo(xAt(i),yy),first=false):ctx.lineTo(xAt(i),yy)});
  reverse(i=>ctx.lineTo(xAt(i),center(i)+widthAt(i)*drift*Math.sin(Math.PI*i/(n-1)*2-motionPhase*.9)+fraction*widthAt(i)));
  ctx.closePath();ctx.fillStyle=opacityGradient(ctx,left,right,color,alpha,decorative);ctx.fill();
 };
 if(hasInk){
  ctx.globalAlpha=1;
  if(!decorative){
   // A subtle signal-to-zero fill represents the existing vertical amplitude;
   // it is never drawn for truly silent data.
   ctx.beginPath();let first=true;forward(i=>{first?(ctx.moveTo(xAt(i),center(i)),first=false):ctx.lineTo(xAt(i),center(i));});
   ctx.lineTo(right,y);ctx.lineTo(left,y);ctx.closePath();ctx.fillStyle=opacityGradient(ctx,left,right,color,.12,false);ctx.fill();
  }
  if(decorative){for(const [fraction,alpha,drift] of [[1,.14,0],[.86,.13,.06],[.72,.16,-.09],[.60,.17,.14],[.43,.16,-.13],[.27,.15,.11],[.12,.10,0]])polygon(fraction,alpha,drift);}
  else {polygon(1,.24);polygon(.60,.16);polygon(.27,.12);}
  ctx.strokeStyle=color;ctx.lineJoin='round';ctx.lineCap='round';
  // Interleaved silk-like filaments. Lower density and lower opacity than the
  // exact core avoid turning a quantitative trace into several apparent samples.
  const lines=decorative?13:4;
  for(let k=0;k<lines;k++){
   const lane=(k-(lines-1)/2)/Math.max(1,(lines-1)/2);
   ctx.globalAlpha=(decorative?.22:.12)+.16*(1-Math.abs(lane));
   ctx.lineWidth=decorative?.64:compact?2.1:1.4;
   ctx.beginPath();let first=true;
   forward(i=>{
    const t=i/(n-1),phase=decorative?lane*.68+.28*Math.sin(2*Math.PI*(1.85*t+lane*.31)-motionPhase*2.1):lane*.82+.10*Math.sin(2*Math.PI*(2.2*t+lane*.2));
    const yy=center(i)+widthAt(i)*phase;
    first?(ctx.moveTo(xAt(i),yy),first=false):ctx.lineTo(xAt(i),yy);
   });
   ctx.stroke();
  }
 }
 // The thin bright spine, including zero: full original count, not resampled.
 ctx.globalAlpha=1;ctx.strokeStyle=decorative?opacityGradient(ctx,left,right,color,.95,true):color;
 ctx.lineWidth=mainWidth;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
 for(let i=0;i<n;i++)i?ctx.lineTo(xAt(i),center(i)):ctx.moveTo(xAt(i),center(i));
 ctx.stroke();
}

/** 80 ms trailing energy at the existing 48 kHz sample clock. This drives the
 * qualitative artwork only; do not interpret lobe height as a time-domain axis. */
export const VISUALIZER_RMS_SAMPLES=3840;
export function rollingRibbonRms(data,index,window=VISUALIZER_RMS_SAMPLES,linear=false){
 const n=data?.length||0,w=Math.max(1,Math.min(48000,Math.trunc(window)||VISUALIZER_RMS_SAMPLES));if(!n)return 0;
 let j=(Math.trunc(index)||0)-w+1,sum=0;
 for(let i=0;i<w;i++,j++){const v=linear?(j<0||j>=n?0:data[j]):data[((j%n)+n)%n];sum+=v*v;}
 return Math.sqrt(sum/w);
}
export function flowingRibbonShape(channel,seconds,count=241){
 const ch=Math.max(0,Math.min(2,Math.trunc(channel)||0)),n=Math.max(3,Math.min(481,Math.trunc(count)||241));
 const data=new Float32Array(n),widths=new Float32Array(n),phase=(Number(seconds)||0)*2*Math.PI*.34;
 const shift=[.12,.43,.72][ch]*Math.PI*2;let max=0;
 for(let i=0;i<n;i++){
  const t=i/(n-1),edge=Math.pow(Math.max(0,Math.sin(Math.PI*t)),1.15);
  const lobe=.68+.32*Math.sin(Math.PI*(2.1*t)+shift*.24-phase*.31)**2;
  const q=2*Math.PI*2.35*t+shift-phase;
  const center=.19*Math.sin(q)+.045*Math.sin(1.67*q+.5);
  const swell=.27*(.22+.78*Math.sin(2*Math.PI*1.32*t+shift*.4-phase*.62)**2);
  // Four independent crossing filaments share a moving spine but pinch and
  // bloom at different positions. Their envelope creates actual negative space.
  const a=edge*lobe*(center+swell*Math.sin(q+phase*.31+.35));
  const b=edge*lobe*(center-swell*.93*Math.sin(q+phase*.36+.92));
  const c=edge*lobe*(center+swell*.65*Math.sin(1.31*q-1.16));
  const d=edge*lobe*(center-swell*.66*Math.sin(1.24*q+1.85));
  const lo=Math.min(a,b,c,d),hi=Math.max(a,b,c,d);
  data[i]=(lo+hi)*.5;widths[i]=(hi-lo)*.5+edge*.018;
  max=Math.max(max,Math.abs(data[i])+widths[i]);
 }
 data[0]=data[n-1]=widths[0]=widths[n-1]=0;
 return {data,widths,max,motionPhase:phase};
}
/** Audio-reactive visualizer, visibly labelled as artwork and not PCM.
 *  Compresses the rolling RMS for perceptual readability at quiet levels.
 *  No gain floor: truly zero energy immediately yields zero width/height.
 *  Same input energy -> same gain, independent of channel shape or colour.
 */
export function audioRibbonSamples(channel,clip,index,{previousGain=null,active=true}={}){
 const ch=Math.max(0,Math.min(2,Math.trunc(channel)||0)),source=clip?.[['L','R','M'][ch]];
 const motionSeconds=(Math.trunc(index)||0)/48000,n=241,data=new Float32Array(n),widths=new Float32Array(n);
 const rms=rollingRibbonRms(source,index,VISUALIZER_RMS_SAMPLES,!!clip?.linear);
 if(rms===0||!Number.isFinite(rms))return {data,widths,rms:0,gain:0,silent:true};
 const target=Math.pow(clamp(rms/.125),.23);
 // Short attack/release smoothing only while active; pausing holds the last band.
 // When switching clips caller resets previousGain. Zero above never trails.
 const previous=Number.isFinite(previousGain)?clamp(previousGain):null;
 const gain=previous===null?target:active?previous+(target-previous)*(target>=previous?.50:.24):previous;
 const shape=flowingRibbonShape(ch,motionSeconds,n),scale=.32*gain/Math.max(.001,shape.max);
 for(let i=0;i<n;i++){data[i]=shape.data[i]*scale;widths[i]=shape.widths[i]*scale;}
 data[0]=data[n-1]=widths[0]=widths[n-1]=0;
 return {data,widths,rms,gain,silent:false,motionPhase:shape.motionPhase};
}
