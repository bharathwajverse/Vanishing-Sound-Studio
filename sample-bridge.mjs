import {WINDOW_SAMPLES,scopeGrid,SCOPE_SIZE,SCOPE_GEOMETRY,CHANNEL_COLORS} from './precision-scope.mjs';

const clamp01=x=>Math.max(0,Math.min(1,x));
export const smooth=(a,b,x)=>{const u=clamp01((x-a)/(b-a));return u*u*(3-2*u);};
// Retained exact mathematical screen coordinate mapping. The physical monitor's
// own PCM traces use this data system; the route below is not a measured wave.
export function tracePoint(channel,i,value,compact=false){
 const u=i/(WINDOW_SAMPLES-1),grid=scopeGrid(compact);
 return [SCOPE_GEOMETRY.x+(grid.left+(grid.right-grid.left)*u-SCOPE_SIZE.width*.5)*SCOPE_GEOMETRY.width/SCOPE_SIZE.width,SCOPE_GEOMETRY.y+(SCOPE_SIZE.height*.5-grid.lanes[channel]+grid.amp*value)*SCOPE_GEOMETRY.height/SCOPE_SIZE.height,SCOPE_GEOMETRY.bridgeZ];
}
export function bridgeOpacity(p,playing=true,reduced=false,ambient=false,entryProgress=1){
 if(reduced)return 0;
 if(playing)return 1-smooth(.40,.63,p);
 // The still hero may retain a restrained editorial guide; it does not pulse
 // without listening. The actual title clock may reveal it during entry.
 return ambient?.56*smooth(.25,.88,entryProgress)*(1-smooth(.025,.10,p)):0;
}
export function handoffOpacity(phase,lane){
 const t=((phase%1)+1)%1,delay=.023*lane;
 return smooth(.71+delay,.86+delay,t)*(1-smooth(.94,1,t));
}
export const SILK_SEGMENTS=80,SILK_ACROSS=5;
/** A single sculptural silk strip with physically anchored ends. The curvature,
 * twist and travelling highlight are editorial illustration, never PCM amplitude
 * or a representation of three literal cables. */
