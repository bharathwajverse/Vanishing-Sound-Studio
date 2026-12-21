import {mountStudioDepth,depthJourney} from './v7-studio-depth.mjs';
import {svgTrace} from './precision-scope.mjs';
import {createPhotoScope,photoScopeSvgFrame,PHOTO_SCOPE_LAYOUT} from './photo-scope.mjs';
import {mountPhotoMeter} from './photo-meter.mjs';
import {mountPhotoCone} from './photo-cone-response.mjs';
import {mountPhotoSignalRoute} from './photo-signal-route.mjs';
import {mainCameraReframe,mountMainSceneMotion} from './scene-main-motion.mjs';
const clamp=x=>Math.min(1,Math.max(0,Number(x)||0));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const FULL=[0,0,1672,941],MACRO=[190,275,820,462],ENTRY_WIDE=[55,65,1580,889],BENCH=[410,235,1140,642],DISCOVERY_BENCH=[650,330,900,506],MOBILE_BENCH=[668,330,888,500];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function photoCameraFrame(progress,entry=1,{mobile=false,reduced=false,admitting=false}={}){
 if(admitting){if(reduced)return FULL;const t=clamp(entry);return t<.62?mix(MACRO,ENTRY_WIDE,smooth((t-.08)/.54)):mix(ENTRY_WIDE,FULL,smooth((t-.62)/.23));}
 const target=mobile?MOBILE_BENCH:reduced?BENCH:mix(BENCH,DISCOVERY_BENCH,smooth((progress-.70)/.30));return mix(FULL,target,reduced?Number(progress>=.34):smooth((progress-.23)/.36));
}
/** Portrait-only physical camera; the source is not stretched or duplicated.
 * Wide join is exact. Early inspection may intentionally crop the far-right
 * housing; full instrument and controls are restored before listening bench. */
const PORTRAIT_SHOTS=[[0,FULL],[.115,[135,145,930,735]],[.23,[35,54,1530,861]],[.34,[560,246,1010,650]],[.47,[650,305,910,550]],[.59,[690,330,860,516]],[1,[728,377,812,475]]];
export function portraitCameraFrame(progress,entry=1,{reduced=false,admitting=false}={}){
 const p=clamp(progress),t=clamp(entry);
 if(admitting){if(reduced)return FULL;const macro=[160,190,780,720],wide=[55,65,1580,889];return t<.62?mix(macro,wide,smooth((t-.08)/.54)):mix(wide,FULL,smooth((t-.62)/.23));}
 if(reduced)return p<.34?FULL:PORTRAIT_SHOTS[5][1];
 for(let i=1;i<PORTRAIT_SHOTS.length;i++){const [a,from]=PORTRAIT_SHOTS[i-1],[b,to]=PORTRAIT_SHOTS[i];if(p<=b)return mix(from,to,smooth((p-a)/(b-a)));}
 return PORTRAIT_SHOTS.at(-1)[1];
}
export const heroPlateOpacity=()=>1; // persistent sole equipment stage; no alternate camera dissolved underneath.
export const approvedScreenTrace=(data,index,lane)=>svgTrace(data,index,{x:PHOTO_SCOPE_LAYOUT.left,width:PHOTO_SCOPE_LAYOUT.right-PHOTO_SCOPE_LAYOUT.left,y:PHOTO_SCOPE_LAYOUT.lanes[lane],amp:PHOTO_SCOPE_LAYOUT.amp});
export function visualizerSvgPaths(band,lane,amp=90){
 const y=[54,127,199][lane],n=band.data.length,x=i=>30+401*i/(n-1),center=i=>y-amp*band.data[i],width=i=>amp*band.widths[i];
 const p=(i,v)=>x(i).toFixed(2)+' '+v.toFixed(2);
 let core='M';for(let i=0;i<n;i++)core+=(i?'L':'')+p(i,center(i));
 if(band.silent)return {core,outline:''};
 let outline='M';for(let i=0;i<n;i++)outline+=(i?'L':'')+p(i,center(i)-width(i));
 for(let i=n-1;i>=0;i--)outline+='L'+p(i,center(i)+width(i));
 return {core,outline:outline+'Z'};
}
const SVG_NS='http://www.w3.org/2000/svg';
function svg(name,attrs={}){const el=document.createElementNS(SVG_NS,name);for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));return el}
/** A single exact approved photograph throughout entry, scroll and bench.
 * The camera is a reversible viewBox reframe of the same photograph, not 3D
 * geometry. Its embedded monitor contains the actual live/held PCM chart. */
