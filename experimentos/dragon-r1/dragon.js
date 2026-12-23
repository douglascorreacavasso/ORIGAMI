(function(root,f){if(typeof module==='object')module.exports=f();else root.DragonR1=f()})(this,function(){
'use strict';const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=a=>Math.hypot(...a),unit=a=>mul(a,1/length(a)),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function make(detail=true){const V=[],F=[],parts=[];const n=detail?6:4;
function tube(name,centers,radii,colour){const start=V.length,fs=F.length;for(let j=0;j<centers.length;j++){const c=centers[j],t=unit(sub(centers[Math.min(j+1,centers.length-1)],centers[Math.max(j-1,0)])),b=unit(cross(t,Math.abs(t[2])>.95?[0,1,0]:[0,0,1])),d=cross(t,b);
 for(let k=0;k<n;k++){let angle=(k+.5)*2*Math.PI/n;V.push(add(c,add(mul(b,radii[j][0]*Math.cos(angle)),mul(d,radii[j][1]*Math.sin(angle)))));}
 if(j>0)for(let k=0;k<n;k++){let a=start+(j-1)*n+k, b=start+(j-1)*n+(k+1)%n,c=start+j*n+k,d=start+j*n+(k+1)%n;F.push([a,b,c],[b,d,c]);}}
 let a=V.length;V.push(centers[0],centers[centers.length-1]);let end=start+(centers.length-1)*n;
 for(let k=0;k<n;k++){F.push([a,start+(k+1)%n,start+k],[a+1,end+k,end+(k+1)%n]);}
 parts.push({name,colour,faceStart:fs,faceEnd:F.length});}
function spike(name,a,b,c,tip,colour){const i=V.length,fs=F.length;V.push(a,b,c,tip);let face=[[0,2,1],[0,1,3],[1,2,3],[2,0,3]];if(dot(cross(sub(b,a),sub(c,a)),sub(tip,a))<0)face=face.map(f=>f.reverse()); F.push(...face.map(f=>f.map(k=>k+i)));parts.push({name,colour,faceStart:fs,faceEnd:F.length})}
const ivory='#e8e6de',gold='#cfb17c';
tube('trunk',[[-84,57,0],[-38,75,0],[27,62,0],[85,57,0],[130,46,0]],[[27,24],[39,35],[36,31],[29,29],[16,17]],ivory);
tube('neck',[[-67,61,0],[-96,84,0],[-112,121,0],[-132,148,0]],[[23,24],[27,21],[20,17],[14,15]],ivory);
tube('head',[[-199,145,0],[-177,153,0],[-148,155,0],[-117,148,0]],[[8,9],[13,15],[21,19],[13,14]],gold);
tube('lower jaw',[[-196,128,0],[-173,124,0],[-141,135,0]],[[4,7],[6,13],[8,13]],ivory);
tube('tail',[[118,48,0],[151,44,0],[173,64,0],[188,103,0],[203,150,0]],[[17,18],[12,12],[9,10],[7,7],[1,1]],ivory);
for(const side of [-1,1]){
 tube('foreleg '+side,[[-56,60,side*23],[-74,36,side*34],[-93,13,side*34],[-115,5,side*37]],[[16,12],[12,10],[8,8],[4,10]],ivory);
 tube('hindleg '+side,[[93,57,side*19],[110,37,side*27],[103,15,side*35],[84,6,side*36]],[[17,14],[15,13],[9,9],[4,12]],gold);
 spike('horn '+side,[-150,161,side*11],[-132,153,side*18],[-130,165,side*13],[-93,179,side*11],ivory);
 spike('wing '+side,[[-25,67,side*23][0],67,side*23],[42,64,side*26],[-2,87,side*29],[38,141,side*44],ivory);
 if(detail){spike('wing tip '+side,[14,67,side*29],[61,66,side*29],[27,99,side*41],[87,122,side*40],gold);spike('cheek '+side,[-171,150,side*8],[-145,141,side*20],[-144,159,side*15],[-95,139,side*35],ivory);for(let k=0;k<3;k++){let x=-190+k*13;spike('tooth '+side+x,[x,136,side*5],[x+5,136,side*5],[x+2,140,side*8],[x+2,129,side*7],ivory)}}
}
for(const [i,c] of [[0,[-66,105,0]],[1,[-35,105,0]],[2,[4,96,0]],[3,[49,92,0]],[4,[89,83,0]],[5,[153,59,0]]].slice(0,detail?6:3)){const [x,y,z]=c;spike('dorsal '+i,[x-12,y-15,-7],[x+13,y-16,8],[x+10,y-18,-7],[x+9,y+18,0],gold)}
return {V,F,parts,detail,source:'Authored approximation; discrete cut-and-glue meshes, no single-sheet crease pattern'};
}
function audit(m){let area=0,minArea=Infinity,maxLengthError=0;const edges=new Map(),flat=[];for(const f of m.F){let [a,b,c]=f.map(i=>m.V[i]),ab=length(sub(b,a)),ac=length(sub(c,a)),bc=length(sub(c,b)),ar=length(cross(sub(b,a),sub(c,a)))/2;area+=ar;minArea=Math.min(minArea,ar);let x=(ac*ac+ab*ab-bc*bc)/(2*ab),y=Math.sqrt(Math.max(0,ac*ac-x*x));maxLengthError=Math.max(maxLengthError,Math.abs(ac-Math.hypot(x,y)),Math.abs(bc-Math.hypot(x-ab,y)));flat.push([[0,0],[ab,0],[x,y]]);for(let i=0;i<3;i++){let a=f[i],b=f[(i+1)%3],k=a<b?a+':'+b:b+':'+a;let e=edges.get(k)||{n:0,dir:0};e.n++;e.dir+=a<b?1:-1;edges.set(k,e)}}
 const bounds=[0,1,2].map(i=>Math.max(...m.V.map(v=>v[i]))-Math.min(...m.V.map(v=>v[i])));
 return {vertices:m.V.length,triangles:m.F.length,components:m.parts.length,boundsMM:bounds,areaMM2:area,minAreaMM2:minArea,edgeViolations:[...edges.values()].filter(e=>e.n!==2||e.dir!==0).length,maxFlattenEdgeErrorMM:maxLengthError,singleSheet300x300:area>90000?'Soma de faces maior que a folha; exclui cobertura exclusiva de todas as faces. Area exterior nao calculada; intersecoes de componentes ainda sem auditoria.':'Area nao exclui, mas nao prova dobrabilidade',flatTriangles:flat,physicalStatus:'not_validated',seamStatus:'not_defined',singleSheetProof:false};}
function obj(m){return ['# Authored approximation, no crease validation',...m.V.map(v=>'v '+v.join(' ')),...m.F.map(f=>'f '+f.map(i=>i+1).join(' '))].join('\n')}
return {make,audit,obj};
});