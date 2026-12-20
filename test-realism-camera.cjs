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
for(const [w,h] of [[305,760],[375,812],[400,750]]){
 for(const p of [.59,.66,1]){
  const cam=new T.PerspectiveCamera(47,w/h,.05,75),plots=new T.Group();plots.position.x=7.35;
  vm.runInNewContext(projectionBlock,{continuityPose:sample,ease,lerp,p,w,h,narrow:true,intro:0,plots,cam});
  cam.updateMatrixWorld();
  for(const x of [-3.85,3.85])for(const y of [-1.35,1.35]){
   const v=new T.Vector3(plots.position.x+x*plots.scale.x,plots.position.y+y*plots.scale.y,.34*plots.scale.z).project(cam);
   const px=(v.x+1)*w/2,py=(1-v.y)*h/2;
   assert(px>=20&&px<=w-20,`scope x margin: ${w}, ${p}, ${px}`);
   assert(py>=70&&py<=h*.37,`scope y margin: ${w}, ${p}, ${py}`);
  }
 }
}
console.log('PASS 305/375/400px camera projection of all scope corners at settled chapters');
