"use strict";
const $=id=>document.getElementById(id);
const tracks=Object.freeze({
 opposite:[{title:"Perfect",file:"01-perfect.mp3",bytes:6324068},{title:"Night Changes",file:"02-night-changes.mp3",bytes:3371813}],
 layered:[{title:"Starboy",file:"03-starboy.mp3",bytes:3824757},{title:"Heat Waves",file:"04-heat-waves.mp3",bytes:5734119}],
 same:[{title:"Believer",file:"05-believer.mp3",bytes:4868943},{title:"Shape of You",file:"06-shape-of-you.mp3",bytes:3774815}]
});
const modeButtons=[$("stereo"),$("mono")], motion=matchMedia("(prefers-reduced-motion: reduce)");
let category="opposite", output=0, sourceOutput=0, comparison=false, prepared=false, clip=null, rawClip=null, decoded=null, preparedBuffer=null, playable=null, monoBuffer=null, audio=null, mainGain=null, voice=null;
let startAt=0,scheduledAt=0,offset=0,playing=false,wantsPlay=false,frame=0,loading=false,error="",token=0,abort=null;
const selected=()=>tracks[category][sourceOutput], rate=48000;
let diagnostic={stage:"idle",attempt:0};
function playSelected(){if(playing||wantsPlay)return false;requestPlay();return true;}
function recordingError(message,retry=false){const e=Error(message);e.recordingMessage=message;e.retry=retry;return e;}
function stillCurrent(id){return id===token&&wantsPlay;}
const abortError=()=>Object.assign(Error("Loading cancelled."),{name:"AbortError"});
// The UI never waits behind an abandoned operation. Every asynchronous stage
// has its own deadline and the current selection owns its cancellation signal.
const timerSet=typeof window.setTimeout==="function"?window.setTimeout.bind(window):typeof setTimeout==="function"?setTimeout:null;
const timerClear=typeof window.clearTimeout==="function"?window.clearTimeout.bind(window):typeof clearTimeout==="function"?clearTimeout:null;
function bounded(promise,ms,message,signal,onTimeout){
 if(signal?.aborted){Promise.resolve(promise).catch(()=>{});return Promise.reject(abortError());}
 return new Promise((resolve,reject)=>{
  let settled=false,timer=null;
  const finish=(ok,value)=>{if(settled)return;settled=true;if(timer!==null)timerClear?.(timer);signal?.removeEventListener("abort",cancel);(ok?resolve:reject)(value);};
  const cancel=()=>finish(false,abortError());
  signal?.addEventListener("abort",cancel,{once:true});
  if(timerSet)timer=timerSet(()=>{finish(false,recordingError(message,true));onTimeout?.();},ms);
  Promise.resolve(promise).then(v=>finish(true,v),e=>finish(false,e));
 });
}
const allTracks=Object.values(tracks).flat();
const CACHE_LIMIT=30*1024*1024;
// Only real browsing sessions warm data. VM unit fixtures retain their
// original explicit-fetch contract; another fixture exercises browser warming.
const warmAllowed=typeof document.visibilityState==="string"&&!!timerSet;
const compressed=new Map();let compressedBytes=0,warmJob=null,warmTimer=null,warmIdle=null,warmFailures=new Set(),photoObserver=null;
function discard(track){const old=compressed.get(track.file);if(old){compressed.delete(track.file);compressedBytes-=old.byteLength;}}
function cached(track){const b=compressed.get(track.file);if(!b)return null;compressed.delete(track.file);compressed.set(track.file,b);return b;}
function retain(track,bytes){
 if(!warmAllowed||bytes.byteLength>CACHE_LIMIT)return;
 const old=compressed.get(track.file);if(old)compressedBytes-=old.byteLength;
 compressed.delete(track.file);compressed.set(track.file,bytes);compressedBytes+=bytes.byteLength;
 while(compressedBytes>CACHE_LIMIT){const key=compressed.keys().next().value,evicted=compressed.get(key);compressed.delete(key);compressedBytes-=evicted.byteLength;}
}
function progressNote(id,changes){
 if(!stillCurrent(id))return;diagnostic={...diagnostic,...changes};tell();
}
async function transfer(track,controller,progress,attempt=1){
 const attemptController=new AbortController();
 const cancel=()=>attemptController.abort();controller.signal.addEventListener("abort",cancel,{once:true});
 if(controller.signal.aborted)cancel();
 try{
  return await bounded((async()=>{
   let response;
   try{response=await fetch("tracks/"+track.file,{signal:attemptController.signal,credentials:"same-origin",cache:attempt===1?"default":"reload"});}
   catch(e){if(e.name==="AbortError")throw e;throw recordingError("Could not download the selected recording. Check your connection.",true);}
   if(attemptController.signal.aborted)throw abortError();
   const mime=response.headers?.get?.("content-type")||"";
   progress?.({stage:"download",status:response.status??(response.ok?200:0),mime,redirected:!!response.redirected,expectedBytes:track.bytes,receivedBytes:0});
   if(!response.ok)throw recordingError(response.status===401||response.status===403?"Private audio access was denied. Sign in to the hosting service, reopen this preview and click Play.":response.status===404?"The selected audio file is missing from this deployment.":"Recording request failed (HTTP "+(response.status??"unknown")+").",[408,429,500,502,503,504].includes(response.status));
   if(mime&&!/^(?:audio\/|application\/octet-stream|binary\/octet-stream)/i.test(mime))throw recordingError("This deployment returned a non-audio file instead of the selected MP3.");
   let bytes;
   try{
    if(typeof response.body?.getReader==="function"){
     const reader=response.body.getReader(),assembled=new Uint8Array(track.bytes);let n=0,last=-1;
     try{for(;;){const {done,value}=await reader.read();if(done)break;if(attemptController.signal.aborted)throw abortError();
      if(n+value.byteLength>assembled.length)throw recordingError("The recording length does not match this deployment.");
      assembled.set(value,n);n+=value.byteLength;
      const band=Math.floor(n/track.bytes*12);
      if(band!==last){last=band;progress?.({receivedBytes:n});}
     }}finally{if(n!==track.bytes||attemptController.signal.aborted)reader.cancel().catch(()=>{});}
     bytes=n===track.bytes?assembled.buffer:assembled.buffer.slice(0,n);
    }else bytes=await response.arrayBuffer();
   }catch(e){if(e.name==="AbortError"||e.recordingMessage)throw e;throw recordingError("The recording transfer was interrupted. Try Play again.",true);}
   if(attemptController.signal.aborted)throw abortError();
   const first=new Uint8Array(bytes,0,Math.min(bytes.byteLength,64));
   const text=Array.from(first,c=>String.fromCharCode(c)).join("").trimStart();
   if(/^<(?:!doctype|html|head|body|\?xml)/i.test(text))throw recordingError("This deployment returned a document instead of MP3 audio.");
   if(bytes.byteLength!==track.bytes)throw recordingError("Incomplete recording ("+bytes.byteLength.toLocaleString()+" of "+track.bytes.toLocaleString()+" bytes). Try Play again.",bytes.byteLength<track.bytes);
   progress?.({bytes:bytes.byteLength,receivedBytes:bytes.byteLength});return bytes;
  })(),30000,"Recording download timed out. Check the connection and retry.",controller.signal,()=>attemptController.abort());
 }finally{controller.signal.removeEventListener("abort",cancel);}
}
function warmPermitted(){
 const net=window.navigator?.connection;
 return warmAllowed&&document.visibilityState==="visible"&&!net?.saveData&&!/^(?:slow-)?2g$|^3g$/i.test(net?.effectiveType||"");
}
function cancelWarm(except){
 if(warmJob&&warmJob.track.file!==except){warmJob.controller.abort();warmJob=null;}
}
function chooseWarm(){
 const sel=selected(),net=window.navigator?.connection,allowOthers=playing&&(window.navigator?.deviceMemory??4)>=4&&net?.type!=="cellular"&&(!net?.effectiveType||net.effectiveType==="4g");
 const candidates=allowOthers?[sel,tracks[category][1-sourceOutput],...allTracks]:[sel];
 return candidates.find(t=>!compressed.has(t.file)&&!warmFailures.has(t.file))||null;
}
function scheduleWarm(){
 if(!warmPermitted()||loading||warmJob||warmTimer!==null||warmIdle!==null)return;
 // Critical approved artwork wins the initial connection. Start speculative audio only after the image settles.
 const plate=document.querySelector?.(".approved-hero-plate");
 if(plate&&plate.dataset.visible!=="true"&&plate.dataset.failed!=="true"){
  if(!photoObserver&&typeof MutationObserver==="function"){photoObserver=new MutationObserver(()=>{if(plate.dataset.visible!=="true"&&plate.dataset.failed!=="true")return;photoObserver.disconnect();photoObserver=null;scheduleWarm();});photoObserver.observe(plate,{attributes:true,attributeFilter:["data-visible","data-failed"]});}
  return;
 }
 const run=()=>{
  warmIdle=null;if(!warmPermitted()||loading||warmJob)return;
  const track=chooseWarm();if(!track)return;
  const controller=new AbortController(),job={track,controller,promise:null,progress:null};
  warmJob=job;
  job.promise=transfer(track,controller,detail=>{if(job.progress)job.progress(detail);},1).then(bytes=>{retain(track,bytes);return bytes;}).catch(e=>{if(e.name!=="AbortError")warmFailures.add(track.file);return null;}).finally(()=>{if(warmJob===job)warmJob=null;scheduleWarm();});
 };
 // Start during the visual intro; use one low-work idle callback at a time.
 warmTimer=timerSet(()=>{warmTimer=null;if(typeof window.requestIdleCallback==="function")warmIdle=window.requestIdleCallback(run,{timeout:350});else run();},120);
}
async function readRecording(track,id,controller){
 let bytes=cached(track);
 if(bytes){progressNote(id,{stage:"buffered",attempt:0,expectedBytes:track.bytes,bytes:bytes.byteLength,receivedBytes:bytes.byteLength});return bytes.slice(0);}
 if(warmJob?.track.file===track.file){
  const job=warmJob;job.progress=changes=>progressNote(id,{...changes,stage:"download"});
  progressNote(id,{stage:"download",attempt:1,expectedBytes:track.bytes,receivedBytes:0,prefetch:true});
  bytes=await bounded(job.promise,30000,"Recording preload timed out.",controller.signal,()=>job.controller.abort());
  if(!stillCurrent(id))return null;
  if(bytes){progressNote(id,{stage:"buffered",bytes:bytes.byteLength,receivedBytes:bytes.byteLength});return bytes.slice(0);}
 }
 for(let attempt=1;attempt<=2;attempt++){
  if(!stillCurrent(id))return null;
  progressNote(id,{stage:attempt===1?"fetch":"retry",attempt,expectedBytes:track.bytes,receivedBytes:0});
  try{
   bytes=await transfer(track,controller,changes=>progressNote(id,changes),attempt);
   if(!stillCurrent(id))return null;
   retain(track,bytes);warmFailures.delete(track.file);
   return warmAllowed?bytes.slice(0):bytes;
  }catch(e){if(!stillCurrent(id))return null;if(attempt===1&&e.retry===true)continue;throw e;}
 }
 return null;
}
const sampleAt=seconds=>clip?Math.min(clip.L.length-1,Math.max(0,Math.floor(seconds*rate))):0;
function readIndex(forPlayback=false){
 if(!playing||(motion.matches&&!forPlayback))return sampleAt(offset);
 let time=audio.currentTime;
 if(!forPlayback&&typeof audio.getOutputTimestamp==="function"&&typeof performance!=="undefined"){
  const s=audio.getOutputTimestamp();
  if(s&&s.performanceTime>0&&Number.isFinite(s.contextTime)){
   const t=s.contextTime+(performance.now()-s.performanceTime)/1000;
   if(Number.isFinite(t)&&t>=0&&t<=time&&time-t<.3)time=t;
  }
 }
 return sampleAt(Math.max(time,scheduledAt)-startAt);
}
window.VanishAudio={readIndex,playSelected,unlock:()=>ensureAudio(),requestFrame:()=>redraw(),replay(){cancelRequest();stopVoice();wantsPlay=false;offset=0;requestPlay();},inspect:()=>({category,mode:output?"mono":"stereo",comparison,prepared,example:prepared?category:null,sourceMode:sourceOutput?"mono":"stereo",title:selected().title,file:"tracks/"+selected().file,index:readIndex(),samples:clip?.L.length??0,sampleRate:rate,playing,loading,token,error,diagnostic:{...diagnostic,contextState:audio?.state??"unavailable",contextRate:audio?.sampleRate??null,cachedTracks:compressed.size,cacheBytes:compressedBytes},rms:clip?.rms??null,rawPeak:clip?.rawPeak??null,normalization:clip?.normalization??1})};
function tell(){
 const title=selected().title;
 const loadingMessage={activate:"Preparing audio",fetch:"Downloading recording",retry:"Retrying an incomplete recording (one retry)",download:"Downloading recording"+(diagnostic.receivedBytes&&diagnostic.expectedBytes?" "+Math.min(100,Math.round(100*diagnostic.receivedBytes/diagnostic.expectedBytes))+"%":"")+(diagnostic.attempt===2?" (retry)":""),buffered:"Recording ready in cache",decode:"Decoding MP3",prepare:"Preparing measured samples"}[diagnostic.stage]||"Loading recording";
 const statusText=error?error:loading?loadingMessage:playing?(audio?.state&&audio.state!=="running"?"Audio output suspended. Pause then Play to resume.":"Playing"):offset?"Paused":"Ready";
 const monitor=$("same-recording");if(monitor)monitor.setAttribute("aria-pressed",String(comparison));
 const prep=$("prepare-pair");if(prep){prep.disabled=!comparison;prep.setAttribute("aria-pressed",String(prepared));prep.textContent=prepared?"Return to raw comparison":"Prepare exact example";}
 $("visual").setAttribute("data-prepared",prepared?category:"raw");
 $("visual").setAttribute("data-monitor",comparison?"same-recording":"paired");
 for(const id of ["play","start-listen"]){
  const b=$(id);if(!b)continue;
  b.title=loading&&wantsPlay?"Cancel loading":playing?"Pause recording":offset?"Resume recording":"Play recording";
  b.setAttribute("aria-label",b.title);b.setAttribute("data-playing",String(playing));
 }
 $("play").textContent=loading&&wantsPlay?"Cancel load":playing?"Pause clip":"Play clip";
 $("reading").textContent=title+" · "+(output?"Mono":"Stereo")+" · "+statusText+" · "+(prepared?(category==="opposite"?"Prepared opposite channels: x and −x; Mono cancels exactly.":category==="same"?"Prepared identical channels: x and x; Mono is unchanged.":"Prepared low-pass bass approximation + opposite remainder. Mono preserves the filtered bass, not an isolated stem."):""+(comparison?"Same-recording comparison: Stereo and Mono use this one source.":"Playlist mode: Stereo and Mono select different songs."))+(clip?.normalization<1?" Shared headroom normalization.":"");
 $("visual").setAttribute("data-listening-mode",output?"mono":"stereo");
 window.VanishRoom?.state?.(clip,readIndex(),output,playing,category);
}
function stopVoice(remember=false){
 if(remember&&playing)offset=readIndex(true)/rate;
 if(voice){voice.onended=null;try{voice.stop()}catch{}voice.disconnect();voice=null;}
 playing=false;
}
function ensureAudio(){
 if(!audio||audio.state==="closed"){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("This browser does not support Web Audio.");
  const context=new AC({sampleRate:rate});if(context.sampleRate!==rate){context.close?.().catch?.(()=>{});throw recordingError("This browser cannot decode at 48 kHz.");}audio=context;
  mainGain=audio.createGain();mainGain.channelCount=2;mainGain.channelCountMode='explicit';mainGain.channelInterpretation='speakers';mainGain.gain.value=Number($("volume").value)/100;mainGain.connect(audio.destination);audio.addEventListener?.("statechange",()=>{if(playing){tell();redraw();}});
 }
 return audio.resume();
}
function startVoice(id,immediate=false){
 if(id!==token||!wantsPlay||!playable)return;
 const src=audio.createBufferSource();src.buffer=playable;src.loop=false;src.connect(mainGain);
 const now=audio.currentTime+(immediate?0:.025);scheduledAt=now;startAt=now-offset;voice=src;
 src.onended=()=>{if(voice!==src)return;src.disconnect();voice=null;playing=false;wantsPlay=false;offset=0;tell();redraw()};
 src.start(now,offset);playing=true;loading=false;tell();redraw();scheduleWarm();
}
function prepareBuffer(buffer){
 if(buffer.sampleRate!==rate||![1,2].includes(buffer.numberOfChannels)||!buffer.length)throw Error("Unsupported decoded audio format.");
 const L=buffer.getChannelData(0),R=buffer.numberOfChannels===2?buffer.getChannelData(1):L,M=new Float32Array(buffer.length);
 let sum=0,rawPeak=0;
 for(let i=0;i<M.length;i++)rawPeak=Math.max(rawPeak,Math.abs(L[i]),Math.abs(R[i]));
 const normalization=Math.min(1,.98/Math.max(rawPeak,.000001));
 // A single shared gain for both input channels, before computing the average.
 // This preserves their mathematical relationship and prevents decoder overshoot.
 for(let i=0;i<M.length;i++){if(normalization<1){L[i]*=normalization;if(R!==L)R[i]*=normalization;}M[i]=(L[i]+R[i])*.5;sum+=M[i]*M[i];}
 return {L,R,M,rms:Math.sqrt(sum/M.length),sampleRate:rate,linear:true,rawPeak,normalization,title:selected().title,recordingId:selected().file,prepared:false};
}
// Reuse the one decoded source and existing computed M. At most one mono
// AudioBuffer is retained, exactly as in ordinary Mono playlist playback.
function choosePlayable(){
 if(!decoded||!rawClip){playable=clip=null;return true;}
 const route=()=>{
  if(prepared){
   if(!preparedBuffer){
    const candidate=audio.createBuffer(2,rawClip.L.length,rate);
    const result=VanishMathPair.prepare(category,rawClip.L,rate,candidate.getChannelData(0),candidate.getChannelData(1),new Float32Array(rawClip.L.length));
    clip={...result,linear:true,sampleRate:rate,title:rawClip.title,recordingId:rawClip.recordingId,prepared:true,rawPeak:rawClip.rawPeak,normalization:rawClip.normalization*result.gain};
    preparedBuffer=candidate;
   }
  }else{preparedBuffer=null;clip=rawClip;}
  if(!output){playable=prepared?preparedBuffer:decoded;return;}
  if(!monoBuffer){const candidate=audio.createBuffer(1,clip.M.length,rate);candidate.copyToChannel(clip.M,0);monoBuffer=candidate;}
  playable=monoBuffer;
 };
 try{route();return true;}catch(e){
  if(prepared){
   // Prepared buffers are optional. Discard them and try the same raw
   // recording/monitor once, retaining the exact captured listening position.
   prepared=false;preparedBuffer=monoBuffer=null;clip=rawClip;playable=null;
   error="Prepared example unavailable on this device. Raw same-recording comparison restored.";
   diagnostic={...diagnostic,preparationFallback:true};
   try{route();return true;}catch{}
  }
  // Never claim Mono is playing while routing unaveraged Stereo. Keep
  // the decoded source for a later retry or explicit Stereo selection.
  clip=rawClip;preparedBuffer=monoBuffer=playable=null;wantsPlay=false;loading=false;
  error="Could not allocate the requested audio output. Playback paused; select Stereo or retry Play.";
  return false;
 }
}
function requestPlay(){
 const id=++token;error="";wantsPlay=true;loading=!playable;diagnostic={stage:"activate",attempt:0};
 const track=selected();cancelWarm(track.file);const controller=new AbortController();abort=controller;
 let resumed;
 // Request activation synchronously in the user's gesture; do not serialize
 // any later request behind a stale or unresolved activation.
 try{resumed=ensureAudio();resumed?.catch?.(()=>{});}catch(e){error=e.recordingMessage||"Could not activate Web Audio. Try Play again.";loading=wantsPlay=false;tell();return;}
 tell();
 (async()=>{
  try{
   await bounded(resumed,5000,"Audio activation timed out. Click Play again.",controller.signal);
   if(!stillCurrent(id))return;
   if(audio.state&&audio.state!=="running")throw recordingError("Audio is suspended by this browser. Click Play again to activate it.");
   if(!playable&&decoded&&rawClip)choosePlayable();
   else if(!playable){
    let bytes=await readRecording(track,id,controller);
    if(!bytes||!stillCurrent(id))return;
    progressNote(id,{stage:"decode"});
    const buffer=await bounded(audio.decodeAudioData(bytes),25000,"Audio decoding timed out. Click Play again.",controller.signal);bytes=null;
    if(!stillCurrent(id))return;
    progressNote(id,{stage:"prepare"});
    const ready=prepareBuffer(buffer);
    if(!stillCurrent(id))return;
    decoded=buffer;rawClip=ready;preparedBuffer=monoBuffer=null;choosePlayable();
   }
   if(stillCurrent(id)){diagnostic={...diagnostic,stage:"play"};startVoice(id);}
  }catch(e){if(id!==token)return;
   if(diagnostic.stage==="decode")discard(track);
   const messages={activate:"Audio activation failed. Click Play again to start sound.",fetch:"Could not reach the selected audio file.",retry:"Could not retry the selected recording.",download:"Could not download the selected audio file.",decode:"The audio arrived but this browser could not decode the selected MP3.",prepare:"The selected recording could not be prepared at 48 kHz.",play:"Audio decoded but playback could not start."};
   error=e.name==="AbortError"?"Loading cancelled.":e.recordingMessage||messages[diagnostic.stage]||"Could not play the selected recording.";
   const preserveDecoded=e.name==="AbortError"||diagnostic.stage==="activate";
   loading=wantsPlay=false;if(!preserveDecoded)decoded=playable=clip=rawClip=preparedBuffer=monoBuffer=null;tell();redraw();
  }finally{if(abort===controller)abort=null;}
 })();
}
function cancelRequest(){token++;abort?.abort();abort=null;loading=false;diagnostic={stage:"cancelled",attempt:0};}
function toggle(){
 if(playing){stopVoice(true);wantsPlay=false;tell();redraw();return;}
 if(wantsPlay){cancelRequest();wantsPlay=false;tell();redraw();return;}
 requestPlay();
}
function reflectMode(){modeButtons.forEach((b,k)=>b.setAttribute("aria-pressed",String(k===output)));}
function replaceTrack(nextCategory,nextOutput){
 const resume=playing||wantsPlay;cancelRequest();stopVoice();wantsPlay=false;offset=0;prepared=false;decoded=playable=clip=rawClip=preparedBuffer=monoBuffer=null;error="";
 category=nextCategory;output=nextOutput;sourceOutput=nextOutput;cancelWarm(selected().file);reflectMode();
 tell();redraw();if(resume)requestPlay();else scheduleWarm();
}
function switchMonitor(nextOutput){
 if(nextOutput===output)return;
 // Keep the exact stored sample offset, and do not fetch or decode the
 // same recording again. A pending decode picks the current monitor mode.
 const resume=playing;stopVoice(true);output=nextOutput;error="";reflectMode();
 const ready=choosePlayable();tell();redraw();
 // Reuse the decoded buffer at the current scheduling instant, without
 // the initial-play 25 ms lead. The output may change at this sample.
 if(resume&&ready){wantsPlay=true;startVoice(token,true);}
}
function select(nextCategory,nextOutput){
 if(nextCategory===category&&nextOutput===output)return;
 if(comparison&&nextCategory===category){switchMonitor(nextOutput);return;}
 replaceTrack(nextCategory,nextOutput);
}
function changePreparation(next){
 if(next===prepared)return;
 const resume=playing;stopVoice(true);prepared=next;error="";preparedBuffer=monoBuffer=null;
 const ready=choosePlayable();tell();redraw();if(resume&&ready){wantsPlay=true;startVoice(token,true);}
}
function toggleComparison(){
 comparison=!comparison;
 if(!comparison&&sourceOutput!==output){replaceTrack(category,output);return;}
 if(!comparison&&prepared){changePreparation(false);return;}
 tell();redraw();
}
$("play").addEventListener("click",toggle);
modeButtons.forEach((el,i)=>el.addEventListener("click",()=>select(category,i)));
$("preset").addEventListener("change",()=>select($("preset").value,output));
$("same-recording")?.addEventListener("click",toggleComparison);
$("prepare-pair")?.addEventListener("click",()=>{if(comparison)changePreparation(!prepared);});
$("volume").addEventListener("input",e=>{if(mainGain&&audio&&audio.state!=="closed"){const v=Number(e.target.value);if(Number.isFinite(v))mainGain.gain.setTargetAtTime(Math.min(1,Math.max(0,v/100)),audio.currentTime,.016);}});
function draw(){frame=0;const managed=window.VanishRoom?.update(clip,readIndex(),output,playing);if(!managed&&playing&&!motion.matches)frame=requestAnimationFrame(draw);}
function redraw(){if(!frame)frame=requestAnimationFrame(draw);}
motion.addEventListener("change",redraw);
tell();redraw();
// Quiet first-track preload only: no AudioContext, no decode, no playback
// before a trusted Play action. Afterwards, warm remaining compressed tracks
// sequentially only while a visible, non-metered capable session is playing.
if(warmAllowed){
 document.addEventListener?.("visibilitychange",()=>{if(document.visibilityState==="visible")scheduleWarm();else cancelWarm();});
 window.addEventListener?.("pagehide",()=>{cancelWarm();});
 scheduleWarm();
}
