import * as T from 'three';
import {softwareRenderer} from './software.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const root=document.getElementById('visual');
const status=document.getElementById('render-mode');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const stage=document.getElementById('stage-label');
const skip=document.getElementById('skip-entry'), replay=document.getElementById('replay-entry');
function mount(){
  let r, gpu=false;
  try{
    const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
    if(context){
      r=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false});
      r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
      r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.23;gpu=true;
    }
  }catch(e){r=null;}
  if(!r)r=softwareRenderer();
  r.domElement.setAttribute('aria-hidden','true');
  const s=new T.Scene();s.background=new T.Color('#141019');s.fog=new T.Fog('#1a1421',15,39);
  const camera=new T.PerspectiveCamera(42,1,.1,45), aim=new T.Vector3();
  const mat=(color,roughness=.6,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const shell=mat('#1b1925',.58,.25),steel=mat('#46414d',.43,.5),wood=mat('#7f4d38',.64),felt=mat('#3d3041',.99),dark=mat('#101015',.82),rubber=mat('#26232b',.78);
  function box(w,h,d,x,y,z,material,casts=true){return mesh(new T.BoxGeometry(w,h,d),x,y,z,material,casts);}
  function mesh(geometry,x,y,z,material,casts=true){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=casts;m.receiveShadow=true;s.add(m);return m;}
  function ring(radius,cross,x,y,z,material){return mesh(new T.TorusGeometry(radius,cross,gpu?8:5,gpu?48:20),x,y,z,material);}
  function cylinder(radius,bottom,height,x,y,z,material,vertical=false){const m=mesh(new T.CylinderGeometry(radius,bottom,height,gpu?48:18,1),x,y,z,material);if(!vertical)m.rotation.x=Math.PI/2;return m;}
  const wall=mat('#2b2432',.96),base=mat('#272029',.91),walnut=mat('#633a2b',.53,.05);
  box(23,.24,20,0,-.12,0,base,false).userData.layer=0;box(22,8,.22,0,4,-6,wall,false).userData.layer=0;
  box(.18,8,15,-10.2,4,0,wall,false).userData.layer=0;box(.18,8,15,10.2,4,0,wall,false).userData.layer=0;
  for(let i=0;i<37;i++)box(.095,5.6,.13,(i-18)*.49,3.05,-5.76,i%3===0?wood:felt,false).userData.layer=1;
  book();
  function book(){
    box(8.9,.18,3.4,0,1.04,.20,wood);
    mesh(new RoundedBoxGeometry(8.89,.08,3.41,1,.037),0,1.17,.20,walnut);
    for(const x of [-3.7,3.7])for(const z of [-1.05,1.40])box(.14,1.0,.15,x,.50,z,shell);
    mesh(new RoundedBoxGeometry(4.15,.24,1.65,2,.065),0,1.32,.59,shell);
    box(3.99,.036,1.45,0,1.46,.59,steel);
    const panel=mat("#ae9377",.43,.3), meter=new T.MeshBasicMaterial({color:0xc2834e});
    box(3.94,.04,.019,0,1.355,1.424,panel,false);
    for(let i=0;i<11;i++) box(.028,.026,.045,-.53+i*.106,1.491,-.045,i<7?meter:dark,false);
    for(const x of [-1.77,1.77]) for(const z of [.18,1.11]) cylinder(.04,.035,.012,x,1.49,z,panel,true);
    for(const x of [-1.66,1.66])box(.42,.018,.83,x,1.486,.67,dark);
    for(let i=0;i<12;i++){
      const x=(i-5.5)*.283;
      box(.035,.014,.49,x,1.49,.82,dark,false);
      box(.115,.062,.084,x,1.52,.68+(i%4)*.08,i%3?steel:wood);
      for(const z of [.04,.20,.37]){
        cylinder(.067,.067,.057,x,1.52,z,rubber,true);
        box(.015,.009,.036,x,1.552,z-.018,steel,false);
      }
    }
    const monitor=box(3.8,1.43,.15,0,2.42,-.81,shell);monitor.rotation.x=-.085;
    const inset=box(3.59,1.23,.022,0,2.42,-.72,dark);inset.rotation.x=-.085;
    box(.50,.46,.16,0,1.58,-.90,shell);
  }
  const colors=[0xffad78,0xacb4ff,0xa0f8cf];
  const ledMaterial=colors.map(c=>new T.MeshBasicMaterial({color:c}));
  for(const [i,x] of [-3.32,3.32].entries()){
    mesh(new RoundedBoxGeometry(1.40,2.04,1.03,1,.11),x,2.18,-.53,shell);
    mesh(new RoundedBoxGeometry(1.29,1.93,.055,1,.022),x,2.18,.014,steel).userData.layer=3;
    box(1.18,1.82,.025,x,2.18,.051,dark).userData.layer=4;
    for(const [y,rad] of [[2.02,.42],[2.78,.19]]){
      ring(rad,.045,x,y,.098,rubber).userData.layer=5;
      cylinder(rad*.82,rad*.99,.11,x,y,.095,rubber).userData.layer=6;
      cylinder(rad*.38,rad*.38,.05,x,y,.16,steel).userData.layer=7;
    }
    box(.17,.028,.015,x,1.37,.079,ledMaterial[i],false).userData.layer=7;
    for(const sx of [-.54,.54])for(const sy of [-.75,.75])cylinder(.022,.022,.02,x+sx,2.17+sy,.077,steel).userData.layer=7;
  }
  s.add(new T.HemisphereLight(0xc7d0ff,0x5f3629,1.54));
  const key=new T.SpotLight(0xffd0a1,95,20,.57,.66,1);key.position.set(-4,7,5);key.target.position.set(0,1,0);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0003;s.add(key,key.target);
  const fill=new T.PointLight(0x929eff,57,15,2);fill.position.set(5,4,-1);s.add(fill);
  const strip=new T.MeshBasicMaterial({color:0xa36656});
  box(10.5,.023,.038,0,4.55,-5.55,strip,false).userData.layer=1;
  box(10.5,.015,.025,0,.54,-5.55,strip,false).userData.layer=1;
  const monitorGlow=new T.PointLight(0x92c1f7,3.8,4,2);monitorGlow.position.set(0,2.10,.75);s.add(monitorGlow);
  const tracks=[];
  for(const [i,y] of [2.80,2.43,2.05].entries()){
    const mark=new T.LineBasicMaterial({color:colors[i],transparent:true,opacity:.93});
    const buf=new T.BufferGeometry();
    const points=new Float32Array(300*3);
    for(let j=0;j<300;j++){points[3*j]=-1.39+3.01*j/299;points[3*j+1]=y;points[3*j+2]=-.65+(y-2.42)*.085;}
    buf.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
    const line=new T.Line(buf,mark);line.frustumCulled=false;line.userData.trackLabel=['L','R','M'][i];line.userData.baseline=y;s.add(line);tracks.push({line,points,y});
    const label=document.createElement('canvas');label.width=128;label.height=128;
    const g=label.getContext('2d');
    if(g){
      g.clearRect(0,0,128,128);g.font='700 86px monospace';g.textAlign='center';g.textBaseline='middle';
      g.fillStyle='#'+ledMaterial[i].color.getHexString();g.fillText(['L','R','M'][i],64,68);
      const texture=new T.CanvasTexture(label);
      texture.colorSpace=T.SRGBColorSpace;
      const plane=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
      const glyph=mesh(new T.PlaneGeometry(.19,.19),-1.62,y,-.631+(y-2.42)*.085,plane,false);
      glyph.userData.gpuOnly=true;
    }
    box(3.04,.006,.004,.13,y,-.665+(y-2.42)*.085,steel,false);
    box(.035,.043,.015,-1.72,y,-.65+(y-2.42)*.085,ledMaterial[i],false);
  }
  let target=0,current=0,proofView=false,last=0,playing=false,mode=0,entry=performance.now(),entryDone=reduced.matches,renderId=0;
  const cams=[
    [6.0,4.45,12.1,0,2.04,-.55],
    [2.1,3.42,10.5,0,2.16,-.42],
    [.42,3.05,8.05,0,2.18,-.40],
    [-1.4,3.49,8.7,0,2.12,-.46]
  ];
  function request(){if(!renderId)renderId=requestAnimationFrame(frame);}
  function hideSkip(){
    if(!skip.hidden&&document.activeElement===skip){
      const play=document.getElementById("play");
      (play.disabled?replay:play).focus({preventScroll:true});
    }
    skip.hidden=true;
  }
  function advance(t){
    const el=root.getBoundingClientRect();
    if(!el.width||!el.height)return;
    const narrow=el.width/el.height<1.23;
    const v=cams[Math.floor(current)]||cams[0], n=cams[Math.min(3,Math.floor(current)+1)], q=current%1;
    const vals=v.map((p,i)=>p+(n[i]-p)*q);
    const aspect=el.width/el.height;
    const portraitRoom=narrow?3.5-Math.max(0,1-Math.abs(current-2))*Math.max(.25,Math.min(1.35,(aspect-.88)*4.7)):0;
    camera.position.set(vals[0]*(narrow?.72:1),vals[1],vals[2]+portraitRoom);
    aim.set(vals[3],vals[4],vals[5]);camera.lookAt(aim);
    camera.fov=narrow?48:42;camera.updateProjectionMatrix();
    key.intensity=95+Math.sin(t*.001)*2;
    r.render(s,camera);
  }
  function frame(now){
    renderId=0;
    if(!entryDone&&now-entry>=2350){entryDone=true;target=mode?2:1;hideSkip();}
    const dt=last?Math.min(50,now-last):16;last=now;
    const phase=Math.max(0,Math.min(1,(now-entry)/2350));
    const dest=entryDone?target:phase*phase*(3-2*phase);
    root.dataset.shot=entryDone?String(target):'intro';
    current=reduced.matches?dest:current+(dest-current)*(1-Math.exp(-dt/240));
    if(Math.abs(dest-current)<.002)current=dest;
    advance(reduced.matches?0:now);
    if(!entryDone||Math.abs(dest-current)>.002||playing&&!reduced.matches)request();
  }
  function resize(){const {width,height}=root.getBoundingClientRect();
    if(width&&height){camera.aspect=width/height;r.setSize(width,height,false);request();}
  }
  function endEntry(){if(!entryDone)target=mode?2:1;entryDone=true;hideSkip();request();}
  new ResizeObserver(resize).observe(root);
  root.prepend(r.domElement);root.classList.add('webgl');
  r.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();root.classList.remove('webgl');playing=false;replay.hidden=true;status.textContent='Accessible waveform view';skip.hidden=true;window.VanishRoom=null;});
  status.textContent=gpu?'Live 3D studio':'Live 3D · software mode';skip.hidden=entryDone;
  skip.addEventListener('click',endEntry);
  replay.hidden=reduced.matches;
  replay.addEventListener('click',()=>{
    if(reduced.matches){target=mode?2:1;request();return;}
    entry=performance.now();entryDone=false;proofView=false;current=0;
    skip.hidden=false;request();
  });
  reduced.addEventListener('change',()=>{if(reduced.matches){endEntry();replay.hidden=true;}else replay.hidden=false;});
  document.querySelector('a[href="#proof"]').addEventListener('click',()=>{endEntry();target=3;proofView=true;stage.textContent='04 / Behind the mix';request();});
  window.VanishRoom={
    update(clip,i0,m,p){
      if(!document.contains(r.domElement))return;
      if(m!==mode||p!==playing){if(p||m!==mode)endEntry();mode=m;playing=p;proofView=false;}
      if(!proofView)target=m?2:p?1:entryDone?1:0;
      tracks.forEach(({line,points,y},i)=>{
        const d=[clip.L,clip.R,clip.M][i], light=(i===2?m===1:m===0);
        line.material.opacity=light?1:i===2?.39:.70;
        for(let j=0;j<300;j++)points[j*3+1]=y+d[(i0+4*j)%d.length]*.59;
        line.geometry.attributes.position.needsUpdate=true;
      });
      const label=proofView?'04 / Behind the mix':m?'03 / Mono output':p?'02 / Follow the inputs':'01 / Enter the listening room';
      if(stage.textContent!==label)stage.textContent=label;
      request();
    }
  };
  resize();
}
try{mount();}catch(e){status.textContent='Accessible waveform view';skip.hidden=true;}

