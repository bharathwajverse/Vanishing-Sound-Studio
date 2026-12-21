import assert from 'node:assert/strict';
import {fitScopeFrame} from './scope-layout.mjs';
import * as T from 'three';
for(const [width,height,safe] of [[1024,768,{left:320,right:995,top:100,bottom:480}],[390,844,{left:15,right:375,top:80,bottom:280}]]){
 const camera=new T.PerspectiveCamera(39,width/height,.05,75);camera.position.set(0,0,4);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 const corners=[[-1.5,-.8,0],[1.5,-.8,0],[1.5,.8,0],[-1.5,.8,0]].map(p=>new T.Vector3(...p));
 const bounds=()=>{const a=corners.map(p=>{let t=p.clone().project(camera);return [(t.x+1)*width/2,(1-t.y)*height/2]});return {left:Math.min(...a.map(p=>p[0])),right:Math.max(...a.map(p=>p[0])),top:Math.min(...a.map(p=>p[1])),bottom:Math.max(...a.map(p=>p[1]))}};
 const raw=bounds();const unweighted=fitScopeFrame({width,height,bounds:raw,safe,weight:0});assert(unweighted.zoom===1&&unweighted.offsetX===0&&unweighted.offsetY===0);
 const fit=fitScopeFrame({width,height,bounds:raw,safe});camera.zoom=fit.zoom;camera.setViewOffset(width,height,fit.offsetX,fit.offsetY,width,height);const got=bounds();for(const [side,sign] of [['left',1],['right',-1],['top',1],['bottom',-1]])assert(sign*(got[side]-safe[side])>=-.001,`${width}: ${side}`);
}
console.log('PASS actual Three.js projections fit all four scope corners at desktop/portrait; weight 0 preserves original shot.');

assert.equal(fitScopeFrame({width:1400,height:800,bounds:{left:450,top:300,right:950,bottom:500},safe:{left:30,top:180,right:1370,bottom:650},maxZoom:1.28}).zoom,1.28);
