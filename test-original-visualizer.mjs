import assert from 'node:assert/strict';
import {getOriginalClip,N} from './original-music.mjs';
import {photoScopeSvgFrame} from './photo-scope.mjs';
import {pickHeldPair} from './held-pair.mjs';
for(const kind of ['opposite','layered','same']){
 const clip=getOriginalClip(kind);
 for(const index of [0,192001,252000,480001,N-1,N+480]){
   const art=photoScopeSvgFrame({clip,index,mode:'reactive',mono:true,playing:true});
   const exact=photoScopeSvgFrame({clip,index,mode:'measured',mono:true,playing:true});
   assert.equal(art.mode,'reactive');assert.equal(exact.mode,'measured');
   assert.equal(exact.lanes[0].core.match(/[ML]/g).length,960);
   const expected=((index%N)+N)%N;
   assert.equal(exact.probes.live[2].index,expected);
   assert.equal(exact.probes.live[2].value,clip.M[expected]);
   const pair=pickHeldPair(clip,index,96);assert.equal(pair.average,(pair.l+pair.r)*.5);
   if(kind==='opposite'){assert.equal(art.gains[2],0);assert.equal(art.lanes[2].outline,'');assert.equal(exact.lanes[2].outline,'');assert.equal(pair.average,0);}
   if(kind==='same')assert.equal(art.gains[0],art.gains[2]);
 }
}
console.log('PASS real original-music reactive/PCM modes and held-pair mapping across >4s and wrap boundaries.');
