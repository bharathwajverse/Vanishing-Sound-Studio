import {svgTrace} from './precision-scope.mjs';
import {mountAdmission,createAdmissionGate} from './admission.js';
import {createEntryCue} from './entry-cue.mjs';
import {pickHeldPair} from './held-pair.mjs';
import {mountPressWorld} from './editorial-world.js';
import {mountApprovedHero} from './hero-plate.mjs';
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const openingGate=createAdmissionGate();
let world=null, clip=null,index=0,mono=0,playing=false,progress=0,current=-1,pending=0,fallbackReady=true;
const fallback=$('fallback'),nav=[...document.querySelectorAll('[data-nav]')];
const visual=$('visual'),beat=$('opening-beat'),skip=$('skip-intro');
const approvedHero=typeof mountApprovedHero==='function'?mountApprovedHero({world:$('world'),visual,status:$('world-status')}):{place(){},update(){},reset(){}};
let introTimers=[],scrollFrame=0,monoTimer=0,chapterMotion=[],extent=1,originY=0,proofY=0,lastActive=-1,lastFallback=0,lastFallbackClip=null,lastFallbackIndex=null,lastFallbackMode=null;
function finishOpening(){introTimers.forEach(clearTimeout);introTimers=[];visual.dataset.opening='done';skip.hidden=true;world?.skip();}
function opening(){
 introTimers.forEach(clearTimeout);if(reduce.matches||progress>.025){finishOpening();return;}
 visual.dataset.opening='playing';skip.hidden=false;world?.replay();
 beat.innerHTML='<span>01 / THE MATERIAL</span><strong>Every sound begins with motion.</strong>';
 introTimers=[setTimeout(()=>{beat.innerHTML='<span>02 / THE RECORDING</span><strong>Two channels. One world.</strong>';},1050),setTimeout(()=>{beat.innerHTML='<span>03 / THE EXPERIENCE</span><strong>Listen for what disappears.</strong>';},2260),setTimeout(()=>{finishOpening();},3330)];
}
skip.addEventListener('click',()=>{finishOpening();$('advance').focus({preventScroll:true});});
reduce.addEventListener('change',()=>{if(reduce.matches){finishOpening();chapterMotion.forEach(a=>a.cancel());chapterMotion=[];}});

