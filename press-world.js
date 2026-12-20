import * as T from 'three';
import {makeMonitor,studioEnvironment,lightProduct} from './speaker-studio.js';
/** Two-Trace Press: one procedural lens, one observed PCM source. No audio output,
 * assets, network requests, or timeline dependencies are created here. */
const clamp=x=>Number.isFinite(x)?Math.min(1,Math.max(0,x)):0;
const mix=(a,b,t)=>a+(b-a)*t;
const step=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const TRACK=[
  [0,      [4.6,1.7,18.7],      [.20,.45,-.15],        42],
  [.25,    [1.9,.7,8.55],       [.03,.03,.0],        42],
  [.48,    [1.05,.38,1.8],       [1.05,.36,-.75],       43],
  [.515,   [.92,.29,.64],       [.94,.30,-.85],       44],
  [.61,    [.0,.16,-2.21],      [0,.04,-14.8],       53],
  [.77,    [5.8,4.9,-6.15],     [.10,-.55,-17.6],    45],
  [1,      [6.06,5.35,-10.0],   [.0,-.77,-20.1],     47],
];
function sampleKeys(t,field){
  let i=TRACK.findIndex((k,j)=>j&&t<=k[0])-1;
  if(i<0)i=TRACK.length-2;
  const a=TRACK[i],b=TRACK[i+1],p=TRACK[Math.max(0,i-1)],n=TRACK[Math.min(TRACK.length-1,i+2)];
  const span=b[0]-a[0],u=clamp((t-a[0])/span),u2=u*u,u3=u2*u;
  const A=a[field], B=b[field], P=p[field], N=n[field];
  const h=(v,w,f,g)=>(2*u3-3*u2+1)*v+(u3-2*u2+u)*span*(w-f)/(b[0]-p[0])+(-2*u3+3*u2)*w+(u3-u2)*span*(g-v)/(n[0]-a[0]);
  return Array.isArray(A)?A.map((v,j)=>h(v,B[j],P[j],N[j])):h(A,B,P,N);
}
export function pressPose(progress,fold=0,narrow=false){
  const p=clamp(progress),m=clamp(fold)*step(.65,.91,p);
  const position=sampleKeys(p,1),aim=sampleKeys(p,2);
  const wide=step(.65,.92,p);
  position[0]-=m*1.8;position[1]+=m*2.33;position[2]+=m*.44;
  aim[1]-=m*.24;aim[2]-=m*.61;
  if(narrow){
    position[0]*=.76; position[2]+=mix(.82,1.55,wide)*step(.62,.89,p);
    position[1]+=wide*.33;
  }
  return {position,aim,fov:sampleKeys(p,3)+m*1.5+(narrow?10+6*step(.60,.78,p):0)};
}
export function pressAperture(progress){return 1-step(.46,.55,progress);}
export function pressEntrance(elapsed){
  const u=clamp(elapsed/1860), settle=step(0,1,u), remain=1-settle;
  return {x:2.6*remain-.3*Math.sin(Math.PI*u),y:.52*remain+.21*Math.sin(Math.PI*u),z:-5.8*remain,aimX:.48*remain,light:remain};
}
export const OUTPUT_BED = -.745;
export const OUTPUT_GAIN = 2.05;
export function pressSample(clip,channel,index,phase){
  const a=clip?.[channel];
  if(!a?.length)return 0;
  const k=Math.trunc((Number.isFinite(index)?index:0)+clamp(phase)*1280);
  return a[((k%a.length)+a.length)%a.length]||0;
}
export function bassMotion(clip,channel,index){
 const a=clip?.[channel];if(!a?.length)return 0;
 let sum=0, n=240;
 for(let k=0;k<n;k++){const i=((Math.trunc(index)-k)%a.length+a.length)%a.length;sum+=a[i]||0;}
 return sum/n;
}
export function ribbonPosition(clip,channel,index,u,v,fold){
  u=clamp(u);v=clamp(v);fold=clamp(fold);
  const out=channel==='M',side=channel==='L'?-1:1;
  const longitudinal=-7.9-19.6*u;
  const convergence=step(.04,.91,u);
  const distance=out?0:(2.34+.50*Math.sin(Math.PI*u))*(1-fold*.74*convergence);
  const span=out?mix(.83,1.42,fold)*step(.45,.81,u):mix(1.74,1.12,fold*convergence);
  const edge=v-.5,signal=pressSample(clip,channel,index,u);
  const twist=out?0:side*(.29*Math.sin(1.9*Math.PI*u)+.28*fold*convergence);
  const x=side*distance+edge*span;
  const y=(out?OUTPUT_BED:mix(-.71,-.96,fold*convergence))+
    signal*(out?OUTPUT_GAIN:2.13)+(out?0:edge*twist+.16*edge*edge);
  return [x,y,longitudinal];
}
function material(color,r=.48,m=.23){
  return new T.MeshStandardMaterial({color,roughness:r,metalness:m});
}
function add(parent,geometry,mat,x=0,y=0,z=0){
  const mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function ring(parent,radius,tube,m,z=0,segments=128){
  return add(parent,new T.TorusGeometry(radius,tube,12,segments),m,0,0,z);
}
function sculpt(scene){
  const monitor=makeMonitor(4.30);scene.add(monitor.group);
  const cast=material('#1c2221',.43,.53), metal=material('#93654a',.39,.63), bore=material('#111e1e',.57,.37);
  const floor=add(scene,new T.PlaneGeometry(70,75),material('#232826',.89,.07),0,-2.65,-17.8);
  floor.rotation.x=-Math.PI/2;floor.visible=false;
  const ribs=[];
  for(let i=0;i<2;i++){
    // The collar echoes the speaker only while crossing it. No large ring
    // passes in front of the paper sculptures or title in the destination shot.
    const frame=new T.Group();scene.add(frame);frame.position.set(0,-.08,-3.84-i*2.9);
    const radius=4.46+i*.49;ring(frame,radius,.048,bore,0,72);
    ring(frame,radius+.17,.018,metal,.08,72);
    ribs.push(frame);
  }
  for(let i=0;i<3;i++){
    const frame=new T.Group();scene.add(frame);frame.position.set(0,1.16,-23.8-i*3.56);
    const R=5.38+i*.35;
    add(frame,new T.TorusGeometry(R,.046,7,70,Math.PI),i===2?metal:bore);
    add(frame,new T.TorusGeometry(R+.19,.021,6,60,Math.PI),bore,0,.1,-.03);
  }
  const bed=new T.Group();scene.add(bed);bed.position.set(0,-1.64,-19.1);
  add(bed,new T.BoxGeometry(3.65,.20,17.55),cast);
  add(bed,new T.BoxGeometry(3.49,.05,17.41),material('#586062',.61,.49),0,.123,0);
  // Fine etched graticule locked to the bed and never interpreted as signal.
  const marks=material('#6e765f',.62,.53);
  let lineX=0,lineZ=0;
  for(let i=0;i<25;i++){lineZ=-8.18+i*.683;add(bed,new T.BoxGeometry(3.28,.003,.010),marks,0,.15,lineZ);}
  for(let i=0;i<9;i++){lineX=-1.62+i*.405;add(bed,new T.BoxGeometry(.007,.002,16.37),marks,lineX,.151,0);}
  const center=add(bed,new T.BoxGeometry(.024,.005,16.38),material('#aeb59f',.61,.19),0,.155,0);
  const guide=new T.BufferGeometry(), signal=new Float32Array(96*6), guideFaces=[];
  for(let j=0;j<95;j++){const n=2*j;guideFaces.push(n,n+1,n+2,n+1,n+3,n+2);}
  guide.setAttribute('position',new T.BufferAttribute(signal,3).setUsage(T.DynamicDrawUsage));guide.setIndex(guideFaces);
  const output=new T.Mesh(guide,new T.MeshBasicMaterial({color:0x9be8bd,side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
  output.name='Measured mono reference';output.frustumCulled=false;output.visible=false;output.renderOrder=5;scene.add(output);
  return {monitor,ribs,center,output,signal,floor};
}
const U=96,V=9;
function makeRibbon(scene,channel,color){
  const vertices=new Float32Array(U*V*3),normals=new Float32Array(vertices.length),uvs=new Float32Array(U*V*2),indices=[];
  for(let i=0;i<U;i++)for(let j=0;j<V;j++){
    const k=i*V+j;uvs[k*2]=i/(U-1);uvs[k*2+1]=j/(V-1);
    if(i+1<U&&j+1<V)indices.push(k,k+V,k+1,k+1,k+V,k+V+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('normal',new T.BufferAttribute(normals,3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('uv',new T.BufferAttribute(uvs,2));g.setIndex(indices);
  const m=material(color,channel==='R'?.47:.61,channel==='R'?.39:.22);
  m.emissive.set(channel==='R'?0x14397b:channel==='L'?0x823615:0x347d60);
  m.emissiveIntensity=channel==='M'?.27:.16;
  m.side=T.DoubleSide;
  // A very low-contrast fibre grain authored into the surface, not an overlay.
  m.onBeforeCompile=(shader)=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vPressUV;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPressUV=uv;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vPressUV;').replace('#include <color_fragment>','#include <color_fragment>\nfloat pressFibre = .963 + .022*sin(490.0*vPressUV.y+22.0*vPressUV.x)+.014*cos(173.0*vPressUV.x-24.0*vPressUV.y);\ndiffuseColor.rgb*=pressFibre;');
  };
  m.customProgramCacheKey=()=> 'press-fibre-v1';
  const mesh=add(scene,g,m);mesh.frustumCulled=false;
  return {mesh,g,vertices,channel};
}
function updateRibbon(r,clip,index,fold){
  for(let i=0;i<U;i++)for(let j=0;j<V;j++){
    const p=ribbonPosition(clip,r.channel,index,i/(U-1),j/(V-1),fold),k=3*(i*V+j);
    r.vertices[k]=p[0];r.vertices[k+1]=p[1];r.vertices[k+2]=p[2];
  }
  r.g.attributes.position.needsUpdate=true;
  r.g.computeVertexNormals();
}
export function mountPressWorld(container,{onStatus=()=>{}}={}){
  if(!container||!globalThis.document)return null;
  let renderer;
  const canvas=document.createElement('canvas');
  canvas.className='press-world-canvas';canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',display:'block',pointerEvents:'none'});
  try{
    const ctx=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
    if(!ctx){onStatus('fallback');return null;}
    renderer=new T.WebGLRenderer({canvas,context:ctx,antialias:true,alpha:false});
    renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.55));
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  }catch{onStatus('fallback');return null;}
  const scene=new T.Scene();scene.background=new T.Color('#101817');scene.fog=new T.FogExp2('#101817',.026);
  const reflection=studioEnvironment(renderer);scene.environment=reflection.texture;scene.environmentIntensity=.48;
  const camera=new T.PerspectiveCamera(42,1,.05,78);
  const disc=sculpt(scene);
  const ribbons=['L','R','M'].map((c,i)=>makeRibbon(scene,c,[0xb7673b,0x506fae,0x449e78][i]));
  const {key:spot,fill:silver}=lightProduct(scene);
  const deep=new T.PointLight(0xc2d4be,268,34,1.35);deep.position.set(-3.8,6.5,-18);scene.add(deep);
  const copperLight=new T.PointLight(0xe6a979,111,28,1.46);copperLight.position.set(2.7,2.0,-9);scene.add(copperLight);
  const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
  const reduced=()=>reduce.matches;
  let dead=false,ready=false,clip=null,sampleIndex=0,playing=false,mono=0,
      target=0,p=0,fold=0,last=0,id=0,lastGeometry=-1,lastIndex=-1,lastClip=null,
      width=0,height=0,paused=false,replayStart=0,seekBeforeReplay=0,arrivalAt=null,arrivalCut=null,arrivalWeight=0;
  function size(){
    const r=container.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);
    if(w<2||h<2)return false;
    if(w!==width||h!==height){renderer.setSize(w,h,false);width=w;height=h;}
    return true;
  }
  function request(){if(!dead&&!id&&!paused)id=requestAnimationFrame(frame);}
  function cleanup(){
    if(dead)return;
    dead=true;if(id)cancelAnimationFrame(id);id=0;
    observer?.disconnect();visible?.disconnect();reduce.removeEventListener?.('change',request);
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
    disc.monitor.driver.dispose();reflection.dispose();renderer.dispose();canvas.remove();
  }
  function fallback(){if(!dead){cleanup();onStatus('fallback');}}
  function frame(now){
    id=0;if(dead||paused||!size())return;
    if(arrivalAt===null)arrivalAt=now;
    if(arrivalCut===null&&(target>.016||playing||mono))arrivalCut=now;
    const elapsed=(arrivalCut??now)-arrivalAt;
    const entrance=pressEntrance(elapsed);
    const curtain=reduced()?0:arrivalCut===null?1:1-step(0,345,now-arrivalCut);
    arrivalWeight=curtain*Math.max(0,entrance.light);

    const dt=last?Math.min(50,Math.max(1,now-last)):16;last=now;
    if(replayStart){
      const phase=clamp((now-replayStart)/2050);
      p=mix(seekBeforeReplay,target,step(0,1,phase));
      if(phase>=1){p=target;replayStart=0;}
    }else{
      p=reduced()?target:p+(target-p)*(1-Math.exp(-dt/126));
    }
    fold=reduced()?mono:fold+(mono-fold)*(1-Math.exp(-dt/268));
    if(Math.abs(target-p)<.0009)p=target;
    if(Math.abs(mono-fold)<.001)fold=mono;
    const chamber=step(.46,.77,p), outOpen=mono?1:0;
    // Smooth a short, exact audio window for illustrative axial excursion.
    // The visible traces continue to read exact samples, not the smoothed motion.
    const driverPulse=playing&&!reduced()?bassMotion(clip,mono?'M':'L',sampleIndex):0;
    disc.monitor.driver.update(driverPulse,dt/1000,!reduced());
    // Original driver stays full size. The brief macro match cut transitions
    // into an explicitly abstract signal field, not a literal mechanical tunnel.
    disc.monitor.group.visible=p<.515;
    disc.floor.visible=p>=.515;
    container.style.setProperty('--portal-veil',String(reduced()?0:.72*step(.465,.514,p)*(1-step(.515,.586,p))));
    for(const [i,rib] of disc.ribs.entries()){
      rib.visible=p<.67;
      rib.rotation.z=.06*i+chamber*.095*Math.sin(i*.65);
      rib.scale.setScalar(1+step(.54,.96,p)*.047*Math.sin(i*.89));
    }
    let peak=0;
    if(clip&&mono)for(let i=0;i<U;i++)peak=Math.max(peak,Math.abs(pressSample(clip,'M',sampleIndex,i/(U-1))));
    const anyOutput=peak>1e-8;
    if(lastIndex!==sampleIndex||lastClip!==clip||Math.abs(lastGeometry-fold)>.003){
      for(const ribbon of ribbons)updateRibbon(ribbon,clip,sampleIndex,fold);
      lastIndex=sampleIndex;lastClip=clip;lastGeometry=fold;
    }
    ribbons[2].mesh.visible=!!mono&&!!clip&&anyOutput;
    // A visible flat reference is evidence of cancellation, never an active
    // glowing ribbon. Partial/shared output uses exactly the same sampled M.
    disc.output.visible=!!clip&&!!mono&&chamber>.76;
    disc.output.material.opacity=outOpen*(anyOutput?.83:.93);
    if(disc.output.visible){
      for(let j=0;j<96;j++){
        const u=.31+.69*j/95,k=j*6;
        const [x,y,z]=ribbonPosition(clip,'M',sampleIndex,u,.5,fold);
        const edge=anyOutput?.045:.062;
        disc.signal[k]=x-edge;disc.signal[k+1]=y+.027;disc.signal[k+2]=z;
        disc.signal[k+3]=x+edge;disc.signal[k+4]=y+.027;disc.signal[k+5]=z;
      }
      disc.output.geometry.attributes.position.needsUpdate=true;
    }
    deep.intensity=mix(268,193,fold*(1-Math.min(1,peak)));
    copperLight.intensity=mix(111,134,chamber)+Math.min(56,Math.abs(driverPulse)*105);
    const narrow=width/height<1.17, pose=pressPose(p,fold,narrow);
    camera.position.set(pose.position[0]+entrance.x*curtain,pose.position[1]+entrance.y*curtain,pose.position[2]+entrance.z*curtain);
    camera.lookAt(pose.aim[0]+entrance.aimX*curtain,pose.aim[1],pose.aim[2]);camera.fov=pose.fov;
    spot.position.x=mix(-7,-10,arrivalWeight);spot.intensity=1.8-.20*arrivalWeight;
    const sideOffset=narrow?0:-width*.14*(1-step(.1,.48,p));
    camera.setViewOffset(width,height,sideOffset,narrow?height*.10*(1-step(.31,.70,p)):0,width,height);
    try{renderer.render(scene,camera);}catch{fallback();return;}
    if(!ready){ready=true;onStatus('webgl');}
    if(playing&&!reduced()||p!==target||fold!==mono||replayStart||arrivalWeight>.001)request();
  }
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(request):null;
  const visible=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    paused=!entries.some(e=>e.isIntersecting);
    if(paused&&id){cancelAnimationFrame(id);id=0;}else request();
  },{rootMargin:'90px'}):null;
  container.prepend(canvas);observer?.observe(container);visible?.observe(container);
  reduce.addEventListener?.('change',request);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
  request();
  return {
    update(next,index,mode,running){
      clip=next;sampleIndex=Number.isFinite(index)?Math.trunc(index):0;mono=mode===1||mode===true||mode==='mono'?1:0;playing=!!running;request();
    },
    journey(value){
      const next=clamp(value);if(Math.abs(next-target)>.018)replayStart=0;target=next;request();
    },
    replay(){
      if(reduced())return;
      if(target<=.016){arrivalAt=null;arrivalCut=null;p=0;}
      else{p=0;seekBeforeReplay=0;replayStart=performance.now()||1;}
      request();
    },
    skip(){replayStart=0;arrivalCut=performance.now();p=target;request();},
    inspect(){return {progress:p,target,fold,mono,playing,arrivalWeight,status:dead?'fallback':ready?'webgl':'loading',width,height};},
    dispose:cleanup,
  };
}
