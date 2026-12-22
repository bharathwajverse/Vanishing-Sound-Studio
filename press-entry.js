import {mountExperienceInteraction} from './experience-interaction.mjs';
import {mountAdmission,createAdmissionGate} from './admission.js';
import {pickHeldPair} from './held-pair.mjs';
import {mountApprovedHero} from './hero-plate.mjs';
import {mountPreparedConvergence} from './prepared-convergence.mjs';
import {createTitleCue} from './title-cue.mjs';
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const convergence=typeof mountPreparedConvergence==='function'?mountPreparedConvergence():null;
const titleCue=typeof createTitleCue==='function'?createTitleCue():null;
// Explicit title narration only; interrupted navigation/ordinary controls cancel any pending music.
const cancelTitleCue=()=>titleCue?.cancel('transport action');
document.addEventListener('click',e=>{if(e.target?.closest?.('#advance,#start-listen,#play,#replay,#stereo,#mono,#same-recording,#prepare-pair,#return,#replay-admission,#skip-intro,.admission__skip,#boot-skip'))cancelTitleCue();},true);
document.addEventListener('change',e=>{if(e.target?.id==='preset')cancelTitleCue();},true);
document.addEventListener('input',e=>{if(e.target?.id==='volume')cancelTitleCue();},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelTitleCue();},true);
addEventListener('pagehide',cancelTitleCue);
const openingGate=createAdmissionGate({timeoutStatus:'unavailable'});
let clip=null,index=0,mono=0,playing=false,progress=0,current=-1,pending=0,photoStatus='loading';
const nav=[...document.querySelectorAll('[data-nav]')];
const visual=$('visual'),skip=$('skip-intro'),status=$('world-status');
let scrollFrame=0,monoTimer=0,chapterMotion=[],extent=1,originY=0,proofY=0,lastActive=-1;
const emptyPhoto={ready:Promise.resolve(false),place(){},update(){},reset(){},refresh(){},setEntryProgress(){},inspect(){return {available:false};},dispose(){}};
let photoStage=emptyPhoto;
try{photoStage=mountApprovedHero({world:$('world'),visual,status})||emptyPhoto;}catch(e){console.warn('Approved studio art could not mount:',e);}

function reportPhoto(available){
 photoStatus=available?'photo':'unavailable';
 const scene=photoStage.inspect?.()?.scene;
 visual.dataset.renderer=available?(scene==='model'?'webgl':'photo'):'photo-unavailable';
 if(scene)visual.dataset.scene=scene;
 status.textContent=available?(scene==='model'?'SIGNAL STUDIO / REAL-TIME 3D':scene==='photo-fallback'?'APPROVED PHOTO / 3D UNAVAILABLE':'SIGNAL STUDIO / ILLUSTRATIVE VISUALIZER'):'APPROVED ART UNAVAILABLE / AUDIO AND MATH STILL WORK';
 if(available)photoStage.refresh?.();
 openingGate.report(photoStatus);
 window.VanishAudio?.requestFrame?.();
}
Promise.resolve(photoStage.ready).then(available=>reportPhoto(available===true),()=>reportPhoto(false));
// The existing opening clock owns both overlay typography and the camera-like
// movement over the same approved photo. No second equipment or renderer.
let entryFrame=0,entryOrigin=null;
const openingTime=t=>window.OpeningClock?.elapsed?.(t)??t;
function queuePhotoEntry(){if(entryOrigin!==null&&!entryFrame&&!window.OpeningClock?.isPaused?.())entryFrame=requestAnimationFrame(tickPhotoEntry);}
function tickPhotoEntry(t){
 entryFrame=0;if(entryOrigin===null)return;
 const shown=clamp((openingTime(t)-entryOrigin)/3400);
 photoStage.setEntryProgress?.(shown);
 if(shown<1)queuePhotoEntry();
}
function startPhotoEntry(){
 photoStage.setEntryProgress?.(0);
 visual.dataset.opening='playing';
 entryOrigin=openingTime(performance.now());queuePhotoEntry();
}
window.OpeningClock?.subscribe?.(()=>{if(window.OpeningClock?.isPaused?.()){cancelAnimationFrame(entryFrame);entryFrame=0;}else queuePhotoEntry();});
// The admission scroll timeline owns the same physical camera after the first native scroll.
addEventListener('vanish-admission-scrub',e=>{const t=e.detail?.entryProgress;if(!Number.isFinite(t))return;cancelAnimationFrame(entryFrame);entryFrame=0;entryOrigin=null;const j=clamp(e.detail.scrollProgress??0);visual.dataset.spectrumJoining='true';visual.style.setProperty('--spectrum-join',(j*j*(3-2*j)).toFixed(4));photoStage.setEntryProgress?.(clamp(t));});
function finishOpening(){cancelAnimationFrame(entryFrame);entryFrame=0;entryOrigin=null;visual.dataset.spectrumJoining='false';visual.style.setProperty('--spectrum-join','0');photoStage.setEntryProgress?.(1);visual.dataset.opening='done';skip.hidden=true;}
skip.addEventListener('click',()=>{finishOpening();$('advance').focus({preventScroll:true});});
reduce.addEventListener('change',()=>{if(reduce.matches){finishOpening();chapterMotion.forEach(a=>a.cancel());chapterMotion=[];}});

