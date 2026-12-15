"use strict";
// Núcleo experimental: correção local de ruído, diagnóstico e homografia planar.
const MesaFotoV1=(function makePhotoCore(){
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function prepare(rgba,w,h){
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<3||h<3||w*h>2000000||rgba.length!==4*w*h)throw Error("Imagem inválida ou acima do limite de análise");
  const n=w*h,g=new Float32Array(n),hist=new Uint32Array(256);let dark=0,light=0;
  for(let i=0;i<n;i++){const a=rgba[4*i+3]/255,v=Math.round((.2126*rgba[4*i]+.7152*rgba[4*i+1]+.0722*rgba[4*i+2])*a+255*(1-a));g[i]=v;hist[v]++;dark+=v<=5;light+=v>=250}
  const quant=p=>{let s=0;for(let k=0;k<256;k++){s+=hist[k];if(s>=n*p)return k}return 255};
  const span=quant(.95)-quant(.05),clean=g.slice();let corrected=0;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=y*w+x;const a=[g[i-1],g[i+1],g[i-w],g[i+w],g[i-w-1],g[i-w+1],g[i+w-1],g[i+w+1]].sort((a,b)=>a-b);if(a[6]-a[1]<22&&Math.abs(g[i]-(a[3]+a[4])/2)>48){clean[i]=(a[3]+a[4])/2;corrected++}}
  const grads=new Float32Array(n),gh=new Uint32Array(361);let count=0;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=y*w+x;let m=Math.hypot(clean[i+1]-clean[i-1],clean[i+w]-clean[i-w]);grads[i]=m;gh[Math.min(360,Math.round(m))]++;count++}
  let k=0,t=0;for(;k<gh.length;k++){t+=gh[k];if(t>=count*.75)break}
  const threshold=clamp(k*2.6+8,12,100),points=[];
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let mag=grads[y*w+x];if(mag>=threshold)points.push({x,y,mag})}
  const warnings=[];if(span<22)warnings.push("baixo contraste global");if(dark/n>.35)warnings.push("muitos pixels escuros");if(light/n>.35)warnings.push("muitos pixels claros");if(corrected/n>.02)warnings.push("ruído impulsivo elevado");if(points.length===0)warnings.push("sem linhas confiáveis");
  return {points,report:{width:w,height:h,contrast:span,darkFraction:dark/n,lightFraction:light/n,corrected,threshold,candidates:points.length,warnings}};
 }
 function cross(a,b,c){return(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)}
 function homography(from,to){
  if(![from,to].every(q=>Array.isArray(q)&&q.length===4&&q.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y))))throw Error("Quatro cantos finitos obrigatórios");
  for(const q of [from,to]){let c=q.map((p,i)=>cross(p,q[(i+1)%4],q[(i+2)%4]));if(c.some(x=>Math.abs(x)<1e-8)||!c.every(x=>Math.sign(x)===Math.sign(c[0])))throw Error("Quadrilátero degenerado, côncavo ou cruzado")}
  const a=[];for(let i=0;i<4;i++){const{x,y}=from[i],{x:u,y:v}=to[i];a.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v])}
  for(let j=0;j<8;j++){let k=j;for(let i=j+1;i<8;i++)if(Math.abs(a[i][j])>Math.abs(a[k][j]))k=i;[a[j],a[k]]=[a[k],a[j]];let p=a[j][j];if(Math.abs(p)<1e-10)throw Error("Perspectiva singular");for(let l=j;l<9;l++)a[j][l]/=p;for(let i=0;i<8;i++)if(i!==j){let v=a[i][j];for(let l=j;l<9;l++)a[i][l]-=v*a[j][l]}}
  const H=a.map(x=>x[8]);H.push(1);if(!H.every(Number.isFinite))throw Error("Perspectiva inválida");return H
 }
 function project(H,p){const d=H[6]*p.x+H[7]*p.y+H[8];if(Math.abs(d)<1e-10)throw Error("Ponto no infinito");return{x:(H[0]*p.x+H[1]*p.y+H[2])/d,y:(H[3]*p.x+H[4]*p.y+H[5])/d}}
 function warp(rgba,w,h,corners,ow,oh){
  if(![w,h,ow,oh].every(x=>Number.isSafeInteger(x)&&x>=2)||ow*oh>2000000||w*h>16000000||rgba.length!==w*h*4)throw Error("Dimensões inválidas");
  if(corners.some(p=>p.x<0||p.x>w-1||p.y<0||p.y>h-1))throw Error("Cantos fora da foto");
  const dest=[{x:0,y:0},{x:ow-1,y:0},{x:ow-1,y:oh-1},{x:0,y:oh-1}],H=homography(dest,corners),out=new Uint8ClampedArray(ow*oh*4);
  for(let y=0;y<oh;y++)for(let x=0;x<ow;x++){const p=project(H,{x,y}),sx=clamp(p.x,0,w-1),sy=clamp(p.y,0,h-1),i=Math.floor(sx),j=Math.floor(sy),ii=Math.min(i+1,w-1),jj=Math.min(j+1,h-1),u=sx-i,v=sy-j;for(let c=0;c<4;c++)out[4*(y*ow+x)+c]=(1-v)*((1-u)*rgba[4*(j*w+i)+c]+u*rgba[4*(j*w+ii)+c])+v*((1-u)*rgba[4*(jj*w+i)+c]+u*rgba[4*(jj*w+ii)+c])}
  return out
 }
 return {prepare,homography,project,warp}
})();
if(typeof module!=="undefined") module.exports=MesaFotoV1;
