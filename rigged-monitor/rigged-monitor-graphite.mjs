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
function packTextures(T,spec){
 const n=256, size=n*n, f=new Float32Array(size);
 const rng=(x,y)=>(((Math.imul(x+37,1836311903)^Math.imul(y+13,2971215073))>>>0)%2048)/2047-.5;
 const isFibre=spec.kind==='fibre', isGrain=spec.kind==='grain', isFabric=spec.kind==='fabric';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n*2*Math.PI,v=y/n*2*Math.PI;
  const warped=u+.17*Math.sin(v*2)+.07*Math.sin(v*5+u*3)+.033*Math.sin(v*11-u*2);
  const shape=isFibre?(.32*rng(x,Math.floor(y/2))+.19*rng(Math.floor(x/2),y)):
        isGrain?(Math.sin(5*warped+.48*Math.sin(warped*3))*.27+Math.sin(13*warped+.65*Math.sin(v*4))*.10+Math.sin(31*warped)*.025):
        isFabric?(.24*Math.sin(89*u)*Math.sin(89*v)):.08*Math.sin(71*u+7*v);
  f[y*n+x]=shape+rng(x,y)*.46;
 }
 const bytes=()=>new Uint8Array(size*4), col=bytes(), rough=bytes(), normal=bytes();
 const val=(x,y)=>f[((y+n)%n)*n+(x+n)%n], pix=x=>Math.round(clamp(x,0,255));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,h=val(x,y), dx=(val(x+1,y)-val(x-1,y))*spec.grit, dy=(val(x,y+1)-val(x,y-1))*spec.grit, reciprocal=1/Math.hypot(dx,dy,1);
  for(let c=0;c<3;c++){col[i+c]=pix(spec.tint[c]*(1+h*spec.detail));rough[i+c]=pix(255*(spec.rough+h*.06));}
  normal[i]=pix(127.5*(1-dx*reciprocal));normal[i+1]=pix(127.5*(1-dy*reciprocal));normal[i+2]=pix(127.5*(1+reciprocal));col[i+3]=rough[i+3]=normal[i+3]=255;
 }
 return [col,rough,normal].map((arr,i)=>{
  const t=new T.DataTexture(arr,n,n);
  t.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  return t;
 });
}
// Scans are optional explicit caller-owned Three textures. No reference product assets.
export function mountRiggedMonitor({T,loader=new GLTFLoader(),onError=()=>{},scannedMaps={}}){
 const group=new T.Group();group.name='Unbranded graphite cast monitor (180 mm)';
 const textures=[], geometries=[], materials=[];
 const make=(spec, metalness=0, mapKey='')=>{const [map,roughnessMap,normalMap]=packTextures(T,spec);textures.push(map,roughnessMap,normalMap);const m=new T.MeshPhysicalMaterial({map,roughnessMap,normalMap,roughness:1,metalness,specularIntensity:metalness?.5:.25,normalScale:new T.Vector2(.25,.25)});const scan=scannedMaps[mapKey];if(scan){if(scan.albedo?.isTexture)m.map=scan.albedo;if(scan.normal?.isTexture){m.normalMap=scan.normal;m.normalScale.set(scan.normalStrength??.20,scan.normalStrength??.20);}if(scan.roughness?.isTexture)m.roughnessMap=scan.roughness;m.needsUpdate=true;}materials.push(m);return m;};
 const rubber=make({kind:'grit',tint:[39,40,39],rough:.76,grit:.17,detail:.14});
 const paper=make({kind:'fibre',tint:[68,63,58],rough:.91,grit:.18,detail:.13},0,'paper');
 const cap=make({kind:'fibre',tint:[49,49,48],rough:.94,grit:.15,detail:.10});
 const coated=make({kind:'grit',tint:[41,43,42],rough:.78,grit:.18,detail:.12},0,'coating');
 const socket=make({kind:'grit',tint:[62,64,61],rough:.54,grit:.10,detail:.11},.62);
 const gasket=make({kind:'fabric',tint:[23,24,23],rough:.97,grit:.26,detail:.19},0,'cloth');
 const graphite=make({kind:'grit',tint:[53,55,56],rough:.68,grit:.12,detail:.085},.13);
 const frontCoat=make({kind:'grit',tint:[43,45,45],rough:.84,grit:.10,detail:.10});
 const seam=make({kind:'grit',tint:[25,26,26],rough:.89,grit:.10,detail:.085});
 const waveguide=make({kind:'grit',tint:[43,45,45],rough:.80,grit:.095,detail:.085});
 const clothDome=gasket.clone();clothDome.color.setScalar(.54);materials.push(clothDome);
 const silver=new T.MeshPhysicalMaterial({color:0x3f4445,roughness:.61,metalness:.69});materials.push(silver);
 for(const [name,m] of Object.entries({rubber,paper,cap,coated,socket,gasket,graphite,frontCoat,seam,waveguide,clothDome,silver}))m.name='GraphiteMonitor-'+name;
 const m=(g,mat,x,y,z)=>{geometries.push(g);const q=new T.Mesh(g,mat);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;group.add(q);return q;};
 const box=(w,h,d,r,mat,x,y,z)=>m(new RoundedBoxGeometry(w,h,d,5,r),mat,x,y,z);
 // Non-copy industrial enclosure: a broad graphite casting tapering towards a recess-mounted service back.
 function shellGeometry(){
  const profile=[
   [.683,1.218,.15,-.770],[.726,1.255,.167,-.748],[.762,1.294,.151,-.673],
   [.783,1.312,.137,-.564],[.806,1.325,.134,.370],[.806,1.325,.134,.565],
   [.799,1.318,.133,.644],[.780,1.299,.123,.697],[.753,1.278,.115,.732],
   [.733,1.257,.109,.748],[.721,1.242,.106,.743],[.720,1.240,.100,.721],
   [.721,1.241,.101,.670],[.670,1.205,.139,-.752],[.683,1.218,.15,-.770]];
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
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();return g;
 }
 graphite.side=T.DoubleSide;
 const sleeve=m(shellGeometry(),graphite,0,.05,0);sleeve.name='Ribless continuous graphite casting, eased radius and rear taper';
 box(1.34,2.39,.06,.065,frontCoat,0,.05,-.745).name='Recessed amplifier back cover graphite';
 box(1.385,2.46,.22,.050,gasket,0,.05,-.544).name='Acoustically opaque internal liner';
 const face=new T.Shape(), w=.734,h=1.261,r=.112;
 function round(path,x,y,w,h,r){
  path.moveTo(x-w+r,y-h);path.lineTo(x+w-r,y-h);path.quadraticCurveTo(x+w,y-h,x+w,y-h+r);path.lineTo(x+w,y+h-r);path.quadraticCurveTo(x+w,y+h,x+w-r,y+h);path.lineTo(x-w+r,y+h);path.quadraticCurveTo(x-w,y+h,x-w,y+h-r);path.lineTo(x-w,y-h+r);path.quadraticCurveTo(x-w,y-h,x-w+r,y-h);
 }
 round(face,0,0,w,h,r);
 for(const [y,radius] of [[-.28,.552],[.73,.223]]){const hole=new T.Path();hole.absarc(0,y,radius,0,Math.PI*2,true);face.holes.push(hole);}
 const portSlot=new T.Path();round(portSlot,0,-1.095,.235,.046,.035);face.holes.push(portSlot);
 const front=m(new T.ExtrudeGeometry(face,{depth:.047,bevelEnabled:true,bevelThickness:.009,bevelSize:.009,bevelSegments:4,curveSegments:42}),frontCoat,0,.05,.715);front.name='Stationary integrated graphite baffle; actual woofer, waveguide and slot bores';
 // Low slot extends into a real black-lined throat; no painted black circle pasted onto the face.
 box(.467,.019,.137,.009,seam,0,-1.010,.681).name='Reflex duct roof and softened entry';
 box(.467,.019,.137,.009,seam,0,-1.080,.681).name='Reflex duct floor and softened entry';
 box(.462,.087,.013,.006,seam,0,-1.045,.602).name='Deep dark terminating port labyrinth';
 for(const x of [-.55,.55])for(const z of [-.52,.48]){
  box(.17,.030,.182,.022,socket,x,-1.294,z).name='Isolation foot cast capture plate';
  box(.145,.066,.162,.023,rubber,x,-1.342,z).name='Loaded elastomer isolation pad';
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
 lathe([[.233,-.010],[.233,.001],[.229,.008],[.224,.009],[.216,.007],[.201,.003],[.184,-.008],[.163,-.024],[.141,-.040],[.120,-.057],[.099,-.066],[.088,-.069],[.086,-.074]],waveguide,.78,.764,'Integrated wide paired-radius stationary tweeter waveguide');
 lathe([[.095,-.072],[.091,-.065],[.088,-.063],[.087,-.071]],rubber,.78,.764,'Flush elastomer tweeter suspension');
 lathe([[.089,-.071],[.085,-.061],[.078,-.049],[.066,-.038],[.054,-.030],[.042,-.025],[.028,-.021],[.014,-.019],[.0001,-.0185]],clothDome,.78,.764,'Fine woven stationary soft dome');
 let stack=null, roll=null, orientation=null, disposed=false, excursion=0, lastRms=0, rest=null;
 const rigAnchor=new T.Group();rigAnchor.position.set(0,-.23,.796);rigAnchor.scale.setScalar(6.85);group.add(rigAnchor);
 const ready=loader.loadAsync(rigFile).then(({scene})=>{
  if(disposed){scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose();});return false;}
  rigAnchor.add(scene);orientation=scene;
  scene.traverse(o=>{
   if(o.name.toLowerCase().includes('axial')&&!o.isMesh){stack=o;rest=o.position.clone();}
   if(!o.isMesh)return;
   const name=o.name.toLowerCase(), old=o.material;
   o.material=name.includes('cellulose')?cap:name.includes('paper')?paper:name.includes('elastomer')||name.includes('butyl')||name.includes('adhesive')?rubber:name.includes('oxide')?socket:name.includes('gasket')||name.includes('recess')?gasket:coated;
   old?.dispose?.();o.castShadow=o.receiveShadow=true;if(name.includes('butyl')&&o.morphTargetInfluences?.length)roll=o;
  });
  if(!stack||!roll)throw new Error('Separated driver stack and surround morph are required.');
  return true;
 }).catch(e=>{onError(e);return false;});
 function update(clip,index,mono,playing,dt=1/60,reduced=false){
  const v=playing&&!reduced?readMonitorMotion(clip,index,mono):{rms:0,pulse:0};lastRms=v.rms;
  const next=.00075*v.pulse;
  excursion=reduced?0:excursion+(next-excursion)*(1-Math.exp(-clamp(Number(dt)||1/60,.003,.08)*48));
  if(Math.abs(excursion)<1e-7)excursion=0;
  if(stack)stack.position.copy(rest).y+=excursion; // exported Blender local +Z becomes glTF local +Y
  if(roll)roll.morphTargetInfluences[0]=excursion/.0012;
 }
 return {group,ready,update,setCableVisible(v){cables.visible=!!v;},inspect:()=>({rms:lastRms,axialMeters:excursion,rigged:!!(stack&&roll),driverTarget:[0,-.23,.796],normalizationHeight:2.75,webBaked:false,scannedMaterials:Object.keys(scannedMaps).filter(k=>scannedMaps[k]?.albedo?.isTexture)}),dispose(){disposed=true;group.removeFromParent();orientation?.traverse(o=>o.geometry?.dispose());geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
