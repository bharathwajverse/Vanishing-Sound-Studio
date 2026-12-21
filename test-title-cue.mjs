import assert from 'node:assert/strict';
import {TITLE_CUE,chooseLocalEnglishVoice,createTitleCue} from './title-cue.mjs';
const local={name:'Microsoft David',lang:'en-US',localService:true};
const remote={name:'Remote cloud male',lang:'en-US',localService:false};
const foreign={name:'Local Mandarin',lang:'zh',localService:true};
assert.equal(chooseLocalEnglishVoice([remote,foreign,local]),local);assert.equal(chooseLocalEnglishVoice([remote,foreign]),null);
class Utterance{constructor(text){this.text=text;}}
function fixture({voices=[local],gesture=true,busy=false,limitMs=2250,throws=false}={}){
 let calls=[],timers=new Map(),id=0,utterance,clock=0;
 const synth={speaking:busy,pending:false,getVoices:()=>voices,speak(u){calls.push('speak');utterance=u;if(throws)throw Error('speak failed')},cancel(){calls.push('cancel');utterance?.onerror?.()}};
 function tick(ms){const target=clock+ms;for(;;){const next=[...timers].filter(([,t])=>t.at<=target).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;const [key,t]=next;clock=t.at;timers.delete(key);t.fn()}clock=target}
 const cue=createTitleCue({synth,Utterance,isGesture:()=>gesture,setTimer:(fn,ms)=>{const k=++id;timers.set(k,{fn,at:clock+ms});return k},clearTimer:k=>timers.delete(k),limitMs});
 return {cue,calls,tick,voice:()=>utterance,request:(volume=1)=>cue.startFromGesture({unlock:()=>calls.push('unlock'),play:()=>calls.push('music'),volume})};
}
{
 const f=fixture();assert.deepEqual(f.calls,[]);assert.equal(f.request(.42),true);assert.deepEqual(f.calls,['unlock','speak']);assert.equal(f.voice().text,TITLE_CUE);assert.equal(f.voice().pitch,.64);assert.equal(f.voice().volume,.42);assert.equal(f.voice().voice,local);
 assert.equal(f.request(),false);f.voice().onend();assert.deepEqual(f.calls,['unlock','speak','music']);f.tick(3000);assert.equal(f.calls.filter(x=>x==='music').length,1);
}
for(const action of ['direct play','skip','replay','track change']){
 const f=fixture();f.request();const stale=f.voice().onend;assert.ok(f.cue.cancel(action));stale();f.tick(3000);assert.deepEqual(f.calls,['unlock','speak','cancel']);
}
{
 const f=fixture();f.request();f.tick(2250);assert.deepEqual(f.calls,['unlock','speak','cancel']);f.tick(35);assert.deepEqual(f.calls,['unlock','speak','cancel','music']);f.tick(5000);assert.equal(f.calls.filter(x=>x==='music').length,1);
}
{
 const f=fixture();f.request();f.tick(2250);f.cue.cancel('late skip');f.tick(100);assert.deepEqual(f.calls,['unlock','speak','cancel']);
}
{
 const f=fixture();f.request();f.voice().onerror();f.tick(35);assert.deepEqual(f.calls,['unlock','speak','cancel','music']);
}
for(const opts of [{voices:[]},{voices:[remote]},{busy:true}]){
 const f=fixture(opts);f.request();assert.deepEqual(f.calls,['unlock','music']);assert.equal(f.cue.isActive(),false);
}
{
 const f=fixture();f.request(0);assert.deepEqual(f.calls,['unlock','music']);
}
{
 const f=fixture({gesture:false});assert.equal(f.request(),false);assert.deepEqual(f.calls,[]);
}
{
 const f=fixture({throws:true});f.request();f.tick(35);assert.deepEqual(f.calls,['unlock','speak','cancel','music']);
}
{
 const f=fixture();f.request();f.cue.dispose();f.tick(3000);assert.deepEqual(f.calls,['unlock','speak','cancel']);assert.equal(f.request(),false);
}
console.log('PASS: silent initialization, explicit activation, local voice, low pitch, volume, one-shot sequencing, bounded timeout, cancellation and failure fallbacks');
