import assert from 'node:assert/strict';
import {RIBBON_STYLE,ribbonEnvelope,ribbonLobeWidth,ambientRibbonSamples,drawSilkRibbon} from './ribbon-math.mjs';
import {createPrecisionScope,scopeGrid,WINDOW_SAMPLES,CHANNEL_COLORS} from './precision-scope.mjs';
assert.deepEqual(RIBBON_STYLE.colors,CHANNEL_COLORS);
assert.equal(ribbonEnvelope(0),0);assert.equal(ribbonEnvelope(1),0);assert.equal(ribbonLobeWidth(.5,0),0);
for(let i=0;i<=100;i++){assert.ok(ribbonEnvelope(i/100)>=0&&ribbonEnvelope(i/100)<=1);assert.ok(ribbonLobeWidth(i/100,.4)<=.4);}
for(let i=0;i<3;i++){const b=ambientRibbonSamples(i);assert.equal(b.data.length,241);assert.equal(b.data[0],0);assert.equal(b.data.at(-1),0);assert.equal(b.widths[0],0);assert.equal(b.widths.at(-1),0);assert.ok(Math.max(...b.widths)>.13);assert.ok(b.widths.every(v=>v>=0&&v<=.35));assert.ok(b.data.every(v=>Number.isFinite(v)&&Math.abs(v)<.5));}
let path=[],strokes=[],fills=0,labels=[],arcs=0;
const ctx={setTransform(){},createLinearGradient(){return{addColorStop(){}}},fillRect(){},strokeRect(){},arc(){arcs++},fill(){fills++},closePath(){},fillText(text){labels.push(text)},beginPath(){path=[]},moveTo(x,y){path.push([x,y])},lineTo(x,y){path.push([x,y])},stroke(){strokes.push({pts:[...path],alpha:this.globalAlpha??1,width:this.lineWidth})}};
const data=Float32Array.from({length:WINDOW_SAMPLES},(_,i)=>.4*Math.sin(i*.03));drawSilkRibbon(ctx,{data,left:30,right:300,y:100,amp:150,color:CHANNEL_COLORS[0]});
assert.ok(fills>=4);assert.ok(strokes.filter(s=>s.alpha<1).length>=4);
let core=strokes.filter(s=>s.alpha===1).at(-1);assert.equal(core.pts.length,WINDOW_SAMPLES);
for(let i=0;i<data.length;i++)assert.deepEqual(core.pts[i],[30+270*i/(data.length-1),100-data[i]*150]);
strokes=[];fills=0;drawSilkRibbon(ctx,{data:new Float32Array(WINDOW_SAMPLES),left:30,right:300,y:100,amp:150,color:CHANNEL_COLORS[2]});assert.equal(fills,0);assert.equal(strokes.length,1);assert.equal(strokes[0].pts.length,WINDOW_SAMPLES);assert.ok(strokes[0].pts.every(q=>q[1]===100));
globalThis.document={createElement(){return{getContext(){return ctx}}}};
class Texture{dispose(){}}class Geometry{dispose(){}}class Material{dispose(){}}class Mesh{constructor(geometry,material){Object.assign(this,{geometry,material,position:{}})}}
const scope=createPrecisionScope({CanvasTexture:Texture,PlaneGeometry:Geometry,MeshBasicMaterial:Material,Mesh,SRGBColorSpace:1,LinearFilter:1});
const l=Float32Array.from({length:1000},(_,i)=>.4*Math.sin(i*.03)),r=l.map(v=>-v),m=l.map((v,i)=>(v+r[i])*.5),clip={L:l,R:r,M:m};labels=[];arcs=0;
scope.update(clip,0,false,100,false,false,0,null,true);assert.equal(scope.inspect().ambient,true);assert.ok(labels.includes('AMBIENT SIGNAL STUDY'));assert.ok(labels.includes('NO AUDIO'));assert.equal(arcs,0);assert.ok(!labels.some(s=>s.includes('ACTUAL TRACE')));
labels=[];arcs=0;scope.update(clip,0,false,101,false,false,0,null,false);assert.equal(scope.inspect().ambient,false);assert.ok(labels.some(s=>s.includes('ACTUAL TRACE')));assert.ok(arcs>0);
scope.update(clip,0,true,102,false,false,1,null,true);assert.equal(scope.inspect().ambient,false,'true mono never receives ambient artwork');
console.log('PASS shared silk math: distinct ambient lobes, exact full-resolution measured core, zero fill on cancellation, explicit ambient labels, no invented probes, immediate measured transition.');
