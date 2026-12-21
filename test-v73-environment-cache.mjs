import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {loadStudioEnvironment} from './room-environment-cache.mjs';
const gzip=readFileSync('assets/room-pmrem.bin.gz'),raw=gunzipSync(gzip);
assert.equal(raw.length,768*1024*8);
assert.equal(createHash('sha256').update(raw).digest('hex'),'7431054ae3c12c8987ff53f42251ccd0642a1dbf6d6bb1b71ddefe3d56e64360');
let generated=0,disposed=0;
class DataTexture{constructor(data,w,h,format,type){Object.assign(this,{data,w,h,format,type})}dispose(){disposed++}}
class PMREMGenerator{fromScene(room,sigma){assert.equal(sigma,.06);generated++;return {texture:'original',dispose(){disposed++}}}dispose(){disposed++}}
const T={DataTexture,PMREMGenerator,RGBAFormat:1023,HalfFloatType:1016,CubeUVReflectionMapping:306,LinearSRGBColorSpace:'srgb-linear',LinearFilter:1006};
for(const bytes of [raw,gzip]){
 const r=await loadStudioEnvironment(T,{},class{},async()=>new Response(bytes));
 assert.equal(r.cached,true);assert.equal(r.env.texture.mapping,306);assert.equal(r.env.texture.data.byteLength,raw.length);
 assert.deepEqual(Buffer.from(r.env.texture.data.buffer),raw);r.env.dispose();
}
for(const f of [async()=>new Response('bad'),async()=>new Response('',{status:404}),async()=>{throw Error('offline')}]){const r=await loadStudioEnvironment(T,{},class{},f);assert.equal(r.cached,false);assert.equal(r.env.texture,'original');r.env.dispose();r.pmrem.dispose();}
assert.equal(generated,3);assert.equal(disposed,8);
console.log('PASS lossless original room PMREM: raw/gzip exact bytes; corrupt, missing, and offline runtime fallbacks.');
