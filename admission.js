import {fractureOrigin,mountAdmissionFracture} from './admission-fracture.mjs';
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
function mainCenter(t){const env=fadeEdge(t);return 106+env*(22*Math.sin(2*Math.PI*(2.08*t+.045*Math.sin(2*Math.PI*t)))+6*Math.sin(2*Math.PI*3.8*t+.36));}
function mainWidth(t){return fadeEdge(t)*(14+12*Math.sin(2*Math.PI*t+.4)**2);}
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
export function mountAdmission({clip,root,onDone=()=>{},onCueEnter,onStart=()=>{},waitForReady,force=false}={}){
 const paths=admissionPaths(clip);
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 if(!paths||media.matches||(!force&&(location.hash||window.__skipColdOpening))){onDone();return ()=>{};}
 const overlay=document.createElement('section');
 overlay.className='admission';overlay.dataset.preparing='true';
 overlay.setAttribute('aria-label','Opening sequence');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.innerHTML='<div class="admission__panel"><div class="admission__preparation" role="status" aria-live="polite"><span>01 / STUDIO STUDY</span><strong>Preparing the<br>listening room.</strong><small>Loading the approved studio photograph. No audio is playing. You can skip the opening.</small></div><div class="admission__compatibility" role="status">STUDIO IMAGE UNAVAILABLE · AUDIO EXPERIMENT STILL WORKS</div><div class="admission__curtain" aria-hidden="true"></div><div class="admission__exposure" aria-hidden="true"><i></i><i></i></div><div class="admission__shutter" aria-hidden="true"></div><div class="admission__register"><span>A SOUND STUDY / 001</span><span>VISUAL PROLOGUE</span></div><div class="admission__figure"><svg viewBox="0 0 720 212" aria-hidden="true"><defs><linearGradient id="admissionRouteGradient" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#e4b997"/><stop offset=".54" stop-color="#f0dfc9"/><stop offset="1" stop-color="#a9d0fa"/></linearGradient></defs><g class="admission__signal"></g></svg><div class="admission__legend" aria-hidden="true"><span>STYLIZED SIGNAL STUDY</span><span>REAL AUDIO IN STUDIO</span></div></div><div class="admission__beats" aria-hidden="true"><span><b>Sound</b> <b>begins.</b></span><span><b>Follow</b> <b>the signal.</b></span><span class="admission__result"></span></div><p class="admission__title" aria-hidden="true"><span class="admission__line"><span><b>THE</b> <b>VANISHING</b></span></span><span class="admission__line"><em>SOUND.</em></span></p><div class="admission__timeline" aria-hidden="true"><span></span></div><div class="admission__scroll-hint" aria-hidden="true"><span></span>Scroll to enter</div><div class="admission__actions"><button type="button" class="admission__cue" hidden aria-label="Enter studio and play selected recording">Enter with music</button><button type="button" class="admission__skip">Skip opening</button></div><span class="admission__paper" aria-hidden="true"></span></div>';
 overlay.querySelector('.admission__result').textContent='What remains?';
 const loadingArt=document.getElementById('boot-ribbons');
 if(loadingArt){const copy=loadingArt.cloneNode(true);copy.removeAttribute('id');overlay.querySelector('.admission__preparation').append(copy);}
 const g=overlay.querySelector('.admission__signal');
 function drawRibbon(branch,kind){
  const ribbon=document.createElementNS(svgNS,'g');ribbon.setAttribute('class','admission__ribbon '+kind);
  const art=admissionRibbonGeometry(branch);const fill=document.createElementNS(svgNS,'path');fill.setAttribute('d',art.silhouette);fill.setAttribute('class','admission__ribbon-skin');ribbon.append(fill);
  art.lines.forEach((d,k)=>{const path=document.createElementNS(svgNS,'path');path.setAttribute('d',d);const center=k===Math.floor(art.lines.length/2);path.setAttribute('class',center?'admission__ribbon-path admission__ribbon-path--leader':'admission__ribbon-path');path.setAttribute('stroke-opacity',center?'0.96':String(.18+.18*(1-Math.abs(k-(art.lines.length-1)/2)/((art.lines.length-1)/2))));ribbon.append(path);});
  g.append(ribbon);
 }
 drawRibbon(null,'admission__ribbon--single');
 drawRibbon('trunk','admission__ribbon--trunk');
 for(let ch=0;ch<3;ch++)drawRibbon(ch,'admission__ribbon--branch admission__ribbon--branch-'+ch);
 const prevFocus=document.activeElement, htmlStyle=document.documentElement.style, bodyStyle=document.body.style;
 const oldOverflow=[htmlStyle.overflow,bodyStyle.overflow];
 const siblings=[...document.body.children].filter(n=>!['SCRIPT','STYLE','LINK'].includes(n.tagName));
 const previousInert=siblings.map(n=>[n,n.inert]);
 for(const [n] of previousInert)n.inert=true;
 htmlStyle.overflow=bodyStyle.overflow='hidden';
 document.body.append(overlay);
 const skip=overlay.querySelector('.admission__skip');const cue=overlay.querySelector('.admission__cue');cue.hidden=true;skip.focus({preventScroll:true});
 let ended=false,shattering=false,scrolling=false,scrollTimer=null,timeout=null,cancelReady=()=>{},disposeFracture=()=>{};
 function begin(mode){
  if(ended||scrolling||timeout)return;
  overlay.dataset.preparing='false';
  overlay.dataset.admissionRenderer=mode;
  if(mode==='unavailable'){onStart(mode);end();return;}
  cue.hidden=!onCueEnter;
  timeout=window.OpeningClock.mount(overlay,holdReady);
  onStart(mode);
 }
 function holdReady(){
  if(ended||shattering||scrolling)return;
  if(!onCueEnter){end();return;}
  overlay.dataset.readyToEnter='true';
  const button=timeout?.button;
  if(button===document.activeElement)cue.focus({preventScroll:true});
  timeout?.dispose();timeout=null;button?.remove();
 }
 const intent=admissionScrollIntent();
 let touchY=null,touchX=null;
 function enterByScroll(){
  if(ended||shattering||scrolling)return;
  scrolling=true;
  const button=timeout?.button;
  if(button===document.activeElement)skip.focus({preventScroll:true});
  timeout?.dispose();timeout=null;button?.remove();
  cancelReady();
  overlay.dataset.scrollEntering='true';
  cue.disabled=true;
  if(media.matches){end();return;}
  scrollTimer=window.setTimeout(end,360);
 }
 const wheel=e=>{
  if(e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  if(e.cancelable)e.preventDefault();
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?window.innerHeight:1);
  if(intent(delta,performance.now()))enterByScroll();
 };
 const touchStart=e=>{if(e.touches.length!==1){touchY=touchX=null;return;}touchY=e.touches[0].clientY;touchX=e.touches[0].clientX;};
 const touchMove=e=>{
  if(touchY===null||e.touches.length!==1)return;
  const d=touchY-e.touches[0].clientY,side=Math.abs(touchX-e.touches[0].clientX);
  if(d>12&&d>side&&e.cancelable)e.preventDefault();
  if(d>=48&&d>side*1.3){touchY=touchX=null;enterByScroll();}
 };
 const touchEnd=()=>{touchY=touchX=null;};
 const key=e=>{if(['PageDown','ArrowDown'].includes(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target?.matches?.('input,textarea,select,[contenteditable="true"]')){e.preventDefault();enterByScroll();return;}if(e.key==='Escape'){e.preventDefault();end();return;}if(e.key==='Tab'){const controls=[timeout?.button,cue,skip].filter(b=>b&&!b.hidden&&!b.disabled);if(!controls.length)return;const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 const reduced=e=>{if(e.matches)end();};
 function end(){
  if(ended)return;ended=true;
  cancelReady();timeout?.dispose();disposeFracture();window.clearTimeout(scrollTimer);overlay.removeEventListener('wheel',wheel);overlay.removeEventListener('touchstart',touchStart);overlay.removeEventListener('touchmove',touchMove);overlay.removeEventListener('touchend',touchEnd);overlay.removeEventListener('touchcancel',touchEnd);media.removeEventListener('change',reduced);document.removeEventListener('keydown',key);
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
  if(ended||shattering||scrolling)return;shattering=true;
  const origin=fractureOrigin(e,cue.getBoundingClientRect(),window.innerWidth,window.innerHeight);
  delete overlay.dataset.readyToEnter;cue.disabled=true;skip.focus({preventScroll:true});
  // Replace, rather than overlap, the admission clock. The click directly
  // activates the selected recording before any deferred transition work.
  timeout?.dispose();timeout=null;
  try{onCueEnter?.(e);}catch(err){console.warn('Selected recording could not start',err);}
  if(media.matches){end();return;}
  disposeFracture=mountAdmissionFracture({overlay,origin,onDone:end});
 });
 overlay.addEventListener('wheel',wheel,{passive:false});
 overlay.addEventListener('touchstart',touchStart,{passive:true});
 overlay.addEventListener('touchmove',touchMove,{passive:false});
 overlay.addEventListener('touchend',touchEnd,{passive:true});
 overlay.addEventListener('touchcancel',touchEnd,{passive:true});
 skip.addEventListener('click',end);document.addEventListener('keydown',key);media.addEventListener('change',reduced);
 if(waitForReady)cancelReady=waitForReady(begin)||(()=>{});else begin('photo');
 return end;
}
