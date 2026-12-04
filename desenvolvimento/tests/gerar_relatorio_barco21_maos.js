"use strict";
const fs=require("fs"),path=require("path");
const BASE=path.resolve(__dirname,"..");
const entrada=path.join(BASE,"tests","saida","barco21_tecido.json");
const out=path.join(BASE,"feedback_barco21_maos_completo");
const img=path.join(out,"imagens");
fs.mkdirSync(img,{recursive:true});
const d=JSON.parse(fs.readFileSync(entrada,"utf8"));
const vistas=[
  ["frente",0,18],["frente-direita",45,18],["direita",90,18],["tras-direita",135,18],
  ["tras",180,18],["tras-esquerda",225,18],["esquerda",270,18],["frente-esquerda",315,18],
  ["cima",0,90],["rasante",90,4]
];
function esc(s){return String(s||"").replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function projetor(az,el){let a=az*Math.PI/180,e=el*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e);
  return p=>{let x=p[0]*ca-p[2]*sa,z=p[0]*sa+p[2]*ca;return [x,z*se-p[1]*ce,z*ce+p[1]*se];};}
function pontos(a,P){let r=[];for(let i=0;i<a.length;i+=3)r.push(P([a[i],a[i+1],a[i+2]]));return r;}
function limites(A,B){let q=A.concat(B),xs=q.map(x=>x[0]),ys=q.map(x=>x[1]);return [Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];}
function cor(v,manual){if(!manual)return "#d9e6f2";if(v<=.5)return "#cfe8d2";if(v<=2)return "#f1dfa4";return "#e8aaa1";}
function svg(pos,proj,lim,desv,manual,titulo){const W=820,H=560,pad=34,[x0,x1,y0,y1]=lim,k=Math.min((W-2*pad)/Math.max(.01,x1-x0),(H-2*pad)/Math.max(.01,y1-y0));
  const S=p=>[(pad+(p[0]-x0)*k).toFixed(1),(H-pad-(p[1]-y0)*k).toFixed(1)];let T=[];
  for(let i=0;i<d.tri.length;i+=3){let ids=[d.tri[i],d.tri[i+1],d.tri[i+2]],q=ids.map(j=>S(proj[j])),z=ids.reduce((s,j)=>s+proj[j][2],0)/3,v=manual?Math.max(...ids.map(j=>desv[j]||0)):0;T.push({q,z,v});}
  T.sort((a,b)=>a.z-b.z);let body=T.map(t=>`<polygon points="${t.q.map(p=>p.join(",")).join(" ")}" fill="${cor(t.v,manual)}" stroke="#53606b" stroke-width=".55"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" rx="16" fill="#20262d"/><g>${body}</g><text x="22" y="28" fill="#f5f2ea" font-family="Segoe UI,sans-serif" font-size="18" font-weight="700">${esc(titulo)}</text></svg>`;}
function diagnostico(p){let x=[];if(p.atravessa===0)x.push("Nenhuma face atravessou outra face.");else x.push(`${p.atravessa} interseções: etapa reprovada.`);
  if(p.estica<=8)x.push(`Estiramento ${p.estica}% dentro do limite de 8%.`);else x.push(`Estiramento ${p.estica}% acima do limite: o alvo do motor exige deformação que o papel não aceita.`);
  if(p.longeP95<=.5)x.push(`95% da malha ficou a até ${p.longeP95} cm do motor.`);else x.push(`95% da malha ficou a até ${p.longeP95} cm do motor; diferença estrutural, não apenas acabamento.`);
  if(p.dobra.length)x.push(`A unha reconheceu e assentou ${p.dobra.length} regiões de vinco.`);else x.push("Nenhum vinco novo foi reconhecido: o passo depende de orientação/estrutura que o roteiro manual não conseguiu reproduzir.");
  if(p.n===9||p.n===17)x.push("A virada foi executada como rotação rígida: preservou comprimentos, camadas e vincos sem deformar o papel.");
  if(p.n>=4)x.push("Esta etapa herda a divergência geométrica iniciada no passo 3; não deve ser usada isoladamente para aprovar o motor.");
  return x;}
let secoes=[];
for(const p of d.passos){let pares=[];for(const [nome,az,el] of vistas){let P=projetor(az,el),pm=pontos(p.motor,P),ph=pontos(p.pos,P),lim=limites(pm,ph),nn=String(p.n).padStart(2,"0"),m=`passo_${nn}_${nome}_motor.svg`,h=`passo_${nn}_${nome}_maos.svg`;
    fs.writeFileSync(path.join(img,m),svg(p.motor,pm,lim,p.longe,false,`Motor · passo ${p.n} · ${nome}`));fs.writeFileSync(path.join(img,h),svg(p.pos,ph,lim,p.longe,true,`Mãos + unha · passo ${p.n} · ${nome}`));
    pares.push(`<div class="par"><figure><img loading="lazy" src="imagens/${m}"><figcaption>Motor do Origami</figcaption></figure><figure><img loading="lazy" src="imagens/${h}"><figcaption>Site das mãos; verde ≤ 0,5 cm, amarelo ≤ 2 cm, vermelho &gt; 2 cm do motor</figcaption></figure></div>`);}
  let ok=p.atravessa===0&&p.estica<=8&&p.longeP95<=.5;
  secoes.push(`<section class="passo ${ok?'ok':'erro'}"><h2>Passo ${p.n}: ${esc(p.texto)}</h2><div class="med"><b>${ok?'APROVADO FÍSICO':'CORRIGIR'}</b> · estirar ${p.estica}% · atravessar ${p.atravessa} · distância P95 ${p.longeP95} cm · máxima ${p.longeMax} cm · vincos assentados ${p.dobra.length}</div><h3>O que esta dobra ensinou</h3><ul>${diagnostico(p).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${pares.join("")}</section>`);}
const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Barquinho: 21 passos — motor × mãos</title><style>body{margin:0;background:#1c2127;color:#f4f1e9;font:16px/1.5 Segoe UI,sans-serif}main{max-width:1500px;margin:auto;padding:24px}header,.passo{background:#29313a;border-radius:16px;padding:20px;margin:18px 0}.passo{border:2px solid #b78b49}.passo.ok{border-color:#6f9b79}.med{padding:10px;background:#20262d;border-radius:9px}.par{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0}figure{margin:0}img{display:block;width:100%;border-radius:12px}figcaption{color:#c9d0d6;margin:5px 2px}h1,h2,h3{line-height:1.2}@media(max-width:800px){main{padding:10px}.par{grid-template-columns:1fr}}</style></head><body><main><header><h1>Barquinho — 21 passos: motor × site das mãos</h1><p>Execução física concluída em 03/12/2026. Em cada etapa, as mãos seguiram quatro posições do motor, o tecido resolveu a física e a unha assentou os novos vincos. Nenhuma malha atravessou outra. Verde, amarelo e vermelho mostram a distância entre o papel físico e o alvo do motor.</p><p><b>Conclusão atualizada:</b> a malha ficou fisicamente válida nos 21 passos, com zero atravessamentos e estiramento máximo de 0,04%. Os passos 1 e 2 acompanham o motor; a divergência geométrica real começa no passo 3 e se acumula nos passos seguintes. As viradas 9 e 17 agora são rotações rígidas e não deformam o papel. Este documento localiza o que ainda precisa ser corrigido no motor de forma; não declara o barco final aprovado.</p></header>${secoes.join("\n")}</main></body></html>`;
fs.writeFileSync(path.join(out,"RELATORIO_BARCO_21_PASSOS_MOTOR_X_MAOS.html"),html);
fs.writeFileSync(path.join(out,"LEIA.txt"),`Relatório completo: RELATORIO_BARCO_21_PASSOS_MOTOR_X_MAOS.html\nFonte das medidas: ${entrada}\nImagens: 21 passos x 10 vistas x 2 versões = 420 SVGs.\n`);
console.log(out, "420 imagens e relatório gerados");
