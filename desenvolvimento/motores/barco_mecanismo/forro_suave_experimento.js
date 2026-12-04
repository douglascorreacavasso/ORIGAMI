// Experimento (Claude, 02/12/2026): espalhar o pulo de 10 cm do forro (troca do losango em pé para o mecanismo, u=0,25 do passo 20)
// ao longo de um trecho D do passo, em vez de um quadro só. Cada ponto da malha recebe a diferença (losango − mecanismo) que vai
// a zero com sstep. Modo "arco": a diferença do forro gira em volta da dobradiça (giro pelo eixo mais perto) em vez de reta.
// Uso (na pasta do site): node motores/barco_mecanismo/forro_suave_experimento.js [D=.25]
var MO = require("../../js/dobra_motor.js"), RB = require("../../js/receitas_basicas.js"), AQ = require("../../js/auditor_quadros.js");
var r = RB.receitas.barquinho, gap = .004, e = MO.estados(r, gap), s20 = r.passos[19], D = +(process.argv[2] || .25);
var MM = AQ.MM || 297;
function k(u, v) { return Math.round(u * 1e4) + "," + Math.round(v * 1e4); }
function sstep(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
// posições do losango em pé (fim da fase 1) por uv: média dos vértices com aquele uv
function porUV(ps) { var m = {}; ps.forEach(function (q) { q.pts.forEach(function (p) { var c = k(p[3], p[4]); (m[c] = m[c] || []).push(p); }); }); return m; }
var L = MO.quadro(e[19], s20, 20, .2499999, gap), Q0 = MO.quadro(e[19], s20, 20, .25, gap);
// para cada vértice de Q0 (malha do mecanismo), achar o ponto do losango com o mesmo papel (u,v): busca no triângulo do losango que contém (u,v)
function bary(t, u, v) { var a = t[0], b = t[1], c = t[2], d = (b[4] - c[4]) * (a[3] - c[3]) + (c[3] - b[3]) * (a[4] - c[4]); if (Math.abs(d) < 1e-14) return null;
  var l1 = ((b[4] - c[4]) * (u - c[3]) + (c[3] - b[3]) * (v - c[4])) / d, l2 = ((c[4] - a[4]) * (u - c[3]) + (a[3] - c[3]) * (v - c[4])) / d, l3 = 1 - l1 - l2;
  if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) return null; return [0, 1, 2].map(function (i) { return l1 * a[i] + l2 * b[i] + l3 * c[i]; }); }
var triL = []; L.forEach(function (q) { for (var i = 1; i < q.pts.length - 1; i++) triL.push([q.pts[0], q.pts[i], q.pts[i + 1]]); });
function posLosango(p) { var best = null, bd = 1e9; triL.forEach(function (t) { var x = bary(t, p[3], p[4]); if (!x) return; var d = Math.hypot(x[0] - p[0], x[1] - p[1], x[2] - p[2]); if (d < bd) { bd = d; best = x; } }); return best; }
var cache = {};
function delta(p) { var c = k(p[3], p[4]) + "|" + p[0].toFixed(4) + "," + p[2].toFixed(4); if (cache[c]) return cache[c]; var x = posLosango(p); return cache[c] = x ? [x[0] - p[0], x[1] - p[1], x[2] - p[2]] : [0, 0, 0]; }
// mapa: vértice do mecanismo em Q0 (por uv + posição) -> diferença
var difUV = {}; Q0.forEach(function (q) { q.pts.forEach(function (p) { var c = k(p[3], p[4]); var d = delta(p); if (!difUV[c] || Math.hypot.apply(0, d) > Math.hypot.apply(0, difUV[c])) difUV[c] = d; }); });
var maior = 0; Object.keys(difUV).forEach(function (c) { maior = Math.max(maior, Math.hypot.apply(0, difUV[c])); });
console.log("maior diferença losango x mecanismo:", (maior * MM).toFixed(1), "mm em", Object.keys(difUV).filter(function (c) { return Math.hypot.apply(0, difUV[c]) * MM > 20; }).length, "pontos > 2 cm");
function quadroSuave(u) { var ps = MO.quadro(e[19], s20, 20, u, gap); if (u < .25 || u > .25 + D) return ps; var w = 1 - sstep((u - .25) / D);
  return ps.map(function (q) { return Object.assign({}, q, { pts: q.pts.map(function (p) { var d = difUV[k(p[3], p[4])] || [0, 0, 0]; return [p[0] + d[0] * w, p[1] + d[1] * w, p[2] + d[2] * w, p[3], p[4]]; }) }); }); }
var NQ = 65, pior = { atr: 0, qa: 0, est: 0, salto: 0 }, antes = null;
for (var f = 0; f < NQ; f++) { var u = f / (NQ - 1), m = AQ.medir(quadroSuave(u), {}); var sal = 0;
  if (antes) Object.keys(antes).forEach(function (c) { if (m.pos[c]) sal = Math.max(sal, Math.hypot(antes[c][0] - m.pos[c][0], antes[c][1] - m.pos[c][1], antes[c][2] - m.pos[c][2])); });
  antes = m.pos; pior.atr = Math.max(pior.atr, m.atravessa); if (m.atravessa) pior.qa++; pior.est = Math.max(pior.est, m.esticar_pct); pior.salto = Math.max(pior.salto, sal * MM);
  if (u >= .24 && u <= .25 + D + .02) console.log("u", u.toFixed(3), "atravessa", m.atravessa, "esticar", m.esticar_pct + "%", "pulo", (sal * MM).toFixed(1) + " mm"); }
console.log("D", D, "| pior: atravessa", pior.atr, "em", pior.qa, "quadros | esticar", pior.est + "% | maior pulo", pior.salto.toFixed(1), "mm");
