import {fractureOrigin,mountAdmissionFracture} from './admission-fracture.mjs';
import {mountCinematicWebGL,activeOpeningAnchors,cinematicProfile} from './cinematic-webgl.mjs';
const svgNS='http://www.w3.org/2000/svg';
// Original OFL Barlow Condensed Bold vector outlines generated from the retained
// project font, normalized to a shared title viewBox. The same scroll clock
// drives both actual drawing and one physical source-to-destination ribbon.
const inscribedGlyphs=[{"d":"M36.24 7.4V15.1Q36.24 15.49 35.96 15.77Q35.68 16.05 35.29 16.05H25.37Q24.97 16.05 24.97 16.44V61.05Q24.97 61.44 24.69 61.72Q24.41 62 24.02 62H14.73Q14.33 62 14.06 61.72Q13.78 61.44 13.78 61.05V16.44Q13.78 16.05 13.38 16.05H3.86Q3.46 16.05 3.18 15.77Q2.9 15.49 2.9 15.1V7.4Q2.9 7 3.18 6.72Q3.46 6.44 3.86 6.44H35.29Q35.68 6.44 35.96 6.72Q36.24 7 36.24 7.4Z","x":18.83,"y":35.02,"row":0},{"d":"M62.51 6.44H71.79Q72.19 6.44 72.47 6.72Q72.75 7 72.75 7.4V61.05Q72.75 61.44 72.47 61.72Q72.19 62 71.79 62H62.51Q62.11 62 61.83 61.72Q61.56 61.44 61.56 61.05V39.38Q61.56 38.98 61.16 38.98H53.22Q52.83 38.98 52.83 39.38V61.05Q52.83 61.44 52.55 61.72Q52.27 62 51.87 62H42.59Q42.19 62 41.91 61.72Q41.63 61.44 41.63 61.05V7.4Q41.63 7 41.91 6.72Q42.19 6.44 42.59 6.44H51.87Q52.27 6.44 52.55 6.72Q52.83 7 52.83 7.4V28.98Q52.83 29.38 53.22 29.38H61.16Q61.56 29.38 61.56 28.98V7.4Q61.56 7 61.83 6.72Q62.11 6.44 62.51 6.44Z","x":56.43,"y":35.02,"row":0},{"d":"M107.9 16.05H91.32Q90.92 16.05 90.92 16.44V28.98Q90.92 29.38 91.32 29.38H100.84Q101.24 29.38 101.52 29.66Q101.79 29.94 101.79 30.33V38.03Q101.79 38.43 101.52 38.71Q101.24 38.98 100.84 38.98H91.32Q90.92 38.98 90.92 39.38V52Q90.92 52.4 91.32 52.4H107.9Q108.3 52.4 108.58 52.67Q108.86 52.95 108.86 53.35V61.05Q108.86 61.44 108.58 61.72Q108.3 62 107.9 62H80.68Q80.29 62 80.01 61.72Q79.73 61.44 79.73 61.05V7.4Q79.73 7 80.01 6.72Q80.29 6.44 80.68 6.44H107.9Q108.3 6.44 108.58 6.72Q108.86 7 108.86 7.4V15.1Q108.86 15.49 108.58 15.77Q108.3 16.05 107.9 16.05Z","x":92.92,"y":35.02,"row":0},{"d":"M41.8 242.3 6.65 76.15 6.41 75.17Q6.41 72.96 9.11 72.96H40.82Q43.77 72.96 44.01 75.66L60.97 183.8Q61.22 184.78 61.71 184.78Q62.2 184.78 62.44 183.8L78.91 75.66Q79.16 72.96 82.11 72.96H112.83Q116.02 72.96 115.29 76.15L79.89 242.3Q79.4 245 76.7 245H44.99Q42.29 245 41.8 242.3Z","x":58.57,"y":161.44,"row":1},{"d":"M200.82 242.3 196.89 218.7Q196.89 217.47 195.41 217.47H164.2Q162.72 217.47 162.72 218.7L158.79 242.3Q158.54 245 155.59 245H126.84Q123.64 245 124.38 241.8L160.51 75.66Q161 72.96 163.71 72.96H196.89Q199.59 72.96 200.08 75.66L235.96 241.8L236.21 242.79Q236.21 245 233.51 245H204.01Q201.06 245 200.82 242.3ZM168.62 190.68H190.74Q191.97 190.68 191.72 189.45L180.17 122.36Q179.93 121.62 179.43 121.62Q178.94 121.62 178.7 122.36L167.64 189.45Q167.64 190.68 168.62 190.68Z","x":177.8,"y":161.44,"row":1},{"d":"M323.46 72.96H351.97Q353.2 72.96 354.06 73.82Q354.92 74.68 354.92 75.9V242.05Q354.92 243.28 354.06 244.14Q353.2 245 351.97 245H319.53Q317.07 245 316.33 242.54L285.86 147.43Q285.61 146.69 285 146.81Q284.38 146.93 284.38 147.67L284.63 242.05Q284.63 243.28 283.77 244.14Q282.91 245 281.68 245H253.17Q251.94 245 251.08 244.14Q250.22 243.28 250.22 242.05V75.9Q250.22 74.68 251.08 73.82Q251.94 72.96 253.17 72.96H285.37Q287.82 72.96 288.56 75.41L319.28 170.53Q319.53 171.27 320.14 171.14Q320.76 171.02 320.76 170.28L320.51 75.9Q320.51 74.68 321.37 73.82Q322.23 72.96 323.46 72.96Z","x":300.04,"y":161.44,"row":1},{"d":"M376.55 242.05V75.9Q376.55 74.68 377.41 73.82Q378.27 72.96 379.5 72.96H408.25Q409.48 72.96 410.34 73.82Q411.2 74.68 411.2 75.9V242.05Q411.2 243.28 410.34 244.14Q409.48 245 408.25 245H379.5Q378.27 245 377.41 244.14Q376.55 243.28 376.55 242.05Z","x":392.87,"y":161.44,"row":1},{"d":"M429.64 201.99V194.86Q429.64 193.63 430.5 192.77Q431.36 191.91 432.59 191.91H460.85Q462.08 191.91 462.94 192.77Q463.8 193.63 463.8 194.86V200.27Q463.8 207.89 467.73 212.56Q471.67 217.23 477.56 217.23Q483.46 217.23 487.39 212.8Q491.33 208.38 491.33 201.25Q491.33 193.88 486.41 188.59Q481.5 183.31 467.24 172.99Q454.95 164.14 447.33 157.26Q439.71 150.38 434.31 140.3Q428.9 130.22 428.9 116.95Q428.9 96.06 441.93 83.52Q454.95 70.99 476.33 70.99Q497.96 70.99 511.11 84.02Q524.26 97.04 524.26 118.18V124.08Q524.26 125.31 523.4 126.17Q522.54 127.03 521.31 127.03H493.05Q491.82 127.03 490.96 126.17Q490.1 125.31 490.1 124.08V117.44Q490.1 109.82 486.29 105.28Q482.48 100.73 476.33 100.73Q470.44 100.73 466.75 105.03Q463.06 109.33 463.06 116.95Q463.06 124.32 467.73 129.98Q472.4 135.63 486.17 145.71Q501.4 157.01 509.15 164.02Q516.89 171.02 521.19 179.5Q525.49 187.98 525.49 199.78Q525.49 221.41 512.22 234.19Q498.95 246.97 477.32 246.97Q463.06 246.97 452.25 241.31Q441.43 235.66 435.54 225.46Q429.64 215.26 429.64 201.99Z","x":474.64,"y":161.44,"row":1},{"d":"M606.84 72.96H635.6Q636.83 72.96 637.69 73.82Q638.55 74.68 638.55 75.9V242.05Q638.55 243.28 637.69 244.14Q636.83 245 635.6 245H606.84Q605.61 245 604.75 244.14Q603.89 243.28 603.89 242.05V174.95Q603.89 173.72 602.66 173.72H578.09Q576.86 173.72 576.86 174.95V242.05Q576.86 243.28 576 244.14Q575.14 245 573.91 245H545.15Q543.92 245 543.06 244.14Q542.2 243.28 542.2 242.05V75.9Q542.2 74.68 543.06 73.82Q543.92 72.96 545.15 72.96H573.91Q575.14 72.96 576 73.82Q576.86 74.68 576.86 75.9V142.76Q576.86 143.99 578.09 143.99H602.66Q603.89 143.99 603.89 142.76V75.9Q603.89 74.68 604.75 73.82Q605.61 72.96 606.84 72.96Z","x":588.02,"y":161.44,"row":1},{"d":"M660.18 242.05V75.9Q660.18 74.68 661.04 73.82Q661.9 72.96 663.13 72.96H691.88Q693.11 72.96 693.97 73.82Q694.83 74.68 694.83 75.9V242.05Q694.83 243.28 693.97 244.14Q693.11 245 691.88 245H663.13Q661.9 245 661.04 244.14Q660.18 243.28 660.18 242.05Z","x":676.5,"y":161.44,"row":1},{"d":"M789.95 72.96H818.46Q819.69 72.96 820.55 73.82Q821.41 74.68 821.41 75.9V242.05Q821.41 243.28 820.55 244.14Q819.69 245 818.46 245H786.02Q783.56 245 782.82 242.54L752.34 147.43Q752.1 146.69 751.48 146.81Q750.87 146.93 750.87 147.67L751.11 242.05Q751.11 243.28 750.25 244.14Q749.39 245 748.17 245H719.66Q718.43 245 717.57 244.14Q716.71 243.28 716.71 242.05V75.9Q716.71 74.68 717.57 73.82Q718.43 72.96 719.66 72.96H751.85Q754.31 72.96 755.05 75.41L785.77 170.53Q786.02 171.27 786.63 171.14Q787.24 171.02 787.24 170.28L787 75.9Q787 74.68 787.86 73.82Q788.72 72.96 789.95 72.96Z","x":766.53,"y":161.44,"row":1},{"d":"M840.58 200.51V117.44Q840.58 96.3 853.97 83.65Q867.37 70.99 889.49 70.99Q911.61 70.99 925.13 83.77Q938.64 96.55 938.64 117.69V127.03Q938.64 128.26 937.78 129.12Q936.92 129.98 935.69 129.98H906.94Q905.71 129.98 904.85 129.12Q903.99 128.26 903.99 127.03V117.2Q903.99 109.82 900.06 105.28Q896.12 100.73 889.49 100.73Q883.1 100.73 879.17 105.28Q875.23 109.82 875.23 117.2V200.76Q875.23 208.13 879.17 212.68Q883.1 217.23 889.49 217.23Q896.12 217.23 900.06 212.68Q903.99 208.13 903.99 200.76V181.1Q903.99 179.87 902.76 179.87H891.95Q890.72 179.87 889.86 179.01Q889 178.15 889 176.92V155.05Q889 153.82 889.86 152.96Q890.72 152.1 891.95 152.1H935.69Q936.92 152.1 937.78 152.96Q938.64 153.82 938.64 155.05V200.51Q938.64 221.65 925.13 234.31Q911.61 246.97 889.49 246.97Q867.37 246.97 853.97 234.31Q840.58 221.65 840.58 200.51Z","x":887.32,"y":161.44,"row":1},{"d":"M9.28 401.71V393.7Q9.28 392.32 10.24 391.36Q11.21 390.39 12.59 390.39H44.33Q45.71 390.39 46.67 391.36Q47.64 392.32 47.64 393.7V399.77Q47.64 408.33 52.05 413.57Q56.47 418.82 63.09 418.82Q69.72 418.82 74.13 413.85Q78.55 408.88 78.55 400.88Q78.55 392.6 73.03 386.67Q67.51 380.73 51.5 369.14Q37.7 359.21 29.15 351.48Q20.59 343.75 14.52 332.44Q8.45 321.12 8.45 306.22Q8.45 282.76 23.08 268.69Q37.7 254.61 61.71 254.61Q86 254.61 100.76 269.24Q115.53 283.87 115.53 307.6V314.22Q115.53 315.6 114.56 316.57Q113.59 317.54 112.22 317.54H80.48Q79.1 317.54 78.13 316.57Q77.17 315.6 77.17 314.22V306.77Q77.17 298.22 72.89 293.11Q68.61 288.01 61.71 288.01Q55.09 288.01 50.95 292.84Q46.81 297.67 46.81 306.22Q46.81 314.5 52.05 320.85Q57.3 327.19 72.75 338.51Q89.86 351.2 98.55 359.07Q107.25 366.93 112.08 376.45Q116.91 385.98 116.91 399.22Q116.91 423.51 102 437.86Q87.1 452.21 62.82 452.21Q46.81 452.21 34.67 445.86Q22.53 439.51 15.9 428.06Q9.28 416.61 9.28 401.71Z","x":59.81,"y":356.17,"row":2},{"d":"M132.91 397.57V309.26Q132.91 284.42 148.09 269.52Q163.27 254.61 188.66 254.61Q214.05 254.61 229.36 269.52Q244.68 284.42 244.68 309.26V397.57Q244.68 422.4 229.36 437.31Q214.05 452.21 188.66 452.21Q163.27 452.21 148.09 437.31Q132.91 422.4 132.91 397.57ZM205.77 399.22V307.6Q205.77 298.77 201.08 293.39Q196.39 288.01 188.66 288.01Q180.93 288.01 176.38 293.39Q171.82 298.77 171.82 307.6V399.22Q171.82 408.05 176.38 413.43Q180.93 418.82 188.66 418.82Q196.39 418.82 201.08 413.43Q205.77 408.05 205.77 399.22Z","x":186.19,"y":356.17,"row":2},{"d":"M265.38 395.08V260.13Q265.38 258.75 266.34 257.79Q267.31 256.82 268.69 256.82H300.98Q302.36 256.82 303.32 257.79Q304.29 258.75 304.29 260.13V398.95Q304.29 407.78 308.7 413.3Q313.12 418.82 320.29 418.82Q327.47 418.82 331.75 413.3Q336.02 407.78 336.02 398.95V260.13Q336.02 258.75 336.99 257.79Q337.96 256.82 339.34 256.82H371.62Q373 256.82 373.97 257.79Q374.94 258.75 374.94 260.13V395.08Q374.94 421.02 359.9 436.62Q344.86 452.21 320.29 452.21Q295.46 452.21 280.42 436.62Q265.38 421.02 265.38 395.08Z","x":317.51,"y":356.17,"row":2},{"d":"M480.63 256.82H512.64Q514.02 256.82 514.99 257.79Q515.96 258.75 515.96 260.13V446.69Q515.96 448.07 514.99 449.03Q514.02 450 512.64 450H476.22Q473.46 450 472.63 447.24L438.41 340.44Q438.13 339.61 437.44 339.75Q436.75 339.89 436.75 340.72L437.03 446.69Q437.03 448.07 436.06 449.03Q435.1 450 433.72 450H401.71Q400.33 450 399.36 449.03Q398.39 448.07 398.39 446.69V260.13Q398.39 258.75 399.36 257.79Q400.33 256.82 401.71 256.82H437.86Q440.62 256.82 441.44 259.58L475.94 366.38Q476.22 367.21 476.91 367.07Q477.6 366.93 477.6 366.11L477.32 260.13Q477.32 258.75 478.29 257.79Q479.25 256.82 480.63 256.82Z","x":454.34,"y":356.17,"row":2},{"d":"M540.24 446.69V260.13Q540.24 258.75 541.21 257.79Q542.17 256.82 543.55 256.82H593.5Q618.62 256.82 633.79 271.45Q648.97 286.08 648.97 310.36V396.46Q648.97 420.75 633.79 435.37Q618.62 450 593.5 450H543.55Q542.17 450 541.21 449.03Q540.24 448.07 540.24 446.69ZM580.53 416.61 592.95 416.33Q600.4 416.06 605.09 409.98Q609.78 403.91 610.06 393.98V312.84Q610.06 302.36 605.37 296.29Q600.68 290.21 592.67 290.21H580.53Q579.15 290.21 579.15 291.59V415.23Q579.15 416.61 580.53 416.61Z","x":591.15,"y":356.17,"row":2},{"d":"M668.57 429.3Q668.57 419.64 674.64 413.57Q680.71 407.5 690.37 407.5Q700.03 407.5 706.1 413.57Q712.17 419.64 712.17 429.3Q712.17 438.69 705.96 444.89Q699.75 451.1 690.37 451.1Q680.98 451.1 674.78 444.89Q668.57 438.69 668.57 429.3Z","x":689.0,"y":356.17,"row":2}];
const clampUnit=x=>Math.max(0,Math.min(1,x));
const smoothUnit=x=>{x=clampUnit(x);return x*x*(3-2*x);};
export function inscribeProgress(phase){return smoothUnit((phase-.16)/.47);}
export function inscribedTarget(progress){
 const q=clampUnit(progress)*(inscribedGlyphs.length-1),i=Math.floor(q),a=inscribedGlyphs[i],b=inscribedGlyphs[Math.min(i+1,inscribedGlyphs.length-1)],t=smoothUnit(q-i);
 return [a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t];
}
export const inscribedGlyphCount=inscribedGlyphs.length;
export function admissionPaths(clip,index=0){
 const n=clip?.L?.length;
 if(!n||clip.R?.length!==n||clip.M?.length!==n)return null;
 const base=[106,106,106];
 index=Number.isFinite(index)?index:0;
 return ['L','R','M'].map((key,ch)=>Array.from({length:240},(_,i)=>{
  const j=((Math.trunc(index)+i*4)%n+n)%n;
  return (i?'L':'M')+(42+i*(636/239)).toFixed(2)+' '+(base[ch]-clip[key][j]*108).toFixed(2);
 }).join(' '));
}
// One authored, softly tapered ribbon starts as a single directional signal
// guide, then divides into three visual lanes. This is opening art, not PCM.
const fadeEdge=t=>Math.pow(Math.max(0,Math.sin(Math.PI*t)),1.12);
function mainCenter(t){const env=fadeEdge(t);return 106+env*(35*Math.sin(2*Math.PI*(1.06*t-.06)) + 5*Math.sin(2*Math.PI*2.1*t+.36));}
function mainWidth(t){return fadeEdge(t)*(5+26*Math.abs(Math.cos(2*Math.PI*(.68*t-.14))))}
function bezier(points){let d=`M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)],p=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],q=[c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6];d+=`C${p[0].toFixed(2)} ${p[1].toFixed(2)} ${q[0].toFixed(2)} ${q[1].toFixed(2)} ${c[0].toFixed(2)} ${c[1].toFixed(2)}`;}return d;}
export function admissionRibbonGeometry(branch=null,strands=9){
 const count=64,layers=Math.max(3,Math.min(13,Math.trunc(strands)||9)),join=.56,joinX=42+636*join,joinY=mainCenter(join);
 const center=t=>branch===null?mainCenter(t):branch==='trunk'?mainCenter(t*join):joinY+(106+(branch-1)*56-joinY)*(t*t*(3-2*t))+fadeEdge(t)*8*Math.sin(2*Math.PI*(1.44*t+branch*.16));
 const width=t=>branch===null?mainWidth(t):branch==='trunk'?mainWidth(t*join)*Math.min(1,Math.max(0,(1-t)/.24)):fadeEdge(t)*(5.5+5*Math.sin(2*Math.PI*t+branch*.26)**2);
 const x=t=>branch===null?42+636*t:branch==='trunk'?42+(joinX-42)*t:joinX+(678-joinX)*t;
 const curve=k=>Array.from({length:count+1},(_,i)=>{const t=i/count;return [x(t),center(t)+width(t)*k];});
 const top=curve(-1),bottom=curve(1).reverse(),silhouette=bezier(top)+bezier(bottom).replace(/^M/,'L')+'Z';
 const lines=Array.from({length:layers},(_,i)=>bezier(curve((i-(layers-1)/2)/((layers-1)/2))));
 return {silhouette,lines,start:[x(0),center(0)],end:[x(1),center(1)]};
}
// Backward-compatible helper for any audit tools which read authored paths.
export function admissionRibbonPaths(channel=null,strands=9){return admissionRibbonGeometry(channel,strands).lines;}
// A renderer may be slow on a cold load. Never start cinematic time until a
// genuine rendered frame is confirmed, or the known-compatible view is chosen.
export function createAdmissionGate({limit=16000,schedule=setTimeout,unschedule=clearTimeout,timeoutStatus='compatible'}={}){
 let status='loading',pending=null;
 function cancel(){if(!pending)return;unschedule(pending.timer);pending=null;}
 function report(next){
  if(!['photo','unavailable','webgl','compatible'].includes(next))return;
  status=next;
  if(pending){const {begin}=pending;cancel();begin(status);}
 }
 function wait(begin,onTimeout=()=>{}){
  cancel();
  if(status!=='loading'){begin(status);return ()=>{};}
  const request={begin,timer:null};
  pending=request;
  request.timer=schedule(()=>{if(pending!==request)return;onTimeout();if(pending===request)report(timeoutStatus);},limit);
  return ()=>{if(pending===request)cancel();};
 }
 return {report,wait,status:()=>status};
}
// Accumulate intentional downward gestures, not tiny touchpad jitter.
export function admissionScrollIntent({threshold=64,windowMs=240}={}){
 let amount=0,last=-Infinity;
 return (delta,now)=>{
  if(!Number.isFinite(delta)||!Number.isFinite(now))return false;
  if(now-last>windowMs||delta<0)amount=0;
  last=now;
  amount+=Math.max(0,delta);
  if(amount<threshold)return false;
  amount=0;return true;
 };
}
export function admissionScrollProgress(y,origin,viewport){
 const distance=Math.max(140,Math.min(200,viewport*.22));
 return Math.max(0,Math.min(1,(y-origin)/distance));
}
export function mountAdmission({clip,root,onDone=()=>{},onCueEnter,onStart=()=>{},waitForReady,force=false}={}){
 const paths=admissionPaths(clip);
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 if(!paths||media.matches||(!force&&(location.hash||window.__skipColdOpening))){onDone();return ()=>{};}
 const overlay=document.createElement('section');
 overlay.className='admission';overlay.dataset.preparing='true';overlay.dataset.introStyle='inscribed';
 overlay.setAttribute('aria-label','Opening sequence');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.innerHTML='<div class="admission__panel"><div class="admission__preparation" role="status" aria-live="polite"><span>01 / STUDIO STUDY</span><strong>Tuning the<br>listening room.</strong><div class="preparation-spectrum" aria-hidden="true"><div class="preparation-spectrum__rail"><span>STUDIO / 004</span><span>ILLUSTRATIVE SIGNAL</span></div><svg viewBox="0 0 320 115" focusable="false"><path d="M6 57C34 57 43 19 72 19S115 95 144 95 187 19 216 19 259 57 314 57"/><path d="M6 57C38 57 51 34 80 34S122 80 152 80 192 34 224 34 275 57 314 57"/><path d="M6 57C40 57 55 43 90 43S126 71 161 71 197 43 240 43 280 57 314 57"/></svg><div class="preparation-spectrum__bands"><i></i><i></i><i></i><i></i><i></i></div></div><small>'+ (new URLSearchParams(location.search).get('scene')!=='photo'?'Preparing real-time geometry and material lighting.':'Preparing the approved studio photograph.') +' Audio is off until you choose it.</small></div><div class="admission__compatibility" role="status">STUDIO IMAGE UNAVAILABLE · AUDIO EXPERIMENT STILL WORKS</div><div class="admission__curtain" aria-hidden="true"></div><div class="admission__exposure" aria-hidden="true"><i></i><i></i></div><div class="admission__shutter" aria-hidden="true"></div><div class="admission__register"><span class="admission__identity"><b>V/S</b> THE VANISHING SOUND</span><span>THE LISTENING EXPERIMENT <i></i></span></div><div class="admission__figure"><svg viewBox="0 0 720 212" aria-hidden="true"><defs><linearGradient id="admissionRouteGradient" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#efdbc1"/><stop offset=".25" stop-color="#eab78d"/><stop offset=".51" stop-color="#dec1a2"/><stop offset=".76" stop-color="#d6cbbc"/><stop offset="1" stop-color="#c2deeb"/></linearGradient></defs><g class="admission__signal"></g></svg><div class="admission__legend" aria-hidden="true"><span>STYLIZED SIGNAL STUDY</span><span>REAL AUDIO IN STUDIO</span></div></div><svg class="admission__scribe-endpoint" aria-hidden="true" viewBox="0 0 1 1"><circle r="3.2" class="admission__scribe-point"/></svg><div class="admission__inscription" aria-hidden="true"><div class="admission__inscription-label"><span><i></i> SIGNAL STUDY / 004</span><span>STEREO → MONO</span></div><svg class="admission__inscribed-title" viewBox="0 0 960 455" aria-hidden="true"><defs><linearGradient id="inscribe-ink" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#eeb18b"/><stop offset=".30" stop-color="#78d8ed"/><stop offset=".67" stop-color="#ab9dff"/><stop offset="1" stop-color="#9ae5c0"/></linearGradient></defs><g class="admission__glyphs"></g></svg><p class="admission__inscription-caption">Two channels. <strong>What disappears?</strong></p><div class="admission__spectrum-line"><i></i><i></i><i></i><i></i></div></div><div class="admission__timeline" aria-hidden="true"><span></span></div><div class="admission__scroll-hint" aria-hidden="true"><span></span>Scroll to enter</div><div class="admission__actions"><button type="button" class="admission__cue" hidden aria-label="Enter studio and play selected recording">Enter with music</button><button type="button" class="admission__skip">Skip opening</button></div><span class="admission__paper" aria-hidden="true"></span></div>';
 const glyphHost=overlay.querySelector('.admission__glyphs');
 inscribedGlyphs.forEach((glyph,i)=>{
  const path=document.createElementNS(svgNS,'path');
  path.setAttribute('d',glyph.d);path.setAttribute('pathLength','1');
  path.setAttribute('class','admission__glyph admission__glyph--row-'+glyph.row);
  path.style.setProperty('--glyph-offset',(i/(inscribedGlyphs.length-1)).toFixed(4));
  glyphHost.append(path);
 });
 const loadingArt=document.getElementById('boot-ribbons');
 if(loadingArt){const copy=loadingArt.cloneNode(true);copy.removeAttribute('id');overlay.querySelector('.admission__preparation').append(copy);}
 const g=overlay.querySelector('.admission__signal');
 function drawRibbon(branch,kind){
  const ribbon=document.createElementNS(svgNS,'g');ribbon.setAttribute('class','admission__ribbon '+kind);
  const art=admissionRibbonGeometry(branch);const fill=document.createElementNS(svgNS,'path');fill.setAttribute('d',art.silhouette);fill.setAttribute('class','admission__ribbon-skin');ribbon.append(fill);
  if(branch===null){
   // Layer the same single ribbon cross-section: wider satin faces, narrower highlights
   // and nine threads. No glow halo and no separate decorative paths.
   const centerLine=art.lines[Math.floor(art.lines.length/2)],skin=svgNS;
   const face=document.createElementNS(skin,'path');face.setAttribute('d',centerLine);
   face.setAttribute('class','admission__ribbon-face');face.setAttribute('stroke-opacity','.33');ribbon.append(face);
  }
  art.lines.forEach((d,k)=>{const path=document.createElementNS(svgNS,'path');path.setAttribute('d',d);const center=k===Math.floor(art.lines.length/2);path.setAttribute('class',center?'admission__ribbon-path admission__ribbon-path--leader':'admission__ribbon-path');path.setAttribute('stroke-opacity',center?'0.96':String(.18+.18*(1-Math.abs(k-(art.lines.length-1)/2)/((art.lines.length-1)/2))));ribbon.append(path);});
  g.append(ribbon);
 }
 drawRibbon(null,'admission__ribbon--single');
 drawRibbon('trunk','admission__ribbon--trunk');
 for(let ch=0;ch<3;ch++)drawRibbon(ch,'admission__ribbon--branch admission__ribbon--branch-'+ch);
 const fallbackSVG=overlay.querySelector('.admission__figure svg'),fallbackSingle=g.querySelector('.admission__ribbon--single'),titleSVG=overlay.querySelector('.admission__inscribed-title'),focusSVG=overlay.querySelector('.admission__scribe-endpoint'),focusPoint=focusSVG.querySelector('.admission__scribe-point');
 const fallbackDefs=fallbackSVG.querySelector('defs');
 const revealMask=document.createElementNS(svgNS,'clipPath');revealMask.id='admission-registered-reveal';
 const revealRect=document.createElementNS(svgNS,'rect');revealRect.setAttribute('x','41');revealRect.setAttribute('y','-100');revealRect.setAttribute('width','0');revealRect.setAttribute('height','500');revealMask.append(revealRect);fallbackDefs.append(revealMask);
 fallbackSingle.setAttribute('clip-path','url(#admission-registered-reveal)');
 // Authoring coordinates remain 42..678; register to the actual source/scope in screen
 // coordinates, never an assumed center of the page. This also powers context-loss fallback.
 let registeredFrame=0,registeredOrigin=0,registeredScrub=null,registeredLastProgress=0,registeredScrubBase=0,registeredDisposed=false;
 const clockTime=now=>window.OpeningClock?.elapsed?.(now)??now;
 const rf=()=>{
  if(registeredFrame||registeredDisposed||window.OpeningClock?.isPaused?.()&&registeredScrub===null)return;
  registeredFrame=requestAnimationFrame(drawRegistered);
 };
 function drawRegistered(now){
  registeredFrame=0;if(registeredDisposed)return;
  const rect=overlay.getBoundingClientRect(),stage=document.querySelector('.approved-hero-plate svg'),
   sceneBox=stage||document.querySelector('.real-model-box'),a=activeOpeningAnchors(stage?.getScreenCTM?.(),rect);
  if(!rect.width||!rect.height)return;
  const prog=registeredScrub===null?Math.min(.78,Math.max(0,(clockTime(now)-registeredOrigin)/4080)):registeredScrubBase+(1-registeredScrubBase)*registeredScrub;
  registeredLastProgress=prog;
  const inscription=inscribeProgress(prog);
  overlay.style.setProperty('--inscribe',inscription.toFixed(4));
  overlay.dataset.inscribedProgress=inscription.toFixed(4);
  if(rect.width<=760&&rect.height>rect.width){
   const bottom=sceneBox?.getBoundingClientRect?.().bottom;
   if(Number.isFinite(bottom))overlay.style.setProperty('--opening-photo-bottom',Math.min(rect.height*.63,Math.max(135,bottom-rect.top))+'px');
  }
  if(!a){if(registeredScrub===null&&prog<.78)rf();return;}
  const xy=([x,y])=>[(x+1)*rect.width/2,(1-y)*rect.height/2];
  const [sx,sy]=xy(a.source),[mx,my]=xy(a.destination);
  // The writing endpoint follows the real font's ordered glyph centers. No
  // second decorative wave is drawn: the same source changes destination.
  // When the title is formed, it travels continuously down to the actual scope.
  const [tx,ty]=inscribedTarget(inscription),matrix=titleSVG.getScreenCTM?.();
  const px=matrix?matrix.a*tx+matrix.c*ty+matrix.e-rect.left:mx,
        py=matrix?matrix.b*tx+matrix.d*ty+matrix.f-rect.top:my,
        join=smoothUnit((prog-.59)/.17);
  const dx=px+(mx-px)*join,dy=py+(my-py)*join,
        span=Math.hypot(dx-sx,dy-sy),angle=Math.atan2(dy-sy,dx-sx)*180/Math.PI;
  focusSVG.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);
  focusPoint.setAttribute('cx',String(dx));focusPoint.setAttribute('cy',String(dy));
  focusPoint.style.opacity=String(smoothUnit(prog/.15)*(1-smoothUnit((prog-.66)/.1))*(registeredScrub===null?1:Math.max(0,1-registeredScrub*1.8)));
  fallbackSVG.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);
  // Thin drafting filament while constructing the title; perceptibly fuller
  // silk once it joins the analyzer, with the exact same source/destination.
  const xScale=span/636,yScale=Math.min(xScale,.54)+(xScale-Math.min(xScale,.54))*join;
  g.setAttribute('transform',`translate(${sx} ${sy}) rotate(${angle}) scale(${xScale} ${yScale}) translate(-42 -106)`);
  const reveal=smoothUnit(prog/.16);
  revealRect.setAttribute('width',String(637*(.012+.988*reveal)));
  fallbackSingle.style.opacity=String((.72+.28*join)*cinematicProfile(prog).fade*(registeredScrub===null?1:Math.max(0,Math.min(1,1-(registeredScrub-.32)/.26))));
  overlay.dataset.registeredRibbon='ready';
  if(registeredScrub===null&&prog<.78)rf();
 }
 const observeWebgl=new MutationObserver(()=>{if(overlay.dataset.cinematicWebgl!=='ready')rf()});
 observeWebgl.observe(overlay,{attributes:true,attributeFilter:['data-cinematic-webgl']});
 const clockUnsubscribe=window.OpeningClock?.subscribe?.(()=>{if(window.OpeningClock?.isPaused?.()){cancelAnimationFrame(registeredFrame);registeredFrame=0;}else rf()});
 const registeredResize=()=>rf();window.addEventListener('resize',registeredResize,{passive:true});
  const prevFocus=document.activeElement, htmlStyle=document.documentElement.style, bodyStyle=document.body.style;
 const oldOverflow=[htmlStyle.overflow,bodyStyle.overflow];
 const siblings=[...document.body.children].filter(n=>!['SCRIPT','STYLE','LINK'].includes(n.tagName));
 const previousInert=siblings.map(n=>[n,n.inert]);
 for(const [n] of previousInert)n.inert=true;
 // The document remains natively scrollable during the mounted opening.
 document.body.append(overlay);
 const skip=overlay.querySelector('.admission__skip');const cue=overlay.querySelector('.admission__cue');cue.hidden=true;skip.focus({preventScroll:true});
 let ended=false,shattering=false,scrolling=false,timeout=null,cancelReady=()=>{},disposeFracture=()=>{},cinema=null,gpuFirst=0,gpuSecond=0,gpuIdle=0,gpuTimer=0,entryClockOrigin=0,entryAtScroll=0;
 const scrollOrigin=window.scrollY;
 function begin(mode){
  if(ended||timeout)return;
  overlay.dataset.preparing='false';
  overlay.dataset.admissionRenderer=mode;
  if(mode==='unavailable'){onStart(mode);end();return;}
  cue.hidden=!onCueEnter;
  if(!scrolling)timeout=window.OpeningClock.mount(overlay,holdReady);
  entryClockOrigin=registeredOrigin=clockTime(performance.now());
  onStart(mode);
  if(scrolling){
   const p=admissionScrollProgress(window.scrollY,scrollOrigin,window.innerHeight);
   registeredScrub=p;registeredScrubBase=0;
   setEntryScrub(p);
  }
  rf();
  // The true modeled room is the WebGL scene. Its one registered title
  // filament is vector paint, intentionally using the same opening clock.
  // No second context, duplicate wave, context startup hitch or autoplay.
 }
 function holdReady(){
  if(ended||shattering||scrolling)return;
  if(!onCueEnter){end();return;}
  overlay.dataset.readyToEnter='true';
  const button=timeout?.button;
  if(button===document.activeElement)cue.focus({preventScroll:true});
  timeout?.dispose();timeout=null;button?.remove();
 }
 function cancelGPU(){if(gpuFirst)cancelAnimationFrame(gpuFirst);if(gpuSecond)cancelAnimationFrame(gpuSecond);if(gpuIdle)window.cancelIdleCallback?.(gpuIdle);if(gpuTimer)clearTimeout(gpuTimer);gpuFirst=gpuSecond=gpuIdle=gpuTimer=0;}
 function setEntryScrub(p){window.dispatchEvent(new CustomEvent('vanish-admission-scrub',{detail:{entryProgress:entryAtScroll+(1-entryAtScroll)*p,scrollProgress:p}}));}
 // Native scroll position is the scrub clock. No wheel interception, no scrollTo.
 const onNativeScroll=()=>{
  if(ended||shattering)return;
  const p=admissionScrollProgress(window.scrollY,scrollOrigin,window.innerHeight);
  if(!scrolling&&p<.035)return;
  if(!scrolling){
   entryAtScroll=overlay.dataset.preparing==='true'?0:Math.max(0,Math.min(1,(clockTime(performance.now())-entryClockOrigin)/3400));
   scrolling=true;cancelGPU();if(cinema&&!cinema.inspect().frames){cinema.dispose();cinema=null;}registeredScrubBase=registeredLastProgress;overlay.dataset.scrollScrubbing='true';
   overlay.dataset.readyToEnter='true';
   const button=timeout?.button;
   if(button===document.activeElement)skip.focus({preventScroll:true});
   timeout?.dispose();timeout=null;button?.remove();
  }
  overlay.dataset.scrollProgress=p.toFixed(3);
  overlay.style.setProperty('--admission-scroll',p.toFixed(4));
  cinema?.setScrollProgress(p);registeredScrub=p;setEntryScrub(p);rf();
  if(p>=1)end();
 };
 const key=e=>{if(e.key==='PageDown'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();window.scrollBy({top:Math.max(180,window.innerHeight*.85),behavior:'instant'});return;}if(e.key==='Escape'){e.preventDefault();end();return;}if(e.key==='Tab'){const controls=[timeout?.button,cue,skip].filter(b=>b&&!b.hidden&&!b.disabled);if(!controls.length)return;const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 const reduced=e=>{if(e.matches)end();};
 function end(){
  if(ended)return;ended=true;
  cancelReady();cancelGPU();registeredDisposed=true;cancelAnimationFrame(registeredFrame);observeWebgl.disconnect();clockUnsubscribe?.();window.removeEventListener('resize',registeredResize);timeout?.dispose();disposeFracture();cinema?.dispose();window.removeEventListener('scroll',onNativeScroll);media.removeEventListener('change',reduced);document.removeEventListener('keydown',key);
  for(const [n,was] of previousInert)n.inert=was;
  [htmlStyle.overflow,bodyStyle.overflow]=oldOverflow;
  const returnFocus=overlay.contains(document.activeElement);
  overlay.remove();
  if(returnFocus){
   if(prevFocus&&prevFocus!==document.body&&prevFocus.isConnected)prevFocus.focus({preventScroll:true});
   else {
    const heading=root?.querySelector('h1');if(heading){if(!heading.hasAttribute('tabindex'))heading.tabIndex=-1;heading.focus({preventScroll:true});}
   }
  }
  onDone();
 }
 cue.addEventListener('click',e=>{
  if(ended||shattering)return;shattering=true;cancelGPU();cancelAnimationFrame(registeredFrame);registeredFrame=0;registeredDisposed=true;
  const origin=fractureOrigin(e,cue.getBoundingClientRect(),window.innerWidth,window.innerHeight);
  delete overlay.dataset.readyToEnter;delete overlay.dataset.scrollScrubbing;overlay.style.removeProperty('--admission-scroll');cinema?.setActive(false);cue.disabled=true;skip.focus({preventScroll:true});
  // Replace, rather than overlap, the admission clock. The click directly
  // activates the selected recording before any deferred transition work.
  timeout?.dispose();timeout=null;
  try{onCueEnter?.(e);}catch(err){console.warn('Selected recording could not start',err);}
  if(media.matches){end();return;}
  disposeFracture=mountAdmissionFracture({overlay,origin,onDone:end});
 });
 window.addEventListener('scroll',onNativeScroll,{passive:true});
 skip.addEventListener('click',end);document.addEventListener('keydown',key);media.addEventListener('change',reduced);
 if(waitForReady)cancelReady=waitForReady(begin)||(()=>{});else begin('photo');
 return end;
}
