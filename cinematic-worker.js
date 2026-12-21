/* V7.1 optional offscreen satin ribbon renderer; receives one bounded frame at a time. */
function cinematicMesh(length=180,width=24){const vertices=[],indices=[];for(let i=0;i<=length;i++)for(let j=0;j<=width;j++)vertices.push(i/length,j/width*2-1);for(let i=0;i<length;i++)for(let j=0;j<width;j++){const a=i*(width+1)+j,b=a+width+1;indices.push(a,b,a+1,b,b+1,a+1);}return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)};}
const vertexSource=`
precision highp float;
attribute vec2 aUV;
uniform float uTime,uAspect,uSplit,uReveal,uLane,uPoint,uPulse;
uniform vec2 uPointer,uImpact,uSource,uDestination;
uniform float uGrow;
varying vec2 vUV;
varying vec3 vNormal,vWorld;
varying float vVisible;
vec3 surface(float t,float v){
  float e=pow(max(.0,sin(3.14159265*t)),.82);
  float s=smoothstep(.48,.85,t)*uSplit*uLane;
  float f=sin(6.2831853*(1.06*t-.11*uTime-.06))+.12*sin(6.2831853*(2.1*t+.06*uTime));
  float x=(t-.5)*3.2;
  float y=.145*f*e*uGrow+s*.42;
  float z=.20*cos(6.2831853*(1.02*t-.10*uTime))*e+s*.13;
  float angle=3.14159265*(.14+1.90*t-.24*sin(uTime*.8));
  float width=(.10+.055*sin(6.2831853*(.72*t+.08)))*e*uGrow;
  width*=mix(1.,.62,abs(uLane)*uSplit);
  float dist=length(vec2(x/1.6,y)-uImpact);
  float wave=uPulse*exp(-dist*dist*7.)*sin(12.*dist-uTime*4.);
  y+=v*width*cos(angle)+wave*.09;
  z+=v*width*sin(angle)+wave*.13;
  return vec3(x,y,z);
}
void main(){
  float t=aUV.x,v=aUV.y;
  vec3 p=surface(t,v),du=surface(min(1.,t+.002),v)-surface(max(0.,t-.002),v),dv=surface(t,min(1.,v+.02))-surface(t,max(-1.,v-.02));
  vNormal=normalize(cross(du,dv)+vec3(0.,0.,.00001));
  vec2 line=mix(uSource,uDestination,t);
  vec2 metric=(uDestination-uSource)*vec2(uAspect,1.);
  float span=length(metric);
  vec2 normal=vec2(-metric.y,metric.x)/max(.001,span);
  float perspective=1./(1.-p.z*.20);
  float taper=sin(3.14159265*t);
  vec2 lateral=normal*p.y*span*.65*perspective;
  lateral+=uPointer*p.z*.018*taper;
  gl_Position=vec4(line+lateral/vec2(uAspect,1.),p.z*.35,1.);
  vUV=aUV;vWorld=p;
  vVisible=smoothstep(0.,.05,t)*(1.-smoothstep(uReveal,uReveal+.14,t));
  gl_PointSize=1.6+2.3*max(0.,sin(t*80.+uTime*1.7));
}`;
const fragmentSource=`
precision highp float;
uniform float uLane,uSplit,uPoint,uFade,uTime;
varying vec2 vUV;
varying vec3 vNormal,vWorld;
varying float vVisible;
void main(){
  vec3 copper=vec3(.92,.72,.55),pearl=vec3(.94,.86,.76),ice=vec3(.76,.87,.92),mint=vec3(.67,.92,.81);
  vec3 palette=mix(mix(copper,pearl,smoothstep(.0,.55,vUV.x)),ice,smoothstep(.42,.98,vUV.x));
  if(uLane<-.5)palette=mix(ice,pearl,.18);
  if(uLane>.5)palette=mix(mint,ice,.12);
  float facing=abs(dot(normalize(vNormal),normalize(vec3(.35,.7,1.))));
  float edge=pow(abs(vUV.y),5.);
  float textile=pow(.5+.5*cos(vUV.y*25.+sin(vUV.x*14.)*.7),12.);
  float highlight=pow(max(0.,dot(reflect(-normalize(vec3(.4,.9,1.)),normalize(vNormal)),vec3(0.,0.,1.))),12.);
  float light=.52+.72*facing+.32*highlight+.16*textile+.19*edge;
  float longitudinal=pow(max(0.,sin(3.14159*vUV.x)),.42);
  float alpha=(.63+.12*textile+.08*edge)*longitudinal;
  if(uPoint>.5){
    float d=length(gl_PointCoord-.5);
    if(d>.5)discard;
    float a=pow(1.-d*2.,1.7);
    gl_FragColor=vec4(pearl,a*.42*vVisible*uFade);return;
  }
  gl_FragColor=vec4(mix(palette*light,pearl,.15*highlight+.13*textile),alpha*vVisible*uFade*mix(1.,uSplit,abs(uLane)));
}`;

