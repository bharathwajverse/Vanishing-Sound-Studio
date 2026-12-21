// Freeze an aligned real PCM pair nearest to the playhead among maxima.
export function pickHeldPair(clip, index, halfWindow=96){
 const n=clip?.L?.length;
 if(!n||clip.R?.length!==n)return null;
 const center=Math.trunc(Number.isFinite(index)?index:0);
 let result=null, score=-1, w=Math.min(n-1,Math.max(0,Math.trunc(halfWindow)||0));
 const tryOffset=d=>{
  if(clip.linear&&(center+d<0||center+d>=n))return;
  const i=((center+d)%n+n)%n,l=clip.L[i],r=clip.R[i],s=Math.abs(l-r);
  if(Number.isFinite(s)&&s>score){score=s;result={index:i,l,r,average:(l+r)/2};}
 };
 tryOffset(0);
 for(let d=1;d<=w;d++){tryOffset(-d);tryOffset(d);}
 return result;
}
