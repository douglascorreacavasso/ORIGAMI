function run(P){let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1e-12,Math.abs(a),Math.abs(b));
for(let i=1;i<=1800;i++){const t=(50+i%200)*1e-6,E=1e7+i*1e4,Y=1e5+i*10,H=2e6+i*100,p={initialThickness_m:t,elasticModulus_Pa:E,yieldPressure_Pa:Y,hardening_Pa:H,maxStrain:.25},s=P.initial(p);
const e=P.advance(p,s,Y/2),pressure=Y+.05*H,b=P.advance(p,s,pressure),u=P.advance(p,b.state,0),r=P.advance(p,u.state,pressure),more=P.advance(p,r.state,Y+.1*H);
ck('elastic',e.accepted&&e.state.plasticStrain===0&&near(e.strain,Y/2/E));
ck('plastic',b.accepted&&near(b.state.plasticStrain,.05)&&near(b.thickness_m,t*(1-.05-pressure/E)));
ck('unloading',u.accepted&&near(u.thickness_m,.95*t)&&u.elasticEnergy_J_m3===0&&near(u.state.dissipated_J_m3,.05*Y));
ck('reload',r.accepted&&near(r.thickness_m,b.thickness_m)&&r.plasticDissipation_J_m3===0);
ck('dissipation',more.accepted&&near(more.state.dissipated_J_m3,.1*Y)&&near(more.hardeningEnergy_J_m3,.005*H));
const q=P.advance(p,more.state,Y+H);ck('rollback',!q.accepted&&q.state===more.state);
}
const p={initialThickness_m:.0001,elasticModulus_Pa:1e7,yieldPressure_Pa:1e5,hardening_Pa:2e6,maxStrain:.25},s=P.initial(p);
ck('negative',!P.advance(p,s,-1).accepted);ck('nonfinite',!P.advance(p,s,Infinity).accepted);
return {checked,failed,groups};}
const r=run(require('../js/fisica_esmagamento_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
