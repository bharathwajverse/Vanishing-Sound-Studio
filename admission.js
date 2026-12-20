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
export function mountAdmission({clip,root,onDone=()=>{},onCueEnter,force=false}={}){
 const paths=admissionPaths(clip);
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 if(!paths||media.matches||(!force&&location.hash)){onDone();return ()=>{};}
 const overlay=document.createElement('section');
 overlay.className='admission';
 overlay.setAttribute('aria-label','Opening sequence');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.innerHTML='<div class="admission__panel"><div class="admission__macro" aria-hidden="true"></div><div class="admission__register"><span>A SOUND STUDY / 001</span><span>VISUAL PROLOGUE</span></div><div class="admission__figure"><svg viewBox="0 0 720 212" aria-hidden="true"><defs><linearGradient id="admissionCopper" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#eeb497"/><stop offset="1" stop-color="#94634f"/></linearGradient><linearGradient id="admissionSilver" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#d3e2fb"/><stop offset="1" stop-color="#6882a0"/></linearGradient></defs><path class="admission__ruler" d="M42 106H678"/><g class="admission__signal"></g></svg><div class="admission__legend" aria-hidden="true"><span>LEFT + RIGHT</span><span>MONO · VISUAL PREVIEW</span></div></div><div class="admission__beats" aria-hidden="true"><span>Two channels.</span><span>One output.</span><span class="admission__result"></span></div><p class="admission__title" aria-hidden="true">The Vanishing<br><em>Sound.</em></p><div class="admission__actions"><button type="button" class="admission__cue">Enter with sound</button><button type="button" class="admission__skip">Skip opening</button></div><span class="admission__paper" aria-hidden="true"></span></div>';
 overlay.querySelector('.admission__result').textContent=clip.M.every(v=>Math.abs(v)<1e-8)?'The opposing sound disappears.':'What remains?';
 const g=overlay.querySelector('.admission__signal');
 paths.forEach((d,i)=>{const p=document.createElementNS(svgNS,'path');p.setAttribute('d',d);p.setAttribute('pathLength','1');p.setAttribute('class','admission__trace admission__trace--'+i);  g.append(p);});
 const prevFocus=document.activeElement, htmlStyle=document.documentElement.style, bodyStyle=document.body.style;
 const oldOverflow=[htmlStyle.overflow,bodyStyle.overflow];
 const siblings=[...document.body.children].filter(n=>!['SCRIPT','STYLE','LINK'].includes(n.tagName));
 const previousInert=siblings.map(n=>[n,n.inert]);
 for(const [n] of previousInert)n.inert=true;
 htmlStyle.overflow=bodyStyle.overflow='hidden';
 document.body.append(overlay);
 const skip=overlay.querySelector('.admission__skip');const cue=overlay.querySelector('.admission__cue');if(!onCueEnter)cue.hidden=true;skip.focus({preventScroll:true});
 let ended=false;
 const timeout=window.OpeningClock.mount(overlay,end);
 const key=e=>{if(e.key==='Escape'){e.preventDefault();end();return;}if(e.key==='Tab'){const controls=[timeout.button,cue,skip].filter(b=>!b.hidden&&!b.disabled);if(!controls.length)return;const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 const reduced=e=>{if(e.matches)end();};
 function end(){
  if(ended)return;ended=true;
  timeout.dispose();media.removeEventListener('change',reduced);document.removeEventListener('keydown',key);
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
 return end;
}
