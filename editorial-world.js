import {bootTheme} from './theme.mjs';
import {initialAssetsReady,openingDpr} from './startup-policy.mjs';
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
// Two physically parked instruments share the same worktop. The camera, not
// the equipment, travels from the paired studio hero into the signal bench.
const beats=[
 [0,1.8,.65,6.60,1.05,-.08,-.10],
 [.15,1.8,.65,6.60,1.05,-.08,-.10],
 [.36,1.60,.24,4.85,.85,-.22,.10],
 [.47,2.70,.65,4.25,1.85,-.45,-.30],
 [.66,3.40,.80,4.40,2.85,-.55,-.55],
 [1,3.35,.88,4.55,2.85,-.50,-.55]
];
const portraitBeats=[
 [0,1.20,.38,6.80,.80,-.07,0],
 [.15,1.20,.38,6.80,.80,-.07,0],
 [.36,1.15,.40,5.90,.55,-.35,0],
 [.47,1.80,.50,5.10,1.40,-.60,-.30],
 [.66,2.35,.40,4.40,2.00,-.72,-.52],
 [1,2.30,.35,4.60,2.00,-.72,-.52]
];
// Bounded cubic Hermite camera rail, reversible in both responsive layouts.
function slope(rail,i,k){return (rail[i+1][k]-rail[i][k])/(rail[i+1][0]-rail[i][0]);}
function tangent(rail,i,k){if(i===0||i===rail.length-1)return 0;const a=slope(rail,i-1,k),b=slope(rail,i,k);return a*b>0?2*a*b/(a+b):0;}
export function continuityPose(p,portrait=false){
 const rail=portrait?portraitBeats:beats;p=Math.min(1,Math.max(0,Number(p)||0));
 const right=Math.max(1,rail.findIndex(b=>b[0]>=p)),left=right-1,start=rail[left],end=rail[right],dt=end[0]-start[0],u=(p-start[0])/dt;
 const u2=u*u,u3=u2*u;
 function h(k){return (2*u3-3*u2+1)*start[k]+(u3-2*u2+u)*dt*tangent(rail,left,k)+(-2*u3+3*u2)*end[k]+(u3-u2)*dt*tangent(rail,right,k);}
 return {camera:[h(1),h(2),h(3)],aim:[h(4),h(5),h(6)]};
}
export function parkedScope(width){const mobile=width<=760,scale=mobile?.28:.42;return {scale,x:mobile?2.00:2.85,y:-1.528+1.53*scale,z:mobile?-.52:-.55};}
export function portraitHeroSafe(bounds,safe,maxZoom=2){
 const bw=bounds.right-bounds.left,bh=bounds.bottom-bounds.top;
 if(bw<=0||bh<=0)return safe;
 const zoom=Math.min(maxZoom,(safe.right-safe.left)/bw,(safe.bottom-safe.top)/bh);
 // Width-limited object compositions sit immediately above the story, rather
 // than at the center of a tall empty column above a black desk underside.
 return {...safe,top:Math.max(safe.top,safe.bottom-bh*zoom)};
}
export function mountPressWorld(container,{onStatus=()=>{}}={}){
 const empty={update(){},journey(){},replay(){},skip(){},dispose(){},inspect(){return {status:'fallback'};}};
 let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true});}catch{onStatus('fallback');return empty;}
 const theme=bootTheme(),entryColor=new T.Color(theme.entry);const scene=new T.Scene(), ivory=new T.Color(theme.back), slate=new T.Color(theme.deep), warmStone=new T.Color('#81796c'), coldStone=new T.Color('#3a3732'), photo=new T.Group(), plots=new T.Group(), object=new T.Group();scene.add(photo,plots);photo.add(object);plots.position.set(2.85,-.8854,-.55);scene.background=ivory.clone();scene.fog=new T.Fog(ivory.clone(),17,45);// Local pools, rather than world-wide directional fill, keep the room behind the product.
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

 let env=null,environmentSettled=false;
 new HDRLoader().load(lightProbe, tex=>{
  if(dead){tex.dispose();return;}
  try{const pmrem=new T.PMREMGenerator(renderer);env=pmrem.fromEquirectangular(tex);pmrem.dispose();scene.environment=env.texture;}
  catch(e){console.warn('Studio environment probe unavailable:',e);}
  finally{environmentSettled=true;tex.dispose();wake();}
 },undefined,()=>{environmentSettled=true;wake();});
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
 let observer=null, glb=null,dead=false,ready=false,startupDeadline=null,width=0,height=0,frame=0,target=0,scripted=false,p=0,fold=0,mode=false,clip=null,index=0,heldIndex=null,playing=false,hasPlayed=false,entry=window.OpeningClock.elapsed(performance.now()),entrySkipped=false,entryRequested=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Measure only on resize/content-size changes, never per frame. The DOM console
 // remains independent of the camera and its visual labels stay readable.
 const stage=container.closest('.stage'),journey=container.closest('.journey'),chapterCopy=stage?.querySelector('.chapter-copy'),dock=stage?.querySelector('.console'),mast=document.querySelector('.mast');
 let safeFrame=null,heroSafe=null,heroBounds=null,scopeLayoutObserver=null,scopeBounds=null,currentSafeFrame=null,safeAnimating=false,layoutSize='';
 function centerComposition(w,h){return innerWidth>=1100&&innerHeight>=740&&journey?.dataset.phase==='2'&&journey?.dataset.listeningMode==='mono';}
 function measureScopeFrame(){
  const w=container.clientWidth,h=container.clientHeight;
  const worldOffsetY=container.offsetTop||0;const narrow=w<=760,margin=Math.max(16,Math.min(32,w*.022));
  // offsetTop/Left are stable even while the console translates in/out.
  const centered=centerComposition(w,h);
  const top=Math.max(margin,(mast?.offsetHeight||56)+margin-worldOffsetY,centered?(chapterCopy?.offsetTop||88)+(chapterCopy?.offsetHeight||100)+margin-worldOffsetY:0);
  const bottom=Math.min(h-margin,narrow?(chapterCopy?.offsetTop||h*.40)-margin-worldOffsetY:(dock?.offsetTop||h*.70)-margin-worldOffsetY);
  const left=narrow||centered?margin:Math.max(margin,(chapterCopy?.offsetLeft||w*.05)+(chapterCopy?.offsetWidth||w*.25)+margin);
  const right=w-margin;
  safeFrame={left,top,right,bottom:Math.max(top+60,bottom),maxZoom:centered?1.28:1,centered};
  const heroTop=narrow?Math.max(12,(mast?.offsetHeight||56)+14-worldOffsetY):Math.max(242,(chapterCopy?.offsetTop||87)+(chapterCopy?.offsetHeight||115)+16);
  const heroBottom=narrow?Math.min(h-14,(chapterCopy?.offsetTop||h-240)-16-worldOffsetY):h-64;
  heroSafe={left:Math.max(14,w*.045),top:heroTop,right:w-Math.max(14,w*.045),bottom:Math.max(heroTop+80,heroBottom)};
  const size=w+'x'+h;if(!currentSafeFrame||layoutSize!==size){currentSafeFrame={...safeFrame};layoutSize=size;}
 }
 const corners=Array.from({length:8},(_,i)=>new T.Vector3(i&1?B.maxX:B.minX,i&2?B.maxY:B.minY,i&4?B.maxZ:B.minZ));
 const speakerCorners=Array.from({length:8},(_,i)=>new T.Vector3(i&1?1.06:-1.06,i&2?1.40:-1.53,i&4?1.02:-1.05));
 const projected=new T.Vector3();
 function projectedHousing(w,h,includeSpeaker=false){
  panel.updateWorldMatrix(true,false);cam.updateMatrixWorld();
  const rect={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
  for(const point of corners){projected.copy(point).applyMatrix4(panel.matrixWorld).project(cam);const x=(projected.x+1)*w/2,y=(1-projected.y)*h/2;rect.left=Math.min(rect.left,x);rect.right=Math.max(rect.right,x);rect.top=Math.min(rect.top,y);rect.bottom=Math.max(rect.bottom,y);}
  if(includeSpeaker){object.updateWorldMatrix(true,false);for(const point of speakerCorners){projected.copy(point).applyMatrix4(object.matrixWorld).project(cam);const x=(projected.x+1)*w/2,y=(1-projected.y)*h/2;rect.left=Math.min(rect.left,x);rect.right=Math.max(rect.right,x);rect.top=Math.min(rect.top,y);rect.bottom=Math.max(rect.bottom,y);}}
  return rect;
 }
 function frameScope(w,h,p,dt,intro){
  if(cam.view?.enabled)cam.clearViewOffset();if(cam.zoom!==1){cam.zoom=1;cam.updateProjectionMatrix();}
  if(safeFrame?.centered!==centerComposition(w,h))measureScopeFrame();
  if(!safeFrame||p<=.49){scopeBounds=null;safeAnimating=false;if(safeFrame)currentSafeFrame={...safeFrame};
   const heroWeight=(1-ease(.15,.34,p))*ease(.12,.92,1-intro);
   if(heroSafe&&heroWeight>0){const raw=projectedHousing(w,h,true),portrait=w<=760,maxZoom=portrait?2:1.15,fitSafe=portrait?portraitHeroSafe(raw,heroSafe,maxZoom):heroSafe,fit=fitScopeFrame({width:w,height:h,bounds:raw,safe:fitSafe,weight:heroWeight,maxZoom});cam.zoom=fit.zoom;cam.setViewOffset(w,h,fit.offsetX,fit.offsetY,w,h);heroBounds=projectedHousing(w,h,true);scopeBounds=projectedHousing(w,h,false);}else heroBounds=null;
   return;
  }
  safeAnimating=false;const s=reduced.matches?1:1-Math.exp(-Math.min(.06,Math.max(.003,dt))*12);
  for(const key of ['left','right','top','bottom','maxZoom']){const delta=safeFrame[key]-currentSafeFrame[key],epsilon=key==='maxZoom'?.003:.5;if(Math.abs(delta)>epsilon){currentSafeFrame[key]+=delta*s;safeAnimating=true;}else currentSafeFrame[key]=safeFrame[key];}
  // During the approach the physical object may start outside the view. Only
  // frame the full instrument once its arrival begins, avoiding a cut/teleport.
  // Mono is the signature measurement, so protect the measuring face, not
  // the complete speaker silhouette. The physical speaker stays at left in scene.
  const raw=projectedHousing(w,h);
  const fit=fitScopeFrame({width:w,height:h,bounds:raw,safe:currentSafeFrame,weight:ease(.49,.59,p),maxZoom:currentSafeFrame.maxZoom});
  cam.zoom=fit.zoom;cam.setViewOffset(w,h,fit.offsetX,fit.offsetY,w,h);scopeBounds=projectedHousing(w,h);heroBounds=null;
 }

 // An actual three-dimensional analyzer mounted on the same stone floor.
 const panel=new T.Group();plots.add(panel);
 const scopeHardware=mountScopeHardware(T,RoundedBoxGeometry,panel);
 const scope=createPrecisionScope(T);panel.add(scope.screen);const sampleBridge=mountSampleBridge(T,scene,object,panel,()=>rig.group,{color:theme.accent,highlight:theme.secondary});
 const volumeControl=document.getElementById('volume');const refreshVolume=()=>wake();volumeControl?.addEventListener('input',refreshVolume);
 function error(){if(dead)return;dead=true;clearTimeout(startupDeadline);cancelAnimationFrame(frame);renderer.domElement.remove();try{renderer.dispose();}catch{}onStatus('fallback');}
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();error();});
 const rig=mountRiggedMonitor({T,onError:error,scannedMaps:scans.rig});object.add(rig.group);
 rig.ready.then(ok=>{if(dead)return;if(!ok){error();return;}glb=rig.group;if(!entrySkipped&&!entryRequested)entry=window.OpeningClock.elapsed(performance.now());renderer.shadowMap.needsUpdate=true;wake();});
 let lastFrameTime=0,renderedFrames=0,shadowFrames=0,viewW=Math.max(1,Math.round(container.clientWidth)),viewH=Math.max(1,Math.round(container.clientHeight));const unsubscribe=window.OpeningClock.subscribe(wake);const slowFrames=[];let activeDpr=0,measuredDpr=1.5;
 function wake(){if(!dead&&!frame)frame=requestAnimationFrame(tick);}
 function tick(t){
  frame=0;if(dead)return;
  // Do not compile/upload the partial room repeatedly while GLB and textures
  // stream in. Every completion/error callback wakes the same coalesced frame.
  if(!ready&&!initialAssetsReady({driver:glb,room:architecture.isReady(),scans:scans.isReady(),environment:environmentSettled}))return;
  const w=viewW,h=viewH;
  const narrow=w/h<=1.05, instant=reduced.matches;const dt=lastFrameTime?(t-lastFrameTime)/1000:1/60;lastFrameTime=t;
  if(dt>0&&dt<.25&&!instant){slowFrames.push(dt);if(slowFrames.length>24)slowFrames.shift();if(slowFrames.length===24&&slowFrames.filter(v=>v>1/30).length>12){measuredDpr=Math.max(0.85,measuredDpr-.15);slowFrames.length=0;}}
  const dpr=openingDpr({device:devicePixelRatio||1,measured:measuredDpr,narrow,reduced:instant,entry,elapsed:window.OpeningClock.elapsed(t)});
  if(w!==width||h!==height||dpr!==activeDpr){width=w;height=h;activeDpr=dpr;renderer.setDrawingBufferSize(w,h,dpr);}
  if(playing&&!instant&&typeof window.VanishAudio?.readIndex==='function')index=window.VanishAudio.readIndex();
  rig.update(clip,index,mode,playing,dt,instant);
  const damping=1-Math.exp(-Math.min(.06,Math.max(.002,dt))*10.8);p=instant||scripted?target:p+(target-p)*damping;fold=instant?Number(mode):fold+(Number(mode)-fold)*damping;
  if(Math.abs(target-p)<.0005)p=target;if(Math.abs(Number(mode)-fold)<.001)fold=Number(mode);
  const enter=ease(150,3150,(window.OpeningClock.elapsed(t)-entry)), mood=.52*ease(.32,.65,p);
  const intro=instant||p>.025?0:1-enter;
  scene.background.copy(ivory).lerp(slate,mood).lerp(entryColor,intro*.22);
  scene.fog.color.copy(scene.background);
  architecture.update(p);
  const bench=1-ease(.36,.63,p);detailLight.intensity=26*(.45+.55*bench);coneFill.intensity=19*(.55+.45*bench);key.intensity=140*(.50+.50*bench)*(1-intro*.10);fill.intensity=lerp(.21,.16,mood);// The key stays at its settled position throughout the camera move. Only its intensity changes, so cached scene shadows remain physically consistent.
  const portrait=w<=760,parking=parkedScope(w);plots.position.set(parking.x,parking.y,parking.z);plots.scale.setScalar(parking.scale);
  const pose=continuityPose(p,portrait);
  if(intro>0){
   const q=1-intro, arc=Math.sin(Math.PI*q);
   const macro={camera:[1.68,.36,3.68],aim:[.02,-.23,.796]};
   pose.camera=pose.camera.map((v,i)=>lerp(v,macro.camera[i],intro));
   pose.camera[0]-=.34*arc;pose.camera[1]+=.10*arc;
   pose.aim=pose.aim.map((v,i)=>lerp(v,macro.aim[i],intro));
  }
  // Wide Mono settles on the measuring instrument; the original speaker stays
  // at left as context without compromising scope scale.
  if(!portrait&&innerWidth>=1100&&innerHeight>=740){const paired=fold*ease(.75,.91,p);const wide={camera:[2.85,.76,4.90],aim:[2.20,-.40,-.42]};pose.camera=pose.camera.map((v,i)=>lerp(v,wide.camera[i],paired));pose.aim=pose.aim.map((v,i)=>lerp(v,wide.aim[i],paired));}
  const ratio=w/h,fov=narrow?47:39;if(cam.aspect!==ratio||cam.fov!==fov){cam.aspect=ratio;cam.fov=fov;cam.updateProjectionMatrix();}
  cam.position.set(...pose.camera);cam.lookAt(...pose.aim);
  const openingSwing=instant||p>.025?0:.28*intro-.055*Math.sin(Math.PI*(1-intro));
  object.rotation.y=-.055+openingSwing;
  frameScope(w,h,p,dt,intro);
  if(shadow)shadow.material.opacity=.68;
  const reveal=.82+.18*ease(.40,.60,p);
  panel.visible=true;
  const lightScale=plots.scale.x/.83;railKey.intensity=110*reveal*lightScale*lightScale;rim.intensity=34*reveal*lightScale*lightScale;railKey.distance=11*lightScale;rim.distance=7*lightScale;
  if(panel.visible&&clip?.L?.length){
   scope.update(clip,index,mode,t,false,w<=760,fold,heldIndex,p<.15&&!hasPlayed&&!playing&&!mode&&!Number.isInteger(heldIndex));
   scopeHardware.update(clip,scope.inspect().index??index,mode,playing,Number(volumeControl?.value??45)/100,dt);
  }
  // A single rendered sample index across the moving paths and texture, so the
  // newest markers cannot jump to a different waveform at the physical handoff.
  sampleBridge.update(clip,panel.visible?(scope.inspect().index??index):index,p,{reduced:instant,compact:w<=760,playing,ambient:p<.04&&!hasPlayed&&!mode,entryProgress:1-intro});
  try{
   renderer.autoClear=true;if(renderer.shadowMap.needsUpdate)shadowFrames++;renderer.render(scene,cam);renderedFrames++;
   if(glb&&architecture.isReady()&&!ready){clearTimeout(startupDeadline);ready=true;onStatus('webgl');}
  }catch{error();return;}
  if(safeAnimating||(playing&&!instant)||Math.abs(target-p)>.00051||Math.abs(Number(mode)-fold)>.001||(!instant&&Number.isFinite(entry)&&p<.025&&!window.OpeningClock.isPaused()&&(window.OpeningClock.elapsed(t)-entry)<3350)||(!instant&&!playing&&Math.abs(rig.inspect().axialMeters)>1e-7))wake();
 }
 function resize(){viewW=Math.max(1,Math.round(container.clientWidth));viewH=Math.max(1,Math.round(container.clientHeight));measureScopeFrame();wake();}
 if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(resize);observer.observe(container);scopeLayoutObserver=new ResizeObserver(()=>{measureScopeFrame();wake();});for(const element of [chapterCopy,dock,mast])if(element)scopeLayoutObserver.observe(element);}
 else window.addEventListener('resize',resize);
 reduced.addEventListener('change',wake);
 measureScopeFrame();wake();startupDeadline=setTimeout(()=>{if(!ready&&!dead)error();},16000);
 return {update(c,i,m,a,h=null){clip=c;index=Math.trunc(i)||0;heldIndex=Number.isInteger(h)?h:null;mode=!!m;playing=!!a;if(playing)hasPlayed=true;wake();},journey(x,drive=false){target=Math.max(0,Math.min(1,Number(x)||0));scripted=drive;wake();},prepareEntry(){entrySkipped=false;entryRequested=true;entry=Infinity;target=0;wake();},replay(){hasPlayed=false;entrySkipped=false;entryRequested=true;entry=window.OpeningClock.elapsed(performance.now());target=0;wake();},skip(){entrySkipped=true;entry=-Infinity;wake();},inspect(){return {progress:p,target,fold,playing,status:dead?'fallback':ready?'webgl':'loading',width,height,scopeBounds,heroBounds,heroSafe,safeFrame,currentSafeFrame,scope:scope.inspect(),silk:sampleBridge.inspect(),hardware:scopeHardware.inspect(),startup:{renderedFrames,shadowFrames,dpr:activeDpr,assetsReady:initialAssetsReady({driver:glb,room:architecture.isReady(),scans:scans.isReady(),environment:environmentSettled}),scans:scans.inspect()}};},dispose(){dead=true;clearTimeout(startupDeadline);unsubscribe();observer?.disconnect();scopeLayoutObserver?.disconnect();window.removeEventListener('resize',resize);reduced.removeEventListener('change',wake);cancelAnimationFrame(frame);architecture.dispose();sampleBridge.dispose();scope.dispose();scopeHardware.dispose();volumeControl?.removeEventListener('input',refreshVolume);scans.dispose();scene.traverse(o=>{o.geometry?.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});env?.dispose();rig.dispose();renderer.dispose();renderer.domElement.remove();}};
}

