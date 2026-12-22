(() => {
  // persona.mjs
  var add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  var sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  var mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var nor = (a) => Math.hypot(...a);
  var uni = (a) => mul(a, 1 / (nor(a) || 1));
  var mix = (a, b, t2) => add(mul(a, 1 - t2), mul(b, t2));
  var RAD = Math.PI / 180;
  var ERRO = (m) => {
    throw new Error(m);
  };
  var PADRAO = { largura: 20, altura: 23, fundo: 1, focinho: { comprimento: 4.5, largura: 1, altura: 1, desce: 0, ponta: 0.55 }, nariz: 1, testa: 0, sobrancelha: 0, maca: 1, queixo: 1, maxilar: 1, olho: { largura: 3.6, altura: 2.2, inclina: 8, distancia: 7 }, orelha: null, chifre: null, juba: null, presas: 0, bico: false, cores: {} };
  var f = (comprimento, largura2 = 1, altura = 1, desce = 0, ponta = 0.55) => ({ comprimento, largura: largura2, altura, desce, ponta });
  var ol = (largura2, altura, inclina, distancia = 7) => ({ largura: largura2, altura, inclina, distancia });
  var BICHOS = {
    gato: { nome: "Gato", focinho: f(2.6, 0.95, 0.85, 0.2, 0.7), nariz: 0.75, queixo: 0.8, maca: 1.05, olho: ol(3.8, 2.4, 14), orelha: { tipo: "pontuda", altura: 7, abre: 2, frente: 0.5 }, cores: { base: "#4b5563", focinho: "#e5e7eb", dentro: "#f9a8d4", nariz: "#f472b6", testa: "#374151" } },
    raposa: { nome: "Raposa", focinho: f(7.5, 0.8, 0.85, 1.4, 0.42), nariz: 0.8, queixo: 0.72, maca: 1.12, olho: ol(3.7, 2, 20), orelha: { tipo: "pontuda", altura: 8.5, abre: 2.2, frente: 0.4 }, cores: { base: "#ea6a12", bochecha: "#f7f3ea", focinho: "#f28a35", queixo: "#fbf7ef", dentro: "#3b2a20", nariz: "#1c1917" } },
    lobo: { nome: "Lobo", focinho: f(7.8, 0.98, 1, 0.9, 0.55), nariz: 1.05, testa: 0.4, sobrancelha: 0.8, queixo: 0.85, maca: 1.1, olho: ol(3.6, 1.9, 18), orelha: { tipo: "pontuda", altura: 7.2, abre: 1.4, frente: 0.3 }, presas: 1, cores: { base: "#6b7280", testa: "#3f4650", bochecha: "#c5cad1", focinho: "#aab0b9", queixo: "#e5e7eb", dentro: "#c5cad1", nariz: "#111827" } },
    urso: { nome: "Urso", focinho: f(4.6, 1.25, 1.05, 0.3, 0.8), nariz: 1.35, testa: 1, queixo: 1.05, maca: 1.05, olho: ol(3.4, 2.2, 4), orelha: { tipo: "redonda", altura: 4.6, abre: 1.2, frente: 0.2 }, cores: { base: "#8b5a2b", focinho: "#d6b088", dentro: "#5b3716", nariz: "#1c1410" } },
    panda: { nome: "Panda", focinho: f(3.4, 1.15, 0.95, 0.2, 0.85), nariz: 1.1, testa: 1.2, queixo: 1.08, maca: 1.12, olho: ol(3.4, 2.6, -12), orelha: { tipo: "redonda", altura: 4.4, abre: 1.4, frente: 0.2 }, cores: { base: "#f8fafc", olhos: "#1f2937", dentro: "#111827", orelha: "#111827", nariz: "#111827" } },
    coelho: { nome: "Coelho", focinho: f(2.6, 1.05, 1, 0.2, 0.85), nariz: 0.7, queixo: 0.85, maca: 1.02, testa: 0.5, olho: ol(3.5, 2.7, 4), orelha: { tipo: "longa", altura: 15, abre: 1.2, frente: 0.2 }, cores: { base: "#f3efe9", dentro: "#f5b5c3", nariz: "#ec7f98", focinho: "#ffffff" } },
    porco: { nome: "Porco", focinho: f(4.6, 1.3, 1.1, -0.4, 1.25), nariz: 1.9, queixo: 1.1, maca: 1.15, testa: 0.5, olho: ol(3.4, 2.2, 2), orelha: { tipo: "caida", altura: 5.5, abre: 2.2, frente: 3.2 }, cores: { base: "#f4a6b8", focinho: "#f7b9c7", dentro: "#d97891", nariz: "#e07f97" } },
    tigre: { nome: "Tigre", focinho: f(4.2, 1.2, 1, 0.4, 0.8), nariz: 1.1, testa: 0.6, sobrancelha: 0.4, queixo: 1, maca: 1.12, olho: ol(3.7, 2, 14), orelha: { tipo: "redonda", altura: 4.4, abre: 1.6, frente: 0.2 }, presas: 1, cores: { base: "#f08a1d", testa: "#1f1a17", bochecha: "#fff7ea", focinho: "#fff7ea", queixo: "#fff7ea", dentro: "#fff7ea", nariz: "#c2546a" } },
    leao: { nome: "Leão", focinho: f(5, 1.2, 1.05, 0.6, 0.75), nariz: 1.2, testa: 0.5, sobrancelha: 0.6, queixo: 1.05, maca: 1, olho: ol(3.6, 2, 10), orelha: { tipo: "redonda", altura: 4, abre: 1.6, frente: 0.3 }, juba: { altura: 6.5, dentes: 2 }, cores: { base: "#e0a03a", focinho: "#f3d08a", queixo: "#f7e2b5", juba: "#8a4b12", juba2: "#b4651b", dentro: "#8a4b12", nariz: "#3b2314" } },
    cervo: { nome: "Cervo", focinho: f(7, 0.82, 0.9, 1.2, 0.7), nariz: 1, queixo: 0.72, maca: 0.98, olho: ol(3.5, 2.3, 8), orelha: { tipo: "pontuda", altura: 6, abre: 5.5, frente: 0.6 }, chifre: { tipo: "galhada", comprimento: 17, abre: 7, tras: 2, grossura: 0.75 }, cores: { base: "#a8703c", focinho: "#d9b083", queixo: "#ead5b8", dentro: "#ead5b8", nariz: "#2a1a10", chifre: "#6b4a2b" } },
    touro: { nome: "Touro", focinho: f(6.4, 1.25, 1.15, 1, 0.95), nariz: 1.5, testa: 0.8, sobrancelha: 0.8, queixo: 0.95, maca: 1, olho: ol(3.5, 2, 10), orelha: { tipo: "pontuda", altura: 2.8, abre: 5.5, frente: 0.6 }, chifre: { tipo: "curvo", comprimento: 14, abre: 9, tras: -1, grossura: 0.8 }, cores: { base: "#4a2f22", focinho: "#c9a084", dentro: "#c9a084", nariz: "#2a1812", chifre: "#efe3c8" } },
    dragao: { nome: "Dragão", focinho: f(8, 1.1, 1, 0.6, 0.7), nariz: 1.2, testa: 0.6, sobrancelha: 1.6, queixo: 0.9, maca: 1.15, olho: ol(3.8, 1.7, 24), chifre: { tipo: "curvo", comprimento: 16, abre: 4, tras: 9, grossura: 0.55 }, juba: { altura: 4.5, dentes: 1 }, presas: 1.2, cores: { base: "#15803d", testa: "#166534", focinho: "#22a355", queixo: "#a3e635", chifre: "#f1e5bf", juba: "#b91c1c", juba2: "#dc2626", nariz: "#0f5132" } },
    coruja: { nome: "Coruja", focinho: f(3.6, 0.6, 0.8, 2.6, 0.12), bico: true, nariz: 0.4, testa: 0.3, sobrancelha: 1.1, queixo: 0.85, maca: 1.1, olho: ol(3.8, 3.4, 6), orelha: { tipo: "pontuda", altura: 4.4, abre: 2.4, frente: 0.4 }, cores: { base: "#8d6a45", olhos: "#ecd9b8", bochecha: "#c9a876", dentro: "#5a3f26", focinho: "#f0a72e", nariz: "#d98a12" } },
    corvo: { nome: "Corvo e médico da peste", focinho: f(16, 0.72, 0.8, 4.5, 0.1), bico: true, nariz: 0.4, testa: 0.2, queixo: 0.7, maca: 0.95, olho: ol(3.6, 3.2, 0), cores: { base: "#2b2f3a", focinho: "#454b5a", nariz: "#1a1d25", olhos: "#5a6172" } },
    oni: { nome: "Oni", focinho: f(2.2, 1.35, 0.9, -0.2, 1.1), nariz: 1.5, testa: 0.9, sobrancelha: 1.8, queixo: 1.12, maca: 1.12, olho: ol(3.8, 1.7, 20), chifre: { tipo: "reto", comprimento: 9, abre: 1.8, tras: -1, grossura: 0.75 }, presas: 2, cores: { base: "#b91c1c", testa: "#991b1b", nariz: "#7f1d1d", chifre: "#f3e3b3", presa: "#fffbeb" } },
    caveira: { nome: "Caveira", focinho: f(1.5, 1.2, 1.15, -0.3, 1), nariz: 1.4, testa: 1.6, sobrancelha: 0.9, queixo: 0.85, maca: 0.92, maxilar: 0.82, olho: ol(4.2, 3.4, -6), cores: { base: "#f3efe2", olhos: "#d9d2bd", nariz: "#26231c", queixo: "#e6dfca" } },
    anubis: { nome: "Anúbis", focinho: f(9.5, 0.72, 0.8, 1.5, 0.55), nariz: 0.9, queixo: 0.66, maca: 0.92, olho: ol(3.8, 1.8, 16), orelha: { tipo: "longa", altura: 14, abre: 1.6, frente: 0.3 }, cores: { base: "#1f2430", olhos: "#d4a017", dentro: "#d4a017", nariz: "#0b0d12", focinho: "#2b3242" } },
    unicornio: { nome: "Unicórnio", focinho: f(8.5, 0.92, 1.05, 2.4, 0.85), nariz: 1.1, queixo: 0.75, maca: 0.92, olho: ol(3.5, 2.4, 6), orelha: { tipo: "pontuda", altura: 5.5, abre: 1, frente: 0.4 }, chifre: { tipo: "unico", comprimento: 14, tras: -4, grossura: 0.8 }, cores: { base: "#fbf7ff", focinho: "#f6dff0", dentro: "#f3b6dc", nariz: "#e79ac7", chifre: "#f5c542" } }
  };
  var METADE = [
    ["testa", "M1 M2 C1"],
    ["testa", "C1 M2 F1"],
    ["testa", "C1 F1 T1"],
    ["testa", "M2 M3 BI"],
    ["testa", "M2 BI F1"],
    ["base", "F1 BI BP"],
    ["base", "F1 BP BO"],
    ["base", "F1 BO T1"],
    ["base", "T1 BO S1"],
    ["focinho", "M3 M4 BI"],
    ["olhos", "BI E1 BP"],
    ["olhos", "E1 E2 BP"],
    ["olhos", "BP E2 BO"],
    ["olhos", "BO E2 E3"],
    ["olhos", "BO E3 K"],
    ["olhos", "E3 E4 K"],
    ["olhos", "E4 U1 K"],
    ["olhos", "BI M4 E1"],
    ["olhos", "M4 E4 E1"],
    ["olhos", "M4 U1 E4"],
    ["base", "S1 BO K"],
    ["base", "S1 K S2"],
    ["focinho", "M4 M5 U1"],
    ["focinho", "U1 M5 U2"],
    ["focinho", "M5 M6 N1"],
    ["focinho", "M5 N1 U2"],
    ["nariz", "N1 M6 M7"],
    ["focinho", "N1 M7 M8"],
    ["focinho", "N1 M8 L1"],
    ["focinho", "U2 N1 L1"],
    ["bochecha", "U1 U2 K"],
    ["bochecha", "K U2 CK"],
    ["bochecha", "U2 L1 CK"],
    ["bochecha", "K CK S2"],
    ["bochecha", "S2 CK J1"],
    ["queixo", "M8 M9 J3"],
    ["queixo", "M8 J3 L1"],
    ["queixo", "L1 J3 CK"],
    ["bochecha", "CK J3 J2"],
    ["bochecha", "CK J2 J1"],
    ["queixo", "M9 M10 J3"],
    ["queixo", "M10 J2 J3"]
  ].map(([g, s]) => [g, s.split(" ")]);
  var BORDA = ["M1", "C1", "T1", "S1", "S2", "J1", "J2", "M10"];
  function pontos(p) {
    const X = p.largura / 20.4, Y = p.altura / 22.7, Fo = p.focinho, w = Fo.largura, h = Fo.altura, z0 = 4.6, tz = z0 + Fo.comprimento, d = -Fo.desce, pt = Fo.ponta, nz = p.nariz, q = p.queixo, mx = p.maxilar, k = p.maca, tt = p.testa, sb = p.sobrancelha, meio = (t2) => z0 + Fo.comprimento * t2;
    const P = {
      M1: [0, 12.3 + 0.3 * tt, -3.6],
      C1: [4.9, 12 + 0.2 * tt, -4.4],
      M2: [0, 8.6 + 0.4 * tt, 2.7 + 0.7 * tt],
      F1: [4.1, 7.9 + 0.3 * tt, 1.9 + 0.5 * tt],
      T1: [8.4, 7.2, -3],
      M3: [0, 4.3, 4.4 + 0.25 * tt],
      BI: [1.75, 3.5 + 0.1 * sb, 4.9 + 0.5 * sb],
      BP: [4.9, 4.3 + 0.35 * sb, 4.2 + 0.6 * sb],
      BO: [7.7, 3.3 + 0.3 * sb, 1.5 + 0.3 * sb],
      S1: [9.9, 2.4, -3.2],
      M4: [0, 1, 4.7],
      K: [6.7 * k, -2.1, 3.1],
      S2: [10.2 * k, -2.4, -2.6],
      U1: [1.95 * (w + 1) / 2, -1.2, 4.7],
      M5: [0, -1.3 + 0.3 * h + d * 0.3, meio(0.45) + 0.5 * h],
      U2: [2.5 * w * (0.55 + 0.45 * Math.max(pt, 0.4)), -3.5 + d * 0.45, meio(0.42)],
      M6: [0, -2.7 + 0.3 * h + d, tz],
      N1: [2.3 * w * pt * (0.55 + 0.45 * nz), -3.1 - 0.1 * nz + 0.3 * h + d, tz - 0.45],
      M7: [0, -3.4 - 0.95 * nz + d, tz - 0.15],
      M8: [0, -5.5 - 0.55 * h + d * 0.9, meio(0.66)],
      L1: [3.1 * w * (0.7 + 0.3 * pt), -5.6 - 0.4 * h + d * 0.35, meio(0.16) - 0.5],
      CK: [6 * k * (0.6 + 0.4 * mx), -5.4, 2.2],
      M9: [0, -8.3 - 0.5 * h, 4.2 + Fo.comprimento * 0.13],
      J3: [2.7 * q, -8.7 - 0.4 * h, 2.9 + Fo.comprimento * 0.05],
      M10: [0, -10.8, -0.6],
      J2: [5 * q, -9.6, -1.8],
      J1: [8.5 * q * mx * 0.5 + 8.5 * mx * 0.5, -6.6, -2.8]
    };
    const o = p.olho, g = 26 * RAD, u0 = [Math.cos(g), 0, -Math.sin(g)], c = o.inclina * RAD, u = add(mul(u0, Math.cos(c)), [0, Math.sin(c), 0]), v = add(mul(u0, -Math.sin(c)), [0, Math.cos(c), 0]), e = [o.distancia / 2 + 0.95, 1, 3.75], pe = (a, b) => add(e, add(mul(u, a * o.largura / 2 / X), mul(v, b * o.altura / 2 / Y)));
    P.E1 = pe(-1, 1);
    P.E2 = pe(1, 1);
    P.E3 = pe(1, -1);
    P.E4 = pe(-1, -1);
    for (const [a, b] of [["BP", "E1"], ["BP", "E2"], ["BO", "E2"], ["BI", "E1"]]) P[a][1] = Math.max(P[a][1], P[b][1] + (a === "BP" ? 1.1 : a === "BI" ? 0.9 : 0.35));
    P.K[1] = Math.min(P.K[1], P.E3[1] - 1.3, P.E4[1] - 1.3);
    P.U1[1] = Math.min(P.U1[1], P.E4[1] - 0.9);
    P.BO[0] = Math.max(P.BO[0], P.E2[0] + 0.9);
    for (const n in P) P[n] = [P[n][0] * X, P[n][1] * Y, (P[n][2] + 3) * p.fundo - 3];
    return P;
  }
  var Malha = class {
    constructor() {
      this.V = [];
      this.F = [];
      this.g = [];
      this.id = /* @__PURE__ */ new Map();
    }
    v(n, p) {
      if (!this.id.has(n)) {
        this.id.set(n, this.V.length);
        this.V.push(p);
      }
      return this.id.get(n);
    }
    face(g, a, b, c) {
      this.F.push([a, b, c]);
      this.g.push(g);
    }
    tira(a, b, c) {
      const k = this.F.findIndex((q) => q.includes(a) && q.includes(b) && q.includes(c));
      if (k < 0) ERRO("faceta não encontrada");
      const f2 = this.F[k];
      this.F.splice(k, 1);
      this.g.splice(k, 1);
      return f2;
    }
  };
  function orelha(m, p, s, n) {
    const o = p.orelha, id = (q) => m.id.get(q + s), V = (q) => m.V[id(q)], sx = s === "d" ? 1 : -1, [c, a, b] = o.tipo === "abano" ? ["T1", "BO", "S1"] : ["C1", "F1", "T1"], f2 = m.tira(id(c), id(a), id(b)), C = V(c), A = V(a), B = V(b), base = mul(add(add(A, B), C), 1 / 3), alto = o.altura, ab = o.abre * sx, tr = o.frente;
    let aro;
    if (o.tipo === "pontuda") aro = [add(base, [ab, alto + 1, tr])];
    else if (o.tipo === "redonda") aro = [[-0.85, 0.72, 0], [-0.05, 1, 0.1], [0.9, 0.55, 0.1]].map((q) => add(base, [sx * (q[0] * alto * 0.62) + ab * q[1], alto * q[1] + 0.6, tr]));
    else if (o.tipo === "longa") aro = [[-1.35, 0.5], [-0.5, 1], [1.2, 0.55]].map((q) => add(base, [sx * q[0] * 1.25 + ab * q[1], alto * q[1], tr - 1.2 * q[1]]));
    else if (o.tipo === "caida") aro = [add(base, [sx * -0.6, alto * 0.62, 1.4]), add(base, [ab, alto * 0.28, tr + 2.2])];
    else if (o.tipo === "abano") aro = [[0.35, 0.75, -0.6], [1, 0.85, -1], [1.15, -0.1, -1], [0.6, -0.9, -0.6]].map((q) => add(base, [sx * q[0] * alto, q[1] * alto, q[2] * 2]));
    else ERRO("'orelha.tipo' precisa ser pontuda, redonda, longa, caida ou abano");
    const R = [id(a), ...aro.map((q, i) => m.v(`o${i}${s}`, q)), id(b)], topo = aro.reduce((a2, b2) => add(a2, b2), [0, 0, 0]).map((v) => v / aro.length), D = m.v("od" + s, add(mix(mix(A, B, 0.5), topo, o.tipo === "pontuda" ? 0.28 : 0.4), [0, 0, -1.1])), Q = m.v("oq" + s, add(mix(mix(C, mix(A, B, 0.5), 0.3), topo, 0.45), [0, 0, -1.5]));
    for (let i = 0; i + 1 < R.length; i++) {
      m.face("dentro", D, R[i], R[i + 1]);
      m.face("orelha", Q, R[i + 1], R[i]);
    }
    m.face("dentro", D, id(b), id(a));
    m.face("orelha", Q, id(a), id(c));
    m.face("orelha", Q, id(c), id(b));
  }
  function haste(m, tri, nome, cam, g, gros, fecha = 0.02) {
    const f2 = m.tira(...tri), gi = m.F.length, P = f2.map((i) => m.V[i]), c = mul(add(add(P[0], P[1]), P[2]), 1 / 3);
    let ant = P.map((q, i) => m.v(`${nome}b${i}`, mix(c, q, gros)));
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      m.face("testa", f2[i], f2[j], ant[j]);
      m.face("testa", f2[i], ant[j], ant[i]);
    }
    const n0 = uni(cruz(sub(P[1], P[0]), sub(P[2], P[0]))), an = [];
    let base = ant.map((i) => sub(m.V[i], c)), dir = n0;
    for (let k = 0; k < cam.length; k++) {
      const q = add(c, cam[k].p), t2 = uni(sub(k + 1 < cam.length ? add(c, cam[k + 1].p) : q, k ? add(c, cam[k - 1].p) : c)), ei = cruz(dir, t2), s = nor(ei), co = dot(dir, t2);
      if (s > 1e-6) {
        const e = mul(ei, 1 / s);
        base = base.map((b) => add(add(mul(b, co), mul(cruz(e, b), s)), mul(e, dot(e, b) * (1 - co))));
      }
      dir = t2;
      if (k === cam.length - 1) {
        const z = m.v(`${nome}p`, q);
        for (let i = 0; i < 3; i++) m.face(g, ant[i], ant[(i + 1) % 3], z);
        break;
      }
      const nv = base.map((b, i) => m.v(`${nome}${k}_${i}`, add(q, mul(b, cam[k].r))));
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3;
        m.face(g, ant[i], ant[j], nv[j]);
        m.face(g, ant[i], nv[j], nv[i]);
        an.push([ant[i], ant[j], nv[j], k, i]);
      }
      ant = nv;
    }
    return an;
  }
  function chifre(m, p, s) {
    const o = p.chifre, sx = s === "d" ? 1 : -1, L = o.comprimento, id = (q) => m.id.get(/^M/.test(q) ? q : q + s), r = (t2) => 1 - 0.72 * t2;
    let cam;
    if (o.tipo === "reto") cam = [{ p: [sx * o.abre * 0.45, L * 0.5, -o.tras * 0.5], r: r(0.5) }, { p: [sx * o.abre, L, -o.tras] }];
    else if (o.tipo === "curvo") cam = [0.28, 0.55, 0.8, 1].map((t2) => ({ p: [sx * o.abre * Math.sin(t2 * 1.75), o.tras > 3 ? L * 0.8 * Math.sin(t2 * 1.25) : L * (0.12 * t2 + 0.62 * t2 * t2 * t2) + 1.2 * t2, -o.tras * (o.tras > 3 ? t2 * t2 : t2)], r: r(t2) }));
    else if (o.tipo === "galhada") cam = [0.2, 0.45, 0.72, 1].map((t2) => ({ p: [sx * (1 + o.abre * Math.sin(t2 * 1.5)), L * t2, -o.tras * t2], r: r(t2 * 0.8) }));
    else ERRO("'chifre.tipo' precisa ser reto, curvo, galhada ou unico");
    {
      const t2 = [id("M2"), id("F1"), id("C1")].map((i) => m.V[i]);
      let n = uni(cruz(sub(t2[1], t2[0]), sub(t2[2], t2[0])));
      if (n[2] < 0) n = mul(n, -1);
      n = uni(add(n, [sx * 0.35, o.tras > 3 ? 0.7 : 0.25, 0]));
      const q = mul(n, 1.5 * o.grossura + 0.5);
      cam = [{ p: q, r: 0.94 }, ...cam.map((c) => ({ ...c, p: add(c.p, mul(q, 0.8)) }))];
    }
    const an = haste(m, [id("M2"), id("F1"), id("C1")], "h" + s, cam, "chifre", 0.62 * o.grossura);
    if (o.tipo === "galhada") [[2, [0.6, 3, 3.6]], [3, [2.8, 3, 1.4]]].forEach(([k, d], j) => {
      const seg = an.filter((a) => a[3] === k), pts = [...new Set(seg.flatMap((a) => a.slice(0, 3)))].map((i) => m.V[i]), eixo = mul(pts.reduce(add), 1 / pts.length), c = seg.map((a) => {
        const t2 = [a[0], a[1], a[2]], P2 = t2.map((i) => m.V[i]);
        let n = uni(cruz(sub(P2[1], P2[0]), sub(P2[2], P2[0])));
        if (dot(n, sub(P2[0], eixo)) < 0) n = mul(n, -1);
        return [dot(n, uni([sx * d[0], 0, d[2]])), t2];
      }).sort((a, b) => b[0] - a[0])[0][1], f2 = m.tira(...c), P = f2.map((i) => m.V[i]), z = m.v(`g${j}${s}`, add(mul(add(add(P[0], P[1]), P[2]), 1 / 3), [sx * d[0], d[1], d[2]]));
      for (let i = 0; i < 3; i++) m.face("chifre", f2[i], f2[(i + 1) % 3], z);
    });
  }
  function central(m, nome, a, b, k, cam, gros, g, tampa = false) {
    const I = (q) => m.id.get(q), A = m.V[I(a)], B = m.V[I(b)], K = m.V[I(k + "d")];
    m.tira(I(a), I(b), I(k + "d"));
    m.tira(I(a), I(b), I(k + "e"));
    const y = mix(A, B, 0.5), l = mix(y, K, Math.min(0.62, 0.5 * gros)), a1 = m.v(nome + "a", mix(A, B, 0.1)), d1 = m.v(nome + "d", mix(A, B, 0.9)), R = m.v(nome + "r", l), E = m.v(nome + "l", [-l[0], l[1], l[2]]), W = l[0], H = nor(sub(A, B)) * 0.4;
    for (const [x, q] of [[R, "d"], [E, "e"]]) {
      const kk = I(k + q);
      m.face(REG[k] ?? "base", I(a), a1, x);
      m.face(REG[k] ?? "base", I(a), x, kk);
      m.face(REG[k] ?? "base", x, d1, kk);
      m.face(REG[k] ?? "base", d1, I(b), kk);
    }
    let ant = [a1, R, d1, E], up = uni(sub(A, B));
    cam.forEach((c, i) => {
      const q = add(y, c.p), t2 = uni(sub(i + 1 < cam.length ? add(y, cam[i + 1].p) : q, i ? add(y, cam[i - 1].p) : y));
      up = uni(sub(up, mul(t2, dot(up, t2))));
      if (i === cam.length - 1 && !tampa) {
        const z = m.v(nome + "p", q);
        for (let j = 0; j < 4; j++) m.face(g, ant[j], ant[(j + 1) % 4], z);
        return;
      }
      const nv = [add(q, mul(up, H * c.r)), add(q, [W * c.r, 0, 0]), add(q, mul(up, -H * c.r)), add(q, [-W * c.r, 0, 0])].map((v, j) => m.v(`${nome}${i}_${j}`, v));
      [[0, 1, 1], [1, 2, 0], [2, 3, 1], [3, 0, 0]].forEach(([j, z, d]) => {
        if (d) {
          m.face(g, ant[j], ant[z], nv[z]);
          m.face(g, ant[j], nv[z], nv[j]);
        } else {
          m.face(g, ant[j], ant[z], nv[j]);
          m.face(g, ant[z], nv[z], nv[j]);
        }
      });
      ant = nv;
      if (i === cam.length - 1) {
        m.face("nariz", nv[0], nv[1], nv[2]);
        m.face("nariz", nv[0], nv[2], nv[3]);
      }
    });
  }
  var REG = { BI: "testa", C1: "testa", N1: "focinho", J3: "queixo" };
  function juba(m, p) {
    const o = p.juba, B = [...BORDA.map((n) => m.id.get(/^M/.test(n) ? n : n + "d")), ...BORDA.slice(1, -1).reverse().map((n) => m.id.get(n + "e"))], N = B.length;
    let k = 0;
    for (let i = 0; i < N; i++) {
      const a = B[i], b = B[(i + 1) % N];
      if (p.orelha && (i === 1 || i === N - 2)) continue;
      const A = m.V[a], C = m.V[b], c = mul(add(A, C), 0.5), fo = uni([c[0], c[1] - 0.5, 0]), cim = c[1] > 9 ? 0.75 : 1, z = m.v("jp" + i, add(c, add(mul(fo, o.altura * cim * (i % 2 ? 1 : 0.86)), [0, 0, -1.6]))), r = m.v("jr" + i, add(c, add(mul(fo, o.altura * 0.22), [0, 0, 1]))), g = Math.min(i, N - 1 - i) % 2 ? "juba2" : "juba";
      m.face(g, a, r, b);
      m.face(g, a, z, r);
      m.face(g, r, z, b);
      k++;
    }
  }
  function orientar(m) {
    const ar = /* @__PURE__ */ new Map();
    m.F.forEach((q, i) => q.forEach((a, k) => {
      const b = q[(k + 1) % 3], c = a < b ? a + "_" + b : b + "_" + a;
      (ar.get(c) ?? ar.set(c, []).get(c)).push(i);
    }));
    const f0 = m.F.findIndex((q) => q.every((i) => m.V[i][1] > 2) && q.includes(m.id.get("M2"))), n = (q) => cruz(sub(m.V[q[1]], m.V[q[0]]), sub(m.V[q[2]], m.V[q[0]]));
    if (n(m.F[f0])[2] < 0) m.F[f0].reverse();
    const feito = /* @__PURE__ */ new Set([f0]), fila = [f0];
    while (fila.length) {
      const i = fila.pop(), q = m.F[i];
      for (let k = 0; k < 3; k++) {
        const a = q[k], b = q[(k + 1) % 3];
        for (const j of ar.get(a < b ? a + "_" + b : b + "_" + a)) if (!feito.has(j)) {
          const r = m.F[j];
          if (r.some((x, z) => x === a && r[(z + 1) % 3] === b)) r.reverse();
          feito.add(j);
          fila.push(j);
        }
      }
    }
    return { soltas: m.F.length - feito.size, demais: [...ar.values()].filter((x) => x.length > 2).length, borda: [...ar.values()].filter((x) => x.length === 1).length, ar };
  }
  function cruza(A, B) {
    const lado = (T2, U) => {
      const n = cruz(sub(U[1], U[0]), sub(U[2], U[0])), L = nor(n);
      if (L < 1e-9) return false;
      for (let i = 0; i < 3; i++) {
        const a = T2[i], b = T2[(i + 1) % 3], da = dot(n, sub(a, U[0])) / L, db = dot(n, sub(b, U[0])) / L;
        if (da * db >= -1e-10 || Math.min(Math.abs(da), Math.abs(db)) < 1e-6) continue;
        const q = mix(a, b, da / (da - db));
        let ok = true;
        for (let k = 0; k < 3; k++) if (dot(n, cruz(sub(U[(k + 1) % 3], U[k]), sub(q, U[k]))) / L < 1e-5) ok = false;
        if (ok) return true;
      }
      return false;
    };
    return lado(A, B) || lado(B, A);
  }
  function conferir(V, F) {
    const cx = F.map((f2) => {
      const P = f2.map((i) => V[i]);
      return [0, 1, 2].map((k) => [Math.min(...P.map((q) => q[k])), Math.max(...P.map((q) => q[k]))]);
    }), at = [];
    let ang = 180, are = 0;
    F.forEach((f2, i) => {
      const P = f2.map((q) => V[q]);
      are += nor(cruz(sub(P[1], P[0]), sub(P[2], P[0]))) / 2;
      for (let k = 0; k < 3; k++) ang = Math.min(ang, Math.acos(Math.max(-1, Math.min(1, dot(uni(sub(P[(k + 1) % 3], P[k])), uni(sub(P[(k + 2) % 3], P[k])))))) / RAD);
      for (let j = 0; j < i; j++) {
        if (cx[i].some((c, k) => c[0] > cx[j][k][1] || c[1] < cx[j][k][0])) continue;
        const co = f2.filter((q) => F[j].includes(q)).length;
        if (co < 2 && cruza(P, F[j].map((q) => V[q]))) at.push([j, i]);
      }
    });
    return { atravessando: at, menor_angulo: ang, area: are };
  }
  function gerar(bicho, ajuste = {}) {
    const b = typeof bicho === "string" ? BICHOS[bicho] ?? ERRO(`'bicho' precisa ser ${Object.keys(BICHOS).join(", ")}`) : bicho ?? {}, p = structuredClone({ ...PADRAO, ...b });
    for (const o2 of [ajuste]) for (const k in o2) p[k] = o2[k] && typeof o2[k] === "object" && !Array.isArray(o2[k]) && p[k] ? { ...p[k], ...o2[k] } : o2[k];
    const P = pontos(p), m = new Malha();
    for (const [g, t2] of METADE) {
      const c = t2.map((n) => m.v(/^M/.test(n) ? n : n + "d", P[n]));
      m.face(g, ...c);
      const e = t2.map((n) => m.v(/^M/.test(n) ? n : n + "e", /^M/.test(n) ? P[n] : [-P[n][0], P[n][1], P[n][2]]));
      m.face(g, ...e.reverse());
    }
    if (p.orelha) for (const s of "de") orelha(m, p, s);
    if (p.chifre?.tipo === "unico") {
      const o2 = p.chifre;
      central(m, "u", "M2", "M3", "BI", [[0, 0.5, 0.75], [0, 1, 3 - o2.tras]].map(([, t2, z]) => ({ p: [0, o2.comprimento * t2, z === 0.75 ? (3 - o2.tras) * 0.5 : z], r: 0.5 })), o2.grossura, "chifre");
    } else if (p.chifre) for (const s of "de") chifre(m, p, s);
    if (p.chifreNasal) central(m, "n", "M5", "M6", "N1", [{ p: [0, p.chifreNasal * 0.5, 0.8], r: 0.55 }, { p: [0, p.chifreNasal, -0.6] }], 1, "chifre");
    if (p.tromba) {
      const t2 = p.tromba, L = t2.comprimento, a0 = (t2.sobe ?? 0) * RAD, q = [0, 0, 0], cam = [];
      for (let k = 1; k <= 5; k++) {
        const a = a0 - (t2.desce ?? 60) * RAD * Math.min(1, k / 4);
        q[1] += Math.sin(a) * L / 5;
        q[2] += Math.cos(a) * L / 5;
        cam.push({ p: [...q], r: 1 - (1 - (t2.ponta ?? 0.6)) * k / 5 });
      }
      central(m, "t", "M6", "M7", "N1", cam, t2.grossura ?? 1, "tromba", true);
    }
    if (p.crista) {
      const h = p.crista.altura, n = p.crista.pontas ?? 3;
      [["M2", "M3", "BI", 0.8], ["M1", "M2", "C1", 1]].slice(p.chifre?.tipo === "unico" ? 1 : 0).slice(0, n).forEach(([a, b2, k, e], i) => central(m, "c" + i, a, b2, k, [{ p: [0, h * e * (i ? 1 : 0.8), i ? -0.6 : h * 0.35] }], 0.75, "crista"));
    }
    if (p.barba) central(m, "b", "M9", "M10", "J3", [{ p: [0, -p.barba * 0.5, 0.6], r: 0.7 }, { p: [0, -p.barba, 0] }], 1.1, "barba");
    if (p.juba) juba(m, p);
    if (p.presas) for (const s of "de") {
      const sx = s === "d" ? 1 : -1, k = Math.abs(p.presas), i = (q) => m.id.get(/^M/.test(q) ? q : q + s), f2 = m.tira(i("M8"), i("J3"), i("L1")), Q = f2.map((q) => m.V[q]), c = add(mul(m.V[i("L1")], 0.55), add(mul(m.V[i("M8")], 0.25), mul(m.V[i("J3")], 0.2))), n = f2.map((_, j) => m.v(`d${j}${s}`, mix(c, Q[j], 0.24))), cima = p.presaCima ?? p.presas > 1.5 ? 1 : -1, t2 = m.v("dp" + s, add(c, [sx * 0.2, cima * 1.5 * k, 1.3]));
      for (let j = 0; j < 3; j++) {
        const z = (j + 1) % 3;
        m.face("queixo", f2[j], f2[z], n[z]);
        m.face("queixo", f2[j], n[z], n[j]);
        m.face("presa", n[j], n[z], t2);
      }
    }
    const o = orientar(m), usados = [...new Set(m.F.flat())].sort((a, b2) => a - b2), nv = new Map(usados.map((q, i) => [q, i])), V = usados.map((i) => m.V[i]), F = m.F.map((q) => q.map((i) => nv.get(i))), C = { base: "#d9c7a8", presa: "#fffdf5", ...p.cores }, pad = { testa: "base", olhos: "base", bochecha: "base", focinho: "base", queixo: "base", nariz: "focinho", orelha: "base", dentro: "orelha", chifre: "base", juba: "base", juba2: "juba", crista: "juba", tromba: "focinho", barba: "juba", presa: "base" }, cor = (g) => C[g] ?? cor(pad[g]);
    return { nome: p.nome ?? "Máscara", V, F, regiao: m.g, cores: m.g.map(cor), topo: o, param: p, olhos: ["d", "e"].map((s) => ["E1", "E2", "E3", "E4"].map((n) => nv.get(m.id.get(n + s)))) };
  }

  // cores.mjs
  var T = `Cachorro:9a6b3f,d9b98c,5d3d20|Hamster:d99a4e,fff3e0,f2b8a0,,fff3e0|Cobaia:7a4a26,f4e8d8,d99a7c,f4e8d8|Chinchila:9aa0ab,e8eaee,e7b7bd|Furão:efe3cf,fff8ec,8a6a4a,6b4d33|Cavalo:8a4f27,5e3317,3a2010|Burro:8d8a86,e9e4dc,5b5753|Vaca:f7f5f0,f2b8b0,2b2725,2b2725|Bode:e9e2d3,cfc3ab,7d6a4c|Ovelha:f5f0e6,3a3431,d8cfbd|Carneiro:efe6d6,b79f7f,a38b62|Lhama:e8d3b0,fff4e0,b58a56|Alpaca:c98f5a,f2dcc0,8b5a30|Pônei:c77f4a,e9c39e,f4e3c1|Javali:5a4334,8a6a55,2f221a|Búfalo:3b2f2a,6e5a4e,c9b995|Alce:5d4027,8c6a48,c8a672|Rena:8a6242,e6d5bf,d8b98a|Elefante:8f99a6,a5aeba,c9a7ab|Rinoceronte:8b8f94,a6aab0,e6dfcd|Hipopótamo:8a7686,b08f9c,d7a3ad|Girafa:e8b04a,f6dca0,8a5524|Zebra:f8f8f8,2a2a2d,1d1d20,1d1d20|Guaxinim:8d939c,f1f3f5,2b2f36,,f1f3f5|Lontra:6f4b32,d9bf9f,4a301f|Hiena:b08e5c,4b3a2a,5a4430|Chacal:c08a4a,f0ddb8,3e2c1b|Guepardo:edb44c,fff3d6,2b211a,edb44c|Leopardo:e3a63c,fff0cf,3d2a18,c98a28|Águia:5a3b22,f2b01e,fbfaf5,fbfaf5,fbfaf5|Falcão:56606e,f0b429,e8e2d4,2f3742,f3ede0|Gavião:8a5d38,edb02e,d8b88a|Papagaio:1fa34a,3b3b40,f2c81e,f2c81e|Arara:d42626,26262b,1f6fd1,,fbf6ec|Tucano:17181c,f58a1f,f7d21e,,fbfbf6|Flamingo:f58fae,2a2528,ee5f88|Pato:fbd12a,f28a1b,e8b80f|Ganso:f7f7f3,f39a21,dcdcd4|Cisne:fcfcfb,f07f1e,23232a|Galinha:f6efe2,f4b52c,d62a2a|Galo:b5461b,f4b52c,d61f26|Peru:6a4231,e9b14a,c4312c|Pavão:0f6fb0,d9d3c2,17a67c|Pinguim:1f2530,f39a21,f8f8f5,,f8f8f5|Pelicano:f6f4ee,f2a93b,f2c777|Pteranodonte:a9774a,d9b27c,c2412d|Quetzalcoatlus:c49a5e,e6cf9c,b0392b|Morcego:4a3a4c,6d5570,b98aa5|Raposa-voadora:8a4a22,2f2422,c98a5a|Crocodilo:4f7a3a,6f9a4c,2f4d24|Jacaré:3f6b4a,5d8a60,294733|Lagarto:58a83c,8bcb5c,e0a020|Iguana:6fae4a,a5cf74,d98324|Gecko:7ec850,c6ea94,f2a23a|Cobra:4c8c3a,9bc65a,d6362e|Tartaruga:4f8f58,8dbd76,2f6040|Sapo:5f8f3a,b7c96a,f4f0c8|Rã:41b04a,b6e67a,fdf6cc|Axolote:f7b6c6,fbd5de,e0527f|Salamandra:26262a,f2b61c,f2b61c|Tubarão:6c7f92,e9eef2,4d5d6d,,e9eef2|Golfinho:6fa3c8,c9e0ee,4f7fa3|Orca:15181e,f7f8fa,f7f8fa,,f7f8fa|Baleia:3f6d94,a9c8de,2d5170|Peixe-palhaço:f47a1c,ffffff,ffffff,,ffffff|Tiranossauro:6b7a3a,97a45c,3f4a20|Velociraptor:b07a3a,dcb27a,b0382a|Tricerátopo:6f8a5a,b7a77a,d98a3a|Estegossauro:7a8a45,b2b673,d56a2a|Anquilossauro:8a7650,b8a47a,5e4f33|Espinossauro:5f7f6b,9ab59a,d1542f|Alossauro:8f5a3a,c79468,d9a03a|Carnotauro:a3472f,d58a66,3b241c|Dilofossauro:4f8f7a,a8cfa8,e04f2f|Ceratosaurus:7d5f3a,b99a68,c93f2a|Pachycephalosaurus:9a8a5a,cbbd8c,5f7fa0|Parasaurolophus:4f9a8a,b9d8b0,e0802f|Iguanodonte:7f9a58,c1cf90,566b38|Diplodoco:8a93a0,b9c0c8,5f6873|Braquiossauro:7f8f6a,b7c29a,56634a|Smilodon:c9964f,f6e4c4,6b4826,b07f3c|Mamute:6b4028,8a583a,b98a62|Gliptodonte:a58a64,cdb48c,6f5a3e|Abelha:f7c21a,2a2320,2a2320,2a2320|Vespa:f2d21c,1c1a18,1c1a18,1c1a18|Formiga:7a2e1c,a34a30,3a140c|Besouro:1f5f4a,2f8a68,12382c|Besouro-rinoceronte:3a2318,5c3a28,1c100a|Louva-a-deus:6fbf3a,a8e070,3f7a1c|Gafanhoto:8fb53a,c6dc7c,5d7a20|Grilo:4a3524,7a5a3e,221710|Cigarra:5f7a4f,a3b88a,2f3f28|Mosca:3b4550,5f6d7a,c23a2f|Mosquito:5c5550,8a827a,2c2825|Lagosta:d43a22,ee6a48,8f1f10|Caveira mexicana:fffaf0,f7c8dc,e8388a,2aa7b8|Caveira de cristal:bfe6f5,e3f6fc,7fc4e0|Caveira rachada:d8d2c0,bdb59e,5b5445|Caveira de corvo:efeadb,d6cdb4,2a2a2e|Caveira de dragão:e8dfc6,cfc3a0,8a3a2a|Caveira robótica:a9b4c0,7c8896,e23b2e|Caveira flamejante:f7f0dc,e6d9b6,f2641c|Caveira coroada:f3efe2,d9d2bd,f2c12e|Zumbi:8fae7a,a9c493,5c7a4c|Múmia:e6d8b4,d1bf94,a8946a|Lich:cfd8c8,a9b5a2,4fc48a|Vampiro:eee9ec,dfd6da,2a1a22,2a1a22|Palhaço de terror:fdfdfd,f03a2e,e6391f,f2f2f2|Espantalho:d9b36a,e8902f,8a5a24|Boneco assombrado:f6d9c4,efc3a8,6b3a2a|Monstro de Frankenstein:7fa86a,94bd7e,2a2f24,2a2f24|Gárgula:7f858c,969ca3,555b62|Monstro de gelo:a8dcf2,d6f1fb,5fb3de|Monstro de lava:3a2a28,f2641c,f79a1c|Monstro abissal:1f3a5c,2f5a86,45e0d0|Criatura de pântano:4a6b3c,6e8f55,2c4524|Grifo:a87436,f0b429,f3e4c4,f3e4c4|Fênix:e5401c,f7b51c,f7941c,f7791c|Minotauro:5c3823,a57a5a,e9dcc0|Centauro:b5794a,d9a97c,4a2c18|Hórus:c9973f,2b3140,1f66a8|Bastet:26262c,3a3a42,e0b02e|Sátiro:b98256,cf9e74,5a3a22|Elfo:f3d3b4,eec4a0,7fae5a|Duende:7fb04a,93c45e,4f7a2a|Orc:5f8a45,739e57,3d5c2c|Troll:7a8f8a,8fa39e,566a66|Ogro:a3b04f,b6c263,6f7a2f|Arlequim:fdf7ea,f2e8d2,d4262e,1f1f26|Pierrot:fefefe,f2f2f4,1d1d22|Moretta:1c1a20,2b2830,1c1a20|Volto:fcfaf4,f1ecdf,d9a72e|Rainha de gelo:cfeaf7,e8f6fc,6fb7e6|Rei solar:f2b61e,f7ce5a,e8851a|Herói morcego:20222b,2e313d,20222b|Herói aracnídeo:cf2027,b3151c,1f3f8f|Herói felino:1b1b20,2b2b33,6a4fa0|Ninja:23262f,e3b48f,23262f|Kitsune:fdfbf6,f3ede0,d6282b,,fdfbf6|Tengu:c9251e,d8382e,f4f0e6|ANBU felina:fbfaf6,f0ebe0,c7282d|Hollow ósseo:fbfaf4,e9e4d4,b81f24|Samurai sōmen:7a1f1d,8f2a26,d7a63a|Ninja corvo:23252e,3a3d4a,14151b|Kappa:5fae5a,e9c94e,2f7a4a|Tanuki:8a6b4a,f1e4cf,3b2c20|Okame:fff6ee,f7dfd2,e8838a|Noh jovem:fdf6ea,f3e6d2,1f1a18|Noh idoso:ecdcc0,dcc8a4,f5f1e8|Gato yokai:3f2f4f,6a5480,c7a0dc|Dragão:15803d,22a355,b91c1c|Dragão oriental:1f8f5a,f2c12e,d8a01c|Alienígena cinzento:b4bcc4,a2abb4,7f8993|Ciborgue:c9d1d9,8a96a3,2fa8e0|Androide:eef2f6,d5dde5,5aa8d8|Alienígena reptiliano:6a9a3f,97c065,b0c93a|Alienígena tentacular:7a5fb0,9a80cc,4f3a80|Máscara de cristal:c9b8f5,e2d8fc,8f73e0|Máscara de pedra:8c8a84,a19f98,65635d|Máscara de madeira:a8713c,bd8851,6f4722|Máscara de diamante:d4f0fa,f0fbff,8fd3ec|Leão guardião:c8352a,e2a92e,2f7f5a|Lobisomem:4b3f38,6d5d52,2b2420|Raposa de nove caudas:fbf4e8,fffaf2,e2542a,f0a070,fffaf2|Demônio de carneiro:5a1a1a,8a3a30,cbb68a|Diabo:c5161c,a80f15,221010|Hannya:f1e3c6,e2cfa6,b8922e`;
  var CORES = Object.fromEntries(T.split("|").map((l) => {
    const [n, c] = l.split(":"), v = c.split(",").map((x) => x && "#" + x.replace(/\s/g, "").slice(0, 6));
    return [n, v];
  }));
  function pintar(p, nome) {
    const v = CORES[nome];
    if (!v) return p;
    const [b, f2, d, t2, m] = v, claro = (x) => parseInt(x.slice(1, 3), 16) * 0.3 + parseInt(x.slice(3, 5), 16) * 0.59 + parseInt(x.slice(5), 16) * 0.11;
    p.cores = { base: b, focinho: f2, dentro: d, crista: d, juba: d, juba2: b, barba: d, chifre: /Vaca|Búfalo|Minotauro|Rinoceronte/.test(nome) ? "#e9dfc4" : d, tromba: b, nariz: p.bico ? f2 : claro(f2) > 90 ? "#2b2422" : "#0f0f12", presa: "#fffdf5", ...t2 ? { testa: t2 } : {}, ...m ? { bochecha: m, queixo: m } : {} };
    return p;
  }

  // familia.mjs
  var PARECIDO = [[/caveira|esqueleto|lich|ceifador/, "caveira"], [/oni\b|hannya|diabo|dem[oô]nio/, "oni"], [/porco|javali/, "porco"], [/raposa|kitsune|furão|chacal/, "raposa"], [/lobo|lobisomem|cachorro|hiena/, "lobo"], [/panda/, "panda"], [/urso|hamster|cobaia|tanuki|lontra|guaxinim|chinchila/, "urso"], [/coelho/, "coelho"], [/tigre|leopardo|guepardo|smilodon/, "tigre"], [/le[aã]o/, "leao"], [/gato|bastet|felin/, "gato"], [/anúbis/, "anubis"], [/cervo|alce|rena|bode|carneiro|ovelha|lhama|alpaca|girafa/, "cervo"], [/touro|vaca|búfalo|minotauro|rinoceronte|hipopótamo/, "touro"], [/unic|cavalo|burro|pônei|zebra|centauro/, "unicornio"], [/coruja/, "coruja"], [/corvo|médico|pelicano|tucano|quetzal|pterano/, "corvo"]];
  var num = (o, k, v) => {
    o[k] = v;
  };
  function deFamilia(fam) {
    const nome = fam.nome.toLowerCase(), pecas = fam.pecas.map((p2) => p2.nome.toLowerCase()), t2 = pecas.join("; ");
    if (!["animal", "aviária", "reptiliana", "humanoide"].includes(fam.base) || /asa(s)?\b|capuz|visor|abertura|espiral facet|pernas laterais|pinças|discos oculares; mand|engrenag|tubos laterais|olhos em (torres|hastes)|serpentes|boca tubular/.test(t2) || /fantasma|polvo|lula|robô|mecha|joaninha|libélula/.test(nome)) return null;
    const pare = PARECIDO.find(([r]) => r.test(nome))?.[1], p = structuredClone(BICHOS[pare] ?? { focinho: { comprimento: 3.4, largura: 1, altura: 1, desce: 0.2, ponta: 0.75 }, nariz: 1, olho: { largura: 3.6, altura: 2.2, inclina: 6, distancia: 7 }, cores: {} }), f2 = p.focinho;
    p.nome = fam.nome;
    delete p.orelha;
    if (!/leão/.test(nome)) delete p.juba;
    delete p.chifre;
    p.presas = 0;
    p.bico = false;
    if (!pare) p.cores = {};
    if (!pare && fam.base === "humanoide") {
      Object.assign(f2, { comprimento: 2.6, largura: 0.62, altura: 0.8, desce: 0.6, ponta: 0.75 });
      p.nariz = 0.9;
      p.testa = 0.7;
    }
    if (!pare && fam.base === "reptiliana") {
      Object.assign(f2, { comprimento: 6, largura: 1.15, altura: 0.95, desce: 0.4, ponta: 0.85 });
      num(p, "sobrancelha", 0.8);
    }
    if (fam.base === "aviária" && pare !== "coruja" && pare !== "corvo") {
      Object.assign(f2, { comprimento: 6, largura: 0.72, altura: 0.85, desce: 2, ponta: 0.15 });
      p.nariz = 0.45;
      p.testa = 0.4;
      p.queixo = 0.8;
      p.maca = 1.05;
      p.bico = true;
      p.olho = { largura: 3.6, altura: 2.7, inclina: 4, distancia: 7 };
    }
    for (const q of pecas) {
      const g = /grande|ampl|alta|alto|longa|longo|larg/.test(q), c = /pequen|curt|discret/.test(q);
      if (/orelha|penacho/.test(q)) p.orelha = /leque|circular|redonda|arredond/.test(q) ? { tipo: "redonda", altura: c ? 3.8 : g ? 6.2 : 4.8, abre: 1.5, frente: 0.2 } : /caída/.test(q) ? { tipo: "caida", altura: 7, abre: 2.4, frente: 2.6 } : /longa|folha/.test(q) && !/rena/.test(nome) ? { tipo: "longa", altura: fam.base === "humanoide" ? 8 : 12, abre: fam.base === "humanoide" ? 4.5 : 1.6, frente: 0.3 } : /lateral|laterais|horizontal|tubular|larga/.test(q) ? { tipo: "pontuda", altura: 3, abre: 5.2, frente: 0.6 } : /elefante/.test(nome) ? { tipo: "abano", altura: 11 } : { tipo: "pontuda", altura: c ? 4.6 : /alta/.test(q) ? 8.4 : 6.4, abre: 1.8, frente: 0.4 };
      if (/galhad/.test(q)) p.chifre = { tipo: "galhada", comprimento: 17, abre: 7, tras: 2, grossura: 0.75 };
      else if (/ossicone/.test(q)) p.chifre = { tipo: "reto", comprimento: 5.5, abre: 0.6, tras: 0, grossura: 0.6 };
      else if (/antena/.test(q)) p.chifre = { tipo: "reto", comprimento: c ? 7 : 12, abre: 3.5, tras: -2, grossura: 0.34 };
      else if (/chifre nasal/.test(q)) p.chifreNasal = 6;
      else if (/três chifres/.test(q)) {
        p.chifreNasal = 4;
        p.chifre = { tipo: "curvo", comprimento: 12, abre: 4, tras: -1, grossura: 0.7 };
      } else if (/chifre (frontal|central)/.test(q)) p.chifre = { tipo: "unico", comprimento: /demônio|besouro/.test(nome) ? 10 : 14, tras: -4, grossura: 0.9 };
      else if (/chifre/.test(q)) p.chifre = /curto|fino|sobre os olhos|retos/.test(q) ? { tipo: "reto", comprimento: /fino/.test(q) ? 11 : 6.5, abre: 1.8, tras: -1, grossura: 0.7 } : /lateral|laterais|bovin|largo/.test(q) ? { tipo: "curvo", comprimento: 13, abre: 9, tras: -1, grossura: 0.8 } : { tipo: "curvo", comprimento: 14, abre: 4.5, tras: 8, grossura: 0.55 };
      if (/tromba/.test(q)) {
        if (/cilíndrica|larga/.test(q)) p.nariz = 1.9;
        else {
          p.tromba = { comprimento: c ? 5 : /fina/.test(q) ? 9 : 17, desce: /fina/.test(q) ? 35 : 88, sobe: 0, ponta: 0.5, grossura: /fina/.test(q) ? 0.5 : 1.1 };
          f2.comprimento = 3.6;
          f2.ponta = 1;
          p.nariz = 1.5;
        }
      }
      if (/nariz (longo|alongado)/.test(q)) p.tromba = { comprimento: /longo/.test(q) ? 11 : 6, desce: -4, sobe: 0, ponta: 0.45, grossura: 0.9 };
      if (/nariz (volum|larg|redondo)/.test(q)) p.nariz = 1.7;
      if (/focinho|bico/.test(q)) {
        const b = /bico/.test(q);
        if (/alongad|longo|comprid|crocodil/.test(q)) f2.comprimento = b ? 14 : 9.5;
        else if (c) f2.comprimento = b ? 4 : 3;
        if (/larg|robust|em u|achatad/.test(q)) {
          f2.largura = b ? 1.2 : 1.25;
          f2.ponta = b ? 0.75 : 0.95;
        }
        if (/estreit|fino|cônic/.test(q)) {
          f2.largura = 0.8;
          f2.ponta = 0.5;
        }
        if (/rombo|oval|bipart/.test(q)) f2.ponta = 0.9;
        if (/adunc|curv|falcão/.test(q)) {
          f2.desce = b ? 3.4 : 1.5;
          f2.ponta = 0.12;
        }
        if (/dobrado/.test(q)) {
          f2.desce = 5;
          f2.comprimento = 9;
        }
        if (/achatad/.test(q)) {
          f2.altura = 0.6;
          f2.desce = 1.6;
        }
        if (/reto/.test(q)) f2.desce = 1;
      }
      if (/crista|crina|topete|penas? (ang|lat)|leque superior|placas superiores|chama/.test(q)) p.crista = { altura: /alta|leque|chama|placas/.test(q) ? 7 : c ? 3.4 : 5 };
      if (/juba|escudo|coroa|caraç|leque|chamas|pena|adornos|espinhos|raios/.test(q) && !/crista|penacho|orelha/.test(q)) p.juba = { altura: /curt|lateral|angular/.test(q) ? 3.4 : 6, dentes: 1 };
      if (/presa/.test(q)) {
        p.presas = /longa/.test(q) ? 3.2 : /inferior|lateral|curva/.test(q) ? 2.4 : 1.2;
        p.presaCima = /inferior|lateral|curva/.test(q);
      }
      if (/dente|incisiv/.test(q)) {
        p.presas = 1;
        p.presaCima = false;
      }
      if (/barba|barbela|queixo (pont|proj|long|afil)|bolsa|carúncula/.test(q)) p.barba = /queixo/.test(q) ? 2.6 : 5;
      if (/sobrancelh|supraocular|oculares/.test(q)) p.sobrancelha = 1.7;
      if (/bochecha|maçãs/.test(q)) p.maca = /estreit/.test(q) ? 0.92 : 1.17;
      if (/testa|cúpula|crânio/.test(q)) p.testa = /alta|alto|cúpula|volum/.test(q) ? 2.6 : 1.2;
      if (/mand[ií]bula|maxilar|queixo/.test(q)) p.queixo = /larg|quadr|robust|pesad|exager/.test(q) ? 1.25 : /estreit|afil|fin|pequen|pont/.test(q) ? 0.72 : 1;
      if (/olhos? (grande|salient|compost|redond)|órbitas (ampl|grand|larg)/.test(q)) p.olho = { ...p.olho, altura: 3.1, largura: 3.9 };
      if (/olhos (estreit|along|amendo|inclin)|angular/.test(q) && /olho|órbita/.test(q)) p.olho = { ...p.olho, altura: 1.8, inclina: 18 };
    }
    if (p.chifre?.tipo === "unico" && p.chifreNasal) delete p.chifreNasal;
    if (p.tromba) {
      delete p.chifreNasal;
      p.presas = 0;
      if (p.nome !== "Mosquito") p.nariz = 1.4;
    }
    if (p.chifre?.tipo === "galhada" && p.orelha) p.orelha = { tipo: "pontuda", altura: 6, abre: 5.5, frente: 0.6 };
    if (/^(sapo|rã)$/.test(nome)) {
      p.orelha = { tipo: "redonda", altura: 3.6, abre: 0.4, frente: 1.2 };
      p.maca = 1.18;
    }
    const marcante = pare || p.orelha || p.chifre || p.crista || p.juba || p.tromba || p.barba || p.bico || p.chifreNasal || f2.comprimento > 5;
    if (!marcante) return null;
    return pintar(p, fam.nome);
  }

  // site_mascaras.mjs
  var OLHO = { quadrado: (o) => ({ largura: 2.8, altura: 2.8 }), retangulo: (o) => ({ largura: 3.8, altura: 2 }) };
  function paraSite(p, forma) {
    const m = gerar(p, OLHO[forma] ? { olho: OLHO[forma]() } : {}), cores = [.../* @__PURE__ */ new Set([m.cores[m.regiao.indexOf("base")], ...m.cores])], F = [], grupos = [];
    for (const c of cores) {
      const de = F.length;
      m.F.forEach((f2, i) => {
        if (m.cores[i] === c) F.push(f2.slice());
      });
      grupos.push({ de, ate: F.length, cor: parseInt(c.slice(1), 16) });
    }
    return { V: m.V.map((v) => v.slice()), F, grupos, colaBase: {}, marcas: [], avisosGeometria: [], pecasNomes: [] };
  }
  var largura = (m) => {
    let a = 1e9, b = -1e9;
    for (let f2 = m.grupos[0].de; f2 < m.grupos[0].ate; f2++) for (const i of m.F[f2]) {
      a = Math.min(a, m.V[i][0]);
      b = Math.max(b, m.V[i][0]);
    }
    return Math.round((b - a) * 100) / 100;
  };
  var DE_PARA = { gato: "gato", raposa: "raposa", lobo: "lobo", anubis: "anubis", oni: "oni", leao: "leao", medico_peste: "corvo", caveira: "caveira", coelho: "coelho", porco: "porco", dragao: "dragao", bufalo: "touro", cervo: "cervo", urso: "urso", panda: "panda", coruja: "coruja", unicornio: "unicornio", tigre: "tigre" };
  function trocar(MS, id, p) {
    const M = MS.M, d = M[id];
    if (!d || d.facetada || d.historico) return false;
    const velho = id + "_anterior", antes = d.variantes, m = paraSite(p), l = largura(m);
    const copia = (tira, novo) => {
      const q = Object.getOwnPropertyDescriptors(d);
      for (const k of tira) delete q[k];
      return Object.assign(Object.defineProperties({}, q), novo);
    };
    M[velho] = copia(["id", "n", "oculto", "base"], { id: velho, n: d.n + " · versão anterior", oculto: true, base: id });
    M[id] = copia(["fn", "larg", "facetada", "info", "variantes"], { fn: (forma) => paraSite(p, forma), larg: l, facetada: p, info: "Facetada: " + m.F.length + " facetas grandes numa malha só; focinho, orelhas e chifres nascem do rosto. Olhos retangulares.", variantes: () => (antes ? antes.call(d) : [{ id, rot: "Facetada" }]).concat([{ id: velho, rot: "Anterior" }]) });
    if (MS.miniaturas) delete MS.miniaturas[id];
    return true;
  }
  window.facetadas = { gerar, conferir, BICHOS, deFamilia, paraSite };
  var t = setInterval(() => {
    const MS = window.mascaras;
    if (!MS || !MS.enciclopedia) return;
    clearInterval(t);
    let n = 0;
    for (const id in DE_PARA) if (trocar(MS, id, BICHOS[DE_PARA[id]])) n++;
    for (const id of Object.keys(MS.M)) {
      const d = MS.M[id];
      if (!d.fam || d.v !== 3 || d.historico || d.oculto || /_v04_|porco/i.test(id)) continue;
      const p = deFamilia(d.fam);
      if (p) try {
        if (trocar(MS, id, p)) n++;
      } catch (e) {
        console.warn("máscara facetada", id, e.message);
      }
    }
    window.facetadas.trocadas = n;
    MS.lista();
  }, 250);
})();
