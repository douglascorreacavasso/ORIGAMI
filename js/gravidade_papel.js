(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // pluma.mjs
  var pluma_exports = {};
  __export(pluma_exports, {
    cair: () => cair,
    carga: () => carga,
    casco: () => casco,
    corpo: () => corpo,
    equilibrio: () => equilibrio
  });

  // papel.mjs
  var TIPOS = {
    // espessura em µm = grama · volume específico; rigidez medida por ISO 2493 no papel de 80 g (110 e 55 mN) e levada aos outros pela espessura
    sulfite: { nome: "Sulfite", bulk: 1.325, E: 3.7 },
    origami: { nome: "Kami de origami", bulk: 1.2, E: 4 },
    seda: { nome: "Papel de seda", bulk: 1.6, E: 2.4 },
    kraft: { nome: "Kraft", bulk: 1.35, E: 5 },
    couche: { nome: "Couchê", bulk: 0.85, E: 7 },
    cartolina: { nome: "Cartolina", bulk: 1.3, E: 3.8 },
    colorplus: { nome: "Color Plus", bulk: 1.3, E: 3.8 },
    metalizado: { nome: "Metalizado", bulk: 1.05, E: 5.5 },
    aluminio: { nome: "Folha de alumínio", bulk: 0.37, E: 60 }
  };
  var agua = (ur) => 0.012 + 0.075 * Math.min(0.95, ur) + 0.11 * Math.min(0.95, ur) ** 6;
  function papel(o = {}) {
    const t2 = TIPOS[o.tipo ?? "sulfite"];
    if (!t2) throw new Error("'papel' precisa ser " + Object.keys(TIPOS).join(", "));
    const g = o.gramatura ?? 75, ur = (o.umidade ?? 50) / 100, met = o.tipo === "aluminio", w = agua(ur), w0 = agua(0.5), massa = g / 1e3 * (met ? 1 : (1 + w) / (1 + w0)), esp = g * t2.bulk * 1e-6, E = t2.E * 1e9 * (met ? 1 : Math.exp(-9 * (w - w0)));
    const rig = E * esp ** 3 / 12;
    return { massa_m2: massa, espessura: esp, densidade: massa / esp, E, rigidez: rig, rigidez_n: (n2) => rig * n2 ** 1.6, vinco: rig / 0.025, tipo: t2.nome };
  }
  function ar(o = {}) {
    const T = (o.temperatura ?? 20) + 273.15, h = o.altitude ?? 0, P = 101325 * (1 - 225577e-10 * h) ** 5.25588, es = 610.94 * Math.exp(17.625 * (T - 273.15) / (T - 30.11)), pv = Math.min(P, (o.umidade ?? 50) / 100 * es), rho = (P - pv) / (287.058 * T) + pv / (461.495 * T), mu = 1716e-8 * (T / 273.15) ** 1.5 * (273.15 + 110.4) / (T + 110.4);
    return { rho, mu, nu: mu / rho, pressao: P };
  }

  // pluma.mjs
  var S = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  var A = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  var K = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  var D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var N = (a) => Math.hypot(...a);
  var U = (a) => K(a, 1 / (N(a) || 1));
  function casco(P) {
    const tam = Math.max(...[0, 1, 2].map((k) => Math.max(...P.map((p) => p[k])) - Math.min(...P.map((p) => p[k])))), eps = tam * 1e-7, vis = /* @__PURE__ */ new Map(), Q = [];
    P.forEach((p) => {
      const k = p.map((v) => Math.round(v / tam * 1e6)).join();
      if (!vis.has(k)) {
        vis.set(k, 1);
        Q.push(p);
      }
    });
    let i0 = 0, i1 = 0;
    Q.forEach((p, i) => {
      if (p[0] < Q[i0][0]) i0 = i;
    });
    Q.forEach((p, i) => {
      if (N(S(p, Q[i0])) > N(S(Q[i1], Q[i0]))) i1 = i;
    });
    const l = U(S(Q[i1], Q[i0])), dl = (p) => N(X(S(p, Q[i0]), l));
    let i2 = i0;
    Q.forEach((p, i) => {
      if (dl(p) > dl(Q[i2])) i2 = i;
    });
    const n2 = U(X(S(Q[i1], Q[i0]), S(Q[i2], Q[i0]))), dp = (p) => D(S(p, Q[i0]), n2);
    let i3 = i0;
    Q.forEach((p, i) => {
      if (Math.abs(dp(p)) > Math.abs(dp(Q[i3]))) i3 = i;
    });
    if (Math.abs(dp(Q[i3])) < tam * 1e-4) {
      const c = [...Q];
      for (const p of c) Q.push(A(p, K(n2, tam * 2e-3)));
      return casco(Q);
    }
    const cen = K(A(A(Q[i0], Q[i1]), A(Q[i2], Q[i3])), 0.25), face = (a, b, c) => {
      let m = U(X(S(Q[b], Q[a]), S(Q[c], Q[a])));
      if (D(m, S(cen, Q[a])) > 0) {
        [b, c] = [c, b];
        m = K(m, -1);
      }
      return { v: [a, b, c], n: m, d: D(m, Q[a]) };
    };
    let F = [face(i0, i1, i2), face(i0, i1, i3), face(i0, i2, i3), face(i1, i2, i3)];
    Q.forEach((p, i) => {
      const v = F.filter((f) => D(f.n, p) > f.d + eps);
      if (!v.length) return;
      const ar2 = /* @__PURE__ */ new Map();
      v.forEach((f) => f.v.forEach((a, k) => {
        const b = f.v[(k + 1) % 3];
        if (ar2.has(b + "_" + a)) ar2.delete(b + "_" + a);
        else ar2.set(a + "_" + b, [a, b]);
      }));
      const s = new Set(v);
      F = F.filter((f) => !s.has(f));
      for (const [a, b] of ar2.values()) F.push(face(a, b, i));
    });
    return { P: Q, F };
  }
  function corpo(V, F, o = {}) {
    const pap = papel({ tipo: o.papel, gramatura: o.gramatura, umidade: o.umidade }), cam = o.camadas ?? F.map(() => 1);
    let m = 0, c = [0, 0, 0], area = 0;
    const T = F.flatMap((f, i) => f.length === 3 ? [[f, cam[i]]] : f.slice(1, -1).map((_, k) => [[f[0], f[k + 1], f[k + 2]], cam[i]])).map(([f, n2]) => {
      const [a, b, d] = f.map((i) => V[i]), x = X(S(b, a), S(d, a)), s = N(x) / 2, me = s * n2 * pap.massa_m2, ce = K(A(A(a, b), d), 1 / 3);
      m += me;
      area += s * n2;
      c = A(c, K(ce, me));
      return { p: [a, b, d], n: U(x), s, m: me, c: ce, cam: n2 };
    }).filter((t2) => t2.s > 1e-12);
    if (!T.length) throw new Error("o modelo não tem faces com área");
    for (const l of o.lastros ?? []) {
      m += l.massa;
      c = A(c, K(l.p, l.massa));
    }
    c = K(c, 1 / m);
    const I = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], pt = (p, w) => {
      const r = S(p, c), q = D(r, r);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) I[i][j] += w * ((i === j ? q : 0) - r[i] * r[j]);
    };
    for (const t2 of T) {
      for (let k = 0; k < 3; k++) pt(K(A(t2.p[k], t2.p[(k + 1) % 3]), 0.5), t2.m / 3);
    }
    for (const l of o.lastros ?? []) pt(l.p, l.massa);
    return { T, massa: m, centro: c, area, I, casco: casco(V), pap, V };
  }
  function apoio(B, baixo) {
    const h = B.casco.P.map((p) => D(p, baixo)), mx = Math.max(...h), tol = Math.max(1e-5, Math.min(0.02 * (mx - Math.min(...h)), 4 * B.pap.espessura, 1e-3)), pts = B.casco.P.filter((_, i) => h[i] > mx - tol), e1 = U(Math.abs(baixo[0]) < 0.9 ? X(baixo, [1, 0, 0]) : X(baixo, [0, 1, 0])), e2 = X(baixo, e1), q = pts.map((p) => [D(p, e1), D(p, e2)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), meio = (l) => {
      const r = [];
      for (const p of l) {
        while (r.length > 1 && cr(r.at(-2), r.at(-1), p) <= 1e-14) r.pop();
        r.push(p);
      }
      return r.slice(0, -1);
    };
    const po = q.length > 2 ? [...meio(q), ...meio([...q].reverse())] : q, c = [D(B.centro, e1), D(B.centro, e2)], alt = mx - D(B.centro, baixo);
    let d = 1e9, dir = null;
    if (po.length < 3) d = -1e-9;
    else po.forEach((a, i) => {
      const b = po[(i + 1) % po.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = cr(a, b, c) / L;
      if (x < d) {
        d = x;
        dir = A(K(e1, (b[1] - a[1]) / L), K(e2, -(b[0] - a[0]) / L));
      }
    });
    return { margem: d, altura_centro: alt, inclinacao_graus: Math.atan2(d, alt) * 180 / Math.PI, tomba_para: dir, poligono: po, contatos: pts.length };
  }
  function equilibrio(B, o = {}) {
    const baixo = U(o.baixo ?? [0, 0, -1]), g = o.g ?? 9.81, A0 = ar(o), a = apoio(B, baixo), pos = [];
    for (const f of B.casco.F) {
      if (pos.some((q) => D(q.baixo, f.n) > 0.9999)) continue;
      const s = apoio(B, f.n);
      if (s.margem > 0) pos.push({ baixo: f.n, ...s });
    }
    let tot = 0;
    for (const p of pos) {
      p.peso = Math.max(0, p.margem) / p.altura_centro;
      tot += p.peso;
    }
    pos.forEach((p) => p.chance = p.peso / tot);
    pos.sort((x, y) => y.chance - x.chance);
    let vento = null;
    if (a.margem > 0) {
      const d = a.tomba_para;
      let s = 0, h = 0;
      const mx = Math.max(...B.casco.P.map((p) => D(p, baixo)));
      for (const t2 of B.T) {
        const x = t2.s * Math.abs(D(t2.n, d)) / 2;
        s += x;
        h += x * (mx - D(t2.c, baixo));
      }
      h /= s || 1;
      const w2 = B.massa * g * a.margem / (0.5 * A0.rho * 1.2 * Math.max(1e-9, s) * Math.max(1e-6, h)), esc = B.massa * g * (o.atrito ?? 0.35) / (0.5 * A0.rho * 1.2 * Math.max(1e-9, s));
      vento = { derruba_m_s: Math.sqrt(w2), arrasta_m_s: Math.sqrt(esc) };
    }
    return { em_pe: a.margem > 0, ...a, poligono: void 0, vento, posicoes: pos.map(({ poligono, tomba_para, peso, ...q }) => q) };
  }
  function carga(B, o = {}) {
    const baixo = U(o.baixo ?? [0, 0, -1]), g = o.g ?? 9.81, h = B.casco.P.map((p) => D(p, baixo)), mx = Math.max(...h), mi = Math.min(...h), n2 = 24;
    let pior = null;
    for (let k = 1; k < n2; k++) {
      const z = mi + (mx - mi) * k / n2;
      let F = 0, larg = 0;
      for (const t2 of B.T) {
        const q = t2.p.map((p) => D(p, baixo) - z), cor = [];
        for (let i = 0; i < 3; i++) {
          const a = q[i], b = q[(i + 1) % 3];
          if (a * b < 0) {
            const u = a / (a - b);
            cor.push(A(K(t2.p[i], 1 - u), K(t2.p[(i + 1) % 3], u)));
          }
        }
        if (cor.length < 2) continue;
        const w = N(S(cor[1], cor[0])), pe = Math.sqrt(Math.max(0, 1 - D(t2.n, baixo) ** 2));
        if (pe < 0.2) continue;
        const ht = (Math.max(...q) - Math.min(...q)) / pe, r = B.pap.rigidez_n(t2.cam);
        F += Math.PI ** 2 * r * w * (1 / ht ** 2 + 1 / Math.max(w, ht * 0.2) ** 2) * pe;
        larg += w;
      }
      const pr = B.T.reduce((s, t2) => D(t2.c, baixo) < z ? s + t2.m : s, 0) * g, sobra = F - pr;
      if (!pior || sobra < pior.sobra) pior = { sobra, F, pr, altura: mx - z, larg };
    }
    return { aguenta_g: Math.max(0, pior.sobra) / g * 1e3, peso_proprio_g: pior.pr / g * 1e3, folga: pior.F / Math.max(1e-9, pior.pr), altura_fraca_m: pior.altura, em_pe_sozinho: pior.sobra > 0 };
  }
  function sombra(B) {
    const n2 = 48;
    return [0, 1, 2].map((e) => {
      const [i, j] = [(e + 1) % 3, (e + 2) % 3], P = B.V, a = Math.min(...P.map((p) => p[i])), b = Math.min(...P.map((p) => p[j])), L = Math.max(Math.max(...P.map((p) => p[i])) - a, Math.max(...P.map((p) => p[j])) - b) || 1, G = new Uint8Array(n2 * n2);
      let soma = 0;
      for (const t2 of B.T) {
        const q = t2.p.map((p) => [(p[i] - a) / L * n2, (p[j] - b) / L * n2]), ar2 = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]);
        soma += Math.abs(ar2) / 2;
        if (Math.abs(ar2) < 1e-9) continue;
        for (let y = Math.max(0, Math.floor(Math.min(...q.map((v) => v[1])))); y < Math.min(n2, Math.max(...q.map((v) => v[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(...q.map((v) => v[0])))); x < Math.min(n2, Math.max(...q.map((v) => v[0]))); x++) {
          let ok = true;
          for (let k = 0; k < 3; k++) {
            const [u, v] = [q[k], q[(k + 1) % 3]];
            if (((v[0] - u[0]) * (y + 0.5 - u[1]) - (v[1] - u[1]) * (x + 0.5 - u[0])) * ar2 < 0) ok = false;
          }
          if (ok) G[y * n2 + x] = 1;
        }
      }
      return soma > 1e-9 ? Math.min(1, G.reduce((s, v) => s + v, 0) / soma) : 1;
    });
  }
  function cair(B, o = {}) {
    const g = o.g ?? 9.81, Ar = ar(o), h = o.altura ?? 1, mu = o.atrito ?? 0.35, res = o.quique ?? 0.15, C = B.casco.P.map((p) => S(p, B.centro)), W = o.vento ?? [0, 0, 0], m = B.massa, tam = Math.max(...C.map(N)), T = B.T.map((t3) => ({ c: S(t3.c, B.centro), n: t3.n, s: t3.s / (o.dupla ? 2 : 1), L: Math.sqrt(t3.s) })), I = B.I.map((l, i) => l.map((v2, j) => v2 + (i === j ? m * tam * tam * 2e-3 : 0))), inv = inversa(I);
    let q = U4(o.giro ?? [0, 0, 0, 1]), R = mat(q), x = [0, 0, h - Math.min(...C.map((p) => MV(R, p)[2]))], v = [...o.velocidade ?? [0, 0, 0]], w = [...o.rotacao ?? [0, 0, 0]], t2 = 0, chegou = null, vq = 0, par = 0, max = 0;
    const tr = [], Tm = o.tempo_maximo ?? 20;
    let ac = 0;
    const dt0 = 1 / 1e3, som = B.sombra ??= sombra(B);
    const vel = (p) => A(v, X(w, p)), empurra = (r, j) => {
      v = A(v, K(j, 1 / m));
      w = A(w, MV(R, MV(inv, TV(R, X(r, j)))));
    };
    while (t2 < Tm) {
      R = mat(q);
      let F = [0, 0, -m * g], M = [0, 0, 0];
      for (const f of T) {
        const r = MV(R, f.c), n2 = MV(R, f.n), u = S(vel(r), W), V = N(u);
        if (V < 1e-4) continue;
        const un = D(u, n2), Re = V * f.L / Ar.nu, cf = 1.328 / Math.sqrt(Math.max(30, Re)), tg = S(u, K(n2, un));
        const p = K(n2, -0.5 * Ar.rho * f.s * Math.abs(un) * un * (1.17 + 12 / Math.max(30, Re)) * (f.n[0] ** 2 * som[0] + f.n[1] ** 2 * som[1] + f.n[2] ** 2 * som[2])), a = K(tg, -0.5 * Ar.rho * f.s * V * cf * 2), fo = A(p, a);
        F = A(F, fo);
        M = A(M, X(r, fo));
      }
      const lim = m * (N(v) + 1e-3) / dt0;
      const av = S(F, [0, 0, -m * g]), k = Math.min(1, 0.5 * lim / (N(av) + 1e-12));
      v = A(v, K(A(K(av, k), [0, 0, -m * g]), dt0 / m));
      const Mb = TV(R, M), wb = TV(R, w), gi = X(wb, MV(I, wb));
      let wb2 = A(wb, K(MV(inv, S(Mb, gi)), dt0));
      const lw = 3 * N(wb) + 60;
      if (N(wb2) > lw) wb2 = K(U(wb2), lw);
      w = MV(R, wb2);
      max = Math.max(max, -v[2]);
      const con = [];
      for (const p of C) {
        const r = MV(R, p), z = x[2] + r[2];
        if (z < 4e-4 * 1) con.push([r, z]);
      }
      if (con.length && chegou === null) {
        chegou = t2;
        vq = -v[2];
      }
      const cs = con.map(([r, z]) => {
        const u = vel(r), k2 = (d) => 1 / m + D(d, X(MV(R, MV(inv, TV(R, X(r, d)))), r));
        return { r, alvo: (u[2] < -0.25 ? -res * u[2] : 0) + Math.min(0.3, Math.max(0, -z - 2e-4) * 30), kz: k2([0, 0, 1]), kx: k2([1, 0, 0]), ky: k2([0, 1, 0]), jn: 0, jx: 0, jy: 0 };
      });
      for (let it = 0; it < 20 && cs.length; it++) for (let i0 = 0; i0 < cs.length; i0++) {
        const c = cs[it % 2 ? cs.length - 1 - i0 : i0];
        let u = vel(c.r);
        const n2 = Math.max(0, c.jn - (u[2] - c.alvo) / c.kz);
        empurra(c.r, [0, 0, n2 - c.jn]);
        c.jn = n2;
        u = vel(c.r);
        let a = c.jx - u[0] / c.kx, b = c.jy - u[1] / c.ky;
        const l = Math.hypot(a, b), mx = mu * n2;
        if (l > mx) {
          a *= mx / l;
          b *= mx / l;
        }
        empurra(c.r, [a - c.jx, b - c.jy, 0]);
        c.jx = a;
        c.jy = b;
      }
      if (con.length) w = K(w, 1 - 1.5 * dt0);
      x = A(x, K(v, dt0));
      q = U4([q[0] + 0.5 * dt0 * (w[0] * q[3] + w[1] * q[2] - w[2] * q[1]), q[1] + 0.5 * dt0 * (w[1] * q[3] + w[2] * q[0] - w[0] * q[2]), q[2] + 0.5 * dt0 * (w[2] * q[3] + w[0] * q[1] - w[1] * q[0]), q[3] - 0.5 * dt0 * (w[0] * q[0] + w[1] * q[1] + w[2] * q[2])]);
      t2 += dt0;
      if (++ac % 16 === 0) tr.push({ t: t2, p: [...x], q: [...q] });
      if (con.length && N(v) < 0.02 && N(w) * tam < 0.02) {
        if (++par > 120) break;
      } else par = 0;
    }
    R = mat(q);
    const baixo = TV(R, [0, 0, -1]), tomb = Math.acos(Math.max(-1, Math.min(1, D(baixo, TV(mat(U4(o.giro ?? [0, 0, 0, 1])), [0, 0, -1]))))) * 180 / Math.PI;
    return { chegou_s: chegou, velocidade_chegada: vq, energia_mJ: 0.5 * m * vq * vq * 1e3, parou_s: t2, parado: par > 120, virou_graus: tomb, ficou_em_pe: tomb < 8, deslocou_m: Math.hypot(x[0], x[1]), quadros: tr, centro: B.centro, vacuo_s: Math.sqrt(2 * h / g) };
  }
  var U4 = (q) => {
    const n2 = Math.hypot(...q);
    return q.map((v) => v / n2);
  };
  var mat = ([x, y, z, w]) => [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]];
  var MV = (M, v) => M.map((l) => D(l, v));
  var TV = (M, v) => [0, 1, 2].map((i) => M[0][i] * v[0] + M[1][i] * v[1] + M[2][i] * v[2]);
  function inversa(M) {
    const [a, b, c] = M, r = [X(b, c), X(c, a), X(a, b)], d = D(a, r[0]);
    return [0, 1, 2].map((i) => [r[0][i] / d, r[1][i] / d, r[2][i] / d]);
  }

  // site_gravidade.mjs
  var $ = (id) => document.getElementById(id);
  var n = (v, c = 1) => v.toFixed(c).replace(".", ",");
  var ESC = 0.15;
  var ATR = { mesa: 0.35, concreto: 0.5, grama: 0.6, areia: 0.55, agua: 0.1 };
  function lerCena(grupo) {
    const V = [], F = [], vis = /* @__PURE__ */ new Set(), id = /* @__PURE__ */ new Map(), v = new THREE.Vector3();
    grupo.updateMatrixWorld(true);
    grupo.children.forEach((r) => {
      if (r.userData.solo) return;
      r.traverse((m) => {
        if (!m.isMesh || !m.geometry?.attributes.position) return;
        const p = m.geometry.attributes.position, ix = m.geometry.index, N2 = ix ? ix.count : p.count;
        for (let i = 0; i + 2 < N2; i += 3) {
          const f = [0, 1, 2].map((k2) => {
            v.fromBufferAttribute(p, ix ? ix.getX(i + k2) : i + k2).applyMatrix4(m.matrixWorld);
            const c = [v.x * ESC, v.y * ESC, v.z * ESC], q = c.map((x) => Math.round(x * 1e6)).join();
            if (!id.has(q)) {
              id.set(q, V.length);
              V.push(c);
            }
            return id.get(q);
          }), k = [...f].sort((a, b) => a - b).join();
          if (new Set(f).size < 3 || vis.has(k)) continue;
          vis.add(k);
          F.push(f);
        }
      });
    });
    return { V, F };
  }
  function relatorio(B, e, c, q) {
    const l = ["Peso do papel: " + n(B.massa * 1e3, 2) + " g (" + n(B.area * 1e4, 0) + " cm² de " + B.pap.tipo.toLowerCase() + ", densidade " + n(B.pap.densidade, 0) + " kg/m³)", e.altura_centro < 3e-3 ? "Está dobrado plano, então fica deitado na mesa." : e.em_pe ? "Fica em pé: sim, e só tomba se inclinar mais de " + n(e.inclinacao_graus, 0) + "°." : "Fica em pé: não. O centro do peso cai fora do apoio e ele tomba.", "Jeitos de parar sozinho: " + e.posicoes.length];
    if (e.vento && Math.min(e.vento.derruba_m_s, e.vento.arrasta_m_s) < 40) l.push(e.vento.derruba_m_s < e.vento.arrasta_m_s ? "Um vento de " + n(e.vento.derruba_m_s) + " m/s já derruba." : "Um vento de " + n(e.vento.arrasta_m_s) + " m/s já arrasta.");
    if (e.em_pe && c.aguenta_g >= 1) l.push("As paredes aguentam cerca de " + n(Math.min(99999, c.aguenta_g), 0) + " g em cima (estimativa).");
    if (q) l.push("Queda: " + n(q.chegou_s, 2) + " s (no vácuo seriam " + n(q.vacuo_s, 2) + " s), chegou a " + n(q.velocidade_chegada) + " m/s e " + (q.ficou_em_pe ? "parou em pé." : "virou " + n(q.virou_graus, 0) + "°."));
    return l.join("\n");
  }
  var anda = null;
  function soltar(inclina) {
    const O = window.oficina, S2 = window.sim3d;
    if (anda) cancelAnimationFrame(anda);
    S2.abrir();
    const g = O.grupo(), cena = lerCena(g), sai = $("gSaida");
    if (!cena.F.length) {
      sai.textContent = "Abra um origami no catálogo primeiro.";
      return null;
    }
    const o = { gramatura: +$("gGr").value, papel: $("gTp").value, umidade: +$("gUm").value, altura: +$("sH").value, atrito: ATR[$("sSup").value] ?? 0.35, g: +($("sG")?.value || 9.81) }, B = corpo(cena.V, cena.F, o), a = inclina * Math.PI / 360, q = cair(B, { ...o, giro: [Math.sin(a), Math.sin(a) * 0.6, 0, Math.cos(a)] }), e = equilibrio(B, o), c = carga(B, o);
    sai.textContent = relatorio(B, e, c, q);
    const ob = g.children.filter((m) => m.userData.obj), mods = g.children.filter((m) => !m.userData.solo), eixo = new THREE.Group();
    ob.forEach((m) => m.visible = false);
    const C = B.centro.map((v) => v / ESC);
    mods.forEach((m) => {
      g.remove(m);
      m.position.sub(new THREE.Vector3(...C));
      eixo.add(m);
    });
    g.add(eixo);
    eixo.userData.modelo = true;
    const base = new THREE.Vector3(C[0], C[1], 0), por = (k) => {
      const s = q.quadros[k];
      eixo.position.set(base.x + s.p[0] / ESC, base.y + s.p[1] / ESC, s.p[2] / ESC);
      eixo.quaternion.set(...s.q);
    }, t0 = performance.now();
    por(0);
    const passo = () => {
      const k = Math.min(q.quadros.length - 1, Math.floor((performance.now() - t0) / 16));
      por(k);
      if (k < q.quadros.length - 1 && eixo.parent) anda = requestAnimationFrame(passo);
    };
    anda = requestAnimationFrame(passo);
    return { B, e, c, q };
  }
  window.gravidadePapel = { motor: pluma_exports, soltar, lerCena };
  var t = setInterval(() => {
    const b = $("sSolta"), vT = $("vT");
    if (!b || !window.sim3d || !vT) return;
    clearInterval(t);
    const d = document.createElement("div");
    d.className = "pn";
    d.innerHTML = '<div class="tit">Gravidade do próprio origami</div><label>Papel<select id="gTp">' + Object.keys(TIPOS).map((k) => `<option value="${k}">${TIPOS[k].nome}</option>`).join("") + '</select></label><div class="linha"><label>Gramatura (g/m²)<input id="gGr" type="number" min="15" max="400" value="75"></label><label>Umidade do ar (%)<input id="gUm" type="number" min="0" max="95" value="50"></label></div><div class="bts"><button id="gCai">Soltar o origami</button><button id="gTorto">Soltar inclinado</button></div><p id="gSaida" class="prewrap"></p>';
    b.closest(".bts").after(d);
    $("gCai").onclick = () => soltar(0);
    $("gTorto").onclick = () => soltar(35);
    const lab = (id, nome, un, mi, ma, v, pa) => {
      const l = document.createElement("label");
      l.innerHTML = `${nome}: <b id="${id}s">${v}</b> ${un}<input id="${id}" type="range" min="${mi}" max="${ma}" step="${pa}" value="${v}">`;
      l.querySelector("input").oninput = (e) => {
        l.querySelector("b").textContent = e.target.value;
      };
      return l;
    }, ref = vT.closest("label"), novos = [lab("vU", "Umidade do ar", "%", 0, 95, 50, 5), lab("vAl", "Altitude do lugar", "m", 0, 4e3, 0, 100)];
    novos.forEach((l) => l.className = ref.className);
    ref.after(...novos);
    const cx = document.createElement("div"), bt = document.createElement("div");
    cx.className = "pn";
    cx.innerHTML = '<div class="tit">Acertar o avião</div>';
    bt.className = "bts";
    bt.innerHTML = '<button id="vAcD">Acertar para ir longe</button><button id="vAcT">Acertar para ficar no ar</button>';
    const vs = $("vSim").closest(".bts");
    vs.after(cx);
    cx.append(bt);
    const ac = document.createElement("p");
    ac.id = "vAcerto";
    ac.className = "prewrap";
    bt.after(ac);
    setInterval(() => {
      const cond = $("voCond"), ini = $("smIni");
      if (cond && !cond.contains(novos[0])) {
        const v = $("vT").closest("label");
        novos.forEach((l) => {
          l.className = v.className;
        });
        v.after(...novos);
      }
      if (cond && cx.parentElement !== cond.closest(".pn").parentElement) cond.closest(".pn").after(cx);
      if (ini) {
        const b2 = ini.closest(".bts2");
        if (d.parentElement !== b2.parentElement) b2.before(d);
      }
    }, 500);
    const acerto = (alvo) => {
      const S2 = window.studio, a = S2.aviaoAtual && S2.aviaoAtual();
      if (!a) {
        ac.textContent = "Escolha um avião primeiro.";
        return;
      }
      const r = window.vooFisica.acertar(a, S2.parametros(), alvo);
      if (r) {
        a.lastro = r.lastro;
        a.prof = r.prof;
        $("vV").value = Math.min(15, r.velocidade);
        $("vA").value = r.angulo;
        for (const k of ["vV", "vA"]) $(k).dispatchEvent(new Event("input"));
        S2.simular();
      }
      ac.textContent = r ? "Já apliquei no avião. Clipe no bico: " + n(r.lastro, 2) + " g · borda de trás: " + r.prof + "° para cima\nLance a " + n(r.velocidade) + " m/s e " + r.angulo + "°: " + n(Math.abs(r.distancia)) + " m em " + n(r.tempo) + " s, sem vento." : "Com clipe de até 3 g este formato não planeia: mude a asa.";
    };
    $("vAcD").onclick = () => acerto("distancia");
    $("vAcT").onclick = () => acerto("tempo");
  }, 200);
})();
