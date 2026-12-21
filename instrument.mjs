/**
 * V72 instrument: independent physically modeled geometry, original deterministic
 * procedural surfaces, actual reactive channel values. No photograph or remote asset.
 * local size 1.15 x .72 x .26, front +Z, floor Y=0.
 */
export function createInstrument(T,{createPhotoScope=null}={}){
 const group=new T.Group();group.name='V72 continuous-signal analyser';
 const meshes=[],textures=[],materials=[];
 const mat=(opts,kind='physical')=>{let m=kind==='basic'?new T.MeshBasicMaterial(opts):kind==='standard'?new T.MeshStandardMaterial(opts):new T.MeshPhysicalMaterial(opts);materials.push(m);return m;};
 function mesh(g,m,x=0,y=0,z=0,name='',cast=true){const o=new T.Mesh(g,m);o.name=name;o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;group.add(o);meshes.push(o);return o}
 const roundShape=(w,h,r)=>{let s=new T.Shape(),x=-w/2,y=-h/2;r=Math.min(r,w*.49,h*.49);s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 function box(w,h,d,r,m,x,y,z,name,bevel=.005){let s=roundShape(w-2*bevel,h-2*bevel,Math.max(.001,r-bevel));let geo=new T.ExtrudeGeometry(s,{depth:Math.max(.0001,d-2*bevel),bevelEnabled:bevel>0,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:9});geo.translate(0,0,-(d-2*bevel)/2);geo.computeVertexNormals();return mesh(geo,m,x,y,z,name)}
 function bezel(w,h,iw,ih,r,ir,d,m,x,y,z,name){let s=roundShape(w,h,r),hole=roundShape(iw,ih,ir);s.holes.push(new T.Path(hole.getPoints(12).reverse()));let geo=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:2,steps:1,curveSegments:8});geo.translate(0,0,-d/2);return mesh(geo,m,x,y,z,name)}
 const N=128, nrm=new Uint8Array(N*N*4),rg=new Uint8Array(N*N*4),al=new Uint8Array(N*N*4),height=new Float32Array(N*N);
 let seed=173;for(let i=0;i<height.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;height[i]=(seed>>>16)/65535}
 const v=(x,y)=>height[((y+N)%N)*N+(x+N)%N],byte=(x)=>Math.max(0,Math.min(255,Math.round(x)));
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let i=(y*N+x)*4,h=v(x,y),dx=.19*(v(x+1,y)-v(x-1,y)),dy=.19*(v(x,y+1)-v(x,y-1)),l=1/Math.hypot(dx,dy,1);nrm[i]=byte((1-dx*l)*127.5);nrm[i+1]=byte((1-dy*l)*127.5);nrm[i+2]=byte((1+l)*127.5);nrm[i+3]=255;rg[i]=rg[i+1]=rg[i+2]=byte(160+58*h);rg[i+3]=255;al[i]=byte(183+20*h);al[i+1]=byte(185+20*h);al[i+2]=byte(173+20*h);al[i+3]=255}
 function tiled(a,srgb=false,reps=27){const t=new T.DataTexture(a,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(reps,reps);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;textures.push(t);return t}
 const grainNormal=tiled(nrm,false,22),grainRough=tiled(rg,false,22),grainColor=tiled(al,true,20);
 const shell=mat({color:0x23251f,map:grainColor,normalMap:grainNormal,normalScale:new T.Vector2(.28,.28),roughnessMap:grainRough,roughness:.91,metalness:.14,clearcoat:.05,clearcoatRoughness:.75});
 const front=mat({color:0x33352c,map:grainColor,normalMap:grainNormal,normalScale:new T.Vector2(.22,.22),roughnessMap:grainRough,roughness:.79,metalness:.18,clearcoat:.06});
 const bevelMat=mat({color:0x48463b,roughness:.55,metalness:.56});
 const black=mat({color:0x101512,roughness:.77,metalness:.12});
 const rubber=mat({color:0x121411,roughness:.92,metalness:0});
 const brass=mat({color:0x72563d,metalness:.78,roughness:.44,clearcoat:.07});
 const steel=mat({color:0x5d594e,metalness:.79,roughness:.51});
 const darkBrass=mat({color:0x4c3f30,metalness:.75,roughness:.58});
 const contact=mat({color:0x141611,roughness:.92,metalness:.08});
 // Fully modeled outer chassis and faceplate with physically distinct bevels.
 box(1.15,.678,.26,.045,shell,0,.378,-.005,'Rounded powder-coated aluminium enclosure',.013);
 box(1.125,.65,.025,.040,front,0,.378,.135,'Fine-grain removable front plate',.006);
 box(1.108,.125,.016,.018,shell,0,.118,.155,'Lower connector fascia',.004);
 box(1.086,.002,.003,.001,black,0,.186,.166,'Fascia separation seam',0);
 // Deep, open-frame viewing aperture. Separate metallic edge, darker inner gasket, actual glass plane.
 const sx=-.145,sy=.444,sw=.82,sh=.43;
 bezel(.840,.450,.826,.432,.024,.013,.006,bevelMat,sx,sy,.152,'Machined screen lip');
 bezel(.831,.438,.802,.405,.018,.014,.012,rubber,sx,sy,.161,'Recessed screen gasket');
 box(.802,.407,.010,.016,black,sx,sy,.155,'Recessed screen tube body',.002);
 const canvas=document.createElement('canvas');canvas.width=createPhotoScope?900:1024;canvas.height=createPhotoScope?456:520;const ctx=canvas.getContext('2d',{alpha:false});if(createPhotoScope)ctx.scale(2,2);const linkedScope=createPhotoScope?.(ctx);let exact=false,previousArgs=null;
 const screenTexture=new T.CanvasTexture(canvas);screenTexture.colorSpace=T.SRGBColorSpace;screenTexture.minFilter=T.LinearFilter;screenTexture.magFilter=T.LinearFilter;screenTexture.generateMipmaps=false;textures.push(screenTexture);
 const screenMat=mat({map:screenTexture,toneMapped:false},'basic');
 mesh(new T.PlaneGeometry(.794,.399),screenMat,sx,sy,.166,'Live OLED audio-reactive display',false);
 // Clearcoat and low-opacity glass with subtle Fresnel glare. No heavy flat reflection over signals.
 const glass=mat({color:0x203c31,transparent:true,opacity:.07,roughness:.12,metalness:.06,clearcoat:1,clearcoatRoughness:.08,depthWrite:false});
 mesh(new T.PlaneGeometry(.798,.403),glass,sx,sy,.168,'Protective optical glass',false).renderOrder=2;
 // A shallow recessed control bay and perimeter seam.
 box(.228,.464,.012,.027,black,.434,.439,.152,'Recessed control panel seal',.003);
 box(.221,.457,.014,.025,front,.434,.439,.160,'Fine-grain control panel insert',.003);
 function cyl(r1,r2,d,m,x,y,z,name,seg=64){const o=mesh(new T.CylinderGeometry(r1,r2,d,seg,1,false),m,x,y,z,name);o.rotation.x=Math.PI/2;return o}
 function lathe(profile,m,x,y,z,name,seg=72){const o=mesh(new T.LatheGeometry(profile.map(([r,a])=>new T.Vector2(r,a)),seg),m,x,y,z,name);o.rotation.x=Math.PI/2;return o}
 function screw(x,y,z,r=.007){cyl(r,r,.003,steel,x,y,z,'Recessed Torx fastener',20);for(let j=0;j<3;j++){const b=box(r*1.25,.0015,.0015,.0004,black,x,y,z+.0026,'Dark engraved drive slot',0);b.rotation.z=j*Math.PI/3}}
 // Main bronze radial-machined dial with actual depth, machine-cut knurl geometry and face detail.
 const dx=.437,dy=.468;
 lathe([[.076,-.006],[.081,0],[.083,.006],[.081,.010],[.074,.012],[.074,-.006],[.076,-.006]],darkBrass,dx,dy,.174,'Recessed dial mounting collar');
 cyl(.075,.073,.042,darkBrass,dx,dy,.194,'Heavy dial cylinder');
 // 110 alternating radial ridges, actual triangulated metal, rounded edge at top and bottom.
 const kr=.074,ks=110*2,pos=[],idx=[];for(let j=0;j<4;j++)for(let i=0;i<ks;i++){const a=i/ks*Math.PI*2;let rr=kr+((j===1||j===2)?(i%2?.0013:-.0013):-.0022);pos.push(rr*Math.cos(a),[-.02,-.017,.017,.02][j],rr*Math.sin(a))}
 for(let j=0;j<3;j++)for(let i=0;i<ks;i++){const a=j*ks+i,b=j*ks+(i+1)%ks,c=(j+1)*ks+i,d=(j+1)*ks+(i+1)%ks;idx.push(a,b,c,c,b,d)}
 const kg=new T.BufferGeometry();kg.setAttribute('position',new T.Float32BufferAttribute(pos,3));kg.setIndex(idx);kg.computeVertexNormals();let knurl=mesh(kg,brass,dx,dy,.198,'220-facet machined dial grip');knurl.rotation.x=Math.PI/2;
 // Original radial machining grain map for dial face, no baked directional light.
 const D=256,dp=new Uint8Array(D*D*4),dr=new Uint8Array(D*D*4),an=new Uint8Array(D*D*4);
 for(let y=0;y<D;y++)for(let x=0;x<D;x++){const xx=(x-(D-1)/2)/((D-1)/2),yy=(y-(D-1)/2)/((D-1)/2),r=Math.hypot(xx,yy),ang=Math.atan2(yy,xx),i=(y*D+x)*4,q=155+5*Math.sin(r*360)+2*Math.sin(r*707+ang*.5);dp[i]=byte(q*1.12);dp[i+1]=byte(q);dp[i+2]=byte(q*.82);dp[i+3]=255;dr[i]=dr[i+1]=dr[i+2]=byte(111+23*Math.sin(r*360));dr[i+3]=255;an[i]=byte((1-Math.sin(ang))*127.5);an[i+1]=byte((1+Math.cos(ang))*127.5);an[i+2]=255;an[i+3]=255}
 function dialTex(data,srgb=false){const t=new T.DataTexture(data,D,D);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;textures.push(t);return t}
 const radial=mat({color:0x665747,map:dialTex(dp,true),roughnessMap:dialTex(dr),anisotropyMap:dialTex(an),metalness:.87,roughness:.53,anisotropy:.68,anisotropyRotation:0,clearcoat:.12,clearcoatRoughness:.28});
 lathe([[.068,-.003],[.072,0],[.071,.004],[.067,.006],[.067,-.003],[.068,-.003]],brass,dx,dy,.22,'Machined dial face rim');
 const face=mesh(new T.CircleGeometry(.0675,96),radial,dx,dy,.227,'Circular brushed bronze dial face');
 const dialIndicator=mesh(new T.PlaneGeometry(.002,.011),black,dx,dy+.054,.228,'Fine dial indicator',false);
 // Front operator power and tactile transport buttons.
 const powerX=.490,powerY=.609;
 cyl(.026,.028,.012,black,powerX,powerY,.177,'Power button recess',40);
 cyl(.021,.022,.010,darkBrass,powerX,powerY,.186,'Power button',40);
 const icon=mat({color:0xe0c19a,toneMapped:false},'basic');
 const powRing=mesh(new T.TorusGeometry(.008,.0007,8,28,Math.PI*1.56),icon,powerX,powerY,.192,'Power engraving');powRing.rotation.z=Math.PI*.72;
 box(.0016,.010,.001,.0003,icon,powerX,powerY+.006,.193,'Power center engraving',0);
 const ledOff=0x203d31,ledOn=0x8de8c9;
 const statusM=mat({color:ledOn,emissive:ledOn,emissiveIntensity:.75,roughness:.3});
 cyl(.005,.006,.003,black,.446,.607,.171,'Power light recess',24);cyl(.0038,.004,.003,statusM,.446,.607,.1745,'Green power indicator',24);
 const playMat=mat({color:0x8b7658,metalness:.32,roughness:.58}),modeMat=mat({color:0x40382e,metalness:.25,roughness:.68});
 for(const [i,x] of [.392,.48].entries()){box(.072,.046,.009,.011,black,x,.324,.169,'Inset tactile button well',.002);box(.066,.038,.017,.008,i?modeMat:playMat,x,.324,.178,'Beveled tactile button',.003)}
 const arrowG=new T.BufferGeometry();arrowG.setAttribute('position',new T.Float32BufferAttribute([-.007,-.010,0,-.007,.010,0,.009,0,0],3));arrowG.setIndex([0,2,1]);arrowG.computeVertexNormals();mesh(arrowG,black,.392,.324,.189,'Play engraving',false);
 mesh(new T.CircleGeometry(.007,24),mat({color:0xf0ad72,emissive:0xa85d32,emissiveIntensity:.22,roughness:.55}),.48,.324,.189,'Mono operator dot',false);
 const leds=[];for(let row=0;row<2;row++)for(let i=0;i<4;i++){const x=.376+i*.035,y=.258-row*.027;const c=i<2?0x9adebe:0xf4b582;cyl(.006,.006,.002,black,x,y,.173,'LED dark well',20);let lm=mat({color:0x383e34,emissive:c,emissiveIntensity:0,metalness:.15,roughness:.45});leds.push({mat:lm,color:c,row,i});cyl(.0047,.005,.003,lm,x,y,.1765,'Operator meter light',20)}
 // Three visible front jack recesses with stepped machined metal collars and physical bores.
 for(const x of [-.315,-.055,.205]){box(.101,.065,.009,.018,black,x,.111,.170,'Recess connector well',.004);
  lathe([[.034,-.002],[.032,.006],[.027,.011],[.019,.012],[.015,.009],[.015,-.002],[.034,-.002]],brass,x,.111,.18,'Bronze socket machined collar',56);
  lathe([[.019,-.001],[.021,.005],[.014,.006],[.010,.004],[.010,-.001],[.019,-.001]],steel,x,.111,.193,'Inner sleeve',40);
  cyl(.011,.011,.001,contact,x,.111,.194,'Actual recessed socket bore',32);lathe([[.004,0],[.006,.001],[.006,.004],[.003,.004],[.003,0],[.004,0]],brass,x,.111,.197,'Center contact',30);
  screw(x-.041,.111,.177,.0035);screw(x+.041,.111,.177,.0035)}
 // Side cooling slots and back service screws are genuine 3D, visible during real lateral views.
 for(let side of [-1,1]){for(let i=0;i<8;i++){const b=box(.073,.006,.002,.003,black,side*.574,.53-i*.019,-.024,'Side vent slit',0);b.rotation.y=side*Math.PI/2}
 const panel=box(.19,.003,.001,.001,black,side*.574,.19,-.005,'Side service seam',0);panel.rotation.y=side*Math.PI/2}
 for(let x of [-.43,.43])for(let z of [-.066,.064]){let foot=cyl(.052,.048,.044,rubber,x,.026,z,'Rubber foot',48);foot.rotation.x=0;foot.castShadow=true}
 // Screen rendering: subtle phosphor texture, actual causal channels, three independent lanes.
 const palette=['#E5A67F','#63D2E9','#A7E4BA'];
 const laneY=[146,259,373];
 let last={mode:'ambient',index:0,mono:false,playing:false,rms:0,peak:0,bands:[0,0,0]},meterR=0,meterP=0;
 const clamp=(a,b,c)=>Math.max(b,Math.min(c,a)), time=t=>Math.floor(t*48000);
 function features(data,i,n=960){if(!data||!data.length)return {rms:0,peak:0,bins:Array(8).fill(0)};let sq=0,peak=0,bins=Array(8).fill(0),cnt=Array(8).fill(0);for(let k=0;k<n;k++){const p=i-n+1+k;if(p<0||p>=data.length)continue;let x=data[p],j=Math.min(7,Math.floor(k/n*8));sq+=x*x;peak=Math.max(peak,Math.abs(x));bins[j]+=x*x;cnt[j]++}return {rms:Math.sqrt(sq/n),peak,bins:bins.map((v,j)=>Math.sqrt(v/Math.max(1,cnt[j])))}}
 const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return 'rgba('+[(n>>16)&255,(n>>8)&255,n&255,a].join(',')+')'};
 function render(clip,i,mono,playing){const W=canvas.width,H=canvas.height;let bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#071712');bg.addColorStop(.55,'#091610');bg.addColorStop(1,'#0a130f');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.save();ctx.strokeStyle='rgba(125,165,136,.15)';ctx.lineWidth=1;for(const y of [87,203,317,433]){ctx.beginPath();ctx.moveTo(43,y);ctx.lineTo(W-32,y);ctx.stroke()}for(let x=150;x<W;x+=150){ctx.strokeStyle='rgba(125,165,136,.045)';ctx.beginPath();ctx.moveTo(x,66);ctx.lineTo(x,441);ctx.stroke()}
 ctx.fillStyle='#93b4a1';ctx.font='12px monospace';ctx.fillText(clip?'AUDIO REACTIVE  /  RMS ENVELOPE':'SIGNAL STUDIO  /  AMBIENT ART',55,35);ctx.font='11px monospace';ctx.fillText(clip?(playing?'LIVE':'PAUSED')+'  /  '+(mono?'MONO':'STEREO'):'NO AUDIO',55,H-20);
 let fs=clip?[features(clip.L,i),features(clip.R,i),features(clip.M,i)]:null;
 const now=clip?i/Number(clip.sampleRate||48000):0.8;
 const amp=fs?fs.map(f=>f.rms>1e-8?Math.min(1,Math.sqrt(f.rms*2.6)):0):[.70,.78,.66];
 const x0=48,x1=985,steps=180;let bandCenters=[];
 for(let lane=0;lane<3;lane++){let y=laneY[lane],energy=amp[lane],color=palette[lane],aa=energy*57;
  // A single thin exact zero baseline for cancelled lane, never fabricated amplitude.
  let points=[];
  for(let j=0;j<=steps;j++){let u=j/steps,x=x0+(x1-x0)*u;let env=Math.pow(Math.sin(Math.PI*u),.65);let bins=fs?.[lane]?.bins;let f=bins?bins[Math.min(7,Math.floor(u*8))]:.30;let local=bins?clamp(f/(fs[lane].rms+1e-9),.25,1.7):1;
   let phase=now*.54+lane*.77;let s=Math.sin((u*4.18-phase)*Math.PI*2)*(.58+.22*Math.sin(u*8.2+phase))+ .20*Math.sin((u*6.5+phase*.41)*Math.PI*2);let mid=y+s*aa*env*local;let wid=energy*env*(5+12*(.5+.5*Math.sin(u*17.6+phase*.7)));points.push([x,mid,wid]);}
  ctx.strokeStyle=rgba(color,.17);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();
  if(energy>1e-8){for(let k=0;k<12;k++){let z=k/11*2-1;ctx.beginPath();points.forEach(([x,m,w],n)=>{let yy=m+z*w+Math.sin(n*.085+z*2.4+now*.2)*w*.16;(n?ctx.lineTo:ctx.moveTo).call(ctx,x,yy)});ctx.lineWidth=.8+(.4*(1-Math.abs(z)));ctx.strokeStyle=rgba(color,.10+.15*(1-Math.abs(z)));ctx.stroke()}
   ctx.beginPath();points.forEach(([x,m,w],n)=>(n?ctx.lineTo:ctx.moveTo).call(ctx,x,m+w));for(let j=points.length-1;j>=0;j--){let [x,m,w]=points[j];ctx.lineTo(x,m-w)}ctx.closePath();ctx.fillStyle=rgba(color,.065);ctx.fill();
  }
  ctx.beginPath();points.forEach(([x,m],n)=>(n?ctx.lineTo:ctx.moveTo).call(ctx,x,m));ctx.strokeStyle=rgba(color,.84);ctx.lineWidth=1.6;ctx.stroke();ctx.fillStyle=color;ctx.font='12px monospace';ctx.fillText(['L','R','M'][lane],18,y+3);
 }
 ctx.restore();screenTexture.needsUpdate=true;return {amp,fs};
 }
 function update(clip=null,index=0,mono=0,playing=false,volume=1,dt=1/60,heldIndex=null){
  // Only actual loaded PCM can claim measurement; stopped transport freezes last sample.
  if(!clip&&last.mode==='ambient'&&last.initialized)return;
  previousArgs=[clip,index,mono,playing,volume,dt,heldIndex];const f=linkedScope?{amp:[features(clip?.L,index).rms,features(clip?.R,index).rms,features(clip?.M,index).rms]}:render(clip,Math.trunc(index),!!mono,playing);if(linkedScope?.update({clip,index:Math.trunc(index),mono:!!mono,playing,mode:clip?(exact?'measured':'reactive'):'ambient',heldIndex})===true)screenTexture.needsUpdate=true;const selected=clip?(mono?features(clip.M,index):features(clip.L,index)):null;
  const target=playing&&selected?selected.rms*clamp(volume,0,1):0,peak=playing&&selected?selected.peak*clamp(volume,0,1):0;
  meterR=target===0?0:meterR+(target-meterR)*(1-Math.exp(-clamp(dt,.003,.10)/.055));meterP=peak===0?0:Math.max(peak,meterP*Math.exp(-clamp(dt,.003,.10)/.15));
  for(const l of leds){const active=playing&&((l.row?meterP:meterR)>[.018,.04,.075,.14][l.i]);l.mat.color.setHex(active?l.color:0x303830);l.mat.emissiveIntensity=active?1.05:0}
  const a=(.80-1.6*clamp(volume,0,1))*Math.PI;dialIndicator.position.set(dx+Math.sin(a)*.054,dy+Math.cos(a)*.054,.228);dialIndicator.rotation.z=-a;
  playMat.color.setHex(playing?0x90a089:0x8b7658);modeMat.color.setHex(mono?0x587468:0x40382e);
  last={mode:clip?'audio':'ambient',index:Math.trunc(index),mono:!!mono,playing,rms:selected?.rms||0,peak:selected?.peak||0,bands:f.amp,initialized:true};
 }
 update();
 const anchor=new T.Vector3(sx-.794/2,.444,.169);
 // The linked exact PhotoScope uses logical 450×228; anchor at glass edge, lanes at its actual left=38, y=48,114,180.
 const lanes=[48,114,180].map(y=>new T.Vector3(sx-.794/2+.794*38/450,sy+.399/2-.399*y/228,.169));
 function inspect(){return {...last,renderer:linkedScope?.inspect()||null,exact,meshCount:meshes.length,triangles:meshes.reduce((s,m)=>s+(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3,0),anchor:anchor.toArray(),lanes:lanes.map(v=>v.toArray())}}
 return {group,anchor,lanes,screenCanvas:canvas,update,inspect,setExact(next){exact=!!next;if(previousArgs){linkedScope?.update({clip:previousArgs[0],index:Math.trunc(previousArgs[1]),mono:!!previousArgs[2],playing:previousArgs[3],mode:previousArgs[0]?(exact?"measured":"reactive"):"ambient",heldIndex:previousArgs[6],force:true});screenTexture.needsUpdate=true;}},dispose(){for(const m of meshes)m.geometry.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();group.clear()}};
}
