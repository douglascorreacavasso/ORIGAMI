/* R16: exact normal offsets of individual shell faces for diagnostic rendering.
 * Independent prisms, NOT a welded shell, not collision geometry. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,K=N?require('./fisica_casca_v1.js'):root.fisicaCascaV1;
const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,s)=>a.map(x=>x*s),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a);
function build(sheet,{exaggeration=1}={}){
 if(!Number.isFinite(exaggeration)||exaggeration<1||exaggeration>100||!Array.isArray(sheet?.faces)||sheet.faces.length>10000)throw RangeError('invalid display geometry options');
 const r=K.evaluate(sheet);if(!r.accepted)return r;
 const vertices=[],triangles=[],prisms=[];
 for(let i=0;i<sheet.faces.length;i++){
  const P=sheet.faces[i].map(j=>sheet.positions[j]),n=cross(sub(P[1],P[0]),sub(P[2],P[0])),area=norm(n)/2,t=r.elements[i].thickness_m,offset=mul(n,t*exaggeration/(4*area)),base=vertices.length;
  if(!(area>0)||!offset.every(Number.isFinite))return {accepted:false,reason:'degenerate_face',face:i};
  vertices.push(...P.map(p=>sub(p,offset)),...P.map(p=>add(p,offset)));
  const local=[[2,1,0],[3,4,5],[0,1,4],[0,4,3],[1,2,5],[1,5,4],[2,0,3],[2,3,5]];
  triangles.push(...local.map(f=>f.map(j=>base+j)));
  prisms.push({face:i,vertexStart:base,triangleStart:triangles.length-8,thickness_m:t,displayThickness_m:t*exaggeration,area_m2:area,physicalPrismVolume_m3:area*t});
 }
 if(!vertices.flat().every(Number.isFinite))return {accepted:false,reason:'numeric_range'};
 return {accepted:true,vertices,triangles,prisms,exaggeration,scope:'independent face prisms for visualization only; overlaps or gaps at hinges are not welded or certified'};
}
const api={build};if(N)module.exports=api;else root.fisicaEspessuraVisualV1=api;
})(typeof window!=='undefined'?window:this);
