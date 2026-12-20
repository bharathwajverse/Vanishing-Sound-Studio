/** Physical screen visualization. Every vertex is an actual aligned PCM sample. */
export const CHANNELS=['L','R','M'];
export const WINDOW_SAMPLES=960; // 20 ms at the project's 48 kHz clock
export function sampleWindow(data,end,window=WINDOW_SAMPLES){
 const n=data?.length||0;if(!n)return new Float32Array(window);
 const start=(Number.isFinite(end)?Math.trunc(end):0)-window+1,arr=new Float32Array(window);
 for(let i=0;i<window;i++)arr[i]=data[((start+i)%n+n)%n];
 return arr;
}
export function svgTrace(data,end,{x=88,width=849,y=173,amp=84}={}){
 const all=sampleWindow(data,end);let out='';
 for(let i=0;i<all.length;i++)out+=(i?'L':'M')+(x+i*width/(all.length-1)).toFixed(2)+' '+(y-amp*all[i]).toFixed(2);
 return out;
}
export function createPrecisionScope(T){
 const canvas=document.createElement('canvas');canvas.width=1152;canvas.height=353;const ctx=canvas.getContext('2d');ctx?.setTransform(.75,0,0,353/470,0,0);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
 const screen=new T.Mesh(new T.PlaneGeometry(7.15,2.18),new T.MeshBasicMaterial({map:tex,depthWrite:true}));
 screen.position.z=.291;screen.name='Flush anti-aliased PCM instrument screen';
 const W=1536,H=470,X=103,RIGHT=1506,WIDTH=RIGHT-X,lanes=[106,235,364],colors=['#dfb99e','#9bc5ec','#b7eac9'];
 const amp=98,division=49;let prior=null,priorIndex=null,priorMono=null,last=-Infinity;
 const buffers=CHANNELS.map(()=>new Float32Array(WINDOW_SAMPLES));
 function render(clip,index,mono,now=performance.now(),force=false){
  if(!ctx||!clip)return;if(!force&&prior===clip&&priorIndex===index&&priorMono===mono)return;
  if(!force&&prior===clip&&priorMono===mono&&now-last<31)return;
  prior=clip;priorIndex=index;priorMono=mono;last=now;
  const glass=ctx.createLinearGradient(0,0,0,H);glass.addColorStop(0,'#172426');glass.addColorStop(1,'#0c1517');ctx.fillStyle=glass;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#a7bbc144';ctx.lineWidth=2;ctx.strokeRect(6,6,W-12,H-12);
  ctx.fillStyle='#bdd2d30a';ctx.fillRect(9,9,W-18,23);
  ctx.textBaseline='middle';ctx.font='600 18px monospace';ctx.fillStyle='#b7c5c3';ctx.fillText('PCM SCOPE  /  48 kHz  /  ±0.5 FS',X,23);
  ctx.textAlign='right';ctx.fillStyle=mono?'#c2ead0':'#a7b7b8';ctx.fillText(mono?'MONO MONITOR':'STEREO MONITOR',RIGHT,23);ctx.textAlign='left';
  ctx.lineWidth=1;for(let i=0;i<=8;i++){const x=X+WIDTH*i/8;ctx.strokeStyle=i%2===0?'#64787e59':'#64787e29';ctx.beginPath();ctx.moveTo(x,47);ctx.lineTo(x,418);ctx.stroke()}
  for(let ch=0;ch<3;ch++){
   const y=lanes[ch];ctx.lineWidth=1;for(let k=-2;k<=2;k++){const yy=y+k*division/2;ctx.strokeStyle=k===0?'#829a9866':'#829a9826';ctx.beginPath();ctx.moveTo(X,yy);ctx.lineTo(RIGHT,yy);ctx.stroke()}
   ctx.fillStyle='#9ab1ad';ctx.font='500 13px monospace';ctx.fillText('+0.5',55,y-division);ctx.fillText('−0.5',55,y+division);
   ctx.fillStyle=colors[ch];ctx.font='600 38px monospace';ctx.fillText(CHANNELS[ch],30,y);
   const source=clip[CHANNELS[ch]],n=source.length,data=buffers[ch];const start=((Math.trunc(index)-WINDOW_SAMPLES+1)%n+n)%n;for(let i=0,j=start;i<WINDOW_SAMPLES;i++,j=(j+1)%n)data[i]=source[j];ctx.beginPath();
   for(let i=0;i<data.length;i++){const x=X+WIDTH*i/(data.length-1),v=y-amp*data[i];i?ctx.lineTo(x,v):ctx.moveTo(x,v)}
   ctx.strokeStyle=ch===2&&!mono?'#8da6a0':colors[ch];ctx.lineWidth=ch===2&&mono?3.6:2.8;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  }
  ctx.font='500 16px monospace';ctx.fillStyle='#9eb3af';
  for(let i=0;i<=4;i++){ctx.textAlign=i===0?'left':i===4?'right':'center';ctx.fillText(['−20','−15','−10','−5','0 ms'][i],X+WIDTH*i/4,433)}ctx.textAlign='left';
  ctx.fillStyle='#a6b8b7';ctx.font='600 18px monospace';ctx.fillText(mono?'MONO OUTPUT ACTIVE · ACTUAL SAMPLES':'MONO PREVIEW · ACTUAL SAMPLES',X,454);ctx.textAlign='right';ctx.fillText('M = (L + R) / 2',RIGHT,454);ctx.textAlign='left';tex.needsUpdate=true;
 }
 return {screen,update:render,dispose(){tex.dispose();screen.geometry.dispose();screen.material.dispose()}};
}
