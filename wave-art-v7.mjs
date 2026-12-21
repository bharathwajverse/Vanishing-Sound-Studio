/** Original illustrative signal art shared by the route and instrument.
 *  Three matched experimental profiles; only hybrid is the production default.
 *  Audio values are measured from the source clock, not synthetic playback.
 *  The projection is dimensional ribbon art, not measured acoustic pressure. */
export const WAVE_VARIANTS=Object.freeze(['silk','volume','hybrid','folded','satin']);
export const SELECTED_WAVE_VARIANT='satin';
export const WAVE_PROFILE=Object.freeze({
 silk:Object.freeze({width:1.06,depth:.18,lobes:1.66,sheets:[1,.72,.41],threads:13}),
 volume:Object.freeze({width:.95,depth:.92,lobes:1.25,sheets:[1,.8,.6,.42,.24],threads:17}),
 hybrid:Object.freeze({width:1.22,depth:.55,lobes:1.49,sheets:[1,.84,.65,.44,.23],threads:15}),
 folded:Object.freeze({width:1.30,depth:.74,lobes:1.05,sheets:[1,.78,.53,.24],threads:9}),
 satin:Object.freeze({width:1.36,depth:.86,lobes:1.08,sheets:[1,.84,.62,.35],threads:7})
});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
export const profileFor=name=>WAVE_PROFILE[name]||WAVE_PROFILE[SELECTED_WAVE_VARIANT];
const cache=new WeakMap();
/** Causal 80ms energy, late-vs-early attack and spectral balance proxies.
 * A one-pole 220Hz low pass supplies bass energy, with difference energy as a
 * high-frequency proxy. These modulate ONLY the expressly labelled artwork.
 * No genre/stem/frequency claims are inferred. At a real zero, all are zero. */
export function waveFeatures(source,index,{sampleRate=48000,linear=false}={}){
 if(!source?.length)return {rms:0,attack:0,bass:0,brightness:0,segments:[0,0,0,0]};
 const rate=Math.max(1000,Math.min(192000,Number(sampleRate)||48000));
 const count=Math.max(8,Math.round(.08*rate)),k=Math.trunc(index)||0;
 const previous=cache.get(source);if(previous?.index===k&&previous.rate===rate&&previous.linear===linear)return previous.value;
 const n=source.length,coeff=1-Math.exp(-2*Math.PI*220/rate);
 const sums=[0,0,0,0];let sum=0,lowSum=0,diffSum=0,low=0,prior=0;
 for(let i=0;i<count;i++){
   const j=k-count+1+i,x=linear?(j<0||j>=n?0:source[j]):source[((j%n)+n)%n];
   const v=Number.isFinite(x)?x:0;low+=coeff*(v-low);sum+=v*v;lowSum+=low*low;diffSum+=(v-prior)**2;prior=v;
   sums[Math.min(3,Math.floor(i*4/count))]+=v*v;
 }
 const rms=Math.sqrt(sum/count);
 const segments=sums.map(v=>Math.sqrt(4*v/count));
 const value={rms,attack:rms?clamp((segments[3]-segments[0])/(rms+.0001),-1,1):0,
 bass:rms?clamp(Math.sqrt(lowSum/count)/rms):0,
 brightness:rms?clamp(Math.sqrt(diffSum/count)/(rms*1.4142)):0,
 segments:rms?segments.map(v=>clamp(v/(rms+.0001),0,2)):segments};
 cache.set(source,{index:k,rate,linear,value});return value;
}
export function featureCurve(features,t){
 if(!features?.segments)return 1;
 const f=clamp(t)*3,i=Math.min(2,Math.floor(f)),x=f-i,u=x*x*(3-2*x);
 return .76+.24*clamp(features.segments[i]*(1-u)+features.segments[i+1]*u,0,2);
}
/** A twisted cross-section projected along the registered SVG photo plane.
 * The width and depth go to zero at shared physical endpoints. The three
 * profiles differ only in shading/fold depth on the same path and source. */
export function foldProjection(offset,t,phase,extent,variant=SELECTED_WAVE_VARIANT){
 const p=profileFor(variant),q=2*Math.PI*(1.17*t-.22*phase),o=clamp(offset,-1,1),
 twist=.27+.72*Math.sin(q);
 // Volume trial is a circular cross-section seen from a fixed oblique
 // camera; silk/hybrid are twisted sheet cross-sections. This distinction
 // is geometric, not merely a change of glow or opacity.
 if(variant==='volume'){
   const z=extent*Math.sqrt(Math.max(0,1-o*o))*.92;
   return {x:z*.34,y:extent*o*.9+z*.21*Math.sin(twist),z};
 }
 if(variant==='folded'||variant==='satin'){
   // Signed cross section turns the cloth edge-on and back, yielding a genuine
   // pinch and alternate face rather than parallel contours on a fixed tube.
   const angle=variant==='folded'?Math.PI*(.28+1.64*t-.18*Math.sin(phase*.9)):Math.PI*(.14+1.90*t-.24*Math.sin(phase*.8));
   const orient=Math.cos(angle),z=extent*o*Math.sin(angle)*p.depth;
   const crease=extent*(1-o*o)*(.16*Math.sin(angle+.6)+.1*o*Math.sin(2*angle));
   const bias=variant==='satin'?extent*.17*o*o*Math.sin(2*angle+.8):0;
   return {x:z*.25,y:extent*o*orient+z*.13+crease+bias,z};
 }
 const z=extent*o*Math.sin(twist)*p.depth;
 return {x:z*.21,y:extent*o*(.79+.21*Math.cos(twist))+z*.16+extent*.12*p.depth*(1-o*o)*Math.sin(q+2*o),z};
}
