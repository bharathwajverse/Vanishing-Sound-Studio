// Original instrumental compositions for The Vanishing Sound.
// No samples, lyrics, artist-recorded material or copied song melodies.
// All instruments are generated from deterministic digital synthesis.
export const SR=48000, N=SR*12;
export const ORIGINAL_TRACKS=Object.freeze({
 opposite:Object.freeze({title:'Paper Lanterns',genre:'Romantic piano & felt pluck',bpm:80,duration:12}),
 layered:Object.freeze({title:'Under Current',genre:'Cinematic electro groove',bpm:120,duration:12}),
 same:Object.freeze({title:'Golden Hour Circuit',genre:'Indie-pop instrumental',bpm:120,duration:12})
});
const SIZE=4096,MASK=SIZE-1,TAU=2*Math.PI;
const sine=Float32Array.from({length:SIZE},(_,i)=>Math.sin(TAU*i/SIZE));
const hz=n=>440*2**((n-69)/12);
const osc=p=>{const i=Math.floor(p);const f=p-i;return sine[i&MASK]+(sine[(i+1)&MASK]-sine[i&MASK])*f;};
const timbres={
 felt:[[1,1,.9],[2,.31,2.5],[3,.13,4],[4,.075,5],[6,.025,7]],
 pluck:[[1,1,1.1],[2,.43,2.1],[3,.19,3.8],[5,.09,5.5]],
 keys:[[1,1,.9],[2,.19,1.2],[3,.12,2.2],[5,.045,4]],
 pad:[[1,1,.1],[2,.24,.2],[3,.10,.4],[4,.05,.5]],
 bass:[[1,1,.16],[2,.26,.8],[3,.11,1.3],[4,.06,2]],
 chime:[[1,1,1.1],[2,.1,2],[3,.2,3],[4,.07,4],[7,.04,5]]
};
function note(out,midi,start,dur,amp,kind='felt'){
 const begin=Math.round(start*SR),length=Math.min(N-begin,Math.round(dur*SR));if(begin<0||length<=0)return;
 const f=hz(midi),harm=timbres[kind],step=f*TAU/SR;
 // Damped oscillator recurrence: trig only at each partial's note onset,
 // not millions of times during render. Double precision maintains pitch.
 const y=new Float64Array(harm.length),prior=y.slice(),a=y.slice(),b=y.slice();
 for(let h=0;h<harm.length;h++){
  const [m,w,r]=harm[h],d=Math.exp(-r/SR),theta=step*m,seed=h*.113;
  y[h]=w*Math.sin(seed);prior[h]=w/d*Math.sin(seed-theta);a[h]=2*Math.cos(theta)*d;b[h]=d*d;
 }
 const attack=Math.max(1,Math.round(SR*(kind==='pad'?.15:kind==='bass'?.018:.008)));
 const release=Math.max(1,Math.round(SR*(kind==='pad'?.22:kind==='bass'?.08:.075)));
 for(let k=0;k<length;k++){
   let v=0;for(let h=0;h<y.length;h++){const curr=y[h];v+=curr;y[h]=a[h]*curr-b[h]*prior[h];prior[h]=curr;}
   const env=Math.min(1,k/attack,(length-1-k)/release);out[begin+k]+=v*env*amp;
 }
}
function rng(seed){return()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296*2-1;};}
function drum(out,t,kind,amp,rand){
 const start=Math.round(t*SR),len=Math.min(N-start,Math.round(SR*(kind==='kick'?.21:kind==='snare'?.16:.065)));
 let phase=0,smooth=0,ampEnv=1,pitchEnv=1;
 const fall=Math.exp(-1/(SR*(kind==='kick'?.065:kind==='snare'?.042:.014))),pitchFall=Math.exp(-1/(SR*.020));
 for(let i=0;i<len;i++){
  const n=rand();smooth=.72*smooth+.28*n;
  const a=Math.min(1,i/70,(len-1-i)/90)*ampEnv;
  if(kind==='kick'){phase+=(49+79*pitchEnv)*SIZE/SR;out[start+i]+=amp*a*(.94*osc(phase)+.06*n);}
  else if(kind==='snare'){phase+=178*SIZE/SR;out[start+i]+=amp*a*(.20*osc(phase)+.8*(n-.45*smooth));}
  else out[start+i]+=amp*a*(n-smooth);
  ampEnv*=fall;pitchEnv*=pitchFall;
 }
}
function echo(out,seconds,amount){
 const d=Math.round(SR*seconds);
 // A finite feedforward echo with wrap, avoiding loop-cut discontinuities.
 const source=out.slice();for(let i=0;i<N;i++)out[i]+=source[(i+N-d)%N]*amount;
}
const addChord=(out,ch,start,dur,gain,type)=>ch.forEach((m,i)=>note(out,m,start+i*.012,dur-i*.012,gain,type));
function paperLanterns(side){
 const beat=.75;
 const chords=[[53,60,64,69],[50,57,60,65],[46,53,57,62],[48,55,59,64]];
 const arps=[[60,69,64,72,65,69,64,67],[57,65,60,69,62,65,60,64],[53,62,57,65,58,62,57,60],[55,64,59,67,60,64,59,62]];
 const melody=[[76,74,72,null,69,null,72,74],[77,null,72,69,67,null,69,72],[74,72,69,null,65,null,69,72],[71,null,74,76,72,null,67,null]];
 for(let bar=0;bar<4;bar++){
  const at=bar*beat*4;addChord(side,chords[bar],at,2.93,.022,'pad');
  for(let j=0;j<8;j++){
   note(side,arps[bar][j],at+j*beat/2,.57,.058*(j%2===0?1:.77),'felt');
   const m=melody[bar][j];if(m!==null)note(side,m,at+j*beat/2+.024,j%2===0?.64:.45,.067,'keys');
   if(j%4===0)note(side,chords[bar][0]-12,at+j*beat/2,1.06,.045,'felt');
  }
 }
 echo(side,.188,.14);echo(side,.375,.08);
}
function underCurrent(side,shared){
 const beat=.5,roots=[41,38,46,43,41,36];const chords=[[65,68,72],[62,65,69],[65,70,74],[67,70,74],[65,68,72],[60,64,67]];
 const hook=[[77,null,75,72,null,68,72,null],[74,77,null,72,69,null,65,69],[77,null,74,70,null,72,74,null],[79,77,null,74,70,null,67,70],[77,null,75,72,null,68,72,null],[76,72,null,67,70,null,72,64]];
 const rand=rng(71329);
 for(let bar=0;bar<6;bar++){
  const at=bar*2,r=roots[bar];
  addChord(side,chords[bar],at,1.94,.029,'pad');
  // The common component is exclusively the pitched bass pattern.
  [0,.75,1,1.5].forEach((b,j)=>note(shared,j===3?r+12:r,at+b*beat,.36,.137*(j%2?.85:1),'bass'));
  for(let j=0;j<8;j++){
   const m=hook[bar][j];if(m!==null)note(side,m,at+j*beat/2,.27,.064,'pluck');
   note(side,chords[bar][j%3]+12,at+j*beat/2+.016,.15,.026,'chime');
   drum(side,at+j*.25,'hat',j%2?.022:.012,rand);
  }
  [0,1,1.5].forEach(t=>drum(side,at+t,'kick',.087,rand));[.5,1.5].forEach(t=>drum(side,at+t,'snare',.045,rand));
 }
 echo(side,.125,.14);
}
function goldenHour(shared){
 const roots=[43,47,40,48,45,38];const chords=[[55,59,62],[59,62,66],[55,59,64],[60,64,67],[57,60,64],[57,62,66]];
 const melodic=[[74,71,67,null,71,74,76,74],[78,null,74,71,69,71,74,null],[76,74,71,67,null,69,71,74],[79,76,72,null,74,76,72,67],[76,null,72,69,71,72,76,74],[74,69,66,69,null,71,74,null]];
 const rand=rng(982714);
 for(let bar=0;bar<6;bar++){
  const at=bar*2,r=roots[bar];
  for(let j=0;j<8;j++){
   if(j%2===0)note(shared,r+(j===6?12:0)-12,at+j*.25,.34,.077,'bass');
   if(j%2===1)addChord(shared,chords[bar],at+j*.25,.21,.047,'pluck');
   const m=melodic[bar][j];if(m!==null)note(shared,m,at+j*.25,.21,.071,'keys');
   drum(shared,at+j*.25,'hat',j%2?.025:.012,rand);
  }
  [0,1].forEach(t=>drum(shared,at+t,'kick',.096,rand));[.5,1.5].forEach(t=>drum(shared,at+t,'snare',.055,rand));
 }
 echo(shared,.125,.10);
}
export function renderOriginalStems(kind){
 if(!Object.hasOwn(ORIGINAL_TRACKS,kind))throw new RangeError('Unknown original recording '+kind);
 const shared=new Float32Array(N),side=new Float32Array(N);
 if(kind==='opposite')paperLanterns(side);else if(kind==='layered')underCurrent(side,shared);else goldenHour(shared);
 // A short symmetric edge taper guarantees a zero-to-zero seam with no
 // discontinuity, while the musical progression turns back to its tonic.
 const edge=Math.round(SR*.018);
 let peak=0;
 for(let i=0;i<N;i++){const a=Math.min(1,i/edge,(N-1-i)/edge);shared[i]*=a;side[i]*=a;peak=Math.max(peak,Math.abs(shared[i]+side[i]),Math.abs(shared[i]-side[i]));}
 const gain=.46/Math.max(peak,1e-9);for(let i=0;i<N;i++){shared[i]*=gain;side[i]*=gain;}
 return {shared,side};
}
const cache=new Map();
export function getOriginalClip(kind){
 if(cache.has(kind))return cache.get(kind);
 const {shared,side}=renderOriginalStems(kind),L=new Float32Array(N),R=new Float32Array(N),M=new Float32Array(N);
 for(let i=0;i<N;i++){
  L[i]=shared[i]+side[i];R[i]=shared[i]-side[i];M[i]=(L[i]+R[i])*.5;
 }
 const clip={L,R,M};cache.set(kind,clip);return clip;
}
