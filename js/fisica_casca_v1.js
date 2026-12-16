/* R9: signed dihedral elastic hinges combined with R8 membrane.
 * Scalar bending rigidity supplied in N*m; no calibrated plasticity or shell time dynamics. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,F=N?require('./folha_v08.js'):root.folhaV08,M=N?require('./fisica_membrana_v1.js'):root.fisicaMembranaV1,O=N?require('./fisica_ortotropica_v1.js'):root.fisicaOrtotropicaV1;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a);
const key=(a,b)=>a<b?a+':'+b:b+':'+a,positive=x=>Number.isFinite(x)&&x>0;
function hinges(S,input){
 const {bendingModel='scalar',bendingRigidity_N_m:rigidity,restAngles_rad:restAngles={},angle_rad=0,faceAngles_rad=null,faceThickness_m=null}=input;
 if(!S.report.ok||!['scalar','orthotropic'].includes(bendingModel)||(bendingModel==='scalar'&&!positive(rigidity))||!restAngles||typeof restAngles!=='object'||Array.isArray(restAngles))throw RangeError('invalid bending data');
 const map=new Map(),D=bendingModel==='orthotropic'?O.material(input.material).D:null;
 for(const [face,f] of S.F.entries())for(let j=0;j<3;j++){const a=f[j],b=f[(j+1)%3],c=f[(j+2)%3],k=key(a,b);if(!map.has(k))map.set(k,[]);map.get(k).push({a,b,c,face});}
 const result=[];
 for(const [k,v] of map)if(v.length===2){
  const {a,b,c}=v[0],d=v[1].c,L=norm(sub(S.uv[b],S.uv[a])),u=sub(S.uv[b],S.uv[a]),height=i=>{const p=sub(S.uv[i],S.uv[a]);return Math.abs(u[0]*p[1]-u[1]*p[0])/L;},dual=(height(c)+height(d))/3;
  let effectiveRigidity=rigidity;
  const thicknessScale=face=>((faceThickness_m?.[face]??input.material.espessura_m)/input.material.espessura_m)**3;
  if(D||faceThickness_m!==null){
   // Pure cylindrical curvature normal to the crease in the reference material.
   const theta=Math.atan2(u[0],-u[1]),directional=face=>{
    const a=theta-(faceAngles_rad?.[face]??angle_rad),c=Math.cos(a),s=Math.sin(a),cc=c*c,ss=s*s;
    return thicknessScale(face)*(D?D[0]*cc*cc+2*(D[1]+2*D[3])*cc*ss+D[2]*ss*ss:rigidity);
   };
   const d1=directional(v[0].face),d2=directional(v[1].face),h1=height(c),h2=height(d);
   if(!positive(d1)||!positive(d2))throw RangeError('invalid directional rigidity');
   effectiveRigidity=(h1+h2)/(h1/d1+h2/d2);
  }
  const stiffness=effectiveRigidity*L/dual,rest=Object.hasOwn(restAngles,k)?restAngles[k]:0;
  if(!positive(stiffness)||!Number.isFinite(rest)||Math.abs(rest)>=Math.PI)throw RangeError('invalid hinge stiffness or rest angle');
  result.push({key:k,ids:[a,b,c,d],stiffness_N_m_rad:stiffness,bendingRigidity_N_m:effectiveRigidity,restAngle_rad:rest});
 }
 if(Object.keys(restAngles).some(k=>!result.some(h=>h.key===k)))throw RangeError('rest angle on nonexistent interior edge');
 return result;
}
function dihedral(P){
 const [a,b,c,d]=P,e=sub(b,a),u=sub(c,a),v=sub(d,a),L=norm(e),n=cross(e,u),m=cross(v,e),ln=norm(n),lm=norm(m);
 if(![L,ln,lm].every(positive)||ln<=1e-12*L*norm(u)||lm<=1e-12*L*norm(v))throw RangeError('degenerate hinge');
 const E=mul(e,1/L),A=mul(n,1/ln),B=mul(m,1/lm),x=dot(A,B),y=dot(E,cross(A,B)),theta=Math.atan2(y,x),den=x*x+y*y;
 if(!positive(den)||Math.abs(theta)>=Math.PI-1e-7)throw RangeError('ambiguous dihedral branch');
 const unitDerivative=(h,dh,l)=>mul(sub(dh,mul(h,dot(h,dh))),1/l),gradient=[];
 for(let i=0;i<4;i++){let g=[];for(let k=0;k<3;k++){
  const basis=j=>[0,1,2].map(t=>i===j&&k===t?1:0),da=basis(0),db=basis(1),dc=basis(2),dd=basis(3),de=sub(db,da),du=sub(dc,da),dv=sub(dd,da);
  const dE=unitDerivative(E,de,L),dA=unitDerivative(A,add(cross(de,u),cross(e,du)),ln),dB=unitDerivative(B,add(cross(dv,e),cross(v,de)),lm);
  const dx=dot(dA,B)+dot(A,dB),dy=dot(dE,cross(A,B))+dot(E,add(cross(dA,B),cross(A,dB)));
  g.push((x*dy-y*dx)/den);
 }gradient.push(g);}
 if(!gradient.flat().every(Number.isFinite))throw RangeError('numeric hinge gradient');
 return {theta,gradient};
}
function evaluate(input){
 const mem=M.evaluate(input);if(!mem.accepted)return mem;
 const S=F.create(input.uv,input.faces),hs=hinges(S,input),forces=mem.nodalInternalForces_N.map(v=>v.slice()),details=[];
 let bendingEnergy_J=0;
 for(const h of hs){
  let q;try{q=dihedral(h.ids.map(i=>input.positions[i]));}catch(e){return {accepted:false,reason:'invalid_dihedral',edge:h.key};}
  const delta=q.theta-h.restAngle_rad;
  if(Math.abs(delta)>=Math.PI-1e-7)return {accepted:false,reason:'angular_branch',edge:h.key};
  const moment=h.stiffness_N_m_rad*delta,energy=.5*moment*delta;
  bendingEnergy_J+=energy;
  for(let j=0;j<4;j++)forces[h.ids[j]]=add(forces[h.ids[j]],mul(q.gradient[j],-moment));
  details.push({...h,angle_rad:q.theta,moment_N_m:moment,energy_J:energy});
 }
 const totalEnergy_J=mem.totalEnergy_J+bendingEnergy_J;
 if(!Number.isFinite(totalEnergy_J)||!forces.flat().every(Number.isFinite))return {accepted:false,reason:'numeric_range'};
 return {...mem,nodalInternalForces_N:forces,membraneEnergy_J:mem.totalEnergy_J,bendingEnergy_J,totalEnergy_J,hinges:details,scope:'elastic membrane plus scalar or directional dihedral bending; no automatic crease plasticity or fracture'};
}
const api={evaluate};if(N)module.exports=api;else root.fisicaCascaV1=api;
})(typeof window!=='undefined'?window:this);