/** Worker owns GL compilation and raster submission; the UI owns native scroll,
 * projected anchors, pointer state and the opening clock. There is exactly one
 * outstanding frame, so a slow driver cannot accumulate a queue of stale
 * camera frames. SVG remains visible until a real worker frame is returned.
 */
function silkWorker(){
 let canvas,gl,program,uv,uniform={},vb,ib,pb,mesh,points,failed=false,frames=0;
 function fail(reason){if(failed)return;failed=true;self.postMessage({kind:'failed',reason:String(reason).slice(0,180)});}
 function init(next){
  try{
   canvas=next;gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
   if(!gl)throw Error('worker WebGL unavailable');
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault?.();fail('context-lost')});
   function compile(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
   program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertexSource));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragmentSource));gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   mesh=cinematicMesh();uv=gl.getAttribLocation(program,'aUV');
   for(const key of ['Time','Aspect','Split','Reveal','Lane','Point','Pulse','Pointer','Impact','Fade','Source','Destination','Grow'])uniform[key]=gl.getUniformLocation(program,'u'+key);
   function buffer(target,data){const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b}
   vb=buffer(gl.ARRAY_BUFFER,mesh.vertices);ib=buffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indices);
   points=new Float32Array(Array.from({length:70},(_,i)=>[(i+.4)/70,Math.sin(i*2.399963)*.9]).flat());pb=buffer(gl.ARRAY_BUFFER,points);
   self.postMessage({kind:'initialized',meshTriangles:mesh.indices.length/3,particleCount:points.length/2});
  }catch(e){fail(e)}
 }
 function render(f){
  if(failed||!gl||gl.isContextLost())return fail('context-lost');
  try{
   const {w,h,anchors,time,phase,fade,grow,reveal,pointer,impact,pulse}=f;
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.enableVertexAttribArray(uv);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.depthMask(false);
   const set=(k,v)=>gl.uniform1f(uniform[k],v);
   set('Time',time);set('Aspect',w/h);set('Split',0);set('Reveal',reveal);set('Fade',fade);set('Grow',grow);
   gl.uniform2f(uniform.Source,...anchors.source);gl.uniform2f(uniform.Destination,...anchors.destination);set('Pulse',pulse);gl.uniform2f(uniform.Pointer,...pointer);gl.uniform2f(uniform.Impact,...impact);
   gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);set('Point',0);set('Lane',0);gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
   gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);set('Point',1);if(pulse>.12&&phase>.2&&phase<.72)gl.drawArrays(gl.POINTS,0,points.length/2);
   gl.depthMask(true);gl.flush();frames++;const err=gl.getError();if(err)return fail('GL error '+err);
   self.postMessage({kind:'drawn',frames,sequence:f.sequence,glError:err});
  }catch(e){fail(e)}
 }
 self.onmessage=e=>{const f=e.data;if(f?.kind==='init')init(f.canvas);else if(f?.kind==='frame')render(f);else if(f?.kind==='diagnostic-context-loss')gl?.getExtension('WEBGL_lose_context')?.loseContext()};
}

silkWorker();
