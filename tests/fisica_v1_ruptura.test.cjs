function run(P,F){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1e-15,Math.abs(a),Math.abs(b));
 for(let i=1;i<=600;i++){
 const n=2+i%7,m=2+i%5,w=.01+(i%17)*.002,h=.02+(i%11)*.003,uv=[],faces=[];
 for(let y=0;y<=m;y++)for(let x=0;x<=n;x++)uv.push([x*w/n,y*h/m]);
 const id=(x,y)=>y*(n+1)+x;
 for(let y=0;y<m;y++)for(let x=0;x<n;x++){const a=id(x,y),b=id(x+1,y),c=id(x,y+1),d=id(x+1,y+1);faces.push([a,b,c],[b,d,c]);}
 const S=F.create(uv,faces),X=uv.map(([x,y])=>[x,y,0]),col=1+i%(n-1),path=Array.from({length:m+1},(_,y)=>id(col,y)),opts={path,energyAvailable_J:2*h,fractureEnergy_J_m:1,grammage_g_m2:80},snapshot=JSON.stringify([S,X]);
 const r=P.tear(S,X,opts);
 ck('topology',r.accepted&&r.pieces.length===2&&r.pieces.every(p=>p.sheet.report.ok&&F.metric(p.sheet,p.P).ok));
 ck('mass_area',r.accepted&&near(r.originalMass_kg,w*h*.08)&&near(r.pieces.reduce((a,p)=>a+p.mass_kg,0),r.originalMass_kg));
 ck('face_partition',r.accepted&&new Set(r.pieces.flatMap(p=>p.originalFaces)).size===faces.length&&r.pieces.reduce((a,p)=>a+p.sheet.F.length,0)===faces.length);
 ck('energy',r.accepted&&near(r.requiredEnergy_J,h)&&near(r.remainingEnergy_J,h));
 const q=P.tear(S,X,{...opts,energyAvailable_J:0});
 ck('rollback',!q.accepted&&q.reason==='insufficient_energy'&&q.S===S&&q.P===X&&JSON.stringify([S,X])===snapshot);
 ck('seam_duplicate',r.accepted&&path.every(v=>r.pieces.every(p=>p.originalVertices.includes(v)))&&r.pieces[0].P!==r.pieces[1].P);
 }
 const S=F.create([[0,0],[1,0],[0,1],[1,1]],[[0,1,2],[1,3,2]]),X=S.uv.map(v=>[...v,0]),o={path:[1,2],energyAvailable_J:2,fractureEnergy_J_m:1,grammage_g_m2:80};
 ck('diagonal',P.tear(S,X,o).accepted);ck('boundary_edge_rejected',!P.tear(S,X,{...o,path:[0,1]}).accepted);ck('repeat_rejected',!P.tear(S,X,{...o,path:[1,2,1]}).accepted);
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_ruptura_v1.js'),require('../js/folha_v08.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
