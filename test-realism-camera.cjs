const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('editorial-world.js','utf8');
const body=src.slice(src.indexOf('const beats='),src.indexOf('export function mountPressWorld')).replaceAll('export function','function');
const {sample,parking,portraitHeroSafe}=vm.runInNewContext(body+'\n({sample:continuityPose,parking:parkedScope,portraitHeroSafe});');
for(const mobile of [false,true]){
 let last=null,maxStep=0;for(let i=0;i<=1000;i++){const s=sample(i/1000,mobile);const a=[...s.camera,...s.aim];assert(a.every(Number.isFinite));if(last)maxStep=Math.max(maxStep,Math.hypot(...a.map((x,j)=>x-last[j])));last=a;}assert(maxStep<.09);
 for(const x of [.15,.36,.47,.66]){const d=1e-5,left=sample(x-d,mobile),mid=sample(x,mobile),right=sample(x+d,mobile);for(const k of ['camera','aim'])for(let j=0;j<3;j++)assert(Math.abs((mid[k][j]-left[k][j])/d-(right[k][j]-mid[k][j])/d)<.03);}
 console.log('PASS continuous '+(mobile?'portrait':'desktop')+' 1001-pose camera rail and join velocities, max step '+maxStep.toFixed(5));
}
const T=require('three');
(async()=>{const {SCOPE_HOUSING_BOUNDS:B}=await import('./precision-scope.mjs');const {fitScopeFrame}=await import('./scope-layout.mjs');
for(const [w,h] of [[305,760],[375,812],[400,750],[480,900],[768,900],[1024,768],[1366,768],[1440,900]]){
 const mobile=w<=760,park=parking(w);assert(Math.abs(park.y+B.minY*park.scale+1.528)<.01);assert(park.x+B.minX*park.scale>.82,'physical clearance');
 for(const p of [0,.59,.66,1]){
  const pose=sample(p,mobile),cam=new T.PerspectiveCamera(w/h<=1.05?47:39,w/h,.05,75);cam.position.set(...pose.camera);cam.lookAt(...pose.aim);cam.updateMatrixWorld();
  const scope=Array.from({length:8},(_,i)=>new T.Vector3(park.x+(i&1?B.maxX:B.minX)*park.scale,park.y+(i&2?B.maxY:B.minY)*park.scale,park.z+(i&4?B.maxZ:B.minZ)*park.scale));
  const speaker=Array.from({length:8},(_,i)=>new T.Vector3(i&1?1.06:-1.06,i&2?1.40:-1.53,i&4?1.02:-1.05));
  const points=p===0?[...speaker,...scope]:scope;
  const bounds=(points=scope)=>{const v=points.map(x=>x.clone().project(cam));return {left:Math.min(...v.map(q=>(q.x+1)*w/2)),right:Math.max(...v.map(q=>(q.x+1)*w/2)),top:Math.min(...v.map(q=>(1-q.y)*h/2)),bottom:Math.max(...v.map(q=>(1-q.y)*h/2))}};
  const safe=p===0?(mobile?{left:15,right:w-15,top:70,bottom:h-250}:{left:w*.045,right:w*.955,top:242,bottom:h-64}):mobile?{left:17,right:w-17,top:70,bottom:h*.37}:{left:w*.30,right:w-20,top:90,bottom:h*.66};
  const raw=bounds(points),heroMobile=p===0&&mobile,maxZoom=heroMobile?2:p===0?1.15:1,fitSafe=heroMobile?portraitHeroSafe(raw,safe,maxZoom):safe;const fit=fitScopeFrame({width:w,height:h,bounds:raw,safe:fitSafe,maxZoom});cam.zoom=fit.zoom;cam.setViewOffset(w,h,fit.offsetX,fit.offsetY,w,h);const got=bounds(points);for(const [edge,sign] of [['left',1],['right',-1],['top',1],['bottom',-1]])assert(sign*(got[edge]-safe[edge])>=-.001,`${w} ${p} ${edge}`);
  if(p===0){const a=bounds(speaker),b=bounds(scope);if(mobile){assert(got.right-got.left>=w*.78,'mobile paired objects fill >=78% width');assert(Math.abs(got.bottom-safe.bottom)<1e-6,'pair grounds close to copy');}assert(a.left<b.left,'speaker must frame left');assert(a.top<b.top,'speaker larger and nearer');assert(a.bottom-a.top>b.bottom-b.top,'speaker is foreground scale');console.log(`paired hero ${w}x${h}: speaker ${Math.round(a.right-a.left)}×${Math.round(a.bottom-a.top)}, scope ${Math.round(b.right-b.left)}×${Math.round(b.bottom-b.top)}`);}
 }
}
// Native 1440×900 Mono safe rectangle measured after centered title/dock.
const w=1440,h=900,park=parking(w),cam=new T.PerspectiveCamera(39,w/h,.05,75);cam.position.set(2.85,.76,4.90);cam.lookAt(2.20,-.40,-.42);cam.updateMatrixWorld();const points=Array.from({length:8},(_,i)=>new T.Vector3(park.x+(i&1?B.maxX:B.minX)*park.scale,park.y+(i&2?B.maxY:B.minY)*park.scale,park.z+(i&4?B.maxZ:B.minZ)*park.scale));const bounds=()=>{const v=points.map(x=>x.clone().project(cam));return {left:Math.min(...v.map(q=>(q.x+1)*w/2)),right:Math.max(...v.map(q=>(q.x+1)*w/2)),top:Math.min(...v.map(q=>(1-q.y)*h/2)),bottom:Math.max(...v.map(q=>(1-q.y)*h/2))}};const safe={left:32,right:1408,top:317,bottom:623},fit=fitScopeFrame({width:w,height:h,bounds:bounds(),safe,maxZoom:1.28});cam.zoom=fit.zoom;cam.setViewOffset(w,h,fit.offsetX,fit.offsetY,w,h);const final=bounds();assert(final.right-final.left>=440&&final.right-final.left<=580,'Mono scope prominent width');assert(final.top>=317-.001&&final.bottom<=623+.001);console.log('PASS measured native Mono scope width '+Math.round(final.right-final.left)+'px within top/dock bounds');
console.log('PASS static floor contact, physical clearance, full paired hero and full bench projection across 8 sizes');})().catch(e=>{console.error(e);process.exitCode=1;});