const openingText={kicker:'A studio transmission. An invisible phenomenon.',title:'Sound can disappear.',story:'Walk into the signal. Hear two channels, then discover what is lost when they become one.',button:'Enter the listening bench',stage:'THE OBJECT'};
const results={
 opposite:{kicker:'The opposite components cancelled',title:'Silence.',story:'The two inputs remain visible. Their average is zero, so nothing survives in this Mono mix.'},
 layered:{kicker:'The shared component survives',title:'Only the bass<br> remains.',story:'The melody cancels. The bass is common to both channels and survives their average.'},
 same:{kicker:'The channels are identical',title:'The sound<br> stays.',story:'The two inputs agree at every sample. Their average is unchanged.'}
};
function chapterText(c){
 if(c===0)return openingText;
 if(!mono)return {kicker:'Two channels / one recording',title:'Two independent<br> voices.',story:(playing?'Listen to the two channels. ':'Press play to hear the recording. ')+'The copper and blue traces show the same 20 ms of left and right audio. The Mono trace is a prediction until you switch.',button:'Try Mono',stage:'THE SOUND'};
 if(c===1)return {...results[presetKind],story:(!playing?'Press play to hear the result. ':'')+results[presetKind].story+' Compare the live or paused traces and continue.',button:'Follow the result',stage:'THE SOUND'};
 return {...results[presetKind],story:(!playing?'Press play to hear the result. ':'')+results[presetKind].story+' Follow your frozen sample into the mathematics.',button:'Discover the mathematics',stage:'THE PROOF'};
}
const clamp=x=>Math.max(0,Math.min(1,x));
function useFallback(){$('visual').dataset.renderer='compatible';fallbackReady=true;fallback.style.display='block';fallback.style.visibility='visible';$('world-status').textContent='SIGNAL STUDY · COMPATIBLE VIEW';drawFallback();window.VanishAudio?.requestFrame?.();openingGate.report('compatible');}
try{world=mountPressWorld($('world'),{onStatus:s=>{if(s==='fallback'){useFallback();return;} $('world-status').textContent='LIVE 3D · ILLUSTRATIVE ROUTE';$('visual').dataset.renderer='webgl';fallbackReady=false;fallback.style.visibility='hidden';window.VanishAudio?.requestFrame?.();openingGate.report('webgl');}});if(!world)useFallback();}catch(e){console.warn('Compatible renderer enabled:',e);useFallback();}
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
function renderChapter(){
 const a=chapterText(current);$('chapter-kicker').textContent=a.kicker;$('chapter-title').innerHTML=a.title;$('chapter-story').textContent=a.story;$('advance').querySelector('span').textContent=a.button;$('stage-label').textContent=a.stage;
}
// Reversible editorial cuts: animate the words, not the control surface or camera.
function animateChapter(direction=1){
 chapterMotion.forEach(a=>a.cancel());chapterMotion=[];
 if(reduce.matches)return;
 const ease='cubic-bezier(.16,1,.3,1)';
 const beats=[['chapter-kicker',5,180,0],['chapter-title',14,380,15],['chapter-story',8,300,60]];
 for(const [id,durationShift,duration,delay] of beats){
  const el=$(id);if(!el?.animate)continue;
  chapterMotion.push(el.animate([{transform:'translateY('+durationShift*direction+'px)',opacity:.58},{transform:'translateY(0)',opacity:1}],{duration,delay,easing:ease,fill:'backwards'}));
 }
}
function setChapter(p){
 const c=p<.34?0:p<.78?1:2;if(c===current)return;const old=current;current=c;
 $('visual').dataset.phase=String(c);$('world').dataset.worldRegion=c===0?'full':'right';renderChapter();$('chapter-number').textContent='0'+(c+1);
 if(old!==-1)animateChapter(c>old?1:-1);
}
function place(p,scripted=false){
 progress=clamp(p); if(progress>.025&&visual.dataset.opening==='playing')finishOpening();
 const smooth=(a,b)=>{const t=clamp((progress-a)/(b-a));return t*t*(3-2*t);};
 const move=smooth(.35,.53), dark=smooth(.19,.40);
 visual.style.setProperty('--move',move.toFixed(4));visual.style.setProperty('--dark',dark.toFixed(4));
 const iris=0;visual.dataset.iris='idle';visual.style.setProperty('--iris','0');visual.dataset.travel=(!reduce.matches&&progress>.225&&progress<.48)?'active':'idle';
 visual.style.setProperty('--iris-size',(iris*120).toFixed(1)+'vmax');
 $('meter').style.width=(progress*100)+'%';setChapter(progress);
 world?.journey(progress,scripted);approvedHero.place(progress);drawFallback();
}
function measureScroll(){const root=$('visual');originY=root.getBoundingClientRect().top+scrollY;extent=Math.max(1,root.offsetHeight-root.querySelector('.stage').offsetHeight);proofY=$('proof').getBoundingClientRect().top+scrollY;}
function onScroll(){pending=0;place((scrollY-originY)/extent,!!scrollFrame);const proof=proofY-scrollY<innerHeight*.55;const active=proof?3:current===2?1:current;if(active!==lastActive){lastActive=active;nav.forEach(n=>+n.dataset.nav===active?n.setAttribute('aria-current','location'):n.removeAttribute('aria-current'));}}
addEventListener('scroll',()=>{if(!pending&&!scrollFrame)pending=requestAnimationFrame(onScroll);},{passive:true});let resizeFrame=0;
 function onResize(){
  if(resizeFrame)cancelAnimationFrame(resizeFrame);
  // Retain the previous normalized location, rather than reinterpreting the old
  // absolute scroll offset against the new journey height.
  const saved=progress,wasInside=extent>1&&saved>0&&saved<1&&scrollY<proofY-innerHeight*.55;
  cancelAnimationFrame(scrollFrame);scrollFrame=0;
  resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;measureScroll();if(wasInside)scrollTo({top:originY+extent*saved,behavior:'instant'});onScroll();});
 }addEventListener('resize',onResize,{passive:true});const dock=$('visual').querySelector('.console');new ResizeObserver(()=>{$('visual').style.setProperty('--console-height',Math.round(dock.getBoundingClientRect().height)+'px');}).observe(dock);
function go(p){
 cancelAnimationFrame(scrollFrame);if(pending){cancelAnimationFrame(pending);pending=0;}measureScroll();const end=originY+extent*p,start=scrollY;
 if(reduce.matches){scrollTo({top:end,behavior:'instant'});return;}
 const duration=p===0?1900:p===.59?2950:1650,origin=performance.now();
 function frame(t){const x=clamp((t-origin)/duration),e=x*x*(3-2*x);scrollTo({top:start+(end-start)*e,behavior:'instant'});onScroll();if(x<1)scrollFrame=requestAnimationFrame(frame);else scrollFrame=0;}
 scrollFrame=requestAnimationFrame(frame);
}
for(const name of ['wheel','touchstart','pointerdown'])addEventListener(name,()=>{cancelAnimationFrame(scrollFrame);scrollFrame=0;},{passive:true});
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End','Escape'].includes(e.key)){cancelAnimationFrame(scrollFrame);scrollFrame=0;}});

