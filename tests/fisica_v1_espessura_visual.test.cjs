function run(P){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};const near=(a,b)=>Math.abs(a-b)<1e-12;
 const mat={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25},uv=[[0,0],[.1,0],[0,.1],[0,-.1]],faces=[[0,1,2],[1,0,3]];
 for(let i=1;i<=200;i++){
  const t=.00005+i%31*.000001,a=i*.01,e=1+i%100,sheet={uv,faces,positions:[[0,0,0],[.1,0,0],[0,.1,0],[0,-.1*Math.cos(a),-.1*Math.sin(a)]],material:mat,bendingRigidity_N_m:.001,faceThickness_m:[t,.0001]},snap=JSON.stringify(sheet),r=P.build(sheet,{exaggeration:e});
  ck('geometry',r.accepted&&r.vertices.length===12&&r.triangles.length===16);
  ck('offset_distance',r.accepted&&r.prisms.every(p=>[0,1,2].every(j=>near(Math.hypot(...r.vertices[p.vertexStart+j].map((x,k)=>x-r.vertices[p.vertexStart+j+3][k])),p.thickness_m*e))));
  ck('midplane_preserved',r.accepted&&r.prisms.every(p=>[0,1,2].every(j=>r.vertices[p.vertexStart+j].every((x,k)=>near((x+r.vertices[p.vertexStart+j+3][k])/2,sheet.positions[faces[p.face][j]][k])))));
  ck('volume',r.accepted&&near(r.prisms[0].physicalPrismVolume_m3,.005*t)&&near(r.prisms[1].physicalPrismVolume_m3,.005*.0001));
  ck('input_unchanged',JSON.stringify(sheet)===snap);
  ck('closed_individual_prisms',r.accepted&&r.prisms.every(p=>{const edges=new Map();for(const f of r.triangles.slice(p.triangleStart,p.triangleStart+8))for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3],key=[a,b].sort((a,b)=>a-b).join(':');edges.set(key,(edges.get(key)||0)+(a<b?1:-1));}return [...edges.values()].every(x=>x===0);}));
 }
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_espessura_visual_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
