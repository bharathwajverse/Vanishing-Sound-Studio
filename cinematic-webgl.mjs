import {ROUTE_ANCHORS} from './photo-signal-route.mjs';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
export const cinematicProfile=(p)=>{p=clamp(p);const ease=(a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)};return {reveal:ease(0,.78),split:ease(.24,.66),fade:1-ease(.79,1)};};
// The existing photograph defines both physical landmarks. Only the silk
// geometry is 3D; project them through the same live viewBox/camera.
export function projectedOpeningAnchors(matrix,rect){
 if(!matrix||!rect?.width||!rect?.height)return null;
 const project=([x,y])=>[(matrix.a*x+matrix.c*y+matrix.e-rect.left)/rect.width*2-1,1-(matrix.b*x+matrix.d*y+matrix.f-rect.top)/rect.height*2];
 return {source:project(ROUTE_ANCHORS.speaker),destination:project(ROUTE_ANCHORS.monitor)};
}
export function cinematicMesh(length=180,width=24){const vertices=[],indices=[];for(let i=0;i<=length;i++)for(let j=0;j<=width;j++)vertices.push(i/length,j/width*2-1);for(let i=0;i<length;i++)for(let j=0;j<width;j++){const a=i*(width+1)+j,b=a+width+1;indices.push(a,b,a+1,b,b+1,a+1);}return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)};}
const vertexSource=`
precision highp float;
attribute vec2 aUV;
uniform float uTime,uAspect,uSplit,uReveal,uLane,uPoint,uPulse;
uniform vec2 uPointer,uImpact,uSource,uDestination;
uniform float uGrow;
varying vec2 vUV;
varying vec3 vNormal,vWorld;
varying float vVisible;
vec3 surface(float t,float v){
  float e=pow(max(.0,sin(3.14159265*t)),.8);
  float s=smoothstep(.48,.85,t)*uSplit*uLane;
  float f=sin(6.2831853*(1.43*t-.19*uTime))+.31*sin(6.2831853*(2.9*t+.11*uTime));
  float x=(t-.5)*3.2;
  float y=.17*f*e*uGrow+s*.42;
  float z=.24*cos(6.2831853*(1.38*t-.16*uTime))*e+s*.13;
  float angle=.82*sin(6.2831853*(1.56*t+.11*uTime))+.17;
  float width=(.205+.075*sin(6.2831853*(1.5*t+.14)))*e*uGrow;
  width*=mix(1.,.62,abs(uLane)*uSplit);
  float dist=length(vec2(x/1.6,y)-uImpact);
  float wave=uPulse*exp(-dist*dist*7.)*sin(12.*dist-uTime*4.);
  y+=v*width*cos(angle)+wave*.09;
  z+=v*width*sin(angle)+wave*.13;
  return vec3(x,y,z);
}
void main(){
  float t=aUV.x,v=aUV.y;
  vec3 p=surface(t,v),du=surface(min(1.,t+.002),v)-surface(max(0.,t-.002),v),dv=surface(t,min(1.,v+.02))-surface(t,max(-1.,v-.02));
  vNormal=normalize(cross(du,dv)+vec3(0.,0.,.00001));
  vec2 line=mix(uSource,uDestination,t);
  vec2 metric=(uDestination-uSource)*vec2(uAspect,1.);
  float span=length(metric);
  vec2 normal=vec2(-metric.y,metric.x)/max(.001,span);
  float perspective=1./(1.-p.z*.20);
  float taper=sin(3.14159265*t);
  vec2 lateral=normal*p.y*span*.65*perspective;
  lateral+=uPointer*p.z*.018*taper;
  gl_Position=vec4(line+lateral/vec2(uAspect,1.),p.z*.35,1.);
  vUV=aUV;vWorld=p;
  vVisible=smoothstep(0.,.05,t)*(1.-smoothstep(uReveal,uReveal+.14,t));
  gl_PointSize=1.6+2.3*max(0.,sin(t*80.+uTime*1.7));
}`;
const fragmentSource=`
precision highp float;
uniform float uLane,uSplit,uPoint,uFade,uTime;
varying vec2 vUV;
varying vec3 vNormal,vWorld;
varying float vVisible;
void main(){
  vec3 copper=vec3(.87,.48,.29),pearl=vec3(1.,.88,.67),ice=vec3(.44,.76,.97),mint=vec3(.67,.92,.81);
  vec3 palette=mix(copper,ice,smoothstep(-.65,.7,vUV.y));
  if(uLane<-.5)palette=mix(ice,pearl,.18);
  if(uLane>.5)palette=mix(mint,ice,.12);
  float facing=abs(dot(normalize(vNormal),normalize(vec3(.35,.7,1.))));
  float edge=pow(abs(vUV.y),5.);
  float textile=pow(.5+.5*cos(vUV.y*38.+sin(vUV.x*22.)*.9),9.);
  float highlight=pow(max(0.,dot(reflect(-normalize(vec3(.4,.9,1.)),normalize(vNormal)),vec3(0.,0.,1.))),12.);
  float light=.58+.78*facing+.36*highlight+.24*textile+.22*edge;
  float longitudinal=pow(max(0.,sin(3.14159*vUV.x)),.42);
  float alpha=(.72+.14*textile+.12*edge)*longitudinal;
  if(uPoint>.5){
    float d=length(gl_PointCoord-.5);
    if(d>.5)discard;
    float a=pow(1.-d*2.,1.7);
    gl_FragColor=vec4(pearl,a*.42*vVisible*uFade);return;
  }
  gl_FragColor=vec4(mix(palette*light,pearl,.15*highlight+.13*textile),alpha*vVisible*uFade*mix(1.,uSplit,abs(uLane)));
}`;
export function mountCinematicWebGL({overlay,reduced=false}={}){
 const fallback={setProgress(){},setScrollProgress(){},setPointer(){},impulse(){},setActive(){},dispose(){},inspect:()=>({renderer:'compatible',frames:0,active:false})};
 if(!overlay||reduced||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return fallback;
 const panel=overlay.querySelector('.admission__panel')||overlay;
 const canvas=document.createElement('canvas');canvas.className='cinematic-webgl';canvas.setAttribute('aria-hidden','true');
 let gl;try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'});}catch{return fallback}if(!gl)return fallback;
 let program,shaders=[],buffers=[];
 try{
  function compile(type,source){const sh=gl.createShader(type);shaders.push(sh);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
  program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertexSource));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragmentSource));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 }catch(e){for(const sh of shaders)gl.deleteShader(sh);if(program)gl.deleteProgram(program);return {...fallback,inspect:()=>({renderer:'compatible',frames:0,active:false,error:String(e)})}}
 const mesh=cinematicMesh(),uv=gl.getAttribLocation(program,'aUV');
 const uniform={};for(const key of ['Time','Aspect','Split','Reveal','Lane','Point','Pulse','Pointer','Impact','Fade','Source','Destination','Grow'])uniform[key]=gl.getUniformLocation(program,'u'+key);
 function buffer(target,data){const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b}
 const vb=buffer(gl.ARRAY_BUFFER,mesh.vertices),ib=buffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indices);
 const points=new Float32Array(Array.from({length:70},(_,i)=>[(i+.4)/70,Math.sin(i*2.399963)*.9]).flat()),pb=buffer(gl.ARRAY_BUFFER,points);
 panel.prepend(canvas);
 let progress=0,active=true,disposed=false,failed=false,raf=0,frames=0,last=0,time=0,px=0,py=0,tx=0,ty=0,ix=0,iy=0,pulse=0,manual=false,dirty=true,scrub=null,scrubBase=0,anchors=null,origin=(globalThis.OpeningClock?.elapsed?.(performance.now())??performance.now());
 const media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function cancel(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
 function schedule(){const paused=globalThis.OpeningClock?.isPaused?.()&&!manual;if(!raf&&active&&!disposed&&!failed&&!document.hidden&&!media?.matches&&!paused&&(dirty||(!manual&&time<3.102)||pulse>.015||Math.abs(tx-px)+Math.abs(ty-py)>.005))raf=requestAnimationFrame(render)}
 function visibility(){cancel();schedule();}
 function loss(e){e.preventDefault();failed=true;cancel();canvas.hidden=true;delete overlay.dataset.cinematicWebgl}
 function preference(){if(media.matches){canvas.hidden=true;delete overlay.dataset.cinematicWebgl;cancel()}else if(!failed&&!disposed){canvas.hidden=false;schedule()}}
 function setPointer(x,y){if(globalThis.OpeningClock?.isPaused?.()&&!manual)return;tx=clamp(x,-1,1);ty=clamp(y,-1,1);dirty=true;schedule()}
 function impulse(x,y){if(globalThis.OpeningClock?.isPaused?.()&&!manual)return;ix=clamp(x,-1,1);iy=clamp(y,-1,1);pulse=1;dirty=true;schedule()}
 function mouse(e){const r=panel.getBoundingClientRect();if(r.width&&r.height)setPointer((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)}
 function click(e){mouse(e);impulse(tx,ty)}
 function render(now){
  raf=0;if(disposed||failed||!active||document.hidden||media?.matches||(globalThis.OpeningClock?.isPaused?.()&&!manual))return;dirty=false;
  const dt=last?Math.min(.05,(now-last)*.001):0;last=now;time=manual?time+dt:Math.max(0,((globalThis.OpeningClock?.elapsed?.(now)??now)-origin)/1000);px+=(tx-px)*Math.min(1,dt*6);py+=(ty-py)*Math.min(1,dt*6);pulse*=Math.exp(-dt*2.7);
  if(!manual)progress=Math.min(.76,time/4.08);
  const b=canvas.getBoundingClientRect(),dpr=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(1300000/Math.max(1,b.width*b.height)));
  const w=Math.max(1,Math.round(b.width*dpr)),h=Math.max(1,Math.round(b.height*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);gl.enableVertexAttribArray(uv);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.depthMask(false);
  const f=cinematicProfile(progress),set=(k,v)=>gl.uniform1f(uniform[k],v);
  set('Time',time);set('Aspect',w/h);set('Split',0);set('Reveal',.02+.98*f.reveal);set('Fade',f.fade*(scrub===null?1:clamp(1-(scrub-.32)/.26)));set('Grow',.035+.965*Math.min(1,Math.max(0,(progress-.12)/.35)));
  const stage=document.querySelector('.approved-hero-plate svg');
  const mapped=anchors=projectedOpeningAnchors(stage?.getScreenCTM?.(),b);
  if(!mapped){gl.depthMask(true);canvas.hidden=true;delete overlay.dataset.cinematicWebgl;return;}
  canvas.hidden=false;
  gl.uniform2f(uniform.Source,...mapped.source);gl.uniform2f(uniform.Destination,...mapped.destination);set('Pulse',pulse);gl.uniform2f(uniform.Pointer,px,py);gl.uniform2f(uniform.Impact,ix,iy);
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);set('Point',0);
  set('Lane',0);gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);set('Point',1);set('Lane',0);if(progress>.2&&progress<.72)gl.drawArrays(gl.POINTS,0,points.length/2);gl.depthMask(true);
  frames++;overlay.dataset.cinematicWebgl='ready';schedule();
 }
 const unsubscribe=globalThis.OpeningClock?.subscribe?.(()=>{cancel();dirty=true;schedule()}); const resize=()=>{dirty=true;schedule()};window.addEventListener('resize',resize,{passive:true});canvas.addEventListener('webglcontextlost',loss);document.addEventListener('visibilitychange',visibility);media?.addEventListener('change',preference);overlay.addEventListener('pointermove',mouse,{passive:true});overlay.addEventListener('pointerdown',click,{passive:true});schedule();
 return {
  setProgress(p){progress=clamp(p);manual=true;dirty=true;schedule()},setScrollProgress(p){if(scrub===null)scrubBase=progress;scrub=clamp(p);progress=scrubBase+(1-scrubBase)*scrub;manual=true;dirty=true;schedule()},setPointer,impulse,
  setActive(v){active=!!v;if(active){canvas.hidden=false;schedule()}else{cancel();canvas.hidden=true;delete overlay.dataset.cinematicWebgl}},
  inspect(){return {renderer:failed?'compatible':'webgl',frames,active:active&&!failed,progress,meshTriangles:mesh.indices.length/3,particleCount:points.length/2,projectedAnchors:anchors,scrub,displacement:false,glError:gl.getError()}},
  dispose(){if(disposed)return;disposed=true;cancel();unsubscribe?.();window.removeEventListener('resize',resize);canvas.removeEventListener('webglcontextlost',loss);document.removeEventListener('visibilitychange',visibility);media?.removeEventListener('change',preference);overlay.removeEventListener('pointermove',mouse);overlay.removeEventListener('pointerdown',click);for(const b of buffers)gl.deleteBuffer(b);for(const sh of shaders)gl.deleteShader(sh);gl.deleteProgram(program);canvas.remove();delete overlay.dataset.cinematicWebgl}
 };
}