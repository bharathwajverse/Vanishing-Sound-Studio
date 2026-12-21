import assert from 'node:assert/strict';
import {createPrecisionScope, scopeGrid, cursorSamples, heldCursorSamples, routeProbe, SCOPE_SIZE,SCOPE_GEOMETRY, WINDOW_SAMPLES} from './precision-scope.mjs';
import {tracePoint} from './sample-bridge.mjs';
const traces=[],labels=[];let path=[];
const ctx={setTransform(){},createLinearGradient(){return{addColorStop(){}}},fillRect(){},strokeRect(){},arc(){},fill(){},closePath(){},fillText(text,x,y){labels.push({text,x,y,font:this.font})},beginPath(){path=[]},moveTo(x,y){path.push([x,y])},lineTo(x,y){path.push([x,y])},stroke(){if(path.length===WINDOW_SAMPLES&&(this.globalAlpha??1)===1)traces.push({points:[...path],weight:this.lineWidth})}};
globalThis.document={createElement(){return{getContext(){return ctx}}}};
class Texture{dispose(){}}class Geometry{dispose(){}}class Material{dispose(){}}class Mesh{constructor(geometry,material){Object.assign(this,{geometry,material,position:{}})}}
const scope=createPrecisionScope({CanvasTexture:Texture,PlaneGeometry:Geometry,MeshBasicMaterial:Material,Mesh,SRGBColorSpace:1,LinearFilter:1});
const L=Float32Array.from({length:1000},(_,i)=>Math.sin(i*.05)*.4),R=L.map(x=>-x),M=L.map((x,i)=>(x+R[i])/2),clip={L,R,M};
scope.update(clip,10,1,100,false,true);
assert.deepEqual(labels.map(x=>x.text),['L','R','M']);assert(labels.every(x=>x.font.includes('86px')));assert(traces.length===3&&traces[0].weight===7.5&&traces[2].weight===9);
for(let i=0;i<WINDOW_SAMPLES;i++){const idx=((10-WINDOW_SAMPLES+1+i)%1000+1000)%1000;assert(Math.abs(traces[0].points[i][1]-(scopeGrid(true).lanes[0]-scopeGrid(true).amp*L[idx]))<1e-9);assert(Math.abs(traces[1].points[i][1]-(scopeGrid(true).lanes[1]-scopeGrid(true).amp*R[idx]))<1e-9);assert.equal(traces[2].points[i][1],scopeGrid(true).lanes[2]);assert(traces[0].points[i][0]===traces[1].points[i][0]&&traces[0].points[i][0]===traces[2].points[i][0]);}
// Assert identical sample coordinates from the *actual canvas vertices* to the 3D bridge.
for(let ch=0;ch<2;ch++)for(const i of [0,20,410,959]){
 const idx=((10-WINDOW_SAMPLES+1+i)%1000+1000)%1000,value=[L,R][ch][idx];
 const [x,y]=traces[ch].points[i],world=tracePoint(ch,i,value,true);
 assert(Math.abs(world[0]-(SCOPE_GEOMETRY.x+(x-SCOPE_SIZE.width*.5)*SCOPE_GEOMETRY.width/SCOPE_SIZE.width))<1e-10);
 assert(Math.abs(world[1]-(SCOPE_GEOMETRY.y+(SCOPE_SIZE.height*.5-y)*SCOPE_GEOMETRY.height/SCOPE_SIZE.height))<1e-10);
}
assert.equal(scopeGrid(true).amp,178);
for(const compact of [false,true]){
 const live=cursorSamples(clip,10,compact);assert.equal(live[0].index,10);assert.equal(live[2].value,0);assert(live.every(q=>q.x===scopeGrid(compact).right));
 for(const ch of [0,1]){const a=routeProbe(live[ch],live[2],0),b=routeProbe(live[ch],live[2],1);assert.deepEqual(a,[live[ch].x,live[ch].y]);assert(Math.abs(b[0]-live[2].x)<1e-9&&Math.abs(b[1]-live[2].y)<1e-9);assert(routeProbe(live[ch],live[2],.5)[0]>scopeGrid(compact).right);}
 const held=heldCursorSamples(clip,10,8,compact);assert.equal(held[0].index,8);assert(held[0].x<live[0].x);assert.equal(held[0].value,L[8]);assert.equal(heldCursorSamples(clip,10,11,compact),null);
}

// A paused viewport mode change must redraw despite equal clip/index/mono and <31ms.
labels.length=traces.length=0;scope.update(clip,10,1,101,false,false);assert(labels.length>3);assert(traces.length===3);
console.log('PASS compact scope: 3 large labels, actual aligned 960 sample vertices, equal scales, true flat Mono and responsive redraw while paused');