let exactScope=false;
const scopeView=$('scope-view');
scopeView?.addEventListener('click',()=>{
 exactScope=!exactScope;scopeView.setAttribute('aria-pressed',String(exactScope));$('scope-view-action').textContent=exactScope?'Show silk waves':'Show exact PCM';
 $('scope-view-label').textContent=exactScope?'20 ms · ±1 FS':'VISUALIZER · NOT PCM';
 photoStage.setExact?.(exactScope);
});
const openingText={kicker:'A studio transmission. An invisible phenomenon.',title:'Can two sounds make silence?',story:"Play the selected recording. Follow its wave from the speaker to the instrument, then compare the same recording in Mono to discover what survives.",button:'Enter & play music',stage:'THE OBJECT'};
function chapterText(c){
 if(c===0)return {...openingText,button:playing?'Follow the signal':'Play & follow the signal'};
 const info=window.VanishAudio?.inspect?.(),title=info?.title||'Selected recording',comparison=!!info?.comparison;
 if(info?.prepared){
  const copy={opposite:{name:'Opposite channels',stereo:'One source x and its exact inverse −x.',mono:'The two input channels cancel exactly. The complete prepared Mono recording is silent.',heading:'The sound <br>vanishes.'},layered:{name:'Filtered bass approximation',stereo:'The source is separated into a low-pass bass approximation b and the remaining content m. The prepared inputs are b+m and b−m.',mono:'The opposing remainder cancels, leaving the low-pass bass approximation. This is not an isolated original bass stem.',heading:'Only the filtered <br>bass remains.'},same:{name:'Identical channels',stereo:'Both channels carry the exact same source x.',mono:'The average equals x throughout the prepared recording.',heading:'The sound <br>survives.'}}[info.example];
  if(copy)return {kicker:'Prepared example / '+copy.name,title:mono?copy.heading:'One source. <br>Two channels.',story:title+': '+(mono?copy.mono:copy.stereo)+' '+(mono?'Follow the frozen sample into the mathematics.':'Switch to Mono at the same listening position.'),button:mono?(c===1?'Follow the result':'Discover the mathematics'):'Try same-recording Mono',stage:c===2&&mono?'THE PROOF':'THE SOUND'};
 }
 if(info&&!info.samples)return {kicker:'01 / LISTEN FIRST',title:'Follow the signal.',story:'Play the selected recording. Then compare this recording to keep the same song and position.',button:'Play recording',stage:'THE SOUND'};
 if(!mono)return {kicker:comparison?'Same-recording analysis / Stereo':'Stereo recording / two channels',title:'Two channels.<br> One song.',story:comparison?title+' is heard in Stereo. Choose Prepare exact example for a controlled test. The raw Mono button still averages this recording.':title+' plays in Stereo. Playlist Mono selects a different song. Choose Compare this recording to prepare a controlled example from the same song and listening position.',button:comparison?'Prepare exact example':'Compare this recording',stage:'THE SOUND'};
 return {kicker:comparison?'Same-recording analysis / Mono':'Mono recording / selected song',title:'One shared <br> output.',story:comparison?title+' is the same recording. Its raw channels are averaged. Prepare an exact example to isolate what the transformation does.':title+' is a different recording, not a downmix of the preceding Stereo song. Compare this recording to keep the same source.',button:comparison?'Prepare exact example':'Compare this recording',stage:c===1?'THE SOUND':'THE PROOF'};
}

