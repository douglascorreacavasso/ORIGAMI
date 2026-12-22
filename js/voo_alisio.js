(() => {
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
    return { massa_m2: massa, espessura: esp, densidade: massa / esp, E, rigidez: rig, rigidez_n: (n) => rig * n ** 1.6, vinco: rig / 0.025, tipo: t2.nome };
  }
  function ar(o = {}) {
    const T = (o.temperatura ?? 20) + 273.15, h = o.altitude ?? 0, P = 101325 * (1 - 225577e-10 * h) ** 5.25588, es = 610.94 * Math.exp(17.625 * (T - 273.15) / (T - 30.11)), pv = Math.min(P, (o.umidade ?? 50) / 100 * es), rho = (P - pv) / (287.058 * T) + pv / (461.495 * T), mu = 1716e-8 * (T / 273.15) ** 1.5 * (273.15 + 110.4) / (T + 110.4);
    return { rho, mu, nu: mu / rho, pressao: P };
  }
  function sorteio(s) {
    let a = (s ?? 1) >>> 0;
    const u = () => {
      a = a + 1831565813 | 0;
      let t2 = Math.imul(a ^ a >>> 15, 1 | a);
      t2 = t2 + Math.imul(t2 ^ t2 >>> 7, 61 | t2) ^ t2;
      return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296;
    };
    return { u, n: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()) };
  }

  // alisio.mjs
  var RAD = Math.PI / 180;
  var X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var corda = (pts, y) => {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if (a[1] <= y && b[1] > y || b[1] <= y && a[1] > y) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((p, q) => p - q);
    return xs.length > 1 ? { le: xs[0], c: xs.at(-1) - xs[0] } : { le: 0, c: 0 };
  };
  function camadas(a) {
    let ym = 0, xm = 0;
    for (const [x, y] of a.pts) {
      ym = Math.max(ym, y);
      xm = Math.max(xm, x);
    }
    const k = a.quilha ?? 25, xt = Math.max(1, a.pts.filter((q) => q[1] >= ym - 0.5)[0][0]), W2 = ym + k, H = xm, n = 70, nx = n, ny = Math.max(12, Math.round(n * W2 / H)), dA = H / nx * W2 / ny, p = [], L = Math.hypot(xt, W2), u = [xt / L, W2 / L];
    let fora = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      let x = (i + 0.5) * H / nx, y = (j + 0.5) * W2 / ny;
      const lado = u[0] * y - u[1] * x;
      let dob = false;
      if (lado > 0) {
        const d = 2 * (x * u[0] + y * u[1]);
        [x, y] = [d * u[0] - x, d * u[1] - y];
        dob = true;
      }
      if (y > k) {
        const c = corda(a.pts, y - k);
        if (x < c.le - 1 || x > c.le + c.c + 1) {
          fora++;
          continue;
        }
        p.push([x, y - k, 0, dob]);
      } else p.push([x, 0, Math.abs(y) - k, dob]);
    }
    return { p, dA, k, ym, xm, folha: [2 * W2, H], recorte: fora * dA * 2 };
  }
  function aviao(a, amb2 = {}) {
    const pap = papel({ tipo: amb2.papel, gramatura: amb2.gramatura ?? a.gsm, umidade: amb2.umidade }), C = camadas(a), N = amb2.fatias ?? 12, dy = C.ym / N, fat = [];
    let S = 0, mac = 0;
    for (let i = 0; i < N; i++) {
      const y = (i + 0.5) * dy, c = corda(a.pts, y);
      if (c.c <= 0) continue;
      const s = c.c * dy / 1e6;
      fat.push({ y: y / 1e3, le: c.le / 1e3, c: c.c / 1e3, s });
      S += s;
      mac += s * c.c / 1e3;
    }
    mac /= S;
    const b = 2 * C.ym / 1e3, AR = b * b / (2 * S), mp = pap.massa_m2 * C.dA / 1e6;
    let m = 0, mx = 0, mz = 0, g0 = (a.diedro ?? 0) * RAD, las = (a.lastro ?? 0) / 1e3;
    for (const [x, y, z] of C.p) {
      m += 2 * mp;
      mx += 2 * mp * x / 1e3;
      mz += 2 * mp * (y ? y * Math.sin(g0) : z) / 1e3;
    }
    const papelMassa = m;
    m += las;
    mx += las * 0.06 * C.xm / 1e3;
    mz -= las * C.k / 2e3;
    const xcg = a.cg ?? mx / m, zcg = mz / m;
    let Ix = 1e-9, Iy = 1e-9, Iz = 1e-9;
    for (const [x, y, z] of C.p) {
      const X0 = x / 1e3 - xcg, Y = y / 1e3 * Math.cos(g0), Z = (y ? y * Math.sin(g0) : z) / 1e3 - zcg;
      Ix += 2 * mp * (Y * Y + Z * Z);
      Iy += 2 * mp * (X0 * X0 + Z * Z);
      Iz += 2 * mp * (X0 * X0 + Y * Y);
    }
    {
      const X0 = 0.06 * C.xm / 1e3 - xcg;
      Iy += las * X0 * X0;
      Iz += las * X0 * X0;
    }
    if (a.massa) {
      const f = a.massa / m;
      m = a.massa;
      Ix *= f;
      Iy *= f;
      Iz *= f;
    }
    const cam = 1 + C.p.filter((q) => q[1] && q[3]).length / Math.max(1, C.p.filter((q) => q[1] && !q[3]).length), Lr = C.xm / 1e3, kasa = 1 / (1 / (pap.vinco * cam * Lr) + C.ym / 1e3 / (6 * pap.rigidez_n(cam) * Lr));
    return { a, pap, fat, S: 2 * S, b, mac, AR, m, xcg, zcg, Ix, Iy, Iz, L: Lr, k: C.k / 1e3, g0, prof: (a.prof ?? 3) * RAD, kasa, camadas: cam, papelMassa, folha: C.folha, recorte: C.recorte / 1e6, forma: a.forma ?? 0.01, dam: 1.2 * Math.PI / 4 };
  }
  function placa(AR, al, Re, forma = 0.01) {
    const s = Math.sin(al), c = Math.cos(al), aa = Math.min(Math.abs(al), Math.PI - Math.abs(al)), Kp = 2 * Math.PI * AR / (2 + Math.sqrt(4 + 1.46 * AR * AR)), cur = 1 / (1 + (AR / 2) ** 2), a0 = (14 + 18 * cur) * RAD, f = 0.5 * (1 - Math.tanh((aa - a0) / (6 * RAD))), col = Kp * s * Math.abs(c) + Math.PI * cur * s * Math.abs(s), est = 1.9 * s;
    const fr = 0.2 + 0.25 / (1 + (AR / 1.3) ** 2), Rm = Math.max(200, Re), cd0 = 2 * 1.328 / Math.sqrt(Rm) * (1 + 1.7 / Math.sqrt(Rm)) * 1.1 + forma;
    return { cn: f * col + (1 - f) * est, ca: cd0 * c * (0.4 + 0.6 * f), cp: Math.min(0.5, f * Math.min(0.5, fr + 3.5 * (1 - cur) * aa * aa) + (1 - f) * (0.5 - 0.2 * (1 - aa / (Math.PI / 2)))), kp: Kp, colado: f };
  }
  function forcas(G, v, w, A, gam, chao) {
    const F = [0, 0, 0], M = [0, 0, 0];
    let est = 0, up = 0;
    const cg = Math.cos(gam), sg = Math.sin(gam);
    const soma = (r, f) => {
      const t2 = X(r, f);
      for (let i = 0; i < 3; i++) {
        F[i] += f[i];
        M[i] += t2[i];
      }
    };
    for (const s of G.fat) for (const e of [1, -1]) {
      const n = [0, -e * sg, cg], r0 = [G.xcg - s.le - 0.5 * s.c, e * s.y * cg, s.y * sg - G.zcg], wr = X(w, r0), u = [v[0] + wr[0], v[1] + wr[1], v[2] + wr[2]], vn = u[1] * n[1] + u[2] * n[2], U2 = u[0] * u[0] + vn * vn, al = Math.atan2(-vn, u[0]), Re = Math.sqrt(U2) * s.c / A.nu, p = placa(G.AR, al, Re, G.forma), q = 0.5 * A.rho * U2 * s.s;
      const cn = p.cn * (1 + 0.12 * chao), rx = al > Math.PI / 2 || al < -Math.PI / 2 ? 1 - p.cp : p.cp, x = G.xcg - s.le - rx * s.c, fn = q * cn, fa = -q * p.ca + fn * Math.sin(Math.abs(al)) * Math.sign(fn * al || 1) * 0.35 * chao * (Math.abs(al) < 0.4 ? 1 : 0);
      soma([x, r0[1], r0[2]], [fa, fn * n[1], fn * n[2]]);
      if (G.prof) {
        const z = -q * p.kp * 0.4 * Math.sin(G.prof) * p.colado * Math.max(0, Math.cos(al));
        soma([G.xcg - s.le - 0.65 * s.c, r0[1], r0[2]], [-Math.abs(z) * Math.sin(G.prof), z * n[1], z * n[2]]);
      }
      if (p.colado < 0.5) est++;
      up += Math.max(0, fn) * s.y;
    }
    const nq = 4, ARq = Math.max(0.1, 2 * G.k / G.L);
    if (G.k > 0) for (let i = 0; i < nq; i++) {
      const xi = (i + 0.5) / nq * G.L, r = [G.xcg - xi, 0, -G.k / 2 - G.zcg], wr = X(w, r), ux = v[0] + wr[0], uy = v[1] + wr[1], U2 = ux * ux + uy * uy, be = Math.atan2(uy, ux), p = placa(ARq, be, Math.sqrt(U2) * G.L / A.nu, 0), q = 0.5 * A.rho * U2 * G.k * G.L / nq * 0.6;
      soma(r, [-q * p.ca, -q * p.cn, 0]);
    }
    return { F, M, est: est / (2 * G.fat.length), up };
  }
  function planeio(G, amb2 = {}) {
    const A = ar(amb2), g = amb2.g ?? 9.81, mom = (al, V2, gam2) => {
      const v = [V2 * Math.cos(al), 0, -V2 * Math.sin(al)], r = forcas(G, v, [0, 0, 0], A, gam2, 0);
      return { cm: -r.M[1], F: Math.hypot(r.F[0], r.F[2]), L: r.F[0] * Math.sin(al) + r.F[2] * Math.cos(al), D: -(r.F[0] * Math.cos(al) - r.F[2] * Math.sin(al)), up: r.up };
    };
    let V = 4, gam = G.g0, m = null;
    for (let it = 0; it < 12; it++) {
      let a = null;
      for (let d = -4; d < 34; d += 0.5) {
        const x = mom(d * RAD, V, gam).cm, y = mom((d + 0.5) * RAD, V, gam).cm;
        if (x > 0 && y <= 0) {
          a = (d + 0.5 * x / (x - y || 1)) * RAD;
          break;
        }
      }
      if (a === null) return { equilibrio: false, motivo: mom(8 * RAD, V, gam).cm > 0 ? "cauda pesada: levanta o bico e estola" : "bico pesado: mergulha" };
      m = { al: a, ...mom(a, V, gam) };
      V = Math.min(40, V * Math.sqrt(G.m * g / m.F));
      gam = G.g0 + Math.min(0.7, m.up / 2 / G.kasa * (G.m * g / m.F));
    }
    return { equilibrio: m.L > 0, motivo: m.L > 0 ? "planeia" : "bico pesado: mergulha", alfa_graus: m.al / RAD, velocidade: V, planeio: m.L / m.D, desce: V * Math.sin(Math.atan2(m.D, m.L)), diedro_em_voo_graus: gam / RAD };
  }
  function acertar(a, amb2 = {}, alvo = "distancia") {
    const L = [];
    for (const lastro of [0, 0.25, 0.5, 0.75, 1, 1.5, 2, 3]) for (const prof of [0, 1, 2, 3, 5, 7, 10]) {
      const G = aviao({ ...a, lastro, prof }, amb2), p = planeio(G, amb2);
      if (p.equilibrio && p.alfa_graus < 16) L.push({ lastro, prof, p, G });
    }
    L.sort((x, y) => alvo === "tempo" ? x.p.desce - y.p.desce : y.p.planeio - x.p.planeio);
    let m = null;
    for (const c of L.slice(0, 10)) for (const angulo of alvo === "tempo" ? [5, 25, 45] : [0, 6, 12]) {
      const velocidade = Math.min(alvo === "tempo" ? 14 : 10, c.p.velocidade * (alvo === "tempo" ? 2.2 : 1.15)), v = voar(c.G, { ...amb2, velocidade, angulo, altura: amb2.altura ?? 1.8 }), n = alvo === "tempo" ? v.tempo : v.dist;
      if (!m || n > m.nota) m = { nota: n, lastro: c.lastro, prof: c.prof, angulo, velocidade, planeio: c.p, distancia: v.dist, tempo: v.tempo };
    }
    return m;
  }
  var mq = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  var rot = (q, v) => {
    const c = [q[1] * v[2] - q[2] * v[1] + q[3] * v[0], q[2] * v[0] - q[0] * v[2] + q[3] * v[1], q[0] * v[1] - q[1] * v[0] + q[3] * v[2]];
    return [v[0] + 2 * (q[1] * c[2] - q[2] * c[1]), v[1] + 2 * (q[2] * c[0] - q[0] * c[2]), v[2] + 2 * (q[0] * c[1] - q[1] * c[0])];
  };
  function voar(G, p = {}, lim) {
    const A = ar(p), g = p.g ?? 9.81, R2 = sorteio(p.semente ?? 1), th = (p.angulo ?? 5) * RAD, v0 = p.velocidade ?? 5, h0 = p.altura ?? 1.8, W10 = p.vento ?? [0, 0, 0], z0 = p.rugosidade ?? 0.03, w0 = Math.hypot(...W10), sig = (p.rajada ?? 0) / 100 * (0.3 + 0.45 * w0), Lt = 6, dt = p.passo ?? 2e-3, inc = (p.inclina ?? 0) * RAD, m = G.m, term = p.termica ?? 0;
    let pos = [0, 0, h0], vel = [v0 * Math.cos(th), 0, v0 * Math.sin(th)], q = mq([0, -Math.sin(th / 2), 0, Math.cos(th / 2)], [Math.sin(inc / 2), 0, 0, Math.cos(inc / 2)]), w = [0, 0, 0], gam = G.g0, gd = 0, tb = [0, 0, 0], t2 = 0, n = 0, est = 0, alt = h0, vm = v0, bordo = false;
    const tr = [], Tm = p.tempo_maximo ?? 40;
    let lanc = p.impulso ?? 0;
    while (pos[2] > 0 && t2 < Tm) {
      const ga = pos[2] > z0 ? Math.log((pos[2] + z0) / z0) / Math.log(10 / z0 + 1) : 0, Va = Math.max(1, Math.hypot(...vel)), ex = Math.exp(-dt * Va / Lt), sg = Math.sqrt(1 - ex * ex);
      if (sig) for (let i = 0; i < 3; i++) tb[i] = tb[i] * ex + sig * [1, 0.8, 0.5][i] * sg * R2.n();
      const vz = Math.min(1, pos[2] / 3), ven = [W10[0] * ga + tb[0], W10[1] * ga + tb[1], W10[2] * vz + tb[2] * vz + term * vz], rel = [vel[0] - ven[0], vel[1] - ven[1], vel[2] - ven[2]], vb = rot([-q[0], -q[1], -q[2], q[3]], rel), V = Math.hypot(...vb), hb = 16 * Math.max(0.01, pos[2]) / G.b, chao = 1 - hb * hb / (1 + hb * hb), r = forcas(G, vb, w, A, gam, chao), F = rot(q, r.F), ac = [F[0] / m, F[1] / m, F[2] / m - g];
      if (lim) for (const e of [0, 1]) {
        const d2 = pos[e] - lim[e], x = Math.abs(d2) - 210;
        if (x > 0) {
          ac[e] -= Math.sign(d2) * x * 1.2;
          bordo = true;
        }
      }
      const ma = G.dam * A.rho * G.S * G.mac * 0.5, nb = rot(q, [0, 0, 1]), an = ac[0] * nb[0] + ac[1] * nb[1] + ac[2] * nb[2], k = an * (1 / (1 + ma / m) - 1);
      for (let i = 0; i < 3; i++) {
        ac[i] += k * nb[i];
        vel[i] += ac[i] * dt;
        pos[i] += vel[i] * dt;
      }
      const Ia = ma * G.b * G.b / 16, Ib = ma * G.mac * G.mac / 12, I = [G.Ix + Ia, G.Iy + Ib, G.Iz];
      w[0] += dt * (r.M[0] - (I[2] - I[1]) * w[1] * w[2]) / I[0];
      w[1] += dt * (r.M[1] - (I[0] - I[2]) * w[2] * w[0]) / I[1];
      w[2] += dt * (r.M[2] - (I[1] - I[0]) * w[0] * w[1]) / I[2];
      for (let i = 0; i < 3; i++) w[i] = Math.max(-80, Math.min(80, w[i]));
      const d = mq(q, [w[0], w[1], w[2], 0]);
      q = q.map((x, i) => x + 0.5 * dt * d[i]);
      const nq = Math.hypot(...q);
      q = q.map((x) => x / nq);
      const alvo = G.g0 + Math.max(-0.3, Math.min(0.9, r.up / 2 / G.kasa));
      gam += (alvo - gam) * Math.min(1, dt / 0.03);
      t2 += dt;
      n++;
      alt = Math.max(alt, pos[2]);
      vm = Math.max(vm, V);
      est += r.est > 0.5;
      if (n % (p.cada ?? 10) === 0) tr.push({ t: t2, p: [...pos], v: [...vel], V, q: [...q], al: Math.atan2(-vb[2], vb[0]), diedro: gam });
    }
    const dist = Math.hypot(pos[0], pos[1]);
    return { tempo: t2, dist: pos[0] < 0 ? -dist : dist, x: pos[0], y: pos[1], alt, vmax: vm, estol: est / n, tr, bordo, ar: A };
  }

  // site_voo.mjs
  var VF = window.vooFisica;
  var antes = { geometria: VF.geometria, polar: VF.polar, voar: VF.voar };
  var R = VF.R_MUNDO;
  var val = (id, p) => {
    const e = document.getElementById(id);
    return e ? +e.value : p;
  };
  var amb = (p) => ({ gramatura: p.gsm ?? 75, temperatura: p.T, g: p.g, umidade: p.umidade ?? val("vU", 50), altitude: p.altitude ?? val("vAl", 0) });
  var guarda = /* @__PURE__ */ new Map();
  var corpo = (a, am, fatias) => {
    const k = JSON.stringify([a.pts, a.quilha, a.diedro, a.prof, a.lastro, am.gramatura, am.umidade, fatias]);
    if (!guarda.has(k)) {
      if (guarda.size > 40) guarda.clear();
      guarda.set(k, aviao(a, { ...am, fatias }));
    }
    return guarda.get(k);
  };
  VF.geometria = (a) => {
    const g = antes.geometria(a), G = corpo(a, { gramatura: a.gsm ?? 75, umidade: 50 }, 12);
    return Object.assign(g, { aviao: a, m: G.m, xcg: G.xcg, margem: (g.xac - G.xcg) / g.mac });
  };
  VF.voar = (a, p, sorte, lim) => {
    const am = amb(p), G = corpo(a, am, sorte ? 6 : 12), W = VF.vento(p), s = sorte ? () => sorte() : () => 0, q = { ...am, velocidade: p.v * (1 + 0.1 * s()), angulo: p.ang + 3 * s(), altura: p.alt, vento: W.map((v) => v * (1 + 0.2 * s())), rajada: p.raj, termica: (p.T - 20) * 6e-3, inclina: 7 * s(), semente: sorte ? 1 + Math.floor((s() + 1) * 1e6) : 7, passo: sorte ? 4e-3 : 2e-3, cada: sorte ? 1e9 : 10 };
    const r = voar(G, q, lim), pl = sorte ? null : planeio(G, am);
    return Object.assign(r, { dist: Math.sign(r.x || 1) * Math.hypot(r.x, r.y), massa: G.m, planeio: pl && pl.equilibrio ? pl.planeio : 0, equilibrio: pl, rho: r.ar.rho, G: VF.geometria(a) });
  };
  VF.polar = (G) => {
    if (!G.aviao) return antes.polar(G);
    const am = amb({ gsm: val("vP", 75), T: val("vT", 20), g: val("vG", 9.81) }), C = corpo(G.aviao, am, 12), r = planeio(C, am);
    if (!r.equilibrio) return null;
    const q = 0.5 * ar(am).rho * r.velocidade ** 2 * C.S, f = C.m * am.g / q, h = Math.hypot(1, r.planeio);
    return { alfa: r.alfa_graus * Math.PI / 180, cl: f * r.planeio / h, cd: f / h, planeio: r.planeio };
  };
  VF.planeio = (a, p) => planeio(corpo(a, amb(p), 12), amb(p));
  VF.acertar = (a, p, alvo) => acertar(a, { ...amb(p), altura: p.alt }, alvo);
  VF.motorAntigo = antes;
  VF.voarNoMundo = (a, p) => {
    let r = VF.voar(a, p);
    const lim = 2 * (R - 40), cx = (f) => {
      const v = [0, ...r.tr.map((q) => q.p[f])];
      return [Math.min(...v), Math.max(...v)];
    }, X2 = cx(0), Y = cx(1), c = [(X2[0] + X2[1]) / 2, (Y[0] + Y[1]) / 2];
    if (X2[1] - X2[0] > lim || Y[1] - Y[0] > lim) r = VF.voar(a, p, null, c);
    r.tr.forEach((q) => {
      q.p = [q.p[0] - c[0], q.p[1] - c[1], q.p[2]];
    });
    r.inicio = [-c[0], -c[1]];
    return r;
  };
  var t = setInterval(() => {
    const S = window.studio;
    if (!S?.AVIOES) return;
    clearInterval(t);
    for (const k of ["delta", "largo", "acro"]) {
      const a = S.AVIOES[k];
      if (!a || a.acertado) continue;
      const r = acertar({ ...a, lastro: 0 }, { gramatura: 75 }, "distancia");
      if (r) {
        a.lastro = r.lastro;
        a.prof = r.prof;
        a.acertado = true;
      }
    }
  }, 100);
})();
