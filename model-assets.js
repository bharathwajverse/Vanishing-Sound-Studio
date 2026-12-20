import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
/* Authorised local GLB payloads; parsed as bytes to also support direct file:// use. */
export function loadModel(T, id, size, x,y,z,rot=0) {
  const payload=window.StudioModelData?.[id];
  if(!payload)return Promise.reject(new Error('No local asset'));
  const bin=Uint8Array.from(atob(payload),c=>c.charCodeAt(0));
  return new Promise((resolve,reject)=>new GLTFLoader().parse(bin.buffer,'',g=>{
    const model=g.scene;
    model.rotation.y=rot;
    model.updateMatrixWorld(true);
    const box=new T.Box3().setFromObject(model);
    const delta=box.getSize(new T.Vector3());
    const ctr=box.getCenter(new T.Vector3());
    if(Math.min(delta.x,delta.y,delta.z)<=0){reject(new Error('Empty 3D asset'));return;}
    model.position.set(-ctr.x,-box.min.y,-ctr.z);
    const rig=new T.Group();
    rig.scale.set(size[0]/delta.x,size[1]/delta.y,size[2]/delta.z);
    rig.position.set(x,y,z);
    rig.add(model);
    model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
    resolve(rig);
  },reject));
}
