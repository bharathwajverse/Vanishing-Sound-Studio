/** Cold-start policy: initial drawing happens once all required asset loads have
 * settled. An asset may intentionally resolve to its labelled safe fallback. */
export const initialAssetsReady=({driver,room,scans,environment})=>!!(driver&&room&&scans&&environment);
export function openingDpr({device=1,measured=1.5,narrow=false,reduced=false,entry=-Infinity,elapsed=0}={}){
 const normal=Math.min(narrow?1.35:1.5,measured,device||1);
 // First opaque-to-translucent title stages render fewer pixels. Restore the
 // normal exact device limit once while the typography is still in the shot.
 const admission=!reduced&&entry!==-Infinity&&elapsed-entry<2800;
 return admission?Math.min(.85,normal):normal;
}

/** Decode each locally embedded image once, but preserve independent texture
 * instances (and their distinct UV repeat). Every settled source wakes a
 * waiting renderer only after the complete set has been registered/decoded. */
export function createMaterialScanPool(T,onReady=()=>{},loader=new T.TextureLoader()){
 const sources=new Map(),owned=[];
 let pending=0,sealed=false,notified=false,disposed=false;
 const check=()=>{if(!disposed&&sealed&&pending===0&&!notified){notified=true;queueMicrotask(()=>{if(!disposed)onReady();});}};
 function settle(record,ok){
  if(disposed||record.settled)return;
  record.settled=true;pending--;
  if(!ok){
   // A missing embedded scan cannot prevent the experience forever. Use a
   // neutral one-texel canvas so physical material parameters remain valid.
   const master=record.master;
   if(master&&typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
    const ctx=canvas.getContext('2d');
    if(ctx){ctx.fillStyle=record.kind===1?'rgb(128,128,255)':'white';ctx.fillRect(0,0,1,1);master.image=canvas;master.needsUpdate=true;}
   }
  }
  for(const texture of record.copies)texture.needsUpdate=true;
  check();
 }
 function texture(url,kind,repeat){
  let record=sources.get(url);
  if(!record){
   record={kind,master:null,copies:[],settled:false};sources.set(url,record);pending++;
   record.master=loader.load(url,()=>settle(record,true),undefined,()=>settle(record,false));owned.push(record.master);
  }
  const tex=record.master.clone();record.copies.push(tex);owned.push(tex);
  tex.colorSpace=kind===0?T.SRGBColorSpace:T.NoColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.repeat.set(...repeat);tex.anisotropy=4;tex.needsUpdate=true;
  return tex;
 }
 return {texture,seal(){sealed=true;check();},isReady:()=>sealed&&pending===0,inspect:()=>({sources:sources.size,pending,instances:owned.length-sources.size}),dispose(){disposed=true;for(const x of owned)x.dispose();}};
}
