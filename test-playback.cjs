const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const Vanish = require('./core.js');
const elements = new Map(), scheduled = new Map(), rendered = [], sources = [], gains = [];
let clock, rafID = 0;
function element(id) {
  if (!elements.has(id)) elements.set(id, {
    callbacks: {}, attributes: {}, disabled: false,
    value: id === 'preset' ? 'opposite' : id === 'volume' ? '30' : '',
    addEventListener(type, cb) { this.callbacks[type] = cb; },
    setAttribute(name, value) { this.attributes[name] = value; },
    getContext() { return null; }
  });
  return elements.get(id);
}
class AudioContext {
  constructor(){clock=this;this.currentTime=10;this.destination={};}
  createGain(){
    const g={gain:{value:0,setTargetAtTime(v){this.value=v;}},connect(dest){this.dest=dest;return dest;},disconnect(){}};
    gains.push(g);return g;
  }
  async resume(){}
  createBuffer(channels,n,rate){
    const data=[];
    return {channels,n,rate,data,copyToChannel(array,ch){data[ch]=array;}};
  }
  createBufferSource(){
    const s={connect(dest){this.dest=dest;return dest;},start(t,offset){this.time=t;this.offset=offset;},stop(){this.stopped=true;},disconnect(){}};
    sources.push(s);return s;
  }
}
const motion = {matches:false,addEventListener(){}};
const window = {AudioContext,VanishRoom:{update(clip,index,mode,playing){rendered.push({index,mode,playing,clip});}}};
const sandbox = {
  window,Vanish,document:{getElementById:element},matchMedia:()=>motion,
  requestAnimationFrame(cb){scheduled.set(++rafID,cb);return rafID;},
  ResizeObserver:class{observe(){}}
};
const tick = () => {const batch=[...scheduled.values()];scheduled.clear();batch.forEach(f=>f());return rendered.at(-1);};
const hit=(id,action='click')=>element(id).callbacks[action]({target:element(id)});
(async ()=>{
  window.VanishMusic=await import('./original-music.mjs');
  vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'studio.js'),'utf8'),sandbox);
  assert.equal(tick().playing,false);
  assert.match(element("reading").textContent,/^Paper Lanterns · Start in stereo/);
  await hit('play');
  assert.equal(element('play').textContent,'Pause clip');
  assert.match(element('reading').textContent,/Switch to Mono/);
  assert.equal(sources.length,2);
  assert.equal(sources[0].time,sources[1].time);
  assert.deepEqual(sources.map(s=>s.offset),[0,0]);
  assert.equal(sources[0].buffer.data[0].length,window.VanishMusic.N);
  assert.ok(sources[0].buffer.data[0].some(v=>v!==0));
  assert.equal(sources[0].buffer.data[0][4800],-sources[0].buffer.data[1][4800]);
  assert.equal(Vanish.rms(sources[1].buffer.data[0]),0);
  assert.equal(Vanish.rms(sources[1].buffer.data[1]),0);
  assert.deepEqual(gains.map(g=>g.gain.value),[.30,1,0]);
  assert.equal(tick().index,0);
  assert.deepEqual(sources[0].buffer.data,[window.VanishMusic.getOriginalClip('opposite').L,window.VanishMusic.getOriginalClip('opposite').R]);
  clock.currentTime=sources[0].time+5.25;assert.ok(Math.abs(tick().index-252000)<=1);hit("mono");assert.ok(Math.abs(tick().index-252000)<=1);assert.equal(sources.length,2);hit("stereo");assert.ok(Math.abs(tick().index-252000)<=1);assert.equal(sources.length,2);
  clock.currentTime=sources[0].time+12.25;assert.ok(Math.abs(tick().index-12000)<=1);
  clock.currentTime=sources[0].time;
  clock.currentTime=sources[0].time+.25;
  assert.ok(Math.abs(tick().index-12000)<=1);
  hit('mono');
  assert.deepEqual(gains.map(g=>g.gain.value),[.30,0,1]);
  assert.equal(tick().mode,1);
  assert.equal(element('mono').attributes['aria-pressed'],'true');
  await hit('play');
  const paused=tick();
  assert.equal(paused.playing,false);
  assert.ok(Math.abs(paused.index-12000)<=1);
  assert.ok(sources.every(s=>s.stopped));
  await hit('play');
  assert.equal(sources[2].offset,sources[3].offset);
  assert.ok(Math.abs(sources[2].offset-.25)<1/Vanish.SR+.0000000001);
  assert.equal(sources[2].dest.gain.value,0);
  assert.equal(sources[3].dest.gain.value,1);
  await hit('play');
  element('preset').value='layered';hit('preset','change');
  const next=tick();
  assert.equal(next.mode,1);
  assert.ok(Vanish.rms(next.clip.M)>.08);
  assert.match(element('reading').textContent,/^Under Current · .*shared bass/);
  motion.matches=true;
  await hit('play');
  assert.equal(tick().playing,true);
  assert.equal(scheduled.size,0,'no recurring animation in reduced-motion mode');
  const latest=sources.at(-1);clock.currentTime=latest.time+.37;
  await hit('play');assert.ok(Math.abs(tick().index-Math.floor(.37*Vanish.SR))<=1,'reduced motion freezes visual updates but pauses at the actual audio position');
  await hit('play');assert.ok(Math.abs(sources.at(-1).offset-.37)<2/Vanish.SR,'reduced motion resumes the actual paused audio position');
  await hit('play');
  assert.ok(Math.abs(tick().index-Math.floor(.37*Vanish.SR))<=1,'pausing before the scheduled resume must preserve the prior cursor');
  console.log('PASS: original 12-second music buffers start together, retain >4s index and 12s wrap, route Mono/Stereo, follow sample clock, pauses/resumes, preserves mode, and stops animation in reduced-motion mode.');
})().catch(e=>{console.error(e);process.exitCode=1;});