const clamp=x=>Math.max(0,Math.min(1,x));
function renderChapter(){
 const a=chapterText(current);$('chapter-kicker').textContent=a.kicker;$('chapter-title').innerHTML=a.title;$('chapter-story').textContent=a.story;$('advance').querySelector('span').textContent=a.button;$('stage-label').textContent=a.stage;
}
// Reversible editorial cuts: animate the words, not the control surface or camera.
function animateChapter(direction=1){
 chapterMotion.forEach(a=>a.cancel());chapterMotion=[];
 if(reduce.matches)return;
 const ease='cubic-bezier(.22,.78,.22,1)';
 const beats=[['chapter-kicker',6,240,0],['chapter-title',16,460,24],['chapter-story',10,360,100]];
 for(const [id,durationShift,duration,delay] of beats){
  const el=$(id);if(!el?.animate)continue;
  // A soft editorial shutter opens across the new chapter title; controls stay
  // fully usable, and reverse scroll cancels rather than stacking animations.
  const title=id==='chapter-title',from=direction>0?'inset(0 0 88% 0)':'inset(88% 0 0 0)';
  const start={transform:'translateY('+durationShift*direction+'px)',opacity:title?.78:.58};
  const end={transform:'translateY(0)',opacity:1};
  if(title){start.clipPath=from;end.clipPath='inset(0 0 0 0)';}
  chapterMotion.push(el.animate([start,end],{duration,delay,easing:ease,fill:'backwards'}));
 }
}
function setChapter(p){
 const c=p<.34?0:p<.78?1:2;if(c===current)return;const old=current;current=c;
 $('visual').dataset.phase=String(c);renderChapter();$('chapter-number').textContent='0'+(c+1);
 if(old!==-1)animateChapter(c>old?1:-1);
}
function place(p,scripted=false){
 progress=clamp(p); if(progress>.025&&visual.dataset.opening==='playing'&&!document.querySelector('.admission'))finishOpening();
 const smooth=(a,b)=>{const t=clamp((progress-a)/(b-a));return t*t*(3-2*t);};
 const move=smooth(.35,.53), dark=smooth(.19,.40);
 visual.style.setProperty('--move',move.toFixed(4));visual.style.setProperty('--dark',dark.toFixed(4));visual.style.setProperty('--spectrum-progress',smooth(.08,.46).toFixed(4));
 const iris=0;visual.dataset.iris='idle';visual.style.setProperty('--iris','0');visual.dataset.travel=(!reduce.matches&&progress>.29&&progress<.50)?'active':'idle';
 visual.style.setProperty('--iris-size',(iris*120).toFixed(1)+'vmax');
 $('meter').style.width=(progress*100)+'%';setChapter(progress);
 photoStage.place(progress);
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
 const duration=p===0?1150:p===.59?1500:1250,origin=performance.now();
 function frame(t){const x=clamp((t-origin)/duration),e=x*x*(3-2*x);scrollTo({top:start+(end-start)*e,behavior:'instant'});onScroll();if(x<1)scrollFrame=requestAnimationFrame(frame);else scrollFrame=0;}
 scrollFrame=requestAnimationFrame(frame);
}
for(const name of ['wheel','touchstart','pointerdown'])addEventListener(name,()=>{cancelAnimationFrame(scrollFrame);scrollFrame=0;},{passive:true});
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End','Escape'].includes(e.key)){cancelAnimationFrame(scrollFrame);scrollFrame=0;}});

