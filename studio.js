"use strict";
const $=id=>document.getElementById(id);
const tracks=Object.freeze({
 opposite:[{title:"Perfect",file:"01-perfect.mp3"},{title:"Night Changes",file:"02-night-changes.mp3"}],
 layered:[{title:"Starboy",file:"03-starboy.mp3"},{title:"Heat Waves",file:"04-heat-waves.mp3"}],
 same:[{title:"Believer",file:"05-believer.mp3"},{title:"Shape of You",file:"06-shape-of-you.mp3"}]
});
const modeButtons=[$("stereo"),$("mono")], motion=matchMedia("(prefers-reduced-motion: reduce)");
let category="opposite", output=0, clip=null, decoded=null, playable=null, audio=null, mainGain=null, voice=null;
let startAt=0,scheduledAt=0,offset=0,playing=false,wantsPlay=false,frame=0,loading=false,error="",token=0,abort=null,queue=Promise.resolve();
const selected=()=>tracks[category][output], rate=48000;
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
window.VanishAudio={readIndex,requestFrame:()=>redraw(),replay(){cancelRequest();stopVoice();wantsPlay=false;offset=0;requestPlay();},inspect:()=>({category,mode:output?"mono":"stereo",title:selected().title,file:"tracks/"+selected().file,index:readIndex(),samples:clip?.L.length??0,sampleRate:rate,playing,loading,token,error,rms:clip?.rms??null,rawPeak:clip?.rawPeak??null,normalization:clip?.normalization??1})};
function tell(){
 const title=selected().title;
 for(const id of ["play","start-listen"]){
  const b=$(id);if(!b)continue;
  b.title=loading&&wantsPlay?"Cancel loading":playing?"Pause recording":offset?"Resume recording":"Play recording";
  b.setAttribute("aria-label",b.title);b.setAttribute("data-playing",String(playing));
 }
 $("play").textContent=loading&&wantsPlay?"Cancel load":playing?"Pause clip":"Play clip";
 $("reading").textContent=title+" · "+(output?"Mono":"Stereo")+" · "+(error?error:loading?"Loading selected recording…":playing?"Playing":offset?"Paused":"Ready")+" · Mode selects a different song."+(clip?.normalization<1?" Shared headroom normalization.":"");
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
  audio=new AC({sampleRate:rate});if(audio.sampleRate!==rate)throw Error("This browser cannot decode at 48 kHz.");
  mainGain=audio.createGain();mainGain.channelCount=2;mainGain.channelCountMode='explicit';mainGain.channelInterpretation='speakers';mainGain.gain.value=Number($("volume").value)/100;mainGain.connect(audio.destination);
 }
 return audio.resume();
}
function startVoice(id){
 if(id!==token||!wantsPlay||!playable)return;
 const src=audio.createBufferSource();src.buffer=playable;src.loop=false;src.connect(mainGain);
 const now=audio.currentTime+.025;scheduledAt=now;startAt=now-offset;voice=src;
 src.onended=()=>{if(voice!==src)return;src.disconnect();voice=null;playing=false;wantsPlay=false;offset=0;tell();redraw()};
 src.start(now,offset);playing=true;loading=false;tell();redraw();
}
function prepareBuffer(buffer,mono){
 if(buffer.sampleRate!==rate||![1,2].includes(buffer.numberOfChannels)||!buffer.length)throw Error("Unsupported decoded audio format.");
 const L=buffer.getChannelData(0),R=buffer.numberOfChannels===2?buffer.getChannelData(1):L,M=new Float32Array(buffer.length);
 let sum=0,rawPeak=0;
 for(let i=0;i<M.length;i++)rawPeak=Math.max(rawPeak,Math.abs(L[i]),Math.abs(R[i]));
 const normalization=Math.min(1,.98/Math.max(rawPeak,.000001));
 // A single shared gain for both input channels, before computing the average.
 // This preserves their mathematical relationship and prevents decoder overshoot.
 for(let i=0;i<M.length;i++){if(normalization<1){L[i]*=normalization;if(R!==L)R[i]*=normalization;}M[i]=(L[i]+R[i])*.5;sum+=M[i]*M[i];}
 const out=mono?audio.createBuffer(1,M.length,rate):buffer;
 if(mono){out.copyToChannel(M,0);}
 return {clip:{L,R,M,rms:Math.sqrt(sum/M.length),sampleRate:rate,linear:true,rawPeak,normalization,title:selected().title},playable:out};
}
function requestPlay(){
 const id=++token;error="";wantsPlay=true;loading=!playable;tell();
 let resumed;
 try{resumed=ensureAudio();resumed.catch(()=>{});}catch(e){error=e.message;loading=wantsPlay=false;tell();return;}
 const track=selected(),mono=!!output;const controller=new AbortController();abort=controller;
 // Serialize asynchronous decode operations and cancel stale fetches.
 queue=queue.catch(()=>{}).then(async()=>{
  try{
   await resumed;
   if(id!==token||!wantsPlay)return;
   if(!playable){
    const response=await fetch("tracks/"+track.file,{signal:controller.signal});
    if(!response.ok)throw Error("Recording unavailable. Open this site through localhost or its hosted address.");
    let bytes=await response.arrayBuffer();
    if(id!==token||!wantsPlay)return;
    const buffer=await audio.decodeAudioData(bytes);bytes=null;
    if(id!==token||!wantsPlay)return;
    const ready=prepareBuffer(buffer,mono);
    if(id!==token)return;
    decoded=buffer;clip=ready.clip;playable=ready.playable;
   }
   if(id===token&&wantsPlay)startVoice(id);
  }catch(e){if(id!==token)return;error=e.name==="AbortError"?"Loading cancelled.":"Could not load recording. Try again through localhost or the hosted website.";loading=wantsPlay=false;decoded=playable=clip=null;tell();redraw();}
 });
}
function cancelRequest(){token++;abort?.abort();abort=null;loading=false;}
function toggle(){
 if(playing){stopVoice(true);wantsPlay=false;tell();redraw();return;}
 if(wantsPlay){cancelRequest();wantsPlay=false;tell();redraw();return;}
 requestPlay();
}
function select(nextCategory,nextOutput){
 if(nextCategory===category&&nextOutput===output)return;
 const resume=playing||wantsPlay;cancelRequest();stopVoice();wantsPlay=false;offset=0;decoded=playable=clip=null;error="";
 category=nextCategory;output=nextOutput;modeButtons.forEach((b,k)=>b.setAttribute("aria-pressed",String(k===output)));
 tell();redraw();if(resume)requestPlay();
}
$("play").addEventListener("click",toggle);
modeButtons.forEach((el,i)=>el.addEventListener("click",()=>select(category,i)));
$("preset").addEventListener("change",()=>select($("preset").value,output));
$("volume").addEventListener("input",e=>{if(mainGain)mainGain.gain.setTargetAtTime(e.target.value/100,audio.currentTime,.016);});
function draw(){frame=0;const managed=window.VanishRoom?.update(clip,readIndex(),output,playing);if(!managed&&playing&&!motion.matches)frame=requestAnimationFrame(draw);}
function redraw(){if(!frame)frame=requestAnimationFrame(draw);}
motion.addEventListener("change",redraw);
tell();redraw();
