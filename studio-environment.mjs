import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import roomReference from './assets/reference-studio-room.jpg';

const SURFACE=-1.528, ROOM_FLOOR=-3.25;
export function studioPalette(progress){
 const p=Math.max(0,Math.min(1,(Number(progress)-.20)/.62)),ease=p*p*(3-2*p);
 return {ease,poolX:1.55+6.35*ease,intensity:17-3*ease};
}
export function mountStudioEnvironment({T,scene,scannedMaps={},theme={},onChange=()=>{}}){
 const group=new T.Group();group.name='Listening studio: real 3D worktop, acoustic shell and photographic rear vista';scene.add(group);
 const geo=new Set(),mats=new Set(),textures=new Set(),instances=[];
 const mat=(color,roughness=.84,metalness=0)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});mats.add(m);return m;};
 const mesh=(g,m,x,y,z,name,parent=group)=>{geo.add(g);const o=new T.Mesh(g,m);o.position.set(x,y,z);o.name=name;parent.add(o);return o;};
 const box=(w,h,d,r,m,x,y,z,name,parent=group)=>mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)),m,x,y,z,name,parent);
 const apply=(m,v,tint,normalStrength)=>{if(v?.albedo?.isTexture)m.map=v.albedo;if(v?.normal?.isTexture){m.normalMap=v.normal;m.normalScale.set(normalStrength,normalStrength)}if(v?.roughness?.isTexture){m.roughnessMap=v.roughness;m.roughness=.93}if(tint)m.color.set(tint);m.needsUpdate=true;};
 const batch=(geometry,material,poses,name,parent=group)=>{geo.add(geometry);const o=new T.InstancedMesh(geometry,material,poses.length),d=new T.Object3D();
  poses.forEach((v,i)=>{d.position.set(v[0],v[1],v[2]);d.rotation.set(v[3]||0,v[4]||0,v[5]||0);d.scale.set(v[6]||1,v[7]||1,v[8]||1);d.updateMatrix();o.setMatrixAt(i,d.matrix);});
  o.name=name;o.receiveShadow=true;parent.add(o);instances.push(o);return o;
 };
 const floorM=mat('#362e29',.96),wallM=mat(theme.wall||'#393b37',.96),felt=mat('#232625',.96),canvas=mat('#343735',.94),recess=mat('#141719',.95),darkWood=mat('#57483a',.87),deskM=mat(theme.desk||'#514a3f',.82),edgeM=mat('#1c2020',.78),metal=mat('#303437',.57,.34);
 apply(floorM,scannedMaps.stone,'#343433',.055);
 apply(felt,scannedMaps.cloth,'#454945',.09);apply(canvas,scannedMaps.cloth,theme.canvas||'#77766b',.085);
 apply(deskM,scannedMaps.wood,theme.desk||'#514a3f',.050);
 deskM.roughnessMap=null;deskM.roughness=.94;deskM.metalness=0;deskM.needsUpdate=true;
 apply(darkWood,scannedMaps.wood,'#605045',.055);
 const floor=mesh(new T.PlaneGeometry(100,65),floorM,3,ROOM_FLOOR,-3,'Actual room floor below listening desk');floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
 const top=box(22.7,.20,5.65,.055,deskM,3.4,SURFACE-.1,-1.42,'Continuous physical equipment worktop');top.castShadow=top.receiveShadow=true;
 const fascia=box(22.7,.17,.12,.04,edgeM,3.4,SURFACE-.19,1.37,'Machined front lip of worktop');fascia.receiveShadow=true;
 box(22.65,.018,.009,.004,metal,3.4,SURFACE-.045,1.435,'Fine finished laminate edge').receiveShadow=true;
 box(21.9,.21,.18,.025,edgeM,3.4,SURFACE-.33,1.24,'Recessed load-bearing front rail').receiveShadow=true;
 for(const x of [-6.7,2,11.9]){const leg=box(.20,1.48,3.76,.04,metal,x,-2.44,-1.55,'Structural console leg');leg.castShadow=leg.receiveShadow=true;}
 box(20.9,.12,.14,.025,metal,3.4,-2.70,-3.55,'Rear cross brace');
 const wallZ=-6.94;
 box(33,8,.35,.04,wallM,3,.55,wallZ,'Dark acoustic rear room shell').receiveShadow=true;
 box(.35,8,13,.04,wallM,-12.4,.55,-.4,'Left acoustic room return').receiveShadow=true;
 box(.35,8,13,.04,wallM,18.4,.55,-.4,'Right acoustic room return').receiveShadow=true;

 // The user-supplied recording-room photo is intentionally a distant photographic
 // rear vista. It is NOT the interactive nearfield speaker or instrument. Keep
 // its native aspect in the visible crop and use real 3D casing, ceiling and
 // furniture in front so the camera has continuous geometric parallax.
 // Original photo 1344×768; native-aspect upper wall crop y=335..670.
 // Keep the desk in three dimensions, not duplicated in the photo. Long
 // smooth mask ramps blend the distant image into the dark acoustic plaster
 // rather than covering the room with a sharp framed rectangle.
 const photoWidth=25.0,photoHeight=photoWidth/(1344/335),photoY=.36,photoX=2.8;
 const photoTint=theme.name?.startsWith('Mineral')?'#b9c5c8':theme.name?.startsWith('Archive')?'#c6baab':'#c2b4a5';
 const maskW=256,maskH=128,alphaBytes=new Uint8Array(maskW*maskH*4);
 const ramp=(edge,v)=>{const t=Math.max(0,Math.min(1,v/edge));return t*t*(3-2*t);};
 for(let j=0;j<maskH;j++)for(let i=0;i<maskW;i++){
  const u=i/(maskW-1),v=j/(maskH-1);
  const opacity=ramp(.16,u)*ramp(.16,1-u)*ramp(.30,v)*ramp(.19,1-v);
  const a=Math.round(opacity*255),q=(j*maskW+i)*4;
  alphaBytes[q]=alphaBytes[q+1]=alphaBytes[q+2]=a;alphaBytes[q+3]=255;
 }
 const photoMask=new T.DataTexture(alphaBytes,maskW,maskH,T.RGBAFormat);photoMask.colorSpace=T.NoColorSpace;photoMask.minFilter=photoMask.magFilter=T.LinearFilter;photoMask.needsUpdate=true;textures.add(photoMask);
 const photoMat=new T.MeshBasicMaterial({color:photoTint,alphaMap:photoMask,transparent:true,depthWrite:false,opacity:.94,toneMapped:false});mats.add(photoMat);
 const photoPlane=mesh(new T.PlaneGeometry(photoWidth,photoHeight),photoMat,photoX,photoY,-6.58,'Original generated studio environment — feathered photographic background only');
 photoPlane.visible=false;
 // Cold-start invariant: choose the photo OR the fully modeled acoustic wall
 // before the outer world declares its first live frame. If decoding fails
 // or exceeds the bounded two-second window, keep the geometric choice for
 // this world instance so a late image cannot suddenly pop into a live shot.
 const fallbackWall=new T.Group();fallbackWall.name='Geometric rear acoustic wall — photo unavailable';fallbackWall.visible=false;group.add(fallbackWall);
 for(const [x,w,m] of [[-5.84,3.1,felt],[-2.24,3.35,canvas],[1.56,3.50,felt],[5.26,3.35,canvas],[9.04,3.45,felt],[12.46,2.86,canvas]]){
  box(w+.12,4.92,.12,.035,recess,x,.49,-6.67,'Acoustic wall perimeter recess',fallbackWall);
  box(w,4.78,.19,.035,m,x,.49,-6.56,'Photo-failure geometric fabric-wrapped absorber',fallbackWall).receiveShadow=true;
 }
 let backdropSettled=false,backdropTimer=null,disposed=false;
 function settleBackdrop(loaded,texture){
  if(disposed||backdropSettled)return;
  backdropSettled=true;if(backdropTimer!==null)clearTimeout(backdropTimer);backdropTimer=null;
  if(loaded){texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;texture.repeat.set(1,335/768);texture.offset.set(0,(768-670)/768);texture.anisotropy=4;photoMat.map=texture;photoMat.needsUpdate=true;photoPlane.visible=true;}
  else{photoPlane.visible=false;fallbackWall.visible=true;}
  onChange();
 }
 try{
  const photoTexture=new T.TextureLoader().load(roomReference,texture=>settleBackdrop(true,texture),undefined,()=>settleBackdrop(false));textures.add(photoTexture);
  if(!backdropSettled)backdropTimer=setTimeout(()=>settleBackdrop(false),2200);
 }catch{settleBackdrop(false);}
 // Dark outer absorber bays and actual slatted side returns frame the panorama.
 const bays=[[-10.46,2.0], [16.36,2.0]];
 for(const [x,w] of bays){box(w+.16,5.3,.14,.03,recess,x,.5,-6.62,'Recessed outer absorber support');box(w,5.11,.21,.035,felt,x,.5,-6.51,'Dark fabric-wrapped outer broadband absorber').receiveShadow=true;}
 const slats=[];
 for(const x0 of [-8.42,14.42])for(let i=0;i<9;i++)slats.push([x0+(i-4)*.095,.51,-6.34]);
 const slatBatch=batch(new RoundedBoxGeometry(.058,5.03,.18,2,.01),darkWood,slats,'Batched narrow smoked-timber exterior diffuser fins');
 for(const x of [-8.42,14.42]){
   for(const y of [-2.06,3.03])box(.92,.075,.22,.013,edgeM,x,y,-6.35,'Timber diffuser frame rail');
 }
 // Actual warm recessed ceiling: raised tray and perimeter soffit with an
 // indirect strip at its reveal edge, in front of the photographic backdrop.
 const ceiling=mat('#292824',.92),soffit=mat('#454038',.89);
 box(30,.18,10.6,.026,ceiling,3,4.42,-1.95,'Raised central acoustic ceiling tray');
 box(29,.33,1.04,.045,soffit,3,4.08,-6.15,'Rear recessed ceiling soffit');
 box(29,.33,1.02,.045,soffit,3,4.08,2.88,'Front recessed ceiling soffit');
 for(const x of [-11.05,17.05])box(1.03,.33,8.1,.045,soffit,x,4.08,-1.67,'Side ceiling cove');
 const emitter=new T.MeshStandardMaterial({color:'#9b7351',emissive:'#ffd1a0',emissiveIntensity:.85,roughness:.83,transparent:true,opacity:.90,depthWrite:false});mats.add(emitter);
 const baseEmitter=new T.MeshStandardMaterial({color:'#8f6543',emissive:'#f0b77d',emissiveIntensity:.48,roughness:.88});mats.add(baseEmitter);
 const rearStrip=box(26.9,.036,.21,.01,emitter,3,4.275,-5.69,'Warm recessed LED inside rear ceiling cove');
 box(26.9,.036,.21,.01,emitter,3,4.275,2.40,'Warm recessed LED inside front ceiling cove');
 for(const x of [-10.57,16.57])box(.17,.036,7.9,.01,emitter,x,4.275,-1.65,'Warm recessed LED along ceiling sides');
 // Deliberately restricted local pools at the cove rather than full-scene flood.
 const warmColor='#f5cc9c';
 const graze=new T.SpotLight(warmColor,17,8,Math.PI*.28,.88,2);graze.position.set(-2.55,4.10,-5.56);graze.target.position.set(-2.55,.72,-6.39);group.add(graze,graze.target);
 const second=new T.SpotLight(warmColor,15,8,Math.PI*.28,.90,2);second.position.set(8.4,4.10,-5.56);second.target.position.set(8.4,.72,-6.39);group.add(second,second.target);
 // Low strip at the actual wall/floor junction and a perforated trim run.
 box(28.0,.17,.30,.025,edgeM,3,ROOM_FLOOR+.10,-6.52,'Dark acoustic skirting');
 box(27.8,.018,.054,.006,baseEmitter,3,ROOM_FLOOR+.08,-6.31,'Recessed low warm practical strip');
 const fins=[];
 for(let i=0;i<34;i++)fins.push([-11.1+i*.84,ROOM_FLOOR+.49,-6.49]);
 batch(new RoundedBoxGeometry(.11,.54,.14,2,.018),darkWood,fins,'Lower rear slatted acoustic plenum');
 // A physical mixing control surface at desk rear. It is quiet set dressing:
 // two groups of tactile faders, individual recessed tracks, metal knobs and
 // low indicator bars, not a second competing interactive instrument.
 const console=new T.Group();console.name='Physical angled rear mixing console';console.position.set(2.74,SURFACE+.16,-3.02);console.rotation.x=.14;group.add(console);
 const caseM=mat('#1f2323',.76,.14),panelM=mat('#303638',.64,.14),knobM=mat('#1c2021',.58,.20),faderM=mat('#a2a39d',.61,.27),trackM=mat('#101516',.89),mutedLight=new T.MeshBasicMaterial({color:'#615c3c'});mats.add(mutedLight);
 box(3.95,.18,1.44,.045,caseM,0,0,0,'Low sloped control desk case',console).castShadow=true;
 box(3.81,.048,1.29,.018,panelM,0,.11,0,'Anodized mixing-console surface',console);
 const knobPos=[],trackPos=[],faderPos=[],ledPos=[],marks=[];
 for(let i=0;i<14;i++){
   const x=-1.64+i*.252;
   trackPos.push([x,.141,.28]);faderPos.push([x,.171,.28+.18*Math.sin(i*1.73)]);
   for(let r=0;r<3;r++)knobPos.push([x,.164,-.47+r*.149,0,0,0,.92,.83,.92]);
   ledPos.push([x,.142,-.61,0,0,0,1,1,.7+.25*Math.cos(i)]);
   for(let k=0;k<4;k++)marks.push([x+.054,.143,.115+k*.097]);
 }
 batch(new RoundedBoxGeometry(.028,.012,.59,2,.005),trackM,trackPos,'Recessed fader slots',console);
 batch(new RoundedBoxGeometry(.12,.038,.067,2,.012),faderM,faderPos,'Individual physical sliding fader caps',console);
 batch(new T.CylinderGeometry(.047,.051,.042,20),knobM,knobPos,'Batch of rotary gain/eq encoders',console);
 batch(new RoundedBoxGeometry(.048,.010,.073,2,.004),mutedLight,ledPos,'Subdued channel meter bars',console);
 batch(new T.BoxGeometry(.026,.004,.012),faderM,marks,'Fine fader travel scale marks',console);
 // A low rear audio-interface rack with grounded connectors, not a floating box.
 const rack=box(1.12,.22,.70,.035,metal,-3.20,SURFACE+.11,-3.16,'Low-profile recording interface chassis');rack.castShadow=rack.receiveShadow=true;
 box(1.06,.17,.032,.010,edgeM,-3.20,SURFACE+.11,-2.793,'Inset rear recording-interface faceplate');
 const sockets=mat('#737572',.49,.69);
 for(const x of [-3.55,-3.25,-2.97]){
   const flange=mesh(new T.TorusGeometry(.036,.007,8,24),sockets,x,SURFACE+.12,-2.766,'Recessed interface connector flange');flange.rotation.x=0;
   mesh(new T.CircleGeometry(.027,24),recess,x,SURFACE+.12,-2.765,'Dark cavity in interface connector');
 }
 const enc=mesh(new T.CylinderGeometry(.055,.055,.055,24),knobM,-2.76,SURFACE+.11,-2.767,'Interface monitor gain knob');enc.rotation.x=Math.PI/2;
 function update(p){
  const k=studioPalette(p),d=Math.max(0,Math.min(1,(Number(p)-.35)/.28)),dim=d*d*(3-2*d);
  graze.intensity=17-4*k.ease;second.intensity=13+3*k.ease;
  // By the centered Mono title, only the indirect warm pools remain; the
  // physical light strip gently falls into its recessed ceiling channel.
  emitter.emissiveIntensity=.85*(1-.94*dim);emitter.opacity=.90*(1-.97*dim);
  photoMat.opacity=.94-.24*k.ease;
  return k;
 }
 update(0);
 return {group,floor,update,isReady:()=>backdropSettled,inspect:()=>({floorY:ROOM_FLOOR,deskY:SURFACE,backWallZ:wallZ,nearestRearPanelZ:-6.31,batchedSlats:slatBatch.count,broadbandBays:bays.length,embeddedAssets:photoPlane.visible?1:0,materialCount:mats.size,photographicBackdrop:photoPlane.visible,backdropSettled,geometricFallback:fallbackWall.visible,geometryBatches:instances.length}),dispose(){disposed=true;if(backdropTimer!==null)clearTimeout(backdropTimer);backdropTimer=null;group.removeFromParent();for(const x of geo)x.dispose();for(const x of mats)x.dispose();for(const x of textures)x.dispose();for(const x of instances)x.dispose();}};
}