$('advance').addEventListener('click',()=>{
 if(current===0){if(!playing)window.VanishAudio?.playSelected?.();finishOpening();go(.59);return;}
 const info=window.VanishAudio?.inspect?.();
 if(info&&!info.samples){window.VanishAudio.playSelected();return;}
 if(!info?.comparison){$('same-recording').click();if(window.VanishAudio?.inspect?.().comparison&&!window.VanishAudio?.inspect?.().prepared)$('prepare-pair').click();return;}
 if(!info?.prepared){$('prepare-pair').click();return;}
 if(!mono){$('mono').click();clearTimeout(monoTimer);if(reduce.matches)go(1);else monoTimer=setTimeout(()=>{if($('mono').getAttribute('aria-pressed')==='true')go(1);},650);return;}
 if(current===1){go(1);return;}
 $('proof').scrollIntoView({behavior:reduce.matches?'instant':'smooth'});$('proof-title').focus({preventScroll:true});
});
$('start-listen').addEventListener('click',()=>{finishOpening();$('play').click();});
$('replay').addEventListener('click',()=>{window.VanishAudio?.replay?.();});
$('return').addEventListener('click',()=>{$('stereo').click();go(.59);});
$('play').addEventListener('click',()=>{/* Play stays at the speaker first; Enter or scrolling moves into the signal. */});
$('mono').addEventListener('click',()=>clearTimeout(monoTimer));
$('stereo').addEventListener('click',()=>clearTimeout(monoTimer));
for(const name of ['wheel','touchstart','pointerdown'])addEventListener(name,()=>clearTimeout(monoTimer),{passive:true});
let heldPair=null,presetKind='opposite',lastComparison=false,lastPrepared=false,pendingAutoCapture=false;
const hasMeaningfulInput=(c,i)=>c&&Math.max(Math.abs(c.L[Math.trunc(i)]||0),Math.abs(c.R[Math.trunc(i)]||0))>=.0005;
const presetNames={opposite:'Opposite channels',layered:'Bass + melody',same:'Identical channels'};
const examples={opposite:[.6,-.6],layered:[.5,-.1],same:[.6,.6]};
const fmtSample=v=>(Math.abs(v)<.0005?0:v).toFixed(3);
// A visual hand-off of the same frozen full-precision stereo sample, not a new waveform.
function drawProofBridge(pair){
 if(!pair)return;
 const scale=Math.max(.05,Math.abs(pair.l),Math.abs(pair.r),Math.abs(pair.average));
 const y=v=>75-49*v/scale;
 const ly=y(pair.l),ry=y(pair.r),my=y(pair.average);
 const path=(id,d)=>$(id)?.setAttribute('d',d);
 const point=(id,cy)=>$(id)?.setAttribute('cy',String(cy));
 path('proof-wire-l',`M112 ${ly}C208 ${ly} 336 ${my} 448 ${my}`);
 path('proof-wire-r',`M256 ${ry}C320 ${ry} 388 ${my} 448 ${my}`);
 path('proof-wire-m',`M448 ${my}H608`);
 point('proof-point-l',ly);point('proof-point-r',ry);point('proof-point-j',my);point('proof-point-m',my);
 const label=$('carry-scale');if(label)label.textContent='SCALE ±'+scale.toFixed(3);
}
function showPair(pair){
 const carry=$('proof-carry');if(carry){carry.hidden=!pair;if(pair){$('carry-label').textContent=pair.title+' / SAMPLE #'+pair.index;for(const [id,value] of [['carry-l',pair.l],['carry-r',pair.r],['carry-m',pair.average]])$(id).textContent=fmtSample(value);}}
 if(pair)drawProofBridge(pair);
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
 $('proof-source').textContent=heldPair.title+' / '+(heldPair.prepared?'Prepared':'Raw')+' '+heldPair.mode.toUpperCase()+' / Frozen sample #'+heldPair.index+' at '+heldPair.timestamp.toFixed(4)+' s'+(heldPair.source==='nearby'?' / Nearby aligned pair within 2 ms of the playhead.':' / Captured at the playhead.');
 setProofValues(heldPair.l,heldPair.r);
}
function capturePair(c,i,kind,halfWindow,source){
 pendingAutoCapture=false;
 const pair=pickHeldPair(c,i,halfWindow);
 if(!pair)return;
 heldPair={...pair,preset:kind,title:c.title||presetNames[kind],recordingId:c.recordingId||c.title||kind,mode:mono?'mono':'stereo',prepared:!!c.prepared,sampleRate:c.sampleRate||Vanish.SR,timestamp:pair.index/(c.sampleRate||Vanish.SR),source};
 showPair(heldPair);restorePair();
}
function resetProof(){
 heldPair=null;pendingAutoCapture=false;showPair(null);
 $('proof-source').textContent='Mathematical example; no recording sample captured.';
 setProofValues(...examples[presetKind]);
}
function manualExample(){
 pendingAutoCapture=false;
 $('proof-source').textContent='Your example · Independent of the playing recording.'+(heldPair?' Restore sample #'+heldPair.index+' to return to your capture.':' Capture now to use the recording.');
}
function syncState(c,i,m,p,kind){
 const info=window.VanishAudio?.inspect?.(),comparison=!!info?.comparison,prepared=!!info?.prepared,changedComparison=comparison!==lastComparison,changedPrepared=prepared!==lastPrepared;lastComparison=comparison;lastPrepared=prepared;
 const changed=clip!==c, changedMode=!!mono!==!!m, changedPlaying=playing!==p, changedKind=!!kind&&kind!==presetKind;
 if(kind&&presetNames[kind])presetKind=kind;
 if(changed||changedKind){$('rms').textContent=c?(c.rms??Vanish.rms(c.M)).toFixed(3):'--';resetProof();if(!c)photoStage.clearRecording?.();}
 clip=c;index=i;mono=m;playing=p;
 // Same recording/representation keeps its existing frozen sample and edits.
 // At first Mono entry freeze the precise current PCM sample (not a preset).
 if(c&&m&&(changed||changedMode)&&!heldPair){
  if(hasMeaningfulInput(c,i))capturePair(c,i,presetKind,0,'exact');
  else{pendingAutoCapture=true;$('proof-source').textContent='Waiting for a nonzero input at the playhead. Capture now to use a silent sample.';}
 }else if(!m)pendingAutoCapture=false;
 $('rms-label').textContent=mono?(comparison?'DOWNMIX RMS':'SELECTED MONO RMS'):'THIS SONG AVERAGE RMS';$('capture-now').disabled=!c;
 const heroPlay=$('start-listen');if(heroPlay.dataset.playing!==String(p)){heroPlay.innerHTML=p?'Pause recording <span aria-hidden="true">Ⅱ</span>':'Play recording <span aria-hidden="true">▷</span>';heroPlay.dataset.playing=String(p);}
 if(current>=0&&(changed||changedKind||changedMode||changedPlaying||changedComparison||changedPrepared)){renderChapter();if(current>0&&(changed||changedKind||changedMode||changedComparison||changedPrepared))animateChapter(m?1:-1);}
 convergence?.update({clip:c,index:i,mono:!!m,prepared,comparison,held:heldPair,example:info?.example});
}
window.VanishRoom={openingAnchors:rect=>photoStage.openingAnchors?.(rect)||null,inspect:()=>({...photoStage.inspect?.(),status:photoStatus,renderer:photoStage.inspect?.()?.renderer||'photo',progress,playing,mono:!!mono}),state:syncState,update(c,i,m,p){
 // The existing actual audio clock drives the single photo-screen renderer.
 // Returning false keeps studio.js as the sole playback RAF owner.
 if(clip!==c||mono!==m||playing!==p)syncState(c,i,m,p,$('preset').value);
 index=i;if(c&&m&&p&&pendingAutoCapture&&!heldPair&&hasMeaningfulInput(c,i)){capturePair(c,i,presetKind,0,'exact');const analysis=window.VanishAudio?.inspect?.();convergence?.update({clip:c,index:i,mono:!!m,prepared:!!analysis?.prepared,comparison:!!analysis?.comparison,held:heldPair,example:analysis?.example});}if(c)photoStage.update(c,i,m,p,heldPair?.index??null);return false;
}};
let fixedM=0;
function sample(keepM=false){
 const l=+$('left').value,r=+$('right').value,m=Vanish.mix(l,r),fmt=v=>(Math.abs(v)<.0005?0:v).toFixed(3);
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
$('null-a').addEventListener('input',()=>{manualExample();const a=+$('null-a').value,l=Math.max(-1,Math.min(1,fixedM+a)),r=Math.max(-1,Math.min(1,fixedM-a));$('left').step='any';$('right').step='any';$('left').value=l;$('right').value=r;$('aVal').textContent=(Math.abs(a)<.0005?0:a).toFixed(3);sample(true);});
document.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{manualExample();setProofValues(b.dataset.l,b.dataset.r);}));
sample();onResize();finishOpening();
let experienceInteraction=null;
function admit(force=false){
 cancelAnimationFrame(entryFrame);entryFrame=0;entryOrigin=null;
 if(force)photoStage.reset?.();
 photoStage.setEntryProgress?.(0);
 const done=()=>{finishOpening();document.documentElement.removeAttribute('data-admission');photoStage.place(progress);experienceInteraction?.refresh();};
 document.documentElement.dataset.admission='active';
 try{mountAdmission({clip:{L:new Float32Array(2),R:new Float32Array(2),M:new Float32Array(2)},root:document.querySelector('main'),onDone:done,onCueEnter:e=>{if(e?.isTrusted){if(!titleCue?.startFromGesture({unlock:()=>window.VanishAudio?.unlock?.(),play:()=>window.VanishAudio?.playSelected?.(),volume:Number($('volume').value)/100})&&!titleCue?.isActive?.())window.VanishAudio?.playSelected?.();}finishOpening();},force,
 waitForReady:begin=>openingGate.wait(begin,()=>reportPhoto(false)),
 onStart:mode=>{if(mode==='photo'&&!reduce.matches)startPhotoEntry();}
 });}catch(e){console.warn('Optional opening unavailable',e);done();}
}
$('replay-admission').addEventListener('click',()=>{if(playing||window.VanishAudio?.inspect?.().loading)$('play').click();cancelAnimationFrame(scrollFrame);scrollTo({top:0,behavior:'instant'});onScroll();admit(true);});
admit();
if(typeof mountExperienceInteraction==='function')experienceInteraction=mountExperienceInteraction();

