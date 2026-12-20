import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const SURFACE=-1.528, ROOM_FLOOR=-3.25;
export function studioPalette(progress){
 const p=Math.max(0,Math.min(1,(Number(progress)-.20)/.62)),ease=p*p*(3-2*p);
 return {ease,poolX:1.55+6.35*ease,intensity:17-3*ease};
}
export function mountStudioEnvironment({T,scene,scannedMaps={}}){
 const group=new T.Group();group.name='Listening control room: continuous console and acoustic shell';scene.add(group);
 const geo=new Set(),mats=new Set(),textures=new Set();
 const mat=(color,roughness=.84,metalness=0)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});mats.add(m);return m};
 const mesh=(g,m,x,y,z,name)=>{geo.add(g);const o=new T.Mesh(g,m);o.position.set(x,y,z);o.name=name;group.add(o);return o;};
 const box=(w,h,d,r,m,x,y,z,name)=>mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/3,h/3,d/3)),m,x,y,z,name);
 const apply=(m,v,tint,normalStrength)=>{if(v?.albedo?.isTexture)m.map=v.albedo;if(v?.normal?.isTexture){m.normalMap=v.normal;m.normalScale.set(normalStrength,normalStrength)}if(v?.roughness?.isTexture){m.roughnessMap=v.roughness;m.roughness=.93}if(tint)m.color.set(tint);m.needsUpdate=true};
 const floorM=mat('#555752',.91),wallM=mat('#565b5d',.96),felt=mat('#343b3e',.95),canvas=mat('#555c5f',.93),recess=mat('#1a2020',.91),darkWood=mat('#35302b',.79),deskM=mat('#535a5d',.72),edgeM=mat('#1c2023',.77),metal=mat('#363c40',.56,.45);
 apply(floorM,scannedMaps.stone,'#7f8583',.10);
 apply(felt,scannedMaps.cloth,'#777f81',.12);apply(canvas,scannedMaps.cloth,'#a6abad',.12);
 // Subtle scanned grain on the actual work surface; the solid charcoal edge is different material.
 apply(deskM,scannedMaps.wood,'#4e5558',.08);apply(darkWood,scannedMaps.wood,'#494643',.09);
 const floor=mesh(new T.PlaneGeometry(100,65),floorM,3,ROOM_FLOOR,-3,'Real room floor below listening desk');floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
 const top=box(22.7,.20,5.65,.055,deskM,3.4,SURFACE-.1,-1.42,'Continuous physical equipment worktop');top.receiveShadow=true;top.castShadow=true;
 const fascia=box(22.7,.17,.12,.04,edgeM,3.4,SURFACE-.19,1.37,'Machined front lip of worktop');fascia.receiveShadow=true;
 for(const x of [-6.7,2,11.9]){const leg=box(.20,1.48,3.76,.04,metal,x,-2.44,-1.55,'Structural console leg');leg.castShadow=true;leg.receiveShadow=true}
 box(20.9,.12,.14,.025,metal,3.4,-2.70,-3.55,'Rear cross brace');
 // Walls intersect the room floor; a few non-repeating absorption bays and a recessed control-window.
 const wallZ=-6.94,rear=box(54,9,.35,.04,wallM,3,.95,wallZ,'Muted mineral-plaster control room');rear.receiveShadow=true;
 const side=box(.35,9,13,.04,wallM,-12.2,.95,-.4,'Left acoustic room return');side.receiveShadow=true;
 box(.18,4.0,3.5,.035,felt,-11.98,1.0,-2.25,'Side-wall broadband absorber');
 box(26.9,.16,.19,.025,edgeM,3,ROOM_FLOOR+.08,-6.65,'Continuous shadow-gap skirting');
 const bays=[[-6.25,2.3,3.8,canvas],[-3.45,2.8,3.8,felt],[.15,3.0,3.8,felt],[6.45,2.6,3.8,canvas],[10.25,3.5,3.8,felt],[14.15,2.5,3.8,canvas]];
 for(let i=0;i<bays.length;i++){
  const[x,w,h,m]=bays[i];box(w+.15,h+.15,.14,.03,recess,x,1.00,-6.69,'Absorber recessed shadow gap '+i);const panel=box(w,h,.20,.04,m,x,1.00,-6.57,'Fabric-wrapped broadband absorber '+i);panel.receiveShadow=true;
 }
 // A physical window with frame, dark glass, sill and vertical mullion, not a flat colored graphic.
 const glass=new T.MeshPhysicalMaterial({color:0x263a43,metalness:.38,roughness:.19,clearcoat:.9,clearcoatRoughness:.13,envMapIntensity:.8});mats.add(glass);
 box(3.14,2.55,.14,.036,recess,3.51,1.13,-6.63,'Recessed control-room observation window');
 const glazed=box(2.94,2.36,.065,.015,glass,3.51,1.13,-6.52,'Dark acoustically glazed window');glazed.receiveShadow=true;
 box(.073,2.36,.12,.016,metal,3.51,1.13,-6.44,'Window mullion');
 box(3.25,.12,.28,.025,edgeM,3.51,-.11,-6.39,'Observation window sill');
 const slatShape=new RoundedBoxGeometry(.052,2.9,.14,2,.009);geo.add(slatShape);const slats=new T.InstancedMesh(slatShape,darkWood,15),dummy=new T.Object3D();
 for(let i=0;i<15;i++){dummy.position.set(-1.50+i*.095,1.0,-6.39+.036*Math.sin(i*.9));dummy.scale.set(1,1,1);dummy.updateMatrix();slats.setMatrixAt(i,dummy.matrix);}
 slats.name='Short stained acoustic diffuser';slats.receiveShadow=true;group.add(slats);
 // Understated acoustic-room practicals. Geometry and light share the same position.
 const emitter=new T.MeshStandardMaterial({color:0xe6d8c7,emissive:0xe9d0ae,emissiveIntensity:.6,roughness:.8});mats.add(emitter);
 for(const x of [-3.45,8.15]){box(2.05,.08,.18,.026,edgeM,x,3.26,-6.44,'Recessed light housing');box(1.93,.025,.10,.008,emitter,x,3.205,-6.40,'Diffused warm luminaire');}
 const graze=new T.SpotLight(0xe6dbc9,17,14,Math.PI*.28,.90,2);graze.position.set(-2.7,3.08,-4.86);graze.target.position.set(-2.7,.35,-6.65);group.add(graze,graze.target);
 const second=new T.SpotLight(0xd1e0ea,12,13,Math.PI*.27,.92,2);second.position.set(9.2,3.08,-4.95);second.target.position.set(8.1,.35,-6.65);group.add(second,second.target);
 // A restrained real rack at the rear of the worktop, purposeful rather than clutter.
 const rack=box(1.15,.19,.73,.035,metal,3.28,SURFACE+.10,-2.75,'Low profile interface chassis');rack.castShadow=rack.receiveShadow=true;
 const knobM=mat('#222628',.55,.4);
 for(let i=0;i<3;i++){const knob=mesh(new T.CylinderGeometry(.047,.047,.055,20),knobM,3.01+i*.17,SURFACE+.10,-2.35,'Recessed gain encoder');knob.rotation.x=Math.PI/2}
 function update(p){const k=studioPalette(p);graze.intensity=17-4*k.ease;second.intensity=12+3*k.ease;return k}
 update(0);
 return {group,floor,update,inspect:()=>({floorY:ROOM_FLOOR,deskY:SURFACE,backWallZ:wallZ,nearestRearPanelZ:-6.31,batchedSlats:slats.count,broadbandBays:bays.length,embeddedAssets:0,materialCount:mats.size}),dispose(){group.removeFromParent();for(const x of geo)x.dispose();for(const x of mats)x.dispose();for(const x of textures)x.dispose();slats.dispose();}};
}
