/** Scroll-only, image-registered silk route. Stylized signal transport, not PCM. */
import {SELECTED_WAVE_VARIANT,profileFor,waveFeatures,featureCurve,foldProjection} from './wave-art-v7.mjs';
const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
const smooth=(a,b,p)=>{const u=clamp((p-a)/(b-a));return u*u*(3-2*u)};
const tau=2*Math.PI;
export const ROUTE_ANCHORS=Object.freeze({speaker:Object.freeze([435,528]),monitor:Object.freeze([884,573]),lanes:Object.freeze([Object.freeze([923.144,521.012]),Object.freeze([923.342,587.012]),Object.freeze([923.540,653.012])])});
export function photoRouteState(progress,{reduced=false,admitting=false,admissionScrub}={}){
 const p=clamp(progress),handoff=admitting?smooth(.40,.58,Number(admissionScrub)||0):1;
 if(reduced||handoff<=.001||p<=.025||p>=.96)return {visible:false,reveal:0,split:0,opacity:0};
 const reveal=smooth(.025,.22,p),split=smooth(.22,.38,p),opacity=smooth(.025,.055,p)*(1-smooth(.85,.96,p))*handoff;
 return {visible:opacity>.001&&reveal>.001,reveal,split,opacity};
}
// Exact endpoints and fine source neck. The gap is a curved layered sheet;
// traveling twists and nested filaments provide depth without detached wires.
export function routePoint(u,offset=0,{phase=0,activity=1,sampled=true,features=null,variant=SELECTED_WAVE_VARIANT}={}){
 u=clamp(u);if(u===0)return [...ROUTE_ANCHORS.speaker];if(u===1)return [...ROUTE_ANCHORS.monitor];
 const [sx,sy]=ROUTE_ANCHORS.speaker,[ex,ey]=ROUTE_ANCHORS.monitor;
 const p=profileFor(variant),free=smooth(.30,.52,u),taper=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.84),a=clamp(activity);
 const t=clamp((u-.37)/.63),gap=smooth(.37,.46,u)*Math.pow(Math.max(0,Math.sin(Math.PI*t)),.78);
 const bright=features?.brightness??.24,bass=features?.bass??.54,attack=features?.attack??0;
 const travel=tau*((p.lobes+.32*bright)*t-.21-phase*.46),secondary=1.56*travel+.5;
 const variation=featureCurve(features,1-t),crest=sampled?(23+7*bass+4*Math.max(0,attack)):(20+5*bass);
 // The art follows the actual clock and measured segment shape, but never
 // pretends these smooth travelling folds are a PCM trace.
 const wave=a*(sampled?1:1.22)*gap*variation*(crest*Math.sin(travel)+6*Math.sin(secondary));
 const half=a*(sampled?1:2.30)*p.width*(1.35*taper+(22+6*bass)*gap*(.78+.22*Math.sin(travel+.6)**2))*variation;
 const modern=variant==='folded'||variant==='satin';
 if(modern){
  // Two smooth macro lobes and a narrow neck, sharing one travelling spine.
  const bend=tau*(p.lobes*t-.13-phase*.15),bout=Math.sin(bend),lift=variant==='satin'?Math.sin(1.65*bend+.45):Math.sin(1.4*bend+.5);
  const body=gap*(.72+.28*Math.sin(Math.PI*t+.35)**2);
  const broad=a*variation*(1.35*taper+(sampled?24+9*bass:38)*body);
  const center=a*gap*variation*((sampled?19+6*bass:21)*bout+4*lift);
  const folded=foldProjection(offset,free*t,phase,broad,variant);
  return [sx+(ex-sx)*u+folded.x*free,sy+(ey-sy)*smooth(0,1,u)+center+folded.y];
 }
 const fold=foldProjection(offset,free*t,phase,half,variant);
 return [sx+(ex-sx)*u+fold.x*free,sy+(ey-sy)*smooth(0,1,u)+wave+fold.y];
}
/** Photo-plane projection of the approved Navy V7.4 interleaved membrane.
 *  The original cone and glass pixels are immutable. No visible sheet begins
 *  before the cone neck clears the cabinet; all sheets meet at both endpoints.
 *  This is labelled visual metaphor, not acoustic pressure or measured PCM. */
