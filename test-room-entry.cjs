const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const code=fs.readFileSync('room-entry.js','utf8');
function setup({reduced=false,mode='stereo',shot='1'}={}){
  let observer, replays=0, plays=0, stopped=0;
  const make=()=>({events:{},addEventListener(name,fn){this.events[name]=fn;}});
  const root={dataset:{listeningMode:mode,shot}}, replay={...make(),click(){replays++;this.events.click?.();}}, play={...make(),click(){plays++;this.events.click?.();}};
  const elements={'#visual':root,'#replay-entry':replay,'#play':play};
  vm.runInNewContext(code,{window:{IntersectionObserver:true},document:{querySelector:k=>elements[k],getElementById:k=>elements['#'+k]},matchMedia:()=>({matches:reduced}),
    IntersectionObserver:class {constructor(cb){observer=cb;}observe(target){assert.equal(target,root);}disconnect(){stopped++;}}});
  return {enter:(intersectionRatio)=>observer([{intersectionRatio}]), userPlay:()=>play.click(), tally:()=>[replays,plays,stopped]};
}
let normal=setup();normal.enter(.1);assert.deepEqual(normal.tally(),[0,0,0]);normal.enter(.3);assert.equal(normal.tally()[0],1);normal.enter(.7);assert.equal(normal.tally()[0],1);assert.equal(normal.tally()[1],0);
for(const opts of [{reduced:true},{mode:'mono'},{shot:'intro'}]){const s=setup(opts);s.enter(.5);assert.deepEqual(s.tally(),[0,0,1]);}
const touched=setup();touched.userPlay();touched.enter(.5);assert.deepEqual(touched.tally(),[0,1,1]);
console.log('PASS: room entry is camera-only, once, respects reduced motion, and never overrides earlier interaction.');
