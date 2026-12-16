/* R13: one-way mapping of moisture and permanent creep to membrane eigenstrain;
 * staggered explicit creep at a fixed geometry, then shell forces with updated history.
 * Reference mass unchanged, no moisture mass or bending swelling coupling. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,K=N?require('./fisica_casca_v1.js'):root.fisicaCascaV1,D=N?require('./fisica_difusao_v1.js'):root.fisicaDifusaoV1;
const finite=Number.isFinite,frac=x=>finite(x)&&x>=0&&x<1,nn=x=>finite(x)&&x>=0;
function eigenstrains(sheet,moisture,histories,{referenceMoisture,alpha_MD,alpha_CD}){
 if(!Array.isArray(sheet.faces)||!Array.isArray(moisture)||moisture.length!==sheet.faces.length||!Array.from(moisture).every(frac)||!Array.isArray(histories)||histories.length!==moisture.length||!frac(referenceMoisture)||![alpha_MD,alpha_CD].every(nn))throw RangeError('invalid hygro-mechanical field');
 return moisture.map((u,i)=>{
  const p=histories[i]?.permanentStrain;if(!Array.isArray(p)||p.length!==2||!Array.from(p).every(finite))throw RangeError('invalid permanent strain');
  const a=alpha_MD*(u-referenceMoisture)+p[0],b=alpha_CD*(u-referenceMoisture)+p[1],theta=sheet.faceAngles_rad?.[i]??sheet.angle_rad??0,c=Math.cos(theta),s=Math.sin(theta);
  // Green strain of stress-free principal length factors 1+a and 1+b.
  if(![a,b,theta].every(finite)||Math.max(Math.abs(a),Math.abs(b))>.04)throw RangeError('eigenstrain outside calibrated small-strain range');
  const A=a+.5*a*a,B=b+.5*b*b;
  return [A*c*c+B*s*s,A*s*s+B*c*c,2*(A-B)*c*s];
 });
}
function sample(sheet,grid,field,{origin_m=[0,0]}={}){
 D.initial(grid,field.moisture); // validate dimensions and field
 if(!Array.isArray(origin_m)||origin_m.length!==2||!Array.from(origin_m).every(finite))throw RangeError('invalid grid origin');
 // Piecewise constant cell field sampled at reference face centroid, not area average.
 return sheet.faces.map(f=>{
  const x=f.reduce((s,i)=>s+sheet.uv[i][0]/3,0),y=f.reduce((s,i)=>s+sheet.uv[i][1]/3,0);
  const i=Math.floor((x-origin_m[0])/grid.dx_m),j=Math.floor((y-origin_m[1])/grid.dy_m);
  if(i<0||i>=grid.nx||j<0||j>=grid.ny)throw RangeError('face centroid outside moisture grid');
  return field.moisture[j*grid.nx+i];
 });
}
function evaluate(sheet,moisture,histories,p){return K.evaluate({...sheet,faceEigenstrains:eigenstrains(sheet,moisture,histories,p)});}
function advance({sheet,grid,field,histories,swelling,creepParameters,dt_s,diffusionOptions={},mapping={}}){
 const reject=(reason,extra={})=>({accepted:false,reason,sheet,field,histories,...extra});
 if(sheet.faceEigenstrains!=null){
  const expected=eigenstrains(sheet,sample(sheet,grid,field,mapping),histories,swelling);
  if(!Array.isArray(sheet.faceEigenstrains)||sheet.faceEigenstrains.length!==expected.length||!expected.every((a,i)=>Array.isArray(sheet.faceEigenstrains[i])&&a.every((v,k)=>Math.abs(v-sheet.faceEigenstrains[i][k])<=1e-12)))return reject('history_eigenstrain_mismatch');
 }
 const diff=D.diffuse(grid,field,{...diffusionOptions,dt_s});if(!diff.accepted)return reject(diff.reason);
 const moisture=sample(sheet,grid,diff.state,mapping),before=evaluate(sheet,moisture,histories,swelling);if(!before.accepted)return reject(before.reason);
 const next=[],updates=[];
 for(let i=0;i<sheet.faces.length;i++){
  const [x,y,xy]=before.elements[i].secondPiolaStress_Pa,theta=sheet.faceAngles_rad?.[i]??sheet.angle_rad??0,c=Math.cos(theta),s=Math.sin(theta);
  const stress_Pa=[x*c*c+y*s*s+2*xy*c*s,x*s*s+y*c*c-2*xy*c*s];
  const r=D.creep(creepParameters,histories[i],{dt_s,stress_Pa,moisture:moisture[i]});if(!r.accepted)return reject(r.reason,{face:i});
  next.push(r.state);updates.push(r);
 }
 let after;try{after=evaluate(sheet,moisture,next,swelling);}catch(e){if(e instanceof RangeError)return reject('eigenstrain_limit');throw e;}
 if(!after.accepted)return reject(after.reason);
 // At fixed geometry and moisture, creep must not increase stored elastic energy.
 const dissipated_J=updates.reduce((s,r,i)=>s+r.dissipation_J_m3*before.elements[i].area_m2*before.elements[i].thickness_m,0);
 const decrease=before.totalEnergy_J-after.totalEnergy_J;
 if(!finite(dissipated_J)||decrease< -1e-12||dissipated_J>2*Math.max(0,decrease)+1e-12)return reject('creep_energy_check',{decrease_J:decrease,trialDissipation_J:dissipated_J});
 return {accepted:true,sheet:{...sheet,faceEigenstrains:eigenstrains(sheet,moisture,next,swelling)},field:diff.state,histories:next,moisture,elasticBeforeCreep_J:before.totalEnergy_J,elasticAfterCreep_J:after.totalEnergy_J,trialDissipation_J:dissipated_J,shell:after,diffusion:diff,scope:'staggered fixed-pose creep using old stress; trial work estimate not exact energy balance; moisture work and changing mass excluded'};
}
const api={eigenstrains,sample,evaluate,advance};if(N)module.exports=api;else root.fisicaHigromecanicaV1=api;
})(typeof window!=='undefined'?window:this);
