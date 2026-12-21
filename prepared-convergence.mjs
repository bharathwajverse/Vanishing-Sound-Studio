/** Short, non-interactive editorial beat. All traces come from one actual
 * prepared recording's PCM around the exact held sample. The morph describes
 * its average; it is not an audio analyser or a second playback clock. */
const NS='http://www.w3.org/2000/svg';
const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const lerp=(a,b,t)=>a+(b-a)*t;
const number=v=>Number.isFinite(v)?(v===0?'0.000':v.toFixed(3)):'—';

export function extractHeldWindow(clip,held,points=241){
 const len=clip?.L?.length;
 if(!len||clip.R?.length!==len||clip.M?.length!==len||!held)return null;
 const index=Math.trunc(held.index);
 if(!Number.isInteger(index)||index<0||index>=len)return null;
 const rate=clip.sampleRate||48000,half=Math.max(1,Math.round(rate*.010));
 const start=Math.max(0,index-half),end=Math.min(len-1,index+half);
 const actual={l:clip.L[index],r:clip.R[index],m:clip.M[index]};
 if(Object.values(actual).some(v=>!Number.isFinite(v))||Math.abs(actual.l-held.l)>1e-6||Math.abs(actual.r-held.r)>1e-6||Math.abs(actual.m-held.average)>1e-6)return null;
 const raw=[];
 for(let j=0;j<points;j++){
   const i=Math.round(lerp(start,end,j/(points-1))),l=clip.L[i],r=clip.R[i],m=clip.M[i];
   if(![l,r,m].every(Number.isFinite)||Math.abs(m-(l+r)/2)>1e-6)return null;
   raw.push({i,l,r,m});
 }
 const peak=Math.max(.05,...raw.flatMap(({l,r,m})=>[Math.abs(l),Math.abs(r),Math.abs(m)])),heldFraction=(index-start)/Math.max(1,end-start);
 return {raw,peak,index,actual,start,end,rate,heldFraction,rms:clip.rms};
}
export function isPreparedEntry(prev,next){
 return !!(prev&&next?.clip&&prev.clip===next.clip&&prev.prepared&&prev.comparison&&!prev.mono&&next.prepared&&next.comparison&&next.mono&&prev.example===next.example);
}
function element(name,cls,parent,text){
 const e=document.createElement(name);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;parent.appendChild(e);return e;
}
function svgNode(name,parent,attrs={}){
 const el=document.createElementNS(NS,name);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));parent.appendChild(el);return el;
}
function chartPath(points,key,anchor,scale,morph=0){
 return points.map((p,j)=>(j?'L':'M')+(60+880*j/(points.length-1)).toFixed(2)+' '+(anchor-lerp(p[key],p.m,morph)*scale).toFixed(2)).join(' ');
}
function bandPath(points,key,anchor,scale,morph=0){
 const line=(p,j)=>[60+880*j/(points.length-1),anchor-lerp(p[key],p.m,morph)*scale];
 const edge=(p,j)=>[60+880*j/(points.length-1),200-p.m*scale];
 return [ ...points.map(line),...points.map(edge).reverse()].map(([x,y],j)=>(j?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ')+' Z';
}
const headings={
 opposite:{peak:'Silence.',copy:'Exact opposite channels cancel.'},
 same:{peak:'Preserved.',copy:'Identical channels survive the average.'},
 layered:{peak:'Bass remains.',copy:'Opposing remainder cancels; filtered bass survives.'}
};
export function mountPreparedConvergence({doc=document,win=window,duration=1500}={}){
 let previous=null,pending=null,raf=0,root=null,last=null,deadline=0;
 const reduce=win.matchMedia('(prefers-reduced-motion: reduce)');
 function dismiss(){if(raf)win.cancelAnimationFrame(raf);raf=0;root?.remove();root=null;last=null;pending=null;}
 function interrupted(){if(root||pending)dismiss();}
 const interruptEvents=['pointerdown','wheel','touchstart','visibilitychange','resize'];
 for(const name of interruptEvents)win.addEventListener(name,interrupted,{passive:true});
 const escape=e=>{if(['Escape','Home','End','PageDown','PageUp','ArrowUp','ArrowDown'].includes(e.key))interrupted()};
 win.addEventListener('keydown',escape);reduce.addEventListener?.('change',interrupted);
 function begin(next,windowData){
  dismiss();const {raw,peak,index,actual,heldFraction,rms,start,end,rate}=windowData;
  if(reduce.matches)return;
  const copy=headings[next.example]||{peak:'One average.',copy:'Mono retains the shared component.'};
  // If a future clip differs from its example label, never claim that its entire
  // recording is silent merely because the held sample is zero.
  const silent=next.example==='opposite'&&rms===0;
  const result=next.example==='opposite'&&!silent?{peak:'One average.',copy:'The real held sample is averaged.'}:copy;
  root=element('div','v74-convergence',doc.body);
  root.setAttribute('aria-hidden','true');root.dataset.state='converging';root.dataset.sample=String(index);root.dataset.example=next.example;
  const fields=element('div','v74-convergence__fields',root);
  element('div','v74-convergence__kicker',fields,'03  /  PREPARED SAME-RECORDING COMPARISON');
  const title=element('div','v74-convergence__title',fields,'Two channels.');
  element('div','v74-convergence__meta',fields,'ONE HELD PCM WINDOW  ·  '+((end-start)/rate*1000).toFixed(1)+' MS');
  const stack=element('div','v74-convergence__stack',root);
  const diagram=svgNode('svg',stack,{viewBox:'0 0 1000 400',preserveAspectRatio:'xMidYMid meet',focusable:'false'});
  const grid=svgNode('g',diagram,{'class':'v74-convergence__grid'});
  for(let i=0;i<9;i++)svgNode('line',grid,{x1:60+i*110,x2:60+i*110,y1:28,y2:372});
  [66,120,200,280,334].forEach(y=>svgNode('line',grid,{x1:60,x2:940,y1:y,y2:y}));
  svgNode('line',diagram,{x1:60,x2:940,y1:200,y2:200,'class':'v74-convergence__axis'});
  const marker=60+880*heldFraction;
  svgNode('line',diagram,{x1:marker,x2:marker,y1:36,y2:364,'class':'v74-convergence__marker'});
  const bandL=svgNode('path',diagram,{'class':'v74-convergence__band v74-convergence__band--l'});
  const bandR=svgNode('path',diagram,{'class':'v74-convergence__band v74-convergence__band--r'});
  const l=svgNode('path',diagram,{'class':'v74-convergence__trace v74-convergence__trace--l'});
  const r=svgNode('path',diagram,{'class':'v74-convergence__trace v74-convergence__trace--r'});
  const m=svgNode('path',diagram,{'class':'v74-convergence__trace v74-convergence__trace--m'});
  m.setAttribute('d',chartPath(raw,'m',200,76/peak));
  const heldDot=svgNode('circle',diagram,{cx:marker,cy:200-actual.m*76/peak,r:4.5,'class':'v74-convergence__dot'});
  const leftLabel=element('div','v74-convergence__lane v74-convergence__lane--l',stack,'L  /  '+number(actual.l));
  const rightLabel=element('div','v74-convergence__lane v74-convergence__lane--r',stack,'R  /  '+number(actual.r));
  const outputLabel=element('div','v74-convergence__lane v74-convergence__lane--m',stack,'M  /  '+number(actual.m));
  const footer=element('div','v74-convergence__footer',root);
  element('div','v74-convergence__equation',footer,'(' + number(actual.l) + ' + '+number(actual.r)+') / 2 = '+number(actual.m));
  const outcome=element('div','v74-convergence__result',footer,result.copy+' · sample #'+index+' (rounded)');
  let origin=null,settled=false;
  const frame=now=>{
   if(!root||reduce.matches){dismiss();return;}
   if(origin===null)origin=now;
   const t=clamp((now-origin)/duration);
   const gather=smooth((t-.05)/.26),mix=smooth((t-.27)/.30),settle=smooth((t-.51)/.12),fade=smooth((t-.81)/.19);
   const yL=lerp(104,200,gather),yR=lerp(296,200,gather),scale=76/peak;
   l.setAttribute('d',chartPath(raw,'l',yL,scale,mix));
   r.setAttribute('d',chartPath(raw,'r',yR,scale,mix));
   bandL.setAttribute('d',bandPath(raw,'l',yL,scale,mix));
   bandR.setAttribute('d',bandPath(raw,'r',yR,scale,mix));
   l.style.opacity=r.style.opacity=String(1-settle);
   bandL.style.opacity=bandR.style.opacity=String((1-settle)*.78);
   m.style.opacity=heldDot.style.opacity=String(settle);
   leftLabel.style.opacity=rightLabel.style.opacity=String(1-settle);outputLabel.style.opacity=String(settle);
   root.style.opacity=String(smooth(t/.13)*(1-fade));
   if(t>=.56&&!settled){settled=true;title.textContent=result.peak;root.dataset.state='resolved';outcome.style.opacity='1'}
   if(t>=1){dismiss();return;}raf=win.requestAnimationFrame(frame);
  };
  last=next;raf=win.requestAnimationFrame(frame);
 }
 function update(next){
  // State must be supplied by existing transport; no independent audio clock.
  if(!next)return;
  if(root&&(!next.mono||!next.prepared||!next.comparison||next.clip!==last?.clip||next.example!==last?.example))dismiss();
  if(!next.mono||!next.prepared||!next.comparison||reduce.matches)pending=null;
  if(isPreparedEntry(previous,next)&&!reduce.matches){pending={clip:next.clip,example:next.example};deadline=win.performance.now()+1200;}
  previous=next;
  if(!pending||pending.clip!==next.clip||pending.example!==next.example)return;
  if(win.performance.now()>deadline){pending=null;return;}
  const actual=extractHeldWindow(next.clip,next.held);
  if(actual)begin(next,actual);
 }
 return {update,dismiss,dispose(){dismiss();for(const n of interruptEvents)win.removeEventListener(n,interrupted);win.removeEventListener('keydown',escape);reduce.removeEventListener?.('change',interrupted);}};
}

