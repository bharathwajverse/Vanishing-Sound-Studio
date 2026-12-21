import {WINDOW_SAMPLES,scopeGrid,CHANNEL_COLORS,SCOPE_SIZE,SCOPE_GEOMETRY} from './precision-scope.mjs';

const clamp01=x=>Math.max(0,Math.min(1,x));
export const smooth=(a,b,x)=>{const u=clamp01((x-a)/(b-a));return u*u*(3-2*u);};
const colors=CHANNEL_COLORS.slice(0,2);
const channels=['L','R'];
// Exact coordinate mapping to the inset physical glass.
export function tracePoint(channel,i,value,compact=false){
 const u=i/(WINDOW_SAMPLES-1),grid=scopeGrid(compact);
 return [SCOPE_GEOMETRY.x+(grid.left+(grid.right-grid.left)*u-SCOPE_SIZE.width*.5)*SCOPE_GEOMETRY.width/SCOPE_SIZE.width,SCOPE_GEOMETRY.y+(SCOPE_SIZE.height*.5-grid.lanes[channel]+grid.amp*value)*SCOPE_GEOMETRY.height/SCOPE_SIZE.height,SCOPE_GEOMETRY.bridgeZ];
}
export function bridgeOpacity(p){return smooth(.22,.32,p)*(1-smooth(.46,.59,p));}
export function mountSampleBridge(T,scene,object,panel,getRig=()=>object){
 const lines=colors.map((color,i)=>{
   const geometry=new T.BufferGeometry();
   const coordinates=new Float32Array(WINDOW_SAMPLES*3);
   geometry.setAttribute('position',new T.BufferAttribute(coordinates,3).setUsage(T.DynamicDrawUsage));
   const material=new T.LineBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
   const line=new T.Line(geometry,material);
   line.name=channels[i]+' – aligned PCM sample bridge';
   line.frustumCulled=false;line.visible=false;scene.add(line);
   return line;
 });
 // A small marker follows a material point on the actual dustcap, not an
 // approximate floating object coordinate. Its paired successors are the exact
 // newest PCM vertex of each stream and dissolve onto the same screen cursor.
 const dotGeometry=new T.SphereGeometry(.023,12,8);
 const makeDot=(color,name)=>{const dot=new T.Mesh(dotGeometry,new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));dot.name=name;dot.visible=false;scene.add(dot);return dot;};
 const landmark=makeDot('#e6e7de','Tracked physical dustcap landmark');
 const dots=colors.map((c,i)=>makeDot(c,channels[i]+' actual current sample marker'));
 // Explicit strips, not glows or shadow halos: a controlled width ensures the
 // signal paths remain legible across cameras on WebGL's 1px-line platforms.
 const ribbons=colors.map((c,i)=>{
  const geometry=new T.BufferGeometry(),arr=new Float32Array(WINDOW_SAMPLES*2*3),indices=[];
  for(let k=0;k<WINDOW_SAMPLES-1;k++){const n=k*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}
  geometry.setAttribute('position',new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage));geometry.setIndex(indices);
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));mesh.name=channels[i]+' measured PCM route';mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);return mesh;
 });
 let dustcap=null,localPoint=null;
 function physicalAnchor(out){
  if(!dustcap){getRig()?.traverse(node=>{if(!dustcap&&node.isMesh&&/cellulose.*dustcap/i.test(node.name))dustcap=node;});if(dustcap?.geometry){dustcap.geometry.computeBoundingBox();const box=dustcap.geometry.boundingBox;localPoint=new T.Vector3((box.min.x+box.max.x)*.5,box.max.y+.0007,(box.min.z+box.max.z)*.5);}}
  if(dustcap&&localPoint){dustcap.updateWorldMatrix(true,false);return out.copy(localPoint).applyMatrix4(dustcap.matrixWorld);}
  return out.set(0,-.23,.65).applyMatrix4(object.matrixWorld);
 }
 function updateRibbon(line,mesh,compact){
  const lineAttr=line.geometry.attributes.position,attr=mesh.geometry.attributes.position,half=compact?.021:.014;
  for(let k=0;k<WINDOW_SAMPLES;k++){
   const i0=Math.max(0,k-1),i1=Math.min(WINDOW_SAMPLES-1,k+1),dx=lineAttr.getX(i1)-lineAttr.getX(i0),dy=lineAttr.getY(i1)-lineAttr.getY(i0),length=Math.hypot(dx,dy)||1,nx=-dy/length*half,ny=dx/length*half;
   const x=lineAttr.getX(k),y=lineAttr.getY(k),z=lineAttr.getZ(k);attr.setXYZ(k*2,x+nx,y+ny,z);attr.setXYZ(k*2+1,x-nx,y-ny,z);
  }attr.needsUpdate=true;
 }
 const anchor=new T.Vector3(), origin=new T.Vector3(), end=new T.Vector3(), point=new T.Vector3(), axis=new T.Vector3();
 const n=WINDOW_SAMPLES;
 let lastClip=null,lastIndex=null,lastProgress=null,lastTransform='',lastCompact=null,lastAnchor=new T.Vector3(Infinity,Infinity,Infinity);
 function update(clip,index,p,{reduced=false,compact=false}={}){
   const opacity=reduced?0:bridgeOpacity(p);
   object.updateWorldMatrix(true,false);physicalAnchor(anchor);
   const landmarkOpacity=reduced?0:smooth(.04,.16,p)*(1-smooth(.24,.36,p));
   landmark.visible=landmarkOpacity>.002;landmark.material.opacity=landmarkOpacity*.90;landmark.position.copy(anchor);
   if(!clip?.L?.length||!clip?.R?.length||opacity<.002){[...lines,...ribbons,...dots].forEach(l=>l.visible=false);return;}
   // The starting anchor is the right edge of the physical woofer, just ahead of the baffle.
   // The final locus is the precise pixel-to-world projection used by the instrument.
   object.updateWorldMatrix(true,false);panel.updateWorldMatrix(true,false);
   const transformKey=panel.matrixWorld.elements.join(',');
   const morph=smooth(.30,.53,p), unspool=smooth(.22,.43,p);
   const changed=lastClip!==clip||lastIndex!==index||lastProgress!==p||lastTransform!==transformKey||lastCompact!==compact||anchor.distanceToSquared(lastAnchor)>1e-12;
   lastClip=clip;lastIndex=index;lastProgress=p;lastTransform=transformKey;lastCompact=compact;lastAnchor.copy(anchor);
   lines.forEach((line,ch)=>{
     line.visible=true;line.material.opacity=.18*opacity;
     const ribbon=ribbons[ch],dot=dots[ch];ribbon.visible=true;ribbon.material.opacity=.79*opacity;dot.visible=true;dot.material.opacity=.96*opacity;dot.scale.setScalar(1+.5*morph);
     if(!changed)return;
     const attr=line.geometry.attributes.position,data=clip[channels[ch]],length=data.length;
     const start=(((Math.trunc(index)||0)-n+1)%length+length)%length;
     // Both paths initially emerge from the same physical point. Their amplitudes and folding
     // into the screen are not simulated ripples: each vertex is the matching PCM sample.
     origin.copy(anchor);
     origin.y+=(ch===0?.075:-.075)*unspool;
     end.set(...tracePoint(ch,n-1,0,compact)).applyMatrix4(panel.matrixWorld);
     axis.subVectors(end,origin);
     for(let i=0,j=start;i<n;i++,j=(j+1)%length){
       const u=i/(n-1),value=data[j];
       // Extend only as much as the current camera journey warrants. Preserve sample identity
       // under scroll reversal: the geometry depends on progress and sample index only.
       point.copy(origin).addScaledVector(axis,(.14+.69*unspool)*u);
       point.y+=value*.37*unspool;
       const [tx,ty,tz]=tracePoint(ch,i,value,compact);
       end.set(tx,ty,tz).applyMatrix4(panel.matrixWorld);
       point.lerp(end,morph);
       attr.setXYZ(i,point.x,point.y,point.z);
     }
     attr.needsUpdate=true;updateRibbon(line,ribbon,compact);dot.position.set(attr.getX(n-1),attr.getY(n-1),attr.getZ(n-1));
   });
 }
 return {update,dispose(){for(const line of [...lines,...ribbons]){line.removeFromParent();line.geometry.dispose();line.material.dispose();}for(const dot of [landmark,...dots]){dot.removeFromParent();dot.material.dispose();}dotGeometry.dispose();}};
}