export function mountApprovedHero({world,visual,status}){
 if(!world||!visual||!status)return {ready:Promise.resolve(false),place(){},update(){},refresh(){},reset(){},setEntryProgress(){},inspect:()=>({loaded:false})};
 const plate=document.createElement('figure');
 plate.className='approved-hero-plate';plate.setAttribute('aria-hidden','true');plate.dataset.visible='false';
 const artwork=svg('svg',{viewBox:FULL.join(' '),preserveAspectRatio:'xMidYMid meet',role:'presentation'});
 const photo=svg('image',{id:'approved-original-photo',href:'assets/approved-studio-hero.png',x:0,y:0,width:1672,height:941,preserveAspectRatio:'none'});artwork.append(photo);const depthFO=svg('foreignObject',{x:0,y:0,width:1672,height:941,visibility:'hidden'}),depthCanvas=document.createElement('canvas');depthCanvas.width=1672;depthCanvas.height=941;depthCanvas.style.cssText='position:static;inset:auto;display:block;width:100%;height:100%';depthFO.append(depthCanvas);artwork.append(depthFO);let depth=null,depthActive=false,depthT=0,depthLock=false,depthAllowed=false,depthSettle=0,depthReveal=0,lastDepthMove=0,alignStart=0,alignFrom=0,alignFrame=0;const hideDepth=()=>{depthActive=false;depthT=0;depthFO.setAttribute('visibility','hidden');photo.setAttribute('visibility','visible')};
 const defs=svg('defs'),clip=svg('clipPath',{id:'approved-screen-clip'}),poly=svg('path',{d:'M884 473 Q884 468 890 468 L1329 456 Q1336 456 1336 463 L1336 695 Q1336 701 1328 701 L889 699 Q883 699 883 692 Z'});
 clip.append(poly);defs.append(clip);
 const glass=svg('linearGradient',{id:'approved-screen-glass',x1:'0',x2:'0',y1:'0',y2:'1'});for(const [offset,col] of [['0%','#141d18'],['54%','#101714'],['100%','#101814']])glass.append(svg('stop',{offset,'stop-color':col}));defs.append(glass);artwork.append(defs);
 const mainMotion=mountMainSceneMotion(svg,artwork,defs,visual);
 const cone=mountPhotoCone(svg,artwork,defs);
 const measured=svg('g',{'clip-path':'url(#approved-screen-clip)',visibility:'hidden'});
 measured.append(svg('path',{d:'M880 465 L1341 451 L1341 706 L880 706 Z',fill:'url(#approved-screen-glass)'}));
 const screen=svg('g',{transform:'matrix(1 -0.026 .003 1 885 474)'});
 const screenCanvas=document.createElement('canvas');screenCanvas.width=900;screenCanvas.height=456;
 screenCanvas.style.cssText='position:static;inset:auto;display:block;width:100%;height:100%';
 const ctx=screenCanvas.getContext('2d'),scope=ctx?createPhotoScope(ctx):null,screenFO=svg('foreignObject',{x:0,y:0,width:450,height:228});
 const paths=[],halos=[],tags=[];
 if(scope){ctx.setTransform(2,0,0,2,0,0);screenFO.append(screenCanvas);screen.append(screenFO);}
 else {
  const colors=['#e4b997','#a9d0fa','#c4f5d8'];for(let i=0;i<3;i++){
   const y=PHOTO_SCOPE_LAYOUT.lanes[i];screen.append(svg('path',{d:'M38 '+y+'H431',stroke:'#b9cdba',opacity:.15,fill:'none'}));
   const tag=svg('text',{x:12,y:y-20,fill:colors[i],'font-family':'monospace','font-size':12});tag.textContent=['L','R','M'][i];screen.append(tag);tags.push(tag);
   const halo=svg('path',{fill:colors[i],stroke:'none',opacity:.35}),path=svg('path',{stroke:colors[i],fill:'none','stroke-width':1.6});screen.append(halo,path);halos.push(halo);paths.push(path);
  }
 }
 const legend=svg('text',{x:431,y:15,'text-anchor':'end',fill:'#b7c7b9','font-family':'monospace','font-size':9});if(!scope)screen.append(legend);measured.append(screen);artwork.append(measured);
 const meter=mountPhotoMeter(svg,artwork),route=mountPhotoSignalRoute(svg,artwork,defs);
 plate.append(artwork);
 const attribution=document.createElement('figcaption');plate.append(attribution);world.append(plate);
 let loaded=false,failed=false,progress=0,entry=1,played=false,current=null,mode='ambient',playing=false,
     readyDone=false,resolveReady,lastView='',exact=false,fallbackGains=[null,null,null],lastFallback=null;
 const ready=new Promise(resolve=>resolveReady=resolve);
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mobile=()=>matchMedia('(max-width:760px)').matches;const portrait=()=>matchMedia('(max-width:760px) and (orientation:portrait) and (min-height:541px)').matches;
 const admitting=()=>document.documentElement.dataset.admission==='active'||document.documentElement.dataset.admission==='booting';
 function refresh(){
  const isEntering=admitting(),small=mobile(),reduced=reduce();
  const z=isEntering?0:reduced?Number(progress>=.34):smooth((progress-.23)/.36);
  if(loaded&&!reduced&&!depth&&!failed)depth=mountStudioDepth(depthCanvas,{onLost:()=>{hideDepth();refresh()}});const alignGain=depthLock?Math.max(0,1-(performance.now()-alignStart)/110):1;const revealGain=depthAllowed?Math.min(1,Math.max(0,(performance.now()-depthReveal)/130)):0;const t=!isEntering&&!reduced&&!played&&!playing&&!exact?(depthLock?alignFrom*alignGain:.9*depthJourney(progress)*revealGain):0;depthActive=t>.001&&depth?.ready()&&depth.render(t);depthT=depthActive?t:0;if(depthActive){photo.setAttribute('visibility','hidden');depthFO.setAttribute('visibility','visible')}else hideDepth();const options={mobile:small,reduced,admitting:isEntering};mainMotion.update(progress,options);
  const frame=portrait()?portraitCameraFrame(progress,entry,options):mainCameraReframe(photoCameraFrame(progress,entry,options),progress,options);if(portrait()){const width=visual.clientWidth||window.innerWidth;const height=Math.round(width*frame[3]/frame[2]),top=58;visual.style.setProperty('--portrait-photo-height',height+'px');visual.style.setProperty('--portrait-photo-top',top+'px');}else{visual.style.removeProperty('--portrait-photo-height');visual.style.removeProperty('--portrait-photo-top');}const view=frame.map(v=>v.toFixed(3)).join(' ');if(view!==lastView){artwork.setAttribute('viewBox',view);lastView=view;}
  plate.style.setProperty('--photo-move',z.toFixed(4));plate.dataset.entry=String(isEntering);plate.dataset.visible=String(loaded);
  plate.dataset.failed=String(failed);plate.dataset.playing=String(playing);
  const scrub=Number(document.querySelector('.admission[data-scroll-scrubbing="true"]')?.dataset.scrollProgress??0);route.update({progress,reduced,admitting:isEntering,admissionScrub:Number.isFinite(scrub)?clamp(scrub):0,projectPoint:depthActive?depth.project:null,projectionKey:depthT.toFixed(4),clip:current?.[0],index:current?.[1]??0,mono:!!current?.[2],playing:!!current?.[3]});
  const text=failed?'STUDIO IMAGE UNAVAILABLE · AUDIO CONTROLS REMAIN AVAILABLE':mode==='measured'?'SIGNAL STUDIO · ALIGNED 20 ms PCM':mode==='reactive'?'SIGNAL STUDIO · AUDIO-REACTIVE VISUALIZER · NOT PCM':'SIGNAL STUDIO · AMBIENT ART · NO AUDIO';
  if(status.textContent!==text)status.textContent=text;if(attribution.textContent!==text)attribution.textContent=text;
 }
 function draw(force=false){
  if(!current)return;const [clipData,index,mono,active,heldIndex]=current;
  playing=!!active;if(active||mono)played=true;mode=exact?'measured':played?'reactive':'ambient';
  if(!clipData?.L?.length){cone.reset();return;}
  cone.update(clipData,index,mono,active,Number(document.getElementById('volume')?.value??45)/100,reduce());
  if(mode==='ambient'){measured.setAttribute('visibility','hidden');meter.reset();return;}
  meter.update(clipData,index,mono,active,Number(document.getElementById('volume')?.value??45)/100);
  measured.setAttribute('visibility','visible');
  const opts={clip:clipData,index,mono,playing:!!active,mode,heldIndex,force};
  if(scope)scope.update(opts);
  else { // Use the identical labelled chart modes if 2D canvas is unavailable.
   if(lastFallback?.clip===clipData&&lastFallback.index===index&&lastFallback.mode===mode&&lastFallback.mono===mono&&lastFallback.active===active&&lastFallback.heldIndex===heldIndex&&!force)return;
   if(lastFallback?.clip!==clipData||lastFallback.mode!==mode||(!active&&lastFallback.index!==index))fallbackGains=[null,null,null];
   const frame=photoScopeSvgFrame({...opts,previousGains:fallbackGains});if(!frame)return;fallbackGains=frame.gains;
   for(let i=0;i<3;i++){paths[i].setAttribute('d',frame.lanes[i].core);halos[i].setAttribute('d',frame.lanes[i].outline);}tags[2].textContent=mono?'M':'M / PREVIEW';
   legend.textContent=frame.heading;lastFallback={clip:clipData,index,mode,mono,active,heldIndex};
  }
 }
 const complete=ok=>{if(readyDone)return;readyDone=true;loaded=ok;failed=!ok;refresh();resolveReady(ok)};
 photo.addEventListener('load',()=>complete(true),{once:true});photo.addEventListener('error',()=>complete(false),{once:true});
 const preload=new Image();preload.onload=()=>{if(preload.decode)preload.decode().catch(()=>{}).finally(()=>complete(true));else complete(true)};preload.onerror=()=>complete(false);preload.src='assets/approved-studio-hero.png';
 const observer=new MutationObserver(refresh);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-admission']});
 const resize=()=>{refresh();draw(true);};window.addEventListener('resize',resize,{passive:true});window.addEventListener('vanish-admission-scrub',refresh);const audioControl=e=>e.target?.closest?.('#play,#start-listen,#advance,#replay,#mono,#stereo,#preset,#scope-view,#same-recording,#capture-now');function alignTick(){alignFrame=0;refresh();if(depthActive&&depthLock&&!playing&&!played&&!reduce()&&performance.now()-alignStart<110)alignFrame=requestAnimationFrame(alignTick)}function alignForAudio(e){if(!audioControl(e)||depthLock)return;cancelAnimationFrame(alignFrame);clearTimeout(depthSettle);depthSettle=0;depthAllowed=false;depthLock=true;alignStart=performance.now();alignFrom=depthT;alignTick()}function activateDepth(){depthSettle=0;if(depthAllowed||depthLock||played||playing||exact||admitting()||reduce()||progress<=.005||progress>=.23)return;depthAllowed=true;depthReveal=performance.now();function revealTick(){alignFrame=0;refresh();if(depthAllowed&&!depthLock&&!played&&!playing&&progress>.005&&progress<.23&&performance.now()-depthReveal<130)alignFrame=requestAnimationFrame(revealTick)}cancelAnimationFrame(alignFrame);revealTick()}function scheduleDepth(next){const now=performance.now(),dt=lastDepthMove?now-lastDepthMove:0,dp=Math.abs(next-progress);lastDepthMove=now;if(next<=.005||next>=.23||played||playing||exact||admitting()||reduce()){clearTimeout(depthSettle);depthSettle=0;depthAllowed=false;return}if(depthAllowed||depthLock)return;clearTimeout(depthSettle);depthSettle=setTimeout(activateDepth,dt>=14&&dp>0&&dp/Math.max(16,dt)<.00018?20:180)}document.addEventListener('pointerdown',alignForAudio,true);document.addEventListener('focusin',alignForAudio,true);refresh();
 return {ready,place(p){const next=clamp(p);if(depthLock&&Math.abs(next-progress)>.015&&!playing&&!played&&!document.activeElement?.closest?.('#play,#start-listen,#advance,#replay,#mono,#stereo,#preset,#scope-view,#capture-now')){cancelAnimationFrame(alignFrame);alignFrame=0;depthLock=false}scheduleDepth(next);progress=next;draw();refresh();},update(c,i,m,p,h){current=[c,i,m,p,h];draw();refresh();},setEntryProgress(t){entry=clamp(t);refresh();},setExact(next){exact=!!next;draw(true);refresh();},refresh,
 clearRecording(){clearTimeout(depthSettle);depthSettle=0;depthAllowed=false;cancelAnimationFrame(alignFrame);alignFrame=0;depthLock=false;cone.reset();meter.reset();scope?.reset();played=false;playing=false;mode='ambient';current=null;fallbackGains=[null,null,null];lastFallback=null;measured.setAttribute('visibility','hidden');refresh();},
 reset(){clearTimeout(depthSettle);depthSettle=0;depthAllowed=false;cancelAnimationFrame(alignFrame);alignFrame=0;depthLock=false;cone.reset();meter.reset();scope?.reset();route.reset();played=false;playing=false;mode=exact?'measured':'ambient';current=null;entry=0;fallbackGains=[null,null,null];lastFallback=null;measured.setAttribute('visibility','hidden');refresh();},
 inspect:()=>({loaded,failed,progress,entry,mode,frame:artwork.getAttribute('viewBox'),scope:scope?.inspect(),exact,mainMotion:mainMotion.inspect(),depth:{...depth?.inspect(),active:depthActive,t:depthT},cone:cone.inspect(),route:route.inspect()}),
 dispose(){clearTimeout(depthSettle);cancelAnimationFrame(alignFrame);document.removeEventListener('pointerdown',alignForAudio,true);document.removeEventListener('focusin',alignForAudio,true);observer.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('vanish-admission-scrub',refresh);route.dispose();cone.dispose();mainMotion.dispose();depth?.dispose();plate.remove();}};
}
