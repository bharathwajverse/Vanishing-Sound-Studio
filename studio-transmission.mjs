/** World-space satin signal artwork: an original strip with a rotating cross section.
 *  Geometry lives in the physical Three scene, with real depth testing. Audio
 *  drivers use causal PCM energy (never synthetic sound). The illustration is
 *  not measured acoustic pressure or an oscilloscope trace. */
import {waveFeatures,featureCurve} from './wave-art-v7.mjs';
const clamp=v=>Math.max(0,Math.min(1,Number(v)||0));
const smooth=(a,b,x)=>{const p=clamp((x-a)/(b-a));return p*p*(3-2*p)};
const TAU=2*Math.PI,STEPS=64,CROSS=12;
export function transmissionState(progress,{reduced=false,admitting=false,admissionScrub=0}={}){
 const p=clamp(progress),join=admitting?smooth(.40,.58,admissionScrub):1;
 const reveal=smooth(.025,.22,p),split=smooth(.22,.38,p),opacity=join*smooth(.025,.055,p)*(1-smooth(.85,.96,p));
 return {reveal,split,opacity,visible:!reduced&&reveal>.001&&opacity>.001};
}
export function transmissionSignal(clip,index=0,progress=0,mono=false){
 if(!clip?.L?.length||clip?.R?.length!==clip.L.length||clip?.M?.length!==clip.L.length){return {sampled:false,phase:clamp(progress)*.9,gain:.72,lanes:[.72,.72,.72],features:null,index:null};}
 const rate=clip.sampleRate||48000,k=Math.max(0,Math.floor((Number(index)||0)/1600)*1600);
 const fs=['L','R','M'].map(c=>waveFeatures(clip[c],k,{sampleRate:rate,linear:!!clip.linear}));
 const gains=fs.map(f=>Math.pow(clamp(f.rms/.20),.24)),selected=mono?2:gains[0]>=gains[1]?0:1;
 return {sampled:true,phase:k/rate,gain:gains[selected],lanes:gains,features:fs[selected],index:k};
}
/** Unit-independent physical geometry. The external silk leaves with a fine
 * neck, blooms only once clear of the cabinet, then narrows toward instrument.
 * Signed cross-sectional orientation is true world Y/Z, not screen space. */
