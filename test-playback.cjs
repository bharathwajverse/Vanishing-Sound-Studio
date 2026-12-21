const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const Vanish=require('./core.js'),elements=new Map(),frames=new Map(),sources=[],fetched=[],decoded=[],buffers=[];
let counter=0,clock,fail=false,holdDecode=null,allocationFails=0;
function el(id){if(!elements.has(id))elements.set(id,{attrs:{},callbacks:{},value:id==='preset'?'opposite':id==='volume'?'45':'',addEventListener(k,f){this.callbacks[k]=f},setAttribute(k,v){this.attrs[k]=v}});return elements.get(id);}
function buffer(ch,n,rate=48000){
 const arr=Array.from({length:ch},()=>new Float32Array(n));return {numberOfChannels:ch,length:n,sampleRate:rate,getChannelData:i=>arr[i],copyToChannel:(data,ch)=>arr[ch].set(data),arr};
}
class AudioContext {
 constructor(o){clock=this;this.currentTime=10;this.sampleRate=o.sampleRate;this.destination={};}
 async resume(){}
 createGain(){return{gain:{value:0,setTargetAtTime(v){this.value=v}},connect(){},disconnect(){}};}
 createBuffer(ch,n,r){if(allocationFails>0){allocationFails--;throw Error("mock allocation failure");}const b=buffer(ch,n,r);buffers.push(b);return b}
 async decodeAudioData(data){
  decoded.push(data.file);
  if(holdDecode)await holdDecode;
  const b=buffer(2,600000),v=decoded.length===1?1.14:.1+decoded.length*.02;b.arr[0].fill(v);b.arr[1].fill(-v/2);return b;
 }
 createBufferSource(){const s={connect(dest){this.dest=dest},start(t,o){this.t=t;this.offset=o},stop(){this.stopped=true},disconnect(){this.disconnected=true}};sources.push(s);return s}
}
const window={AudioContext,VanishRoom:{state(c,i,m,p,k){window.state={c,i,m,p,k}},update(){return false}}};
const motion={matches:false,addEventListener(){}};
const sandbox={window,Vanish,VanishMathPair:require("./math-pair.js"),document:{getElementById:el},matchMedia:()=>motion,AbortController,fetch:async(file)=>{fetched.push(file);if(fail)throw Error("fail");return {ok:true,status:200,headers:{get:()=>"audio/mpeg"},arrayBuffer:async()=>{const bytes=new ArrayBuffer({ "tracks/01-perfect.mp3":6324068,"tracks/02-night-changes.mp3":3371813,"tracks/03-starboy.mp3":3824757,"tracks/04-heat-waves.mp3":5734119,"tracks/05-believer.mp3":4868943,"tracks/06-shape-of-you.mp3":3774815 }[file]);bytes.file=file;return bytes;}}},requestAnimationFrame:f=>{frames.set(++counter,f);return counter},cancelAnimationFrame:k=>frames.delete(k)};
vm.runInNewContext(fs.readFileSync('studio.js','utf8'),sandbox);
const hit=(id,action='click')=>el(id).callbacks[action]({target:el(id)});
const settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve();await new Promise(r=>setImmediate(r))};
(async()=>{
 assert.equal(fetched.length,0);assert.equal(sources.length,0);assert.equal(window.VanishAudio.inspect().title,'Perfect');
 hit('play');await settle();assert.equal(window.VanishAudio.inspect().playing,true);assert.equal(fetched.at(-1),'tracks/01-perfect.mp3');assert.equal(sources.at(-1).offset,0);
 assert.equal(sources.at(-1).buffer.numberOfChannels,2);assert.ok(window.VanishAudio.inspect().rawPeak>1);assert.ok(window.VanishAudio.inspect().normalization<1);assert.ok(sources.at(-1).buffer.arr[0][0]<.981);assert.equal(window.state.c.M[0],Math.fround((window.state.c.L[0]+window.state.c.R[0])*.5));
 clock.currentTime=sources.at(-1).t+5.25;assert.ok(Math.abs(window.VanishAudio.readIndex()-252000)<=1);
 const old=sources.at(-1);hit('mono');await settle();assert(old.stopped&&old.disconnected);
 assert.equal(fetched.at(-1),'tracks/02-night-changes.mp3');assert.equal(sources.at(-1).offset,0);assert.equal(sources.at(-1).buffer.numberOfChannels,1);
 assert.equal(sources.at(-1).dest.channelInterpretation,'speakers');assert.equal(sources.at(-1).dest.channelCount,2);
 const c=window.state.c;for(let j=0;j<c.M.length;j++)assert.equal(sources.at(-1).buffer.arr[0][j],Math.fround((c.L[j]+c.R[j])*.5));
 el('preset').value='layered';hit('preset','change');await settle();assert.equal(fetched.at(-1),'tracks/04-heat-waves.mp3');
 hit('stereo');await settle();assert.equal(fetched.at(-1),'tracks/03-starboy.mp3');
 el('preset').value='same';hit('preset','change');await settle();assert.equal(fetched.at(-1),'tracks/05-believer.mp3');
 hit('mono');await settle();assert.equal(fetched.at(-1),'tracks/06-shape-of-you.mp3');
 assert.equal(new Set(fetched).size,6);
 clock.currentTime=sources.at(-1).t+.5;hit('play');assert.equal(window.VanishAudio.inspect().playing,false);
 hit('play');await settle();assert.ok(Math.abs(sources.at(-1).offset-.5)<1/48000+.000000001);
 sources.at(-1).onended();assert.equal(window.VanishAudio.inspect().playing,false);assert.equal(window.VanishAudio.inspect().index,0);
 hit('stereo');assert.equal(window.VanishAudio.inspect().title,'Believer');assert.equal(window.VanishAudio.inspect().index,0);assert.equal(fetched.length,6,'paused selection does not fetch until Play');
 fail=true;hit('play');await settle();assert.equal(window.VanishAudio.inspect().playing,false);assert.ok(window.VanishAudio.inspect().error);
 fail=false;let release;holdDecode=new Promise(r=>release=r);hit('play');await settle();
 const before=sources.length;hit('mono');hit('stereo');release();holdDecode=null;await settle();assert.equal(sources.length,before+1,'only latest request starts audio');assert.equal(window.VanishAudio.inspect().title,'Believer');
 assert.equal(sources.at(-1).offset,0);assert.equal(sources.at(-1).loop,false);const previous=sources.at(-1);window.VanishAudio.replay();await settle();assert(previous.stopped);assert.equal(sources.at(-1).offset,0);assert.equal(window.VanishAudio.inspect().playing,true);
 // Optional same-recording monitor is independent from normal song pairing.
 const cmpStart=sources.at(-1), fetchBefore=fetched.length, decodeBefore=decoded.length;
 clock.currentTime=cmpStart.t+5.125;const beforeIndex=window.VanishAudio.readIndex();
 hit('same-recording');assert.equal(window.VanishAudio.inspect().comparison,true);
 assert.equal(el('same-recording').attrs['aria-pressed'],'true');
 assert.equal(el('visual').attrs['data-monitor'],'same-recording');
 assert.strictEqual(sources.at(-1),cmpStart,'entering comparison leaves source playing');
 const heldClip=window.state.c;
 hit('mono');assert.equal(window.VanishAudio.inspect().title,'Believer');
 const averageVoice=sources.at(-1);assert.equal(averageVoice.t,clock.currentTime);assert.notEqual(averageVoice,cmpStart);assert(cmpStart.stopped);
 assert.equal(averageVoice.buffer.numberOfChannels,1);
 assert.strictEqual(window.state.c,heldClip);
 assert.ok(Math.abs(window.VanishAudio.readIndex()-beforeIndex)<=1);
 for(let i=0;i<heldClip.M.length;i++)assert.equal(averageVoice.buffer.arr[0][i],Math.fround((heldClip.L[i]+heldClip.R[i])*.5));
 hit('stereo');assert.strictEqual(sources.at(-1).buffer,cmpStart.buffer);
 hit('mono');assert.strictEqual(sources.at(-1).buffer,averageVoice.buffer,'reuse one computed mono buffer');
 assert.equal(fetched.length,fetchBefore);assert.equal(decoded.length,decodeBefore);
 assert.ok(Math.abs(window.VanishAudio.readIndex()-beforeIndex)<=1);
 clock.currentTime=sources.at(-1).t+.25;hit('play');const pausedIndex=window.VanishAudio.readIndex();
 hit('stereo');assert.equal(window.VanishAudio.inspect().playing,false);assert.equal(window.VanishAudio.readIndex(),pausedIndex);
 hit('mono');assert.equal(window.VanishAudio.inspect().playing,false);assert.equal(window.VanishAudio.readIndex(),pausedIndex);
 hit('same-recording');assert.equal(window.VanishAudio.inspect().comparison,false);
 assert.equal(window.VanishAudio.inspect().title,'Shape of You');assert.equal(window.VanishAudio.readIndex(),0);
 assert.equal(fetched.length,fetchBefore,'exit while paused does not download');
 // Lock the paired Mono song while its decode is pending. No second
 // fetch/decode occurs when the monitor mode changes before completion.
 hit('same-recording');let releaseComparison;holdDecode=new Promise(r=>releaseComparison=r);
 hit('play');await settle();const pendingFetch=fetched.length,pendingDecode=decoded.length,priorSources=sources.length;
 hit('stereo');hit('mono');hit('stereo');assert.equal(window.VanishAudio.inspect().title,'Shape of You');
 releaseComparison();holdDecode=null;await settle();
 assert.equal(fetched.length,pendingFetch);assert.equal(decoded.length,pendingDecode);assert.equal(sources.length,priorSources+1);
 assert.equal(sources.at(-1).buffer.numberOfChannels,2);assert.equal(window.VanishAudio.inspect().sourceMode,'mono');
 assert.equal(window.VanishAudio.inspect().mode,'stereo');
 hit('same-recording');await settle();assert.equal(window.VanishAudio.inspect().title,'Believer');assert.equal(window.VanishAudio.inspect().comparison,false);
 // Explicit prepared example preserves the raw source selection and playhead.
 for(const [category,name] of [['same','Believer'],['opposite','Perfect'],['layered','Starboy']]){
  el('preset').value=category;hit('preset','change');await settle();
  assert.equal(window.VanishAudio.inspect().title,name);assert.equal(window.VanishAudio.inspect().prepared,false);
  hit('prepare-pair');assert.equal(window.VanishAudio.inspect().prepared,false,'not permitted in playlist mode');
  hit('same-recording');const beforePrepare=sources.at(-1),raw=window.state.c;clock.currentTime=beforePrepare.t+.075;
  const preparedIndex=window.VanishAudio.readIndex(),nfetch=fetched.length,ndecode=decoded.length;
  hit('prepare-pair');assert.equal(window.VanishAudio.inspect().prepared,true);assert.equal(window.VanishAudio.inspect().title,name);
  assert.ok(Math.abs(window.VanishAudio.readIndex()-preparedIndex)<=1);const prepared=window.state.c;
  assert.equal(prepared.recordingId,raw.recordingId);assert.notStrictEqual(prepared,raw);
  assert.strictEqual(sources.at(-1).buffer.arr[0],prepared.L);assert.strictEqual(sources.at(-1).buffer.arr[1],prepared.R);
  hit('mono');assert.equal(window.VanishAudio.inspect().title,name);assert.strictEqual(window.state.c,prepared);
  const mono=sources.at(-1).buffer.arr[0];for(let j=0;j<mono.length;j++){assert.equal(mono[j],prepared.M[j]);assert.equal(prepared.M[j],Math.fround((prepared.L[j]+prepared.R[j])*.5));if(category==='opposite')assert.equal(Math.abs(mono[j]),0);if(category==='same')assert.equal(mono[j],prepared.L[j]);}
  assert.equal(fetched.length,nfetch);assert.equal(decoded.length,ndecode);
  hit('play');const paused=window.VanishAudio.readIndex();hit('prepare-pair');assert.equal(window.VanishAudio.inspect().prepared,false);
  assert.strictEqual(window.state.c,raw);assert.equal(window.VanishAudio.readIndex(),paused);assert.equal(window.VanishAudio.inspect().playing,false);
  hit('stereo');hit('same-recording');hit('play');await settle();
 }
 // Simulated constrained device: no extra media fetch, preserve raw audio.
 hit('same-recording');const beforeFailure=sources.at(-1),rawBefore=window.state.c,fetchFailure=fetched.length;clock.currentTime=beforeFailure.t+.123;
 const failureIndex=window.VanishAudio.readIndex();allocationFails=1;hit('prepare-pair');
 assert.equal(window.VanishAudio.inspect().prepared,false);assert.equal(window.VanishAudio.inspect().playing,true);assert.match(window.VanishAudio.inspect().error,/Raw same-recording comparison restored/);
 assert.strictEqual(window.state.c,rawBefore);assert.equal(fetched.length,fetchFailure);assert(Math.abs(window.VanishAudio.readIndex()-failureIndex)<=1);
 allocationFails=1;hit('mono');assert.equal(window.VanishAudio.inspect().playing,false);assert.match(window.VanishAudio.inspect().error,/Playback paused/);assert.strictEqual(window.state.c,rawBefore);
 hit('stereo');hit('play');await settle();assert.equal(window.VanishAudio.inspect().playing,true);assert.equal(fetched.length,fetchFailure);assert.strictEqual(window.state.c,rawBefore);
 console.log('PASS bounded preparation/allocation failure restores raw or pauses clearly without new download or false Mono.');
 console.log('PASS prepared example control: explicit same-source only, three exact digital routes, playhead continuity, raw restoration and no new decode.');
 console.log('PASS optional same-recording monitor: exact average, pause/resume position, rapid reversals, buffer reuse, pending decode latest mode, unchanged six-song mapping, exit to paired playlist.');
 console.log('PASS six exact song mappings, no autoplay, lazy one-at-a-time decode, stale switch cancellation, selected track PCM, actual mono speaker upmix, pause/resume, EOF, failed fetch, changed recording restarts.');
})().catch(e=>{console.error(e);process.exitCode=1});
