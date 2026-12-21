/** Scroll-only, image-registered explanatory route. All geometry is a stylized
 * annotation over the approved studio photograph, never a measured PCM trace. */
const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
const smooth=(a,b,p)=>{const u=clamp((p-a)/(b-a));return u*u*(3-2*u)};
export const ROUTE_ANCHORS=Object.freeze({speaker:Object.freeze([435,528]),monitor:Object.freeze([884,573]),lanes:Object.freeze([Object.freeze([923.144,521.012]),Object.freeze([923.342,587.012]),Object.freeze([923.540,653.012])])});
export function photoRouteState(progress,{reduced=false,admitting=false}={}){
 const p=clamp(progress);if(reduced||admitting||p<=.025||p>=.96)return {visible:false,reveal:0,split:0,opacity:0};
 const reveal=smooth(.025,.22,p),split=smooth(.22,.38,p),opacity=smooth(.025,.055,p)*(1-smooth(.85,.96,p));
 return {visible:opacity>.001&&reveal>.001,reveal,split,opacity};
}
// The first span is a fine line on the real cone, then a broad silk-like wave
// in the gap between cabinets. Both ends taper exactly to their coordinates.
export function routePoint(u,offset=0){
 u=clamp(u);const [sx,sy]=ROUTE_ANCHORS.speaker,[ex,ey]=ROUTE_ANCHORS.monitor;
 const free=smooth(.33,.54,u),taper=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.85);
 const wave=free*taper*(13*Math.sin(2*Math.PI*(1.45*u-.22))+4*Math.sin(2*Math.PI*2.5*u));
 const half=taper*(1.4+18*free)*(0.75+.25*Math.sin(2*Math.PI*(u+.1))**2);
 return [sx+(ex-sx)*u,sy+(ey-sy)*smooth(0,1,u)+wave+half*offset];
}
function path(points){return points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('')}
function ribbon(point,steps=90){const line=f=>Array.from({length:steps+1},(_,i)=>point(i/steps,f));const top=line(-1),bottom=line(1).reverse();return {outline:path(top)+path(bottom).replace(/^M/,'L')+'Z',contours:[-.86,-.64,-.42,-.21,0,.21,.42,.64,.86].map(f=>path(line(f)))};}
export function branchPoint(lane,t,offset=0){
 t=clamp(t);const [x0,y0]=ROUTE_ANCHORS.monitor,[x1,y1]=ROUTE_ANCHORS.lanes[lane];const e=smooth(0,1,t);
 return [x0+(x1-x0)*t,y0+(y1-y0)*e+offset*3.2*Math.sin(Math.PI*t)];
}
/** Uses the plate's actual SVG and viewBox, so crop/zoom/resize cannot detach
 * the route from the speaker or monitor. No timer, audio listener or RAF. */
export function mountPhotoSignalRoute(svg,artwork,defs){
 const outer=svg('g',{class:'photo-signal-route','aria-hidden':'true',visibility:'hidden'});
 const grad=svg('linearGradient',{id:'photo-scroll-route-ink',x1:'0%',x2:'100%',y1:'0%',y2:'0%'});
 for(const [offset,color,alpha] of [[0,'#e0c2a0',.40],[36,'#e4b997',.72],[64,'#e7c8a7',.94],[100,'#e7d5bd',.95]])grad.append(svg('stop',{offset:offset+'%','stop-color':color,'stop-opacity':alpha}));defs.append(grad);
 const clip=svg('clipPath',{id:'photo-scroll-route-reveal',clipPathUnits:'userSpaceOnUse'}),reveal=svg('rect',{x:420,y:0,width:0,height:941});clip.append(reveal);defs.append(clip);
 const route=svg('g',{'clip-path':'url(#photo-scroll-route-reveal)'}),art=ribbon(routePoint);
 route.append(svg('path',{d:art.outline,fill:'url(#photo-scroll-route-ink)',opacity:.39,stroke:'url(#photo-scroll-route-ink)','stroke-width':.7}));
 for(let i=0;i<art.contours.length;i++)route.append(svg('path',{d:art.contours[i],fill:'none',stroke:'url(#photo-scroll-route-ink)','stroke-width':i===4?1.9:.84,opacity:i===4?.98:.79,'stroke-linecap':'round','stroke-linejoin':'round'}));outer.append(route);
 const splitGroup=svg('g',{class:'photo-signal-split','clip-path':'url(#approved-screen-clip)',visibility:'hidden'}),splitRevealClip=svg('clipPath',{id:'photo-scroll-split-reveal',clipPathUnits:'userSpaceOnUse'}),splitReveal=svg('rect',{x:881,y:0,width:0,height:941});splitRevealClip.append(splitReveal);defs.append(splitRevealClip);
 const branchShapes=svg('g',{'clip-path':'url(#photo-scroll-split-reveal)'});
 for(const [lane,color] of ['#e4b997','#a9d0fa','#c4f5d8'].entries()){
  const art=ribbon((t,f)=>branchPoint(lane,t,f),32);branchShapes.append(svg('path',{d:art.outline,fill:color,opacity:.20}));branchShapes.append(svg('path',{d:art.contours[4],fill:'none',stroke:color,'stroke-width':1.65,opacity:.96,'stroke-linecap':'round'}));
 }splitGroup.append(branchShapes);outer.append(splitGroup);artwork.append(outer);
 let state=photoRouteState(0);
 function update({progress=0,reduced=false,admitting=false}={}){state=photoRouteState(progress,{reduced,admitting});outer.setAttribute('visibility',state.visible?'visible':'hidden');outer.setAttribute('opacity',state.opacity.toFixed(4));
  // Exact monotonic scroll reveals; reversing the same p yields the same frame.
  reveal.setAttribute('width',String(Math.max(0,(ROUTE_ANCHORS.speaker[0]-420)+(ROUTE_ANCHORS.monitor[0]-ROUTE_ANCHORS.speaker[0])*state.reveal+2)));
  splitReveal.setAttribute('width',String(46*state.split));splitGroup.setAttribute('visibility',state.split>.001?'visible':'hidden');splitGroup.setAttribute('opacity',state.split.toFixed(4));
 }
 return {update,reset(){update({progress:0});},inspect(){return {...state,anchors:ROUTE_ANCHORS};},dispose(){outer.remove();grad.remove();clip.remove();splitRevealClip.remove();}};
}
