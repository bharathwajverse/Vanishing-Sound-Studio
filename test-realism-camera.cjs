const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('editorial-world.js','utf8');
const body=src.slice(src.indexOf('const beats='),src.indexOf('export function mountPressWorld')).replace('export function','function');
const sample=vm.runInNewContext(body+'\ncontinuityPose;');
let last=null, maxStep=0;
for(let i=0;i<=1000;i++){
 const s=sample(i/1000);const a=[...s.camera,...s.aim];
 assert(a.every(Number.isFinite));
 if(last)maxStep=Math.max(maxStep,Math.hypot(...a.map((x,j)=>x-last[j])));
 last=a;
}
assert(maxStep<.07);
for(const x of [.15,.36,.47,.66]){
 const d=1e-5,left=sample(x-d),mid=sample(x),right=sample(x+d);
 for(const k of ['camera','aim']) for(let j=0;j<3;j++)assert(Math.abs((mid[k][j]-left[k][j])/d-(right[k][j]-mid[k][j])/d)<.02);
}
console.log('PASS 1001 finite poses, smoothly matched join velocities, max combined step '+maxStep.toFixed(5));
// Execute the actual responsive camera block, not a duplicated approximation.
const T=require('three');const projectionBlock=src.slice(src.indexOf('  const pose=continuityPose(p);'),src.indexOf('  object.rotation.y='));
const ease=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const lerp=(a,b,p)=>a+(b-a)*p;
// Test the actual complete housing AABB with the same final fit used in renderer.
(async()=>{const {SCOPE_HOUSING_BOUNDS:B}=await import('./precision-scope.mjs');const {fitScopeFrame}=await import('./scope-layout.mjs');
for(const [w,h] of [[305,760],[375,812],[400,750],[1024,768],[1366,768]]){
 for(const p of [.59,.66,1]){
  const cam=new T.PerspectiveCamera(47,w/h,.05,75),plots=new T.Group();plots.position.x=7.35;
  vm.runInNewContext(projectionBlock,{continuityPose:sample,ease,lerp,p,w,h,narrow:w/h<=1.05,intro:0,plots,cam});
  cam.updateMatrixWorld();const corners=Array.from({length:8},(_,i)=>new T.Vector3(plots.position.x+(i&1?B.maxX:B.minX)*plots.scale.x,plots.position.y+(i&2?B.maxY:B.minY)*plots.scale.y,(i&4?B.maxZ:B.minZ)*plots.scale.z));
  const bounds=()=>{const v=corners.map(x=>x.clone().project(cam));return {left:Math.min(...v.map(q=>(q.x+1)*w/2)),right:Math.max(...v.map(q=>(q.x+1)*w/2)),top:Math.min(...v.map(q=>(1-q.y)*h/2)),bottom:Math.max(...v.map(q=>(1-q.y)*h/2))}};
  const safe=w<761?{left:17,right:w-17,top:70,bottom:h*.37}:{left:w*.30,right:w-20,top:90,bottom:h*.66};const fit=fitScopeFrame({width:w,height:h,bounds:bounds(),safe});cam.zoom=fit.zoom;cam.setViewOffset(w,h,fit.offsetX,fit.offsetY,w,h);const got=bounds();for(const [edge,sign] of [['left',1],['right',-1],['top',1],['bottom',-1]])assert(sign*(got[edge]-safe[edge])>=-.001,`${w} ${p} ${edge}`);
 }
}
console.log('PASS entire scope chassis projected bounds at 305/375/400/1024/1366px after actual camera fit');})().catch(e=>{console.error(e);process.exitCode=1;});
