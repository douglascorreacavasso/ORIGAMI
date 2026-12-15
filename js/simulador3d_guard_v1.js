"use strict";
(function(root){
function validateFold(fold, creases) {
    const v=fold&&fold.vertices_coords, f=fold&&fold.faces_vertices, e=fold&&fold.edges_vertices, a=fold&&fold.edges_assignment;
    if (![v,f,e,a,creases].every(Array.isArray)||!v.length||!f.length||!e.length||e.length!==a.length) return "Estrutura FOLD incompleta";
    if(v.length>65536) return "Modelo excede limite de índices de 16 bits";
    const valid=i=>Number.isInteger(i)&&i>=0&&i<v.length;
    if(v.some(p=>!Array.isArray(p)||p.length<3||!p.slice(0,3).every(x=>Number.isFinite(x)&&Number.isFinite(Math.fround(x))))) return "Coordenada 3D inválida";
    if(f.some(p=>!Array.isArray(p)||p.length!==3||!p.every(valid)||new Set(p).size!==3)) return "Face inválida ou não triangulada";
    if(e.some(p=>!Array.isArray(p)||p.length!==2||!p.every(valid)||p[0]===p[1])||a.some(x=>!["U","V","M","B","F","C"].includes(x))) return "Aresta ou classificação inválida";
    if(creases.some(c=>!Array.isArray(c)||c.length<6||![c[0],c[2]].every(i=>Number.isInteger(i)&&i>=0&&i<f.length)||!valid(c[1])||!valid(c[3])||!Number.isInteger(c[4])||c[4]<0||c[4]>=e.length||!Number.isFinite(c[5]))) return "Parâmetros de vinco inválidos";
    let extent=0; for(const p of v) for(let i=0;i<3;i++) extent=Math.max(extent,Math.abs(p[i]-v[0][i]));
    if(!Number.isFinite(extent)||extent===0||!Number.isFinite(Math.fround(extent))) return "Extensão geométrica inválida";
    return null;
}

function finitePositions(p) {
    if(!p||!p.length||p.length%3!==0) return false;
    for(let i=0;i<p.length;i++) if(!Number.isFinite(p[i])) return false;
    return true;
}

function renderDimensions(w,h,dpr,scale=1) {
    w=Number.isFinite(w)?Math.max(1,w):1;
    h=Number.isFinite(h)?Math.max(1,h):1;
    dpr=Number.isFinite(dpr)&&dpr>0?Math.min(2,dpr):1;
    scale=Number.isFinite(scale)&&scale>0?scale:1;
    return {width:Math.max(1,Math.floor(w*scale)),height:Math.max(1,Math.floor(h*scale)),pixelRatio:dpr,aspect:w/h};
}

function auditGeometry(p,faces,edges,reference) {
    if(!finitePositions(p)) return {status:"invalid",reason:"non-finite positions"};
    const n=p.length/3, valid=i=>Number.isInteger(i)&&i>=0&&i<n;
    let degenerate=0,invalid=0,edgeDrift=0,checkedEdges=0;
    const delta=(a,b)=>[p[3*b]-p[3*a],p[3*b+1]-p[3*a+1],p[3*b+2]-p[3*a+2]];
    for(const f of faces){
        if(!Array.isArray(f)||f.length!==3||!f.every(valid)){invalid++;continue;}
        const u=delta(f[0],f[1]),v=delta(f[0],f[2]);
        const cross=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]);
        if(cross<=1e-10*Math.hypot(...u)*Math.hypot(...v))degenerate++;
    }
    if(finitePositions(reference)&&reference.length===p.length) for(const e of edges){
        if(!Array.isArray(e)||e.length!==2||!e.every(valid)){invalid++;continue;}
        const [a,b]=e, before=Math.hypot(reference[3*b]-reference[3*a],reference[3*b+1]-reference[3*a+1],reference[3*b+2]-reference[3*a+2]);
        if(before>0){checkedEdges++;edgeDrift=Math.max(edgeDrift,Math.abs(Math.hypot(...delta(a,b))/before-1));}
    }
    return {status:invalid||degenerate?"warning":"measured",invalid,degenerate,edgeDrift,checkedEdges,collision:"not-tested"};
}
const api={validateFold,finitePositions,renderDimensions,auditGeometry};
if(typeof module!=="undefined"&&module.exports) module.exports=api; else root.Origami3DGuard=api;
})(typeof globalThis!=="undefined"?globalThis:this);
