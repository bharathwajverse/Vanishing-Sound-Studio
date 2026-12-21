/** Visual shading shared by measured scope, photo overlay and illustrative 3D route.
 *  Only the unshifted centerline is a measured signal. Filaments/width are ink
 *  treatment, never separate samples, gain, output, confidence or reconstruction.
 */
import {SELECTED_WAVE_VARIANT,profileFor,waveFeatures,featureCurve} from './wave-art-v7.mjs';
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
  // Two generous, continuously curved folds. Avoid the min/max envelope's
  // corners and use separate, smooth width. This remains labelled ambient art.
  const q=2*Math.PI*(2.18*t+.05+phase),body=.65+.35*Math.sin(Math.PI*t+.15)**2;
  const center=edge*body*(.20*Math.sin(q)+.035*Math.sin(1.48*q+.4));
  const width=edge*body*(.11+.095*Math.sin(q*.61+.7+phase*.9)**2);
  const scale=Math.min(1,.35/Math.max(.001,Math.abs(center)+width));
  data[i]=center*scale;widths[i]=width*scale;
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
export function drawSilkRibbon(ctx,{data,left,right,y,amp,color,compact=false,decorative=false,widths=null,mainWidth=5,motionPhase=0,variant=SELECTED_WAVE_VARIANT}){
 const n=data?.length||0;if(!ctx||n<2||!Number.isFinite(amp))return;
 const modern=decorative&&(variant==='folded'||variant==='satin');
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
  const shape=(i,side)=>{const t=i/(n-1),w=widthAt(i);if(!modern)return center(i)+w*drift*Math.sin(Math.PI*i/(n-1)*2-motionPhase*.9)+side*fraction*w;
   const theta=2*Math.PI*(1.22*t)-motionPhase*.56+drift*1.7;const turn=.30+.70*Math.abs(Math.cos(theta));
   return center(i)+w*(drift*1.10*Math.sin(1.35*theta+.4)+side*fraction*turn+fraction*.10*Math.sin(theta));};
  ctx.beginPath();let first=true;
  forward(i=>{const yy=shape(i,-1);first?(ctx.moveTo(xAt(i),yy),first=false):ctx.lineTo(xAt(i),yy)});
  reverse(i=>ctx.lineTo(xAt(i),shape(i,1)));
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
  if(decorative){const p=profileFor(variant),layers=modern?[[.84,.20,-.41],[.70,.26,.41],[.46,.16,0]]:variant==='volume'?[[1,.10,.12],[.82,.14,-.15],[.64,.16,.2],[.46,.17,-.2],[.28,.19,.12],[.12,.2,0]]:variant==='silk'?[[1,.12,0],[.72,.14,.08],[.42,.17,-.09],[.18,.12,0]]:[[1,.13,0],[.86,.10,.10],[.69,.11,-.12],[.51,.14,.17],[.32,.16,-.14],[.14,.13,0]];for(const [fraction,alpha,drift] of layers)polygon(fraction,alpha,drift*p.depth/.55);}
  else {polygon(1,.24);polygon(.60,.16);polygon(.27,.12);}
  ctx.strokeStyle=color;ctx.lineJoin='round';ctx.lineCap='round';
  // Interleaved silk-like filaments. Lower density and lower opacity than the
  // exact core avoid turning a quantitative trace into several apparent samples.
  const lines=decorative?(modern?5:profileFor(variant).threads):4;
  for(let k=0;k<lines;k++){
   const lane=(k-(lines-1)/2)/Math.max(1,(lines-1)/2);
   ctx.globalAlpha=(decorative?.22:.12)+.16*(1-Math.abs(lane));
   ctx.lineWidth=decorative?.64:compact?2.1:1.4;
   ctx.beginPath();let first=true;
   forward(i=>{
    const t=i/(n-1),phase=decorative?lane*.68+.28*Math.sin(2*Math.PI*(1.85*t+lane*.31)-motionPhase*2.1):lane*.82+.10*Math.sin(2*Math.PI*(2.2*t+lane*.2));
    const yy=center(i)+widthAt(i)*(modern?lane*Math.cos(2*Math.PI*1.22*t-motionPhase*.56+lane*.4)+.12*Math.sin(2*Math.PI*1.8*t+lane*1.1-motionPhase*.4):phase);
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
export function flowingRibbonShape(channel,seconds,count=241,features=null,variant=SELECTED_WAVE_VARIANT){
 const ch=Math.max(0,Math.min(2,Math.trunc(channel)||0)),n=Math.max(3,Math.min(481,Math.trunc(count)||241));
 const data=new Float32Array(n),widths=new Float32Array(n),phase=(Number(seconds)||0)*2*Math.PI*.34;
 const p=profileFor(variant),brightness=features?.brightness??.25,bass=features?.bass??.5,attack=features?.attack??0;
 const shift=[.12,.43,.72][ch]*Math.PI*2;let max=0;
 for(let i=0;i<n;i++){
  const t=i/(n-1),edge=Math.pow(Math.max(0,Math.sin(Math.PI*t)),1.15);
  const lobe=.68+.32*Math.sin(Math.PI*(2.1*t)+shift*.24-phase*.31)**2;
  const q=2*Math.PI*(2.08+.46*brightness+.08*p.depth)*t+shift-phase;
  const center=(.15+.035*bass)*Math.sin(q)+.032*Math.sin(1.67*q+.5);
  const swell=(.33+.04*bass)*p.width*featureCurve(features,1-t)*(.30+.70*Math.sin(2*Math.PI*(1.16+.12*brightness)*t+shift*.4-phase*.62)**2)*(1+.08*Math.max(0,attack));
  // Four independent crossing filaments share a moving spine but pinch and
  // bloom at different positions. Their envelope creates actual negative space.
  const a=edge*lobe*(center+swell*Math.sin(q+phase*.31+.35));
  const b=edge*lobe*(center-swell*.93*Math.sin(q+phase*.36+.92));
  const c=edge*lobe*(center+swell*.65*Math.sin(1.31*q-1.16));
  const d=edge*lobe*(center-swell*.66*Math.sin(1.24*q+1.85));
  const modern=variant==='satin'||variant==='folded';
  const a1=edge*lobe*(.26*Math.sin(q+.5)+.06*Math.sin(1.6*q));
  const b1=edge*lobe*(.29*Math.sin(q+1.9)+.06*Math.sin(1.5*q+.7));
  const c1=edge*lobe*(.17*Math.sin(q-1.1)+.08*Math.sin(1.5*q+1.2));
  const lo=modern?Math.min(a1,b1,c1):Math.min(a,b,c,d),hi=modern?Math.max(a1,b1,c1):Math.max(a,b,c,d);
  const response=modern?featureCurve(features,1-t)*(1+.08*Math.max(0,attack)):1;
  if(modern){
   // Smooth coherent satin lobes, no cusp from taking a pointwise min/max.
   const bell=.36+.64*Math.sin(q*.56+shift*.35)**2;
   data[i]=edge*lobe*(.19*Math.sin(q+.2)+.045*Math.sin(1.42*q+.5))*response;
   widths[i]=edge*lobe*bell*(.21+.06*bass)*response;
  }else{data[i]=(lo+hi)*.5;widths[i]=(hi-lo)*.5+edge*.018;}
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
export function audioRibbonSamples(channel,clip,index,{previousGain=null,active=true,variant=SELECTED_WAVE_VARIANT}={}){
 const ch=Math.max(0,Math.min(2,Math.trunc(channel)||0)),source=clip?.[['L','R','M'][ch]];
 const rate=clip?.sampleRate||48000,motionSeconds=(Math.trunc(index)||0)/rate,n=241,data=new Float32Array(n),widths=new Float32Array(n);
 const features=waveFeatures(source,index,{sampleRate:rate,linear:!!clip?.linear}),rms=features.rms;
 if(rms===0||!Number.isFinite(rms))return {data,widths,rms:0,gain:0,silent:true};
 const target=Math.pow(clamp(rms/.125),.23);
 // Short attack/release smoothing only while active; pausing holds the last band.
 // When switching clips caller resets previousGain. Zero above never trails.
 const previous=Number.isFinite(previousGain)?clamp(previousGain):null;
 const gain=previous===null?target:active?previous+(target-previous)*(target>=previous?.50:.24):previous;
 const shape=flowingRibbonShape(ch,motionSeconds,n,features,variant),scale=.32*gain/Math.max(.001,shape.max);
 for(let i=0;i<n;i++){data[i]=shape.data[i]*scale;widths[i]=shape.widths[i]*scale;}
 data[0]=data[n-1]=widths[0]=widths[n-1]=0;
 return {data,widths,rms,gain,silent:false,motionPhase:shape.motionPhase,variant};
}
