/** Pure screen-space framing for the analyzer, independent of WebGL or DOM. */
export function fitScopeFrame({width,height,bounds,safe,weight=1,maxZoom=1}){
 const w=bounds.right-bounds.left,h=bounds.bottom-bounds.top;
 if(!(w>0&&h>0&&safe.right>safe.left&&safe.bottom>safe.top))return {zoom:1,offsetX:0,offsetY:0};
 const b=Math.max(0,Math.min(1,weight));
 const zoomFit=Math.min(Math.max(1,maxZoom),(safe.right-safe.left)/w,(safe.bottom-safe.top)/h);
 const zoom=1+(zoomFit-1)*b;
 const cx=(bounds.left+bounds.right)*.5,cy=(bounds.top+bounds.bottom)*.5;
 const scaledX=width*.5+(cx-width*.5)*zoom,scaledY=height*.5+(cy-height*.5)*zoom;
 const desiredX=(safe.left+safe.right)*.5,desiredY=(safe.top+safe.bottom)*.5;
 return {zoom,offsetX:(scaledX-desiredX)*b,offsetY:(scaledY-desiredY)*b};
}
