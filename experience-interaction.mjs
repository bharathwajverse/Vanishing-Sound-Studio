// A precise, fine-pointer-only visual follower. Never capture the pointer,
// change the click target, suppress the native cursor or start another scroll clock.
export const CONTROL='button:not([disabled]),a[href],summary,[role="button"]:not([aria-disabled="true"])';
const FORM='input,select,textarea,[contenteditable="true"]';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function magneticOffset(x,y,rect){
 return {x:clamp((rect.left+rect.width/2-x)*.045,-3,3),y:clamp((rect.top+rect.height/2-y)*.045,-3,3)};
}
export function mountExperienceInteraction({doc=document,win=window}={}){
 const fine=win.matchMedia('(hover: hover) and (pointer: fine)');
 const reduce=win.matchMedia('(prefers-reduced-motion: reduce)');
 const ring=doc.createElement('div');ring.className='experience-cursor';ring.setAttribute('aria-hidden','true');doc.body.appendChild(ring);
 let frame=0,point=null,active=true,over=null,observer=null,pointerDriven=false;
 const effects=new Set(),listeners=[];
 const allowed=()=>active&&fine.matches&&!reduce.matches;
 const listen=(el,type,fn,options)=>{el.addEventListener(type,fn,options);listeners.push(()=>el.removeEventListener(type,fn,options));};
 const control=target=>target?.closest?.(CONTROL)||null;
 const hide=()=>{if(frame)win.cancelAnimationFrame(frame);frame=0;point=null;over=null;ring.dataset.visible='false';ring.dataset.hover='false';};
 const paint=()=>{
  frame=0;if(!point||!allowed())return;
  const hit=doc.elementFromPoint?.(point.x,point.y);
  if(!hit){hide();return;}
  if(hit.closest?.(FORM)){over=null;ring.dataset.visible='false';ring.dataset.hover='false';return;}
  over=control(hit);
  const rect=over?.getBoundingClientRect?.(),off=rect?magneticOffset(point.x,point.y,rect):{x:0,y:0};
  ring.style.transform='translate3d('+((point.x+off.x).toFixed(1))+'px,'+((point.y+off.y).toFixed(1))+'px,0)';
  ring.dataset.hover=String(!!rect);ring.dataset.visible='true';
 };
 // Keep the last real pointer across scrolling, DOM replacement and focus restoration.
 const refresh=()=>{if(point&&allowed()&&!frame)frame=win.requestAnimationFrame(paint);};
 const pointer=e=>{
  if(!allowed()||e.pointerType!=='mouse'||e.buttons){hide();return;}
  pointerDriven=true;point={x:e.clientX,y:e.clientY};refresh();
 };
 const click=e=>{
  // Programmatic .click(), keyboard-generated clicks and touch do not receive a ripple.
  if(!allowed()||!e.isTrusted||e.detail===0||e.pointerType==='touch'||e.pointerType==='pen'||!control(e.target)||e.button!==0)return;
  if(e.target.closest?.(FORM))return;
  const pulse=doc.createElement('span');pulse.className='experience-pulse';pulse.setAttribute('aria-hidden','true');
  pulse.style.left=e.clientX+'px';pulse.style.top=e.clientY+'px';doc.body.appendChild(pulse);
  const effect={pulse,timer:0};effects.add(effect);
  const clear=()=>{win.clearTimeout(effect.timer);pulse.remove();effects.delete(effect);};
  pulse.addEventListener('animationend',clear,{once:true});effect.timer=win.setTimeout(clear,600);
 };
 const cleanEffects=()=>{for(const e of effects){win.clearTimeout(e.timer);e.pulse.remove();}effects.clear();};
 // Nonessential editorial reveals animate *visible* content; no opacity:0
 // staging that can hide information when JS fails or the user navigates fast.
 const proofNodes=[...doc.querySelectorAll('.paper-head, .math-details > article, .studio-context')];
 const animations=new Set();
 const stopReveals=()=>{observer?.disconnect();observer=null;for(const a of animations)a.cancel();animations.clear();};
 const setupReveals=()=>{
  if(reduce.matches||!win.IntersectionObserver||observer)return;
  observer=new win.IntersectionObserver(entries=>{
   for(const entry of entries){if(!entry.isIntersecting)continue;
    observer?.unobserve(entry.target);
    if(!entry.target.animate||entry.target.matches(':focus-within'))continue;
    const a=entry.target.animate([{transform:'translateY(10px)',opacity:.74},{transform:'translateY(0)',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.7,.2,1)'});
    animations.add(a);a.finished.then(()=>animations.delete(a),()=>animations.delete(a));
   }
  },{threshold:.12});proofNodes.forEach(n=>observer.observe(n));
 };
 const preferences=()=>{if(!allowed()){hide();cleanEffects();}if(reduce.matches)stopReveals();else setupReveals();};
 listen(doc,'pointermove',pointer,{passive:true});listen(doc,'pointerup',pointer,{passive:true});listen(doc,'pointerleave',hide,{passive:true});
 listen(doc,'pointercancel',hide,{passive:true});listen(doc,'keydown',()=>{pointerDriven=false;hide();},{passive:true});
 listen(doc,'focusin',e=>{if(!pointerDriven&&e.target?.matches?.(':focus-visible'))hide();},{passive:true});
 listen(doc,'click',click,{passive:true});listen(win,'blur',hide);listen(doc,'scroll',refresh,{passive:true,capture:true});listen(win,'resize',refresh,{passive:true});
 listen(doc,'visibilitychange',()=>{if(doc.hidden)hide();});
 listen(fine,'change',preferences);listen(reduce,'change',preferences);setupReveals();
 return {refresh,dispose(){active=false;hide();cleanEffects();stopReveals();listeners.forEach(fn=>fn());ring.remove();}};
}
