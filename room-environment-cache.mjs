// Lossless, offline-baked copy of Three r184 RoomEnvironment PMREM (sigma .06).
// On unsupported browsers or corrupt/missing asset, generate the identical
// environment normally. This is real PBR lighting, not a baked scene image.
export async function loadStudioEnvironment(T,renderer,RoomEnvironment,fetcher=globalThis.fetch){
 let cacheTexture;
 try {
  const r=await fetcher('assets/room-pmrem.bin.gz');if(!r.ok)throw Error('Studio lighting unavailable');
  let data=await r.arrayBuffer();const size=768*1024*8;
  if(data.byteLength!==size){
   if(typeof DecompressionStream!=='function'||new Uint8Array(data)[0]!==31||new Uint8Array(data)[1]!==139)throw Error('Cannot decode studio lighting');
   data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  if(data.byteLength!==size)throw Error('Invalid studio lighting');
  cacheTexture=new T.DataTexture(new Uint16Array(data),768,1024,T.RGBAFormat,T.HalfFloatType);
  cacheTexture.mapping=T.CubeUVReflectionMapping;cacheTexture.colorSpace=T.LinearSRGBColorSpace;
  cacheTexture.minFilter=cacheTexture.magFilter=T.LinearFilter;cacheTexture.generateMipmaps=false;cacheTexture.needsUpdate=true;
  return {env:{texture:cacheTexture,dispose:()=>cacheTexture.dispose()},pmrem:{dispose(){}},cached:true};
 } catch {
  cacheTexture?.dispose();const pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(new RoomEnvironment(),.06);
  return {env,pmrem,cached:false};
 }
}
