import {svgTrace,sampleWindow} from './precision-scope.mjs';
import {drawSilkRibbon,RIBBON_STYLE,audioRibbonSamples} from './ribbon-math.mjs';
import {mountPhotoMeter} from './photo-meter.mjs';
const clamp=x=>Math.min(1,Math.max(0,x));
export const heroPlateOpacity=(progress,admitting=false)=>{
 if(admitting||progress>=.18)return 0;
 const t=clamp((progress-.035)/.145);return 1-t*t*(3-2*t);
};
export const approvedScreenTrace=(data,index,lane)=>svgTrace(data,index,{x:30,width:401,y:[54,127,199][lane],amp:50});
// Photo fallback uses the same qualitative energy band, not a pretend PCM axis.
export function visualizerSvgPaths(band,lane,amp=90){
 const y=[54,127,199][lane],n=band.data.length,x=i=>30+401*i/(n-1),center=i=>y-amp*band.data[i],width=i=>amp*band.widths[i];
 const p=(i,v)=>x(i).toFixed(2)+' '+v.toFixed(2);
 let core='M';for(let i=0;i<n;i++)core+=(i?'L':'')+p(i,center(i));
 if(band.silent)return {core,outline:''};
 let outline='M';for(let i=0;i<n;i++)outline+=(i?'L':'')+p(i,center(i)-width(i));
 for(let i=n-1;i>=0;i--)outline+='L'+p(i,center(i)+width(i));
 return {core,outline:outline+'Z'};
}
const SVG_NS='http://www.w3.org/2000/svg';
function svg(name,attrs={}){const el=document.createElementNS(SVG_NS,name);for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));return el}
/**
 * Approved generated art-direction plate, not a WebGL render. The native
 * camera has already played its intro, then this composition is visible at rest.
 * The monitor's decorative image waveform is covered by an explicitly labelled audio-reactive visualizer when playing
 * or once a recording has been played. As the user moves, hand off to actual 3D.
 */
