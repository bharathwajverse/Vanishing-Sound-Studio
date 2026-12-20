const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
let t=0, task, paused=false, done=false;
const ctx={performance:{now:()=>t},window:{},document:{createElement:()=>({dataset:{},setAttribute(){}})},setTimeout:(f,d)=>task={f,d},clearTimeout:()=>task=null};
vm.runInNewContext(fs.readFileSync('transport.js','utf8'),ctx);
const anim={playState:'running',pause(){paused=true;this.playState='paused'},play(){paused=false;this.playState='running'}};
const clock=ctx.window.OpeningClock;
const c=clock.mount({querySelector:()=>({prepend(){}}),getAnimations:()=>[anim]},()=>done=true);
t=1100;c.button.onclick();t=6700;assert.equal(clock.elapsed(t),1100);
// Camera start need not be time zero; use the absolute clock before subtracting origin.
const cameraStart=350;assert.equal(clock.elapsed(t)-cameraStart,750);assert(paused&&!task);
c.button.onclick();assert.equal(task.d,2980);assert(!paused);t+=200;assert.equal(clock.elapsed(t),1300);assert.equal(clock.elapsed(t)-cameraStart,950);
const source=fs.readFileSync("editorial-world.js","utf8");assert(!source.includes("OpeningClock.elapsed(t-entry)"));assert(source.includes("OpeningClock.elapsed(t)-entry"));
c.button.onclick();c.button.onclick();assert.equal(task.d,2780);task.f();assert(done);c.dispose();assert(!task);
console.log('PASS: opening pause, resume, repeated toggle, cleanup');
