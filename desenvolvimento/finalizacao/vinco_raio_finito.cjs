'use strict';
function crease(spec){
 const {width,angle,thickness}=spec;
 if(!Number.isFinite(width)||width<=0||!Number.isFinite(angle)||Math.abs(angle)>Math.PI||!Number.isFinite(thickness)||thickness<=0)throw Error('invalid crease parameters');
 const a=Math.abs(angle),k=angle/width,radius=a===0?Infinity:width/a;
 if(radius<=thickness/2)throw Error('inner radius must remain positive');
 // Material u along cross-section, v along crease. Neutral surface is parametrized by arc length.
 function map(u,v,offset=0){
  if(![u,v,offset].every(Number.isFinite)||Math.abs(offset)>thickness/2)throw Error('invalid material coordinate');
  if(angle===0||u<=0)return [u,v,offset];
  const s=Math.min(u,width),phi=k*s;
  // Stable evaluation near zero curvature; 1-cos(phi)=2*sin(phi/2)^2.
  const sinc=Math.abs(phi)<1e-7?1-phi*phi/6:Math.sin(phi)/phi;
  const x=s*sinc, z=2*Math.sin(phi/2)**2/k;
  const tail=Math.max(0,u-width),c=Math.cos(phi),sn=Math.sin(phi);
  return [x+tail*c-offset*sn,v,z+tail*sn+offset*c];
 }
 function tangent(u){
  if(!Number.isFinite(u))throw Error('invalid material coordinate');
  const p=k*Math.max(0,Math.min(width,u));return [Math.cos(p),0,Math.sin(p)];
 }
 return {map,tangent,radius,innerRadius:radius-thickness/2,scope:'single cylindrical crease; no global layer contact solver'};
}
module.exports={crease};
