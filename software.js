import * as T from 'three';
// Same scene, camera and signal data, rendered without requiring a GPU.
export function softwareRenderer(){
  const domElement=document.createElement('canvas'),ctx=domElement.getContext('2d',{alpha:false});
  if(!ctx)throw Error('2D canvas unavailable');
  const sx=new T.Vector3(),sy=new T.Vector3(),sz=new T.Vector3(),n=new T.Vector3();
  const view=new T.Matrix4(), projection=new T.Matrix4(), warm=new T.Vector3(-.5,.8,.8).normalize(), cool=new T.Vector3(.85,.35,-.3).normalize();
  let width=0,height=0,models,lines=[],prior='',base, background;
  function setSize(w,h){width=Math.round(w);height=Math.round(h);domElement.width=width;domElement.height=height;base=null;}
  function cache(scene){
    scene.updateMatrixWorld(true);
    models=[];
    scene.traverse(o=>{
      if(o.isLine){lines.push(o);return;}
      if(!o.isMesh||o.userData.gpuOnly)return;
      const name=o.material.color;
      if(!name)return;
      const a=o.geometry.attributes.position,index=o.geometry.index,m=o.matrixWorld;
      const coords=[];
      for(let i=0;i<a.count;i++)coords.push(new T.Vector3(a.getX(i),a.getY(i),a.getZ(i)).applyMatrix4(m));
      const face=[];
      for(let i=0;i<(index?index.count:a.count);i+=3){
        const p=index?index.getX(i):i,q=index?index.getX(i+1):i+1,r=index?index.getX(i+2):i+2;
        sx.subVectors(coords[q],coords[p]);sy.subVectors(coords[r],coords[p]);n.crossVectors(sx,sy).normalize();
        const col=name.clone();
        if(!o.material.isMeshBasicMaterial){
          const w=Math.max(0,n.dot(warm)),c=Math.max(0,n.dot(cool)),y=Math.max(n.y,0);
          col.r=col.r*(.28+.87*w+.22*c+.18*y)+.005*w;
          col.g=col.g*(.33+.67*w+.27*c+.18*y)+.007*c;
          col.b=col.b*(.42+.53*w+.49*c+.12*y)+.013*c;
        }
        const fn=v=>Math.min(255,Math.round(255*Math.pow(Math.max(0,v),.455)));
        face.push([p,q,r,'rgb('+[fn(col.r),fn(col.g),fn(col.b)].join(',')+')']);
      }
      models.push({coords,face,layer:o.userData.layer??2});
    });
  }
  function project(v,result){
    const e=projection.elements,x=v.x,y=v.y,z=v.z;
    const w=e[3]*x+e[7]*y+e[11]*z+e[15];
    const d=(e[2]*x+e[6]*y+e[10]*z+e[14])/w;
    result.push(((e[0]*x+e[4]*y+e[8]*z+e[12])/w+1)*width*.5,(1-(e[1]*x+e[5]*y+e[9]*z+e[13])/w)*height*.5,d,w);
  }
  function render(scene,camera){
    if(!width||!height)return;
    if(!models)cache(scene);
    camera.updateMatrixWorld(true);
    view.copy(camera.matrixWorldInverse);
    projection.multiplyMatrices(camera.projectionMatrix,view);
    const k=camera.position.toArray().map(n=>n.toFixed(3)).join('/')+camera.fov;
    if(!base||prior!==k){
      // Painter sorting of the same world-space triangles; no prerecorded frames.
      const tris=[];
      for(const {coords,face,layer} of models){
        const pts=coords.map(v=>{const p=[];project(v,p);return p;});
        for(const [p,q,r,col] of face){
          const a=pts[p],b=pts[q],c=pts[r];
          if(Math.min(a[3],b[3],c[3])<.15)continue;
          if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>=0)continue;
          if(Math.max(a[0],b[0],c[0])<0||Math.min(a[0],b[0],c[0])>width||Math.max(a[1],b[1],c[1])<0||Math.min(a[1],b[1],c[1])>height)continue;
          tris.push([a,b,c,col,a[2]+b[2]+c[2],layer]);
        }
      }
      tris.sort((a,b)=>a[5]-b[5]||b[4]-a[4]);
      if(!base){base=document.createElement('canvas');base.width=width;base.height=height;background=base.getContext('2d');}
      const g=background;
      g.fillStyle='#1a1421';g.fillRect(0,0,width,height);
      for(const [a,b,c,col] of tris){
        g.fillStyle=col;g.strokeStyle=col;g.lineWidth=.55;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.closePath();g.fill();g.stroke();
      }
      const glow=g.createRadialGradient(width*.5,height*.45,Math.min(width,height)*.15,width*.5,height*.50,Math.max(width,height)*.54);
      glow.addColorStop(0,'rgba(18,12,20,0)');glow.addColorStop(1,'rgba(10,7,14,.70)');g.fillStyle=glow;g.fillRect(0,0,width,height);
      const point=[];project(sz.set(0,2.38,-.40),point);
      const glowSize=Math.max(35,width*.17);
      const glass=g.createRadialGradient(point[0],point[1],0,point[0],point[1],glowSize);
      glass.addColorStop(0,'rgba(122,157,255,.09)');glass.addColorStop(1,'rgba(122,157,255,0)');
      g.fillStyle=glass;g.fillRect(point[0]-glowSize,point[1]-glowSize,glowSize*2,glowSize*2);
      prior=k;
    }
    ctx.drawImage(base,0,0);
    for(const line of lines){
      const arr=line.geometry.attributes.position;
      ctx.beginPath();
      for(let i=0;i<arr.count;i++){
        const p=[];sz.set(arr.getX(i),arr.getY(i),arr.getZ(i));project(sz,p);
        if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);
      }
      ctx.strokeStyle='#'+line.material.color.getHexString();ctx.lineWidth=width<500?2:1.7;ctx.globalAlpha=line.material.opacity;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=4;ctx.stroke();ctx.globalAlpha=1;ctx.shadowBlur=0;
      if(line.userData.trackLabel){
        const p=[];project(sz.set(-1.65,line.userData.baseline,arr.getZ(0)),p);
        ctx.fillStyle=ctx.strokeStyle;ctx.font='700 10px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(line.userData.trackLabel,p[0],p[1]);
      }
    }
  }
  return {domElement,setSize,render};
}