export function transmissionPoint(source,input,u,across,signal,sheet=0){
 u=clamp(u);if(u===0)return source.toArray();if(u===1)return input.toArray();
 const gain=clamp(signal.gain),phase=signal.phase||0,t=clamp((u-.27)/.73);
 const neck=Math.pow(Math.sin(Math.PI*u),1.22),free=smooth(.24,.47,u),body=free*Math.pow(Math.sin(Math.PI*t),.89);
 const bass=signal.features?.bass??.5,bright=signal.features?.brightness??.24,attack=signal.features?.attack??0;
 const f=featureCurve(signal.features,1-t),span=Math.max(.30,source.distanceTo(input)),scale=Math.min(1.25,span/.80);
 // Each thin membrane is phase-shifted around a common smooth travelled spine.
 // Their independent wave crests interlace, creating negative space and a
 // fluid, airy envelope rather than one opaque slab or a bundle of wires.
 const bend=TAU*((1.30+.10*bright)*t-.19-phase*.14),layer=[-.67,.04,.72][sheet]??0;
 const center=gain*body*f*scale*((.039+.010*bass)*Math.sin(bend)+.008*Math.sin(1.55*bend+.6));
 const ripple=gain*body*f*scale*(.032+.012*bass)*Math.sin(bend*.94+layer*1.32);
 const width=gain*f*scale*(.0015*neck+(.037+.008*bass+.005*Math.max(0,attack))*body*(.73+.27*Math.sin(.85*bend+layer)**2));
 const angle=Math.PI*(.18+1.16*t-.16*Math.sin(phase*.8))+layer*.22;
 const offsetY=width*(across*Math.cos(angle)+.13*(1-across*across)*Math.sin(angle+.6));
 const offsetZ=width*(across*Math.sin(angle)*.94+.10*(1-across*across)*Math.cos(angle));
 const depth=.25*Math.sin(Math.PI*u)+gain*body*(.024*Math.sin(bend+.7+layer*.58)+layer*.009);
 return [source.x+(input.x-source.x)*u,source.y+(input.y-source.y)*u+center+ripple+offsetY,source.z+(input.z-source.z)*u+depth+offsetZ];
}
const vertex=`varying vec2 vUv;varying vec3 vN;varying vec3 vEye;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vEye=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
// Directional, non-additive satin shading. The real rotating surface produces
// changing specular folds and occlusion; the woven highlight is not a glow.
const fragment=`varying vec2 vUv;varying vec3 vN;varying vec3 vEye;uniform float opacity;uniform float reveal;uniform float sheet;uniform vec3 warm;uniform vec3 cool;uniform vec3 mint;
void main(){float a=vUv.x,b=vUv.y;float entered=1.-smoothstep(reveal-.045,reveal+.005,a);float edge=smoothstep(0.,.16,b)*smoothstep(0.,.16,1.-b);float longitudinal=smoothstep(0.,.035,a)*smoothstep(0.,.035,1.-a);vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.);vec3 light=normalize(vec3(-.45,.75,.8));vec3 eye=normalize(vEye);float diffuse=.45+.55*abs(dot(n,light));float sheen=pow(max(0.,dot(n,normalize(light+eye))),20.);float rim=exp(-pow((b-.07)*15.,2.))+exp(-pow((b-.93)*15.,2.));float face=smoothstep(.08,.92,b);float travel=smoothstep(.25,.95,a);vec3 base=mix(warm,cool,.32*travel+.68*face);vec3 tint=mix(base,mint,.30*smoothstep(.7,1.,sheet/2.)*smoothstep(.45,1.,a));vec3 ink=tint*(diffuse*.9+.10)+vec3(.12,.15,.16)*rim*.34+vec3(.12,.09,.05)*sheen;float alpha=(.17+.36*edge+.24*rim)*(.72+.28*diffuse);gl_FragColor=vec4(ink,opacity*entered*longitudinal*alpha);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export function mountStudioTransmission(T,scene,{source,input,lanes=()=>[]}={}){
 if(typeof source!=='function'||typeof input!=='function')throw new TypeError('Physical source and input getters are required');
 const group=new T.Group();group.name='World-space satin transmission / qualitative artwork';scene.add(group);
 const strips=[];const warm=new T.Color('#e6a274'),cool=new T.Color('#63c9f0'),mint=new T.Color('#a9f0d5');
 for(let layer=0;layer<3;layer++){
  const geom=new T.BufferGeometry(),vertices=new Float32Array((STEPS+1)*(CROSS+1)*3),uv=new Float32Array((STEPS+1)*(CROSS+1)*2),indices=[];
  for(let i=0;i<=STEPS;i++)for(let j=0;j<=CROSS;j++){const id=i*(CROSS+1)+j;uv.set([i/STEPS,j/CROSS],id*2);if(i<STEPS&&j<CROSS){const b=id+CROSS+1;indices.push(id,b,id+1,id+1,b,b+1)}}
  geom.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage));geom.setAttribute('uv',new T.BufferAttribute(uv,2));geom.setIndex(indices);geom.computeVertexNormals();
  const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{opacity:{value:0},reveal:{value:0},sheet:{value:layer},warm:{value:warm},cool:{value:cool},mint:{value:mint}},transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide});
  const mesh=new T.Mesh(geom,mat);mesh.name='Satin fold '+layer;mesh.frustumCulled=false;mesh.renderOrder=10+layer;group.add(mesh);strips.push(mesh);
 }
 const spineGeom=new T.BufferGeometry();spineGeom.setAttribute('position',new T.BufferAttribute(new Float32Array((STEPS+1)*3),3).setUsage(T.DynamicDrawUsage));const spine=new T.Line(spineGeom,new T.LineBasicMaterial({color:'#e8cba8',transparent:true,opacity:0,depthWrite:false,depthTest:true}));spine.name='Single illustrative silk spine';spine.frustumCulled=false;spine.renderOrder=13;group.add(spine);
 const stems=['#d99c79','#68c6e1','#a8d9bb'].map(color=>{const g=new T.BufferGeometry(),a=new Float32Array(19*3);g.setAttribute('position',new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage));const m=new T.LineBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,depthTest:true});const l=new T.Line(g,m);l.frustumCulled=false;l.renderOrder=13;group.add(l);return l;});
 let lastKey='',state=transmissionState(0),sig=transmissionSignal(null),from=null,to=null,ends=[];
 function update({progress=0,clip=null,index=0,mono=false,playing=false,reduced=false,admitting=false,admissionScrub=0}={}){
  state=transmissionState(progress,{reduced,admitting,admissionScrub});sig=transmissionSignal(clip,index,progress,mono);from=source();to=input();ends=lanes()||[];
  group.visible=state.visible;const key=[...from.toArray(),...to.toArray(),sig.sampled,sig.index,sig.phase,sig.gain,...sig.lanes].join('/');
  const shapeChanged=key!==lastKey;if(shapeChanged){
   for(let l=0;l<strips.length;l++){const a=strips[l].geometry.attributes.position;for(let i=0;i<=STEPS;i++)for(let j=0;j<=CROSS;j++){const p=transmissionPoint(from,to,i/STEPS,j/CROSS*2-1,sig,l);a.setXYZ(i*(CROSS+1)+j,...p)}a.needsUpdate=true;strips[l].geometry.computeVertexNormals();}
   const a=spine.geometry.attributes.position;for(let i=0;i<=STEPS;i++)a.setXYZ(i,...transmissionPoint(from,to,i/STEPS,0,sig,1));a.needsUpdate=true;
   lastKey=key;
  }
  spine.visible=state.visible&&sig.gain>1e-6;spine.material.opacity=state.opacity*(sig.sampled?sig.gain:.72)*.42;spine.geometry.setDrawRange(0,Math.max(2,Math.ceil(state.reveal*STEPS)+1));
  for(const m of strips){m.visible=state.visible&&sig.gain>1e-6;m.material.uniforms.opacity.value=state.opacity*(sig.sampled?Math.sqrt(sig.gain):1);m.material.uniforms.reveal.value=state.reveal;}
  // Tiny stems only in the instrument glass. Central R already starts at input.
  stems.forEach((l,j)=>{const end=ends[j];if(!end||end.distanceTo(to)<.002){l.visible=false;return;}l.visible=state.visible&&state.split>.001&&sig.lanes[j]>1e-6;l.material.opacity=state.opacity*state.split*.75*sig.lanes[j];const a=l.geometry.attributes.position;for(let i=0;i<=18;i++){const t=i/18*state.split,v=to.clone().lerp(end,t);v.x+=.014*Math.sin(Math.PI*t);v.z+=.0015*Math.sin(Math.PI*t);a.setXYZ(i,v.x,v.y,v.z)}a.needsUpdate=true;});
 }
 update();return {update,inspect:()=>({state:{...state},signal:{...sig,lanes:[...sig.lanes]},source:from?.toArray(),input:to?.toArray(),lanes:ends.map(v=>v.toArray()),worldSpace:true,geometryVertices:strips.reduce((n,m)=>n+m.geometry.attributes.position.count,0),triangles:strips.reduce((n,m)=>n+m.geometry.index.count/3,0),visible:group.visible,externalVisible:strips.some(m=>m.visible)}),dispose(){for(const o of [...strips,...stems,spine]){o.geometry.dispose();o.material.dispose()}scene.remove(group)}};
}
export {mountStudioTransmission as createTransmissionRoute};
