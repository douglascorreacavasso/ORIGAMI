(function(root,f){if(typeof module==='object')module.exports=f();else root.ReviewMotor=f()})(this,function(){
'use strict';
const cp=x=>JSON.parse(JSON.stringify(x)), plus=(a,b)=>a.map((v,i)=>v+b[i]), mul=(a,k)=>a.map(v=>v*k), dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const strips=[{y0:-8,y1:-3,a:4,b:2.4},{y0:-2.5,y1:2.5,a:5,b:3.5},{y0:3,y1:8,a:4,b:2.4}];
function castle90(theta,book={largura:18,altura:24},s=strips){
 if(!Number.isFinite(theta)||theta<0||theta>90)throw Error('theta fora de 0-90');
 const r=theta*Math.PI/180, E=[-Math.sin(r/2),0,Math.cos(r/2)],D=[Math.sin(r/2),0,Math.cos(r/2)];
 let out=[], issues=[];
 s.forEach((q,i)=>{
 const A=mul(E,q.a), B=mul(D,q.b), C=plus(A,B), at=(v,y)=>plus(v,[0,y,0]);
 if(!(q.a>0&&q.b>0&&q.y1>q.y0&&q.y0>=-book.altura/2&&q.y1<=book.altura/2&&q.a+q.b<=book.largura))issues.push('limite '+i);
 for(let j=0;j<i;j++)if(q.y0<s[j].y1&&q.y1>s[j].y0)issues.push('faixas sobrepostas '+i);
 if(Math.abs(dist(A,C)-q.b)>1e-9||Math.abs(dist(B,C)-q.a)>1e-9)issues.push('comprimento '+i);
 out.push({id:'painel-E-'+i,cor:'#90c7ce',pts:[at(A,q.y0),at(A,q.y1),at(C,q.y1),at(C,q.y0)]},{id:'painel-D-'+i,cor:'#b6d7e1',pts:[at(B,q.y0),at(B,q.y1),at(C,q.y1),at(C,q.y0)]});
 }); return {polis:out,issues,book,theta,scope:'Mecanismo ideal de quatro barras, papel sem espessura. Silhueta de castelo e montagem fisica nao validadas.'};
}
function castle180(p,theta=180){
 const pieces=p.MODELOS.castelo_foto.p(), needed=p.paginaNecessaria(pieces); const book={largura:Math.max(18,needed.largura),altura:Math.max(24,needed.altura)};
 const warnings=p.conferir(cp(pieces),book);
 return {polis:p.poligonos3D(pieces,theta).polis,needed,book,warnings,baseline:p.conferir(cp(pieces),{largura:18,altura:24}),scope:'Motor existente, candidato geometricamente redimensionado; sem prova de fidelidade visual, papel real ou sustentacao.'};
}
function move(mesh,i,xyz){
 if(!Number.isInteger(i)||i<0||i>=mesh.V.length||!Array.isArray(xyz)||xyz.length!==3||xyz.some(v=>!Number.isFinite(v)||Math.abs(v)>1000))throw Error('coordenada invalida');
 const m=cp(mesh);m.V[i]=xyz.slice();return m;
}
function deltas(before,after){return before.V.flatMap((v,i)=>v.some((x,j)=>x!==after.V[i][j])?[{node:i,before:v,after:after.V[i]}]:[])}
function feedback(meta,before,after){return {schema:'origami-feedback-v1',...meta,vertexDeltas:before&&after?deltas(before,after):[],trainingApplied:false,catalogApplied:false}}
return {castle90,castle180,move,deltas,feedback,strips};
});