// AUDITOR QUADRO A QUADRO (Claude; contas de 19/11 vindas de tests/auditar_quadros.js, que agora usa este arquivo; 26/11 virou peça
// do site para o botão "Conferir este modelo" da aba Dobras). Mede, em cada quadro de cada passo de uma receita do motor de dobras:
//  esticar   — quanto uma aresta do papel muda de tamanho em 3D (papel não estica: > 8% é erro)
//  corte     — o MESMO ponto do papel (mesmo u,v) aparece em dois lugares: parece papel cortado (> 3 mm)
//  atravessa — papel passando por dentro de papel (um lado da aresta mais de 0,6 mm de um lado do triângulo e o outro do outro)
//  salto     — um ponto do papel pula de um quadro para o outro, inclusive na troca de passo
//  fundo     — (passos 20/21 do barco) visto de baixo, fração do miolo tampada perto do fundo
(function(raiz){
"use strict";
var MM = 297; // 1 unidade = altura da folha A4 = 297 mm
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function cr(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dt(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function tris(ps) { var T = []; ps.forEach(function (q, qi) { var P = q.pts; for (var i = 1; i + 1 < P.length; i++) T.push([P[0], P[i], P[i + 1], qi]); }); return T; }
function chave(v) { return Math.round(v[3] * 2e3) + "_" + Math.round(v[4] * 2e3); }
function medir(ps, opc) {
  opc = opc || {}; var T = tris(ps), est = 0, nest = 0, grupos = {};
  ps.forEach(function (q) { var P = q.pts; for (var k = 0; k < P.length; k++) { var a = P[k], b = P[(k + 1) % P.length], l3 = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), l2 = Math.hypot(a[3] - b[3], a[4] - b[4]); if (l2 > 2e-3) { var e = Math.abs(l3 - l2) / l2; est = Math.max(est, e); if (e > .08) nest++; } }
    P.forEach(function (v) { var c = chave(v); (grupos[c] = grupos[c] || []).push(v); }); });
  var corte = 0, ncorte = 0, pos = {};
  Object.keys(grupos).forEach(function (c) { var g = grupos[c], m = [0, 0, 0]; g.forEach(function (v) { m[0] += v[0] / g.length; m[1] += v[1] / g.length; m[2] += v[2] / g.length; }); pos[c] = m;
    var d = 0; g.forEach(function (v) { d = Math.max(d, Math.hypot(v[0] - m[0], v[1] - m[1], v[2] - m[2]) * 2); }); corte = Math.max(corte, d); if (d * MM > 3) ncorte++; });
  var EPS = .6 / MM, bb = T.map(function (t) { return [0, 1, 2].map(function (k) { return [Math.min(t[0][k], t[1][k], t[2][k]) - EPS, Math.max(t[0][k], t[1][k], t[2][k]) + EPS]; }); }), at = 0, pares = [];
  for (var i = 0; i < T.length; i++) for (var j = i + 1; j < T.length; j++) {
    if (T[i][3] === T[j][3]) continue; var ok = true; for (var k = 0; k < 3; k++) if (bb[i][k][1] < bb[j][k][0] || bb[j][k][1] < bb[i][k][0]) { ok = false; break; } if (!ok) continue;
    if (cruza(T[i], T[j], EPS) || cruza(T[j], T[i], EPS)) { at++; if (pares.length < 6) pares.push([T[i][3], T[j][3]]); if (opc.faces) { opc.faces[T[i][3]] = 1; opc.faces[T[j][3]] = 1; } }
  }
  var r = { esticar_pct: +(est * 100).toFixed(1), arestas_esticadas: nest, corte_mm: +(corte * MM).toFixed(1), pontos_cortados: ncorte, atravessa: at, exemplo_atravessa: pares, pos: pos };
  if (opc.fundo) r.fundo_tampado_pct = fundo(T);
  return r;
}
function cruza(A, B, EPS) { // alguma aresta de A atravessa o triângulo B com profundidade
  var n = cr(sub(B[1], B[0]), sub(B[2], B[0])), L = Math.hypot(n[0], n[1], n[2]); if (L < 1e-12) return false; n = [n[0] / L, n[1] / L, n[2] / L];
  for (var e = 0; e < 3; e++) { var p = A[e], q = A[(e + 1) % 3]; if (shared(p, B) || shared(q, B)) continue; var dp = dt(sub(p, B[0]), n), dq = dt(sub(q, B[0]), n);
    if ((dp > EPS && dq < -EPS) || (dp < -EPS && dq > EPS)) { var t = dp / (dp - dq), x = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; if (dentro(x, B, n)) return true; } }
  return false;
}
function shared(p, B) { return B.slice(0, 3).some(function (v) { return Math.abs(v[3] - p[3]) < 1e-4 && Math.abs(v[4] - p[4]) < 1e-4; }); }
function dentro(x, B, n) { for (var k = 0; k < 3; k++) { var a = B[k], b = B[(k + 1) % 3]; if (dt(cr(sub(b, a), sub(x, a)), n) < -1e-9) return false; } return true; }
function fundo(T) { // raios de baixo para cima no miolo do barco: quantos batem no papel perto do fundo (tampa) em vez de entrar no oco
  var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; T.forEach(function (t) { for (var k = 0; k < 3; k++) { x0 = Math.min(x0, t[k][0]); x1 = Math.max(x1, t[k][0]); y0 = Math.min(y0, t[k][1]); y1 = Math.max(y1, t[k][1]); z0 = Math.min(z0, t[k][2]); z1 = Math.max(z1, t[k][2]); } });
  var tot = 0, tamp = 0, cxm = (x0 + x1) / 2, cym = (y0 + y1) / 2;
  for (var a = -1; a <= 1; a += .125) for (var b = -1; b <= 1; b += .125) { var x = cxm + a * (x1 - x0) * .2, y = cym + b * (y1 - y0) * .25, h = null;
    T.forEach(function (t) { var z = altura(t, x, y); if (z != null && (h == null || z < h)) h = z; }); if (h == null) continue; tot++; if (h < z0 + .3 * (z1 - z0)) tamp++; }
  return tot ? Math.round(100 * tamp / tot) : null;
}
function altura(t, x, y) { var a = t[0], b = t[1], c = t[2], d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-14) return null;
  var l1 = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, l2 = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d, l3 = 1 - l1 - l2;
  if (l1 < 0 || l2 < 0 || l3 < 0) return null; return l1 * a[2] + l2 * b[2] + l3 * c[2]; }
function salto(A, B) { var m = 0; Object.keys(A).forEach(function (c) { if (B[c]) m = Math.max(m, Math.hypot(A[c][0] - B[c][0], A[c][1] - B[c][1], A[c][2] - B[c][2])); }); return +(m * MM).toFixed(1); }
// um passo inteiro: NQ quadros (pose3d: 2*NQ-1). "antes" = posições do último quadro do passo anterior (para o salto na troca de passo)
function auditarPasso(MO, r, e, p, NQ, gap, antes, barco) {
  var s = r.passos[p - 1], fundoSim = !!s.pose3d && barco, nq = s.pose3d ? 2 * NQ - 1 : NQ, linhas = [];
  for (var f = 0; f < nq; f++) { var u = f / (nq - 1), ps = MO.quadro(e[p - 1], s, p, u, gap), m = medir(ps, { fundo: fundoSim });
    m.u = +u.toFixed(3); m.salto_mm = antes ? salto(antes, m.pos) : 0; antes = m.pos; delete m.pos; linhas.push(m); }
  var pior = function (k) { return Math.max.apply(0, linhas.map(function (l) { return l[k] || 0; })); };
  var res = { passo: p, texto: (s.t || "").slice(0, 70), quadros: linhas.length, esticar_max_pct: pior("esticar_pct"), corte_max_mm: pior("corte_mm"), quadros_com_corte: linhas.filter(function (l) { return l.pontos_cortados > 0; }).length,
    atravessa_max: pior("atravessa"), quadros_atravessando: linhas.filter(function (l) { return l.atravessa > 0; }).length, salto_max_mm: pior("salto_mm"), linhas: linhas };
  if (fundoSim) { res.fundo_tampado_fim_pct = linhas[linhas.length - 1].fundo_tampado_pct; res.fundo_tampado_meio_pct = linhas[Math.floor(linhas.length / 2)].fundo_tampado_pct; }
  return { res: res, antes: antes };
}
// a receita inteira sem travar a tela: um passo por vez (cb(passoFeito, total, resultado) depois de cada um; fim(lista) no fim)
function auditarAosPoucos(MO, r, opc, cb, fim) {
  opc = opc || {}; var gap = opc.gap || .004, NQ = opc.quadros || 11, e = MO.estados(r, gap), out = [], antes = null, p = 1, n = r.passos.length, barco = !!opc.barco, parar = false;
  function um() { if (parar) return; if (p > n) { if (fim) fim(out); return; } var x = auditarPasso(MO, r, e, p, NQ, gap, antes, barco); antes = x.antes; out.push(x.res); if (cb) cb(p, n, x.res); p++; setTimeout(um, 0); }
  setTimeout(um, 0); return { parar: function () { parar = true; } };
}
var API = { medir: medir, auditarPasso: auditarPasso, auditarAosPoucos: auditarAosPoucos, MM: MM };
if (typeof module !== "undefined" && module.exports) module.exports = API; raiz.AuditorQuadros = API;
})(typeof window !== "undefined" ? window : globalThis);
