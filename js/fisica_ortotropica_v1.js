/* R3: orthotropic linear plane-stress sheet, SI; engineering shear strain.
 * Material axes MD/CD, not a nonlinear shell or measured paper profile. */
(function(root){'use strict';
const positive=(x,n)=>{if(!Number.isFinite(x)||x<=0)throw RangeError(n);return x;};
const numbers=(a,n)=>{if(!Array.isArray(a)||a.length!==n||!Array.from(a).every(Number.isFinite))throw RangeError('invalid vector');return a;};
function material({gramatura_g_m2,espessura_m,E_MD_Pa,E_CD_Pa,G_MDCD_Pa,nu_MDCD}){
 const t=positive(espessura_m,'thickness'),E1=positive(E_MD_Pa,'MD modulus'),E2=positive(E_CD_Pa,'CD modulus'),G=positive(G_MDCD_Pa,'shear modulus'),mass=positive(gramatura_g_m2,'grammage')/1000;
 if(!Number.isFinite(nu_MDCD))throw RangeError('Poisson');
 const nu21=nu_MDCD*(E2/E1),den=1-nu_MDCD*nu21;
 positive(den,'unstable reciprocal compliance');
 const Q=[E1/den,nu_MDCD*E2/den,E2/den,G],D=Q.map(q=>q*t**3/12),rho=mass/t;
 if(![...Q,...D,rho,nu21].every(Number.isFinite)||D[0]<=0||D[2]<=0||D[3]<=0||rho<=0)throw RangeError('numeric range');
 return {t,massArea:mass,density:rho,nu21,Q,D};
}
function response(input,{angle_rad=0,strain=[0,0,0],curvature=[0,0,0]}={}){
 const m=material(input);if(!Number.isFinite(angle_rad))throw RangeError('angle');numbers(strain,3);numbers(curvature,3);
 const c=Math.cos(angle_rad),s=Math.sin(angle_rad),cc=c*c,ss=s*s,cs=c*s;
 // Rotate strain and curvature into material axes; conjugate stresses back.
 const toLocal=([x,y,g])=>[cc*x+ss*y+cs*g,ss*x+cc*y-cs*g,2*cs*(y-x)+(cc-ss)*g];
 const toGlobal=([x,y,z])=>[cc*x+ss*y-2*cs*z,ss*x+cc*y+2*cs*z,cs*(x-y)+(cc-ss)*z];
 const apply=([a,b,d,g],[x,y,z])=>[a*x+b*y,b*x+d*y,g*z];
 const e=toLocal(strain),k=toLocal(curvature),localStress=apply(m.Q,e),stress=toGlobal(localStress),moments=toGlobal(apply(m.D,k)),membrane=stress.map(x=>x*m.t);
 const energy=.5*(strain.reduce((a,x,i)=>a+x*membrane[i],0)+curvature.reduce((a,x,i)=>a+x*moments[i],0));
 const directionalCompliance=cc*cc/input.E_MD_Pa+ss*ss/input.E_CD_Pa+cc*ss*(1/input.G_MDCD_Pa-2*input.nu_MDCD/input.E_MD_Pa);
 const E_direction_Pa=1/positive(directionalCompliance,'directional compliance');
 if(![...stress,...moments,...membrane,energy,E_direction_Pa].every(Number.isFinite)||energy<0)throw RangeError('invalid response');
 return {material:m,stress_Pa:stress,membrane_N_m:membrane,moments_N:moments,energy_J_m2:energy,E_direction_Pa,scope:'linear orthotropic plane stress, small strains; no failure prediction'};
}
const api={material,response};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.fisicaOrtotropicaV1=api;
})(typeof window!=='undefined'?window:this);
