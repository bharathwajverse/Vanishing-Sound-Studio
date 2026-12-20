import {pickHeldPair} from './held-pair.mjs';
import {mountPressWorld} from './press-world.js';
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let world=null, clip=null, index=0, mono=0, playing=false, progress=0, current=-1, pending=0, fallbackReady=false;
const fallback=$('fallback');
const texts=[
 {kicker:'A study in information loss',title:'The vanishing<br> <em>sound.</em>',story:'A recording can hold something you hear, and something you will never get back.',button:'Enter the signal',stage:'THE ORIGIN'},
 {kicker:'Two voices. One recording.',title:'Inside<br> <em>the wave.</em>',story:'This is a visual abstraction of two independent channels, not the inside of the loudspeaker. Listen, then follow them to the shared axis.',button:'Follow the signal',stage:'THE SIGNAL'},
 {kicker:'One dimension disappears',title:'The missing<br> <em>direction.</em>',story:'Switch to Mono. What is shared survives along the mint axis. An opposite component disappears. The original stereo remains available.',button:'Discover why',stage:'THE TRANSFORMATION'}
];
const clamp=x=>Math.max(0,Math.min(1,x));
function useFallback(){fallbackReady=true;fallback.style.display='block';fallback.style.visibility='visible';$('world-status').textContent='SIGNAL STUDY · COMPATIBLE VIEW';drawFallback();}
try{world=mountPressWorld($('world'),{onStatus:s=>{if(s==='fallback'){useFallback();return;} $('world-status').textContent='LIVE 3D · SIGNAL STUDY';}});if(!world)useFallback();else if(!fallbackReady)fallback.style.visibility='hidden';}catch(e){console.warn('Compatible renderer enabled:',e);useFallback();}
function drawFallback(){
 if(!fallbackReady)return;
 const cross=clamp((progress-.27)/.40), t=mono?1:0, upper=310+70*t, lower=450-70*t;
 $('fallbackSpeaker').setAttribute('opacity',String(1-cross));$('fallbackSpeaker').setAttribute('transform','translate('+(-180*cross)+' '+(-130*cross)+') scale('+(1+cross*.75)+')');
 $('fallbackSignals').setAttribute('opacity',String(cross));
 if(!clip)return;
 function path(data,y){let a='';for(let i=0;i<160;i++){const x=90+i*5.1,p=(index+i*5)%data.length;a+=(i?'L':'M')+x.toFixed(1)+' '+(y-155*data[p]).toFixed(1)+' ';}return a;}
 $('traceL').setAttribute('d',path(clip.L,upper));$('traceR').setAttribute('d',path(clip.R,lower));$('traceM').setAttribute('d',path(clip.M,380));$('traceM').setAttribute('opacity',mono?'1':'.36');
 $('traceL').setAttribute('opacity',mono?'.5':'1');$('traceR').setAttribute('opacity',mono?'.5':'1');
}
function setChapter(p){
 const c=p<.30?0:p<.76?1:2;if(c===current)return;current=c;
 const a=texts[c];$('chapter-kicker').textContent=a.kicker;$('chapter-title').innerHTML=a.title;$('chapter-story').textContent=a.story;$('advance').innerHTML=a.button;$('stage-label').textContent=a.stage;$('chapter-number').textContent='0'+(c+1)+' / 03';
 document.querySelectorAll('[data-nav]').forEach(n=>{if(+n.dataset.nav===c)n.setAttribute('aria-current','location');else n.removeAttribute('aria-current');});
 $('copy').classList.remove('reveal');void $('copy').offsetWidth;$('copy').classList.add('reveal');
}
function place(p){
 progress=clamp(p);$('meter').style.width=(progress*100)+'%';setChapter(progress);
 world?.journey(progress);drawFallback();
}
function onScroll(){pending=0;const root=$('visual');const total=root.offsetHeight-$('visual').querySelector('.stage').offsetHeight;place(-root.getBoundingClientRect().top/Math.max(1,total));}
addEventListener('scroll',()=>{if(!pending)pending=requestAnimationFrame(onScroll);},{passive:true});addEventListener('resize',onScroll,{passive:true});
function go(p){const root=$('visual');const total=root.offsetHeight-root.querySelector('.stage').offsetHeight;scrollTo({top:root.offsetTop+Math.max(0,total)*p,behavior:reduce.matches?'instant':'smooth'});}
$('advance').addEventListener('click',()=>{if(current===0)go(.69);else if(current===1)go(1);else {$('proof').scrollIntoView({behavior:reduce.matches?'instant':'smooth'});$('proof-title').focus({preventScroll:true});}});
$('replay').addEventListener('click',()=>{go(0);world?.replay();});
$('return').addEventListener('click',()=>{$('stereo').click();go(.69);$('play').focus({preventScroll:true});});
$('play').addEventListener('click',()=>{/* Play stays at the speaker first; Enter or scrolling moves into the signal. */});
$('mono').addEventListener('click',()=>{if(progress<.83)go(1);});
let heldPair=null;
window.VanishRoom={update(c,i,m,p){
 const changed=clip!==c;
 if(changed)$('rms').textContent=Vanish.rms(c.M).toFixed(3);
 if(m&&(changed||!mono)){
  heldPair=pickHeldPair(c,i);const el=$('held-pair');
  if(heldPair){const fmt=v=>(Math.abs(v)<.0005?0:v).toFixed(3);
   el.textContent='Frozen sample #'+heldPair.index+' · L '+fmt(heldPair.l)+' · R '+fmt(heldPair.r)+' · Mean '+fmt(heldPair.average)+' (rounded)';
   el.hidden=false;
  }
 } else if(!m&&mono){$('held-pair').hidden=true;}
 if(changed&&!m){heldPair=null;}
 clip=c;index=i;mono=m;playing=p;world?.update(c,i,m,p);drawFallback();
}};
let fixedM=0;
function sample(keepM=false){
 const l=+$('left').value,r=+$('right').value,m=Vanish.mix(l,r),fmt=v=>(Math.abs(v)<.00005?0:v).toFixed(3);
 for(const [id,v] of [['leftVal',l],['rightVal',r],['eqL',l],['eqR',r],['eqOut',m]])$(id).textContent=fmt(v);
 if(!keepM){fixedM=m;const a=(l-r)/2,limit=1-Math.abs(m);$('null-a').min=String(-limit);$('null-a').max=String(limit);$('null-a').value=String(a);$('aVal').textContent=fmt(a);} $('family-text').textContent='m = '+fmt(fixedM)+'; (m + a, m − a) has the same average.';
 const x=170+l*110,y=145-r*110,ox=170+m*110,oy=145-m*110;
 $('inputDot').setAttribute('cx',x);$('inputDot').setAttribute('cy',y);$('outputDot').setAttribute('cx',ox);$('outputDot').setAttribute('cy',oy);$('projection').setAttribute('d',`M${x} ${y}L${ox} ${oy}`);
 $('proof-explain').textContent=Math.abs(m)<1e-9?'This stereo pair lies in the null space. Its mono output is zero.':Math.abs(l-r)<1e-9?'The pair lies in the shared direction. Averaging keeps that amplitude.':'The projection keeps the shared component and discards the opposing component.';
}
$('left').addEventListener('input',()=>sample());$('right').addEventListener('input',()=>sample());$('capture-sample').addEventListener('click',()=>{if(!clip)return;const i=((index%clip.L.length)+clip.L.length)%clip.L.length;$('left').step='any';$('right').step='any';$('left').value=heldPair?.l??clip.L[i];$('right').value=heldPair?.r??clip.R[i];sample();});
$('null-a').addEventListener('input',()=>{const a=+$('null-a').value;$('left').step='any';$('right').step='any';$('left').value=fixedM+a;$('right').value=fixedM-a;$('aVal').textContent=a.toFixed(3);sample(true);});document.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{$('left').value=b.dataset.l;$('right').value=b.dataset.r;sample();}));
sample();onScroll();
if(new URLSearchParams(location.search).has('qa')){
 const report=$('qa-report');report.hidden=false;let frameTimes=[],last=0,begin=performance.now(),longTasks=0,lastReport=0,longTaskSupported=false;
 try{new PerformanceObserver(list=>{longTasks+=list.getEntries().length;}).observe({type:'longtask',buffered:false});longTaskSupported=PerformanceObserver.supportedEntryTypes.includes('longtask');}catch{}
 $('qa-reset').onclick=()=>{frameTimes=[];last=0;begin=performance.now();longTasks=0;};
 function measure(t){if(last&&t-last<1000&&document.visibilityState==='visible')frameTimes.push(t-last);last=t;if(frameTimes.length>4000)frameTimes.shift();if(t-lastReport>500){lastReport=t;let sorted=[...frameTimes].sort((a,b)=>a-b),mean=sorted.reduce((a,b)=>a+b,0)/Math.max(1,sorted.length);$('qa-output').textContent=`rAF samples: ${sorted.length}\nMean interval: ${mean.toFixed(1)} ms\np95: ${(sorted[Math.floor(sorted.length*.95)]||0).toFixed(1)} ms\nLong tasks: ${longTaskSupported?longTasks:'N/A'}\nElapsed: ${((t-begin)/1000).toFixed(1)} s\nJourney: ${progress.toFixed(3)}\nMode: ${mono?'Mono':'Stereo'}\n${$('world-status').textContent}`;}requestAnimationFrame(measure);}requestAnimationFrame(measure);
}
