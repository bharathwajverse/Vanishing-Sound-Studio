import {createStudio} from './studio-v72.mjs';
const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export async function mountRealStudio({world,visual,status,onModelLost=()=>{}}){
 const plate=document.createElement('figure');plate.className='approved-hero-plate real-model-plate';plate.dataset.visible='false';plate.dataset.entry='true';plate.setAttribute('aria-hidden','true');
 const box=document.createElement('div');box.className='real-model-box';plate.append(box);world.append(plate);
 let disposed=false,model=null,progress=0,entry=0,active=false,lastState=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');const entering=()=>!!document.documentElement.dataset.admission;
 function layout(){let isEntry=entering();plate.dataset.entry=String(isEntry);const move=isEntry?0:reduced.matches?Number(progress>=.34):smooth((progress-.23)/.36);plate.style.setProperty('--photo-move',move.toFixed(4));const portrait=matchMedia('(max-width:760px) and (orientation:portrait) and (min-height:541px)').matches;const entryHeight=Math.min(innerWidth*1.02,innerHeight*(innerHeight<680?.34:.44));const h=isEntry?(100*entryHeight/Math.max(1,innerWidth)+10*(1-entry)):progress<.23?56.28+21*Math.sin(Math.PI*clamp(progress/.23))**2:60; if(portrait){plate.style.setProperty('--portrait-photo-top','58px');plate.style.setProperty('--portrait-photo-height',h.toFixed(2)+'vw');visual.style.setProperty('--portrait-photo-top','58px');visual.style.setProperty('--portrait-photo-height',h.toFixed(2)+'vw');}else{plate.style.removeProperty('--portrait-photo-height');visual.style.removeProperty('--portrait-photo-height');visual.style.removeProperty('--portrait-photo-top');}}
 function refresh(){if(disposed)return;layout();model?.refresh?.();}

 const lost=e=>{e.preventDefault?.();if(!disposed)onModelLost();};
 try{
  layout();model=await createStudio({host:box,onContextLost:onModelLost});
  if(!model||await model.ready===false)throw Error('Real studio unavailable');
  if(disposed){model.dispose?.();return null;}
  box.querySelector('canvas')?.addEventListener('webglcontextlost',lost);
  reduced.addEventListener('change',refresh);
  active=true;plate.dataset.visible='true';refresh();
  status.textContent='SIGNAL STUDIO / REAL-TIME 3D';
 }catch(e){model?.dispose?.();plate.remove();throw e;}
 return {ready:Promise.resolve(active),
  place(p){progress=clamp(p);layout();if(!entering())model.place(progress);},
  update(clip,index,mono,playing,heldIndex){lastState=[clip,index,mono,playing,heldIndex];model.update(...lastState);},
  setEntryProgress(t){entry=clamp(t);layout();model.setEntryProgress(entry);},
  setExact(v){model.setExact(!!v);if(lastState)model.update(...lastState);},
  openingAnchors(rect){const a=model.openingAnchors?.(rect);if(!a)return null;if(a.source&&a.destination)return a;const f=xy=>[2*(xy[0]-rect.left)/rect.width-1,1-2*(xy[1]-rect.top)/rect.height];return a.cone&&a.scope?{source:f(a.cone),destination:f(a.scope)}:null;},
  refresh,reset(){progress=0;entry=0;lastState=null;model.reset?.();layout();},clearRecording(){lastState=null;model.clearRecording?.();},
  inspect(){return {...model.inspect?.(),renderer:'webgl-model',loaded:active,failed:!active,progress,entry};},
  dispose(){if(disposed)return;disposed=true;active=false;reduced.removeEventListener('change',refresh);box.querySelector('canvas')?.removeEventListener('webglcontextlost',lost);model.dispose?.();plate.remove();}
 };
}
