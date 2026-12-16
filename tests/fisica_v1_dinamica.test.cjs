function run(D){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};const near=(a,b)=>Math.abs(a-b)<1e-9*Math.max(1,Math.abs(a),Math.abs(b));
 const opts={thickness_m:.001,activationDistance_m:.003,contactArea_m2:.0001,mu:0},faces=[[0,1,2],[3,4,5]];
 for(let i=1;i<=800;i++){const a=i*.071,c=Math.cos(a),s=Math.sin(a),w=.02+(i%17)*.001,z=.0015+(i%13)*.0001,base=[[0,0],[w,0],[0,w]],P=[...base.map(([x,y])=>[c*x-s*y+.1,s*x+c*y-.2,0]),...base.map(([x,y])=>[c*x-s*y+.1,s*x+c*y-.2,z])];
 const r=D.detect(P,faces,opts);ck('parallel_contact',r.ok&&r.contacts.length===3&&r.contacts.every(q=>near(q.distance_m,z)));
 ck('normal_weights',r.ok&&r.contacts.every(q=>near(Math.abs(q.normal[2]),1)&&[q.a,q.b].every(x=>near(x.reduce((a,b)=>a+b.w,0),1))));
 const far=P.map((p,k)=>k<3?p:[p[0],p[1],.01]);ck('far',D.detect(far,faces,opts).contacts.length===0);
 const close=P.map((p,k)=>k<3?p:[p[0],p[1],.0005]);ck('penetration',!D.detect(close,faces,opts).ok);
 }
 const uv=[[0,0],[.1,0],[0,.1]],make=(z,v)=>({uv,faces:[[0,1,2]],positions:uv.map(([x,y])=>[x,y,z]),velocities:uv.map(()=>[0,0,v]),masses_kg:[1,1,1]});
 let sheets=[make(0,1),make(.002,-1)],snap=JSON.stringify(sheets),r=D.advance({sheets,dt_s:.001,proximity:opts});
 ck('coupled_contact',r.accepted&&r.detected.contacts.length===3&&r.sheets.every(s=>s.velocities.every(v=>near(v[2],0)))&&r.audit.ok&&r.metrics.every(m=>m.ok));
 ck('preserved_input',JSON.stringify(sheets)===snap);
 sheets=[make(0,.1),make(.002,-.1)];r=D.advance({sheets,dt_s:.001,proximity:opts});
 ck('no_premature_impulse',r.accepted&&r.detected.contacts.length===3&&r.sheets[0].velocities.every(v=>near(v[2],.1)));
 let rejected=false;try{D.advance({sheets,dt_s:.001,proximity:opts,metricTolerance:.01})}catch{rejected=true}ck('metric_tolerance_guard',rejected);
 sheets=[make(0,1),make(.02,-1)];r=D.advance({sheets,dt_s:.02,proximity:opts});ck('tunneling_rollback',!r.accepted&&r.reason==='swept_contact'&&r.sheets===sheets);
 sheets=[make(0,1)];r=D.advance({sheets,dt_s:.01,gravity_m_s2:[0,0,-9.81],proximity:opts});ck('gravity',r.accepted&&r.sheets[0].positions.every(v=>near(v[2],.01*(1-.0981))));
 sheets=[make(0,0)];sheets[0].velocities[1]=[1,0,0];r=D.advance({sheets,dt_s:.01,proximity:opts});ck('stretch_rollback',!r.accepted&&r.reason==='metric_violation'&&r.sheets===sheets);
 const p=[[0,0,0],[1,0,0],[0,1,0],[.5,-.5,.002],[.5,.5,.002],[1,-.5,.002]];
 r=D.detect(p,faces,opts);ck('edge_edge',r.ok&&r.contacts.some(c=>c.a.length===2&&c.b.length===2&&near(c.distance_m,.002)));
 ck('budget',!D.detect(p,faces,{...opts,maxContacts:1}).ok);
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_dinamica_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
