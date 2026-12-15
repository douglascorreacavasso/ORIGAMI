"use strict";
const MesaColorV4=(function makeColorV4(){
 function prepare(rgba,w,h,base,{threshold=28}={}){
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<3||h<3||w*h>2000000||rgba.length!==4*w*h||!Number.isFinite(threshold)||threshold<8||threshold>180||!base||typeof base.prepare!=="function")throw Error("Imagem ou sensibilidade inválida.");
  const gray=base.prepare(rgba,w,h),n=w*h,C=new Float32Array(n*2);
  for(let i=0;i<n;i++){let a=rgba[4*i+3]/255,r=rgba[4*i],g=rgba[4*i+1],b=rgba[4*i+2];C[i*2]=a*(r-g);C[i*2+1]=a*(b-g)}
  // Suppress isolated chromatic impulses only when the surrounding colors agree.
  let clean=C.slice(),corrected=0;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=y*w+x,around=[i-1,i+1,i-w,i+w,i-w-1,i-w+1,i+w-1,i+w+1],a=around.map(k=>C[2*k]).sort((a,b)=>a-b),b=around.map(k=>C[2*k+1]).sort((a,b)=>a-b),m=[(a[3]+a[4])/2,(b[3]+b[4])/2];if(a[6]-a[1]<20&&b[6]-b[1]<20&&Math.hypot(C[2*i]-m[0],C[2*i+1]-m[1])>45){clean[2*i]=m[0];clean[2*i+1]=m[1];corrected++}}
  let gx=new Float32Array(n*2),gy=new Float32Array(n*2),mag=new Float32Array(n);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=y*w+x;for(let k=0;k<2;k++){gx[i*2+k]=clean[2*(i+1)+k]-clean[2*(i-1)+k];gy[i*2+k]=clean[2*(i+w)+k]-clean[2*(i-w)+k]}mag[i]=Math.hypot(gx[2*i],gx[2*i+1],gy[2*i],gy[2*i+1])/Math.SQRT2}
  let output=new Map(gray.points.map(p=>[p.y*w+p.x,{...p,source:"luminance"}])),colorOnly=0,colorSupported=0;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=y*w+x,m=mag[i];if(m<threshold)continue;
   let xx=gx[2*i]**2+gx[2*i+1]**2,yy=gy[2*i]**2+gy[2*i+1]**2,xy=gx[2*i]*gy[2*i]+gx[2*i+1]*gy[2*i+1],angle=.5*Math.atan2(2*xy,xx-yy),tx=-Math.sin(angle),ty=Math.cos(angle),dx=Math.round(tx),dy=Math.round(ty);
   // Require a second strong response along the local tangent (not a single speck).
   let supported=false;for(let sign of [-1,1]){let X=x+sign*dx,Y=y+sign*dy;if(X>=1&&X<w-1&&Y>=1&&Y<h-1&&mag[Y*w+X]>=threshold*.8)supported=true}if(!supported)continue;
   colorSupported++;let old=output.get(i);if(!old){colorOnly++;output.set(i,{x,y,mag:m,source:"chromatic"})}else output.set(i,{...old,mag:Math.max(old.mag,m),source:"both"})
  }
  return {points:[...output.values()],report:{...gray.report,method:"luminance_plus_chroma",colorOnly,colorSupported,colorCorrected:corrected,colorThreshold:threshold,candidates:output.size,warnings:[...gray.report.warnings.filter(s=>s!=="sem linhas confiáveis"),...(output.size?[]:["sem linhas confiáveis"])]}}
 }
 return {prepare}
})();
if(typeof module!=="undefined")module.exports=MesaColorV4;
