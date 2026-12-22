const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const studio=fs.readFileSync(path.join(__dirname,'studio.js'),'utf8');
const byteLengths={'01-perfect.mp3':6324068,'02-night-changes.mp3':3371813,'03-starboy.mp3':3824757,'04-heat-waves.mp3':5734119,'05-believer.mp3':4868943,'06-shape-of-you.mp3':3774815};
const settle=async()=>{for(let i=0;i<60;i++)await Promise.resolve();await new Promise(r=>setImmediate(r));};
const deferred=()=>{let resolve;const p=new Promise(r=>resolve=r);return {p,resolve}};
function make({activations=[],responses=[],decoding=[],warm=false,saveData=false,photoGate=false}={}){
 const elms=new Map(),requests=[],sources=[],decodes=[],timers=new Map();let now=0,seq=0,contexts=0,resumes=0;
 const setTimer=(fn,ms)=>{const id=++seq;timers.set(id,{fn,at:now+ms});return id;};
 const clearTimer=id=>timers.delete(id);
 const advance=async ms=>{now+=ms;for(;;){const due=[...timers].filter(([,t])=>t.at<=now).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;timers.delete(due[0]);due[1].fn();await settle();}};
 const element=id=>{if(!elms.has(id))elms.set(id,{value:id==='volume'?'45':id==='preset'?'opposite':'',attrs:{},callbacks:{},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.callbacks[k]=f;}});return elms.get(id);};
 function buffer(ch,n,r=48000){const arr=Array.from({length:ch},()=>new Float32Array(n));arr[0].fill(.4);if(ch===2)arr[1].fill(-.2);return{numberOfChannels:ch,length:n,sampleRate:r,getChannelData:i=>arr[i],copyToChannel:(d,i)=>arr[i].set(d)}}
 class AC{
  constructor(){contexts++;this.sampleRate=48000;this.state='suspended';this.currentTime=10;this.destination={};}
  resume(){resumes++;const p=activations.shift();if(p)return p.then(()=>{this.state='running';});this.state='running';return Promise.resolve();}
  createGain(){return{connect(){},gain:{value:0,setTargetAtTime(){}}};}
  createBuffer(ch,n,r){return buffer(ch,n,r);}
  async decodeAudioData(bytes){decodes.push(bytes.byteLength);const p=decoding.shift();if(p)await p;return buffer(2,24000);}
  createBufferSource(){const src={start(t,o){this.t=t;this.offset=o;},connect(){},disconnect(){},stop(){this.stopped=true;}};sources.push(src);return src;}
 }
 const window={AudioContext:AC,VanishRoom:{state(){},update(){return false}},setTimeout:setTimer,clearTimeout:clearTimer,navigator:{connection:{effectiveType:'4g',saveData},deviceMemory:8}};
 const plate={dataset:{visible:'false',failed:'false'}};let observePhoto; const document={getElementById:element};if(warm)document.visibilityState='visible';if(photoGate)document.querySelector=()=>plate;class MO{constructor(cb){observePhoto=cb;}observe(){}disconnect(){}}
 const sandbox={window,document,MutationObserver:MO,AbortController,matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame:()=>1,cancelAnimationFrame(){},
  fetch:async(url,options)=>{requests.push({url,options});const p=responses.shift();if(p)await p;const len=byteLengths[url.split('/').at(-1)];return{status:200,ok:true,headers:{get:()=> 'audio/mpeg'},arrayBuffer:async()=>new ArrayBuffer(len)};}};
 vm.runInNewContext(studio,sandbox);
 const api=window.VanishAudio,hit=(id,k='click')=>element(id).callbacks[k]({target:element(id)});
 return {api,element,hit,advance,requests,sources,decodes,timers,settlePhoto(){plate.dataset.visible='true';observePhoto?.();},contexts:()=>contexts,resumes:()=>resumes};
}
(async()=>{
 const stalledActivation=deferred(),a=make({activations:[stalledActivation.p]});
 a.hit('play');await settle();assert.equal(a.requests.length,0);
 a.hit('mono');await settle();assert.equal(a.api.inspect().playing,true);assert.equal(a.api.inspect().title,'Night Changes');assert.equal(a.requests.length,1);
 stalledActivation.resolve();await settle();assert.equal(a.sources.length,1);assert.equal(a.timers.size,0);
 const staleNetwork=deferred(),b=make({responses:[staleNetwork.p]});
 b.hit('play');await settle();assert.equal(b.requests.length,1);b.hit('mono');await settle();assert.equal(b.api.inspect().playing,true);assert.equal(b.api.inspect().title,'Night Changes');assert(b.requests[0].options.signal.aborted);
 staleNetwork.resolve();await settle();assert.equal(b.sources.length,1);assert.equal(b.decodes.length,1);assert.equal(b.timers.size,0);
 const staleDecode=deferred(),c=make({decoding:[staleDecode.p]});
 c.hit('play');await settle();assert.equal(c.decodes.length,1);c.hit('mono');await settle();assert.equal(c.api.inspect().playing,true);assert.equal(c.api.inspect().title,'Night Changes');
 staleDecode.resolve();await settle();assert.equal(c.sources.length,1);assert.equal(c.timers.size,0);
 const d=make({activations:[new Promise(()=>{})]});d.hit('play');await settle();await d.advance(5000);assert.match(d.api.inspect().error,/ activation timed out/);assert.equal(d.api.inspect().loading,false);d.hit('play');await settle();assert.equal(d.api.inspect().playing,true);
 const e=make({responses:[new Promise(()=>{}),new Promise(()=>{})]});e.hit('play');await settle();await e.advance(30000);assert.equal(e.requests.length,2);await e.advance(30000);assert.match(e.api.inspect().error,/download timed out/);assert.equal(e.api.inspect().loading,false);assert(e.requests.every(r=>r.options.signal.aborted));e.hit('play');await settle();assert.equal(e.api.inspect().playing,true);
 const f=make({decoding:[new Promise(()=>{})]});f.hit('play');await settle();await f.advance(25000);assert.match(f.api.inspect().error,/decoding timed out/);f.hit('play');await settle();assert.equal(f.api.inspect().playing,true);
 const g=make({warm:true});assert.equal(g.requests.length,0);await g.advance(120);assert.equal(g.requests.length,1);assert.equal(g.contexts(),0);assert.equal(g.decodes.length,0);assert.equal(g.sources.length,0);assert.equal(g.api.inspect().diagnostic.cachedTracks,1);
 g.hit('play');await settle();assert.equal(g.api.inspect().playing,true);assert.equal(g.requests.length,1,'reused initial compressed preload');
 for(let i=0;i<8;i++)await g.advance(120);
 assert.equal(g.requests.length,6);assert.equal(g.api.inspect().diagnostic.cachedTracks,6);assert(g.api.inspect().diagnostic.cacheBytes<=30*1024*1024);assert.equal(g.decodes.length,1,'background preloads never decode');
 g.hit('mono');await settle();g.element('preset').value='layered';g.hit('preset','change');await settle();g.hit('stereo');await settle();g.element('preset').value='same';g.hit('preset','change');await settle();g.hit('mono');await settle();
 assert.equal(g.requests.length,6,'all warmed switches avoid duplicate fetches');assert.equal(g.decodes.length,6);assert.equal(g.sources.length,6);assert.equal(g.api.inspect().title,'Shape of You');assert(g.sources.slice(0,-1).every(s=>s.stopped));
 const h=make({warm:true,saveData:true});await h.advance(1000);assert.equal(h.requests.length,0);assert.equal(h.contexts(),0);
 const slowWarm=deferred(),i=make({warm:true,responses:[slowWarm.p]});await i.advance(120);i.hit('play');await settle();assert.equal(i.requests.length,1,'join same-track preload');i.hit('mono');await settle();assert.equal(i.api.inspect().playing,true);assert.equal(i.api.inspect().title,'Night Changes');assert(i.requests[0].options.signal.aborted);slowWarm.resolve();await settle();assert.equal(i.sources.length,1);
 const j=make({warm:true,photoGate:true});await j.advance(1000);assert.equal(j.requests.length,0,'no speculative file competing with artwork');j.settlePhoto();await j.advance(120);assert.equal(j.requests.length,1,'warm begins after artwork is ready');
 console.log('PASS artwork-first preload; stalled activation, abandoned fetch and stale decode do not block current selection; 5s activation/30s transfer/25s decode deadlines recover; real browser compressed preload and six-track cache, no pre-gesture decode/play, same-track join, stale warm cancellation, Save-Data guard.');
})().catch(e=>{console.error(e);process.exitCode=1;});
