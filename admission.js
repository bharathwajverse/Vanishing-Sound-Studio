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
// Stylized opening ribbons are authored ambient geometry, never a substitute
// for PCM on the live scope. Both input forms are mirrored about y=106;
// the actual mono path beneath them is sampled by admissionPaths above.
export function admissionRibbonPaths(channel=0,strands=11){
 const sign=channel===1?-1:1, count=40, layers=Math.max(3,Math.min(17,Math.trunc(strands)||11));
 const at=(t,k)=>{
  const env=Math.pow(Math.sin(Math.PI*t),1.2)*(0.64+0.36*Math.sin(Math.PI*t*2.1+.7)**2);
  const spread=(k-(layers-1)/2)/((layers-1)/2),phase=spread*.8;
  const a=1.7+0.37*Math.sin(2*Math.PI*t), v=24*Math.sin(2*Math.PI*(a*t+.055*Math.sin(4*Math.PI*t)) + phase);
  const b=8*Math.sin(2*Math.PI*(3.55*t-.04)+spread*1.7), c=5*Math.sin(2*Math.PI*(5.15*t+.09)+spread*.7);
  return 106+sign*env*(v+b+c)*(0.85+.15*Math.cos(spread*Math.PI*.7));
 };
 return Array.from({length:layers},(_,k)=>{
  const pts=Array.from({length:count+1},(_,i)=>[42+636*i/count,at(i/count,k)]);
  // Catmull-Rom to cubic Bezier; finite deterministic paths, no per-frame work.
  let d=`M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for(let i=0;i<count;i++){
   const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],e=pts[Math.min(count,i+2)];
   const p=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],q=[c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6];
   d+=`C${p[0].toFixed(2)} ${p[1].toFixed(2)} ${q[0].toFixed(2)} ${q[1].toFixed(2)} ${c[0].toFixed(2)} ${c[1].toFixed(2)}`;
  }
  return d;
 });
}
// A renderer may be slow on a cold load. Never start cinematic time until a
// genuine rendered frame is confirmed, or the known-compatible view is chosen.
export function createAdmissionGate({limit=16000,schedule=setTimeout,unschedule=clearTimeout}={}){
 let status='loading',pending=null;
 function cancel(){if(!pending)return;unschedule(pending.timer);pending=null;}
 function report(next){
  if(next!=='webgl'&&next!=='compatible')return;
  status=next;
  if(pending){const {begin}=pending;cancel();begin(status);}
 }
 function wait(begin,onTimeout=()=>{}){
  cancel();
  if(status!=='loading'){begin(status);return ()=>{};}
  const request={begin,timer:null};
  pending=request;
  request.timer=schedule(()=>{if(pending!==request)return;onTimeout();if(pending===request)report('compatible');},limit);
  return ()=>{if(pending===request)cancel();};
 }
 return {report,wait,status:()=>status};
}
export function mountAdmission({clip,root,onDone=()=>{},onCueEnter,onStart=()=>{},waitForReady,force=false}={}){
 const paths=admissionPaths(clip);
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 if(!paths||media.matches||(!force&&(location.hash||window.__skipColdOpening))){onDone();return ()=>{};}
 const overlay=document.createElement('section');
 overlay.className='admission';overlay.dataset.preparing='true';
 overlay.setAttribute('aria-label','Opening sequence');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.innerHTML='<div class="admission__panel"><div class="admission__preparation" role="status" aria-live="polite"><span>01 / LIVE STUDIO</span><strong>Preparing the<br>listening room.</strong><small>Loading the first rendered 3D frame. No audio is playing. You can skip the opening.</small></div><div class="admission__compatibility" role="status">COMPATIBLE VISUAL PREVIEW · AUDIO UNCHANGED</div><div class="admission__curtain" aria-hidden="true"></div><div class="admission__macro" aria-hidden="true"></div><div class="admission__register"><span>A SOUND STUDY / 001</span><span>VISUAL PROLOGUE</span></div><div class="admission__figure"><svg viewBox="0 0 720 212" aria-hidden="true"><defs><linearGradient id="admissionCopper" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#eeb497"/><stop offset="1" stop-color="#94634f"/></linearGradient><linearGradient id="admissionSilver" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#d3e2fb"/><stop offset="1" stop-color="#6882a0"/></linearGradient></defs><path class="admission__ruler" d="M42 106H678"/><g class="admission__signal"></g></svg><div class="admission__legend" aria-hidden="true"><span>STYLIZED SIGNAL STUDY</span><span>LIVE PCM IN STUDIO</span></div></div><div class="admission__beats" aria-hidden="true"><span>Two channels.</span><span>One output.</span><span class="admission__result"></span></div><p class="admission__title" aria-hidden="true"><span class="admission__line"><span>THE VANISHING</span></span><span class="admission__line"><em>SOUND.</em></span></p><div class="admission__timeline" aria-hidden="true"><span></span></div><div class="admission__actions"><button type="button" class="admission__cue">Enter with sound</button><button type="button" class="admission__skip">Skip opening</button></div><span class="admission__paper" aria-hidden="true"></span></div>';
 overlay.querySelector('.admission__result').textContent=clip.M.every(v=>Math.abs(v)<1e-8)?'Sound disappears.':'What remains?';
 const loadingArt=document.getElementById('boot-ribbons');
 if(loadingArt){const copy=loadingArt.cloneNode(true);copy.removeAttribute('id');overlay.querySelector('.admission__preparation').append(copy);}
 const g=overlay.querySelector('.admission__signal');
 for(let i=0;i<2;i++){
  const ribbon=document.createElementNS(svgNS,'g');ribbon.setAttribute('class','admission__ribbon admission__ribbon--'+i);
  const strands=admissionRibbonPaths(i);
  strands.forEach((d,k)=>{
   const p=document.createElementNS(svgNS,'path');p.setAttribute('d',d);
   const center=k===Math.floor(strands.length/2);
   p.setAttribute('class',center?'admission__ribbon-path admission__ribbon-path--leader':'admission__ribbon-path');
   p.setAttribute('stroke-opacity',center?'0.94':String((.18+.16*(1-Math.abs(k-(strands.length-1)/2)/((strands.length-1)/2))).toFixed(2)));
   ribbon.append(p);
  });
  g.append(ribbon);
 }
 const monoPath=document.createElementNS(svgNS,'path');
 monoPath.setAttribute('d',paths[2]);monoPath.setAttribute('class','admission__mono-trace');g.append(monoPath);
 const prevFocus=document.activeElement, htmlStyle=document.documentElement.style, bodyStyle=document.body.style;
 const oldOverflow=[htmlStyle.overflow,bodyStyle.overflow];
 const siblings=[...document.body.children].filter(n=>!['SCRIPT','STYLE','LINK'].includes(n.tagName));
 const previousInert=siblings.map(n=>[n,n.inert]);
 for(const [n] of previousInert)n.inert=true;
 htmlStyle.overflow=bodyStyle.overflow='hidden';
 document.body.append(overlay);
 const skip=overlay.querySelector('.admission__skip');const cue=overlay.querySelector('.admission__cue');cue.hidden=true;skip.focus({preventScroll:true});
 let ended=false,timeout=null,cancelReady=()=>{};
 function begin(mode){
  if(ended||timeout)return;
  overlay.dataset.preparing='false';
  overlay.dataset.admissionRenderer=mode==='webgl'?'webgl':'compatible';
  cue.hidden=!onCueEnter;
  timeout=window.OpeningClock.mount(overlay,end);
  onStart(mode);
 }
 const key=e=>{if(e.key==='Escape'){e.preventDefault();end();return;}if(e.key==='Tab'){const controls=[timeout?.button,cue,skip].filter(b=>b&&!b.hidden&&!b.disabled);if(!controls.length)return;const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 const reduced=e=>{if(e.matches)end();};
 function end(){
  if(ended)return;ended=true;
  cancelReady();timeout?.dispose();media.removeEventListener('change',reduced);document.removeEventListener('keydown',key);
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
 cue.addEventListener('click',async e=>{cue.disabled=true;try{await onCueEnter?.(e);}finally{end();}});skip.addEventListener('click',end);document.addEventListener('keydown',key);media.addEventListener('change',reduced);
 if(waitForReady)cancelReady=waitForReady(begin)||(()=>{});else begin('webgl');
 return end;
}
