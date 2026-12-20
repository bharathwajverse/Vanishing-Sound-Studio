// Original dimensionless driver; Visaton AL170 proportions and Eminence fibre/paper construction.
export function addRealisticDriver(T,{radius=1}={}){
 const group=new T.Group(), diaphragm=new T.Group(), fixed=new T.Group();
 group.add(fixed,diaphragm);group.scale.setScalar(radius);
 const mats=[],geoms=[],textures=[];
 function grain(n,seed,contrast,fibre,base=136){
  const data=new Uint8Array(n*n*4), rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const index=4*(y*n+x), p=(rnd()-.5)*contrast, f=Math.sin(x*.28+y*1.19+3*Math.sin(x*.05-y*.08));
   data[index]=data[index+1]=data[index+2]=Math.round(base+p+f*fibre);data[index+3]=255;
  }
  const t=new T.DataTexture(data,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  textures.push(t);return t;
 }
 const paper=grain(512,24741,51,22), metal=grain(256,952,25,3), rubber=grain(256,414,19,2);
 const paperRough=grain(512,24741,24,4,234), paperAlbedo=grain(512,24741,15,5,231), capGrain=grain(512,74153,35,6);
 paperAlbedo.colorSpace=T.SRGBColorSpace;
 const mat=(opts)=>{const m=new T.MeshPhysicalMaterial(opts);mats.push(m);return m;};
 const cast=mat({color:0x25282a,roughness:.58,metalness:.63,bumpMap:metal,bumpScale:.009});
 const edge=mat({color:0x3b3833,roughness:.41,metalness:.74,bumpMap:metal,bumpScale:.004});
 const fiber=mat({color:0x424446,roughness:1,metalness:0,bumpMap:paper,bumpScale:.0075,roughnessMap:paperRough,map:paperAlbedo,specularIntensity:.22,sheen:.10,sheenColor:0x414343,sheenRoughness:.95});
 const cap=mat({color:0x353637,roughness:.94,metalness:0,bumpMap:capGrain,bumpScale:.0045,specularIntensity:.17});
 const butyl=mat({color:0x2d3032,roughness:.82,bumpMap:rubber,bumpScale:.005,specularIntensity:.30,clearcoat:.025,clearcoatRoughness:.82});
 const dark=mat({color:0x100f0e,roughness:.88}), steel=mat({color:0x53514d,metalness:.75,roughness:.42});
 function mesh(g,m,p){const a=new T.Mesh(g,m);geoms.push(g);p.add(a);return a;}
 function profile(points,m,p){const g=new T.LatheGeometry(points.map(a=>new T.Vector2(...a)),128);const o=mesh(g,m,p);o.rotation.x=Math.PI/2;return o;}
 profile([[1,-.15],[1,-.048],[.996,-.029],[.983,-.017],[.951,-.006],[.924,-.006],[.918,-.014],[.918,-.041],[.911,-.052],[.84,-.055],[.84,-.15],[1,-.15]],cast,fixed);
 profile([[.985,-.02],[.978,-.012],[.94,-.002],[.927,-.006],[.928,-.02]],edge,fixed);
 profile([[.9,-.043],[.872,-.059],[.841,-.059],[.827,-.07]],dark,fixed);
 const curve=Array.from({length:25},(_,i)=>{const u=i/24;return [.777+.124*u,-.049+.064*Math.sin(u*Math.PI)**.91+.009*u];});
 const roll=profile(curve.reverse(),butyl,fixed);
 const rest=roll.geometry.attributes.position.array.slice();
 profile([[.78,-.045],[.771,-.051],[.735,-.072],[.69,-.102],[.62,-.152],[.55,-.204],[.47,-.254],[.40,-.293],[.335,-.325],[.28,-.349],[.216,-.367],[.17,-.372],[.001,-.375]],fiber,diaphragm);
 profile([[.207,-.369],[.199,-.355],[.182,-.342],[.16,-.326],[.129,-.310],[.09,-.299],[.045,-.293],[0,-.291]],cap,diaphragm);
 profile([[.216,-.368],[.209,-.361],[.199,-.36],[.194,-.367]],butyl,diaphragm);
 for(let i=0;i<6;i++){
  const theta=2*Math.PI*i/6+.27, x=.958*Math.cos(theta), y=.958*Math.sin(theta);
  const at=(a,z)=>{a.rotation.x=Math.PI/2;a.position.set(x,y,z);return a;};
  at(mesh(new T.CylinderGeometry(.030,.028,.010,28),dark,fixed),.0);
  at(mesh(new T.CylinderGeometry(.021,.024,.011,32),steel,fixed),.003);
  const socket=at(mesh(new T.CylinderGeometry(.010,.010,.001,6),dark,fixed),.009);socket.rotateY(theta);
 }
 let bass=0, displacement=0;
 function update(sample=0,dt=1/60,motion=true){
  const h=Math.max(.001,Math.min(.08,Number.isFinite(dt)?dt:1/60));
  const input=Number.isFinite(sample)?Math.max(-1,Math.min(1,sample)):0;
  bass+=((motion?input:0)-bass)*(1-Math.exp(-h*38));
  const z=motion?.035*bass:0;
  if(Math.abs(z-displacement)<.00002)return;
  displacement=z;diaphragm.position.z=z;
  const a=roll.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   const k=i*3, r=Math.hypot(rest[k],rest[k+2]), u=Math.max(0,Math.min(1,(.901-r)/.124));
   a.array[k+1]=rest[k+1]+z*u*u*(3-2*u);
  }
  a.needsUpdate=true;roll.geometry.computeVertexNormals();
 }
 return {group,update,inspect:()=>({axialDisplacement:displacement,outerRadius:radius}),dispose(){group.removeFromParent();geoms.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}

