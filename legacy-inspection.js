import * as T from 'three';
function material(color,r=.48,m=.23){
  return new T.MeshStandardMaterial({color,roughness:r,metalness:m});
}
function add(parent,geometry,mat,x=0,y=0,z=0){
  const mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function ring(parent,radius,tube,m,z=0,segments=128){
  return add(parent,new T.TorusGeometry(radius,tube,12,segments),m,0,0,z);
}
export function legacyObject(scene){
  const shell=new T.Group(),iris=new T.Group();scene.add(shell,iris);
  const cast=material('#1c2221',.43,.53), metal=material('#93654a',.39,.63), bright=material('#c38d69',.38,.68);
  const paper=material('#a3927a',.68,.28), black=material('#131a1a',.85,.15), rubber=material('#292825',.87,.05);
  const bore=material('#111e1e',.57,.37);
  const grooves=[];
  ring(shell,4.16,.28,cast,.04);
  ring(shell,4.14,.069,bright,.30);
  ring(shell,3.71,.14,metal,.34);
  ring(shell,3.67,.038,bright,.47);
  ring(shell,3.38,.15,rubber,.39);
  ring(shell,3.29,.072,black,.43);
  ring(shell,3.19,.028,bright,.46);
  for(let i=0;i<5;i++)grooves.push(ring(shell,3.24+i*.08,.026,rubber,.53-(.027*i)));
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6, x=Math.cos(a)*3.94,y=Math.sin(a)*3.94;
    const screw=add(shell,new T.CylinderGeometry(.098,.11,.051,8),bright,x,y,.315);screw.rotation.x=Math.PI*.5;
    const slot=add(shell,new T.BoxGeometry(.125,.017,.006),cast,x,y,.345);slot.rotation.z=a+Math.PI*.25;
  }
  const profile=[[0,.35],[.37,.32],[.49,.22],[.77,.12],[1.32,-.08],[2.05,-.17],[2.72,-.24],[3.07,-.33],[3.24,-.46]];
  paper.side=T.DoubleSide; // Authored cone has opposite winding on its visible front.
  const cone=add(shell,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),144),paper,0,0,.44);
  cone.rotation.x=Math.PI/2;
  const dustCap=add(shell,new T.SphereGeometry(.512,42,20),black,0,0,.815);
  dustCap.scale.z=.30;
  const coneRings=[.73,1.04,1.36,1.68,2.00,2.32,2.64,3.02].map((r,i)=>ring(shell,r,.004+i*.001,black,.54-i*.047));
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9;
    const rib=add(shell,new T.BoxGeometry(.070,.46,1.15),cast,Math.sin(a)*4.12,Math.cos(a)*4.12,-.60);
    rib.rotation.z=-a;
  }
  return shell;
}