export function mountApprovedHero({world,visual,status}){
 if(!world||!visual||!status)return {place(){},update(){},refresh(){},reset(){}};
 const plate=document.createElement('figure');
 plate.className='approved-hero-plate';plate.setAttribute('aria-hidden','true');
 plate.dataset.visible='false';
 const artwork=svg('svg',{viewBox:'0 0 1672 941',preserveAspectRatio:'xMidYMid meet',role:'presentation'});
 const photo=svg('image',{href:'assets/approved-studio-hero.png',x:0,y:0,width:1672,height:941,preserveAspectRatio:'none'});
 artwork.append(photo);
 const defs=svg('defs'),clip=svg('clipPath',{id:'approved-screen-clip'}),poly=svg('path',{d:'M884 473 Q884 468 890 468 L1329 456 Q1336 456 1336 463 L1336 695 Q1336 701 1328 701 L889 699 Q883 699 883 692 Z'});
 clip.append(poly);defs.append(clip);
 const glass=svg('linearGradient',{id:'approved-screen-glass',x1:'0',x2:'0',y1:'0',y2:'1'});for(const [offset,col] of [['0%','#141d18'],['54%','#101714'],['100%','#101814']])glass.append(svg('stop',{offset,'stop-color':col}));defs.append(glass);
 const ribbonGradient=svg('linearGradient',{id:'approved-route-gradient',x1:'0%',x2:'100%',y1:'0%',y2:'0%'});
 for(const [offset,color,opacity] of [['0%','#c9ae88',.14],['24%','#e3a58a',.75],['67%','#eee2ce',.55],['100%','#e4b997',.16]])ribbonGradient.append(svg('stop',{offset,'stop-color':color,'stop-opacity':opacity}));
 defs.append(ribbonGradient);artwork.append(defs);
 // One continuous illustrative carrier outside the instrument. It emerges from
 // the real enclosure silhouette; the three audio-reactive bands are only inside.
 const route=svg('g',{'class':'approved-photo-ribbon'});
 const routeD='M622 526 C674 517 713 561 758 575 S838 585 884 573';
 // A single tapered silk surface, narrow at both physical ends and widest in
 // its free span. Six interior contours share the same envelope and endpoints;
 // they describe a twisted material, not independent cables or measured PCM.
 const outline='M622 526 C675 470 712 548 758 574 C795 581 835 549 884 573 C837 595 796 625 758 575 C714 591 673 551 622 526 Z';
 route.append(svg('path',{d:outline,fill:'url(#approved-route-gradient)',opacity:.46,stroke:'url(#approved-route-gradient)','stroke-width':.9}));
 const inner='M622 526 C675 493 712 551 758 574 C796 590 836 561 884 573 C838 580 796 607 758 575 C714 582 675 538 622 526 Z';
 route.append(svg('path',{d:inner,fill:'url(#approved-route-gradient)',opacity:.36}));
 for(const f of [.08,.25,.42,.58,.75,.92]){
  const mix=(a,b)=>Number((a+(b-a)*f).toFixed(2));
  const d='M622 526 C'+mix(675,673)+' '+mix(470,551)+' '+mix(712,714)+' '+mix(548,591)+' 758 '+mix(574,575)+' C795 '+mix(581,625)+' 835 '+mix(549,595)+' 884 573';
  route.append(svg('path',{d,fill:'none',stroke:f===.08||f===.92?'#e3a58a':'#edcfb8','stroke-width':f===.42||f===.58?1.2:.8,opacity:f===.42||f===.58?.46:.27}));
 }
 route.append(svg('path',{d:routeD,fill:'none',stroke:'url(#approved-route-gradient)','stroke-width':4,opacity:.50,'stroke-linecap':'round'}));
 const pulse=svg('path',{d:routeD,fill:'none',stroke:'#fff0dc','stroke-width':2.3,'stroke-dasharray':'11 260',opacity:'0','class':'approved-route-pulse','stroke-linecap':'round'});route.append(pulse);artwork.append(route);
 const measured=svg('g',{'clip-path':'url(#approved-screen-clip)',visibility:'hidden'});
 measured.append(svg('path',{d:'M880 465 L1341 451 L1341 706 L880 706 Z',fill:'url(#approved-screen-glass)'}));
 const screen=svg('g',{transform:'matrix(1 -0.026 .003 1 885 474)'});
 const ys=[54,127,199],palette=['#e4b997','#a9d0fa','#c4f5d8'],labels=['L','R','M'];
 const paths=[],halos=[],tags=[];
 // Reuse the shared silk painter on a perspective-aligned canvas.
 // This photo is an energy-reactive visualizer, not a quantitative oscilloscope.
 const screenCanvas=document.createElement('canvas');screenCanvas.width=900;screenCanvas.height=456;
 screenCanvas.style.cssText='position:static;inset:auto;display:block;width:100%;height:100%';
 const screenCtx=screenCanvas.getContext('2d'),screenFO=svg('foreignObject',{x:0,y:0,width:450,height:228});
 if(screenCtx){screenFO.append(screenCanvas);screen.append(screenFO);}
 // This low-contrast branch geometry explains the split; it does not represent
 // extra PCM traces. The qualitative bands begin at x30 inside the photo monitor.
 for(let lane=0;lane<3;lane++)screen.append(svg('path',{d:'M0 107 Q20 107 30 '+ys[lane],stroke:palette[lane],opacity:'.25','stroke-width':'1',fill:'none'}));
 for(let ch=0;ch<3;ch++){
  screen.append(svg('path',{d:'M12 '+ys[ch]+'H431',stroke:'#b9cdba',opacity:'.15',fill:'none'}));
  const tag=svg('text',{x:12,y:ys[ch]-20,fill:palette[ch],'font-family':'monospace','font-size':'12'});tag.textContent=labels[ch];screen.append(tag);tags.push(tag);
  const halo=svg('path',{fill:palette[ch],stroke:'none',opacity:'.35'});
  const path=svg('path',{stroke:palette[ch],fill:'none','stroke-width':'1.6','stroke-linejoin':'round','stroke-linecap':'round'});
  if(!screenCtx)screen.append(halo,path);halos.push(halo);paths.push(path);
 }
 const legend=svg('text',{x:431,y:15,'text-anchor':'end',fill:'#b7c7b9','font-family':'monospace','font-size':'9'});
 legend.textContent='AUDIO-REACTIVE VISUALIZER · NOT PCM';screen.append(legend);measured.append(screen);artwork.append(measured);const meter=mountPhotoMeter(svg,artwork);plate.append(artwork);
 const attribution=document.createElement('figcaption');attribution.textContent='APPROVED STUDIO ART · ILLUSTRATIVE ROUTE · AMBIENT SIGNAL STUDY · NO AUDIO';plate.append(attribution);
 // Insert after the real renderer so no controls are obstructed. The source image
 // retains every original pixel; the matching screen polygon changes only at Play.
 world.append(plate);
 let loaded=false,progress=0,played=false,lastClip=null,lastIndex=null,lastMono=null,playing=false,lastDraw=0,wasVisible=false,current=null,gains=[null,null,null];
 const admitting=()=>document.documentElement.dataset.admission==='active'||document.documentElement.dataset.admission==='booting'||visual.dataset.opening==='playing';
 function refresh(){
  const a=loaded?heroPlateOpacity(progress,admitting()):0;
  // Narrow feathered matte; no whole-frame double exposure.
  plate.style.opacity=a>.002?'1':'0';
  plate.style.setProperty('--plate-cover',(a*100).toFixed(3)+'%');
  plate.dataset.wiping=String(a>.002&&a<.999);
  plate.dataset.visible=String(a>.002);
  if(a>.002){
   status.textContent=a<.6?'STUDIO ART → '+(visual.dataset.renderer==='webgl'?'LIVE 3D':'COMPATIBLE VIEW'):played?('STUDIO ART · '+(playing?'LIVE':'PAUSED')+' AUDIO-REACTIVE VISUALIZER · NOT PCM'):'STUDIO ART · AMBIENT SIGNAL STUDY · NO AUDIO';
   wasVisible=true;
  }else if(wasVisible){status.textContent=visual.dataset.renderer==='webgl'?'LIVE 3D · ILLUSTRATIVE ROUTE':'SIGNAL STUDY · COMPATIBLE VIEW';wasVisible=false;}
 }
 function draw(clipData,index,mono,active){
  playing=!!active;plate.dataset.playing=String(playing);if(active||mono)played=true;
  if(!played){measured.setAttribute('visibility','hidden');return;}
  if(!clipData?.L?.length)return;
  meter.update(clipData,index,mono,active,Number(document.getElementById('volume')?.value??45)/100);
  measured.setAttribute('visibility','visible');
  attribution.textContent='APPROVED STUDIO ART · '+(active?'LIVE':'PAUSED')+' AUDIO-REACTIVE VISUALIZER · NOT PCM';
  refresh();
  const now=performance.now();
  if(lastClip===clipData&&lastIndex===index&&lastMono===!!mono)return;
  if(lastClip===clipData&&lastMono===!!mono&&now-lastDraw<30&&active)return;
  if(lastClip!==clipData)gains=[null,null,null];
  lastDraw=now;lastClip=clipData;lastIndex=index;lastMono=!!mono;
  if(screenCtx){screenCtx.setTransform(2,0,0,2,0,0);screenCtx.clearRect(0,0,450,228);}
  tags[2].textContent=mono?'M':'M / PREVIEW';
  for(let ch=0;ch<3;ch++){
   const band=audioRibbonSamples(ch,clipData,index,{previousGain:gains[ch],active:!!active});
   gains[ch]=band.gain;
   if(screenCtx)drawSilkRibbon(screenCtx,{...band,left:30,right:431,y:ys[ch],amp:90,color:RIBBON_STYLE.colors[ch],decorative:true,mainWidth:1.8});
   else {const {core,outline}=visualizerSvgPaths(band,ch);paths[ch].setAttribute('d',core);halos[ch].setAttribute('d',outline);}
   if(ch===2)paths[ch].setAttribute('opacity','1');
  }
 }
 photo.addEventListener('load',()=>{loaded=true;refresh()},{once:true});
 photo.addEventListener('error',()=>{loaded=false;refresh()},{once:true});
 // Native image decoding is also a fallback for SVG image load quirks, and
 // is same-origin; an absent image must never obscure the functioning scene.
 const preload=new Image();preload.onload=()=>{loaded=true;refresh()};preload.onerror=()=>{};preload.src='assets/approved-studio-hero.png';
 const observer=new MutationObserver(refresh);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-admission']});observer.observe(visual,{attributes:true,attributeFilter:['data-opening','data-renderer']});
 return {place(p){progress=p;if(p<.18&&current)draw(...current);refresh();},update(c,i,m,p){current=[c,i,m,p];playing=!!p;if(p)played=true;if(progress<.18)draw(c,i,m,p);},refresh,reset(){meter.reset();played=false;lastClip=null;lastIndex=null;lastMono=null;gains=[null,null,null];playing=false;plate.dataset.playing="false";current=null;measured.setAttribute('visibility','hidden');attribution.textContent='APPROVED STUDIO ART · ILLUSTRATIVE ROUTE · AMBIENT SIGNAL STUDY · NO AUDIO';refresh();},dispose(){observer.disconnect();plate.remove();}};
}
