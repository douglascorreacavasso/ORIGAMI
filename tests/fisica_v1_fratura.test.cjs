function run(P,K){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const near=(a,b,t=1e-9)=>Math.abs(a-b)<=t*Math.max(1e-12,Math.abs(a),Math.abs(b));
 const material={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25};
 for(let i=1;i<=300;i++){
 const w=.04+i%17*.003,h=.03+i%13*.003,t=.1+i%29*.03,uv=[[0,0],[w,0],[0,h],[0,-h]],faces=[[0,1,2],[1,0,3]],sheet={uv,faces,positions:[[0,0,0],[w,0,0],[0,h,0],[0,-h*Math.cos(t),-h*Math.sin(t)]],material,bendingRigidity_N_m:.001};
 const initial=K.evaluate(sheet),hinge=initial.hinges[0],stress=6*Math.abs(hinge.moment_N_m)/(w*material.espessura_m**2),opts={fractureEnergy_J_m:hinge.energy_J/(2*w),bendingStrength_Pa:stress/2},snapshot=JSON.stringify(sheet);
 const r=P.advance(sheet,opts);
 ck('automatic_path',r.accepted&&r.path.join(',')==='0,1'&&r.pieces.length===2);
 ck('verified_release',r.accepted&&near(r.releasedEnergy_J,hinge.energy_J)&&near(r.fractureCost_J,hinge.energy_J/2)&&r.energyAfter_J<1e-20);
 ck('mass_conservation',r.accepted&&near(r.pieces.reduce((a,p)=>a+p.mass_kg,0),w*h*.08));
 ck('unchanged_geometry',r.accepted&&r.pieces.every(p=>p.originalVertices.every((v,j)=>JSON.stringify(p.sheet.positions[j])===JSON.stringify(sheet.positions[v]))));
 const costly=P.advance(sheet,{...opts,fractureEnergy_J_m:3*opts.fractureEnergy_J_m});ck('energy_gate',!costly.accepted&&costly.sheet===sheet);
 const strong=P.advance(sheet,{...opts,bendingStrength_Pa:2*stress});ck('strength_gate',!strong.accepted&&strong.sheet===sheet);
 const flat=P.advance({...sheet,positions:uv.map(p=>[...p,0])},opts);ck('no_unloaded_fracture',!flat.accepted);
 ck('no_mutation',JSON.stringify(sheet)===snapshot);
 }
 // A two-edge cut through a rectangular mesh with a central fold, no prescribed path.
 const uv=[[0,0],[.1,0],[.2,0],[0,.1],[.1,.1],[.2,.1],[0,.2],[.1,.2],[.2,.2]],faces=[[0,1,3],[1,4,3],[1,2,4],[2,5,4],[3,4,6],[4,7,6],[4,5,7],[5,8,7]],t=.6;
 const sheet={uv,faces,positions:uv.map(([x,y])=>x<=.1?[x,y,0]:[.1+(x-.1)*Math.cos(t),y,(x-.1)*Math.sin(t)]),material,bendingRigidity_N_m:.001};
 const r=P.advance(sheet,{fractureEnergy_J_m:.0001,bendingStrength_Pa:1000});ck('two_edge_propagation',r.accepted&&r.path.join(',')==='1,4,7'&&r.pieces.every(p=>p.originalFaces.length===4));
 const b=P.advance(sheet,{fractureEnergy_J_m:.0001,bendingStrength_Pa:1000,maxExpansions:1});ck('search_budget',!b.accepted&&b.reason==='search_budget'&&b.sheet===sheet);
 const stretched={...sheet,positions:sheet.positions.map(p=>[p[0]*1.02,p[1],p[2]])};ck('strained_rejected',P.advance(stretched,{fractureEnergy_J_m:.0001,bendingStrength_Pa:1000}).reason==='requires_inextensible_sheet');
 return {checked,failed,groups,diagnostic:{multiEdge:r.accepted?r.path:r.reason}};
}
const r=run(require('../js/fisica_fratura_v1.js'),require('../js/fisica_casca_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
