import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {audioRibbonSamples,rollingRibbonRms,VISUALIZER_RMS_SAMPLES,drawSilkRibbon,RIBBON_STYLE} from './ribbon-math.mjs';
import {visualizerSvgPaths} from './hero-plate.mjs';
const require=createRequire(import.meta.url),Vanish=require('./core.js');
assert.equal(VISUALIZER_RMS_SAMPLES,Vanish.SR*.08);
let minGain=1,maxGain=0;
for(const kind of ['opposite','layered','same']){
 const clip=Vanish.clip(kind);
 for(const index of [0,96,1920,4800,9600,24000,48000,191999,192002]){
  const bands=[0,1,2].map(ch=>audioRibbonSamples(ch,clip,index));
  for(let ch=0;ch<3;ch++){
   const source=clip[['L','R','M'][ch]],n=source.length;let sum=0;
   for(let j=0;j<VISUALIZER_RMS_SAMPLES;j++){const a=source[((index-j)%n+n)%n];sum+=a*a;}
   const b=bands[ch];assert.ok(Math.abs(b.rms-Math.sqrt(sum/VISUALIZER_RMS_SAMPLES))<1e-12);
   assert.equal(b.data[0],0);assert.equal(b.widths[0],0);assert.equal(b.data.at(-1),0);assert.equal(b.widths.at(-1),0);
   assert.ok(b.data.every((v,i)=>Number.isFinite(v)&&Math.abs(v)+b.widths[i]<=.321));assert.ok(b.widths.every(w=>w>=0));assert.ok(b.gain>=0&&b.gain<=1);
   if(b.rms>0){minGain=Math.min(minGain,b.gain);maxGain=Math.max(maxGain,b.gain);assert.ok(b.widths.some(v=>v>0));}
  }
  if(kind==='opposite'){assert.equal(bands[0].rms,bands[1].rms);assert.equal(bands[0].gain,bands[1].gain);assert.equal(bands[2].rms,0);assert.equal(bands[2].gain,0);assert.ok(bands[2].silent);assert.ok(bands[2].data.every(v=>v===0)&&bands[2].widths.every(v=>v===0));}
  if(kind==='layered'){assert.ok(bands[2].rms>0&&bands[2].gain>0&&!bands[2].silent);}
  if(kind==='same'){assert.equal(bands[0].rms,bands[1].rms);assert.equal(bands[1].rms,bands[2].rms);assert.equal(bands[0].gain,bands[1].gain);assert.equal(bands[1].gain,bands[2].gain);}
 }
}
const opposite=Vanish.clip('opposite'),silent=audioRibbonSamples(2,opposite,0,{previousGain:1});
assert.equal(silent.gain,0,'zero never has a smoothing tail');const svg=visualizerSvgPaths(silent,2);assert.equal(svg.outline,'');assert.ok(svg.core.match(/[ML][\d.]+ 199\.00/g).length===silent.data.length);
const frozen=audioRibbonSamples(0,opposite,48000,{previousGain:.32,active:false});assert.equal(frozen.gain,.32,'pause holds the existing band');
const actual=audioRibbonSamples(0,opposite,48000);assert.ok(visualizerSvgPaths(actual,0).outline.endsWith('Z'));
let fills=0,strokes=0,path=[];const ctx={createLinearGradient(){return{addColorStop(){}}},beginPath(){path=[]},moveTo(x,y){path.push([x,y])},lineTo(x,y){path.push([x,y])},closePath(){},fill(){fills++},stroke(){strokes++}};
drawSilkRibbon(ctx,{...silent,left:30,right:431,y:199,amp:90,color:RIBBON_STYLE.colors[2],decorative:true,mainWidth:1.8});assert.equal(fills,0);assert.equal(strokes,1);assert.ok(path.every(p=>p[1]===199));
const source=fs.readFileSync('hero-plate.mjs','utf8');assert.include?assert.include(source,'AUDIO-REACTIVE VISUALIZER'):assert.ok(source.includes('AUDIO-REACTIVE VISUALIZER'));assert.ok(!source.includes('20 ms · ±0.5 FS · ALIGNED PCM'));assert.ok(source.includes('audioRibbonSamples(ch,clipData,index'));assert.ok(source.includes('M / PREVIEW'));
console.log('PASS 80ms rolling actual RMS, opposite/layered/identical energy, non-clipping artwork bounds, pause hold, immediate flat zero in SVG/Canvas, explicit visualizer labeling. Gain range '+minGain.toFixed(3)+'–'+maxGain.toFixed(3));
