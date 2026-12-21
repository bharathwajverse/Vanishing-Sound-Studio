/** Scroll-only, image-registered silk route. Stylized signal transport, not PCM. */
import {rollingRibbonRms,VISUALIZER_RMS_SAMPLES} from './ribbon-math.mjs';
const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
const smooth=(a,b,p)=>{const u=clamp((p-a)/(b-a));return u*u*(3-2*u)};
const tau=2*Math.PI;
export const ROUTE_ANCHORS=Object.freeze({speaker:Object.freeze([435,528]),monitor:Object.freeze([884,573]),lanes:Object.freeze([Object.freeze([923.144,521.012]),Object.freeze([923.342,587.012]),Object.freeze([923.540,653.012])])});
export function photoRouteState(progress,{reduced=false,admitting=false}={}){
 const p=clamp(progress);if(reduced||admitting||p<=.025||p>=.96)return {visible:false,reveal:0,split:0,opacity:0};
 const reveal=smooth(.025,.22,p),split=smooth(.22,.38,p),opacity=smooth(.025,.055,p)*(1-smooth(.85,.96,p));
 return {visible:opacity>.001&&reveal>.001,reveal,split,opacity};
}
// Exact endpoints and fine source neck. The gap is a curved layered sheet;
// traveling twists and nested filaments provide depth without detached wires.
export function routePoint(u,offset=0,{phase=0,activity=1,sampled=true}={}){
 u=clamp(u);if(u===0)return [...ROUTE_ANCHORS.speaker];if(u===1)return [...ROUTE_ANCHORS.monitor];
 const [sx,sy]=ROUTE_ANCHORS.speaker,[ex,ey]=ROUTE_ANCHORS.monitor;
 const free=smooth(.32,.52,u),taper=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.84),a=clamp(activity);
 const traveling=tau*(1.43*u-.26-phase*.54),twist=tau*(.93*u-phase*.29);
 let wave=free*taper*a*(27*Math.sin(traveling)+7*Math.sin(1.63*traveling+.42));
 const activeGap=smooth(.38,.44,u)*Math.pow(Math.max(0,Math.sin(Math.PI*clamp((u-.38)/.62))),.78);
 let half=a*(1.35*taper+19*activeGap*(.82+.18*Math.sin(twist+.3)**2));
 let weave=offset*(.88+.12*Math.cos(twist))+(.17*(1-offset*offset)*Math.sin(twist+offset*2.5))*free;
 if(!sampled){
  // A labeled ambient study: a fine cone neck blooms into one silk lobe
  // across the cabinet gap, with negative space and pinched monitor entry.
  const gap=smooth(.38,.44,u)*Math.pow(Math.max(0,Math.sin(Math.PI*clamp((u-.38)/.62))),.78);
  const bend=tau*(1.05*clamp((u-.38)/.62)-.22+phase*.10);
  wave=a*gap*(17*Math.sin(bend)+4*Math.sin(2*bend+.6));
  half=a*(1.4*taper+27*gap*(.76+.24*Math.sin(bend+.35)**2));
  weave=offset*(.88+.12*Math.sin(bend))+.12*(1-offset*offset)*Math.sin(bend+offset*2.2)*gap;
 }
 return [sx+(ex-sx)*u,sy+(ey-sy)*smooth(0,1,u)+wave+half*weave];
}
export function branchPoint(lane,t,offset=0,{phase=0,activity=1}={}){
 t=clamp(t);if(t===0)return [...ROUTE_ANCHORS.monitor];if(t===1)return [...ROUTE_ANCHORS.lanes[lane]];
 const [x0,y0]=ROUTE_ANCHORS.monitor,[x1,y1]=ROUTE_ANCHORS.lanes[lane],e=smooth(0,1,t),a=clamp(activity);
 return [x0+(x1-x0)*t,y0+(y1-y0)*e+offset*a*(3.8+.5*Math.sin(tau*(t-phase*.3+lane*.12)))*Math.sin(Math.PI*t)];
}
// Catmull-Rom converted to cubic Bezier for a smooth contour without filtering.
function curve(points){
 let d='M'+points[0].map(v=>v.toFixed(2)).join(' ');
 for(let i=0;i<points.length-1;i++){
  const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];
  const p=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],q=[c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6];
  d+='C'+[...p,...q,...c].map(v=>v.toFixed(2)).join(' ');
 }
 return d;
}
function ribbon(point,steps=38){
 const line=f=>Array.from({length:steps+1},(_,i)=>point(i/steps,f));
 const skins=[1,.72,.41].map(f=>curve(line(-f))+curve(line(f).reverse()).replace(/^M/,'L')+'Z');
 const contours=Array.from({length:13},(_,i)=>curve(line((i-6)/6)));
 return {skins,contours};
}
export function routeSignal(clip,index=0,reveal=1,mono=false){
 if(!clip?.L?.length||clip.R?.length!==clip.L.length||clip.M?.length!==clip.L.length)return {phase:reveal*.48,activity:.72,lanes:[.72,.72,.72],sampled:false};
 // Use the same PCM clock as the scope; quantization avoids unnecessary DOM work.
 const sample=Math.max(0,Math.floor((Number(index)||0)/1600)*1600);
 const gains=['L','R','M'].map(k=>Math.pow(clamp(rollingRibbonRms(clip[k],sample,VISUALIZER_RMS_SAMPLES,!!clip.linear)/.20),.24));
 return {phase:sample/48000,activity:mono?gains[2]:Math.max(gains[0],gains[1]),lanes:gains,sampled:true};
}
export function mountPhotoSignalRoute(svg,artwork,defs){
 const outer=svg('g',{class:'photo-signal-route','aria-hidden':'true',visibility:'hidden'});
 const grad=svg('linearGradient',{id:'photo-scroll-route-ink',x1:'0%',x2:'100%',y1:'0%',y2:'0%'});
 for(const [offset,color,alpha] of [[0,'#e8d1b0',.48],[32,'#e4b997',.78],[64,'#eac49c',.96],[100,'#e9d4bc',.92]])grad.append(svg('stop',{offset:offset+'%','stop-color':color,'stop-opacity':alpha}));defs.append(grad);
 function revealMask(id){
  const edge=svg('linearGradient',{id:id+'-edge',gradientUnits:'userSpaceOnUse',x1:420,x2:445,y1:0,y2:0});
  edge.append(svg('stop',{offset:'0%','stop-color':'white'}),svg('stop',{offset:'100%','stop-color':'black'}));defs.append(edge);
  const mask=svg('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:1672,height:941});
  mask.append(svg('rect',{x:0,y:0,width:1672,height:941,fill:'url(#'+id+'-edge)'}));defs.append(mask);
  return {edge,mask,place(x,feather){edge.setAttribute('x1',String(x-feather));edge.setAttribute('x2',String(x));}};
 }
 const reveal=revealMask('photo-scroll-route-reveal'),splitReveal=revealMask('photo-scroll-split-reveal');
 const group=svg('g',{'mask':'url(#photo-scroll-route-reveal)'});
 function addSheet(host,geometry,color,branch=false){
  const skinNodes=geometry.skins.map((d,i)=>svg('path',{d,fill:color,opacity:[.18,.14,.11][i]}));
  const threads=geometry.contours.map((d,i)=>svg('path',{d,fill:'none',stroke:color,'stroke-width':i===6?(branch?1.35:1.6):.63,opacity:i===6?.94:.42+.34*(1-Math.abs(i-6)/6),'stroke-linecap':'round','stroke-linejoin':'round'}));
  host.append(...skinNodes,...threads);
  return (next,strength=1)=>{skinNodes.forEach((n,i)=>{n.setAttribute('d',next.skins[i]);n.setAttribute('opacity',String([.18,.14,.11][i]*strength));});threads.forEach((n,i)=>{n.setAttribute('d',next.contours[i]);n.setAttribute('opacity',String(i===6?.30+.64*strength:(.42+.34*(1-Math.abs(i-6)/6))*strength));});};
 }
 const routeDraw=addSheet(group,ribbon(routePoint),'url(#photo-scroll-route-ink)');outer.append(group);
 const splitGroup=svg('g',{class:'photo-signal-split','clip-path':'url(#approved-screen-clip)',visibility:'hidden'});
 const branchShapes=svg('g',{'mask':'url(#photo-scroll-split-reveal)'});
 const branches=['#e4b997','#a9d0fa','#c4f5d8'].map((color,lane)=>addSheet(branchShapes,ribbon((t,f)=>branchPoint(lane,t,f),18),color,true));
 splitGroup.append(branchShapes);outer.append(splitGroup);artwork.append(outer);
 let state=photoRouteState(0),signal=routeSignal(null),lastShape='',lastClip=null,lastSignalKey='';
 function update({progress=0,reduced=false,admitting=false,clip=null,index=0,mono=false}={}){
  state=photoRouteState(progress,{reduced,admitting});outer.setAttribute('visibility',state.visible?'visible':'hidden');outer.setAttribute('opacity',state.opacity.toFixed(4));
  if(!state.visible)return;
  const end=ROUTE_ANCHORS.speaker[0]+(ROUTE_ANCHORS.monitor[0]-ROUTE_ANCHORS.speaker[0])*state.reveal;
  reveal.place(end+(state.reveal===1?24:8),24);
  splitReveal.place(881+46*state.split+(state.split===1?14:0),14);
  splitGroup.setAttribute('visibility',state.split>.001?'visible':'hidden');splitGroup.setAttribute('opacity',state.split.toFixed(4));
  const ambientPhase=state.reveal+.55*smooth(.22,.85,progress);
  const signalKey=clip?Math.floor(index/1600)+'/'+Number(mono):ambientPhase.toFixed(4);
  if(lastClip!==clip||lastSignalKey!==signalKey){signal=routeSignal(clip,index,ambientPhase,mono);lastClip=clip;lastSignalKey=signalKey;}
  const key=[signal.phase.toFixed(3),signal.activity.toFixed(3),Number(state.split>.001),Number(signal.sampled),...signal.lanes.map(v=>v.toFixed(3))].join('/');
  if(key!==lastShape){
   routeDraw(ribbon((u,f)=>routePoint(u,f,signal)),signal.activity);
   if(state.split>.001)branches.forEach((draw,lane)=>draw(ribbon((t,f)=>branchPoint(lane,t,f,{phase:signal.phase,activity:signal.lanes[lane]}),18),signal.lanes[lane]));
   lastShape=key;
  }
 }
 return {update,reset(){lastShape='';lastSignalKey='';lastClip=null;update({progress:0});},inspect(){return {...state,anchors:ROUTE_ANCHORS,signal:{...signal,lanes:[...signal.lanes]}};},dispose(){outer.remove();grad.remove();reveal.edge.remove();reveal.mask.remove();splitReveal.edge.remove();splitReveal.mask.remove();}};
}
