import {readScopeMeter} from './scope-hardware.mjs';
// Same approved source coordinates. Never replace cabinet, diaphragm, or
// monitor identity. A feathered, fixed aperture isolates the visible cone.
const CENTER=[448,528],DUST=[435,528];
export function photoConeState(clip,index,mono,playing,volume=1,reduced=false){
 const {rms,peak}=readScopeMeter(clip,index,mono,playing,volume);
 if(reduced||!playing||rms<1e-7)return {rms,peak,scale:1,enabled:false};
 // This is an illustrative energy-envelope relief, not a calibrated cone
 // excursion in millimetres. It reacts only to the selected actual audio.
 const scale=1+Math.min(.013,rms*.065);
 return {rms,peak,scale,enabled:scale>1.00005};
}
export function mountPhotoCone(svg,artwork,defs){
 const mask=svg('mask',{id:'approved-cone-response-mask',maskUnits:'userSpaceOnUse',x:342,y:402,width:220,height:254});
 const radial=svg('radialGradient',{id:'approved-cone-response-feather',cx:'50%',cy:'50%',r:'50%'});
 radial.append(svg('stop',{offset:'0%','stop-color':'white'}),svg('stop',{offset:'78%','stop-color':'white'}),svg('stop',{offset:'100%','stop-color':'black'}));
 defs.append(radial);mask.append(svg('ellipse',{cx:CENTER[0],cy:CENTER[1],rx:83,ry:105,fill:'url(#approved-cone-response-feather)'}));defs.append(mask);
 const group=svg('g',{class:'approved-photo-cone-response','mask':'url(#approved-cone-response-mask)',visibility:'hidden','aria-hidden':'true'});
 // One source image node, reused locally through an SVG reference. This
 // cannot introduce another speaker silhouette or reveal an alternate model.
 const crop=svg('use',{href:'#approved-original-photo'});group.append(crop);artwork.append(group);
 let state={rms:0,peak:0,scale:1,enabled:false},last='';
 function update(clip,index,mono,playing,volume,reduced){
  state=photoConeState(clip,index,mono,playing,volume,reduced);
  const key=state.enabled?state.scale.toFixed(5):'off';
  if(key===last)return;
  last=key;group.setAttribute('visibility',state.enabled?'visible':'hidden');
  crop.setAttribute('transform','translate('+DUST.join(' ')+') scale('+state.scale.toFixed(5)+') translate('+DUST.map(v=>-v).join(' ')+')');
 }
 return {update,reset(){state={rms:0,peak:0,scale:1,enabled:false};last='';group.setAttribute('visibility','hidden');crop.setAttribute('transform','');},inspect(){return {...state};},dispose(){group.remove();radial.remove();mask.remove();}};
}