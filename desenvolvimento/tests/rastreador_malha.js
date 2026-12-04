"use strict";
const assert=require("assert");
const R=require("../js/rastreador_malha.js");

function base(){
  const NX=3,NZ=3,pos=[],uv=[];
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){pos.push(i,0,j);uv.push(i/(NX-1),j/(NZ-1));}
  const cons=[],rest=[];function add(a,b){cons.push(a,b,0);rest.push(1);}
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;if(i+1<NX)add(k,k+1);if(j+1<NZ)add(k,k+NX);}
  return {pos:Float32Array.from(pos),uv:Float32Array.from(uv),cons:Int32Array.from(cons),rest0:Float32Array.from(rest),curvaturas:new Float32Array(9),NX,NZ,h:1,espessura:.18,limiarVinco:1.2};
}

const plano=R.analisar(base());
assert.strictEqual(plano.deformacaoMax,0,"folha plana nao pode aparecer esticada");
assert.strictEqual(plano.dobras,0,"folha sem curvatura nao tem dobra");
assert.strictEqual(plano.camadasEstimadas,1,"folha aberta tem uma camada");

const dobrado=base();dobrado.curvaturas[1]=1.3;dobrado.curvaturas[4]=2;dobrado.curvaturas[7]=1.4;
const rd=R.analisar(dobrado);
assert.strictEqual(rd.dobras,1,"pontos vizinhos do mesmo vinco formam uma dobra");
assert.strictEqual(rd.pontosVinco,3);
assert.ok(rd.anguloMaxGraus>114&&rd.anguloMaxGraus<115,"angulo deve ser convertido para graus");

const esticado=base();esticado.pos[3]=2.2;
const re=R.analisar(esticado);
assert.ok(re.deformacaoMax>.19,"deformacao estrutural precisa ser detectada");
assert.ok(re.deformacaoPorNo[1]>.19&&re.deformacaoPorNo[0]>.19,"pontas da ligacao precisam ser realcadas");

const pilha=base();
// Ponto 8 ocupa o mesmo lugar do ponto 0, mas vem de uma regiao distante no papel.
pilha.pos[24]=0;pilha.pos[25]=.1;pilha.pos[26]=0;
const rp=R.analisar(pilha);
assert.ok(rp.camadasEstimadas>=2&&rp.contatosCamadas>=1,"camadas sobrepostas precisam ser contadas");

console.log("rastreador_malha: OK (plano, vinco, deformacao e pilha)");
