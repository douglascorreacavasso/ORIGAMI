// Auditor quadro a quadro (Claude, 19/11/2026, pedido do doug: "100 simulações olhando de vários ângulos, mapeando a malha quadro a
// quadro, para levantar todos os erros, depois para cada passo"). As contas moram em js/auditor_quadros.js desde 26/11 (o mesmo código
// roda no botão "Conferir este modelo" da aba Dobras). Mede, em cada quadro de cada passo de uma receita do motor:
//  esticar   — quanto uma aresta do papel muda de tamanho em 3D (papel não estica: > 8% é erro)
//  corte     — o MESMO ponto do papel (mesmo u,v) aparece em dois lugares: aos olhos de uma criança é papel cortado (> 3 mm)
//  atravessa — papel passando por dentro de papel (um lado da aresta mais de 0,6 mm de um lado do triângulo e o outro do outro)
//  salto     — um ponto do papel pula de um quadro para o outro (> 1,5 cm), inclusive na troca de passo
//  fundo     — (passos 20/21 do barco) visto de baixo, fração do miolo tampada perto do fundo (o fundo devia estar aberto/oco)
// Uso: node tests/auditar_quadros.js [receita=barquinho] [passos=1-21] [quadros=21]   -> tests/saida/auditoria_<receita>.json
var MO = require("../js/dobra_motor.js"), RB = require("../js/receitas_basicas.js"), AQ = require("../js/auditor_quadros.js");
function auditar(nome, de, ate, NQ, gap) {
  var r = RB.receitas[nome], e = MO.estados(r, gap), saida = [], antes = null;
  ate = Math.min(ate, r.passos.length);
  for (var p = de; p <= ate; p++) {
    var x = AQ.auditarPasso(MO, r, e, p, NQ, gap, antes, nome === "barquinho"), res = x.res; antes = x.antes; saida.push(res);
    var fundoSim = res.fundo_tampado_fim_pct !== undefined;
    console.log("passo " + p + ": esticar " + res.esticar_max_pct + "% | corte " + res.corte_max_mm + " mm em " + res.quadros_com_corte + "/" + res.quadros + " quadros | atravessa " + res.atravessa_max + " (" + res.quadros_atravessando + " quadros) | salto " + res.salto_max_mm + " mm" + (fundoSim ? " | fundo tampado fim " + res.fundo_tampado_fim_pct + "%" : ""));
  }
  return saida;
}
module.exports = { medir: AQ.medir, auditar: auditar, MM: AQ.MM };
if (require.main === module) {
  var nome = process.argv[2] || "barquinho", fx = (process.argv[3] || "1-21").split("-").map(Number), NQ = +(process.argv[4] || 21);
  var out = auditar(nome, fx[0], fx[1] || fx[0], NQ, .004);
  require("fs").writeFileSync(__dirname + "/saida/auditoria_" + nome + ".json", JSON.stringify(out));
}
