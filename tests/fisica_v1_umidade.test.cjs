function run(P){let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};const near=(a,b)=>Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(a),Math.abs(b));
for(let i=1;i<=1600;i++){
 const p={referenceMoisture:.05,moistureTime_s:30+i%23,alpha_MD:.1,alpha_CD:.4,creepCompliance_MD_Pa_inv:1e-9,creepCompliance_CD_Pa_inv:2e-9,creepTime_MD_s:15+i%13,creepTime_CD_s:35+i%17,instantCompliance_MD_Pa_inv:1e-9,instantCompliance_CD_Pa_inv:2e-9,maxAbsStrain:.2},s=P.initial(p),dt=.01+i/10,equilibriumMoisture=.12,stress_MD_Pa=1e6,stress_CD_Pa=2e6,arg={dt_s:dt,equilibriumMoisture,stress_MD_Pa,stress_CD_Pa};
 const r=P.advance(p,s,arg),expected=.12+(.05-.12)*Math.exp(-dt/p.moistureTime_s);
 ck('moisture_exact',r.accepted&&near(r.state.moisture,expected)&&r.state.moisture>=.05&&r.state.moisture<=.12);
 ck('anisotropy',r.accepted&&near(r.hygroscopicStrain[1],4*r.hygroscopicStrain[0])&&near(r.freeLengthFactors[0],1+r.totalStrain[0]));
 ck('creep_exact',r.accepted&&near(r.state.creep_MD,.001*(1-Math.exp(-dt/p.creepTime_MD_s)))&&near(r.state.creep_CD,.004*(1-Math.exp(-dt/p.creepTime_CD_s))));
 const h=P.advance(p,s,{...arg,dt_s:dt/2}),two=P.advance(p,h.state,{...arg,dt_s:dt/2});
 ck('time_partition',two.accepted&&near(two.state.moisture,r.state.moisture)&&near(two.state.creep_MD,r.state.creep_MD)&&near(two.state.creep_CD,r.state.creep_CD));
 const unload=P.advance(p,r.state,{dt_s:dt,equilibriumMoisture:.05});
 ck('recovery',unload.accepted&&unload.state.moisture<=r.state.moisture&&unload.state.creep_MD<r.state.creep_MD&&unload.instantElasticStrain.every(x=>x===0));
 const bad=P.advance(p,r.state,{...arg,stress_MD_Pa:1e12});ck('rollback',!bad.accepted&&bad.state===r.state);
}
return {checked,failed,groups};}
const r=run(require('../js/fisica_umidade_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
