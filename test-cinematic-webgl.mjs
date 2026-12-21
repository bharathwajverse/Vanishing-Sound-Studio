import assert from 'node:assert/strict';
import {cinematicMesh,cinematicProfile,mountCinematicWebGL,projectedOpeningAnchors} from './cinematic-webgl.mjs';
const m=cinematicMesh();assert.equal(m.vertices.length,181*25*2);assert.equal(m.indices.length,180*24*6);assert.ok(Math.max(...m.indices)<m.vertices.length/2);
assert.deepEqual(cinematicProfile(0),{reveal:0,split:0,fade:1});assert.deepEqual(cinematicProfile(1),{reveal:1,split:1,fade:0});for(let i=0;i<=100;i++){const p=cinematicProfile(i/100);assert.ok(Object.values(p).every(v=>v>=0&&v<=1));}
const r=mountCinematicWebGL({reduced:true});assert.equal(r.inspect().renderer,'compatible');r.dispose();
console.log('Cinematic GPU mesh, choreography and fallback tests passed');
const projected=projectedOpeningAnchors({a:1,b:0,c:0,d:1,e:0,f:0},{left:0,top:0,width:1672,height:941});
assert.deepEqual(projected.source,[435/1672*2-1,1-528/941*2]);
assert.deepEqual(projected.destination,[884/1672*2-1,1-573/941*2]);
assert.equal(projectedOpeningAnchors(null,{width:1,height:1}),null);
console.log('PASS exact physical projection of both route landmarks.');
