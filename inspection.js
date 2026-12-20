import * as T from 'three';
import {makeMonitor,studioEnvironment,lightProduct} from './speaker-studio.js';
import {legacyObject} from './legacy-inspection.js';
const status=document.getElementById('status'),canvas=document.getElementById('compare'),save=document.getElementById('save');
try{
 const ctx=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});if(!ctx)throw Error('WebGL2 unavailable');
 const renderer=new T.WebGLRenderer({canvas,context:ctx,preserveDrawingBuffer:true,antialias:true});
 renderer.setPixelRatio(1);renderer.setSize(1200,1620,false);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 const env=studioEnvironment(renderer);
 const scenes=[new T.Scene(),new T.Scene()];
 for(const scene of scenes){scene.background=new T.Color('#1a1b1c');scene.environment=env.texture;scene.environmentIntensity=.48;lightProduct(scene);}
 legacyObject(scenes[0]);scenes[1].add(makeMonitor(4.30).group);
 const poses=[[[0,0,16],[0,0,0],37],[[9,3,14],[0,.4,0],38],[[5.2,1.8,7.3],[1.55,.5,-.26],29]];
 renderer.setScissorTest(true);
 for(let j=0;j<3;j++)for(let k=0;k<2;k++){
  const camera=new T.PerspectiveCamera(poses[j][2],600/540,.05,100);camera.position.set(...poses[j][0]);camera.lookAt(...poses[j][1]);
  renderer.setViewport(k*600,(2-j)*540,600,540);renderer.setScissor(k*600,(2-j)*540,600,540);renderer.render(scenes[k],camera);
 }
 status.textContent='Rendered WebGL2 · 1200 × 1620 · front / oblique / macro · exact paired geometry';
 save.disabled=false;
 save.onclick=()=>canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Vanishing-Sound-Matched-Object-Stills.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);},'image/png');
}catch(e){status.textContent='WebGL2 inspection unavailable; no stills were generated. '+e.message;}
