const W=1672,H=941,FOV=42;
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const speaker=[[25,169],[49,143],[235,59],[250,58],[275,63],[588,127],[608,142],[620,161],[624,185],[624,754],[620,775],[609,788],[590,794],[386,809],[386,941],[247,941],[246,819],[54,793],[35,786],[25,770]];
const scope=[[848,479],[851,460],[864,448],[882,444],[1444,423],[1465,424],[1484,436],[1499,455],[1510,477],[1510,781],[1504,797],[1487,806],[1459,807],[1454,828],[1385,830],[1383,811],[951,806],[951,820],[887,821],[886,801],[869,798],[857,790],[850,778]];
function inside(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function border(p,x,y){let d=1e8;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j],dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy));d=Math.min(d,Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy));}return d}
export function studioDepthAt(x,y){
 let base=y<747?8.2:mix(8.2,2.4,smooth((y-747)/194));
 // Lock the exact source silhouette to its surrounding surface. Only the internal
 // relief bends, thus no guessed hidden surface or projected cutout is exposed.
 if(inside(speaker,x,y)){const r=Math.hypot((x-452)/145,(y-528)/196),cap=Math.hypot((x-435)/34,(y-528)/39),d=(x<280?2.88-.63*clamp((x-25)/255):2.25+.15*clamp((x-280)/344))+.12*clamp(1-r)-.075*clamp(1-cap);return mix(base,d,smooth(border(speaker,x,y)/72));}
 if(inside(scope,x,y)){const d=3.1+.08*clamp((x-1360)/150)-.075*clamp(1-Math.hypot((x-1415)/53,(y-547)/54));return mix(base,d,smooth(border(scope,x,y)/53));}
 return base;
}
const K=Math.tan(FOV*Math.PI/360),ASPECT=W/H;
export const depthJourney=(p)=>{p=clamp(p/.23);return Math.sin(Math.PI*p)**2;};
function ray(x,y,d){return [(2*x/W-1)*ASPECT*K*d,(1-2*y/H)*K*d,-d]}
export function projectStudioPoint(x,y,t){if(!t)return [x,y];const p=ray(x,y,studioDepthAt(x,y)),eye=.022*t,n=Math.hypot(5.2,eye),xx=((p[0]-eye)*5.2-p[2]*eye)/n,zz=(-(p[0]-eye)*eye-p[2]*5.2)/n,z=1+.012*Math.abs(t);return [(xx*z/(zz*K*ASPECT)+1)*W/2,(1-p[1]*z/(zz*K))*H/2]}
const vertex='attribute vec3 aPos;attribute vec2 aUv;uniform float uT;varying vec2 vUV;void main(){float e=.022*uT,n=length(vec2(5.2,e));float x=((aPos.x-e)*5.2-aPos.z*e)/n;float d=(-(aPos.x-e)*e-aPos.z*5.2)/n;float z=1.+.012*abs(uT);gl_Position=vec4(x*z/(.383864035*1.776833156),aPos.y*z/.383864035,d*.8,d);vUV=aUv;}';
const fragment='precision mediump float;uniform sampler2D uImage;varying vec2 vUV;void main(){gl_FragColor=texture2D(uImage,vUV);}';
/** Calibrated inferred relief, not a measured or complete 3D room.
 * No animation loop: one render in the early silent scroll window. */
export function mountStudioDepth(canvas,{onLost=()=>{}}={}){
 let gl,program,texture,vbo,ibo,ready=false,dead=false,t=0,frames=0;
 const fallback={ready:()=>false,render:()=>false,project:(x,y)=>[x,y],inspect:()=>({renderer:'photo',frames:0,active:false}),dispose(){}};
 try{gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:false,powerPreference:'low-power'});if(!gl)return fallback;
 const compile=(type,src)=>{const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));return shader};
 const a=compile(gl.VERTEX_SHADER,vertex),b=compile(gl.FRAGMENT_SHADER,fragment);program=gl.createProgram();gl.attachShader(program,a);gl.attachShader(program,b);gl.linkProgram(program);gl.deleteShader(a);gl.deleteShader(b);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const cols=240,rows=136,vertices=[],indices=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const x=i*W/cols,y=j*H/rows;vertices.push(...ray(x,y,studioDepthAt(x,y)),i/cols,1-j/rows)}
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;indices.push(a,c,b,b,c,d)}
 vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 const ap=gl.getAttribLocation(program,'aPos'),au=gl.getAttribLocation(program,'aUv'),ut=gl.getUniformLocation(program,'uT');
 const photo=new Image();photo.onload=()=>{if(dead)return;texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);ready=true;};photo.src='assets/approved-studio-hero.png';
 const lose=e=>{e.preventDefault();ready=false;dead=true;onLost()};canvas.addEventListener('webglcontextlost',lose);
 return {ready:()=>ready&&!dead,render(next){if(!ready||dead)return false;next=clamp(next);if(next===t&&frames)return true;t=next;gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.11,.09,.075,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(au);gl.vertexAttribPointer(au,2,gl.FLOAT,false,20,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(gl.getUniformLocation(program,'uImage'),0);gl.uniform1f(ut,t);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);frames++;return gl.getError()===0},project:(x,y)=>projectStudioPoint(x,y,t),inspect:()=>({renderer:ready?'webgl-inferred-relief':'photo',frames,triangles:indices.length/3,active:ready&&t>0,t,cone:projectStudioPoint(435,528,t),scope:projectStudioPoint(884,573,t),wall:projectStudioPoint(797,225,t)}),dispose(){dead=true;ready=false;photo.onload=null;canvas.removeEventListener('webglcontextlost',lose);if(texture)gl.deleteTexture(texture);gl.deleteBuffer(vbo);gl.deleteBuffer(ibo);gl.deleteProgram(program)}};}catch{return fallback}
}