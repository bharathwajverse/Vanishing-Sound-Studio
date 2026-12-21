/** Original unbranded matte industrial oscilloscope chassis. Its physical dial,
 * buttons and lamps mirror functional HTML controls and real selected output. */
import {SCOPE_GEOMETRY as G} from './precision-scope.mjs';
export function readScopeMeter(clip,index,mono,playing,volume=1){
 if(!playing||!clip?.L?.length||!clip.R?.length||!clip.M?.length)return {rms:0,peak:0};
 const n=clip.L.length,count=Math.min(480,n),gain=Math.max(0,Math.min(1,Number(volume)||0));let square=0,peak=0;
 for(let i=0;i<count;i++){const k=((Math.trunc(index)-i)%n+n)%n,l=mono?clip.M[k]:clip.L[k],r=mono?clip.M[k]:clip.R[k];square+=(l*l+r*r)*.5;peak=Math.max(peak,Math.abs(l),Math.abs(r));}
 return {rms:Math.sqrt(square/count)*gain,peak:peak*gain};
}
export function mountScopeHardware(T,RoundedBoxGeometry,panel){
 const make=(geom,mat,x,y,z,name)=>{const m=new T.Mesh(geom,mat);m.position.set(x,y,z);m.name=name;m.castShadow=m.receiveShadow=true;panel.add(m);return m;};
 const box=(w,h,d,r,mat,x,y,z,name)=>make(new RoundedBoxGeometry(w,h,d,4,r),mat,x,y,z,name);
 // Deterministic powder-coated microtexture, no image or invented branding.
 const rgba=new Uint8Array(64*64*4);let seed=9341;for(let i=0;i<rgba.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=118+(seed>>>28);rgba[i]=rgba[i+1]=rgba[i+2]=v;rgba[i+3]=255;}
 const grit=new T.DataTexture(rgba,64,64);grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.repeat.set(8,5);grit.needsUpdate=true;
 const matte=new T.MeshPhysicalMaterial({color:0x383a34,roughness:.76,metalness:.18,bumpMap:grit,bumpScale:.012,clearcoat:.06});
 const lip=new T.MeshPhysicalMaterial({color:0x66645b,roughness:.48,metalness:.54});
 const dark=new T.MeshStandardMaterial({color:0x101411,roughness:.82,metalness:.14});
 const strip=new T.MeshPhysicalMaterial({color:0x333630,roughness:.78,metalness:.14,bumpMap:grit,bumpScale:.007});
 const rubber=new T.MeshStandardMaterial({color:0x1b1e1a,roughness:.88,metalness:0});
 const brass=new T.MeshPhysicalMaterial({color:0x967d55,roughness:.41,metalness:.83});
 const brushed=new T.MeshPhysicalMaterial({color:0x777165,roughness:.48,metalness:.70});
 // A radial brushed metal cap, generated from concentric fine machining and
 // sparse angular anisotropy. The cap UVs remain centered on the dial axis.
 const dialPixels=new Uint8Array(128*128*4);for(let yy=0;yy<128;yy++)for(let xx=0;xx<128;xx++){
  const x=(xx-63.5)/63.5,y=(yy-63.5)/63.5,r=Math.hypot(x,y),a=Math.atan2(y,x),i=(yy*128+xx)*4;
  const grain=148+22*Math.cos(a*2+.5)+9*Math.sin(r*190)+5*Math.sin(r*371+a*.8)+5*Math.sin(a*33+r*60);
  dialPixels[i]=Math.round(grain*1.09);dialPixels[i+1]=Math.round(grain);dialPixels[i+2]=Math.round(grain*.85);dialPixels[i+3]=255;
 }
 const dialTexture=new T.DataTexture(dialPixels,128,128);dialTexture.colorSpace=T.SRGBColorSpace;dialTexture.magFilter=T.LinearFilter;dialTexture.minFilter=T.LinearMipmapLinearFilter;dialTexture.generateMipmaps=true;dialTexture.needsUpdate=true;
 const dialFace=new T.MeshPhysicalMaterial({map:dialTexture,color:0xdcd5c4,roughness:.43,metalness:.66,clearcoat:.12});
 const marker=new T.MeshBasicMaterial({color:0xdcd8c9});
 box(7.7,4.15,.66,.23,matte,0,.74,-.015,'Rounded matte diecast oscilloscope chassis');
 box(G.width+.19,G.height+.19,.095,.105,lip,G.x,G.y,.305,'Thin machined screen perimeter');
 box(G.width+.115,G.height+.115,.060,.075,dark,G.x,G.y,.351,'Recessed matte black glass surround');
 box(1.14,3.25,.095,.115,strip,3.065,.89,.329,'Inset control strip with tactile hardware');
 box(7.26,.035,.020,.009,dark,0,-.78,.333,'Base panel assembly seam');
 function cylinder(r1,r2,depth,mat,x,y,z,name,segments=48){const m=make(new T.CylinderGeometry(r1,r2,depth,segments),mat,x,y,z,name);m.rotation.x=Math.PI/2;return m;}
 function ring(r,t,mat,x,y,z,name){return make(new T.TorusGeometry(r,t,10,56),mat,x,y,z,name);}
 // A physically distinct knob with a single ridged band, bevel and pointer.
 cylinder(.437,.437,.078,dark,3.065,1.13,.409,'Dial recess');
 cylinder(.38,.42,.14,brass,3.065,1.13,.475,'Dial bronze chamfer');
 const knob=new T.Group();knob.name='Volume position indicator';knob.position.set(3.065,1.13,.548);panel.add(knob);
 const positions=[],indices=[],count=96;for(let i=0;i<count;i++){const a=i/count*Math.PI*2,r=i%2?.377:.393;positions.push(Math.cos(a)*r,Math.sin(a)*r,-.053,Math.cos(a)*r,Math.sin(a)*r,.053);const j=i*2,k=(i+1)%count*2;indices.push(j,k,j+1,k,k+1,j+1);}
 const bandGeom=new T.BufferGeometry();bandGeom.setAttribute('position',new T.Float32BufferAttribute(positions,3));bandGeom.setIndex(indices);bandGeom.computeVertexNormals();const band=new T.Mesh(bandGeom,brass);knob.add(band);
 const face=new T.Mesh(new T.CylinderGeometry(.359,.359,.066,64),dialFace);face.rotation.x=Math.PI/2;face.position.z=.055;knob.add(face);
 const dialMark=new T.Mesh(new RoundedBoxGeometry(.025,.12,.013,3,.007),marker);dialMark.position.set(0,.25,.095);knob.add(dialMark);
 // The two buttons are mechanical state mirrors; HTML buttons remain operable.
 const playBase=box(.43,.31,.055,.055,dark,2.79,.19,.404,'Play button recess'),monoBase=box(.43,.31,.055,.055,dark,3.34,.19,.404,'Mono button recess');
 const playMat=new T.MeshPhysicalMaterial({color:0xada28d,roughness:.57,metalness:.20});const monoMat=new T.MeshPhysicalMaterial({color:0x65645a,roughness:.65,metalness:.17});
 const playButton=box(.36,.25,.055,.048,playMat,2.79,.19,.44,'Play state button');const monoButton=box(.36,.25,.055,.048,monoMat,3.34,.19,.44,'Mono state button');
 const tri=new T.Shape();tri.moveTo(-.055,-.064);tri.lineTo(.075,0);tri.lineTo(-.055,.064);tri.closePath();const icon=make(new T.ShapeGeometry(tri),dark,2.79,.19,.478,'Play glyph');
 const monoDot=make(new T.CircleGeometry(.058,32),marker,3.34,.19,.478,'Mono glyph');
 const lamps=[],peakLamps=[];for(let row=0;row<2;row++)for(let i=0;i<4;i++){const x=2.73+i*.22,y=-.21-row*.20;ring(.049,.014,dark,x,y,.391,'Recessed meter lamp rim');const m=new T.MeshStandardMaterial({color:0x303b36,emissive:row?0xf1ab72:0x58e3b1,emissiveIntensity:0,roughness:.36});make(new T.CircleGeometry(.035,24),m,x,y,.405,'Actual selected-output '+(row?'peak':'RMS')+' lamp '+(i+1));(row?peakLamps:lamps).push(m);}
 const statusMat=new T.MeshStandardMaterial({color:0x3a453e,emissive:0x96efd3,emissiveIntensity:0,roughness:.35});ring(.059,.014,dark,3.065,2.13,.397,'Session indicator rim');make(new T.CircleGeometry(.041,32),statusMat,3.065,2.13,.414,'Playback state lamp');
 // Three recessed monitor connectors with metal sleeve, grounded collar and dark bore.
 const letterPaths=[[[0,1,0,0],[0,0,1,0]],[[0,0,0,1],[0,1,.72,1],[.72,1,1,.76],[1,.76,.72,.52],[.72,.52,0,.52],[.52,.52,1,0]],[[0,0,0,1],[0,1,.5,.48],[.5,.48,1,1],[1,1,1,0]]];
 function engravedLabel(x,y,letter){const pos=[],idx=[];for(const [x0,y0,x1,y1] of letterPaths[letter]){const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy),nx=-dy/len*.065,ny=dx/len*.065,n=pos.length/3;for(const [a,b] of [[x0+nx,y0+ny],[x0-nx,y0-ny],[x1-nx,y1-ny],[x1+nx,y1+ny]])pos.push((a-.5)*.112,(b-.5)*.158,0);idx.push(n,n+1,n+2,n,n+2,n+3);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();make(g,marker,x,y,.347,'Engraved '+['L','R','M'][letter]+' socket label');}
 for(const [i,x] of [-2.45,-.60,1.25].entries()){
  box(.66,.42,.048,.11,dark,x,-1.055,.341,'Recessed connector well');ring(.157,.044,brass,x,-1.055,.398,'Threaded connector metal collar');ring(.094,.027,brushed,x,-1.055,.416,'Inner jack sleeve');make(new T.CircleGeometry(.066,40),dark,x,-1.055,.420,'Recessed dark connector bore');
  ring(.035,.012,brass,x,-1.055,.425,'Inset center contact ring');
  for(const sx of [-.245,.245]){make(new T.CircleGeometry(.024,16),brushed,x+sx,-1.055,.372,'Recessed jack screw head');box(.028,.006,.005,.002,dark,x+sx,-1.055,.377,'Machined screw slot');}
  engravedLabel(x-.48,-1.055,i);
 }
 for(const x of [-2.84,2.84])box(.76,.17,.58,.073,rubber,x,-1.445,-.053,'Loaded rubber instrument foot');
 let latest={rms:0,peak:0},meterRms=0,meterPeak=0,wasPlaying=false;function update(clip,index,mono,playing,volume,dt=1/60){latest=readScopeMeter(clip,index,mono,playing,volume);if(!playing||latest.rms<1e-8)meterRms=0;else if(!wasPlaying)meterRms=latest.rms;else meterRms+=(latest.rms-meterRms)*(1-Math.exp(-Math.min(.1,Math.max(.003,dt))/(latest.rms>meterRms?.035:.10)));meterPeak=!playing||latest.peak<1e-8?0:Math.max(latest.peak,meterPeak*Math.exp(-Math.min(.1,Math.max(.003,dt))/.10));wasPlaying=playing;knob.rotation.z=(.83-1.66*Math.max(0,Math.min(1,Number(volume)||0)))*Math.PI;playMat.color.setHex(playing?0xa7cab8:0xada28d);monoMat.color.setHex(mono?0x9ebbac:0x65645a);statusMat.emissiveIntensity=playing?1.25:0;for(let i=0;i<4;i++){lamps[i].emissiveIntensity=playing&&meterRms>[.015,.035,.07,.13][i]?1.35:0;lamps[i].color.setHex(lamps[i].emissiveIntensity?0x8ce7bf:0x303b36);peakLamps[i].emissiveIntensity=playing&&meterPeak>[.025,.06,.12,.20][i]?1.25:0;peakLamps[i].color.setHex(peakLamps[i].emissiveIntensity?0xefbe8f:0x3b332b);}}
 return {update,inspect:()=>({...latest,meterRms,meterPeak,playing:wasPlaying,lamps:lamps.map(l=>l.emissiveIntensity),peakLamps:peakLamps.map(l=>l.emissiveIntensity)}),dispose(){grit.dispose();dialTexture.dispose();}};
}
