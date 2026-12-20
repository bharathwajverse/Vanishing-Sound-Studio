import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {addRealisticDriver} from './realistic-driver.mjs';
// Authored original cabinet and front baffle. Reference proportions are research only.
export function makeMonitor(radius=4.30){
 const assembly=new T.Group(), driver=addRealisticDriver(T,{radius});
 const cast=new T.MeshStandardMaterial({color:0x282b2d,roughness:.83,metalness:0});
 const painted=new T.MeshPhysicalMaterial({color:0x393b3c,roughness:.82,metalness:0,clearcoat:.03,clearcoatRoughness:.9});
 const dark=new T.MeshStandardMaterial({color:0x131416,roughness:.91,metalness:0});
 const edge=new T.MeshStandardMaterial({color:0x353638,roughness:.58,metalness:0});
 const w=radius*2.68,h=radius*3.65,cy=radius*.44,depth=radius*1.7;
 // Cabinet ends behind the deepest diaphragm surface, rather than intersecting it.
 const body=new T.Mesh(new RoundedBoxGeometry(w,h,depth,6,radius*.11),cast);
 body.position.set(0,cy,-radius*.50-depth/2);assembly.add(body);
 const shape=new T.Shape(),r=radius*.135,x=-w/2+.04,y=cy-h/2+.04,x2=w/2-.04,y2=cy+h/2-.04;
 shape.moveTo(x+r,y);shape.lineTo(x2-r,y);shape.quadraticCurveTo(x2,y,x2,y+r);shape.lineTo(x2,y2-r);shape.quadraticCurveTo(x2,y2,x2-r,y2);shape.lineTo(x+r,y2);shape.quadraticCurveTo(x,y2,x,y2-r);shape.lineTo(x,y+r);shape.quadraticCurveTo(x,y,x+r,y);
 const hole=new T.Path();hole.absarc(0,0,radius*.925,0,Math.PI*2,true);shape.holes.push(hole);
 const baffle=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:radius*.30,bevelEnabled:true,bevelSize:.065,bevelThickness:.065,bevelSegments:5,curveSegments:96}),painted);baffle.position.z=-radius*.34;assembly.add(baffle);
 assembly.add(driver.group);
 const tweeterY=radius*1.31,tweed=new T.Group();tweed.position.set(0,tweeterY,-radius*.04);assembly.add(tweed);
 const waveguide=new T.Mesh(new T.LatheGeometry([[0,-.32],[.23,-.30],[.37,-.19],[.54,-.07],[.70,.03],[.85,.07],[.98,.04],[1.04,-.025]].map(v=>new T.Vector2(v[0]*radius*.34,v[1]*radius*.32)),96),edge);waveguide.rotation.x=Math.PI/2;tweed.add(waveguide);
 const dome=new T.Mesh(new T.SphereGeometry(radius*.105,64,32),dark);dome.scale.z=.47;dome.position.z=-radius*.022;tweed.add(dome);
 const rail=new T.Mesh(new RoundedBoxGeometry(radius*.29,.06,.035,3,.013),edge);rail.position.set(0,cy-h/2+.42,-radius*.028);assembly.add(rail);
 // Reflectance/coating are distinct; subtle recessed contact at mounting plane.
 return {group:assembly,driver,radius};
}
export function studioEnvironment(renderer){
 const scene=new T.Scene();scene.background=new T.Color(0x17191b);
 const box=(w,h,x,y,z,look,intensity,color=0xffffff)=>{
  const light=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color,side:T.DoubleSide}));light.material.color.multiplyScalar(intensity);light.position.set(x,y,z);light.lookAt(...look);scene.add(light);
 };
 box(7,14,-7,5,8,[0,0,0],2.9,0xfff2e7);box(2.5,13,7,1,4,[0,0,0],1.45,0xe4edfb);box(11,4,0,8,3,[0,0,0],1.65,0xfff8ee);
 const pmrem=new T.PMREMGenerator(renderer),map=pmrem.fromScene(scene,.04);
 scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});pmrem.dispose();return map;
}
export function lightProduct(scene){
 const hemi=new T.HemisphereLight(0xe4e7e8,0x28211d, .75); scene.add(hemi);
 const key=new T.DirectionalLight(0xfff4e8,1.8);key.position.set(-7,5,9);scene.add(key);
 const fill=new T.DirectionalLight(0xe6edfc,1.05);fill.position.set(6,2,4);scene.add(fill);
 const rim=new T.DirectionalLight(0xf0eee8,.47);rim.position.set(3,7,-3);scene.add(rim);
 return {key,fill};
}
