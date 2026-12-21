import {fractureOrigin,mountAdmissionFracture} from './admission-fracture.mjs';
import {mountCinematicWebGL,activeOpeningAnchors,cinematicProfile} from './cinematic-webgl.mjs';
const svgNS='http://www.w3.org/2000/svg';
export function admissionPaths(clip,index=0){
 const n=clip?.L?.length;
 if(!n||clip.R?.length!==n||clip.M?.length!==n)return null;
 const base=[106,106,106];
 index=Number.isFinite(index)?index:0;
 return ['L','R','M'].map((key,ch)=>Array.from({length:240},(_,i)=>{
  const j=((Math.trunc(index)+i*4)%n+n)%n;
  return (i?'L':'M')+(42+i*(636/239)).toFixed(2)+' '+(base[ch]-clip[key][j]*108).toFixed(2);
 }).join(' '));
}
// One authored, softly tapered ribbon starts as a single directional signal
// guide, then divides into three visual lanes. This is opening art, not PCM.
const fadeEdge=t=>Math.pow(Math.max(0,Math.sin(Math.PI*t)),1.12);
function mainCenter(t){const env=fadeEdge(t);return 106+env*(35*Math.sin(2*Math.PI*(1.06*t-.06)) + 5*Math.sin(2*Math.PI*2.1*t+.36));}
function mainWidth(t){return fadeEdge(t)*(5+26*Math.abs(Math.cos(2*Math.PI*(.68*t-.14))))}
function bezier(points){let d=`M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)],p=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],q=[c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6];d+=`C${p[0].toFixed(2)} ${p[1].toFixed(2)} ${q[0].toFixed(2)} ${q[1].toFixed(2)} ${c[0].toFixed(2)} ${c[1].toFixed(2)}`;}return d;}
export function admissionRibbonGeometry(branch=null,strands=9){
 const count=64,layers=Math.max(3,Math.min(13,Math.trunc(strands)||9)),join=.56,joinX=42+636*join,joinY=mainCenter(join);
 const center=t=>branch===null?mainCenter(t):branch==='trunk'?mainCenter(t*join):joinY+(106+(branch-1)*56-joinY)*(t*t*(3-2*t))+fadeEdge(t)*8*Math.sin(2*Math.PI*(1.44*t+branch*.16));
 const width=t=>branch===null?mainWidth(t):branch==='trunk'?mainWidth(t*join)*Math.min(1,Math.max(0,(1-t)/.24)):fadeEdge(t)*(5.5+5*Math.sin(2*Math.PI*t+branch*.26)**2);
 const x=t=>branch===null?42+636*t:branch==='trunk'?42+(joinX-42)*t:joinX+(678-joinX)*t;
 const curve=k=>Array.from({length:count+1},(_,i)=>{const t=i/count;return [x(t),center(t)+width(t)*k];});
 const top=curve(-1),bottom=curve(1).reverse(),silhouette=bezier(top)+bezier(bottom).replace(/^M/,'L')+'Z';
 const lines=Array.from({length:layers},(_,i)=>bezier(curve((i-(layers-1)/2)/((layers-1)/2))));
 return {silhouette,lines,start:[x(0),center(0)],end:[x(1),center(1)]};
}
// Backward-compatible helper for any audit tools which read authored paths.
export function admissionRibbonPaths(channel=null,strands=9){return admissionRibbonGeometry(channel,strands).lines;}
// A renderer may be slow on a cold load. Never start cinematic time until a
// genuine rendered frame is confirmed, or the known-compatible view is chosen.
export function createAdmissionGate({limit=16000,schedule=setTimeout,unschedule=clearTimeout,timeoutStatus='compatible'}={}){
 let status='loading',pending=null;
 function cancel(){if(!pending)return;unschedule(pending.timer);pending=null;}
 function report(next){
  if(!['photo','unavailable','webgl','compatible'].includes(next))return;
  status=next;
  if(pending){const {begin}=pending;cancel();begin(status);}
 }
 function wait(begin,onTimeout=()=>{}){
  cancel();
  if(status!=='loading'){begin(status);return ()=>{};}
  const request={begin,timer:null};
  pending=request;
  request.timer=schedule(()=>{if(pending!==request)return;onTimeout();if(pending===request)report(timeoutStatus);},limit);
  return ()=>{if(pending===request)cancel();};
 }
 return {report,wait,status:()=>status};
}
// Accumulate intentional downward gestures, not tiny touchpad jitter.
export function admissionScrollIntent({threshold=64,windowMs=240}={}){
 let amount=0,last=-Infinity;
 return (delta,now)=>{
  if(!Number.isFinite(delta)||!Number.isFinite(now))return false;
  if(now-last>windowMs||delta<0)amount=0;
  last=now;
  amount+=Math.max(0,delta);
  if(amount<threshold)return false;
  amount=0;return true;
 };
}
export function admissionScrollProgress(y,origin,viewport){
 const distance=Math.max(140,Math.min(200,viewport*.22));
 return Math.max(0,Math.min(1,(y-origin)/distance));
}
export function mountAdmission({clip,root,onDone=()=>{},onCueEnter,onStart=()=>{},waitForReady,force=false}={}){
 const paths=admissionPaths(clip);
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 if(!paths||media.matches||(!force&&(location.hash||window.__skipColdOpening))){onDone();return ()=>{};}
 const overlay=document.createElement('section');
 overlay.className='admission';overlay.dataset.preparing='true';overlay.dataset.introStyle=new URLSearchParams(location.search).get('intro')==='poster'?'poster':'broadcast';
 overlay.setAttribute('aria-label','Opening sequence');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.innerHTML='<div class="admission__panel"><div class="admission__preparation" role="status" aria-live="polite"><span>01 / STUDIO STUDY</span><strong>Tuning the<br>listening room.</strong><div class="preparation-spectrum" aria-hidden="true"><div class="preparation-spectrum__rail"><span>STUDIO / 004</span><span>ILLUSTRATIVE SIGNAL</span></div><svg viewBox="0 0 320 115" focusable="false"><path d="M6 57C34 57 43 19 72 19S115 95 144 95 187 19 216 19 259 57 314 57"/><path d="M6 57C38 57 51 34 80 34S122 80 152 80 192 34 224 34 275 57 314 57"/><path d="M6 57C40 57 55 43 90 43S126 71 161 71 197 43 240 43 280 57 314 57"/></svg><div class="preparation-spectrum__bands"><i></i><i></i><i></i><i></i><i></i></div></div><small>'+ (new URLSearchParams(location.search).get('scene')==='3d'?'Preparing real-time geometry and material lighting.':'Preparing the approved studio photograph.') +' Audio is off until you choose it.</small></div><div class="admission__compatibility" role="status">STUDIO IMAGE UNAVAILABLE · AUDIO EXPERIMENT STILL WORKS</div><div class="admission__curtain" aria-hidden="true"></div><div class="admission__exposure" aria-hidden="true"><i></i><i></i></div><div class="admission__shutter" aria-hidden="true"></div><div class="admission__register"><span class="admission__identity"><b>VS</b> STUDIO / 004</span><span>THE LISTENING EXPERIMENT <i></i></span></div><div class="admission__figure"><svg viewBox="0 0 720 212" aria-hidden="true"><defs><linearGradient id="admissionRouteGradient" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#efdbc1"/><stop offset=".25" stop-color="#eab78d"/><stop offset=".51" stop-color="#dec1a2"/><stop offset=".76" stop-color="#d6cbbc"/><stop offset="1" stop-color="#c2deeb"/></linearGradient></defs><g class="admission__signal"></g></svg><div class="admission__legend" aria-hidden="true"><span>STYLIZED SIGNAL STUDY</span><span>REAL AUDIO IN STUDIO</span></div></div><svg class="admission__relay-focus" aria-hidden="true" viewBox="0 0 1 1"><g class="admission__relay-ring"><circle class="relay-ring__guide" r="1"/><circle class="relay-ring__arc relay-ring__arc--a" r="1" pathLength="360"/><circle class="relay-ring__arc relay-ring__arc--b" r="1" pathLength="360"/><circle class="relay-ring__arc relay-ring__arc--c" r="1" pathLength="360"/><circle class="relay-ring__center" r=".05"/></g></svg><div class="admission__banner" aria-hidden="true"><div class="admission__banner-rail"><span><i></i> SOUND STUDY</span><span>01—03 / SIGNAL RELAY</span></div><div class="admission__beats"><span class="admission__act admission__act--source"><b>01 / THE SOURCE</b><strong>LISTEN.</strong><small>One real speaker. One original signal.</small></span><span class="admission__act admission__act--route"><b>02 / THE PATH</b><strong>FOLLOW.</strong><small>From the cone to the waveform monitor.</small></span><span class="admission__result"></span></div><p class="admission__title"><span class="admission__line"><span><b>THE</b> <b>VANISHING</b></span></span><span class="admission__line"><em>SOUND.</em></span><span class="admission__question">Can two sounds make silence?</span></p><div class="admission__banner-emblem"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0H100V100H0Z" fill="var(--relay-cobalt)"/><path d="M0 0H100L0 100Z" fill="var(--relay-violet)"/><path d="M11 0H35L100 65V89Z" fill="var(--relay-ice)"/><path d="M0 48V25L75 100H52Z" fill="var(--relay-mint)"/><path d="M67 0H100V33Z" fill="var(--relay-coral)"/><circle cx="50" cy="50" r="23" fill="none" stroke="var(--relay-paper)" stroke-width="2.2"/><circle cx="50" cy="50" r="3.2" fill="var(--relay-paper)"/></svg><small>FORM / 01</small></div><div class="admission__banner-bands"><i></i><i></i><i></i><i></i><i></i></div></div><div class="admission__timeline" aria-hidden="true"><span></span></div><div class="admission__scroll-hint" aria-hidden="true"><span></span>Scroll to enter</div><div class="admission__actions"><button type="button" class="admission__cue" hidden aria-label="Enter studio and play selected recording">Enter with music</button><button type="button" class="admission__skip">Skip opening</button></div><span class="admission__paper" aria-hidden="true"></span></div>';
 overlay.querySelector('.admission__result').textContent='03 / WHAT REMAINS?';
 const loadingArt=document.getElementById('boot-ribbons');
 if(loadingArt){const copy=loadingArt.cloneNode(true);copy.removeAttribute('id');overlay.querySelector('.admission__preparation').append(copy);}
 const g=overlay.querySelector('.admission__signal');
 function drawRibbon(branch,kind){
  const ribbon=document.createElementNS(svgNS,'g');ribbon.setAttribute('class','admission__ribbon '+kind);
  const art=admissionRibbonGeometry(branch);const fill=document.createElementNS(svgNS,'path');fill.setAttribute('d',art.silhouette);fill.setAttribute('class','admission__ribbon-skin');ribbon.append(fill);
  if(branch===null){
   // Layer the same single ribbon cross-section: wider satin faces, narrower highlights
   // and nine threads. No glow halo and no separate decorative paths.
   const centerLine=art.lines[Math.floor(art.lines.length/2)],skin=svgNS;
   const face=document.createElementNS(skin,'path');face.setAttribute('d',centerLine);
   face.setAttribute('class','admission__ribbon-face');face.setAttribute('stroke-opacity','.33');ribbon.append(face);
  }
  art.lines.forEach((d,k)=>{const path=document.createElementNS(svgNS,'path');path.setAttribute('d',d);const center=k===Math.floor(art.lines.length/2);path.setAttribute('class',center?'admission__ribbon-path admission__ribbon-path--leader':'admission__ribbon-path');path.setAttribute('stroke-opacity',center?'0.96':String(.18+.18*(1-Math.abs(k-(art.lines.length-1)/2)/((art.lines.length-1)/2))));ribbon.append(path);});
  g.append(ribbon);
 }
 drawRibbon(null,'admission__ribbon--single');
 drawRibbon('trunk','admission__ribbon--trunk');
 for(let ch=0;ch<3;ch++)drawRibbon(ch,'admission__ribbon--branch admission__ribbon--branch-'+ch);
 const fallbackSVG=overlay.querySelector('.admission__figure svg'),fallbackSingle=g.querySelector('.admission__ribbon--single'),focusSVG=overlay.querySelector('.admission__relay-focus'),focusRing=focusSVG.querySelector('.admission__relay-ring');
 const fallbackDefs=fallbackSVG.querySelector('defs');
 const revealMask=document.createElementNS(svgNS,'clipPath');revealMask.id='admission-registered-reveal';
 const revealRect=document.createElementNS(svgNS,'rect');revealRect.setAttribute('x','41');revealRect.setAttribute('y','-100');revealRect.setAttribute('width','0');revealRect.setAttribute('height','500');revealMask.append(revealRect);fallbackDefs.append(revealMask);
 fallbackSingle.setAttribute('clip-path','url(#admission-registered-reveal)');
 // Authoring coordinates remain 42..678; register to the actual source/scope in screen
 // coordinates, never an assumed center of the page. This also powers context-loss fallback.
 let registeredFrame=0,registeredOrigin=0,registeredScrub=null,registeredLastProgress=0,registeredScrubBase=0,registeredDisposed=false;
 const clockTime=now=>window.OpeningClock?.elapsed?.(now)??now;
 const rf=()=>{
  if(registeredFrame||registeredDisposed||window.OpeningClock?.isPaused?.()&&registeredScrub===null)return;
  registeredFrame=requestAnimationFrame(drawRegistered);
 };
 function drawRegistered(now){
  registeredFrame=0;if(registeredDisposed)return;
  const rect=overlay.getBoundingClientRect(),stage=document.querySelector('.approved-hero-plate svg'),a=activeOpeningAnchors(stage?.getScreenCTM?.(),rect);
  if(!a||!rect.width||!rect.height)return;
  const xy=([x,y])=>[(x+1)*rect.width/2,(1-y)*rect.height/2];
  const [sx,sy]=xy(a.source),[dx,dy]=xy(a.destination),span=Math.hypot(dx-sx,dy-sy),angle=Math.atan2(dy-sy,dx-sx)*180/Math.PI;

  const prog=registeredScrub===null?Math.min(.78,Math.max(0,(clockTime(now)-registeredOrigin)/4080)):registeredScrubBase+(1-registeredScrubBase)*registeredScrub;
  registeredLastProgress=prog;
  const smooth=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  const carry=smooth((prog-.14)/.30),settle=smooth((prog-.44)/.15);
  // Ring is a photographic focus guide, not a measured trace. It starts on
  // the real dust cap and follows the actual projected source-to-screen route.
  const cx=sx+(dx-sx)*carry,cy=sy+(dy-sy)*carry;
  const radius=(Math.min(72,Math.max(25,span*.11))*(1-carry)+9*carry)*(1-.25*settle);
  focusSVG.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);
  focusRing.setAttribute('transform',`translate(${cx} ${cy}) rotate(${prog*212}) scale(${radius})`);
  focusRing.style.opacity=String(smooth(prog/.07)*(1-smooth((prog-.47)/.16))*(registeredScrub===null?1:Math.max(0,1-registeredScrub*1.8)));
  if(rect.width<=760&&rect.height>rect.width){
   const bottom=stage?.getBoundingClientRect?.().bottom;
   if(Number.isFinite(bottom))overlay.style.setProperty('--opening-photo-bottom',Math.min(rect.height*.61,Math.max(135,bottom-rect.top))+'px');
  }
  if(overlay.dataset.cinematicWebgl!=='ready'){
  fallbackSVG.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);
  g.setAttribute('transform',`translate(${sx} ${sy}) rotate(${angle}) scale(${span/636}) translate(-42 -106)`);

  revealRect.setAttribute('width',String(637*(.012+.988*cinematicProfile(prog).reveal)));
  fallbackSingle.style.opacity=String(cinematicProfile(prog).fade*(registeredScrub===null?1:Math.max(0,Math.min(1,1-(registeredScrub-.32)/.26))));
  overlay.dataset.registeredRibbon='ready';
  }
  if(registeredScrub===null&&prog<.78)rf();
 }
 const observeWebgl=new MutationObserver(()=>{if(overlay.dataset.cinematicWebgl!=='ready')rf()});
 observeWebgl.observe(overlay,{attributes:true,attributeFilter:['data-cinematic-webgl']});
 const clockUnsubscribe=window.OpeningClock?.subscribe?.(()=>{if(window.OpeningClock?.isPaused?.()){cancelAnimationFrame(registeredFrame);registeredFrame=0;}else rf()});
 const registeredResize=()=>rf();window.addEventListener('resize',registeredResize,{passive:true});
  const prevFocus=document.activeElement, htmlStyle=document.documentElement.style, bodyStyle=document.body.style;
 const oldOverflow=[htmlStyle.overflow,bodyStyle.overflow];
 const siblings=[...document.body.children].filter(n=>!['SCRIPT','STYLE','LINK'].includes(n.tagName));
 const previousInert=siblings.map(n=>[n,n.inert]);
 for(const [n] of previousInert)n.inert=true;
 // The document remains natively scrollable during the mounted opening.
 document.body.append(overlay);
 const skip=overlay.querySelector('.admission__skip');const cue=overlay.querySelector('.admission__cue');cue.hidden=true;skip.focus({preventScroll:true});
 let ended=false,shattering=false,scrolling=false,timeout=null,cancelReady=()=>{},disposeFracture=()=>{},cinema=null,gpuFirst=0,gpuSecond=0,gpuIdle=0,gpuTimer=0,entryClockOrigin=0,entryAtScroll=0;
 const scrollOrigin=window.scrollY;
 function begin(mode){
  if(ended||timeout)return;
  overlay.dataset.preparing='false';
  overlay.dataset.admissionRenderer=mode;
  if(mode==='unavailable'){onStart(mode);end();return;}
  cue.hidden=!onCueEnter;
  if(!scrolling)timeout=window.OpeningClock.mount(overlay,holdReady);
  entryClockOrigin=registeredOrigin=clockTime(performance.now());
  onStart(mode);
  if(scrolling){
   const p=admissionScrollProgress(window.scrollY,scrollOrigin,window.innerHeight);
   registeredScrub=p;registeredScrubBase=0;
   setEntryScrub(p);
  }
  rf();
  // Let the photograph, controls and connected vector silk render before a driver
  // initialization can occur. Fast scrollers never pay for an unused GPU prologue.
  if(!scrolling&&mode==='photo'&&!media.matches){
   gpuFirst=requestAnimationFrame(()=>{gpuFirst=0;gpuSecond=requestAnimationFrame(()=>{
    gpuSecond=0;
    const init=()=>{
     gpuIdle=0;gpuTimer=0;
     if(ended||scrolling||shattering||document.hidden||admissionScrollProgress(window.scrollY,scrollOrigin,window.innerHeight)>.035||window.OpeningClock?.isPaused?.()||clockTime(performance.now())-entryClockOrigin>900)return;
     try{cinema=mountCinematicWebGL({overlay,reduced:media.matches,clockOrigin:entryClockOrigin});}
     catch(err){console.warn('Optional opening light field unavailable',err);}
    };
    gpuTimer=setTimeout(()=>{gpuTimer=0;if(window.requestIdleCallback)gpuIdle=window.requestIdleCallback(init,{timeout:220});else init();},160);
   })});
  }
 }
 function holdReady(){
  if(ended||shattering||scrolling)return;
  if(!onCueEnter){end();return;}
  overlay.dataset.readyToEnter='true';
  const button=timeout?.button;
  if(button===document.activeElement)cue.focus({preventScroll:true});
  timeout?.dispose();timeout=null;button?.remove();
 }
 function cancelGPU(){if(gpuFirst)cancelAnimationFrame(gpuFirst);if(gpuSecond)cancelAnimationFrame(gpuSecond);if(gpuIdle)window.cancelIdleCallback?.(gpuIdle);if(gpuTimer)clearTimeout(gpuTimer);gpuFirst=gpuSecond=gpuIdle=gpuTimer=0;}
 function setEntryScrub(p){window.dispatchEvent(new CustomEvent('vanish-admission-scrub',{detail:{entryProgress:entryAtScroll+(1-entryAtScroll)*p,scrollProgress:p}}));}
 // Native scroll position is the scrub clock. No wheel interception, no scrollTo.
 const onNativeScroll=()=>{
  if(ended||shattering)return;
  const p=admissionScrollProgress(window.scrollY,scrollOrigin,window.innerHeight);
  if(!scrolling&&p<.035)return;
  if(!scrolling){
   entryAtScroll=overlay.dataset.preparing==='true'?0:Math.max(0,Math.min(1,(clockTime(performance.now())-entryClockOrigin)/3400));
   scrolling=true;cancelGPU();if(cinema&&!cinema.inspect().frames){cinema.dispose();cinema=null;}registeredScrubBase=registeredLastProgress;overlay.dataset.scrollScrubbing='true';
   overlay.dataset.readyToEnter='true';
   const button=timeout?.button;
   if(button===document.activeElement)skip.focus({preventScroll:true});
   timeout?.dispose();timeout=null;button?.remove();
  }
  overlay.dataset.scrollProgress=p.toFixed(3);
  overlay.style.setProperty('--admission-scroll',p.toFixed(4));
  cinema?.setScrollProgress(p);registeredScrub=p;setEntryScrub(p);rf();
  if(p>=1)end();
 };
 const key=e=>{if(e.key==='PageDown'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();window.scrollBy({top:Math.max(180,window.innerHeight*.85),behavior:'instant'});return;}if(e.key==='Escape'){e.preventDefault();end();return;}if(e.key==='Tab'){const controls=[timeout?.button,cue,skip].filter(b=>b&&!b.hidden&&!b.disabled);if(!controls.length)return;const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 const reduced=e=>{if(e.matches)end();};
 function end(){
  if(ended)return;ended=true;
  cancelReady();cancelGPU();registeredDisposed=true;cancelAnimationFrame(registeredFrame);observeWebgl.disconnect();clockUnsubscribe?.();window.removeEventListener('resize',registeredResize);timeout?.dispose();disposeFracture();cinema?.dispose();window.removeEventListener('scroll',onNativeScroll);media.removeEventListener('change',reduced);document.removeEventListener('keydown',key);
  for(const [n,was] of previousInert)n.inert=was;
  [htmlStyle.overflow,bodyStyle.overflow]=oldOverflow;
  const returnFocus=overlay.contains(document.activeElement);
  overlay.remove();
  if(returnFocus){
   if(prevFocus&&prevFocus!==document.body&&prevFocus.isConnected)prevFocus.focus({preventScroll:true});
   else {
    const heading=root?.querySelector('h1');if(heading){if(!heading.hasAttribute('tabindex'))heading.tabIndex=-1;heading.focus({preventScroll:true});}
   }
  }
  onDone();
 }
 cue.addEventListener('click',e=>{
  if(ended||shattering)return;shattering=true;cancelGPU();cancelAnimationFrame(registeredFrame);registeredFrame=0;registeredDisposed=true;
  const origin=fractureOrigin(e,cue.getBoundingClientRect(),window.innerWidth,window.innerHeight);
  delete overlay.dataset.readyToEnter;delete overlay.dataset.scrollScrubbing;overlay.style.removeProperty('--admission-scroll');cinema?.setActive(false);cue.disabled=true;skip.focus({preventScroll:true});
  // Replace, rather than overlap, the admission clock. The click directly
  // activates the selected recording before any deferred transition work.
  timeout?.dispose();timeout=null;
  try{onCueEnter?.(e);}catch(err){console.warn('Selected recording could not start',err);}
  if(media.matches){end();return;}
  disposeFracture=mountAdmissionFracture({overlay,origin,onDone:end});
 });
 window.addEventListener('scroll',onNativeScroll,{passive:true});
 skip.addEventListener('click',end);document.addEventListener('keydown',key);media.addEventListener('change',reduced);
 if(waitForReady)cancelReady=waitForReady(begin)||(()=>{});else begin('photo');
 return end;
}
