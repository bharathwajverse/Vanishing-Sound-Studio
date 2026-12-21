/** Deterministic click-origin glass reveal. One short transition replaces the
 * admission clock; it never starts playback itself or creates another RAF. */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const perimeter=Object.freeze([[0,0],[24,0],[53,0],[77,0],[100,0],[100,28],[100,62],[100,100],[74,100],[47,100],[22,100],[0,100],[0,64],[0,29]]);
export function fractureOrigin(event,rect,width,height){
 const center={x:(rect.left+rect.width/2),y:(rect.top+rect.height/2)};
 const mouse=event?.detail>0&&event?.pointerType!=='touch'&&event?.pointerType!=='pen'&&Number.isFinite(event.clientX)&&Number.isFinite(event.clientY)&&event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom;
 return {x:clamp((mouse?event.clientX:center.x)/Math.max(1,width)*100,1,99),y:clamp((mouse?event.clientY:center.y)/Math.max(1,height)*100,1,99)};
}
export function fracturePlan(origin,width,height){
 const ox=clamp(origin.x,1,99),oy=clamp(origin.y,1,99),size=Math.min(width,height);
 return perimeter.map((a,i)=>{
  const b=perimeter[(i+1)%perimeter.length],cx=(ox+a[0]+b[0])/3,cy=(oy+a[1]+b[1])/3;
  const dx=(cx-ox)*width/100,dy=(cy-oy)*height/100,d=Math.max(1,Math.hypot(dx,dy));
  const travel=size*(.15+.035*(i%4)),sign=i%2?1:-1;
  return {polygon:[[ox,oy],a,b],origin:[cx,cy],dx:dx/d*travel,dy:dy/d*travel,rotate:sign*(7+i%5*2),tilt:sign*(10+i%4*3),delay:(i%5)*18};
 });
}
export function mountAdmissionFracture({overlay,origin,onDone,doc=document,win=window}){
 const group=doc.createElement('div');group.className='admission__fracture';group.setAttribute('aria-hidden','true');
 const pieces=fracturePlan(origin,win.innerWidth,win.innerHeight);
 pieces.forEach((p,i)=>{
  const piece=doc.createElement('span');piece.className='admission__shard';
  piece.style.clipPath='polygon('+p.polygon.map(([x,y])=>x.toFixed(3)+'% '+y.toFixed(3)+'%').join(',')+')';
  piece.style.transformOrigin=p.origin.map(v=>v.toFixed(3)+'%').join(' ');
  for(const [key,value] of [['--shard-x',p.dx.toFixed(1)+'px'],['--shard-y',p.dy.toFixed(1)+'px'],['--shard-rot',p.rotate+'deg'],['--shard-tilt',p.tilt+'deg'],['--shard-delay',p.delay+'ms'],['--shard-light',String(.10+(i%4)*.024)]])piece.style.setProperty(key,value);
  group.append(piece);
 });
 const ns='http://www.w3.org/2000/svg',seams=doc.createElementNS(ns,'svg');seams.setAttribute('class','admission__fracture-seams');seams.setAttribute('viewBox','0 0 100 100');seams.setAttribute('preserveAspectRatio','none');seams.setAttribute('aria-hidden','true');
 for(const [x,y] of perimeter){const line=doc.createElementNS(ns,'path');line.setAttribute('d','M'+origin.x+' '+origin.y+' L'+x+' '+y);line.setAttribute('vector-effect','non-scaling-stroke');seams.append(line);}
 group.append(seams);
 let done=false,timer=0;
 function dispose(){if(done)return;done=true;win.clearTimeout(timer);group.removeEventListener('animationend',complete);group.remove();}
 function complete(e){if(e&&e.target!==group)return;dispose();onDone();}
 group.addEventListener('animationend',complete);
 overlay.append(group);overlay.dataset.shattering='true';
 // Only a bounded fallback watchdog, after the original OpeningClock has stopped.
 timer=win.setTimeout(()=>complete(),860);
 return dispose;
}