export function photoMembranePoint(u,across=0,{phase=0,activity=1,sampled=true,features=null,sheet=1}={}){
 u=clamp(u);if(u===0)return [...ROUTE_ANCHORS.speaker];if(u===1)return [...ROUTE_ANCHORS.monitor];
 const [sx,sy]=ROUTE_ANCHORS.speaker,[ex,ey]=ROUTE_ANCHORS.monitor,a=clamp(activity),t=clamp((u-.39)/.61);
 const neck=Math.pow(Math.sin(Math.PI*u),1.22),body=smooth(.37,.56,u)*Math.pow(Math.sin(Math.PI*t),.89),launch=smooth(0,.09,u)*(1-smooth(.24,.47,u));
 const bass=features?.bass??.5,bright=features?.brightness??.24,attack=features?.attack??0,f=featureCurve(features,1-t);
 const layer=[-.67,.04,.72][sheet]??0,bend=tau*((1.30+.10*bright)*t-.19-phase*.14),angle=Math.PI*(.18+1.16*t-.16*Math.sin(phase*.8))+layer*.22;
 const center=a*f*(body*((sampled?26+7*bass:28)*Math.sin(bend)+5*Math.sin(1.55*bend+.6))+launch*(4.2*Math.sin(Math.PI*clamp(u/.48))+1.1*Math.sin(phase*.9+u*9)));
 const ripple=a*f*(body*(sampled?17+5*bass:20)*Math.sin(bend*.94+layer*1.32)+launch*layer*.86*Math.sin(Math.PI*clamp(u/.47)));
 const width=a*f*(.45*neck+2.35*launch+(sampled?20+4*bass+3*Math.max(0,attack):24)*body*(.73+.27*Math.sin(.85*bend+layer)**2));
 const y=width*(across*Math.cos(angle)+.13*(1-across*across)*Math.sin(angle+.6));
 const z=width*(across*Math.sin(angle)*.94+.10*(1-across*across)*Math.cos(angle));
 return [sx+(ex-sx)*u+z*.12,sy+(ey-sy)*smooth(0,1,u)+center+ripple+y];
}
function membraneGeometry(project,signal){
 const shells=[],edges=[];for(let sheet=0;sheet<3;sheet++){
  const line=offset=>Array.from({length:45},(_,i)=>project(photoMembranePoint(i/44,offset,{...signal,sheet})));
  const lo=line(-1),hi=line(1);shells.push(curve(lo)+curve(hi.slice().reverse()).replace(/^M/,'L')+'Z');edges.push(curve(lo),curve(hi));
 }
 const spine=curve(Array.from({length:45},(_,i)=>project(photoMembranePoint(i/44,0,{...signal,sheet:1}))));return {shells,edges,spine};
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
function ribbon(point,steps=38,variant=SELECTED_WAVE_VARIANT){
 const line=f=>Array.from({length:steps+1},(_,i)=>point(i/steps,f));
 const p=profileFor(variant),skins=p.sheets.map(f=>curve(line(-f))+curve(line(f).reverse()).replace(/^M/,'L')+'Z');
 const contours=Array.from({length:p.threads},(_,i)=>curve(line(i*2/(p.threads-1)-1)));
 return {skins,contours};
}
export function routeSignal(clip,index=0,reveal=1,mono=false){
 if(!clip?.L?.length||clip.R?.length!==clip.L.length||clip.M?.length!==clip.L.length)return {phase:reveal*.48,activity:.72,lanes:[.72,.72,.72],sampled:false,features:null};
 // Match the actual 48k picture clock. Causal blocks limit path rewrites
 // while preserving sample-index determinism during reverse and pause.
 const rate=clip.sampleRate||48000,sample=Math.max(0,Math.floor((Number(index)||0)/1600)*1600);
 const f=['L','R','M'].map(k=>waveFeatures(clip[k],sample,{sampleRate:rate,linear:!!clip.linear}));
 const gains=f.map(F=>Math.pow(clamp(F.rms/.20),.24));
 const selected=mono?2:gains[0]>=gains[1]?0:1;
 // A zero Mono output retains a thin registered guide only; no glowing
 // envelope. L/R lane art still receives its own real channel energy.
 return {phase:sample/rate,activity:gains[selected],lanes:gains,sampled:true,features:f[selected]};
}
export function mountPhotoSignalRoute(svg,artwork,defs,{variant=SELECTED_WAVE_VARIANT}={}){
 const outer=svg('g',{class:'photo-signal-route','aria-hidden':'true',visibility:'hidden'});
 const grad=svg('linearGradient',{id:'photo-scroll-route-ink',x1:'0%',x2:'100%',y1:'0%',y2:'0%'});
 for(const [offset,color,alpha] of (variant==='satin'?[[0,'#e8d8c0',.50],[25,'#e0b894',.82],[56,'#d9c0a3',.94],[79,'#d0c9bd',.91],[100,'#badced',.92]]:[[0,'#efdcc1',.50],[25,'#eab58b',.82],[56,'#deb69a',.94],[79,'#a9d0fa',.91],[100,'#c7e7f1',.92]]))grad.append(svg('stop',{offset:offset+'%','stop-color':color,'stop-opacity':alpha}));defs.append(grad);
 // The unmeasured pre-play wave has its own chromatic silk ink, not extra audio gain.
 const ambientGrad=svg('linearGradient',{id:'photo-scroll-ambient-ink',x1:'0%',x2:'100%',y1:'0%',y2:'0%'});
 for(const [offset,color,alpha] of (variant==='satin'?[[0,'#efdbc1',.50],[25,'#eab78d',.82],[56,'#dec1a2',.94],[79,'#d6cbbc',.91],[100,'#c2deeb',.92]]:[[0,'#f6d2ae',.50],[25,'#ee9567',.82],[56,'#e4a175',.94],[79,'#79c9f6',.91],[100,'#c0eeff',.92]]))ambientGrad.append(svg('stop',{offset:offset+'%','stop-color':color,'stop-opacity':alpha}));defs.append(ambientGrad);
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
  const modern=variant==='folded'||variant==='satin',mid=(geometry.contours.length-1)/2,skinAlpha=i=>modern?[.14,.13,.11,.09][i]??.08:[.12,.09,.10,.13,.08][i]??.08,center=i=>i===mid;
  const skinNodes=geometry.skins.map((d,i)=>svg('path',{d,fill:color,opacity:skinAlpha(i)}));
  const threads=geometry.contours.map((d,i)=>svg('path',{d,fill:'none',stroke:color,'stroke-width':center(i)?(branch?1.2:1.35):.58,opacity:center(i)?.94:.12+.38*(1-Math.abs(i-mid)/mid),'stroke-linecap':'round','stroke-linejoin':'round'}));
  host.append(...skinNodes,...threads);
  return (next,strength=1,ink=color)=>{skinNodes.forEach((n,i)=>{n.setAttribute('fill',ink);n.setAttribute('d',next.skins[i]);n.setAttribute('opacity',String(skinAlpha(i)*strength));});threads.forEach((n,i)=>{n.setAttribute('stroke',ink);n.setAttribute('d',next.contours[i]);n.setAttribute('opacity',String(center(i)?(.18+.76*strength):(.12+.38*(1-Math.abs(i-mid)/mid))*strength));});};
 }
 const isMembrane=variant==='satin';const membraneDefs=[];
 function addMembranes(){
  const palettes=[['#caa489','#e5a579','#76c6e7'],['#b9cbd5','#8bd9f7','#a9ead1'],['#dec8b0','#b9e3ed','#8dcfbc']];
  for(let i=0;i<3;i++){const grad=svg('linearGradient',{id:'photo-membrane-ink-'+i,gradientUnits:'userSpaceOnUse',x1:435,x2:884,y1:528,y2:573});for(const [at,c,o] of [[0,palettes[i][0],.10],[12,palettes[i][0],.25],[35,palettes[i][0],.32],[55,palettes[i][1],.92],[85,palettes[i][2],.88],[100,palettes[i][2],.12]])grad.append(svg('stop',{offset:at+'%','stop-color':c,'stop-opacity':o}));defs.append(grad);membraneDefs.push(grad);}
  const shellNodes=Array.from({length:3},(_,i)=>svg('path',{class:'photo-membrane-shell',fill:'url(#photo-membrane-ink-'+i+')',opacity:0}));
  const edgeNodes=Array.from({length:6},(_,i)=>svg('path',{class:'photo-membrane-edge',fill:'none',stroke:'url(#photo-membrane-ink-'+Math.floor(i/2)+')','stroke-width':.85,opacity:0,'stroke-linecap':'round','stroke-linejoin':'round'}));
  const spine=svg('path',{class:'photo-membrane-spine',fill:'none',stroke:'url(#photo-membrane-ink-1)','stroke-width':.8,'stroke-linecap':'round',opacity:0});group.append(...shellNodes,...edgeNodes,spine);
  return (geometry,strength)=>{shellNodes.forEach((n,i)=>{n.setAttribute('d',geometry.shells[i]);n.setAttribute('opacity',String([.28,.38,.27][i]*strength))});edgeNodes.forEach((n,i)=>{n.setAttribute('d',geometry.edges[i]);n.setAttribute('opacity',String(.48*strength))});spine.setAttribute('d',geometry.spine);spine.setAttribute('opacity',String(.34*strength));};
 }
 const routeDraw=isMembrane?addMembranes():addSheet(group,ribbon((u,f)=>routePoint(u,f,{variant}),38,variant),'url(#photo-scroll-route-ink)');outer.append(group);
 // One staging marker follows actual revealed path, then rests at input.
 // It identifies the illustrated path, not an invented measured sample.
 const cursor=svg('g',{class:'photo-route-marker',visibility:'hidden'}),ring=svg('circle',{r:5.2,fill:'none',stroke:'#e9d4bc','stroke-opacity':.58,'stroke-width':.8}),dot=svg('circle',{r:2.1,fill:'#ffe2c8'});cursor.append(ring,dot);outer.append(cursor);
 const splitGroup=svg('g',{class:'photo-signal-split','clip-path':'url(#approved-screen-clip)',visibility:'hidden'});
 const branchShapes=svg('g',{'mask':'url(#photo-scroll-split-reveal)'});
 const branches=['#e4b997','#a9d0fa','#c4f5d8'].map((color,lane)=>addSheet(branchShapes,ribbon((t,f)=>branchPoint(lane,t,f),18,variant),color,true));
 splitGroup.append(branchShapes);outer.append(splitGroup);artwork.append(outer);
 let state=photoRouteState(0),signal=routeSignal(null),lastShape='',lastClip=null,lastSignalKey='',projection=null;
 function update({progress=0,reduced=false,admitting=false,admissionScrub,clip=null,index=0,mono=false,projectPoint=null,projectionKey='identity'}={}){
  projection=typeof projectPoint==='function'?projectPoint:null;
  const project=xy=>projection?projection(xy[0],xy[1]):xy;
  state=photoRouteState(progress,{reduced,admitting,admissionScrub});outer.setAttribute('visibility',state.visible?'visible':'hidden');outer.setAttribute('opacity',state.opacity.toFixed(4));
  if(!state.visible){cursor.setAttribute('visibility','hidden');return;}
  const s=ROUTE_ANCHORS.speaker,e=ROUTE_ANCHORS.monitor;
  const end=project([s[0]+(e[0]-s[0])*state.reveal,s[1]+(e[1]-s[1])*state.reveal])[0];
  reveal.place(end+(state.reveal===1?24:8),24);
  splitReveal.place(project([881+46*state.split,ROUTE_ANCHORS.monitor[1]])[0]+(state.split===1?14:0),14);
  splitGroup.setAttribute('visibility',state.split>.001?'visible':'hidden');splitGroup.setAttribute('opacity',state.split.toFixed(4));
  const ambientPhase=state.reveal+.55*smooth(.22,.85,progress);
  const signalKey=clip?Math.floor(index/1600)+'/'+Number(mono):ambientPhase.toFixed(4);
  if(lastClip!==clip||lastSignalKey!==signalKey){signal=routeSignal(clip,index,ambientPhase,mono);lastClip=clip;lastSignalKey=signalKey;}
  const key=[signal.phase.toFixed(3),signal.activity.toFixed(3),Number(state.split>.001),Number(signal.sampled),projectionKey,...signal.lanes.map(v=>v.toFixed(3))].join('/');
  if(key!==lastShape){
   if(isMembrane)routeDraw(membraneGeometry(project,signal),signal.sampled?Math.sqrt(signal.activity):1);else routeDraw(ribbon((u,f)=>project(routePoint(u,f,{...signal,variant})),38,variant),signal.sampled?signal.activity:1,signal.sampled?'url(#photo-scroll-route-ink)':'url(#photo-scroll-ambient-ink)');
   if(state.split>.001)branches.forEach((draw,lane)=>draw(ribbon((t,f)=>project(branchPoint(lane,t,f,{phase:signal.phase,activity:signal.lanes[lane]})),18,variant),signal.lanes[lane]));
   lastShape=key;
  }
  const marker=project(isMembrane?photoMembranePoint(state.reveal,0,signal):routePoint(state.reveal,0,{...signal,variant}));
  cursor.setAttribute('visibility',!isMembrane&&signal.activity>.005&&state.reveal>.015?'visible':'hidden');
  cursor.setAttribute('transform','translate('+marker.map(v=>v.toFixed(3)).join(' ')+')');
  cursor.setAttribute('opacity',String(.38+.52*signal.activity));
 }
 return {update,reset(){lastShape='';lastSignalKey='';lastClip=null;update({progress:0});},inspect(){return {...state,anchors:ROUTE_ANCHORS,signal:{...signal,lanes:[...signal.lanes]},variant,projectedAnchors:projection?{speaker:projection(...ROUTE_ANCHORS.speaker),monitor:projection(...ROUTE_ANCHORS.monitor),lanes:ROUTE_ANCHORS.lanes.map(p=>projection(...p))}:ROUTE_ANCHORS};},dispose(){outer.remove();grad.remove();ambientGrad.remove();membraneDefs.forEach(g=>g.remove());reveal.edge.remove();reveal.mask.remove();splitReveal.edge.remove();splitReveal.mask.remove();}};
}
