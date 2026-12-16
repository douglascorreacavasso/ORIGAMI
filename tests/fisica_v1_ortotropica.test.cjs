function run(P){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const close=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
 const throws=f=>{try{f();return false}catch{return true}};
 const base={gramatura_g_m2:80,espessura_m:1e-4,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:.8e9,nu_MDCD:.25};
 ck('MD',close(P.response(base).E_direction_Pa,4e9));ck('CD',close(P.response(base,{angle_rad:Math.PI/2}).E_direction_Pa,2e9));
 for(let i=1;i<=2500;i++){
 const E=(1+i%7)*1e9,nu=.1+(i%30)/100,t=(40+i%300)*1e-6,a=i*.013,e=[.0001*(i%13-6),.0001*(i%17-8),.0001*(i%19-9)],k=[.01*(i%7-3),.01*(i%5-2),.01*(i%11-5)];
 const iso={...base,E_MD_Pa:E,E_CD_Pa:E,G_MDCD_Pa:E/(2*(1+nu)),nu_MDCD:nu,espessura_m:t};
 const r=P.response(iso,{angle_rad:a,strain:e,curvature:k}),q=P.response(iso,{strain:e,curvature:k});
 ck('isotropic_rotation',r.stress_Pa.every((x,j)=>close(x,q.stress_Pa[j]))&&r.moments_N.every((x,j)=>close(x,q.moments_N[j]))&&close(r.E_direction_Pa,E));
 const an={...base,espessura_m:t},z=P.response(an,{angle_rad:a,strain:e,curvature:k}),p=P.response(an,{angle_rad:a+Math.PI,strain:e,curvature:k});
 ck('periodicity',z.stress_Pa.every((x,j)=>close(x,p.stress_Pa[j]))&&close(z.energy_J_m2,p.energy_J_m2));
 ck('positive_energy',z.energy_J_m2>=0&&z.material.nu21===.125);
 const doubled=P.material({...an,espessura_m:2*t});ck('cubic_bending',doubled.D.every((x,j)=>close(x,8*z.material.D[j])));
 // Independent directional strain compliance: apply global uniaxial stress through local compliance.
 const c=Math.cos(a),s=Math.sin(a),S11=1/an.E_MD_Pa,S22=1/an.E_CD_Pa,S12=-an.nu_MDCD/an.E_MD_Pa,S66=1/an.G_MDCD_Pa;
 const ex=(S11*c*c+S12*s*s)*c*c+(S12*c*c+S22*s*s)*s*s+S66*c*c*s*s;
 ck('directional_compliance',close(z.E_direction_Pa,1/ex));
 }
 for(const x of [{E_MD_Pa:0},{G_MDCD_Pa:NaN},{nu_MDCD:2},{espessura_m:Infinity}])ck('invalid_material',throws(()=>P.material({...base,...x})));
 ck('sparse_vector',throws(()=>P.response(base,{strain:[,0,0]})));
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_ortotropica_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
