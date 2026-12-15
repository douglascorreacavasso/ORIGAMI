'use strict';
function runTests(api){
 const base={vertices_coords:[[0,0,0],[1,0,0],[0,1,0]],faces_vertices:[[0,1,2]],edges_vertices:[[0,1],[1,2],[2,0]],edges_assignment:["B","B","B"]},p=[0,0,0,1,0,0,0,1,0],q=[0,0,0,2,0,0,0,2,0,0.5,0.5,-1,0.5,0.5,1,1.5,0.2,1],fcs=[[0,1,2],[3,4,5]];
 const checks=[];function check(name,ok){checks.push({name,passed:!!ok});if(!ok)throw Error(name);}
 check("valid triangle",api.validateFold(base,[])===null);
 check("invalid index",!!api.validateFold({...base,faces_vertices:[[0,1,4]]},[]));
 check("invalid coordinate",!!api.validateFold({...base,vertices_coords:[[0,0,0],[1,0,0],[0,Infinity,0]]},[]));
 check("invalid assignment",!!api.validateFold({...base,edges_assignment:["B","X","B"]},[]));
 check("invalid crease",!!api.validateFold(base,[[0,1,9,2,0,90]]));
 check("16-bit capacity",!!api.validateFold({...base,vertices_coords:Array(65537).fill([0,0,0])},[]));
 check("zero extent",!!api.validateFold({...base,vertices_coords:Array(3).fill([0,0,0])},[]));
 check("finite frame",api.finitePositions(new Float32Array([0,1,2])));
 check("corrupt frame",!api.finitePositions([0,NaN,2]));
 check("zero viewport",api.renderDimensions(0,0,4).aspect===1);
 check("high DPR",api.renderDimensions(1920,1080,3).pixelRatio===2);
 check("recording scale",api.renderDimensions(100,200,1,2).height===400);
 check("geometry normal",api.auditGeometry(p,base.faces_vertices,base.edges_vertices,p).status==="measured");
 check("geometry collapsed",api.auditGeometry([0,0,0,1,0,0,2,0,0],base.faces_vertices,base.edges_vertices,p).degenerate===1);
 check("geometry stretched",api.auditGeometry([0,0,0,2,0,0,0,2,0],base.faces_vertices,base.edges_vertices,p).edgeDrift===1);
 check("crossing",api.auditCrossings(q,fcs).crossings===1);
 check("separate",api.auditCrossings(q.map((x,i)=>i>=9&&i%3===0?x+10:x),fcs).crossings===0);
 check("adjacency",api.auditCrossings(q,[[0,1,2],[0,3,4]]).skippedAdjacent===1);
 check("budget",api.auditCrossings(q,[...fcs,[0,2,3]],1).status==="partial");
 let passed=0;for(let i=0;i<10000;i++){const t=i*Math.PI/5000;const a=api.auditGeometry([0,0,0,1,0,0,0,Math.cos(t),Math.sin(t)],base.faces_vertices,base.edges_vertices,p);if(a.status!=="measured"||a.edgeDrift>1e-12)throw Error("stress "+i);passed++;}
 return {checks,stress:{iterations:10000,passed},fixtures:[{kind:"synthetic",positions:q,faces:fcs,label:"strict_noncoplanar_crossing",expected:1},{kind:"synthetic",positions:q.map((x,i)=>i>=9&&i%3===0?x+10:x),faces:fcs,label:"separated_triangles",expected:0}]};
}
console.log(JSON.stringify(runTests(require('../js/simulador3d_guard_v1.js')),null,2));
