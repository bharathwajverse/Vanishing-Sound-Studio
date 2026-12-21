import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import rigFile from './measured-front-driver.glb';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function readMonitorMotion(clip,index,mono=false){
 const data=clip?.[mono?'M':'L']; if(!data?.length)return {rms:0,pulse:0};
 const count=data.length,n=96;let sq=0, weighted=0, sum=0;
 for(let i=0;i<n;i++){
  const v=data[((Math.trunc(index||0)-i)%count+count)%count],w=(n-i)/n;
  sq+=v*v;weighted+=v*w;sum+=w;
 }
 const rms=Math.sqrt(sq/n);return {rms,pulse:rms>1e-8?clamp(weighted/sum*3.1,-1,1):0};
}
// Original procedural micro-surfaces. No downloaded or manufacturer textures.
// Periodic value noise avoids repeating visible sine stripes and speckled "plastic".
// UV tile density is handled per physical component; detail is chiefly in roughness
// and normals rather than contrasting color flecks.
function packTextures(T,spec){
 const n=spec.kind==='flax'?512:256, size=n*n, f=new Float32Array(size);
 const hash=(x,y)=>{let h=Math.imul(x+193,0x45d9f3b)^Math.imul(y+71,0x27d4eb2d);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967295-.5;};
 const smooth=t=>t*t*(3-2*t);
 const noise=(u,v,sx,sy)=>{const px=u*sx,py=v*sy,x=Math.floor(px),y=Math.floor(py),tx=smooth(px-x),ty=smooth(py-y);
  const at=(a,b)=>hash((a%sx+sx)%sx,(b%sy+sy)%sy),a=at(x,y)*(1-tx)+at(x+1,y)*tx,b=at(x,y+1)*(1-tx)+at(x+1,y+1)*tx;
  return a*(1-ty)+b*ty;
 };
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n, fine=noise(u,v,96,96);
  let flax=0;
  if(spec.kind==='flax'){
   // Raised warp and weft fibres with irregular spacing, local slubs and
   // sparse broken hairlines. Larger variation follows each fibre's axis.
   // Nothing here changes the real driver geometry or PCM excursion.
   const nx=u*54+.44*noise(u,v,9,13)+.15*noise(u,v,43,9),ny=v*68+.39*noise(u,v,11,7)+.18*noise(u,v,10,43),ix=Math.floor(nx),iy=Math.floor(ny);
   const warp=Math.pow(.5+.5*Math.cos(2*Math.PI*(nx-.5)),2.3)*(1+.34*noise(u,v,54,9));
   const weft=Math.pow(.5+.5*Math.cos(2*Math.PI*(ny-.5)),2.1)*(1+.35*noise(u,v,9,68));
   const crest=(ix+iy)%2===0?.66*warp+.34*weft:.34*warp+.66*weft;
   const hairs=.6*noise(u,v,171,38)+.4*noise(u,v,39,181);
   flax=.51*(crest-.38)+.22*noise(u,v,34,7)+.13*noise(u,v,11,42)+.14*hairs;
  }
  const surface=spec.kind==='flax'? flax:
   spec.kind==='fibre'? .40*noise(u,v,76,29)+.36*noise(u,v,29,81)+.24*fine :
   spec.kind==='fabric'? .18*Math.sin(2*Math.PI*64*u)*Math.sin(2*Math.PI*64*v)+.65*fine :
   spec.kind==='rubber'? .72*noise(u,v,70,70)+.28*fine :
   spec.kind==='metal'? .8*noise(u,v,116,17)+.2*fine :
   .78*noise(u,v,53,53)+.22*fine;
  f[y*n+x]=surface;
 }
 const bytes=()=>new Uint8Array(size*4), col=bytes(), rough=bytes(), normal=bytes();
 const val=(x,y)=>f[((y+n)%n)*n+(x+n)%n], pix=x=>Math.round(clamp(x,0,255));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,h=val(x,y), dx=(val(x+1,y)-val(x-1,y))*spec.grit, dy=(val(x,y+1)-val(x,y-1))*spec.grit, reciprocal=1/Math.hypot(dx,dy,1);
  for(let c=0;c<3;c++){col[i+c]=pix(spec.tint[c]*(1+h*spec.detail));rough[i+c]=pix(255*(spec.rough+h*spec.roughVariation));}
  normal[i]=pix(127.5*(1-dx*reciprocal));normal[i+1]=pix(127.5*(1-dy*reciprocal));normal[i+2]=pix(127.5*(1+reciprocal));col[i+3]=rough[i+3]=normal[i+3]=255;
 }
 return [col,rough,normal].map((arr,i)=>{
  const t=new T.DataTexture(arr,n,n);
  t.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
  t.repeat.set(spec.repeat??1,spec.repeat??1);t.anisotropy=4;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  return t;
 });
}
// Scans are optional explicit caller-owned Three textures. No reference product assets.
export function mountRiggedMonitor({T,loader=new GLTFLoader(),onError=()=>{},scannedMaps={}}){
 const group=new T.Group();group.name='Original walnut-veneer nearfield monitor (180 mm driver)';
 const textures=[], geometries=[], materials=[];
 const make=(spec, metalness=0, mapKey='')=>{const [map,roughnessMap,normalMap]=packTextures(T,spec);textures.push(map,roughnessMap,normalMap);const m=new T.MeshPhysicalMaterial({map,roughnessMap,normalMap,roughness:1,metalness,specularIntensity:spec.specular??.55,normalScale:new T.Vector2(spec.normal??.25,spec.normal??.25)});const scan=scannedMaps[mapKey];if(scan){
  // Source albedo is typically much brighter than the dark industrial finish.
  if(scan.albedo?.isTexture){m.map=scan.albedo;m.color.setRGB(...(spec.scanTint??[.22,.22,.22]));}if(scan.normal?.isTexture){m.normalMap=scan.normal;m.normalScale.set(scan.normalStrength??.20,scan.normalStrength??.20);}if(scan.roughness?.isTexture)m.roughnessMap=scan.roughness;m.needsUpdate=true;
 }materials.push(m);return m;};
 // Keep the housing charcoal and rubber neutral. Finer roughness variation and
 // dielectric highlights reveal the cast surface without turning it into chrome.
 const rubber=make({kind:'rubber',tint:[29,28,25],rough:.47,grit:.25,detail:.065,roughVariation:.085,normal:.21,specular:.76,repeat:2});
 const paper=make({kind:'flax',tint:[159,124,83],rough:.78,grit:1.22,detail:.42,roughVariation:.13,normal:.68,specular:.50,repeat:1});paper.sheen=.24;paper.sheenColor.setRGB(.36,.23,.11);paper.sheenRoughness=.73;
 const cap=make({kind:'fabric',tint:[32,31,30],rough:.81,grit:.48,detail:.15,roughVariation:.07,normal:.36,specular:.47,repeat:1});
 const coated=make({kind:'grit',tint:[43,45,46],rough:.60,grit:.30,detail:.055,roughVariation:.10,normal:.23,specular:.72,repeat:3},0,'coating');
 const socket=make({kind:'metal',tint:[115,104,89],rough:.38,grit:.28,detail:.08,roughVariation:.09,normal:.23,specular:.65,repeat:2},.82);
 const gasket=make({kind:'fabric',tint:[23,24,23],rough:.95,grit:.28,detail:.08,roughVariation:.055,normal:.18,repeat:2,scanTint:[.035,.037,.038]},0,'cloth');
 const graphite=make({kind:'grit',tint:[30,33,34],rough:.70,grit:.28,detail:.070,roughVariation:.07,normal:.18,specular:.48,repeat:4},0);
 const frontCoat=make({kind:'grit',tint:[35,39,41],rough:.70,grit:.25,detail:.06,roughVariation:.08,normal:.21,specular:.49,repeat:3});
 // Separate vertical-grain baffle from the matte charcoal outer cabinet.
 // The existing locally stored CC0 wood scan is used, not pixels from the reference photograph.
 // The material response is from actual wood scan color, tangent normals and
 // roughness. A dark stain is applied in linear light; don't paint highlights
 // into the photograph or use a glossy plastic clearcoat.
 const veneer=new T.MeshPhysicalMaterial({color:0x504238,roughness:.76,metalness:0,specularIntensity:.58,clearcoat:.08,clearcoatRoughness:.56});
 const sideVeneer=new T.MeshPhysicalMaterial({color:0x252019,roughness:.88,metalness:0,specularIntensity:.47,side:T.DoubleSide});
 const woodScan=scannedMaps.wood;
 if(woodScan?.albedo?.isTexture){veneer.map=woodScan.albedo;veneer.color.setRGB(.165,.148,.126);sideVeneer.map=woodScan.albedo;sideVeneer.color.setRGB(.065,.052,.040);}
 if(woodScan?.normal?.isTexture){veneer.normalMap=woodScan.normal;veneer.normalScale.set(.52,.52);sideVeneer.normalMap=woodScan.normal;sideVeneer.normalScale.set(.43,.43);}
 if(woodScan?.roughness?.isTexture){veneer.roughnessMap=woodScan.roughness;sideVeneer.roughnessMap=woodScan.roughness;}
 materials.push(veneer,sideVeneer);veneer.name='Original dark open-pore vertical walnut baffle';sideVeneer.name='Dark-stained walnut cabinet wrap';
 const seam=make({kind:'rubber',tint:[22,24,24],rough:.86,grit:.15,detail:.035,roughVariation:.035,normal:.14,specular:.4,repeat:2});
 const waveguide=make({kind:'grit',tint:[30,33,35],rough:.53,grit:.21,detail:.035,roughVariation:.065,normal:.21,specular:.72,repeat:3});
 const clothDome=cap.clone();clothDome.color.setScalar(.65);materials.push(clothDome);
 const silver=new T.MeshPhysicalMaterial({color:0x6a7071,roughness:.45,metalness:.88});materials.push(silver);
 for(const [name,m] of Object.entries({rubber,paper,cap,coated,socket,gasket,graphite,frontCoat,seam,waveguide,clothDome,silver}))m.name='GraphiteMonitor-'+name;
 const m=(g,mat,x,y,z)=>{geometries.push(g);const q=new T.Mesh(g,mat);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;group.add(q);return q;};
 const box=(w,h,d,r,mat,x,y,z)=>m(new RoundedBoxGeometry(w,h,d,5,r),mat,x,y,z);
 // Original industrial enclosure: convex shoulders and a distinct removable baffle.
 // Neither the profile nor model markings replicate any reference product.
 function shellGeometry(){
  const profile=[
   [.683,1.218,.15,-.770],[.726,1.255,.167,-.748],[.762,1.294,.151,-.673],
   [.783,1.312,.157,-.564],[.807,1.325,.153,.120],[.809,1.325,.153,.420],
   [.805,1.324,.160,.535],[.799,1.318,.164,.618],[.787,1.309,.166,.688],
   [.777,1.302,.162,.736],[.766,1.288,.155,.748],[.754,1.276,.150,.735],
   [.753,1.275,.150,.670],[.670,1.205,.139,-.752],[.683,1.218,.15,-.770]];
  const pos=[],uv=[],ind=[];
  function roundedRect(w,h,r){
   const pts=[],c=12;
   for(const [x,y,b] of [[w-r,h-r,0],[-w+r,h-r,Math.PI/2],[-w+r,-h+r,Math.PI],[w-r,-h+r,Math.PI*1.5]])
    for(let k=0;k<=c;k++){const a=b+Math.PI*k/(2*c);pts.push([x+r*Math.cos(a),y+r*Math.sin(a)]);}
   pts.push(pts[0]);return pts;
  }
  const count=53;
  for(const [w,h,r,z] of profile){
   const points=roundedRect(w,h,r);
   for(let i=0;i<points.length;i++){pos.push(...points[i],z);uv.push(i/(count-1),(z+.77)/1.53);}
  }
  for(let k=0;k<profile.length-1;k++)for(let i=0;i<count-1;i++){
   const a=k*count+i,b=a+1,c=b+count,d=a+count;ind.push(a,b,c,a,c,d);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();
  // UV wrap uses duplicate seam vertices; weld their normals without changing UVs
  // or topology. This removes the visible vertical side shading seam.
  const ns=g.attributes.normal,v=new T.Vector3(),w=new T.Vector3();
  for(let row=0;row<profile.length;row++){
   const a=row*count,b=a+count-1;v.fromBufferAttribute(ns,a);w.fromBufferAttribute(ns,b);v.add(w).normalize();
   ns.setXYZ(a,v.x,v.y,v.z);ns.setXYZ(b,v.x,v.y,v.z);
  }
  ns.needsUpdate=true;return g;
 }
 graphite.side=T.DoubleSide;
 const sleeve=m(shellGeometry(),woodScan?.albedo?.isTexture?sideVeneer:graphite,0,.05,0);sleeve.name='Ribless continuous walnut-wrapped enclosure, eased radius and rear taper';
 box(1.34,2.39,.06,.065,frontCoat,0,.05,-.745).name='Recessed amplifier back cover graphite';
 box(1.385,2.46,.22,.050,gasket,0,.05,-.544).name='Acoustically opaque internal liner';
 const face=new T.Shape(), w=.754,h=1.275,r=.161;
 function round(path,x,y,w,h,r){
  path.moveTo(x-w+r,y-h);path.lineTo(x+w-r,y-h);path.quadraticCurveTo(x+w,y-h,x+w,y-h+r);path.lineTo(x+w,y+h-r);path.quadraticCurveTo(x+w,y+h,x+w-r,y+h);path.lineTo(x-w+r,y+h);path.quadraticCurveTo(x-w,y+h,x-w,y+h-r);path.lineTo(x-w,y-h+r);path.quadraticCurveTo(x-w,y-h,x-w+r,y-h);
 }
 round(face,0,0,w,h,r);
 const driverOpening=new T.Path();driverOpening.absarc(0,-.28,.552,0,Math.PI*2,true);face.holes.push(driverOpening);
 const tweeterOpening=new T.Path();tweeterOpening.absellipse(0,.73,.276,.233,0,Math.PI*2,true);face.holes.push(tweeterOpening);
 // Fasteners are real counterbores cut into the baffle, not painted screw dots.
 const baffleBolts=[[-.536,-1.066],[.536,-1.066],[-.536,1.050],[.536,1.050]];
 for(const [x,y] of baffleBolts){const bore=new T.Path();bore.absarc(x,y,.031,0,Math.PI*2,true);face.holes.push(bore);}
 // Passive radiators replace the unrelated front reflex slit. No dummy port.
 const faceGeom=new T.ExtrudeGeometry(face,{depth:.047,bevelEnabled:true,bevelThickness:.011,bevelSize:.011,bevelSegments:5,curveSegments:48});
 // The source wood scan grain is horizontal. Swap UV axes so grain follows
 // the long vertical dimension of this front panel; real color and normal maps remain paired.
 const fpos=faceGeom.attributes.position,fuv=faceGeom.attributes.uv;
 for(let i=0;i<fpos.count;i++)fuv.setXY(i,.03+.96*(fpos.getY(i)+h)/(2*h),.12+.92*(fpos.getX(i)+w)/(2*w));
 fuv.needsUpdate=true;
 const front=m(faceGeom,veneer,0,.05,.715);front.name='Vertically grained wooden baffle with real cutouts and countersunk fasteners';
 // Recessed sockets, chamfered inner hexalobe and black bottoms. Bolt tips
 // remain within the front face (front bevel is z=.773), avoiding fake protrusions.
 const oxide=new T.MeshStandardMaterial({color:0x4a4236,roughness:.44,metalness:.78});materials.push(oxide);
 const screw=new T.Shape();screw.absarc(0,0,.024,0,Math.PI*2);
 const socketHole=new T.Path();
 for(let i=0;i<72;i++){const a=-i/72*2*Math.PI,r=.0085+.0018*Math.cos(6*a);const x=r*Math.cos(a),y=r*Math.sin(a);if(i===0)socketHole.moveTo(x,y);else socketHole.lineTo(x,y);}
 socketHole.closePath();screw.holes.push(socketHole);
 const screwGeom=new T.ExtrudeGeometry(screw,{depth:.006,bevelEnabled:true,bevelThickness:.001,bevelSize:.001,bevelSegments:2,curveSegments:24});
 const recessGeom=new T.CircleGeometry(.030,32);
 for(const [x,y] of baffleBolts){
   // Clone geometry to preserve original disposal behavior.
   m(recessGeom.clone(),seam,x,y+.05,.752).name='Recessed front fastener counterbore';
   m(screwGeom.clone(),oxide,x,y+.05,.758).name='Flush black-oxide six-lobe baffle screw';
 }
 screwGeom.dispose();recessGeom.dispose();
 // A small, original front product plate communicates the scale of a real monitor.
 // This is not a third-party trademark or a made-up certification sticker.
 if(typeof document!=='undefined'){
   const tag=document.createElement('canvas');tag.width=384;tag.height=128;const ctx=tag.getContext('2d');
   if(ctx){
    ctx.fillStyle='#949899';ctx.font='600 43px Arial';ctx.fillText('VS / 04',8,54);ctx.fillStyle='#686c6d';ctx.font='18px Arial';ctx.fillText('NEARFIELD   //   ACTIVE',8,91);
    const tx=new T.CanvasTexture(tag);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;textures.push(tx);
    const plateMaterial=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,opacity:.77});materials.push(plateMaterial);
    const tagmesh=m(new T.PlaneGeometry(.31,.103),plateMaterial,-.38,-.889,.776);tagmesh.name='Subtle original VS front marking';tagmesh.castShadow=false;tagmesh.receiveShadow=false;
   }
 }
 const ledSocket=m(new T.CircleGeometry(.019,32),seam,.468,-.947,.775);ledSocket.name='Inset status lens pocket';
 const statusMat=new T.MeshStandardMaterial({color:0x8e979d,roughness:.27,metalness:.05,emissive:0xbdced3,emissiveIntensity:.11});materials.push(statusMat);
 const statusLens=m(new T.CircleGeometry(.0105,32),statusMat,.468,-.947,.777);statusLens.name='Flush neutral status indicator';statusLens.castShadow=false;
 // Original side-loaded passive radiator assembly. The broad dark die-cast
 // flange seats on the curved cabinet, and three actual sculpted cross-sections
 // create the flange, rounded elastomer roll and inset centre diaphragm.
 // This is a physical design detail, not a DSP simulation of the radiator.
 const passiveFrame=new T.MeshPhysicalMaterial({color:0x282a2b,roughness:.56,metalness:.18,specularIntensity:.53});materials.push(passiveFrame);
 const passiveCone=new T.MeshPhysicalMaterial({color:0x353638,roughness:.76,metalness:0,specularIntensity:.49});materials.push(passiveCone);
 const rad=(profile,mat,side,name)=>{const g=new T.LatheGeometry(profile.map(q=>new T.Vector2(q[0],q[1])),96);const q=m(g,mat,.814*side,-.10,-.045);q.rotation.z=-side*Math.PI/2;q.name=name;return q;};
 passiveFrame.side=T.DoubleSide;passiveCone.side=T.DoubleSide;
 for(const side of [-1,1]){
  rad([[.532,-.06],[.546,-.031],[.548,.001],[.542,.020],[.529,.027],[.503,.028],[.489,.020],[.473,.009],[.465,-.002]],passiveFrame,side,'Seated passive radiator cast flange');
  rad([[.485,.011],[.478,.021],[.469,.042],[.455,.055],[.435,.062],[.412,.058],[.392,.044],[.381,.023],[.376,.012]],rubber,side,'Rounded passive radiator elastomer surround');
  rad([[.385,.013],[.370,.012],[.341,.020],[.298,.018],[.237,.018],[.160,.025],[.075,.032],[.00001,.034]],passiveCone,side,'Inset passive radiator diaphragm');
  // Six small flush retention fasteners along the stationary flange.
  for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3,yy=-.10+.517*Math.cos(a),zz=-.045+.517*Math.sin(a);
   const screw=m(new T.CircleGeometry(.014,18),oxide,.846*side,yy,zz);screw.rotation.y=side*Math.PI/2;screw.name='Passive radiator flush flange fastener';
  }
 }
 // Real local contact softening at all isolation pads. The elastomer pads
 // reach y=-1.375, matching the existing plinth top at -1.377.
 const aoSize=64,ao=new Uint8Array(aoSize*aoSize*4);
 for(let y=0;y<aoSize;y++)for(let x=0;x<aoSize;x++){const i=(y*aoSize+x)*4,r=Math.hypot((x+.5-aoSize/2)/(aoSize/2),(y+.5-aoSize/2)/(aoSize/2));ao[i+3]=Math.round(102*Math.max(0,1-r)**1.6);}
 const aoTex=new T.DataTexture(ao,aoSize,aoSize);aoTex.needsUpdate=true;aoTex.magFilter=T.LinearFilter;textures.push(aoTex);
 const aoMat=new T.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false,opacity:.78});materials.push(aoMat);
 for(const x of [-.55,.55])for(const z of [-.52,.48]){
  box(.17,.030,.182,.022,socket,x,-1.294,z).name='Isolation foot cast capture plate';
  box(.145,.066,.162,.023,rubber,x,-1.342,z).name='Loaded elastomer isolation pad';
  const contact=m(new T.PlaneGeometry(.26,.27),aoMat,x,-1.376,z);contact.rotation.x=-Math.PI/2;contact.castShadow=contact.receiveShadow=false;contact.name='Foot contact occlusion on isolation plinth';
 }
 // Real construction features sit within the rear service well and do not alter the baffle opening.
 const service=box(.67,.79,.034,.024,seam,0,-.60,-.782);service.name='Subflush amplifier service well';
 const plate=box(.618,.744,.020,.026,frontCoat,0,-.60,-.790);plate.name='Removable powder-coated amplifier plate';
 const snap=box(.137,.166,.018,.019,seam,.133,-.730,-.808);snap.name='Rounded IEC inlet surround';
 const rearSocket=m(new T.TorusGeometry(.087,.011,14,58),silver,-.142,-.59,-.806);rearSocket.name='Balanced input connector black steel flange';
 const socketCore=m(new T.CircleGeometry(.076,58),seam,-.142,-.59,-.811);socketCore.rotation.y=Math.PI;socketCore.name='Recessed input socket';
 for(const [x,y] of [[-.16,-.573],[-.124,-.573],[-.142,-.607]])m(new T.CircleGeometry(.010,18),silver,x,y,-.812).rotation.y=Math.PI;
 for(const x of [-.278,.278])for(const y of [-.275,-.924]){
  const cap=m(new T.CircleGeometry(.015,24),socket,x,y,-.808);cap.rotation.y=Math.PI;
  const slot=box(.014,.003,.001,.001,seam,x,y,-.809);slot.rotation.z=Math.PI*.25;
 }
 const cables=new T.Group();cables.name='Rear cable dressing (include only if desk affords clearance)';group.add(cables);
 const jack=box(.095,.086,.080,.021,rubber,.133,-.73,-.835);cables.add(jack);
 for(let i=0;i<5;i++){
  const collar=box(.057-i*.002,.055-i*.002,.013,.008,rubber,.133,-.733,-.887-i*.009);cables.add(collar);
 }
 const cordCurve=new T.CubicBezierCurve3(new T.Vector3(.133,-.733,-.920),new T.Vector3(.14,-.765,-1.158),new T.Vector3(.23,-1.315,-1.19),new T.Vector3(.63,-1.337,-1.66));
 const cord=m(new T.TubeGeometry(cordCurve,40,.014,10,false),rubber,0,0,0);cables.add(cord);
 cables.visible=false;
 function lathe(profile,material,y,z,name){
  const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(p[0],p[1])),96);
  const p=m(g,material,0,y,z);p.rotation.x=Math.PI/2;p.name=name;return p;
 }
 waveguide.side=T.DoubleSide;
 // Flared elliptical acoustic waveguide: broad horizontal dispersion with
 // progressively curved shoulder; central throat still round. Shape geometry
 // instead of uniformly stretching the small central diaphragm.
 const guideProfile=[[.233,-.012],[.233,.001],[.229,.008],[.224,.009],[.216,.007],[.201,.003],[.184,-.008],[.163,-.024],[.141,-.040],[.120,-.057],[.099,-.066],[.088,-.069],[.086,-.074]];
 const guide=lathe(guideProfile,waveguide,.78,.764,'Integrated elliptical precision tweeter waveguide');
 const gp=guide.geometry.attributes.position;
 for(let i=0;i<gp.count;i++){const x=gp.getX(i),z=gp.getZ(i),r=Math.hypot(x,z),t=clamp((r-.095)/(.233-.095),0,1),ease=t*t*(3-2*t);gp.setX(i,x*(1+.19*ease));}
 gp.needsUpdate=true;guide.geometry.computeVertexNormals();guide.geometry.computeBoundingSphere();
 lathe([[.095,-.072],[.091,-.065],[.088,-.063],[.087,-.071]],rubber,.78,.764,'Flush elastomer tweeter suspension');
 lathe([[.089,-.071],[.085,-.061],[.078,-.049],[.066,-.038],[.054,-.030],[.042,-.025],[.028,-.021],[.014,-.019],[.0001,-.0185]],clothDome,.78,.764,'Fine woven stationary soft dome');
 // True punched perforations in a protective tweeter screen; dark diaphragm
 // remains visible through it. No bitmap pattern, no fake white speaker button.
 const grilleShape=new T.Shape();grilleShape.absarc(0,0,.111,0,2*Math.PI);
 for(let row=-6;row<=6;row++)for(let col=-6;col<=6;col++){
  const x=(col+(row%2)*.5)*.0175,y=row*.0155;
  if(Math.hypot(x,y)>.099)continue;
  const aperture=new T.Path();aperture.absarc(x,y,.0058,0,Math.PI*2,true);grilleShape.holes.push(aperture);
 }
 const grilleMat=new T.MeshStandardMaterial({color:0x6d6250,roughness:.59,metalness:.49});materials.push(grilleMat);
 const grill=m(new T.ExtrudeGeometry(grilleShape,{depth:.004,bevelEnabled:false,curveSegments:8}),grilleMat,0,.78,.779);
 grill.name='Punched protective tweeter grille with genuine openings';
 const grilleRim=m(new T.TorusGeometry(.111,.006,12,64),waveguide,0,.78,.782);grilleRim.name='Protective grille mounting ring';
 for(const x of [-.208,.208]){
  const head=m(new T.CircleGeometry(.013,22),socket,x,.78,.773);head.name='Flush tweeter faceplate fastener';
 }
 let stack=null, roll=null, orientation=null, disposed=false, excursion=0, lastRms=0, rest=null;
 const rigAnchor=new T.Group();rigAnchor.position.set(0,-.23,.796);rigAnchor.scale.setScalar(6.85);group.add(rigAnchor);
 const ready=loader.loadAsync(rigFile).then(({scene})=>{
  if(disposed){scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose();});return false;}
  rigAnchor.add(scene);orientation=scene;
  scene.traverse(o=>{
   if(o.name.toLowerCase().includes('axial')&&!o.isMesh){stack=o;rest=o.position.clone();}
   if(!o.isMesh)return;
   const name=o.name.toLowerCase(), old=o.material;
   // Cartesian weave follows the cone surface physically instead of radial
   // lathe UVs that bunch all fibres into the dust-cap. PCM geometry is unaltered.
   if(name.includes('paper')&&o.geometry?.attributes?.uv){
    const uv=o.geometry.attributes.uv,pp=o.geometry.attributes.position;
    for(let i=0;i<pp.count;i++)uv.setXY(i,.5+pp.getX(i)/.1392,.5+pp.getZ(i)/.1392);
    uv.needsUpdate=true;
   }
   o.material=name.includes('cellulose')?cap:name.includes('paper')?paper:name.includes('elastomer')||name.includes('butyl')||name.includes('adhesive')?rubber:name.includes('oxide')?socket:name.includes('gasket')||name.includes('recess')?gasket:coated;
   old?.dispose?.();o.castShadow=o.receiveShadow=true;if(name.includes('butyl')&&o.morphTargetInfluences?.length)roll=o;
  });
  if(!stack||!roll)throw new Error('Separated driver stack and surround morph are required.');
  return true;
 }).catch(e=>{onError(e);return false;});
 function update(clip,index,mono,playing,dt=1/60,reduced=false){
  const v=playing&&!reduced?readMonitorMotion(clip,index,mono):{rms:0,pulse:0};lastRms=v.rms;
  statusMat.emissiveIntensity=playing?.34:.11;
  const next=.00075*v.pulse;
  excursion=reduced?0:excursion+(next-excursion)*(1-Math.exp(-clamp(Number(dt)||1/60,.003,.08)*48));
  if(Math.abs(excursion)<1e-7)excursion=0;
  if(stack)stack.position.copy(rest).y+=excursion; // exported Blender local +Z becomes glTF local +Y
  if(roll)roll.morphTargetInfluences[0]=excursion/.0012;
 }
 return {group,ready,update,setCableVisible(v){cables.visible=!!v;},inspect:()=>({rms:lastRms,axialMeters:excursion,rigged:!!(stack&&roll),driverTarget:[0,-.23,.796],normalizationHeight:2.75,webBaked:false,scannedMaterials:Object.keys(scannedMaps).filter(k=>scannedMaps[k]?.albedo?.isTexture)}),dispose(){disposed=true;group.removeFromParent();orientation?.traverse(o=>o.geometry?.dispose());geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
