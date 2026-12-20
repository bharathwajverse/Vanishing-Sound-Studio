import wa from './real-materials/runtime/wood-albedo.jpg';
import wn from './real-materials/runtime/wood-normal.jpg';
import wr from './real-materials/runtime/wood-roughness.jpg';
import ca from './real-materials/runtime/cloth-albedo.jpg';
import cn from './real-materials/runtime/cloth-normal.jpg';
import cr from './real-materials/runtime/cloth-roughness.jpg';
import sa from './real-materials/runtime/stone-albedo.jpg';
import sn from './real-materials/runtime/stone-normal.jpg';
import sr from './real-materials/runtime/stone-roughness.jpg';
// Publisher-verified real material scans, resized for offline loading, not invented noise.
export function loadRealMaterials(T,onChange=()=>{}){
 const owned=[],loader=new T.TextureLoader();
 function triplet(urls,repeat,normalStrength){
  const [albedo,normal,roughness]=urls.map((url,i)=>{
   const x=loader.load(url,()=>onChange(),undefined,()=>onChange());x.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace;
   x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(...repeat);x.anisotropy=4;owned.push(x);return x;
  });
  return {albedo,normal,roughness,normalStrength};
 }
 const rig={wood:triplet([wa,wn,wr],[1,1],.17),cloth:triplet([ca,cn,cr],[3,3],.10)};
 const room={wood:triplet([wa,wn,wr],[.12,.55],.12),cloth:triplet([ca,cn,cr],[2.4,2.25],.12),stone:triplet([sa,sn,sr],[5.2,3.6],.13)};
 return {rig,room,dispose(){for(const x of owned)x.dispose();}};
}
