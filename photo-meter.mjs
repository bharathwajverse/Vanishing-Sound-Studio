import {readScopeMeter} from './scope-hardware.mjs';
const thresholds=[[.015,.035,.07,.13],[.025,.06,.12,.20]];
export function photoMeterState(clip,index,mono,playing,volume){const {rms,peak}=readScopeMeter(clip,index,mono,playing,volume);return [rms,peak].map((v,row)=>thresholds[row].map(t=>v>t));}
/** Cover static art LEDs only when the hero visualizer becomes active. */
export function mountPhotoMeter(svg,artwork){
 const group=svg('g',{visibility:'hidden','aria-hidden':'true'}),lamps=[];
 for(let row=0;row<2;row++)for(let i=0;i<4;i++){
  const cx=[1384.5,1404.3,1424.5,1445.4][i],cy=[674.9,690.4][row];
  group.append(svg('circle',{cx,cy,r:7.2,fill:'#30312a'}));
  const light=svg('circle',{cx,cy,r:3.3,fill:'#383a32',stroke:'#1b1e18','stroke-width':.6});group.append(light);lamps.push(light);
 }
 artwork.append(group);
 return {reset(){group.setAttribute('visibility','hidden')},update(clip,index,mono,playing,volume){group.setAttribute('visibility','visible');const values=photoMeterState(clip,index,mono,playing,volume);for(let i=0;i<8;i++){const row=i>>2;lamps[i].setAttribute('fill',values[row][i%4]?(row?'#f8c899':'#a9f9de'):'#383a32');lamps[i].setAttribute('stroke',values[row][i%4]?(row?'#e4a771':'#77cbb6'):'#1b1e18');}}};
}
