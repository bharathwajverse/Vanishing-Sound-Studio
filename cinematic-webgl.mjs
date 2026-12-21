import {ROUTE_ANCHORS} from './photo-signal-route.mjs';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
export const cinematicProfile=(p)=>{p=clamp(p);const ease=(a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)};return {reveal:ease(0,.71),split:ease(.24,.66),fade:1-ease(.79,1)};};
// The existing photograph defines both physical landmarks. Only the silk
// geometry is 3D; project them through the same live viewBox/camera.
export function projectedOpeningAnchors(matrix,rect){
 if(!matrix||!rect?.width||!rect?.height)return null;
 const project=([x,y])=>[(matrix.a*x+matrix.c*y+matrix.e-rect.left)/rect.width*2-1,1-(matrix.b*x+matrix.d*y+matrix.f-rect.top)/rect.height*2];
 return {source:project(ROUTE_ANCHORS.speaker),destination:project(ROUTE_ANCHORS.monitor)};
}
export function activeOpeningAnchors(matrix,rect){
 const a=globalThis.VanishRoom?.openingAnchors?.(rect);
 return a&&[a.source,a.destination].every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite))?a:projectedOpeningAnchors(matrix,rect);
}
export function cinematicMesh(length=180,width=24){const vertices=[],indices=[];for(let i=0;i<=length;i++)for(let j=0;j<=width;j++)vertices.push(i/length,j/width*2-1);for(let i=0;i<length;i++)for(let j=0;j<width;j++){const a=i*(width+1)+j,b=a+width+1;indices.push(a,b,a+1,b,b+1,a+1);}return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)};}
export function mountCinematicWebGL({overlay,reduced=false,clockOrigin=null}={}){
 const fallback={setProgress(){},setScrollProgress(){},setPointer(){},impulse(){},setActive(){},dispose(){},inspect:()=>({renderer:'compatible',frames:0,active:false})};
 if(!overlay||reduced||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||typeof Worker==='undefined')return fallback;
 const panel=overlay.querySelector('.admission__panel')||overlay,canvas=document.createElement('canvas');
 if(typeof canvas.transferControlToOffscreen!=='function')return fallback;
 canvas.className='cinematic-webgl';canvas.setAttribute('aria-hidden','true');canvas.style.visibility='hidden';panel.prepend(canvas);
 let worker;
 try{worker=new Worker(new URL('cinematic-worker.js',document.baseURI));}
 catch(e){canvas.remove();return fallback;}
 let progress=0,active=true,disposed=false,failed=false,ready=false,inFlight=false,raf=0,frames=0,last=0,time=0,px=0,py=0,tx=0,ty=0,ix=0,iy=0,pulse=0,manual=false,dirty=true,scrub=null,scrubBase=0,anchors=null,meshTriangles=0,particleCount=0,error=0,sequence=0,watchdog=0;
 const origin=clockOrigin??(globalThis.OpeningClock?.elapsed?.(performance.now())??performance.now()),media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function cancel(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
 function schedule(){const paused=globalThis.OpeningClock?.isPaused?.()&&!manual;if(!raf&&ready&&!inFlight&&active&&!disposed&&!failed&&!document.hidden&&!media?.matches&&!paused&&(dirty||(!manual&&time<3.30)||pulse>.015||Math.abs(tx-px)+Math.abs(ty-py)>.005))raf=requestAnimationFrame(render)}
 function disable(){if(failed||disposed)return;failed=true;clearTimeout(watchdog);cancel();canvas.style.visibility='hidden';delete overlay.dataset.cinematicWebgl;worker?.terminate();}
 function visibility(){cancel();schedule()}
 function loss(e){e.preventDefault?.();disable()}
 function preference(){if(media.matches){canvas.style.visibility='hidden';delete overlay.dataset.cinematicWebgl;cancel()}else if(!failed&&!disposed){dirty=true;schedule()}}
 function setPointer(x,y){if(globalThis.OpeningClock?.isPaused?.()&&!manual)return;tx=clamp(x,-1,1);ty=clamp(y,-1,1);dirty=true;schedule()}
 function impulse(x,y){if(globalThis.OpeningClock?.isPaused?.()&&!manual)return;ix=clamp(x,-1,1);iy=clamp(y,-1,1);pulse=1;dirty=true;schedule()}
 function mouse(e){const b=panel.getBoundingClientRect();if(b.width&&b.height)setPointer((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2)}
 function click(e){mouse(e);impulse(tx,ty)}
 function render(now){
  raf=0;if(disposed||failed||!active||document.hidden||media?.matches||(globalThis.OpeningClock?.isPaused?.()&&!manual))return;dirty=false;
  const dt=last?Math.min(.05,(now-last)*.001):0;last=now;
  time=manual?progress*4.08:Math.max(0,((globalThis.OpeningClock?.elapsed?.(now)??now)-origin)/1000);
  px+=(tx-px)*Math.min(1,dt*6);py+=(ty-py)*Math.min(1,dt*6);pulse*=Math.exp(-dt*2.7);
  if(!manual)progress=Math.min(.78,time/4.08);
  const b=canvas.getBoundingClientRect(),dpr=Math.min(1.25,window.devicePixelRatio||1,Math.sqrt(1100000/Math.max(1,b.width*b.height))),w=Math.max(1,Math.round(b.width*dpr)),h=Math.max(1,Math.round(b.height*dpr));
  const stage=document.querySelector('.approved-hero-plate svg'),mapped=anchors=activeOpeningAnchors(stage?.getScreenCTM?.(),b);
  if(!mapped){canvas.style.visibility='hidden';delete overlay.dataset.cinematicWebgl;return;}
  const f=cinematicProfile(progress);inFlight=true;
  worker.postMessage({kind:'frame',sequence:++sequence,w,h,anchors:mapped,time,phase:progress,reveal:.02+.98*f.reveal,fade:f.fade*(scrub===null?1:clamp(1-(scrub-.32)/.26)),grow:.12+.88*Math.min(1,Math.max(0,(progress-.08)/.34)),pointer:[px,py],impact:[ix,iy],pulse});
 }
 worker.onmessage=e=>{
  if(disposed||failed)return;
  const f=e.data;
  if(f.kind==='failed'){error=f.reason;disable();return}
  if(f.kind==='initialized'){clearTimeout(watchdog);ready=true;meshTriangles=f.meshTriangles;particleCount=f.particleCount;dirty=true;schedule();return}
  if(f.kind==='drawn'){
   inFlight=false;frames=f.frames;error=f.glError;
   if(active&&!media?.matches&&!document.hidden){canvas.style.visibility='visible';overlay.dataset.cinematicWebgl='ready'}
   schedule();
  }
 };
 worker.onerror=e=>{error='worker unavailable';disable();};
 try{const offscreen=canvas.transferControlToOffscreen();worker.postMessage({kind:'init',canvas:offscreen},[offscreen]);watchdog=setTimeout(()=>{error='worker initialization timeout';disable()},2400);}
 catch(e){worker.terminate();canvas.remove();return fallback}
 const unsubscribe=globalThis.OpeningClock?.subscribe?.(()=>{cancel();dirty=true;schedule()});
 const resize=()=>{dirty=true;schedule()};
 window.addEventListener('resize',resize,{passive:true});canvas.addEventListener('webglcontextlost',loss);document.addEventListener('visibilitychange',visibility);media?.addEventListener('change',preference);overlay.addEventListener('pointermove',mouse,{passive:true});overlay.addEventListener('pointerdown',click,{passive:true});
 return {
  setProgress(p){progress=clamp(p);manual=true;dirty=true;schedule()},
  setScrollProgress(p){if(scrub===null)scrubBase=progress;scrub=clamp(p);progress=scrubBase+(1-scrubBase)*scrub;manual=true;dirty=true;schedule()},setPointer,impulse,
  setActive(v){active=!!v;if(active){dirty=true;schedule()}else{cancel();canvas.style.visibility='hidden';delete overlay.dataset.cinematicWebgl}},
  inspect(){return {renderer:failed?'compatible':frames?'webgl-worker':'initializing',frames,active:active&&!failed,progress,meshTriangles,particleCount,projectedAnchors:anchors,scrub,displacement:false,glError:error}},
  dispose(){if(disposed)return;disposed=true;clearTimeout(watchdog);cancel();unsubscribe?.();window.removeEventListener('resize',resize);canvas.removeEventListener('webglcontextlost',loss);document.removeEventListener('visibilitychange',visibility);media?.removeEventListener('change',preference);overlay.removeEventListener('pointermove',mouse);overlay.removeEventListener('pointerdown',click);worker.terminate();canvas.remove();delete overlay.dataset.cinematicWebgl}
 };
}
