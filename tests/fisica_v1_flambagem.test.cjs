function run(P,O){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const close=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1e-15,Math.abs(a),Math.abs(b));
 const p={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25};
 for(let i=1;i<=1500;i++){
 const L=.02+(i%70)/100,w=.01+(i%19)/100,t=(50+i%200)*1e-6,q={...p,espessura_m:t},args={length_m:L,width_m:w};
 const c=P.column(q,args),f=P.column(q,{...args,endCondition:'fixed-free'}),z=P.column(q,{...args,endCondition:'fixed-fixed'});
 ck('euler_reference',close(c.criticalLoad_N,Math.PI**2*q.E_MD_Pa*w*t**3/(12*L**2)));
 ck('end_conditions',close(f.criticalLoad_N,c.criticalLoad_N/4)&&close(z.criticalLoad_N,4*c.criticalLoad_N));
 ck('thickness_scaling',close(P.column({...q,espessura_m:2*t},args).criticalLoad_N,8*c.criticalLoad_N));
 const a=.03+(i%40)/100,b=.04+(i%20)/100,r=P.plate(q,{length_MD_m:a,width_CD_m:b});
 const [A,B,D,G]=O.material(q).D;let min=Infinity;
 for(let m=1;m<=32;m++)for(let n=1;n<=8;n++)min=Math.min(min,Math.PI**2*(A*(m/a)**2+2*(B+2*G)*(n/b)**2+D*(n/b)**4/(m/a)**2));
 ck('plate_mode_bruteforce',close(r.critical_N_m,min));
 ck('screen',P.column(q,{...args,compression_N:2*c.criticalLoad_N}).screen==='limit_reached');
 }
 const E=2e9,nu=.3,iso={...p,E_MD_Pa:E,E_CD_Pa:E,G_MDCD_Pa:E/(2*(1+nu)),nu_MDCD:nu};
 const sq=P.plate(iso,{length_MD_m:.1,width_CD_m:.1});ck('square_isotropic',close(sq.critical_N_m,4*Math.PI**2*E*iso.espessura_m**3/(12*(1-nu**2)*.1**2)));
 for(const a of [{length_m:0},{compression_N:-1},{endCondition:'unknown'}]){let ok=false;try{P.column(p,{length_m:.1,width_m:.1,...a})}catch{ok=true}ck('invalid',ok)}
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_flambagem_v1.js'),require('../js/fisica_ortotropica_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