$('advance').addEventListener('click',()=>{
 if(current===0){finishOpening();go(.59);return;}
 if(!mono){$('mono').click();clearTimeout(monoTimer);if(reduce.matches)go(1);else monoTimer=setTimeout(()=>{if($('mono').getAttribute('aria-pressed')==='true')go(1);},650);return;}
 if(current===1){go(1);return;}
 $('proof').scrollIntoView({behavior:reduce.matches?'instant':'smooth'});$('proof-title').focus({preventScroll:true});
});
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
let heldPair=null,presetKind='opposite';
const presetNames={opposite:'Opposite channels',layered:'Bass + melody',same:'Identical channels'};
const examples={opposite:[.6,-.6],layered:[.5,-.1],same:[.6,.6]};
const fmtSample=v=>(Math.abs(v)<.0005?0:v).toFixed(3);
function showPair(pair){
 const carry=$('proof-carry');if(carry){carry.hidden=!pair;if(pair){$('carry-label').textContent=presetNames[pair.preset]+' / SAMPLE #'+pair.index;for(const [id,value] of [['carry-l',pair.l],['carry-r',pair.r],['carry-m',pair.average]])$(id).textContent=fmtSample(value);}}
 const el=$('held-pair');
 el.hidden=!pair;
 if(pair)el.textContent='Frozen sample #'+pair.index+' · L '+fmtSample(pair.l)+' · R '+fmtSample(pair.r)+' · Mean '+fmtSample(pair.average)+' (rounded)';
 $('capture-sample').disabled=!pair;
 $('capture-sample').textContent=pair?'Restore sample #'+pair.index:'Restore sample';
}
function setProofValues(l,r){
 $('left').step='any';$('right').step='any';$('left').value=String(l);$('right').value=String(r);sample();
}
function restorePair(){
 if(!heldPair)return;
 $('proof-source').textContent=presetNames[heldPair.preset]+' · Frozen sample #'+heldPair.index+(heldPair.source==='nearby'?' · Nearby aligned pair within ±2 ms of the playhead.':' · Captured at the playhead.');
 setProofValues(heldPair.l,heldPair.r);
}
function capturePair(c,i,kind,halfWindow,source){
 const pair=pickHeldPair(c,i,halfWindow);
 if(!pair)return;
 heldPair={...pair,preset:kind,source};
 showPair(heldPair);restorePair();
}
function resetProof(){
 heldPair=null;showPair(null);
 $('proof-source').textContent=presetNames[presetKind]+' · Illustrative example; no recording sample captured.';
 setProofValues(...examples[presetKind]);
}
function manualExample(){
 $('proof-source').textContent='Your example · Independent of the playing recording.'+(heldPair?' Restore sample #'+heldPair.index+' to return to your capture.':' Capture now to use the recording.');
}
function syncState(c,i,m,p,kind){
 const changed=clip!==c, changedMode=!!mono!==!!m, changedPlaying=playing!==p;
 if(kind&&presetNames[kind])presetKind=kind;
 if(changed){$('rms').textContent=Vanish.rms(c.M).toFixed(3);resetProof();}
 clip=c;index=i;mono=m;playing=p;
 if(m&&(changed||changedMode))capturePair(c,i,presetKind,96,'nearby');
 $('rms-label').textContent=mono?'MONO OUTPUT RMS':'MONO PREVIEW RMS';
 const heroPlay=$('start-listen');if(heroPlay.dataset.playing!==String(p)){heroPlay.innerHTML=p?'Pause recording <span aria-hidden="true">Ⅱ</span>':'Play recording <span aria-hidden="true">▷</span>';heroPlay.dataset.playing=String(p);}
 if(current>=0&&(changed||changedMode||changedPlaying)){renderChapter();if(current>0&&(changed||changedMode))animateChapter(m?1:-1);}
}
window.VanishRoom={inspect:()=>world?.inspect?.(),state:syncState,update(c,i,m,p){
 // The playback controller notifies us on state changes; fallback draws stay frame-driven.
 if(clip!==c||mono!==m||playing!==p)syncState(c,i,m,p,$('preset').value);
 index=i;world?.update(c,i,m,p,heldPair?.index??null);approvedHero.update(c,i,m,p);drawFallback();return !fallbackReady;
}};
let fixedM=0;
function sample(keepM=false){
 const l=+$('left').value,r=+$('right').value,m=Vanish.mix(l,r),fmt=v=>(Math.abs(v)<.00005?0:v).toFixed(3);
 for(const [id,v] of [['leftVal',l],['rightVal',r],['eqL',l],['eqR',r],['eqOut',m]])$(id).textContent=fmt(v);
 if(!keepM){fixedM=m;$('null-a').step='any';const a=(l-r)/2,limit=1-Math.abs(m);$('null-a').min=String(-limit);$('null-a').max=String(limit);$('null-a').value=String(a);$('aVal').textContent=fmt(a);} $('family-text').textContent='m = '+fmt(fixedM)+'; (m + a, m − a) has the same average.';
 const x=170+l*110,y=145-r*110,ox=170+m*110,oy=145-m*110;
 $('inputDot').setAttribute('cx',x);$('inputDot').setAttribute('cy',y);$('outputDot').setAttribute('cx',ox);$('outputDot').setAttribute('cy',oy);$('projection').setAttribute('d',`M${x} ${y}L${ox} ${oy}`);
 $('proof-explain').textContent=Math.abs(m)<1e-9?'This stereo pair lies in the null space. Its mono output is zero.':Math.abs(l-r)<1e-9?'The pair lies in the shared direction. Averaging keeps that amplitude.':'The projection keeps the shared component and discards the opposing component.';
}
$('left').addEventListener('input',()=>{manualExample();sample();});
$('right').addEventListener('input',()=>{manualExample();sample();});
$('capture-sample').addEventListener('click',restorePair);
$('capture-now').addEventListener('click',()=>{
 if(!clip)return;
 const k=playing?window.VanishAudio?.readIndex?.(reduce.matches)??index:index;
 capturePair(clip,k,presetKind,0,'exact');
});
$('null-a').addEventListener('input',()=>{manualExample();const a=+$('null-a').value;$('left').step='any';$('right').step='any';$('left').value=fixedM+a;$('right').value=fixedM-a;$('aVal').textContent=a.toFixed(3);sample(true);});
document.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{manualExample();setProofValues(b.dataset.l,b.dataset.r);}));
sample();onResize();finishOpening();
function admit(force=false){
 if(force)approvedHero.reset();
 const done=()=>{cue.cancel();finishOpening();document.documentElement.removeAttribute('data-admission');};
 document.documentElement.dataset.admission='active';
 if(openingGate.status()==='loading'&&!reduce.matches&&(force||(!location.hash&&!window.__skipColdOpening)))world?.prepareEntry?.();
 try{mountAdmission({clip:Vanish.clip('opposite'),root:document.querySelector('main'),onDone:done,onCueEnter:e=>cue.play(e),force,
 waitForReady:begin=>openingGate.wait(begin,()=>{const slowWorld=world;world=null;try{slowWorld?.dispose?.();}catch(e){console.warn('Slow renderer cleanup:',e);}useFallback();}),
 onStart:mode=>{if(mode==='webgl'&&!reduce.matches)world?.replay();}
 });}catch(e){console.warn('Optional opening unavailable',e);done();}
}
$('replay-admission').addEventListener('click',()=>{if(playing)$('play').click();cancelAnimationFrame(scrollFrame);scrollTo({top:0,behavior:'instant'});onScroll();admit(true);});
admit();

