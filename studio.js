"use strict";
const $=id=>document.getElementById(id);
const canvas=$("scene"), pen=canvas.getContext("2d"), modeButtons=[$("stereo"),$("mono")];
const motion=matchMedia("(prefers-reduced-motion: reduce)");
let clip=Vanish.clip("opposite"), audio, mainGain, voices=[], start=0, scheduledAt=0, offset=0, playing=false, output=0, frame=0, w=1, h=1;
let monoRms=Vanish.rms(clip.M);
const sampleAt = pos => Vanish.sampleIndex(pos);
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
window.VanishAudio={readIndex,requestFrame:()=>redraw()};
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
    message=playing?"Playing stereo. Switch to Mono and watch the Mono output trace.":"Start in stereo. Play the clip, then switch to Mono without stopping.";
  }
  $("reading").textContent=message;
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
      const buf=audio.createBuffer(2,Vanish.N,Vanish.SR);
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
$("preset").addEventListener("change",()=>{const resume=playing;if(resume)stop();offset=0;clip=Vanish.clip($("preset").value);monoRms=Vanish.rms(clip.M);tell();redraw();if(resume)play();});
$("volume").addEventListener("input",e=>{if(mainGain)mainGain.gain.setTargetAtTime(e.target.value/100,audio.currentTime,.016);});
function project(x,y,z){
  const scale=Math.min(w/12.8,h/6.95);
  const k=11/(11+z+y*.2);
  return [w*.5+x*scale*k,h*.44+(.30*z-y)*scale*k];
}
function path(points,color,width,fill){
  pen.beginPath();points.forEach(([x,y,z],i)=>{const p=project(x,y,z);if(i)pen.lineTo(...p);else pen.moveTo(...p);});
  if(fill){pen.closePath();pen.fillStyle=fill;pen.fill();}
  if(color){pen.strokeStyle=color;pen.lineWidth=width;pen.stroke();}
}
function deck(z,c){
  path([[-6,-.03,z-.68],[6,-.03,z-.68],[6,-.03,z+.68],[-6,-.03,z+.68]],"#42374c",1,"#181523");
  for(let x=-5;x<=5;x++)path([[x,0,z-.65],[x,0,z+.65]],"#302a3c",1);
  path([[-6,0,z],[6,0,z]],c,1);
}
function draw(ts){
  frame=0;
  const i0=readIndex();
  if(window.VanishRoom){
    const managed=window.VanishRoom.update(clip,i0,output,playing);
    if(!managed&&playing&&!motion.matches)frame=requestAnimationFrame(draw);
    return;
  }
  $("stage-label").textContent=output?"03 / Mono output":playing?"02 / Follow the inputs":"01 / Enter the listening room";
  if(!pen)return;
  pen.clearRect(0,0,w,h);
  const bg=pen.createRadialGradient(w*.5,h*.48,8,w*.5,h*.48,w*.55);
  bg.addColorStop(0,"#30253e");bg.addColorStop(.68,"#171322");bg.addColorStop(1,"#110e19");pen.fillStyle=bg;pen.fillRect(0,0,w,h);
  for (const [key,z,color] of [["L",7,"#ffa972"],["R",2.6,"#a6adff"],["M",-1.3,"#a1e9c6"]]){
    deck(z,"#4a4057");
    const data=clip[key], points=[];
    for(let j=0;j<240;j++)points.push([-5.78+j*11.56/239,data[(i0+j*5)%data.length]*2.58,z]);
    const lit=key==="M"?output===1:output===0;
    pen.globalAlpha=key==="M"&&!output?.45:1;
    pen.shadowColor=color;pen.shadowBlur=lit?13:4;
    path(points,color,lit?2.7:1.6);pen.shadowBlur=0;
    const [tx,ty]=project(-5.7,0,z);
    pen.font="700 12px system-ui";pen.fillStyle=color;
    const label=key==="M"?"MONO OUT":key==="L"?"LEFT IN":"RIGHT IN";
    const tw=pen.measureText(label).width;
    pen.fillStyle="#100d18";pen.fillRect(tx-3,ty-20,tw+8,15);pen.fillStyle=color;
    pen.fillText(label,tx+1,ty-9);pen.globalAlpha=1;
  }
  if(playing&&!motion.matches)frame=requestAnimationFrame(draw);
}
function redraw(){if(!frame)frame=requestAnimationFrame(draw);}
new ResizeObserver(()=>{const rect=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);w=rect.width;h=rect.height;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);if(pen)pen.setTransform(d,0,0,d,0,0);redraw();}).observe(canvas);
motion.addEventListener("change",redraw);
tell();redraw();
