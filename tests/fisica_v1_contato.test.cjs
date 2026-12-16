function run(P){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
 const contact=(a,b,mu=0)=>({a:[{i:a,w:1}],b:[{i:b,w:1}],normal:[0,0,1],area_m2:.01,mu,crushLimit_Pa:100});
 for(let i=1;i<=1500;i++){
 const a=.1+i%31/10,b=.2+i%23/10,s=.1+i%17/10,x=i%19/10,mu=i%11/10,velocities=[[x,0,-s],[0,0,0]],masses_kg=[a,b],dt_s=.02;
 const r=P.solve({velocities,masses_kg,dt_s,contacts:[contact(0,1,mu)]}),j=s/(1/a+1/b),jt=Math.min(x/(1/a+1/b),mu*j);
 ck('normal',r.accepted&&near(r.patches[0].normalImpulse_N_s,j)&&near(r.velocities[0][2],r.velocities[1][2]));
 ck('friction',r.accepted&&near(r.patches[0].tangentImpulse_N_s[0],-jt)&&near(r.velocities[0][0]-r.velocities[1][0],x-jt*(1/a+1/b)));
 ck('momentum',r.accepted&&[0,1,2].every(k=>near(a*r.velocities[0][k]+b*r.velocities[1][k],a*velocities[0][k]+b*velocities[1][k])));
 ck('energy_pressure',r.accepted&&r.energyAfter_J<=r.energyBefore_J+1e-10&&near(r.patches[0].averagePressure_Pa,j/dt_s/.01));
 }
 const stack={velocities:[[0,0,-1],[0,0,0],[0,0,1]],masses_kg:[1,1,1],contacts:[contact(0,1),contact(1,2)],dt_s:.01};
 const s=P.solve(stack);ck('coupled_stack',s.accepted&&s.velocities.every(x=>near(x[2],0)));
 const f=P.solve({...stack,iterations:1});ck('rollback',!f.accepted&&f.velocities===stack.velocities&&f.patches.length===0);
 const q=P.solve({velocities:[[0,0,-1],[0,0,-1],[0,0,0],[0,0,0]],masses_kg:[1,1,1,1],dt_s:.01,contacts:[{...contact(0,2),a:[{i:0,w:.5},{i:1,w:.5}],b:[{i:2,w:.5},{i:3,w:.5}]}]});
 ck('distributed',q.accepted&&q.velocities.every(x=>near(x[2],-.5))&&near(q.patches[0].normalImpulse_N_s,1)&&q.patches[0].crushScreen==='limit_reached');
 const separating=P.solve({...stack,velocities:[[0,0,1],[0,0,0],[0,0,-1]]});ck('no_attraction',separating.accepted&&separating.patches.every(p=>p.normalImpulse_N_s===0));
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_contato_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
