import {svgTrace} from './precision-scope.mjs';
import {mountAdmission} from './admission.js';
import {createEntryCue} from './entry-cue.mjs';
import {pickHeldPair} from './held-pair.mjs';
import {mountPressWorld} from './editorial-world.js';
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let world=null, clip=null,index=0,mono=0,playing=false,progress=0,current=-1,pending=0,fallbackReady=true;
const fallback=$('fallback'),nav=[...document.querySelectorAll('[data-nav]')];
const visual=$('visual'),beat=$('opening-beat'),skip=$('skip-intro');
let introTimers=[],scrollFrame=0,monoTimer=0,chapterMotion=null,extent=1,originY=0,proofY=0,lastActive=-1,lastFallback=0,lastFallbackClip=null,lastFallbackIndex=null,lastFallbackMode=null;
function finishOpening(){introTimers.forEach(clearTimeout);introTimers=[];visual.dataset.opening='done';skip.hidden=true;world?.skip();}
function opening(){
 introTimers.forEach(clearTimeout);if(reduce.matches||progress>.025){finishOpening();return;}
 visual.dataset.opening='playing';skip.hidden=false;world?.replay();
 beat.innerHTML='<span>01 / THE MATERIAL</span><strong>Every sound begins with motion.</strong>';
 introTimers=[setTimeout(()=>{beat.innerHTML='<span>02 / THE RECORDING</span><strong>Two channels. One world.</strong>';},1050),setTimeout(()=>{beat.innerHTML='<span>03 / THE EXPERIENCE</span><strong>Listen for what disappears.</strong>';},2260),setTimeout(()=>{finishOpening();},3330)];
}
skip.addEventListener('click',()=>{finishOpening();$('advance').focus({preventScroll:true});});
reduce.addEventListener('change',()=>{if(reduce.matches)finishOpening();});

