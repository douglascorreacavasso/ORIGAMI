/* R8: constant-strain triangular membrane in 3D, orthotropic St Venant–Kirchhoff.
 * Reference UV in meters, Green strain (engineering shear), second Piola stress.
 * Small material strains, arbitrary rigid rotation; no bending or shell time integration. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,F=N?require('./folha_v08.js'):root.folhaV08,O=N?require('./fisica_ortotropica_v1.js'):root.fisicaOrtotropicaV1;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k);
const vec=(p,n)=>Array.isArray(p)&&p.length===n&&Array.from(p).every(Number.isFinite);
function evaluate({uv,faces,positions,material,angle_rad=0,faceAngles_rad=null,faceEigenstrains=null,faceThickness_m=null,maxPrincipalStrain=.01}){
 if(!Array.isArray(uv)||!Array.from(uv).every(p=>vec(p,2))||!Array.isArray(faces)||!Array.from(faces).every(f=>Array.isArray(f)&&f.length===3&&new Set(f).size===3&&Array.from(f).every(i=>Number.isInteger(i)&&i>=0&&i<uv.length))||!Array.isArray(positions)||positions.length!==uv.length||!Array.from(positions).every(p=>vec(p,3))||!Number.isFinite(angle_rad)||!Number.isFinite(maxPrincipalStrain)||maxPrincipalStrain<=0||maxPrincipalStrain>.05||faceAngles_rad!==null&&(!Array.isArray(faceAngles_rad)||faceAngles_rad.length!==faces.length||!Array.from(faceAngles_rad).every(Number.isFinite)))throw RangeError('invalid membrane inputs');
 if(faceEigenstrains!==null&&(!Array.isArray(faceEigenstrains)||faceEigenstrains.length!==faces.length||!Array.from(faceEigenstrains).every(x=>vec(x,3)&&Math.max(...x.map(Math.abs))<=.05)))throw RangeError('invalid eigenstrain field');
 if(faceThickness_m!==null&&(!Array.isArray(faceThickness_m)||faceThickness_m.length!==faces.length||!Array.from(faceThickness_m).every(t=>Number.isFinite(t)&&t>0&&t<=material.espessura_m)))throw RangeError('invalid local thickness');
 const S=F.create(uv,faces);if(!S.report.ok)throw RangeError('invalid sheet topology');
 const m=O.material(material),forces=uv.map(()=>[0,0,0]),mass=uv.map(()=>0),elements=[];
 let totalEnergy=0,maxStrain=0;
 for(let k=0;k<faces.length;k++){
  const f=faces[k],[a,b,c]=f.map(i=>uv[i]),u=sub(b,a),v=sub(c,a),det=u[0]*v[1]-u[1]*v[0],area=Math.abs(det)/2;
  const gradients=[null,[v[1]/det,-v[0]/det],[-u[1]/det,u[0]/det]];gradients[0]=mul(add(gradients[1],gradients[2]),-1);
  const [p,q,r]=f.map(i=>positions[i]),d=sub(q,p),e=sub(r,p),A=add(mul(d,gradients[1][0]),mul(e,gradients[2][0])),B=add(mul(d,gradients[1][1]),mul(e,gradients[2][1]));
  // Suppress cancellation at the exact rigid metric at machine precision only.
  // Physical strain above 8 epsilon is retained; this is not a user-adjustable tolerance.
  const strain=[.5*(dot(A,A)-1),.5*(dot(B,B)-1),dot(A,B)].map(x=>Math.abs(x)<=8*Number.EPSILON?0:x);
  const mean=(strain[0]+strain[1])/2,rad=Math.hypot((strain[0]-strain[1])/2,strain[2]/2),principal=[mean+rad,mean-rad],peak=Math.max(...principal.map(Math.abs));
  if(!Number.isFinite(peak)||peak>maxPrincipalStrain)return {accepted:false,reason:'outside_strain_range',face:k,principalStrains:principal};
  // Additive prescribed Green eigenstrain in the reference UV frame.
  const eigenstrain=faceEigenstrains?.[k]??[0,0,0],elasticStrain=strain.map((x,i)=>x-eigenstrain[i]);
  const em=(elasticStrain[0]+elasticStrain[1])/2,er=Math.hypot((elasticStrain[0]-elasticStrain[1])/2,elasticStrain[2]/2);
  if(Math.max(Math.abs(em+er),Math.abs(em-er))>maxPrincipalStrain)return {accepted:false,reason:'outside_elastic_strain_range',face:k};
  const localThickness=faceThickness_m?.[k]??material.espessura_m;
  const result=O.response({...material,espessura_m:localThickness},{angle_rad:faceAngles_rad?.[k]??angle_rad,strain:elasticStrain});
  const [sx,sy,sh]=result.membrane_N_m,firstX=add(mul(A,sx),mul(B,sh)),firstY=add(mul(A,sh),mul(B,sy)),energy=area*result.energy_J_m2;
  const stress=result.stress_Pa,avg=(stress[0]+stress[1])/2,range=Math.hypot((stress[0]-stress[1])/2,stress[2]);
  const principalStress=[avg+range,avg-range];
  for(let j=0;j<3;j++){const g=gradients[j],i=f[j];forces[i]=add(forces[i],mul(add(mul(firstX,g[0]),mul(firstY,g[1])),-area));mass[i]+=area*m.massArea/3;}
  totalEnergy+=energy;maxStrain=Math.max(maxStrain,peak);
  if(!Number.isFinite(totalEnergy)||!principalStress.every(Number.isFinite)||!forces.every(p=>vec(p,3)))return {accepted:false,reason:'numeric_range',face:k};
  elements.push({face:k,area_m2:area,thickness_m:localThickness,strain,eigenstrain:eigenstrain.slice(),elasticStrain,principalStrains:principal,secondPiolaStress_Pa:stress,principalSecondPiolaStress_Pa:principalStress,energy_J:energy});
 }
 if(!mass.every(x=>Number.isFinite(x)&&x>0))return {accepted:false,reason:'numeric_range'};
 return {accepted:true,elements,nodalInternalForces_N:forces,nodalMasses_kg:mass,totalEnergy_J:totalEnergy,maxPrincipalStrain:maxStrain,scope:'orthotropic membrane, not bending or failure; nodal forces are negative energy gradient; not coupled to rigid origami constraints'};
}
const api={evaluate};if(N)module.exports=api;else root.fisicaMembranaV1=api;
})(typeof window!=='undefined'?window:this);
