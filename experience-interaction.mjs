// A fine-pointer-only visual reticle with a bounded, fluid-like wake. Never capture the pointer,
// change the click target, suppress the native cursor or start another scroll clock.
export const CONTROL='button:not([disabled]),a[href],summary,[role="button"]:not([aria-disabled="true"])';
const FORM='input,select,textarea,label,[contenteditable="true"],[draggable="true"],[role="slider"],[role="combobox"]';
export const TRAIL_COUNT=12, MAX_BURSTS=5;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function magneticOffset(x,y,rect){
 return {x:clamp((rect.left+rect.width/2-x)*.055,-4,4),y:clamp((rect.top+rect.height/2-y)*.055,-4,4)};
}
export function mountExperienceInteraction({doc=document,win=window}={}){
 const fine=win.matchMedia('(hover: hover) and (pointer: fine)');
 const reduce=win.matchMedia('(prefers-reduced-motion: reduce)');
 const ring=doc.createElement('div');ring.className='experience-cursor';ring.setAttribute('aria-hidden','true');
 const tail=Array.from({length:TRAIL_COUNT},()=>{const node=doc.createElement('span');node.className='experience-trail';ring.appendChild(node);return {node,x:0,y:0};});
 doc.body.appendChild(ring);
 let frame=0,point=null,active=true,over=null,observer=null,pointerDriven=false,tailReady=false,lastFrame=0,stillFrames=0,lastX=NaN,lastY=NaN;
 const effects=new Set(),listeners=[];
 const allowed=()=>active&&fine.matches&&!reduce.matches;
 const listen=(el,type,fn,options)=>{el.addEventListener(type,fn,options);listeners.push(()=>el.removeEventListener(type,fn,options));};
 const control=target=>target?.closest?.(CONTROL)||null;
 const clearTail=()=>{tailReady=false;lastX=lastY=NaN;stillFrames=0;lastFrame=0;for(const part of tail)part.node.style.opacity='0';ring.dataset.settled='true';};
 const hide=()=>{if(frame)win.cancelAnimationFrame(frame);frame=0;point=null;over=null;ring.dataset.visible='false';ring.dataset.hover='false';clearTail();};
 // Tail points are capped to 110 CSS px of history. They converge in a
 // finite number of frames; there is no persistent animation when idle.
 const paint=(time)=>{
  frame=0;if(!point||!allowed())return;
  const hit=doc.elementFromPoint?.(point.x,point.y);
  if(!hit){hide();return;}
  if(hit.closest?.(FORM)){over=null;ring.dataset.visible='false';ring.dataset.hover='false';clearTail();return;}
  over=control(hit);
  const rect=over?.getBoundingClientRect?.(),off=rect?magneticOffset(point.x,point.y,rect):{x:0,y:0};
  const x=point.x+off.x,y=point.y+off.y;
  ring.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
  ring.dataset.hover=String(!!rect);ring.dataset.visible='true';
  if(!tailReady){for(const part of tail){part.x=x;part.y=y;}tailReady=true;lastX=x;lastY=y;}
  const dt=Number.isFinite(time)&&lastFrame?clamp(time-lastFrame,1,32):16;
  lastFrame=Number.isFinite(time)?time:0;
  const moved=Math.hypot(x-lastX,y-lastY)>.10;
  stillFrames=moved?0:stillFrames+1;lastX=x;lastY=y;
  let px=x,py=y,far=0;
  const smooth=1-Math.exp(-dt/24);
  tail.forEach((part,i)=>{
   part.x+=(px-part.x)*smooth;part.y+=(py-part.y)*smooth;
   let dx=part.x-x,dy=part.y-y,dist=Math.hypot(dx,dy),prev=Math.hypot(px-part.x,py-part.y);
   if(dist>110){part.x=x+dx/dist*110;part.y=y+dy/dist*110;dx=part.x-x;dy=part.y-y;dist=110;}
   far=Math.max(far,dist);
   const taper=1-i/(TRAIL_COUNT+.7),speed=clamp(prev/8,0,1);
   const angle=Math.atan2(py-part.y,px-part.x)*180/Math.PI;
   const fade=clamp(dist/7,0,1)*clamp(prev/.8,0,1)*(.25+.75*speed)*taper*.66;
   part.node.style.transform='translate3d('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px,0) rotate('+angle.toFixed(1)+'deg) scale('+(taper*(.62+.6*speed)).toFixed(3)+','+(taper*.75+.18).toFixed(3)+')';
   part.node.style.opacity=fade.toFixed(3);px=part.x;py=part.y;
  });
  const moving=far>.7&&stillFrames<38;
  ring.dataset.settled=String(!moving);
  if(moving){frame=win.requestAnimationFrame(paint);}
  else{for(const part of tail){part.x=x;part.y=y;part.node.style.opacity='0';}}
 };
 // Keep the last real pointer across scrolling, DOM replacement and focus restoration.
 const refresh=()=>{if(point&&allowed()&&!frame)frame=win.requestAnimationFrame(paint);};
 const pointer=e=>{
  if(!allowed()||e.pointerType!=='mouse'||e.buttons){hide();return;}
  pointerDriven=true;point={x:e.clientX,y:e.clientY};refresh();
 };
 const clearEffect=effect=>{win.clearTimeout(effect.timer);effect.pulse.remove();effects.delete(effect);};
 const click=e=>{
  // Native clicks on the environment as well as controls, but never on
  // native form/draggable targets or synthetic/keyboard/touch activations.
  if(!allowed()||!e.isTrusted||e.detail===0||e.pointerType==='touch'||e.pointerType==='pen'||e.button!==0)return;
  if(e.target?.closest?.(FORM))return;
  if(!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return;
  if(effects.size>=MAX_BURSTS)clearEffect(effects.values().next().value);
  const pulse=doc.createElement('span');pulse.className='experience-pulse';pulse.setAttribute('aria-hidden','true');
  pulse.style.left=e.clientX+'px';pulse.style.top=e.clientY+'px';doc.body.appendChild(pulse);
  const effect={pulse,timer:0};effects.add(effect);
  const clear=()=>clearEffect(effect);
  pulse.addEventListener('animationend',clear,{once:true});effect.timer=win.setTimeout(clear,700);
 };
 const cleanEffects=()=>{for(const e of effects)clearEffect(e);};
 // Nonessential editorial reveals animate *visible* content; no opacity:0
 // staging that can hide information when JS fails or the user navigates fast.
 const proofNodes=[...doc.querySelectorAll('.paper-head, .math-details > article, .studio-context, .proof-carry')];
 const animations=new Set();
 const stopReveals=()=>{observer?.disconnect();observer=null;for(const a of animations)a.cancel();animations.clear();};
 const setupReveals=()=>{
  if(reduce.matches||!win.IntersectionObserver||observer)return;
  observer=new win.IntersectionObserver(entries=>{
   for(const entry of entries){if(!entry.isIntersecting)continue;
    observer?.unobserve(entry.target);
    if(entry.target.matches('.proof-carry')){entry.target.dataset.bridgeRevealed='true';continue;}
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
