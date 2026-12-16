function run(P){let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
for(let i=1;i<=500;i++){const m=.1+i%31*.1,v=.1+i%21*.1,x=i%17*.1,mu=i%11*.1,velocities=[[x,0,-v],[0,0,0]],input={velocities,masses_kg:[m,2],fixed:[1],dt_s:.01,contacts:[{a:[{i:0,w:1}],b:[{i:1,w:1}],normal:[0,0,1],area_m2:.01,mu}]},r=P.solve(input);
ck('fixed_node',r.accepted&&r.velocities[1].every(x=>x===0));
ck('normal_impulse',r.accepted&&near(r.patches[0].normalImpulse_N_s,m*v)&&near(r.velocities[0][2],0));
ck('friction',r.accepted&&near(r.velocities[0][0],Math.max(0,x-mu*v)));
ck('energy',r.accepted&&r.energyAfter_J<=r.energyBefore_J+1e-12&&input.velocities===velocities&&velocities[0][2]===-v);
}
const base={velocities:[[0,0,0],[0,0,0]],masses_kg:[1,1],fixed:[0,1],dt_s:.01,contacts:[]};
ck('all_fixed_empty',P.solve(base).accepted);
for(const [name,input] of [['moving_pin',{...base,velocities:[[1,0,0],[0,0,0]]}],['invalid_pin',{...base,fixed:[2]}],['immovable_contact',{...base,contacts:[{a:[{i:0,w:1}],b:[{i:1,w:1}],normal:[0,0,1],area_m2:1,mu:0}]}]]){let bad=false;try{P.solve(input)}catch{bad=true}ck(name,bad);}
return {checked,failed,groups};}
const r=run(require('../js/fisica_contato_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
