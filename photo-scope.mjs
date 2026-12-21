import {CHANNEL_COLORS,WINDOW_SAMPLES,sampleWindow} from './precision-scope.mjs';
import {ambientRibbonSamples,audioRibbonSamples,drawSilkRibbon} from './ribbon-math.mjs';
import {SELECTED_WAVE_VARIANT} from './wave-art-v7.mjs';

/** Coordinates inside the approved photo's perspective-aligned monitor screen.
 *  Caller owns the device transform / image mask and canvas pixel ratio.
 *  The three measured channels always share this same exact axis.
 */
export const PHOTO_SCOPE_LAYOUT=Object.freeze({
 width:450,height:228,left:38,right:431,lanes:Object.freeze([48,114,180]),amp:25
});
export const PHOTO_SCOPE_MODES=Object.freeze(['ambient','reactive','measured']);
const KEYS=Object.freeze(['L','R','M']);
const ambientBands=KEYS.map((_,ch)=>ambientRibbonSamples(ch));
const norm=(i,n)=>((Math.trunc(i)||0)%n+n)%n;
const validClip=clip=>!!clip?.L?.length&&clip.R?.length===clip.L.length&&clip.M?.length===clip.L.length;
const getLayout=(overrides={})=>({...PHOTO_SCOPE_LAYOUT,...overrides});
const modeOf=(mode,mono)=>mono&&mode==='ambient'?'reactive':PHOTO_SCOPE_MODES.includes(mode)?mode:'measured';
function labels(mode,playing,mono){
 if(mode==='ambient')return {heading:'AMBIENT SIGNAL STUDY · NO AUDIO',footer:'PLAY FOR AUDIO-REACTIVE ART'};
 if(mode==='reactive')return {heading:'AUDIO-REACTIVE VISUALIZER · NOT PCM',footer:(playing?'LIVE':'PAUSED')+' · 80 ms RMS ART · '+(mono?'MONO':'M PREVIEW')};
 return {heading:'ALIGNED PCM · 20 ms · ±1 FS',footer:(playing?'LIVE':'PAUSED')+' · '+(mono?'MONO OUTPUT':'MONO PREVIEW')+' · EXACT TRACE'};
}
function frameBands({clip,index,playing,mode,previousGains=[null,null,null],variant=SELECTED_WAVE_VARIANT}){
 if(mode==='ambient')return {bands:ambientBands,gains:[null,null,null]};
 if(!validClip(clip))return null;
 if(mode==='reactive'){
  const bands=KEYS.map((_,ch)=>audioRibbonSamples(ch,clip,index,{previousGain:previousGains[ch],active:playing,variant}));
  return {bands,gains:bands.map(b=>b.gain)};
 }
 return {bands:KEYS.map(k=>({data:sampleWindow(clip[k],index,WINDOW_SAMPLES,!!clip.linear)})),gains:[null,null,null]};
}
/** Exact probe vertices use the same shared scale and current sample index
 * as the measured curves. The held probe exists only while within 20 ms.
 */
