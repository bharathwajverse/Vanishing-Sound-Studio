import {loadRealMaterials} from './real-materials.mjs';
import {mountStudioEnvironment} from './studio-environment.mjs';
import {createPrecisionScope} from './precision-scope.mjs';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mountRiggedMonitor} from './rigged-monitor/rigged-monitor-graphite.mjs';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import lightProbe from './research-assets/studio-small-08-1k.hdr';
const ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const lerp=(a,b,p)=>a+(b-a)*p;
const beats=[
 [0,3.15,.84,6.20,-.75,.02,0],
 [.15,3.15,.84,6.20,-.75,.02,0],
 [.36,2.20,.43,4.53,.44,-.12,.40],
 [.47,4.88,.93,5.45,3.32,-.10,.38],
 [.66,8.45,2.35,8.40,7.26,.05,.05],
 [1,9.0,2.51,8.56,7.34,.04,.05]
];
// Bounded cubic Hermite interpolation: the camera follows one continuous rail,
// sharing tangent velocities at the shot joins rather than stop-and-go lerps.
function slope(i,k){return (beats[i+1][k]-beats[i][k])/(beats[i+1][0]-beats[i][0]);}
function tangent(i,k){if(i===0||i===beats.length-1)return 0;const a=slope(i-1,k),b=slope(i,k);return a*b>0?2*a*b/(a+b):0;}
export function continuityPose(p){
 p=Math.min(1,Math.max(0,Number(p)||0));
 const right=Math.max(1,beats.findIndex(b=>b[0]>=p)),left=right-1,start=beats[left],end=beats[right],dt=end[0]-start[0],u=(p-start[0])/dt;
 const u2=u*u,u3=u2*u;
 function h(k){return (2*u3-3*u2+1)*start[k]+(u3-2*u2+u)*dt*tangent(left,k)+(-2*u3+3*u2)*end[k]+(u3-u2)*dt*tangent(right,k);}
 return {camera:[h(1),h(2),h(3)],aim:[h(4),h(5),h(6)]};
}
export function mountPressWorld(container,{onStatus=()=>{}}={}){
 const empty={update(){},journey(){},replay(){},skip(){},dispose(){},inspect(){return {status:'fallback'};}};
 let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true});}catch{onStatus('fallback');return empty;}
 const entryColor=new T.Color(0x394247);const scene=new T.Scene(), ivory=new T.Color('#454c50'), slate=new T.Color('#30383b'), warmStone=new T.Color('#81796c'), coldStone=new T.Color('#3a3732'), photo=new T.Group(), plots=new T.Group(), object=new T.Group();scene.add(photo,plots);photo.add(object);plots.position.x=7.35;scene.background=ivory.clone();scene.fog=new T.Fog(ivory.clone(),17,45);plots.add(new T.HemisphereLight(0xe4efff,0x606148,1.65));const railKey=new T.DirectionalLight(0xfff1df,2.05);railKey.position.set(-4,6,2);const rim=new T.DirectionalLight(0xc4dcff,1.4);rim.position.set(4,.5,-3);plots.add(railKey,rim);
 const cam=new T.PerspectiveCamera(35,1,.05,75);
 renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.domElement.setAttribute('aria-hidden','true');container.prepend(renderer.domElement);
 const scans=loadRealMaterials(T,()=>{renderer.shadowMap.needsUpdate=true;wake()});const architecture=mountStudioEnvironment({T,scene,scannedMaps:scans.room});const floor=architecture.floor;
 const key=new T.DirectionalLight(0xfff1e1,1.95), fill=new T.HemisphereLight(0xdce6ea,0x515558,.52);
 key.position.set(-3.4,6,4.4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
 Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.5,far:18});
 key.shadow.bias=-.0003;key.shadow.normalBias=.018;key.shadow.radius=3;
 photo.add(key,fill);scene.environmentIntensity=.65;
 // A constrained grazing source reveals cone, rolled rubber and tweeter detail without washing the veneer.
 const detailLight=new T.SpotLight(0xe4effa,3.0,7,.62,.88,2);
 detailLight.position.set(-1.6,1.6,3.2);detailLight.target.position.set(0,.13,.68);photo.add(detailLight,detailLight.target);

 let env=null;
 new HDRLoader().load(lightProbe, tex=>{
  if(dead){tex.dispose();return;}
  try{const pmrem=new T.PMREMGenerator(renderer);env=pmrem.fromEquirectangular(tex);pmrem.dispose();scene.environment=env.texture;}
  finally{tex.dispose();wake();}
 },undefined,()=>wake());
 const shadowCan=document.createElement('canvas');shadowCan.width=shadowCan.height=128;const ctx=shadowCan.getContext('2d');let shadow;
 if(ctx){const g=ctx.createRadialGradient(64,64,6,64,64,62);g.addColorStop(0,'rgba(41,26,16,.34)');g.addColorStop(.52,'rgba(41,26,16,.18)');g.addColorStop(1,'rgba(41,26,16,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const tex=new T.CanvasTexture(shadowCan);shadow=new T.Mesh(new T.PlaneGeometry(4.35,3.35),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.set(.13,-1.523,.27);photo.add(shadow);}
 const pedestal=new T.Mesh(new RoundedBoxGeometry(2.12,.14,2.06,4,.04),new T.MeshPhysicalMaterial({color:0x3d3c37,metalness:.30,roughness:.67,clearcoat:.10,clearcoatRoughness:.72}));
 pedestal.position.set(.03,-1.447,.03);pedestal.castShadow=pedestal.receiveShadow=true;photo.add(pedestal);
 // Grounded rear connector and cable ending in a recessed worktop grommet.
 const plugMat=new T.MeshStandardMaterial({color:0x24282a,roughness:.78});
 const jack=new T.Mesh(new T.CylinderGeometry(.065,.065,.14,24),plugMat);
 jack.rotation.x=Math.PI/2;jack.position.set(.29,-.77,-.82);object.add(jack);
 const cablePath=new T.CatmullRomCurve3([new T.Vector3(.29,-.77,-.89),new T.Vector3(.34,-1.03,-1.02),new T.Vector3(.45,-1.42,-1.18),new T.Vector3(.65,-1.499,-1.48),new T.Vector3(.88,-1.499,-2.20),new T.Vector3(1.12,-1.499,-3.05),new T.Vector3(1.12,-1.57,-3.18)]);
 const cable=new T.Mesh(new T.TubeGeometry(cablePath,46,.023,8,false),plugMat);cable.castShadow=true;object.add(cable);
 const grommet=new T.Mesh(new T.CylinderGeometry(.105,.105,.021,28),plugMat);grommet.position.set(1.12,-1.522,-3.18);object.add(grommet);
 let observer=null, glb=null,dead=false,ready=false,width=0,height=0,frame=0,target=0,scripted=false,p=0,fold=0,mode=false,clip=null,index=0,playing=false,entry=window.OpeningClock.elapsed(performance.now()),entrySkipped=false,entryRequested=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // An actual three-dimensional analyzer mounted on the same stone floor.
 const panel=new T.Group();plots.add(panel);
 const housing=new T.Mesh(new RoundedBoxGeometry(7.70,2.70,.34,5,.10),new T.MeshStandardMaterial({color:0x302e2b,roughness:.54,metalness:.26}));housing.castShadow=true;housing.receiveShadow=true;panel.add(housing);
 const bezel=new T.Mesh(new RoundedBoxGeometry(7.47,2.47,.13,4,.07),new T.MeshPhysicalMaterial({color:0x49433b,roughness:.46,metalness:.35,clearcoat:.1}));bezel.position.z=.17;panel.add(bezel);
 const screen=new T.Mesh(new RoundedBoxGeometry(7.22,2.22,.075,4,.045),new T.MeshStandardMaterial({color:0x142022,roughness:.78,metalness:.03}));screen.position.z=.247;panel.add(screen);
 // Actual flush display texture: chronological 20-ms window, shared amplitude scale.
 const scope=createPrecisionScope(T);panel.add(scope.screen);
 const glass=new T.Mesh(new RoundedBoxGeometry(7.17,2.20,.025,4,.032),new T.MeshPhysicalMaterial({color:0x263d42,transparent:true,opacity:.040,metalness:.12,roughness:.19,clearcoat:.3,depthWrite:false}));
 glass.position.z=.319;panel.add(glass);
 // Support rail gives the display believable floor contact.
 const support=new T.Mesh(new RoundedBoxGeometry(7.33,.18,.49,4,.055),new T.MeshStandardMaterial({color:0x37342e,roughness:.78,metalness:.08}));support.position.set(0,-1.44,-.04);support.castShadow=true;support.receiveShadow=true;panel.add(support);
 for(const xx of [-2.8,2.8]){const foot=new T.Mesh(new RoundedBoxGeometry(.38,.15,.74,4,.045),new T.MeshStandardMaterial({color:0x252420,roughness:.85}));foot.position.set(xx,-1.45,-.1);foot.castShadow=true;panel.add(foot);}
 function error(){if(dead)return;dead=true;cancelAnimationFrame(frame);renderer.domElement.remove();onStatus('fallback');}
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();error();});
 const rig=mountRiggedMonitor({T,onError:error,scannedMaps:scans.rig});object.add(rig.group);
 rig.ready.then(ok=>{if(dead)return;if(!ok){error();return;}glb=rig.group;if(!entrySkipped&&!entryRequested)entry=window.OpeningClock.elapsed(performance.now());renderer.shadowMap.needsUpdate=true;wake();});
 let lastFrameTime=0,lastIntro=-1,viewW=Math.max(1,Math.round(container.clientWidth)),viewH=Math.max(1,Math.round(container.clientHeight));const unsubscribe=window.OpeningClock.subscribe(wake);const slowFrames=[];let activeDpr=0,measuredDpr=1.5;
 function wake(){if(!dead&&!frame)frame=requestAnimationFrame(tick);}
 function tick(t){
  frame=0;if(dead)return;
  const w=viewW,h=viewH;
  const narrow=w/h<=1.05, instant=reduced.matches;const dt=lastFrameTime?(t-lastFrameTime)/1000:1/60;lastFrameTime=t;
  if(dt>0&&dt<.25&&!instant){slowFrames.push(dt);if(slowFrames.length>24)slowFrames.shift();if(slowFrames.length===24&&slowFrames.filter(v=>v>1/30).length>12){measuredDpr=Math.max(0.85,measuredDpr-.15);slowFrames.length=0;}}
  const dpr=Math.min(narrow?1.35:1.5,measuredDpr,devicePixelRatio||1);
  if(w!==width||h!==height||dpr!==activeDpr){width=w;height=h;activeDpr=dpr;renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);}
  if(playing&&!instant&&typeof window.VanishAudio?.readIndex==='function')index=window.VanishAudio.readIndex();
  rig.update(clip,index,mode,playing,dt,instant);
  const damping=1-Math.exp(-Math.min(.06,Math.max(.002,dt))*10.8);p=instant||scripted?target:p+(target-p)*damping;fold=instant?Number(mode):fold+(Number(mode)-fold)*damping;
  if(Math.abs(target-p)<.0005)p=target;
  const enter=ease(150,3150,(window.OpeningClock.elapsed(t)-entry)), mood=.52*ease(.32,.65,p);
  const intro=instant||p>.025?0:1-enter;
  scene.background.copy(ivory).lerp(slate,mood).lerp(entryColor,intro*.22);
  if(Math.abs(intro-lastIntro)>.025||lastIntro<0||intro===0&&lastIntro!==0){renderer.shadowMap.needsUpdate=true;lastIntro=intro;}
  scene.fog.color.copy(scene.background);
  architecture.update(p);
  detailLight.intensity=3.0*(1-ease(.38,.61,p));key.intensity=lerp(2.15,.86,mood)*(1-intro*.10);fill.intensity=lerp(.65,.40,mood)*(1-intro*.12);key.position.set(-3.4-intro*.55,6-intro*.45,4.4+intro*.48);
  const pose=continuityPose(p);
  if(intro>0){
   const q=1-intro, arc=Math.sin(Math.PI*q);
   const macro={camera:[1.68,.36,3.68],aim:[.02,-.23,.796]};
   pose.camera=pose.camera.map((v,i)=>lerp(v,macro.camera[i],intro));
   pose.camera[0]-=.34*arc;pose.camera[1]+=.10*arc;
   pose.aim=pose.aim.map((v,i)=>lerp(v,macro.aim[i],intro));
  }
  if(narrow){pose.aim[0]+=.74*(1-ease(.12,.36,p))*(1-intro)-.08*ease(.43,.65,p);pose.aim[1]-=.62*(1-ease(.12,.36,p))*(1-intro)+2.02*ease(.43,.65,p);}
  else {pose.aim[0]-=.78*ease(.49,.66,p);pose.aim[1]-=.40*ease(.49,.66,p);}
  const compact=narrow&&w<=360;plots.scale.setScalar(compact?.30:narrow?.36:.83);plots.position.y=narrow?-.42:-.26;
  if(narrow){pose.aim[0]=lerp(pose.aim[0],plots.position.x,ease(.43,.57,p));pose.aim[1]-=.70*ease(.43,.57,p);}
  // Fixed lens within each responsive composition; wider final framing comes from a physical pullback.
  pose.camera[2]+=(narrow?1.15:1.45)*ease(.40,.66,p);const ratio=w/h,fov=narrow?47:39;if(cam.aspect!==ratio||cam.fov!==fov){cam.aspect=ratio;cam.fov=fov;cam.updateProjectionMatrix();}
  cam.position.set(...pose.camera);cam.lookAt(...pose.aim);
  object.rotation.y=-.055;
  if(shadow)shadow.material.opacity=.68;
  const reveal=ease(.40,.60,p);
  panel.visible=p>.21;
  railKey.intensity=.23+.91*reveal;rim.intensity=.13+.46*reveal;
  if(panel.visible&&clip?.L?.length){
   scope.update(clip,index,mode,t);
  }
  try{
   renderer.autoClear=true;renderer.render(scene,cam);
   if(glb&&!ready){onStatus('webgl');ready=true;}
  }catch{error();return;}
  if((playing&&!instant)||Math.abs(target-p)>.00051||Math.abs(Number(mode)-fold)>.001||(!instant&&p<.025&&!window.OpeningClock.isPaused()&&(window.OpeningClock.elapsed(t)-entry)<3350)||(!instant&&!playing&&Math.abs(rig.inspect().axialMeters)>1e-7))wake();
 }
 function resize(){viewW=Math.max(1,Math.round(container.clientWidth));viewH=Math.max(1,Math.round(container.clientHeight));wake();}
 if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(resize);observer.observe(container);}
 else window.addEventListener('resize',resize);
 reduced.addEventListener('change',wake);
 wake();
 return {update(c,i,m,a){clip=c;index=Math.trunc(i)||0;mode=!!m;playing=!!a;wake();},journey(x,drive=false){target=Math.max(0,Math.min(1,Number(x)||0));scripted=drive;wake();},replay(){entrySkipped=false;entryRequested=true;entry=window.OpeningClock.elapsed(performance.now());target=0;wake();},skip(){entrySkipped=true;entry=-Infinity;wake();},inspect(){return {progress:p,target,fold,playing,status:dead?'fallback':ready?'webgl':'loading',width,height};},dispose(){dead=true;unsubscribe();observer?.disconnect();window.removeEventListener('resize',resize);reduced.removeEventListener('change',wake);cancelAnimationFrame(frame);architecture.dispose();scope.dispose();scans.dispose();scene.traverse(o=>{o.geometry?.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});env?.dispose();rig.dispose();renderer.dispose();renderer.domElement.remove();}};
}