const texts=[
 {kicker:'A studio transmission. An invisible phenomenon.',title:'Sound can<br>disappear.',story:'Walk into the signal. Hear two channels, then discover what is lost when they become one.',button:'Enter the listening bench',stage:'THE OBJECT'},
 {kicker:'Two channels / one recording',title:'Two independent<br> voices.',story:'The copper and blue traces show the same 20 ms of left and right audio. Play the recording, then compare Mono.',button:'Reveal the mono result',stage:'THE SOUND'},
 {kicker:'A dimension disappears',title:'One shared<br> direction.',story:'Mono keeps the average. Opposite components disappear; shared components survive. Freeze a pair, then discover the missing direction.',button:'Discover the mathematics',stage:'THE PROOF'}
];
const clamp=x=>Math.max(0,Math.min(1,x));
function useFallback(){$('visual').dataset.renderer='compatible';fallbackReady=true;fallback.style.display='block';fallback.style.visibility='visible';$('world-status').textContent='SIGNAL STUDY · COMPATIBLE VIEW';drawFallback();window.VanishAudio?.requestFrame?.();}
try{world=mountPressWorld($('world'),{onStatus:s=>{if(s==='fallback'){useFallback();return;} $('world-status').textContent='LIVE 3D · SIGNAL STUDY';$('visual').dataset.renderer='webgl';fallbackReady=false;fallback.style.visibility='hidden';window.VanishAudio?.requestFrame?.();}});if(!world)useFallback();}catch(e){console.warn('Compatible renderer enabled:',e);useFallback();}
function drawFallback(){
 if(!fallbackReady)return;
 const cross=clamp((progress-.24)/.32);
 $('fallbackSpeaker').style.opacity=String(1-cross*.76);$('fallbackSpeaker').style.transform='scale('+(1+cross*.035)+')';
 $('fallbackSignals').style.opacity=String(cross);
 if(!clip)return;
 const now=performance.now();if(lastFallbackClip===clip&&lastFallbackIndex===index&&lastFallbackMode===mono)return;if(lastFallbackClip===clip&&lastFallbackMode===mono&&now-lastFallback<31)return;lastFallback=now;lastFallbackClip=clip;lastFallbackIndex=index;lastFallbackMode=mono;
 function path(data,y){return svgTrace(data,index,{y});}
 $('traceL').setAttribute('d',path(clip.L,173));$('traceR').setAttribute('d',path(clip.R,282));$('traceM').setAttribute('d',path(clip.M,391));
 $('traceM').setAttribute('opacity',mono?'1':'.55');$('traceL').setAttribute('opacity','1');$('traceR').setAttribute('opacity','1');
}
function setChapter(p){
 const c=p<.34?0:p<.78?1:2;if(c===current)return;current=c;
  $('visual').dataset.phase=String(c);$('world').dataset.worldRegion=c===0?'full':'right';const a=texts[c];$('chapter-kicker').textContent=a.kicker;$('chapter-title').innerHTML=a.title;$('chapter-story').textContent=a.story;$('advance').querySelector('span').textContent=a.button;$('stage-label').textContent=a.stage;$('chapter-number').textContent='0'+(c+1);
 if(chapterMotion)chapterMotion.cancel();const copy=$('copy');if(!reduce.matches&&copy.animate)chapterMotion=copy.animate([{transform:'translateY(9px)'},{transform:'translateY(0)'}],{duration:350,easing:'cubic-bezier(.22,.7,.25,1)'});
}
function place(p,scripted=false){
 progress=clamp(p); if(progress>.025&&visual.dataset.opening==='playing')finishOpening();
 const smooth=(a,b)=>{const t=clamp((progress-a)/(b-a));return t*t*(3-2*t);};
 const move=smooth(.35,.53), dark=smooth(.19,.40);
 visual.style.setProperty('--move',move.toFixed(4));visual.style.setProperty('--dark',dark.toFixed(4));
 const iris=0;visual.dataset.iris='idle';visual.style.setProperty('--iris','0');visual.dataset.travel=(!reduce.matches&&progress>.225&&progress<.48)?'active':'idle';
 visual.style.setProperty('--iris-size',(iris*120).toFixed(1)+'vmax');
 $('meter').style.width=(progress*100)+'%';setChapter(progress);
 world?.journey(progress,scripted);drawFallback();
}
function measureScroll(){const root=$('visual');originY=root.getBoundingClientRect().top+scrollY;extent=Math.max(1,root.offsetHeight-root.querySelector('.stage').offsetHeight);proofY=$('proof').getBoundingClientRect().top+scrollY;}
function onScroll(){pending=0;place((scrollY-originY)/extent,!!scrollFrame);const proof=proofY-scrollY<innerHeight*.55;const active=proof?3:current===2?1:current;if(active!==lastActive){lastActive=active;nav.forEach(n=>+n.dataset.nav===active?n.setAttribute('aria-current','location'):n.removeAttribute('aria-current'));}}
addEventListener('scroll',()=>{if(!pending&&!scrollFrame)pending=requestAnimationFrame(onScroll);},{passive:true});function onResize(){measureScroll();onScroll();}addEventListener('resize',onResize,{passive:true});const dock=$('visual').querySelector('.console');new ResizeObserver(()=>{$('visual').style.setProperty('--console-height',Math.round(dock.getBoundingClientRect().height)+'px');}).observe(dock);
function go(p){
 cancelAnimationFrame(scrollFrame);if(pending){cancelAnimationFrame(pending);pending=0;}measureScroll();const end=originY+extent*p,start=scrollY;
 if(reduce.matches){scrollTo({top:end,behavior:'instant'});return;}
 const duration=p===0?1900:p===.59?2950:1650,origin=performance.now();
 function frame(t){const x=clamp((t-origin)/duration),e=x*x*(3-2*x);scrollTo({top:start+(end-start)*e,behavior:'instant'});onScroll();if(x<1)scrollFrame=requestAnimationFrame(frame);else scrollFrame=0;}
 scrollFrame=requestAnimationFrame(frame);
}
for(const name of ['wheel','touchstart','pointerdown'])addEventListener(name,()=>{cancelAnimationFrame(scrollFrame);scrollFrame=0;},{passive:true});
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End','Escape'].includes(e.key)){cancelAnimationFrame(scrollFrame);scrollFrame=0;}});

