"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const samples=[0,.18,.39,.6,.4,.12,-.35,-.5,-.29,0];
const rings='<div class="rings">'+Array.from({length:8},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>';
const trace=(particles=false,stroke=false)=>'<svg viewBox="0 0 300 115"><path d="M18 94H282" stroke="#445750" stroke-width="1"/>'+[0,1].map(ch=>samples.map((v,i)=>{const x=20+i*29,y=40+v*(ch===0?30:-30);const c=ch===0?'#eba989':'#a6c7ef';return particles?'<circle class="point" cx="'+x+'" cy="'+y+'" r="3" fill="'+c+'" style="--dx:'+((i%3-1)*38)+'px;--dy:'+((ch?1:-1)*(24+i*2))+'px;--delay:'+i*20+'ms"/>':(i===0?'<polyline fill="none" stroke="'+c+'" points="'+samples.map((pt,j)=>(20+j*29)+','+(40+(ch===0?1:-1)*pt*30)).join(' ')+'"/>':'');}).join('')).join('')+(stroke?'<path class="brush" pathLength="1" d="M18 94H282" stroke="#a5e6c3" stroke-width="5"/>':'<path d="M18 94H282" stroke="#a5e6c3" stroke-width="2"/>')+'</svg>';
const equation=["Sample: left = 0.6; right = −0.6","Add: 0.6 + (−0.6) = 0","Average: 0 ÷ 2 = 0"];
for(const card of document.querySelectorAll("[data-study]")){
 const id=+card.dataset.study, stage=card.querySelector(".stage"), play=card.querySelector("button"), skip=card.querySelector("[data-skip]"), output=card.querySelector("output");
 let n=-1, on=false;
 function update(final=false){
  stage.className="stage";if(final||reduced.matches)stage.classList.add("instant");
  if(id===1){stage.innerHTML='<div class="plate">Cone surface</div><div class="cursor-layer">Fibre core</div>';if(n>=0)stage.classList.add("on");}
  if(id===2)stage.innerHTML=trace(n>=0);
  if(id===3)stage.innerHTML='<strong>'+(equation[n]||"Start with one aligned pair")+'</strong>';
  if(id===4){stage.innerHTML=n<0?rings:rings+trace();if(n>=0)stage.classList.add("flight");}
  if(id===5){stage.innerHTML='<div class="lever'+(n>=0?" kick":"")+'">'+(on?"MONO":"STEREO")+'</div>';play.textContent=on?"Switch to Stereo":"Switch to Mono";}
  if(id===6){stage.innerHTML=rings;if(n>=0)stage.classList.add("tunnel");}
  if(id===7){if(!stage.firstElementChild)stage.innerHTML='<div class="turner"><div class="face"><span>Front cone</span></div><div class="face back"><span>Rear basket</span></div></div>';if(on)stage.classList.add("backward");}
  if(id===8){stage.innerHTML='<div class="field">'+trace()+'</div><canvas class="plate" width="216" height="88" style="width:100%;height:100%;background:none"></canvas>';const c=stage.querySelector("canvas"), ctx=c.getContext("2d"); if(ctx){const start=performance.now(), duration=n<0?0:750;if(final||reduced.matches){if(n>=0)c.hidden=true;else {ctx.fillStyle="#695347";ctx.fillRect(0,0,216,88);}}else{const draw=(now)=>{if(!c.isConnected)return;const p=duration?Math.min(1,(now-start)/duration):0;ctx.clearRect(0,0,216,88);for(let y=0;y<88;y++)for(let x=0;x<216;x++){const hash=(Math.imul(x+1,1597334677)^Math.imul(y+1,3812015801))>>>0;const weight=.55*x/216+.44*((hash%101)/100);if(weight>=p){ctx.fillStyle=hash%3?"#58483e":"#826551";ctx.fillRect(x,y,1,1);}}if(duration&&p<1)requestAnimationFrame(draw);};requestAnimationFrame(draw);}}}
  if(id===9){stage.innerHTML='<div class="wash"></div><strong>Mono output · reference level</strong>';if(n>=0)stage.classList.add("on");}
  if(id===10)stage.innerHTML=trace(false,n>=0);
  if(n>=0)output.textContent=id===3?equation[n]:id===5?(on?"Mono selected":"Stereo selected"):id===7?(on?"Rear basket":"Front cone"):final?"Result shown":"Study started";
 }
 play.addEventListener("click",()=>{n=id===3?(n+1)%3:0;on=!on;update();});
 skip.addEventListener("click",()=>{n=id===3?2:0;on=true;update(true);});
 if(id===1)stage.addEventListener("pointermove",e=>{const r=stage.getBoundingClientRect();stage.style.setProperty("--x",e.clientX-r.left+"px");stage.style.setProperty("--y",e.clientY-r.top+"px");});
 reduced.addEventListener("change",()=>update(true));update();
}