if(new URLSearchParams(location.search).has('qa')){
 const report=$('qa-report');report.hidden=false;let frameTimes=[],last=0,begin=performance.now(),longTasks=0,lastReport=0,longTaskSupported=false;
 try{new PerformanceObserver(list=>{longTasks+=list.getEntries().length;}).observe({type:'longtask',buffered:false});longTaskSupported=PerformanceObserver.supportedEntryTypes.includes('longtask');}catch{}
 $('qa-reset').onclick=()=>{frameTimes=[];last=0;begin=performance.now();longTasks=0;};
 function measure(t){if(last&&t-last<1000&&document.visibilityState==='visible')frameTimes.push(t-last);last=t;if(frameTimes.length>4000)frameTimes.shift();if(t-lastReport>500){lastReport=t;let sorted=[...frameTimes].sort((a,b)=>a-b),mean=sorted.reduce((a,b)=>a+b,0)/Math.max(1,sorted.length);$('qa-output').textContent=`rAF samples: ${sorted.length}\nMean interval: ${mean.toFixed(1)} ms\np95: ${(sorted[Math.floor(sorted.length*.95)]||0).toFixed(1)} ms\nLong tasks: ${longTaskSupported?longTasks:'N/A'}\nElapsed: ${((t-begin)/1000).toFixed(1)} s\nJourney: ${progress.toFixed(3)}\nMode: ${mono?'Mono':'Stereo'}\n${$('world-status').textContent}`;}requestAnimationFrame(measure);}requestAnimationFrame(measure);
}