export function photoScopeProbes(clip,index,heldIndex=null,overrides={}){
 if(!validClip(clip))return null;
 const {left,right,lanes,amp}=getLayout(overrides),n=clip.L.length,k=norm(index,n);
 const probes=(i,x)=>KEYS.map((channel,ch)=>({channel,index:i,x,y:lanes[ch]-amp*clip[channel][i],value:clip[channel][i]}));
 let held=null;
 if(Number.isInteger(heldIndex)){
  const h=norm(heldIndex,n),delta=clip.linear?k-heldIndex:((k-h)%n+n)%n;
  if(delta>=0&&delta<WINDOW_SAMPLES&&(!clip.linear||heldIndex>=0&&heldIndex<n))held=probes(h,left+(right-left)*(WINDOW_SAMPLES-1-delta)/(WINDOW_SAMPLES-1));
 }
 return {live:probes(k,right),held};
}
function drawCanvasFrame(ctx,bands,mode,layout,{clip,index,heldIndex,mono,playing,variant=SELECTED_WAVE_VARIANT}){
 const {width,height,left,right,lanes,amp}=layout,label=labels(mode,playing,mono);
 const measured=mode==='measured';
 ctx.globalAlpha=1;ctx.clearRect(0,0,width,height);
 const glass=ctx.createLinearGradient(0,0,0,height);
 glass.addColorStop(0,'#131c17');glass.addColorStop(.56,'#0c1411');glass.addColorStop(1,'#101814');
 ctx.fillStyle=glass;ctx.fillRect(0,0,width,height);
 ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#c2ccc1';ctx.font='600 10px monospace';ctx.fillText(label.heading,left,11);
 if(measured){
  for(let i=0;i<=4;i++){const x=left+(right-left)*i/4;ctx.strokeStyle='#70867e32';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x,20);ctx.lineTo(x,208);ctx.stroke();}
 }
 for(let ch=0;ch<3;ch++){
  const y=lanes[ch],band=bands[ch],color=!measured&&(variant==='satin'||variant==='folded')?['#d99c79','#68c6e1','#a8d9bb'][ch]:CHANNEL_COLORS[ch];
  ctx.strokeStyle='#93a89c3c';ctx.lineWidth=.75;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();
  if(measured){
   for(const k of [-1,1]){const yy=y+k*amp;ctx.strokeStyle='#70867e28';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.stroke();}
  }
  ctx.fillStyle=color;ctx.font='700 12px monospace';ctx.fillText(KEYS[ch],12,y-14);
  drawSilkRibbon(ctx,{...band,left,right,y,amp:measured?amp:mode==='reactive'?94:82,color,
   decorative:!measured,variant,mainWidth:measured?(ch===2&&mono?2.1:1.55):1.15});
 }
 if(measured){
  const p=photoScopeProbes(clip,index,heldIndex,layout);
  if(p){
   ctx.strokeStyle='#d5e5e052';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(right,20);ctx.lineTo(right,208);ctx.stroke();
   for(let ch=0;ch<3;ch++){const q=p.live[ch];ctx.fillStyle=CHANNEL_COLORS[ch];ctx.strokeStyle='#102026';ctx.lineWidth=.65;ctx.beginPath();ctx.arc(q.x,q.y,2.7,0,Math.PI*2);ctx.fill();ctx.stroke();}
   if(p.held&&p.held[0].x<right-3){
    const x=p.held[0].x;ctx.strokeStyle='#cdbd9c75';ctx.lineWidth=.7;
    for(let y=21;y<207;y+=8){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+4);ctx.stroke();}
    for(const q of p.held){ctx.beginPath();ctx.arc(q.x,q.y,3,0,Math.PI*2);ctx.stroke();}
   }
   ctx.font='500 8px monospace';ctx.fillStyle='#b1c4ba';
   ctx.fillText('−20 ms',left,210);ctx.textAlign='right';ctx.fillText('0 ms',right,210);ctx.textAlign='left';
  }
 }
 ctx.font='600 9px monospace';ctx.fillStyle='#c2ccc1';ctx.fillText(label.footer,left,height-6);
}
export function createPhotoScope(ctx,overrides={}){
 const layout=getLayout(overrides),variant=overrides.variant||SELECTED_WAVE_VARIANT;
 let prior=null,gains=[null,null,null],lastDraw=-Infinity,inspection=null;
 return {
  update({clip=null,index=0,mono=false,playing=false,mode='measured',heldIndex=null,force=false,now=performance.now()}={}){
   mode=modeOf(mode,mono);playing=!!playing;
   if(!ctx||(!validClip(clip)&&mode!=='ambient'))return false;
   if(!force&&prior&&prior.clip===clip&&prior.index===index&&prior.mono===mono&&prior.playing===playing&&prior.mode===mode&&prior.heldIndex===heldIndex)return false;
   if(!force&&playing&&prior&&prior.clip===clip&&prior.mono===mono&&prior.playing===playing&&prior.mode===mode&&prior.heldIndex===heldIndex&&now-lastDraw<(mode==='reactive'?14:30))return false;
   if(!prior||prior.clip!==clip||prior.mode!==mode||(!playing&&prior.index!==index))gains=[null,null,null];
   const frame=frameBands({clip,index,playing,mode,previousGains:gains,variant});if(!frame)return false;
   gains=frame.gains;drawCanvasFrame(ctx,frame.bands,mode,layout,{clip,index,heldIndex,mono,playing,variant});
   inspection={mode,index:validClip(clip)?norm(index,clip.L.length):null,mono,playing,heldIndex,gains:[...gains],
    probes:mode==='measured'?photoScopeProbes(clip,index,heldIndex,layout):null};
   prior={clip,index,mono,playing,mode,heldIndex};lastDraw=now;return true;
  },
  reset(){prior=null;gains=[null,null,null];lastDraw=-Infinity;inspection=null;ctx?.clearRect(0,0,layout.width,layout.height);},
  inspect(){return inspection;},
  layout
 };
}
function pathsFor(band,lane,mode,layout){
 const {left,right,lanes,amp}=layout,y=lanes[lane],a=mode==='measured'?amp:mode==='reactive'?94:82,n=band.data.length;
 const xy=(i,v)=>(left+(right-left)*i/(n-1)).toFixed(2)+' '+v.toFixed(2);
 const center=i=>y-a*band.data[i];
 let core='M';for(let i=0;i<n;i++)core+=(i?'L':'')+xy(i,center(i));
 if(band.data.every(v=>v===0)&&(!band.widths||band.widths.every(v=>v===0)))return {core,outline:''};
 let outline='M';
 for(let i=0;i<n;i++)outline+=(i?'L':'')+xy(i,mode==='measured'?center(i):center(i)-a*band.widths[i]);
 for(let i=n-1;i>=0;i--)outline+='L'+xy(i,mode==='measured'?y:center(i)+a*band.widths[i]);
 return {core,outline:outline+'Z'};
}
/** Renderer-compatible SVG fallback: actual 960 measured path unchanged;
 * qualitative modes have separate paths and labels, never mixed with PCM.
 */
export function photoScopeSvgFrame({clip=null,index=0,mono=false,playing=false,mode='measured',heldIndex=null,previousGains=[null,null,null],layout:overrides={}}={}){
 mode=modeOf(mode,mono);const layout=getLayout(overrides),frame=frameBands({clip,index,playing,mode,previousGains});if(!frame)return null;
 return {mode,...labels(mode,playing,mono),gains:frame.gains,layout,
  lanes:frame.bands.map((b,ch)=>({label:KEYS[ch],color:mode==='measured'?CHANNEL_COLORS[ch]:['#d99c79','#68c6e1','#a8d9bb'][ch],...pathsFor(b,ch,mode,layout)})),
  probes:mode==='measured'?photoScopeProbes(clip,index,heldIndex,layout):null};
}
