import assert from 'node:assert/strict';
import {photoCameraFrame} from './hero-plate.mjs';
import {mainSceneMotion,mainCameraReframe,mountMainSceneMotion} from './scene-main-motion.mjs';
const bounds=[850,424,1511,829];
for(const mobile of [false,true]){
 for(let n=0;n<=200;n++){
  const progress=n/200,options={mobile},base=photoCameraFrame(progress,1,options),actual=mainCameraReframe(base,progress,options);
  assert(actual.every(Number.isFinite));assert.deepEqual(actual,mainCameraReframe(base,progress,options));
  if(progress>=.30){const [x,y,w,h]=actual;assert(x<=bounds[0]&&y<=bounds[1]&&x+w>=bounds[2]&&y+h>=bounds[3],JSON.stringify({progress,mobile,actual}))}
  assert.deepEqual(mainCameraReframe(base,progress,{mobile,reduced:true}),base);
 }
 assert.notDeepEqual(mainCameraReframe(photoCameraFrame(.23,1,{mobile}),.23,{mobile}),photoCameraFrame(.23,1,{mobile}));
 assert.deepEqual(mainCameraReframe(photoCameraFrame(.59,1,{mobile}),.59,{mobile}),photoCameraFrame(.59,1,{mobile}));
}
assert.equal(mainSceneMotion(.16,{admitting:true}).lens,0);
assert.equal(mainSceneMotion(.16,{reduced:true}).traverse,0);
const node=(name,attrs={})=>({name,attrs,children:[],append(...v){this.children.push(...v)},setAttribute(k,v){this.attrs[k]=String(v)},remove(){}}),host=node('svg'),defs=node('defs'),visual={style:{setProperty(){}}},m=mountMainSceneMotion(node,host,defs,visual);
assert.equal(host.children.length,1);assert.deepEqual(host.children[0].children.map(v=>v.name),['ellipse','path']);
m.update(.23,{});assert.equal(host.children[0].attrs.visibility,'visible');
assert(mainSceneMotion(.23).traverse>0);assert(mainSceneMotion(.48).arrival>0);
m.update(.23,{reduced:true});assert.equal(host.children[0].attrs.visibility,'hidden');
console.log('Main scene 402 desktop/mobile frames preserve monitor, reverse deterministically, reduced motion static; new early approach and same-photo light accents PASS');