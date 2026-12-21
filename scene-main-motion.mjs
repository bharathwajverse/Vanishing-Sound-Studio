/** Scroll-directed studio lighting and editorial reframing. The image itself,
 * monitor coordinates, wave math and original physical objects stay intact.
 * One existing journey progress clock; no timer, RAF, second image or fake 3D. */
const clamp=x=>Math.min(1,Math.max(0,Number(x)||0));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const envelope=(p,a,b,c,d)=>ease((p-a)/(b-a))*(1-ease((p-c)/(d-c)));
const mix=(a,b,t)=>a+(b-a)*t;
export function mainSceneMotion(progress,{mobile=false,reduced=false,admitting=false}={}){
 const p=clamp(progress);
 if(reduced||admitting)return {p,track:0,source:0,traverse:0,arrival:0,discovery:0,lens:0,pan:0,deskX:650,deskY:735,ambientX:50,ambientY:30};
 const source=envelope(p,.015,.09,.11,.23),traverse=envelope(p,.06,.16,.31,.55),
 arrival=ease((p-.28)/.28)*(1-ease((p-.72)/.28)),discovery=ease((p-.70)/.29);
 const track=ease((p-.025)/.40);
 // Two constrained, continuous reframes of the same original photograph:
 // a gentle cone-side approach, then a small optical close-up for discovery.
 // Touch-sized viewports use only half the early approach; scope stays legible.
 const approach=ease((p-.025)/.090)*(1-ease((p-.16)/.14));const lens=(mobile?.24:.28)*approach+(mobile?.055:.11)*discovery;
 const pan=track;
 return {p,track,source,traverse,arrival,discovery,lens,pan,
  deskX:mix(505,1040,track),deskY:mix(721,792,track),ambientX:mix(25,77,track),ambientY:mix(32,43,track)};
}
export function mainCameraReframe(base,progress,options={}){
 const {lens,pan}=mainSceneMotion(progress,options);if(!lens)return base;
 const [x,y,w,h]=base;
 // Crop within the existing physical projection: both signal endpoints stay
 // in the image coordinate space. On discovery the scope's entire bezel and
 // feet remain visible, including original controls.
 const nw=w*(1-lens),nh=h*(1-lens);
 const fx=progress<.30?.29:.80,fy=progress<.30?.58:.97;const limits=progress<.30?[883,456,1336,701]:[850,424,1511,829];const nx=Math.max(limits[2]-nw,Math.min(limits[0],x+(w-nw)*fx));const ny=Math.max(limits[3]-nh,Math.min(limits[1],y+(h-nh)*fy));return [nx,ny,nw,nh];
}
export function mountMainSceneMotion(svg,artwork,defs,visual){
 const grad=svg('radialGradient',{id:'main-signal-bounce',cx:'50%',cy:'50%',r:'50%'});
 grad.append(svg('stop',{offset:'0%','stop-color':'#f4b899','stop-opacity':'.20'}),svg('stop',{offset:'48%','stop-color':'#dfb698','stop-opacity':'.08'}),svg('stop',{offset:'100%','stop-color':'#dfb698','stop-opacity':'0'}));
 defs.append(grad);
 const rimGrad=svg('linearGradient',{id:'main-monitor-edge-light',x1:'0%',y1:'0%',x2:'100%',y2:'100%'});
 rimGrad.append(svg('stop',{offset:'0%','stop-color':'#a6dfff','stop-opacity':'.6'}),svg('stop',{offset:'48%','stop-color':'#a6dfff','stop-opacity':'.15'}),svg('stop',{offset:'100%','stop-color':'#ffcfb1','stop-opacity':'.3'}));defs.append(rimGrad);
 const lightGroup=svg('g',{'class':'studio-main-light','aria-hidden':'true',visibility:'hidden'});
 // A restrained diffuse bounce across the DESK only. No travelling particle
 // and no light covering the actual PCM screen, cone or instrument controls.
 const desk=svg('ellipse',{cx:650,cy:790,rx:125,ry:22,fill:'url(#main-signal-bounce)',opacity:0});
 const rim=svg('path',{d:'M854 480 Q856 456 883 449 L1449 427 Q1479 427 1494 450',pathLength:1,fill:'none',stroke:'url(#main-monitor-edge-light)','stroke-width':2.2,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':'1 1','stroke-dashoffset':1,opacity:0});
 lightGroup.append(desk,rim);artwork.append(lightGroup);
 let last='',state=mainSceneMotion(0);
 function update(progress,options={}){
  state=mainSceneMotion(progress,options);
  const key=[state.p.toFixed(4),Number(!!options.mobile),Number(!!options.reduced),Number(!!options.admitting)].join('/');
  if(key===last)return state;last=key;
  const enabled=!options.reduced&&!options.admitting&&state.p>.001;
  lightGroup.setAttribute('visibility',enabled?'visible':'hidden');
  if(enabled){
   desk.setAttribute('cx',state.deskX.toFixed(2));desk.setAttribute('cy',Math.max(842,state.deskY+79).toFixed(2));
   desk.setAttribute('opacity',(state.traverse*.48).toFixed(3));const outline=ease((state.p-.215)/.255);rim.setAttribute('stroke-dashoffset',(1-outline).toFixed(4));rim.setAttribute('opacity',(state.arrival*.44).toFixed(3));
  }else{desk.setAttribute('opacity','0');rim.setAttribute('opacity','0')}
  if(visual?.style){
   for(const [n,v] of Object.entries({'--main-source':state.source,'--main-traverse':state.traverse,'--main-arrival':state.arrival,'--main-discovery':state.discovery,'--main-light-x':state.ambientX+'%','--main-light-y':state.ambientY+'%'}))visual.style.setProperty(n,typeof v==='number'?v.toFixed(4):v);
  }
  return state;
 }
 return {update,inspect:()=>({...state}),dispose(){lightGroup.remove();grad.remove();rimGrad.remove();}};
}