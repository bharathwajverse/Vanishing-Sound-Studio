"use strict";
const $=id=>document.getElementById(id);
const tracks=Object.freeze({
 opposite:[{title:"Perfect",file:"01-perfect.mp3",bytes:6324068},{title:"Night Changes",file:"02-night-changes.mp3",bytes:3371813}],
 layered:[{title:"Starboy",file:"03-starboy.mp3",bytes:3824757},{title:"Heat Waves",file:"04-heat-waves.mp3",bytes:5734119}],
 same:[{title:"Believer",file:"05-believer.mp3",bytes:4868943},{title:"Shape of You",file:"06-shape-of-you.mp3",bytes:3774815}]
});
const modeButtons=[$("stereo"),$("mono")], motion=matchMedia("(prefers-reduced-motion: reduce)");
let category="opposite", output=0, sourceOutput=0, comparison=false, prepared=false, clip=null, rawClip=null, decoded=null, preparedBuffer=null, playable=null, monoBuffer=null, audio=null, mainGain=null, voice=null;
let startAt=0,scheduledAt=0,offset=0,playing=false,wantsPlay=false,frame=0,loading=false,error="",token=0,abort=null,queue=Promise.resolve();
const selected=()=>tracks[category][sourceOutput], rate=48000;
let diagnostic={stage:"idle",attempt:0};
function playSelected(){if(playing||wantsPlay)return false;requestPlay();return true;}
function recordingError(message,retry=false){const e=Error(message);e.recordingMessage=message;e.retry=retry;return e;}
function stillCurrent(id){return id===token&&wantsPlay;}
async function readRecording(track,id,controller){
 for(let attempt=1;attempt<=2;attempt++){
  if(!stillCurrent(id))return null;
  diagnostic={stage:attempt===1?"fetch":"retry",attempt,expectedBytes:track.bytes};tell();
  try{
   let response;
   try{response=await fetch("tracks/"+track.file,{signal:controller.signal,credentials:"same-origin",cache:attempt===1?"default":"reload"});}
   catch(e){if(e.name==="AbortError")throw e;throw recordingError("Could not download the selected recording. Check your connection.",true);}
   if(!stillCurrent(id))return null;
   const mime=response.headers?.get?.("content-type")||"";
   diagnostic={...diagnostic,stage:"download",status:response.status??(response.ok?200:0),mime,redirected:!!response.redirected};tell();
   if(!response.ok)throw recordingError(response.status===401||response.status===403?"Private audio access was denied. Open the review from your signed-in ChatGPT account.":response.status===404?"The selected audio file is missing from this deployment.":"Recording request failed (HTTP "+(response.status??"unknown")+").",[408,429,500,502,503,504].includes(response.status));
   if(mime&&!/^(?:audio\/|application\/octet-stream|binary\/octet-stream)/i.test(mime))throw recordingError("This deployment returned a non-audio file instead of the selected MP3.");
   let bytes;
   try{bytes=await response.arrayBuffer();}catch(e){if(e.name==="AbortError")throw e;throw recordingError("The recording transfer was interrupted. Try Play again.",true);}
   if(!stillCurrent(id))return null;
   diagnostic={...diagnostic,bytes:bytes.byteLength};
   const first=new Uint8Array(bytes,0,Math.min(bytes.byteLength,64));
   const text=Array.from(first,c=>String.fromCharCode(c)).join("").trimStart();
   if(/^<(?:!doctype|html|head|body|\?xml)/i.test(text))throw recordingError("This deployment returned a document instead of MP3 audio.");
   if(bytes.byteLength!==track.bytes)throw recordingError("Incomplete recording ("+bytes.byteLength.toLocaleString()+" of "+track.bytes.toLocaleString()+" bytes). Try Play again.",bytes.byteLength<track.bytes);
   return bytes;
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
window.VanishAudio={readIndex,playSelected,requestFrame:()=>redraw(),replay(){cancelRequest();stopVoice();wantsPlay=false;offset=0;requestPlay();},inspect:()=>({category,mode:output?"mono":"stereo",comparison,prepared,example:prepared?category:null,sourceMode:sourceOutput?"mono":"stereo",title:selected().title,file:"tracks/"+selected().file,index:readIndex(),samples:clip?.L.length??0,sampleRate:rate,playing,loading,token,error,diagnostic:{...diagnostic,contextState:audio?.state??"unavailable",contextRate:audio?.sampleRate??null},rms:clip?.rms??null,rawPeak:clip?.rawPeak??null,normalization:clip?.normalization??1})};
function tell(){
 const title=selected().title;
 const loadingMessage={activate:"Preparing audio",fetch:"Downloading recording",retry:"Retrying an incomplete recording (one retry)",download:diagnostic.attempt===2?"Downloading recording (retry)":"Downloading recording",decode:"Decoding MP3",prepare:"Preparing measured samples"}[diagnostic.stage]||"Loading recording";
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
 if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("This browser does not support Web Audio.");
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
 src.start(now,offset);playing=true;loading=false;tell();redraw();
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
 let resumed;
 // Request audio activation inside the original gesture, before visual work.
 try{resumed=ensureAudio();resumed.catch(()=>{});}catch(e){error=e.recordingMessage||"Could not activate Web Audio. Try Play again.";loading=wantsPlay=false;tell();return;}
 tell();
 const track=selected();const controller=new AbortController();abort=controller;
 // Serialize asynchronous decode operations and cancel stale fetches.
 queue=queue.catch(()=>{}).then(async()=>{
  try{
   await resumed;
   if(!stillCurrent(id))return;
   if(audio.state&&audio.state!=="running")throw recordingError("Audio is suspended by this browser. Click Play again to activate it.");
   if(!playable&&decoded&&rawClip)choosePlayable();
   else if(!playable){
    let bytes=await readRecording(track,id,controller);
    if(!bytes||!stillCurrent(id))return;
    diagnostic={...diagnostic,stage:"decode"};tell();
    const buffer=await audio.decodeAudioData(bytes);bytes=null;
    if(id!==token||!wantsPlay)return;
    diagnostic={...diagnostic,stage:"prepare"};tell();
    const ready=prepareBuffer(buffer);
    if(id!==token)return;
    decoded=buffer;rawClip=ready;preparedBuffer=monoBuffer=null;choosePlayable();
   }
   if(stillCurrent(id)){diagnostic={...diagnostic,stage:"play"};startVoice(id);}
  }catch(e){if(id!==token)return;
   const messages={activate:"Audio activation failed. Click Play again to start sound.",fetch:"Could not reach the selected audio file.",retry:"Could not retry the selected recording.",download:"Could not download the selected audio file.",decode:"The audio arrived but this browser could not decode the selected MP3.",prepare:"The selected recording could not be prepared at 48 kHz.",play:"Audio decoded but playback could not start."};
   error=e.name==="AbortError"?"Loading cancelled.":e.recordingMessage||messages[diagnostic.stage]||"Could not play the selected recording.";
   loading=wantsPlay=false;decoded=playable=clip=rawClip=preparedBuffer=monoBuffer=null;tell();redraw();}

 });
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
 category=nextCategory;output=nextOutput;sourceOutput=nextOutput;reflectMode();
 tell();redraw();if(resume)requestPlay();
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
$("volume").addEventListener("input",e=>{if(mainGain)mainGain.gain.setTargetAtTime(e.target.value/100,audio.currentTime,.016);});
function draw(){frame=0;const managed=window.VanishRoom?.update(clip,readIndex(),output,playing);if(!managed&&playing&&!motion.matches)frame=requestAnimationFrame(draw);}
function redraw(){if(!frame)frame=requestAnimationFrame(draw);}
motion.addEventListener("change",redraw);
tell();redraw();
