"use strict";
const $=id=>document.getElementById(id);
const modeButtons=[$("stereo"),$("mono")];
const motion=matchMedia("(prefers-reduced-motion: reduce)");
let clip=window.VanishMusic.getOriginalClip("opposite"), audio, mainGain, voices=[], start=0, scheduledAt=0, offset=0, playing=false, output=0, frame=0;
let monoRms=Vanish.rms(clip.M);
const sampleAt = pos => Number.isFinite(pos)&&pos>0?Math.floor(pos*Vanish.SR)%clip.L.length:0;
// Keep the visual timeline anchored to the actual playback clock, including output latency
// when the browser reports a valid output timestamp; never change the audio routing.
function readIndex(forPlayback=false){
  if(!playing || (motion.matches&&!forPlayback))return sampleAt(offset);
  let time=audio.currentTime;
  if(!forPlayback&&typeof audio.getOutputTimestamp==="function"&&typeof performance!=="undefined"){
    const stamp=audio.getOutputTimestamp();
    if(stamp&&stamp.performanceTime>0&&Number.isFinite(stamp.contextTime)){
      const estimate=stamp.contextTime+(performance.now()-stamp.performanceTime)/1000;
      if(Number.isFinite(estimate)&&estimate>=0&&estimate<=time&&time-estimate<.3)time=estimate;
    }
  }
  return sampleAt(Math.max(time,scheduledAt)-start);
}
window.VanishAudio={readIndex,requestFrame:()=>redraw(),inspect:()=>({track:$("preset").value,samples:clip.L.length,sampleRate:Vanish.SR,index:readIndex(),mode:output?"mono":"stereo",playing})};
function tell(){
  for(const id of ["play","start-listen"]){
    const control=$(id);
    if(!control)continue;
    control.title=playing?"Pause recording":offset?"Resume recording":"Play recording";
    control.setAttribute("aria-label",control.title);
    control.setAttribute("data-playing",String(playing));
  }
  const messages={opposite:"The channels are opposites. Their mono output is exactly zero.",layered:"The melody cancels. The shared bass is still in the mono output.",same:"Both channels are identical. Averaging leaves the sound unchanged."};
  let message;
  if(output){
    message=(playing?"Playing mono. ":"Paused in mono. ")+messages[$("preset").value]+" Mono RMS: "+monoRms.toFixed(3)+".";
  }else{
    message=playing?"Playing stereo. Switch to Mono and watch the Mono output trace.":"Start in stereo. Play the original recording, then switch to Mono without stopping.";
  }
  const title=window.VanishMusic.ORIGINAL_TRACKS[$("preset").value]?.title;
  $("reading").textContent=(title?title+" · ":"")+message;
  $("visual").setAttribute("data-listening-mode",output?"mono":"stereo");
  // Notify the proof state synchronously so an immediate chapter jump never sees stale data.
  window.VanishRoom?.state?.(clip,readIndex(),output,playing,$("preset").value);
}
function stop(){
  if(playing) offset=readIndex(true)/Vanish.SR;
  for(const [src,g] of voices){src.stop();src.disconnect();g.disconnect();}
  voices=[];playing=false;$("play").textContent="Play clip";tell();redraw();
}
function gain(){
  if(!audio)return;
  for(const [i,[,g]] of voices.entries())g.gain.setTargetAtTime(i===output?1:0,audio.currentTime,.008);
}
async function play(){
  const btn=$("play");
  if(playing){stop();return;}
  btn.disabled=true;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!audio){ audio=new AC();mainGain=audio.createGain();mainGain.gain.value=Number($("volume").value)/100;mainGain.connect(audio.destination); }
    await audio.resume();
    const when=audio.currentTime+.025;
    for(const [i,data] of [[clip.L,clip.R],[clip.M,clip.M]].entries()){
      const buf=audio.createBuffer(2,clip.L.length,Vanish.SR);
      for(const [ch,array] of data.entries())buf.copyToChannel(array,ch);
      const src=audio.createBufferSource(), g=audio.createGain();
      src.buffer=buf;src.loop=true;g.gain.value=i===output?1:0;
      src.connect(g).connect(mainGain);src.start(when,offset);voices.push([src,g]);
    }
    scheduledAt=when;start=when-offset;playing=true;btn.textContent="Pause clip";tell();redraw();
  } catch(e){stop();$("reading").textContent="This browser could not start audio. The waveforms and math still work.";}
  finally{btn.disabled=false;}
}
$("play").addEventListener("click",play);
modeButtons.forEach((el,i)=>el.addEventListener("click",()=>{output=i;modeButtons.forEach((b,k)=>b.setAttribute("aria-pressed",String(k===i)));gain();tell();redraw();}));
$("preset").addEventListener("change",()=>{const resume=playing;if(resume)stop();offset=0;clip=window.VanishMusic.getOriginalClip($("preset").value);monoRms=Vanish.rms(clip.M);tell();redraw();if(resume)play();});
$("volume").addEventListener("input",e=>{if(mainGain)mainGain.gain.setTargetAtTime(e.target.value/100,audio.currentTime,.016);});
// One rendering callback owned by the existing actual audio clock. No generic
// backup drawing or extra canvas: the approved photograph is the visual stage.
function draw(){
  frame=0;
  const i0=readIndex();
  const managed=window.VanishRoom?.update(clip,i0,output,playing);
  if(!managed&&playing&&!motion.matches)frame=requestAnimationFrame(draw);
}
function redraw(){if(!frame)frame=requestAnimationFrame(draw);}
motion.addEventListener("change",redraw);
tell();redraw();