export function silkPoint(start,finish,u,v,phase=0){
 const s=clamp01(u),q=1-s,w=(v-.5)*2,flare=Math.pow(Math.sin(Math.PI*s),.72);
 // First control point is ahead of the baffle; second carries the route through
 // the air above the shared worktop toward the near edge of the scope.
 const dx=finish[0]-start[0];
 const b=[start[0]+.30*dx,start[1]+.19,start[2]+.48];
 const c=[finish[0]-.24*dx,finish[1]+.28,finish[2]+.48];
 const wave=Math.sin(2*Math.PI*(1.6*s-phase))*flare;
 const twist=.36*Math.sin(2*Math.PI*(s-.34*phase))+.26;
 const half=.105*flare;
 return [
  q*q*q*start[0]+3*q*q*s*b[0]+3*q*s*s*c[0]+s*s*s*finish[0],
  q*q*q*start[1]+3*q*q*s*b[1]+3*q*s*s*c[1]+s*s*s*finish[1]+.048*wave+w*half*Math.cos(twist),
  q*q*q*start[2]+3*q*q*s*b[2]+3*q*s*s*c[2]+s*s*s*finish[2]+.032*Math.sin(2*Math.PI*(1.6*s-phase)+.9)*flare+w*half*Math.sin(twist)-.024*(1-w*w)*flare
 ];
}
export function mountSampleBridge(T,scene,object,panel,getRig=()=>object,{color='#c9ae88',highlight='#f5e1bf'}={}){
 const positions=new Float32Array((SILK_SEGMENTS+1)*SILK_ACROSS*3),uvs=new Float32Array((SILK_SEGMENTS+1)*SILK_ACROSS*2),indices=[];
 for(let i=0;i<=SILK_SEGMENTS;i++)for(let j=0;j<SILK_ACROSS;j++){
  const k=i*SILK_ACROSS+j;uvs[k*2]=i/SILK_SEGMENTS;uvs[k*2+1]=j/(SILK_ACROSS-1);
  if(i<SILK_SEGMENTS&&j<SILK_ACROSS-1)indices.push(k,k+1,k+SILK_ACROSS,k+1,k+SILK_ACROSS+1,k+SILK_ACROSS);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
 geometry.setAttribute('uv',new T.BufferAttribute(uvs,2));geometry.setIndex(indices);
 const material=new T.ShaderMaterial({
  uniforms:{uOpacity:{value:0},uPhase:{value:0},uColor:{value:new T.Color(color)},uHighlight:{value:new T.Color(highlight)}},
  vertexShader:`varying vec2 silkUv;void main(){silkUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`varying vec2 silkUv;uniform float uOpacity;uniform float uPhase;uniform vec3 uColor;uniform vec3 uHighlight;
  void main(){
   float u=silkUv.x,v=silkUv.y;
   float edges=smoothstep(0.0,.22,v)*(1.0-smoothstep(.78,1.0,v));
   float taper=smoothstep(0.0,.16,u)*(1.0-smoothstep(.68,.96,u));
   float crest=pow(1.0-abs(v-.5)*2.0,2.2);
   float travel=pow(.5+.5*cos(6.2831853*(u-uPhase)),4.0);
   vec3 silk=mix(uColor,uHighlight,.14+.40*crest+.20*travel);
   float a=uOpacity*edges*taper*(.13+.48*crest+.22*travel);
   gl_FragColor=vec4(silk,a);
   #include <colorspace_fragment>
  }`,
  transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false
 });
 const ribbon=new T.Mesh(geometry,material);ribbon.name='Illustrative single silk sound route (not PCM)';ribbon.frustumCulled=false;ribbon.visible=false;scene.add(ribbon);
 // The only split is inside the actual display. Short accents are sampled
 // from the exact first 2 ms of each measured lane, never generated waves.
 const laneSamples=96,lanes=CHANNEL_COLORS.map((c,ch)=>{
  const geom=new T.BufferGeometry(),pos=new Float32Array(laneSamples*2*3),uv=new Float32Array(laneSamples*2*2),ind=[];
  for(let i=0;i<laneSamples;i++){uv[i*4]=uv[i*4+2]=i/(laneSamples-1);uv[i*4+1]=0;uv[i*4+3]=1;if(i<laneSamples-1){const k=i*2;ind.push(k,k+1,k+2,k+1,k+3,k+2);}}
  geom.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geom.setAttribute('uv',new T.BufferAttribute(uv,2));geom.setIndex(ind);
  const mat=new T.ShaderMaterial({uniforms:{uOpacity:{value:0},uColor:{value:new T.Color(c)}},vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 q;uniform float uOpacity;uniform vec3 uColor;void main(){float edge=smoothstep(0.,.3,q.y)*(1.-smoothstep(.7,1.,q.y));float end=(1.-smoothstep(.25,1.,q.x));gl_FragColor=vec4(uColor,uOpacity*edge*end);
  #include <colorspace_fragment>
}`,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false});
  const m=new T.Mesh(geom,mat);m.name=['L','R','M'][ch]+' measured in-screen handoff highlight';m.frustumCulled=false;m.visible=false;panel.add(m);return m;
 });
 function updateLanes(clip,index,compact,phase,routeOpacity){
  const keys=['L','R','M'];
  for(let ch=0;ch<3;ch++){const lane=lanes[ch],source=clip?.[keys[ch]],amount=handoffOpacity(phase,ch)*routeOpacity;
   lane.visible=!!source?.length&&amount>.002;lane.material.uniforms.uOpacity.value=amount;if(!lane.visible)continue;
   const n=source.length,start=((Math.trunc(index)-WINDOW_SAMPLES+1)%n+n)%n,attr=lane.geometry.attributes.position;
   // A fully cancelled Mono window never receives an ornamental pulse. Its
   // ordinary zero trace on the actual measuring screen remains untouched.
   if(ch===2){let peak=0;for(let i=0;i<laneSamples;i++)peak=Math.max(peak,Math.abs(source[(start+i)%n]));if(peak<1e-8){lane.visible=false;lane.material.uniforms.uOpacity.value=0;continue;}}
   for(let i=0;i<laneSamples;i++){const k=(start+i)%n,[x,y,z]=tracePoint(ch,i,source[k],compact),half=.045*(1-.65*i/(laneSamples-1));
    attr.setXYZ(i*2,x,y-half,z+.008);attr.setXYZ(i*2+1,x,y+half,z+.008);
   }attr.needsUpdate=true;
  }
 }

 let dustcap=null,localPoint=null;
 const anchor=new T.Vector3(),target=new T.Vector3(),lastAnchor=new T.Vector3(Infinity,Infinity,Infinity),lastTarget=lastAnchor.clone();
 const a=[0,0,0],b=[0,0,0];let lastPhase=null,lastPlaying=false,lastCompact=false;
 function physicalAnchor(out){
  if(!dustcap){getRig()?.traverse(node=>{if(!dustcap&&node.isMesh&&/cellulose.*dustcap/i.test(node.name))dustcap=node;});if(dustcap?.geometry){dustcap.geometry.computeBoundingBox();const box=dustcap.geometry.boundingBox;localPoint=new T.Vector3((box.min.x+box.max.x)*.5,box.max.y+.0007,(box.min.z+box.max.z)*.5);}}
  if(dustcap&&localPoint){dustcap.updateWorldMatrix(true,false);return out.copy(localPoint).applyMatrix4(dustcap.matrixWorld);}
  return out.set(0,-.23,.796).applyMatrix4(object.matrixWorld);
 }
 function update(clip,index,p,{reduced=false,compact=false,playing=false,ambient=false,entryProgress=1}={}){
  const opacity=clip?.L?.length?bridgeOpacity(p,playing,reduced,ambient,entryProgress):0;
  ribbon.visible=opacity>.002;material.uniforms.uOpacity.value=opacity;
  if(!ribbon.visible){lastPlaying=false;for(const lane of lanes)lane.visible=false;return;}
  object.updateWorldMatrix(true,false);panel.updateWorldMatrix(true,false);physicalAnchor(anchor);
  // Align with the left measuring face. The last 28% fades out before this
  // point, so the 3 measured lanes remain the only actual signal traces.
  target.set(...tracePoint(1,0,0,compact)).applyMatrix4(panel.matrixWorld);
  const n=clip.L.length,k=((Math.trunc(index)||0)%n+n)%n,phase=playing?2*k/n:entryProgress>=1&&lastPlaying&&lastPhase!==null?lastPhase:clamp01(entryProgress);
  material.uniforms.uPhase.value=phase;
  updateLanes(clip,k,compact,phase,playing||entryProgress<1?opacity:0);
  if(lastPlaying&&phase===lastPhase&&lastCompact===compact&&anchor.distanceToSquared(lastAnchor)<1e-12&&target.distanceToSquared(lastTarget)<1e-12)return;
  lastPlaying=true;lastPhase=phase;lastCompact=compact;lastAnchor.copy(anchor);lastTarget.copy(target);
  anchor.toArray(a);target.toArray(b);
  const attr=geometry.attributes.position;
  for(let i=0;i<=SILK_SEGMENTS;i++)for(let j=0;j<SILK_ACROSS;j++){
   const xyz=silkPoint(a,b,i/SILK_SEGMENTS,j/(SILK_ACROSS-1),phase);attr.setXYZ(i*SILK_ACROSS+j,...xyz);
  }
  attr.needsUpdate=true;
 }
 return {update,inspect:()=>({visible:ribbon.visible,illustrative:true,meshCount:1,inScreenHandoff:lanes.map(l=>l.visible),opacity:material.uniforms.uOpacity.value,phase:material.uniforms.uPhase.value,start:lastAnchor.toArray(),end:lastTarget.toArray()}),dispose(){ribbon.removeFromParent();geometry.dispose();material.dispose();for(const lane of lanes){lane.removeFromParent();lane.geometry.dispose();lane.material.dispose();}}};
}
