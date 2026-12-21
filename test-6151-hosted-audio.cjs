const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const studio=fs.readFileSync(path.join(__dirname,'studio.js'),'utf8');
const files={'01-perfect.mp3':6324068,'02-night-changes.mp3':3371813,'03-starboy.mp3':3824757,'04-heat-waves.mp3':5734119,'05-believer.mp3':4868943,'06-shape-of-you.mp3':3774815};
const settle=async()=>{for(let i=0;i<30;i++)await Promise.resolve();await new Promise(r=>setImmediate(r));};
function make(plans=[]){
 const elements=new Map(),requests=[],sources=[],decodes=[],frames=new Map();let clock,seq=0,resumes=0;let holdResponse=null;
 const element=id=>{if(!elements.has(id))elements.set(id,{attrs:{},callbacks:{},value:id==='preset'?'opposite':id==='volume'?'45':'',addEventListener(k,f){this.callbacks[k]=f},setAttribute(k,v){this.attrs[k]=v}});return elements.get(id);};
 function buffer(ch,n,rate=48000){const arr=Array.from({length:ch},()=>new Float32Array(n));return {numberOfChannels:ch,length:n,sampleRate:rate,getChannelData:i=>arr[i],copyToChannel:(data,ch)=>arr[ch].set(data),arr};}
 class Context{
  constructor(o){clock=this;this.currentTime=10;this.sampleRate=o.sampleRate;this.state='suspended';this.destination={};}
  resume(){resumes++;this.state='running';return Promise.resolve();}
  createGain(){return{gain:{value:0,setTargetAtTime(v){this.value=v}},connect(){},disconnect(){}};}
  createBuffer(ch,n,r){return buffer(ch,n,r)}
  async decodeAudioData(data){decodes.push(data.byteLength);const b=buffer(2,20000);b.arr[0].fill(.5);b.arr[1].fill(-.25);return b;}
  createBufferSource(){const s={connect(dest){this.dest=dest},start(t,o){this.t=t;this.offset=o},stop(){this.stopped=true},disconnect(){this.disconnected=true}};sources.push(s);return s}
 }
 const window={AudioContext:Context,VanishRoom:{state(c,i,m,p,k){window.state={c,i,m,p,k}},update(){return false}}};
 const fetch=async(url,options)=>{
  requests.push({url,options});const plan=plans.shift()||{};
  if(plan.net)throw TypeError('transport failed');
  if(plan.hold)await new Promise(r=>holdResponse=r);
  const name=url.split('/').at(-1),len=plan.short?files[name]-10:plan.over?files[name]+10:files[name];
  const mime=plan.html?'text/html':'audio/mpeg',status=plan.status||200;
  return {status,ok:status>=200&&status<300,headers:{get:()=>mime},arrayBuffer:async()=>{const bytes=new ArrayBuffer(len);if(plan.doc)new Uint8Array(bytes).set(Buffer.from('<!doctype html>'));return bytes;}};
 };
 const sandbox={window,document:{getElementById:element},matchMedia:()=>({matches:false,addEventListener(){}}),AbortController,fetch,requestAnimationFrame:f=>{frames.set(++seq,f);return seq},cancelAnimationFrame:k=>frames.delete(k)};
 vm.runInNewContext(studio,sandbox);
 return {window,requests,sources,decodes,element,api:window.VanishAudio,hit:(id,k='click')=>element(id).callbacks[k]({target:element(id)}),clock:()=>clock,resumes:()=>resumes,release:()=>holdResponse?.()};
}
(async()=>{
 const a=make([{short:true}]);assert.equal(a.requests.length,0);assert.equal(a.resumes(),0);
 assert.equal(a.api.playSelected(),true);assert.equal(a.resumes(),1,'resume called synchronously inside activation');assert.equal(a.api.playSelected(),false);
 await settle();assert.equal(a.api.inspect().playing,true);assert.equal(a.requests.length,2);assert.equal(a.requests[1].options.cache,'reload');assert.equal(a.decodes.length,1);assert.equal(a.api.inspect().diagnostic.bytes,6324068);
 assert.equal(a.api.inspect().diagnostic.attempt,2);assert.equal(a.api.inspect().diagnostic.contextState,'running');assert.equal(a.api.playSelected(),false);
 a.hit('mono');await settle();a.element('preset').value='layered';a.hit('preset','change');await settle();a.hit('stereo');await settle();a.element('preset').value='same';a.hit('preset','change');await settle();a.hit('mono');await settle();
 assert.equal(new Set(a.requests.map(r=>r.url)).size,6);assert.deepEqual(a.decodes,[6324068,3371813,5734119,3824757,4868943,3774815]);assert.equal(a.api.inspect().title,'Shape of You');
 a.hit('same-recording');const old=a.sources.at(-1),fetchCount=a.requests.length;a.clock().currentTime=old.t+.05;const before=a.api.readIndex();a.hit('stereo');assert.equal(a.api.inspect().title,'Shape of You');assert.equal(a.sources.at(-1).buffer.numberOfChannels,2);assert.ok(Math.abs(a.api.readIndex()-before)<=1);a.hit('mono');assert.equal(a.sources.at(-1).buffer.numberOfChannels,1);assert.equal(a.requests.length,fetchCount);assert.equal(a.sources.at(-1).buffer.arr[0][0],.125);
 const b=make([{short:true},{short:true}]);b.api.playSelected();await settle();assert.equal(b.requests.length,2);assert.equal(b.decodes.length,0);assert.equal(b.api.inspect().playing,false);assert.match(b.api.inspect().error,/Incomplete recording/);
 const c=make([{html:true}]);c.api.playSelected();await settle();assert.equal(c.requests.length,1);assert.match(c.api.inspect().error,/non-audio/);
 const d=make([{doc:true}]);d.api.playSelected();await settle();assert.equal(d.requests.length,1);assert.match(d.api.inspect().error,/document instead/);
 const e=make([{status:403}]);e.api.playSelected();await settle();assert.equal(e.requests.length,1);assert.match(e.api.inspect().error,/access was denied/);
 const f=make([{net:true}]);f.api.playSelected();await settle();assert.equal(f.requests.length,2);assert.equal(f.api.inspect().playing,true);
 const g=make([{hold:true,short:true}]);g.api.playSelected();await settle();g.hit('mono');g.release();await settle();assert.equal(g.requests.length,2);assert(g.requests[0].options.signal.aborted);assert.equal(g.api.inspect().title,'Night Changes');assert.equal(g.decodes.length,1);assert.equal(g.sources.length,1);
 console.log('PASS gesture/idempotence/no autoplay; exact six compressed lengths and order; one incomplete/network retry; bounded failure; MIME/document/403 no retry; stale fetch abort; same recording exact mono with playhead continuity.');
})().catch(e=>{console.error(e);process.exitCode=1});
