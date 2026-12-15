// Patch V1: falha sem escrever se algum trecho mudou. Executar node scripts/aplicar_voo_v1.cjs
const fs=require('node:fs');
const path=require('node:path');
const p=process.argv[2]||path.join(__dirname,'..','index.html');
const edits=[
  [
    "term=(p.T-20)*.006",
    "term=0 /* temperatura altera densidade, não cria corrente vertical */"
  ],
  [
    "    while(pos[2]>0&&t<40){",
    "    function amostra(){var gx=aj*(Math.sin(1.3*t+r1)+.5*Math.sin(3.1*t+r2)),gy=aj*.6*Math.sin(1.9*t+r3),gz=aj*.3*Math.sin(2.3*t+r2)+term;\n        var vb=rot([-q[0],-q[1],-q[2],q[3]],[vel[0]-W[0]-gx,vel[1]-W[1]-gy,vel[2]-W[2]-gz]);\n        return {t:t,p:pos.slice(),v:vel.slice(),V:Math.hypot.apply(null,vb),q:q.slice(),al:Math.atan2(-vb[2],vb[0])};}\n    tr.push(amostra());vmax=tr[0].V;\n    while(pos[2]>0&&t<40-1e-9){\n        var anterior=pos.slice(),vAnterior=vel.slice(),qAnterior=q.slice();"
  ],
  [
    "        t+=dt;n++;mx=Math.max(mx,pos[2]);vmax=Math.max(vmax,V);if(Math.abs(al)>.45)est++;if(n%10===0)tr.push({t:t,p:pos.slice(),v:vel.slice(),V:V,q:q.slice(),al:al});",
    "        var fracao=1;\n        if(pos[2]<=0){fracao=anterior[2]/(anterior[2]-pos[2]);pos=anterior.map(function(x,i){return x+fracao*(pos[i]-x);});pos[2]=0;\n            vel=vAnterior.map(function(x,i){return x+fracao*(vel[i]-x);});\n            q=qAnterior.map(function(x,i){return x+fracao*(q[i]-x);});var norma=Math.hypot.apply(null,q);q=q.map(function(x){return x/norma;});}\n        t+=dt*fracao;n++;mx=Math.max(mx,pos[2]);var s=amostra();vmax=Math.max(vmax,s.V);if(Math.abs(al)>.45)est+=dt*fracao;\n        if(n%10===0||pos[2]===0||t>=40-1e-9)tr.push(s);"
  ],
  [
    "estol:est/Math.max(n,1)",
    "estol:est/Math.max(t,1e-12)"
  ],
  [
    "if(x1-x0>lim||y1-y0>lim){r=voar(a,p,null,c);}",
    "r.bordo=x1-x0>lim||y1-y0>lim; // aviso de enquadramento: nunca alterar a trajetória física"
  ],
  [
    "O voo passaria do limite do mundo: a borda de ar devolveu o avião.",
    "Trajetória excede o cenário visual; a física não foi alterada."
  ]
];
function aplicar(s){for(const [a,b] of edits){if(s.split(a).length!==2)throw new Error('Trecho ausente ou duplicado: '+a);s=s.replace(a,b);}return s;}
module.exports=aplicar;
if(require.main===module){const s=fs.readFileSync(p,'utf8');const novo=aplicar(s);fs.writeFileSync(p,novo);console.log('Voo V1 aplicado. Execute os testes.');}