if(new URLSearchParams(location.search).has('qa')){
 const report=$('qa-report');report.hidden=false;let frameTimes=[],last=0,begin=performance.now(),longTasks=0,lastReport=0,longTaskSupported=false;
 try{new PerformanceObserver(list=>{longTasks+=list.getEntries().length;}).observe({type:'longtask',buffered:false});longTaskSupported=PerformanceObserver.supportedEntryTypes.includes('longtask');}catch{}
 $('qa-reset').onclick=()=>{frameTimes=[];last=0;begin=performance.now();longTasks=0;};
 function measure(t){if(last&&t-last<1000&&document.visibilityState==='visible')frameTimes.push(t-last);last=t;if(frameTimes.length>4000)frameTimes.shift();if(t-lastReport>500){lastReport=t;let sorted=[...frameTimes].sort((a,b)=>a-b),mean=sorted.reduce((a,b)=>a+b,0)/Math.max(1,sorted.length);$('qa-output').textContent=`rAF samples: ${sorted.length}\nMean interval: ${mean.toFixed(1)} ms\np95: ${(sorted[Math.floor(sorted.length*.95)]||0).toFixed(1)} ms\nLong tasks: ${longTaskSupported?longTasks:'N/A'}\nElapsed: ${((t-begin)/1000).toFixed(1)} s\nJourney: ${progress.toFixed(3)}\nMode: ${mono?'Mono':'Stereo'}\n${$('world-status').textContent}`;}requestAnimationFrame(measure);}requestAnimationFrame(measure);
}
