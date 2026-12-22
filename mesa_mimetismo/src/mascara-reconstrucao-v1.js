/* Motor ORIGAMI Photo V1 — contorno, triangulação, relevo explicitamente estimado. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./mascara-contorno.js'),require('./vendor/earcut.min.js'));
 else root.OrigamiPhotoV1=factory(root.OrigamiMaskSegmentV1,root.earcut);
})(typeof globalThis==='undefined'?this:globalThis,function(S,earcut){
'use strict';
const area=p=>p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-b[0]*a[1]},0)/2;
function inside(q,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])v=!v}return v;}
function distSeg(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
function simplifyOpen(p,e){if(p.length<3)return p;let j=0,d=0;for(let i=1;i<p.length-1;i++){const x=distSeg(p[i],p[0],p.at(-1));if(x>d){d=x;j=i}}return d<=e?[p[0],p.at(-1)]:simplifyOpen(p.slice(0,j+1),e).slice(0,-1).concat(simplifyOpen(p.slice(j),e))}
function simplify(p,e){if(p.length<5)return p;let j=1,d=0;for(let i=1;i<p.length;i++){let v=Math.hypot(p[i][0]-p[0][0],p[i][1]-p[0][1]);if(v>d){d=v;j=i}}return simplifyOpen(p.slice(0,j+1),e).slice(0,-1).concat(simplifyOpen(p.slice(j).concat([p[0]]),e).slice(0,-1))}
const ori=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function intersects(a,b,c,d){const t=1e-8,on=(p,q,r)=>Math.abs(ori(p,q,r))<t&&r.every((x,i)=>x>=Math.min(p[i],q[i])-t&&x<=Math.max(p[i],q[i])+t);
 return ori(a,b,c)*ori(a,b,d)<0&&ori(c,d,a)*ori(c,d,b)<0||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b)}
function simple(p,minArea=2){if(p.length<3||Math.abs(area(p))<minArea)return false;for(let i=0;i<p.length;i++)for(let j=i+2;j<p.length;j++)if(!(i===0&&j===p.length-1)&&intersects(p[i],p[(i+1)%p.length],p[j],p[(j+1)%p.length]))return false;return true;}
function disjoint(a,b){for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)if(intersects(a[i],a[(i+1)%a.length],b[j],b[(j+1)%b.length]))return false;return true;}
// A máscara revisada é um contrato raster, não uma estimativa RGB.
function sameRaster(rings,bits,w,h){
 for(let y=0;y<h;y++){
  const scan=y+.5, xs=[];
  for(const P of rings)for(let j=0;j<P.length;j++){
   const a=P[j],b=P[(j+1)%P.length];
   if((a[1]>scan)!==(b[1]>scan))xs.push(a[0]+(b[0]-a[0])*(scan-a[1])/(b[1]-a[1]));
  }
  xs.sort((a,b)=>a-b);if(xs.length%2)return false;
  let k=0,fill=false;
  for(let x=0;x<w;x++){
   while(k<xs.length&&xs[k]<=x+.5){fill=!fill;k++;}
   if(Number(fill)!==bits[y*w+x])return false;
  }
 }
 return true;
}
function reconstruir(image,o={}){
 if(o.modo&&o.modo!=='rgb-estimado')throw Error('RGB sem calibração não pode produzir profundidade métrica.');
 if(!S||!earcut)throw Error('Motor de contorno ou triangulação indisponível.');
 const estrita=o.preservarMascaraRevisada===true;
 const {width:w,height:h}=image;
 if(estrita&&(!o.foregroundMask||w*h>1048576||!o.foregroundMask.every(x=>x===0||x===1)))throw Error('A máscara revisada exige pixels binários 0/1, alinhados, até 1.048.576 pixels.');
 const r=S.segmentar(image,{foregroundMask:o.foregroundMask,threshold:o.threshold,minArea:estrita?1:o.minArea});
 const exterior=r.contornos.filter(c=>c.tipo==='externo').sort((a,b)=>Math.abs(area(b.pontos))-Math.abs(area(a.pontos)));
 if(!exterior.length)throw Error('Sem máscara distinguível. Recorte o fundo ou forneça uma máscara binária.');
 if(estrita&&(exterior.length!==1||r.diagnostics.unresolved))throw Error('A máscara revisada deve conter uma única silhueta sem ilhas ou contornos ambíguos.');
 const p0=exterior[0].pontos, relevant=r.contornos.filter(c=>c.tipo==='furo'&&inside(c.pontos[0],p0)&&(estrita||Math.abs(area(c.pontos))>=Math.max(8,Math.abs(area(p0))*.001)));
 if(estrita&&relevant.length>12)throw Error('A máscara revisada tem mais de 12 vazados; nenhuma abertura será omitida automaticamente.');
 const totalHoles=relevant.length; relevant.sort((a,b)=>Math.abs(area(b.pontos))-Math.abs(area(a.pontos)));relevant.splice(12);
 let rings=null,err=0;
 const tolerancias=[];
 for(let e=Math.max(.4,Math.min(w,h)*.002);e<=Math.max(w,h)*.04;e*=1.4)tolerancias.push(e);
 if(estrita)tolerancias.unshift(0,.25,.5);
 for(const e of tolerancias){
  const a=[p0,...relevant.map(c=>c.pontos)].map(p=>e===0?p:simplify(p,e));
  if(a.reduce((s,p)=>s+p.length,0)>160||a.some(p=>!simple(p,estrita?1:2)))continue;
  if(a.slice(1).some((p,i)=>!p.every(q=>inside(q,a[0]))||!disjoint(p,a[0])||a.slice(1,i+1).some(k=>!disjoint(k,p)||inside(k[0],p)||inside(p[0],k))))continue;
  const loss=Math.abs(Math.abs(area(a[0]))-Math.abs(area(p0)))/Math.abs(area(p0));if(loss>.05)continue;
  if(estrita&&!sameRaster(a,r.mask,w,h))continue;
  rings=a;err=e;break;
 }
 if(!rings)throw Error(estrita?'As aberturas não podem ser preservadas sem mudar a máscara raster ou ultrapassar o limite de nós; nada foi aplicado.':'Contornos complexos/ambíguos. Revise o fundo ou simplifique manualmente; nenhuma malha aplicada.');
 const pts=rings.flat(),holes=[];let offset=rings[0].length;for(const p of rings.slice(1)){holes.push(offset);offset+=p.length}
 const inp=pts.flat(),tri=earcut(inp,holes,2);
 if(!tri.length||earcut.deviation(inp,holes,2,tri)>1e-5)throw Error('Triangulação inconsistente: revise o contorno.');
 const faces=[];for(let i=0;i<tri.length;i+=3){const t=tri.slice(i,i+3),p=t.map(k=>pts[k]);if(Math.abs(area(p))<1e-6)continue;faces.push(t);}
 const b=o.photoBox||{x:0,y:0,w:800,h:650};
 if(![b.x,b.y,b.w,b.h].every(Number.isFinite)||b.x<0||b.y<0||b.w<=0||b.h<=0||b.x+b.w>800.0001||b.y+b.h>650.0001)throw Error('Área da imagem fora da mesa.');
 const size=o.larguraMm??220;if(!Number.isFinite(size)||size<40||size>1000)throw Error('Largura nominal entre 40 e 1000 mm.');
 const minX=Math.min(...rings[0].map(p=>p[0])),maxX=Math.max(...rings[0].map(p=>p[0])),minY=Math.min(...rings[0].map(p=>p[1])),maxY=Math.max(...rings[0].map(p=>p[1]));
 const cx=(minX+maxX)/2,rx=(maxX-minX)/2,ry=maxY-minY;
 const rel=o.relativeDepth;
 let lo=0,hi=1;if(rel!=null){if(rel.length!==w*h)throw Error('Mapa relativo não está alinhado ao RGB.');
  const vals=[];for(let i=0;i<rel.length;i++)if(r.mask[i]&&Number.isFinite(rel[i]))vals.push(rel[i]);vals.sort((a,b)=>a-b);
  if(vals.length<10)throw Error('Mapa relativo sem cobertura.');lo=vals[Math.floor(vals.length*.05)];hi=vals[Math.floor(vals.length*.95)];if(!(hi-lo>1e-8))throw Error('Mapa relativo sem variação útil.');
 }
 function z(p){if(rel!=null){let x=Math.max(0,Math.min(w-1,Math.round(p[0]))),y=Math.max(0,Math.min(h-1,Math.round(p[1])));let v=[];for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,Y=y+dy;if(X>=0&&X<w&&Y>=0&&Y<h&&r.mask[Y*w+X]&&Number.isFinite(rel[Y*w+X]))v.push(rel[Y*w+X])}if(v.length){v.sort((a,b)=>a-b);return size*.24*Math.max(0,Math.min(1,(v[Math.floor(v.length/2)]-lo)/(hi-lo)));}}
  const u=(p[0]-cx)/Math.max(1,rx),v=(p[1]-minY)/Math.max(1,ry),dome=Math.sqrt(Math.max(0,1-u*u))*Math.pow(Math.max(0,Math.sin(Math.PI*v)),.6);return size*.18*dome;
 }
 // Subdivide triangle with internal centroid where there is space for an editable node.
 const T=[];for(const t of faces){const p=t.map(k=>pts[k]),c=[p.reduce((n,q)=>n+q[0],0)/3,p.reduce((n,q)=>n+q[1],0)/3],d=Math.min(...p.map((a,i)=>distSeg(c,a,p[(i+1)%3])));if(d*b.w/w>1.5&&pts.length<300){let n=pts.length;pts.push(c);T.push([t[0],t[1],n],[t[1],t[2],n],[t[2],t[0],n]);}else T.push(t);}
 const rawEdges=new Map();
 const put=(m,a,b)=>m.set([Math.min(a,b),Math.max(a,b)].join(':'),[a,b]);
 for(const t of T)for(let i=0;i<3;i++)put(rawEdges,t[i],t[(i+1)%3]);
 let ed=rawEdges;
 if(estrita){
  // Earcut pode deixar uma junta T quando dois vazados têm lados colineares.
  // A Mesa exige que ambos os lados do traço compartilhem os mesmos nós.
  ed=new Map();
  for(const [a,c] of rawEdges.values()){
   const A=pts[a],C=pts[c],dx=C[0]-A[0],dy=C[1]-A[1],norm=dx*dx+dy*dy;
   const cuts=[[0,a],[1,c]];
   for(let j=0;j<pts.length;j++){
    if(j===a||j===c)continue;
    const P=pts[j],t=((P[0]-A[0])*dx+(P[1]-A[1])*dy)/norm;
    if(t>1e-9&&t<1-1e-9&&Math.abs(ori(A,C,P))<1e-8)cuts.push([t,j]);
   }
   cuts.sort((x,y)=>x[0]-y[0]);
   for(let k=1;k<cuts.length;k++)put(ed,cuts[k-1][1],cuts[k][1]);
  }
 }
 const used=new Set([...ed.values()].flat()),map=new Map([...used].map((id,i)=>[id,i]));const to=p=>({x:b.x+p[0]/w*b.w,y:b.y+p[1]/h*b.h});
 const aviso=[...r.avisos,'Somente o contorno dominante foi usado; regiões internas são candidatas a aberturas.','Z '+(rel?'relativo normalizado pela largura nominal; não métrico.':'é relevo geométrico provisório; não usa profundidade medida.'),'Triangulação Earcut; confirme as aberturas, o volume e a montagem antes de fabricar.'];
 if(estrita)aviso.push('Máscara binária revisada: a frente foi conferida nos centros dos pixels; relevo e fabricação não foram validados.');
 if(totalHoles>relevant.length)aviso.push((totalHoles-relevant.length)+' vazados menores omitidos da prévia; revise a foto e o recorte.');
 if(exterior.length>1)aviso.push(exterior.length+' componentes externos encontrados; os menores foram omitidos.');
 const result={schema:'origami-reconstrucao/1',modo:'rgb-estimado',confianca:null,avisos:aviso,nodes:[...used].map(i=>({...to(pts[i]),z:z(pts[i])})),edges:[...ed.values()].map(e=>e.map(i=>map.get(i))),holeRegions:rings.slice(1).map(p=>p.map(to)),proveniencia:{segmentacao:estrita?'provided-binary-reviewed':r.source,heuristica:r.confidence,profundidade:rel?'mapa relativo fornecido':'prior geométrico',larguraNominalMm:size},diagnostico:{...r.diagnostics,simplificacaoPx:err,triangulos:T.length,furos:rings.length-1,contornosOriginais:r.contornos.length}};
 return result;
}
return {reconstruir};
});
