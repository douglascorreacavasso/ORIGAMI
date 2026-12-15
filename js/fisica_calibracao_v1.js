/* R5: measured rectangular RH/temperature grid and through-thickness loading curve.
 * Interpolates supplied data only, no material defaults or extrapolation. */
(function(root){'use strict';
const pos=x=>Number.isFinite(x)&&x>0;
function interval(a,x){
 if(!Array.isArray(a)||a.length<2||!Array.from(a).every(Number.isFinite)||a.some((v,i)=>i>0&&v<=a[i-1])||!Number.isFinite(x))throw RangeError('invalid axis');
 if(x<a[0]||x>a.at(-1))return null;
 const j=a.findIndex(v=>v>=x),i=Math.max(0,j-1),k=Math.max(1,j);
 return [i,k,(x-a[i])/(a[k]-a[i])];
}
function environment({rh_percent,temperature_C,grid},{rh,temperature}){
 const a=interval(rh_percent,rh),b=interval(temperature_C,temperature);
 if(rh_percent.some(x=>x<0||x>100)||temperature_C.some(x=>x<=-273.15))throw RangeError('physical axis');
 const keys=['espessura_m','E_MD_Pa','E_CD_Pa','G_MDCD_Pa','crushLimit_Pa'];
 if(!Array.isArray(grid)||grid.length!==rh_percent.length||!Array.from(grid).every(row=>Array.isArray(row)&&row.length===temperature_C.length&&Array.from(row).every(p=>p&&keys.every(k=>pos(p[k])))))throw RangeError('incomplete measured grid');
 if(!a||!b)return {status:'outside_calibration',properties:null};
 const [i,j,u]=a,[k,l,v]=b,properties={};
 for(const key of keys)properties[key]=(1-u)*((1-v)*grid[i][k][key]+v*grid[i][l][key])+u*((1-v)*grid[j][k][key]+v*grid[j][l][key]);
 if(!keys.every(k=>pos(properties[k])))throw RangeError('numeric range');
 return {status:'interpolated',properties,scope:'bilinear interpolation of supplied data; not hygroscopic dynamics or uncertainty model'};
}
function compression({initialThickness_m,points,pressure_Pa}){
 if(!pos(initialThickness_m)||!Number.isFinite(pressure_Pa)||pressure_Pa<0||!Array.isArray(points)||points.length<2)throw RangeError('invalid compression input');
 const a=Array.from(points,p=>p.pressure_Pa),e=Array.from(points,p=>p.compressiveStrain);
 if(a[0]!==0||e[0]!==0||!e.every((x,i)=>Number.isFinite(x)&&x>=0&&x<1&&(i===0||x>=e[i-1])))throw RangeError('invalid measured loading curve');
 const range=interval(a,pressure_Pa);if(!range)return {status:'outside_calibration',thickness_m:null,strain:null};
 const [i,j,u]=range,strain=(1-u)*e[i]+u*e[j],thickness=initialThickness_m*(1-strain);
 if(!pos(thickness))throw RangeError('invalid compressed thickness');
 return {status:'interpolated_loading',thickness_m:thickness,strain,scope:'monotone loading branch only; no unloading, creep, irreversible crush or changing contact area'};
}
const api={environment,compression};if(typeof module==='object'&&module.exports)module.exports=api;else root.fisicaCalibracaoV1=api;
})(typeof window!=='undefined'?window:this);
