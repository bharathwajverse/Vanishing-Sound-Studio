import {RIBBON_STYLE,ambientRibbonSamples,drawSilkRibbon} from './ribbon-math.mjs';
/** Scope traces are actual aligned PCM; cursor and routing guides are separate annotations. */
export const CHANNELS=['L','R','M'];
export const WINDOW_SAMPLES=960; // 20 ms at the project's 48 kHz clock
const desktopGrid=Object.freeze({left:174,right:1320,lanes:Object.freeze([140,330,520]),amp:150,division:75});
const compactGrid=Object.freeze({left:138,right:1328,lanes:Object.freeze([118,330,542]),amp:178,division:89});
// Both canvas and world-space sample bridge share the same immutable coordinate map.
export const scopeGrid=(compact=false)=>compact?compactGrid:desktopGrid;
export const SCOPE_SIZE=Object.freeze({width:1536,height:660});
// Physical face and camera envelope shared by scope display, bridge and chassis.
export const SCOPE_GEOMETRY=Object.freeze({width:6.05,height:3.14,x:-.60,y:.89,z:.395,bridgeZ:.425});
export const SCOPE_HOUSING_BOUNDS=Object.freeze({minX:-3.85,maxX:3.85,minY:-1.53,maxY:2.815,minZ:-.36,maxZ:.67});
export const CHANNEL_COLORS=RIBBON_STYLE.colors;
// The endpoint is the actual newest sample, shared by cone-to-screen bridge and scope.
export function cursorSamples(clip,index,compact=false){
 const grid=scopeGrid(compact),n=clip?.L?.length||0;if(!n||clip.R?.length!==n||clip.M?.length!==n)return null;
 const k=((Math.trunc(index)||0)%n+n)%n;
 return CHANNELS.map((channel,ch)=>({x:grid.right,y:grid.lanes[ch]-grid.amp*clip[channel][k],value:clip[channel][k],index:k,channel}));
}
export function heldCursorSamples(clip,index,heldIndex,compact=false){
 if(!Number.isInteger(heldIndex)||!clip?.L?.length)return null;
 const n=clip.L.length,k=((Math.trunc(index)||0)%n+n)%n,delta=((k-heldIndex)%n+n)%n;
 if(delta>=WINDOW_SAMPLES)return null;
 const grid=scopeGrid(compact),x=grid.left+(grid.right-grid.left)*(WINDOW_SAMPLES-1-delta)/(WINDOW_SAMPLES-1);
 const probes=cursorSamples(clip,heldIndex,compact);return probes?.map(q=>({...q,x}))??null;
}
// Routing annotation: vertices travel from the actual L/R probe points to the
// actual M probe point at the same sample time. These are connection guides,
// not interpolated audio. Keeping the rail beyond the time axis makes that clear.
export function routeProbe(start,end,progress){
 const u=Math.max(0,Math.min(1,progress)),x0=start.x,y0=start.y,x1=end.x,y1=end.y;
 const reach=Math.min(144,Math.abs(y1-y0)*(start.channel==='R'?.27:.50));
 return [x0+(x1-x0)*u+Math.sin(Math.PI*u)*reach,y0+(y1-y0)*u];
}
export function sampleWindow(data,end,window=WINDOW_SAMPLES,linear=false){
 const n=data?.length||0;if(!n)return new Float32Array(window);
 const start=(Number.isFinite(end)?Math.trunc(end):0)-window+1,arr=new Float32Array(window);
 for(let i=0;i<window;i++){const k=start+i;arr[i]=linear?(k<0||k>=n?0:data[k]):data[((k%n)+n)%n];}
 return arr;
}
export function svgTrace(data,end,{x=88,width=849,y=173,amp=84}={}){
 const all=sampleWindow(data,end);let out='';
 for(let i=0;i<all.length;i++)out+=(i?'L':'M')+(x+i*width/(all.length-1)).toFixed(2)+' '+(y-amp*all[i]).toFixed(2);
 return out;
}
export function createPrecisionScope(T){
 const canvas=document.createElement('canvas');canvas.width=1152;canvas.height=495;const ctx=canvas.getContext('2d');ctx?.setTransform(.75,0,0,495/660,0,0);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
 const screen=new T.Mesh(new T.PlaneGeometry(SCOPE_GEOMETRY.width,SCOPE_GEOMETRY.height),new T.MeshBasicMaterial({map:tex,depthWrite:true}));
 screen.position.x=SCOPE_GEOMETRY.x;screen.position.y=SCOPE_GEOMETRY.y;screen.position.z=SCOPE_GEOMETRY.z;screen.name='Flush anti-aliased PCM instrument screen';
 const W=SCOPE_SIZE.width,H=SCOPE_SIZE.height,X=desktopGrid.left,RIGHT=desktopGrid.right,WIDTH=RIGHT-X,colors=CHANNEL_COLORS;
 const division=desktopGrid.division;let prior=null,priorIndex=null,priorMono=null,priorCompact=null,priorFold=null,priorHeld=null,priorAmbient=null,last=-Infinity;
 const buffers=CHANNELS.map(()=>new Float32Array(WINDOW_SAMPLES));
 const ambientBands=CHANNELS.map((_,ch)=>ambientRibbonSamples(ch));
 function render(clip,index,mono,now=performance.now(),force=false,compact=false,fold=Number(mono),heldIndex=null,ambient=false){
  ambient=Boolean(ambient)&&!mono;
  const reveal=Math.max(0,Math.min(1,Math.round((Number.isFinite(fold)?fold:Number(mono))*40)/40));
  if(!ctx||!clip)return;if(!force&&prior===clip&&priorIndex===index&&priorMono===mono&&priorCompact===compact&&priorFold===reveal&&priorHeld===heldIndex&&priorAmbient===ambient)return;
  if(!force&&prior===clip&&priorMono===mono&&priorCompact===compact&&priorHeld===heldIndex&&priorAmbient===ambient&&now-last<31&&!(priorFold!==reveal&&(reveal===0||reveal===1)))return;
  prior=clip;priorIndex=index;priorMono=mono;priorCompact=compact;priorFold=reveal;priorHeld=heldIndex;priorAmbient=ambient;last=now;
  // Keep mobile marks readable in a physically small projected instrument.
  // The real 960 samples, chronology, equal channel scales and ±0.5 FS bounds
  // remain unchanged; the HTML console carries the full textual legend.
  const layout=scopeGrid(compact);
  const left=layout.left,right=layout.right,width=right-left,sy=layout.lanes;
  const glass=ctx.createLinearGradient(0,0,0,H);glass.addColorStop(0,'#101819');glass.addColorStop(.5,'#0a1113');glass.addColorStop(1,'#101618');ctx.fillStyle=glass;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#a7bbc144';ctx.lineWidth=2;ctx.strokeRect(6,6,W-12,H-12);
  if(ambient){
   // A visibly labelled illustration only on the silent pre-listening hero.
   // No grid scale, exact cursor, proof values or measured claim in this mode.
   ctx.textBaseline='middle';ctx.fillStyle='#d0d8d1';ctx.font=compact?'700 37px monospace':'600 22px monospace';
   ctx.fillText('AMBIENT SIGNAL STUDY',left,compact?36:27);
   ctx.textAlign='right';ctx.fillText('NO AUDIO',right,compact?36:27);ctx.textAlign='left';
   for(let ch=0;ch<3;ch++){
    const y=sy[ch],band=ambientBands[ch];ctx.strokeStyle='#829a983a';ctx.lineWidth=1.1;
    ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();
    ctx.fillStyle=colors[ch];ctx.font=compact?'700 67px monospace':'600 34px monospace';ctx.fillText(compact?CHANNELS[ch]:['LEFT','RIGHT','MONO'][ch],30,compact?y:y-62);
    drawSilkRibbon(ctx,{...band,left,right,y,amp:layout.amp*1.15,color:colors[ch],compact,decorative:true,mainWidth:compact?4.6:3.4});
   }
   ctx.fillStyle='#a6b8b7';ctx.font=compact?'600 30px monospace':'500 18px monospace';ctx.fillText('PLAY FOR LIVE PCM',left,compact?632:643);tex.needsUpdate=true;return;
  }

  ctx.fillStyle='#c7efef08';ctx.fillRect(right+17,compact?24:49,W-right-33,compact?612:555);
  if(!compact){ctx.fillStyle='#bdd2d30a';ctx.fillRect(9,9,W-18,30);
  ctx.textBaseline='middle';ctx.font='600 22px monospace';ctx.fillStyle='#b7c5c3';ctx.fillText('PCM SCOPE  /  48 kHz  /  ±0.5 FS',X,27);
  ctx.textAlign='right';ctx.fillStyle=mono?'#c2ead0':'#a7b7b8';ctx.fillText(mono?'MONO MONITOR':'STEREO MONITOR',1507,27);ctx.textAlign='left';}
  ctx.textBaseline='middle';
  ctx.lineWidth=compact?3:1;const divisions=compact?4:8;for(let i=0;i<=divisions;i++){const x=left+width*i/divisions;ctx.strokeStyle=i%2===0?'#64787e59':'#64787e29';ctx.beginPath();ctx.moveTo(x,compact?24:49);ctx.lineTo(x,compact?636:604);ctx.stroke()}
  for(let ch=0;ch<3;ch++){
   const y=sy[ch];for(let k=-2;k<=2;k++){if(compact&&Math.abs(k)===1)continue;const yy=y+k*layout.division/2;ctx.lineWidth=compact?(k===0?4:3):1;ctx.strokeStyle=k===0?(compact?'#829a9890':'#829a9866'):(compact?'#829a9842':'#829a9826');ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.stroke()}
   if(!compact){ctx.fillStyle='#9ab1ad';ctx.font='500 15px monospace';ctx.fillText('+0.5',55,y-division);ctx.fillText('−0.5',55,y+division);}
   ctx.fillStyle=colors[ch];ctx.font=compact?'700 86px monospace':'600 38px monospace';ctx.fillText(compact?CHANNELS[ch]:['LEFT','RIGHT','MONO'][ch],30,compact?y:y-102);
   const source=clip[CHANNELS[ch]],n=source.length,data=buffers[ch];const start=((Math.trunc(index)-WINDOW_SAMPLES+1)%n+n)%n;for(let i=0,j=start;i<WINDOW_SAMPLES;i++,j=(j+1)%n)data[i]=source[j];ctx.beginPath();
   // Live quantitative trace: one exact PCM centerline, decorative silk shading
   // and zero-area fill; the axes and sample bridge retain their exact mapping.
   const color=ch===2&&!mono?'#8da6a0':colors[ch];
   drawSilkRibbon(ctx,{data,left,right,y,amp:layout.amp,color,compact,mainWidth:compact?(ch===2&&mono?9:7.5):(ch===2&&mono?6:5)});

  }
  // Cursor across all channels at the newest actual sample. It is the same
  // endpoint tracked through the speaker-driven physical bridge.
  const probes=cursorSamples(clip,index,compact);
  if(probes){
   ctx.strokeStyle='#d5e5e080';ctx.lineWidth=compact?4:2;ctx.beginPath();ctx.moveTo(right,compact?20:49);ctx.lineTo(right,compact?640:604);ctx.stroke();
   // Mono does not mutate either input trace; only the routing annotation grows.
   if(reveal>0){for(let ch=0;ch<2;ch++){
    ctx.strokeStyle=colors[ch];ctx.lineWidth=compact?6.5:4.5;ctx.beginPath();
    for(let i=0;i<=24;i++){const [x,y]=routeProbe(probes[ch],probes[2],i/24*reveal);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
   }}
   for(let ch=0;ch<3;ch++){const q=probes[ch];ctx.fillStyle=ch===2&&!mono?'#8da6a0':colors[ch];ctx.strokeStyle='#102026';ctx.lineWidth=compact?3:2;ctx.beginPath();ctx.arc(q.x,q.y,compact?12:ch===2&&mono?8:5.5,0,Math.PI*2);ctx.fill();ctx.stroke();}
  }
  // Only draw a held probe at the genuine historical sample inside the current
  // acquisition window. The separately labelled frozen reading persists after
  // it moves outside this live plot; never put it at an invented x-coordinate.
  const held=heldCursorSamples(clip,index,heldIndex,compact);
  if(held&&held[0].x<right-6){
   const x=held[0].x;ctx.strokeStyle='#e9d7b7b0';ctx.lineWidth=compact?3:2;
   for(let y=compact?24:50;y<(compact?636:602);y+=24){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+12);ctx.stroke();}
   for(const q of held){ctx.beginPath();ctx.arc(q.x,q.y,compact?11:6,0,Math.PI*2);ctx.stroke();}
   if(!compact){ctx.textAlign='center';ctx.font='600 15px monospace';ctx.fillStyle='#e9d7b7';ctx.fillText('HELD',Math.max(left+36,Math.min(x,right-36)),48);ctx.textAlign='left';}
  }
  if(!compact){ctx.font='500 16px monospace';ctx.fillStyle='#9eb3af';
  for(let i=0;i<=4;i++){ctx.textAlign=i===0?'left':i===4?'right':'center';ctx.fillText(['−20','−15','−10','−5','0 ms'][i],X+WIDTH*i/4,619)}ctx.textAlign='left';
  ctx.fillStyle='#a6b8b7';ctx.font='600 22px monospace';ctx.fillText(mono?'MONO ACTIVE · ACTUAL TRACE / ILLUSTRATIVE FILL':'MONO PREVIEW · ACTUAL TRACE / ILLUSTRATIVE FILL',X,643);ctx.textAlign='right';ctx.fillText('M = (L + R) / 2',1506,643);ctx.textAlign='left';}tex.needsUpdate=true;
 }
 return {screen,canvas,update:render,inspect:()=>({index:priorIndex,fold:priorFold,heldIndex:priorHeld,compact:priorCompact,ambient:priorAmbient}),dispose(){tex.dispose();screen.geometry.dispose();screen.material.dispose()}};
}