$('advance').addEventListener('click',()=>{if(current===0){finishOpening();go(.59);}else if(current===1){$('mono').click();clearTimeout(monoTimer);if(reduce.matches)go(1);else monoTimer=setTimeout(()=>{if($('mono').getAttribute('aria-pressed')==='true')go(1);},650);}else {$('proof').scrollIntoView({behavior:reduce.matches?'instant':'smooth'});$('proof-title').focus({preventScroll:true});}});
$('start-listen').addEventListener('click',()=>{finishOpening();$('play').click();});
$('replay').addEventListener('click',()=>{if(playing)$('play').click();scrollTo({top:0,behavior:'instant'});onScroll();admit(true);});
$('return').addEventListener('click',()=>{$('stereo').click();go(.59);});
$('play').addEventListener('click',()=>{/* Play stays at the speaker first; Enter or scrolling moves into the signal. */});
$('mono').addEventListener('click',()=>clearTimeout(monoTimer));
$('stereo').addEventListener('click',()=>clearTimeout(monoTimer));
for(const name of ['wheel','touchstart','pointerdown'])addEventListener(name,()=>clearTimeout(monoTimer),{passive:true});
const cue=createEntryCue({canPlay:()=>!playing&&!mono&&!reduce.matches&&document.visibilityState==='visible'&&document.documentElement.dataset.admission==='active',getVolume:()=>Number($('volume').value)/100});
for(const id of ['play','start-listen','mono'])$(id).addEventListener('click',cue.cancel,{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cue.cancel()});reduce.addEventListener('change',()=>{if(reduce.matches)cue.cancel()});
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
 clip=c;index=i;mono=m;playing=p;const heroPlay=$('start-listen');if(heroPlay.dataset.playing!==String(p)){heroPlay.innerHTML=p?'Pause recording <span aria-hidden="true">Ⅱ</span>':'Play recording <span aria-hidden="true">▷</span>';heroPlay.dataset.playing=String(p);}world?.update(c,i,m,p);drawFallback();return !fallbackReady;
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
$('left').addEventListener('input',()=>sample());$('right').addEventListener('input',()=>sample());$('capture-sample').addEventListener('click',()=>{if(!clip)return;const k=playing&&!reduce.matches?window.VanishAudio?.readIndex?.()??index:index;const i=((k%clip.L.length)+clip.L.length)%clip.L.length;$('left').step='any';$('right').step='any';$('left').value=heldPair?.l??clip.L[i];$('right').value=heldPair?.r??clip.R[i];sample();});
$('null-a').addEventListener('input',()=>{const a=+$('null-a').value;$('left').step='any';$('right').step='any';$('left').value=fixedM+a;$('right').value=fixedM-a;$('aVal').textContent=a.toFixed(3);sample(true);});document.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{$('left').value=b.dataset.l;$('right').value=b.dataset.r;sample();}));
sample();onResize();finishOpening();
function admit(force=false){
 const done=()=>{cue.cancel();finishOpening();document.documentElement.removeAttribute('data-admission');};
 document.documentElement.dataset.admission='active';
 try{mountAdmission({clip:Vanish.clip('opposite'),root:document.querySelector('main'),onDone:done,onCueEnter:e=>cue.play(e),force});if(document.documentElement.dataset.admission==='active'&&!reduce.matches)world?.replay();}catch(e){console.warn('Optional opening unavailable',e);done();}
}
$('replay-admission').addEventListener('click',()=>{if(playing)$('play').click();cancelAnimationFrame(scrollFrame);scrollTo({top:0,behavior:'instant'});onScroll();admit(true);});
admit();

if(new URLSearchParams(location.search).has('qa')){
 const report=$('qa-report');report.hidden=false;let frameTimes=[],last=0,begin=performance.now(),longTasks=0,lastReport=0,longTaskSupported=false;
 try{new PerformanceObserver(list=>{longTasks+=list.getEntries().length;}).observe({type:'longtask',buffered:false});longTaskSupported=PerformanceObserver.supportedEntryTypes.includes('longtask');}catch{}
 $('qa-reset').onclick=()=>{frameTimes=[];last=0;begin=performance.now();longTasks=0;};
 function measure(t){if(last&&t-last<1000&&document.visibilityState==='visible')frameTimes.push(t-last);last=t;if(frameTimes.length>4000)frameTimes.shift();if(t-lastReport>500){lastReport=t;let sorted=[...frameTimes].sort((a,b)=>a-b),mean=sorted.reduce((a,b)=>a+b,0)/Math.max(1,sorted.length);$('qa-output').textContent=`rAF samples: ${sorted.length}\nMean interval: ${mean.toFixed(1)} ms\np95: ${(sorted[Math.floor(sorted.length*.95)]||0).toFixed(1)} ms\nLong tasks: ${longTaskSupported?longTasks:'N/A'}\nElapsed: ${((t-begin)/1000).toFixed(1)} s\nJourney: ${progress.toFixed(3)}\nMode: ${mono?'Mono':'Stereo'}\n${$('world-status').textContent}`;}requestAnimationFrame(measure);}requestAnimationFrame(measure);
}
