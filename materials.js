/* Local, deterministic material maps. These add surface detail without a network or textures from reference sites. */
export function makeMaterials(T, gpu) {
  let state=90317;
  const rng=()=>((state=(1664525*state+1013904223)>>>0)/4294967296);
  const make=(a,b,c,kind)=>{
    const canvas=document.createElement('canvas');
    canvas.width=512; canvas.height=256;
    const ctx=canvas.getContext('2d');
    if(!ctx||!ctx.createImageData)return null;
    const d=ctx.createImageData(canvas.width,canvas.height);
    for(let j=0;j<canvas.height;j++)for(let i=0;i<canvas.width;i++){
      const wave=Math.sin(j*.085+3.1*Math.sin(i*.012))+Math.sin(j*.337+Math.sin(i*.036));
      const n=kind==='wood'?wave*7+(rng()-.5)*16:kind==='fabric'?(rng()-.5)*22+((i+j)%3===0?7:-4):(rng()-.5)*20;
      const k=(j*canvas.width+i)*4;d.data[k]=a+n;d.data[k+1]=b+n;d.data[k+2]=c+n;d.data[k+3]=255;
    }
    ctx.putImageData(d,0,0);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;return map;
  };
  function surface(color, roughness, metalness, rgb, kind){
    const m=new T.MeshStandardMaterial({color,roughness,metalness});
    if(gpu&&rgb){const map=make(...rgb,kind);if(map){m.color.setHex(0xffffff);m.map=map;}}
    return m;
  }
  return {
    walnut:surface('#655041',.53,.04,[93,64,44],'wood'),
    fabric:surface('#383333',.96,0,[61,58,53],'fabric'),
    padded:surface('#262527',.97,0,[37,35,35],'fabric'),
    floor:surface('#2c2825',.91,0,[47,43,37],'floor'),
    darkMetal:surface('#292824',.31,.56),
    brushed:surface('#7a7469',.37,.62),
    graphite:surface('#1d1d1c',.74,.06)
  };
}
