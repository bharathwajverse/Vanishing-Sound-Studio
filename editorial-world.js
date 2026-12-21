import {bootTheme} from './theme.mjs';
import {loadRealMaterials} from './real-materials.mjs';
import {mountStudioEnvironment} from './studio-environment.mjs';
import {createPrecisionScope,SCOPE_HOUSING_BOUNDS as B} from './precision-scope.mjs';
import {mountScopeHardware} from './scope-hardware.mjs';
import {fitScopeFrame} from './scope-layout.mjs';
import {mountSampleBridge} from './sample-bridge.mjs';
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
 const theme=bootTheme(),entryColor=new T.Color(theme.entry);const scene=new T.Scene(), ivory=new T.Color(theme.back), slate=new T.Color(theme.deep), warmStone=new T.Color('#81796c'), coldStone=new T.Color('#3a3732'), photo=new T.Group(), plots=new T.Group(), object=new T.Group();scene.add(photo,plots);photo.add(object);plots.position.x=7.35;scene.background=ivory.clone();scene.fog=new T.Fog(ivory.clone(),17,45);// Local pools, rather than world-wide directional fill, keep the room behind the product.
 const railKey=new T.SpotLight(0xfff5eb,110,11,.62,.88,2);railKey.position.set(-1.6,5.2,5.4);railKey.target.position.set(0,0,.1);const rim=new T.SpotLight(theme.rim,34,7,.62,.80,2);rim.position.set(3.3,2.8,-1.8);rim.target.position.set(.8,.3,.2);plots.add(railKey,railKey.target,rim,rim.target);
 const cam=new T.PerspectiveCamera(35,1,.05,75);
 renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.domElement.setAttribute('aria-hidden','true');container.prepend(renderer.domElement);
 const scans=loadRealMaterials(T,()=>{renderer.shadowMap.needsUpdate=true;wake()});const architecture=mountStudioEnvironment({T,scene,scannedMaps:scans.room,theme,onChange:()=>{renderer.shadowMap.needsUpdate=true;wake()}});const floor=architecture.floor;
 const key=new T.SpotLight(0xfff6ec,140,12,.66,.84,2), fill=new T.HemisphereLight(0xe8ecf2,0x373d43,.21);
 key.position.set(-3.3,4.2,5.0);key.target.position.set(0,.10,.45);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
 Object.assign(key.shadow.camera,{near:.5,far:12});
 key.shadow.bias=-.0003;key.shadow.normalBias=.018;key.shadow.radius=3;
 photo.add(key,key.target,fill);scene.environmentIntensity=.25;
 // A constrained grazing source reveals cone, rolled rubber and tweeter detail without washing the veneer.
 const detailLight=new T.SpotLight(theme.rim,26,8,.58,.8,2);
 detailLight.position.set(2.8,2.3,-.9);detailLight.target.position.set(.47,.34,.48);photo.add(detailLight,detailLight.target);
 // Neutral frontal bounce reveals detail in the cone without making the wall brightly colored.
 const coneFill=new T.SpotLight(0xe9edf1,19,6,.54,.93,2);coneFill.position.set(.3,-.15,3.25);coneFill.target.position.set(0,-.25,.74);photo.add(coneFill,coneFill.target);

 let env=null;
 new HDRLoader().load(lightProbe, tex=>{
  if(dead){tex.dispose();return;}
  try{const pmrem=new T.PMREMGenerator(renderer);env=pmrem.fromEquirectangular(tex);pmrem.dispose();scene.environment=env.texture;}
  finally{tex.dispose();wake();}
 },undefined,()=>wake());
 const shadowCan=document.createElement('canvas');shadowCan.width=shadowCan.height=128;const ctx=shadowCan.getContext('2d');let shadow;
 if(ctx){const g=ctx.createRadialGradient(64,64,6,64,64,62);g.addColorStop(0,'rgba(9,12,14,.55)');g.addColorStop(.52,'rgba(9,12,14,.20)');g.addColorStop(1,'rgba(41,26,16,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const tex=new T.CanvasTexture(shadowCan);shadow=new T.Mesh(new T.PlaneGeometry(3.25,2.8),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.set(.13,-1.523,.27);photo.add(shadow);}
 const pedestal=new T.Mesh(new RoundedBoxGeometry(2.12,.14,2.06,4,.04),new T.MeshPhysicalMaterial({color:0x303438,metalness:.20,roughness:.60,clearcoat:.10,clearcoatRoughness:.72}));
 pedestal.position.set(.03,-1.447,.03);pedestal.castShadow=pedestal.receiveShadow=true;photo.add(pedestal);
 // Grounded rear connector and cable ending in a recessed worktop grommet.
 const plugMat=new T.MeshStandardMaterial({color:0x24282a,roughness:.78});
 const jack=new T.Mesh(new T.CylinderGeometry(.065,.065,.14,24),plugMat);
 jack.rotation.x=Math.PI/2;jack.position.set(.133,-.730,-.869);object.add(jack);
 const cablePath=new T.CatmullRomCurve3([new T.Vector3(.133,-.730,-.939),new T.Vector3(.23,-1.03,-1.05),new T.Vector3(.45,-1.42,-1.18),new T.Vector3(.65,-1.499,-1.48),new T.Vector3(.88,-1.499,-2.20),new T.Vector3(1.12,-1.499,-3.05),new T.Vector3(1.12,-1.57,-3.18)]);
 const cable=new T.Mesh(new T.TubeGeometry(cablePath,46,.023,8,false),plugMat);cable.castShadow=true;object.add(cable);
 const grommet=new T.Mesh(new T.CylinderGeometry(.105,.105,.021,28),plugMat);grommet.position.set(1.12,-1.522,-3.18);object.add(grommet);
 let observer=null, glb=null,dead=false,ready=false,width=0,height=0,frame=0,target=0,scripted=false,p=0,fold=0,mode=false,clip=null,index=0,heldIndex=null,playing=false,entry=window.OpeningClock.elapsed(performance.now()),entrySkipped=false,entryRequested=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Measure only on resize/content-size changes, never per frame. The DOM console
 // remains independent of the camera and its visual labels stay readable.
 const stage=container.closest('.stage'),journey=container.closest('.journey'),chapterCopy=stage?.querySelector('.chapter-copy'),dock=stage?.querySelector('.console'),mast=document.querySelector('.mast');
 let safeFrame=null,scopeLayoutObserver=null,scopeBounds=null,currentSafeFrame=null,safeAnimating=false,layoutSize='';
 function centerComposition(w,h){return innerWidth>=1100&&innerHeight>=740&&journey?.dataset.phase==='2'&&journey?.dataset.listeningMode==='mono';}
 function measureScopeFrame(){
  const w=container.clientWidth,h=container.clientHeight;
  const narrow=w/h<=1.05,margin=Math.max(16,Math.min(32,w*.022));
  // offsetTop/Left are stable even while the console translates in/out.
  const centered=centerComposition(w,h);
  const top=Math.max((mast?.offsetHeight||56)+margin,centered?(chapterCopy?.offsetTop||88)+(chapterCopy?.offsetHeight||100)+margin:0);
  const bottom=Math.min(h-margin,narrow?(chapterCopy?.offsetTop||h*.40)-margin:(dock?.offsetTop||h*.70)-margin);
  const left=narrow||centered?margin:Math.max(margin,(chapterCopy?.offsetLeft||w*.05)+(chapterCopy?.offsetWidth||w*.25)+margin);
  const right=w-margin;
  safeFrame={left,top,right,bottom:Math.max(top+60,bottom),maxZoom:centered?1.28:1,centered};
  const size=w+'x'+h;if(!currentSafeFrame||layoutSize!==size){currentSafeFrame={...safeFrame};layoutSize=size;}
 }
 const corners=Array.from({length:8},(_,i)=>new T.Vector3(i&1?B.maxX:B.minX,i&2?B.maxY:B.minY,i&4?B.maxZ:B.minZ));
 const projected=new T.Vector3();
 function projectedHousing(w,h){
  panel.updateWorldMatrix(true,false);cam.updateMatrixWorld();
  const rect={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
  for(const point of corners){projected.copy(point).applyMatrix4(panel.matrixWorld).project(cam);const x=(projected.x+1)*w/2,y=(1-projected.y)*h/2;rect.left=Math.min(rect.left,x);rect.right=Math.max(rect.right,x);rect.top=Math.min(rect.top,y);rect.bottom=Math.max(rect.bottom,y);}
  return rect;
 }
 function frameScope(w,h,p,dt){
  if(cam.view?.enabled)cam.clearViewOffset();if(cam.zoom!==1){cam.zoom=1;cam.updateProjectionMatrix();}
  if(safeFrame?.centered!==centerComposition(w,h))measureScopeFrame();
  if(!safeFrame||p<=.49){scopeBounds=null;safeAnimating=false;if(safeFrame)currentSafeFrame={...safeFrame};return;}
  safeAnimating=false;const s=reduced.matches?1:1-Math.exp(-Math.min(.06,Math.max(.003,dt))*12);
  for(const key of ['left','right','top','bottom','maxZoom']){const delta=safeFrame[key]-currentSafeFrame[key],epsilon=key==='maxZoom'?.003:.5;if(Math.abs(delta)>epsilon){currentSafeFrame[key]+=delta*s;safeAnimating=true;}else currentSafeFrame[key]=safeFrame[key];}
  // During the approach the physical object may start outside the view. Only
  // frame the full instrument once its arrival begins, avoiding a cut/teleport.
  const raw=projectedHousing(w,h),fit=fitScopeFrame({width:w,height:h,bounds:raw,safe:currentSafeFrame,weight:ease(.49,.59,p),maxZoom:currentSafeFrame.maxZoom});
  cam.zoom=fit.zoom;cam.setViewOffset(w,h,fit.offsetX,fit.offsetY,w,h);scopeBounds=projectedHousing(w,h);
 }

 // An actual three-dimensional analyzer mounted on the same stone floor.
 const panel=new T.Group();plots.add(panel);
 const scopeHardware=mountScopeHardware(T,RoundedBoxGeometry,panel);
 const scope=createPrecisionScope(T);panel.add(scope.screen);const sampleBridge=mountSampleBridge(T,scene,object,panel,()=>rig.group);
 const volumeControl=document.getElementById('volume');const refreshVolume=()=>wake();volumeControl?.addEventListener('input',refreshVolume);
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
  if(Math.abs(target-p)<.0005)p=target;if(Math.abs(Number(mode)-fold)<.001)fold=Number(mode);
  const enter=ease(150,3150,(window.OpeningClock.elapsed(t)-entry)), mood=.52*ease(.32,.65,p);
  const intro=instant||p>.025?0:1-enter;
  scene.background.copy(ivory).lerp(slate,mood).lerp(entryColor,intro*.22);
  if(Math.abs(intro-lastIntro)>.025||lastIntro<0||intro===0&&lastIntro!==0){renderer.shadowMap.needsUpdate=true;lastIntro=intro;}
  scene.fog.color.copy(scene.background);
  architecture.update(p);
  const bench=1-ease(.36,.63,p);detailLight.intensity=26*bench;coneFill.intensity=19*bench;key.intensity=140*(.25+.75*bench)*(1-intro*.10);fill.intensity=lerp(.21,.16,mood);key.position.set(-3.3-intro*.55,4.2-intro*.45,5+intro*.48);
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
  frameScope(w,h,p,dt);
  if(shadow)shadow.material.opacity=.68;
  const reveal=ease(.40,.60,p);
  panel.visible=p>.21;
  const lightScale=plots.scale.x/.83;railKey.intensity=110*reveal*lightScale*lightScale;rim.intensity=34*reveal*lightScale*lightScale;railKey.distance=11*lightScale;rim.distance=7*lightScale;
  if(panel.visible&&clip?.L?.length){
   scope.update(clip,index,mode,t,false,w<=760,fold,heldIndex);
   scopeHardware.update(clip,scope.inspect().index??index,mode,playing,Number(volumeControl?.value??45)/100,dt);
  }
  // A single rendered sample index across the moving paths and texture, so the
  // newest markers cannot jump to a different waveform at the physical handoff.
  sampleBridge.update(clip,panel.visible?(scope.inspect().index??index):index,p,{reduced:instant,compact:w<=760});
  try{
   renderer.autoClear=true;renderer.render(scene,cam);
   if(glb&&architecture.isReady()&&!ready){ready=true;onStatus('webgl');}
  }catch{error();return;}
  if(safeAnimating||(playing&&!instant)||Math.abs(target-p)>.00051||Math.abs(Number(mode)-fold)>.001||(!instant&&Number.isFinite(entry)&&p<.025&&!window.OpeningClock.isPaused()&&(window.OpeningClock.elapsed(t)-entry)<3350)||(!instant&&!playing&&Math.abs(rig.inspect().axialMeters)>1e-7))wake();
 }
 function resize(){viewW=Math.max(1,Math.round(container.clientWidth));viewH=Math.max(1,Math.round(container.clientHeight));measureScopeFrame();wake();}
 if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(resize);observer.observe(container);scopeLayoutObserver=new ResizeObserver(()=>{measureScopeFrame();wake();});for(const element of [chapterCopy,dock,mast])if(element)scopeLayoutObserver.observe(element);}
 else window.addEventListener('resize',resize);
 reduced.addEventListener('change',wake);
 measureScopeFrame();wake();
 return {update(c,i,m,a,h=null){clip=c;index=Math.trunc(i)||0;heldIndex=Number.isInteger(h)?h:null;mode=!!m;playing=!!a;wake();},journey(x,drive=false){target=Math.max(0,Math.min(1,Number(x)||0));scripted=drive;wake();},prepareEntry(){entrySkipped=false;entryRequested=true;entry=Infinity;target=0;wake();},replay(){entrySkipped=false;entryRequested=true;entry=window.OpeningClock.elapsed(performance.now());target=0;wake();},skip(){entrySkipped=true;entry=-Infinity;wake();},inspect(){return {progress:p,target,fold,playing,status:dead?'fallback':ready?'webgl':'loading',width,height,scopeBounds,safeFrame,currentSafeFrame,scope:scope.inspect(),hardware:scopeHardware.inspect()};},dispose(){dead=true;unsubscribe();observer?.disconnect();scopeLayoutObserver?.disconnect();window.removeEventListener('resize',resize);reduced.removeEventListener('change',wake);cancelAnimationFrame(frame);architecture.dispose();sampleBridge.dispose();scope.dispose();scopeHardware.dispose();volumeControl?.removeEventListener('input',refreshVolume);scans.dispose();scene.traverse(o=>{o.geometry?.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});env?.dispose();rig.dispose();renderer.dispose();renderer.domElement.remove();}};
}

