(function(root,f){if(typeof module==='object')module.exports=f();else root.CastleR2=f()})(this,function(){
'use strict';
const add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,n)=>a.map(x=>x*n),dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const layout=[{name:'Torre esquerda',y0:-8.5,y1:-3.5,a:4.5,b:3.1},{name:'Portao central',y0:-3,y1:3,a:5.5,b:4.1},{name:'Torre direita',y0:3.5,y1:8.5,a:4.5,b:3.1}], tab=.7;
function book(theta){const r=theta*Math.PI/360;return {E:[-Math.sin(r),0,Math.cos(r)],D:[Math.sin(r),0,Math.cos(r)]}}
function rect(a,b,y0,y1){return [add(a,[0,y0,0]),add(a,[0,y1,0]),add(b,[0,y1,0]),add(b,[0,y0,0])]}
function ninety(theta,W=18,H=24,rows=layout){
 if(theta<0||theta>90||!Number.isFinite(theta))throw Error('ang');const {E,D}=book(theta);let P=[],T=[],G=[],issues=[];
 rows.forEach((s,i)=>{const {a,b,y0,y1}=s,A=mul(E,a),B=mul(D,b),C=add(A,B),At=mul(E,a+tab),Bt=mul(D,b+tab),color=i===1?'#d7be91':'#ead7b7';
 if(a+b>W||a+tab>W||b+tab>W||y0<-H/2||y1>H/2||y1<=y0||a<=0||b<=0)issues.push('closed_bounds '+s.name);
 if(Math.abs(dist(A,C)-b)>1e-8||Math.abs(dist(B,C)-a)>1e-8||Math.abs(dist(A,At)-tab)>1e-8||Math.abs(dist(B,Bt)-tab)>1e-8)issues.push('rigid_length '+s.name);
 for(let j=0;j<i;j++){const q=rows[j];if(y0<q.y1&&y1>q.y0)issues.push('cross_strip_overlap '+s.name);}
 const Aface={id:s.name+' E',cor:color,pts:rect(A,C,y0,y1)},Bface={id:s.name+' D',cor:'#bda380',pts:rect(B,C,y0,y1)};P.push(Aface,Bface);T.push({id:s.name+' E',cor:'#7da5a9',pts:rect(A,At,y0,y1)},{id:s.name+' D',cor:'#7da5a9',pts:rect(B,Bt,y0,y1)});
 // Virtual printed decorations, no additional material or protrusion.
 const decor=(from,to,t0,t1,v0,v1,cor)=>({pts:rect(add(from,mul(to.map((x,k)=>x-from[k]),t0)),add(from,mul(to.map((x,k)=>x-from[k]),t1)),v0,v1),cor});
 const center=(y0+y1)/2; G.push(decor(A,C,.13,.6,center-.47,center+.47,'#473a2e'),decor(B,C,.2,.62,center-.47,center+.47,'#473a2e'));
 for(let k=0;k<4;k++){let l=y0+.15+k*(y1-y0-.3)/4;G.push(decor(A,C,.78,.97,l,l+.45,'#8f7859'),decor(B,C,.78,.97,l,l+.45,'#8f7859'));}
 // Distinct opening: in cross-section O-A-C-B closes a true parallelogram; all edges remain on convex boundary.
 const dot=a*b*Math.sin(theta*Math.PI/180);if(theta>0&&dot<=0)issues.push('parallelogram_area '+s.name);
 });
 return {polis:P,tabs:T,decor:G,pages:[{cor:'#526b75',pts:rect([0,0,0],mul(E,W),-H/2,H/2)},{cor:'#526b75',pts:rect([0,0,0],mul(D,W),-H/2,H/2)}],issues,scope:'Thin ideal paper. Strips separate in y; each strip is convex at theta>0; intended hinges, shared boundaries and closure stacking excluded. No thickness or physical glue proof.'};
}
function template90(rows=layout,W=18,H=24){let y=2,body='<text x="1" y="1" font-size=".7">CASTELO 90 - molde ideal (cm) / imprimir em escala 100%</text>';for(const s of rows){let w=2*tab+s.a+s.b,h=s.y1-s.y0;
 body+='<text x="1" y="'+(y-.25)+'" font-size=".45">'+s.name+'</text><rect x="1" y="'+y+'" width="'+w+'" height="'+h+'" fill="#fff9ef" stroke="black" stroke-width=".04"/>';
 for(const x of [tab,tab+s.b,tab+s.b+s.a])body+='<path d="M'+(1+x)+' '+y+' v'+h+'" stroke="#2768ad" stroke-dasharray=".18 .12" stroke-width=".04"/>';
 body+='<rect x="1" y="'+y+'" width="'+tab+'" height="'+h+'" fill="#8eaeb3" fill-opacity=".6"/><rect x="'+(1+w-tab)+'" y="'+y+'" width="'+tab+'" height="'+h+'" fill="#8eaeb3" fill-opacity=".6"/>';
 body+='<text x="'+(1+tab+.1)+'" y="'+(y+.6)+'" font-size=".35">Painel E '+s.b+' cm</text><text x="'+(1+tab+s.b+.1)+'" y="'+(y+.6)+'" font-size=".35">Painel D '+s.a+' cm</text>';
 y+=h+1.4;}
 let y2=y+1;
 body+='<text x="1" y="'+(y2-.3)+'" font-size=".5">Pagina dupla '+2*W+' x '+H+' cm; linhas de cola E/D</text><rect x="1" y="'+y2+'" width="'+2*W+'" height="'+H+'" fill="#fff" stroke="#000" stroke-width=".04"/><path stroke="#2768ad" stroke-width=".04" d="M'+(1+W)+' '+y2+' v'+H+'"/>';
 for(const s of rows){const Y=y2+H/2+s.y0;body+='<rect x="'+(1+W-s.a-tab)+'" y="'+Y+'" width="'+tab+'" height="'+(s.y1-s.y0)+'" fill="#8eaeb3"/><rect x="'+(1+W+s.b)+'" y="'+Y+'" width="'+tab+'" height="'+(s.y1-s.y0)+'" fill="#8eaeb3"/>';}
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+(2*W+2)+'cm" height="'+(y2+H+1)+'cm" viewBox="0 0 '+(2*W+2)+' '+(y2+H+1)+'">'+body+'</svg>'}
function model180(p,theta,W=18,H=28.2){const parts=p.MODELOS.castelo_foto.p(),pg=p.paginas(theta);return {parts,polis:p.poligonos3D(parts,theta).polis,tabs:p.abasPolis(parts,theta).map(q=>({...q,cor:'#7da5a9'})),decor:p.enfeitesPolis(parts,theta),pages:[{cor:'#526b75',pts:rect([0,0,0],mul(pg.E.u,W),-H/2,H/2)},{cor:'#526b75',pts:rect([0,0,0],mul(pg.D.u,W),-H/2,H/2)}]}}
function audit180(p,W=18,H=28.2){const parts=p.MODELOS.castelo_foto.p(),angles=Array.from({length:181},(_,i)=>i===0?.6:i),warnings=p.conferir(parts,{largura:W,altura:H},{angulos:angles});const tabs=p.abasPolis(parts,.6),tabBounds={maxRadial:Math.max(...tabs.flatMap(t=>t.pts.map(v=>Math.hypot(v[0],v[2])))),maxY:Math.max(...tabs.flatMap(t=>t.pts.map(v=>Math.abs(v[1]))))};const crossings=p.cruzamentos(parts,{angulos:angles}),pageIntrusions=p.abaixoDaPagina(parts,{angulos:angles}),loose=p.soltas(parts);return {anglesTested:angles.length,book:{W,H},parts:parts.length,tabs:tabs.length,tabBounds,tabClosedWithin:tabBounds.maxRadial<=W+.05&&tabBounds.maxY<=H/2+.05,crossings,pageIntrusions,loose,warnings,scope:'Existing sampled polygon tests exclude pairs of same piece, root glue zone up to 1cm and contacts within tolerance. Tabs bounds checked closed, not collisions. Paper thickness, physical adhesion, exact likeness and continuous collision not guaranteed.'}}
return {ninety,template90,model180,audit180,layout};
});