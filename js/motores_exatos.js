// MOTORES EXATOS (22/12/2026, pedido do Douglas: usar os motores de dobra novos no site inteiro).
// Junta os motores M11 (estados planos), M13 (dobras compostas), M15 (juiz) e M16 (vela que abre), do pacote MOTORES-ORIGAMI, com o
// motor que o site ja tinha: as dobras simples continuam nele; os passos marcados com "exato" nas receitas usam estes daqui.
// Em todos eles cada pedaco do papel so gira e anda. Nada estica e nada separa.
(function(raiz){"use strict";

// M11 - Papel por estados planos. O papel e' um conjunto de faces; cada estado guarda, por face, a isometria exata
// papel -> plano e a ordem de camadas. Um PASSO liga dois estados por um movimento em que cada face so gira e anda (nunca estica).
// Isometria 2D: [a,b,c,d,tx,ty]  (x,y) -> (a x + b y + tx, c x + d y + ty).   Transformacao 3D: {R:[9], t:[3]} aplicada a (x,y,0) do estado.
const ID2 = [1,0,0,1,0,0];
const ap2 = (m, p) => [m[0]*p[0]+m[1]*p[1]+m[4], m[2]*p[0]+m[3]*p[1]+m[5]];
const comp2 = (m, n) => [m[0]*n[0]+m[1]*n[2], m[0]*n[1]+m[1]*n[3], m[2]*n[0]+m[3]*n[2], m[2]*n[1]+m[3]*n[3], m[0]*n[4]+m[1]*n[5]+m[4], m[2]*n[4]+m[3]*n[5]+m[5]];
const det2 = m => m[0]*m[3]-m[1]*m[2];
const espelho = (p, q) => { const l = Math.hypot(q[0]-p[0], q[1]-p[1]), x = (q[0]-p[0])/l, y = (q[1]-p[1])/l, a = 2*x*x-1, b = 2*x*y; return [a, b, b, -a, p[0]-a*p[0]-b*p[1], p[1]-b*p[0]+a*p[1]]; };
/** isometria 2D que leva os 3 pontos p nos 3 pontos q */
const iso2 = (p, q) => { const u = [p[1][0]-p[0][0], p[1][1]-p[0][1]], v = [p[2][0]-p[0][0], p[2][1]-p[0][1]], U = [q[1][0]-q[0][0], q[1][1]-q[0][1]], V = [q[2][0]-q[0][0], q[2][1]-q[0][1]], D = u[0]*v[1]-u[1]*v[0]; const a = (U[0]*v[1]-V[0]*u[1])/D, b = (V[0]*u[0]-U[0]*v[0])/D, c = (U[1]*v[1]-V[1]*u[1])/D, d = (V[1]*u[0]-U[1]*v[0])/D; return [a, b, c, d, q[0][0]-a*p[0][0]-b*p[0][1], q[0][1]-c*p[0][0]-d*p[0][1]]; };
const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], cr = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], uni = a => { const l = Math.hypot(...a); return a.map(q => q/l); };
const ID3 = { R: [1,0,0,0,1,0,0,0,1], t: [0,0,0] };
const ap3 = (T, p) => { const z = p[2] ?? 0, { R, t } = T; return [R[0]*p[0]+R[1]*p[1]+R[2]*z+t[0], R[3]*p[0]+R[4]*p[1]+R[5]*z+t[1], R[6]*p[0]+R[7]*p[1]+R[8]*z+t[2]]; };
const comp3 = (A, B) => { const R = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R.push(A.R[3*i]*B.R[j]+A.R[3*i+1]*B.R[3+j]+A.R[3*i+2]*B.R[6+j]); return { R, t: ap3(A, B.t) }; };
/** giro de ang em torno da reta p->q (3D) */
const giro3 = (p, q, ang) => { const k = uni(sub(q, p)), c = Math.cos(ang), s = Math.sin(ang), v = 1-c, [x, y, z] = k, R = [c+x*x*v, x*y*v-z*s, x*z*v+y*s, y*x*v+z*s, c+y*y*v, y*z*v-x*s, z*x*v-y*s, z*y*v+x*s, c+z*z*v], T = { R, t: [0,0,0] }, r = ap3(T, p); T.t = sub(p, r); return T; };
/** movimento rigido que leva o triangulo plano (3 pontos 2D) no triangulo 3D congruente */
const rigido = (p, q) => { const b = (o, a, c) => { const x = uni(sub(a, o)), z = uni(cr(sub(a, o), sub(c, o))); return [x, cr(z, x), z]; }, P = p.map(a => [a[0], a[1], a[2] ?? 0]), A = b(...P), B = b(...q), R = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R.push(B[0][i]*A[0][j]+B[1][i]*A[1][j]+B[2][i]*A[2][j]); const T = { R, t: [0,0,0] }; T.t = sub(q[0], ap3(T, P[0])); return T; };
const lado = (p, q, r) => (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
const centro = P => { let A = 0, x = 0, y = 0; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [c, d] = P[(i+1)%P.length], w = a*d-c*b; A += w; x += w*(a+c); y += w*(b+d); } return [x/(3*A), y/(3*A)]; };
const EPS = 1e-9;
class Papel {
  /** faces[i] = {P: poligono no papel, iso: [por estado], f: {} marcas} ; ordem[s] = ids da FRENTE para o FUNDO */
  constructor(P) { this.faces = [{ P, iso: [ID2] }]; this.ordem = [[0]]; this.passos = []; }
  get s() { return this.ordem.length-1; }
  img(i, s = this.s) { const f = this.faces[i]; return f.P.map(p => ap2(f.iso[s], p)); }
  meio(i, s = this.s) { return ap2(this.faces[i].iso[s], centro(this.faces[i].P)); }
  /** corta as faces escolhidas pela reta (p,q) dada no plano do estado atual. Vale para todo o historico */
  cortar(p, q, sel = () => true) { const N = this.faces.length; for (let i = 0; i < N; i++) { const f = this.faces[i]; if (!sel(f, i)) continue; const Q = this.img(i), L = Math.hypot(q[0]-p[0], q[1]-p[1]), d = Q.map(r => { const v = lado(p, q, r)/L; return Math.abs(v) < EPS ? 0 : v; }); if (!(d.some(v => v > 0) && d.some(v => v < 0))) continue;
      const A = [], B = []; for (let k = 0; k < Q.length; k++) { const n = (k+1)%Q.length; if (d[k] >= 0) A.push(f.P[k]); if (d[k] <= 0) B.push(f.P[k]); if (d[k]*d[n] < 0) { const t = d[k]/(d[k]-d[n]), r = [f.P[k][0]+t*(f.P[n][0]-f.P[k][0]), f.P[k][1]+t*(f.P[n][1]-f.P[k][1])]; A.push(r); B.push(r); } }
      f.P = A; const j = this.faces.length; this.faces.push({ P: B, iso: [...f.iso], g: f.g && [...f.g] }); for (const o of this.ordem) o.splice(o.indexOf(i)+1, 0, j); } return this; }
  /** Cria o estado seguinte. grupo(f,i) -> nome; def[nome] = {iso2?: isometria aplicada depois da atual}; blocos = nomes da frente para o fundo.
   *  A ordem dentro do bloco se mantem, ou inverte se o grupo virou de lado. mover(t) -> {nome: transformacao 3D} */
  passo({ titulo, texto = '', grupo, def, blocos, mover, vista = null, dur = 1, extra = {}, pivo = false }) {
    const s = this.s, G = this.faces.map((f, i) => grupo(f, i)); this.faces.forEach((f, i) => { if (!(G[i] in def)) throw new Error('face sem grupo: '+G[i]); f.iso.push(def[G[i]] ? comp2(def[G[i]], f.iso[s]) : f.iso[s]); });
    const o = []; for (const b of blocos) { const l = this.ordem[s].filter(i => (Array.isArray(b) ? b : [b]).includes(G[i])); const nome = Array.isArray(b) ? b[0] : b; if (def[nome] && det2(def[nome]) < 0) l.reverse(); o.push(...l); } if (o.length !== this.faces.length) throw new Error('blocos incompletos em '+titulo+': '+o.length+' de '+this.faces.length);
    this.ordem.push(o); this.passos.push({ titulo, texto, grupoDe: grupo, chave: null, de: s, para: s+1, mover, vista, dur, extra, pivo }); this.faces.forEach((f, i) => (f.g ??= [])[s] = G[i]); return this; }
  /** Dobra(s) simples: [{p,q, move:[x,y] ponto do lado que se mexe, sel, frente:true|false}] simultaneas */
  dobrar(titulo, ds, o = {}) { for (const d of ds) this.cortar(d.p, d.q, d.sel); const s = this.s, g = (f) => { const c = ap2(f.iso[s], centro(f.P)); for (let k = 0; k < ds.length; k++) { const d = ds[k]; if ((!d.sel || d.sel(f)) && lado(d.p, d.q, c)*lado(d.p, d.q, d.move) > 0) return 'm'+k; } return 'fixo'; };
    const def = { fixo: null }; ds.forEach((d, k) => def['m'+k] = espelho(d.p, d.q)); const fr = ds.map((d, k) => 'm'+k).filter((_, k) => ds[k].frente !== false), tr = ds.map((d, k) => 'm'+k).filter((_, k) => ds[k].frente === false);
    const ang = o.angulo ?? Math.PI; return this.passo({ titulo, ...o, pivo: true, grupo: g, def, blocos: [...fr, 'fixo', ...tr], mover: t => { const r = { fixo: ID3 }; ds.forEach((d, k) => { const sg = Math.sign(lado(d.p, d.q, d.move))*(d.frente === false ? -1 : 1); r['m'+k] = giro3([...d.p, 0], [...d.q, 0], sg*ang*t); }); return r; } }); }
  /** desfaz o ultimo passo: volta ao estado anterior com o movimento ao contrario (vinco marcado) */
  abrir(titulo, o = {}) { const p = this.passos[this.passos.length-1], s = this.s; this.faces.forEach(f => { f.iso.push(f.iso[p.de]); f.g[s] = f.g[p.de]; }); this.ordem.push([...this.ordem[p.de]]); const e = f => f.g[p.de]; void e; this.passos.push({ titulo, texto: '', dur: .6, vista: p.vista, extra: {}, pivo: p.pivo, ...o, de: s, para: s+1, volta: p.de, mover: t => p.mover(1-t) }); return this; }
  /** termina o preparo: nivela camadas, liga vizinhos */
  fechar() { this.vizinhos = vizinhanca(this.faces); this.nivel = this.ordem.map((_, s) => niveis(this, s)); this.dobrada = this.ordem.map((_, s) => this.vizinhos.map(v => det2(this.faces[v.a].iso[s])*det2(this.faces[v.b].iso[s]) < 0)); return this; }
  /** Nas dobras simples o maco gira em torno da SUPERFICIE da pilha: oz = altura do eixo, off = distancia ate ele.
   *  transformacao 3D (papel -> espaco) da face i no passo k, instante t; tambem o deslocamento de camada */
  pose(k, t, h = 0) { const p = this.passos[k], T = p.mover(t), base = p.volta ?? p.de; return this.faces.map((f, i) => { const m = f.iso[base], M = comp3(T[f.g[p.de]], { R: [m[0], m[1], 0, m[2], m[3], 0, 0, 0, det2(m)], t: [m[4], m[5], 0] }); const a = det2(f.iso[p.de])*this.nivel[p.de][i], b = det2(f.iso[p.para])*this.nivel[p.para][i]; if (p.pivo && det2(f.iso[p.de])*det2(f.iso[p.para]) < 0) { const z0 = this.nivel[p.de][i], z1 = this.nivel[p.para][i]; return { M, off: h*det2(f.iso[p.de])*(z0-z1)/2, oz: h*(z0+z1)/2 }; } return { M, off: h*(a+(b-a)*t), oz: 0 }; }); }
}
/** segmentos comuns entre faces do papel (aceita vertices em T) */
function vizinhanca(F) { const E = [], V = []; F.forEach((f, i) => f.P.forEach((p, k) => E.push([p, f.P[(k+1)%f.P.length], i]))); const borda = [];
  E.forEach(([p, q, i], x) => { const L = Math.hypot(q[0]-p[0], q[1]-p[1]), u = [(q[0]-p[0])/L, (q[1]-p[1])/L], usado = []; E.forEach(([r, s, j], y) => { if (i === j) return; if (Math.abs(lado(p, q, r))/L > 1e-8 || Math.abs(lado(p, q, s))/L > 1e-8) return; const a = (r[0]-p[0])*u[0]+(r[1]-p[1])*u[1], b = (s[0]-p[0])*u[0]+(s[1]-p[1])*u[1], lo = Math.max(0, Math.min(a, b)), hi = Math.min(L, Math.max(a, b)); if (hi-lo > 1e-7) { usado.push([lo, hi]); if (y > x) V.push({ a: i, b: j, p: [p[0]+u[0]*lo, p[1]+u[1]*lo], q: [p[0]+u[0]*hi, p[1]+u[1]*hi] }); } }); usado.sort((a, b) => a[0]-b[0]); let c = 0; for (const [l, h] of [...usado, [L, L]]) { if (l-c > 1e-7) borda.push({ a: i, p: [p[0]+u[0]*c, p[1]+u[1]*c], q: [p[0]+u[0]*l, p[1]+u[1]*l] }); c = Math.max(c, h); } }); V.borda = borda; return V; }
/** area da intersecao de dois poligonos convexos > eps ? */
function sobrepoem(A, B, eps = 1e-7) { const o = P => { let a = 0; P.forEach((p, i) => { const q = P[(i+1)%P.length]; a += p[0]*q[1]-q[0]*p[1]; }); return a; }; if (o(A) < 0) A = [...A].reverse(); if (o(B) < 0) B = [...B].reverse(); let R = A; for (let i = 0; i < B.length && R.length; i++) { const p = B[i], q = B[(i+1)%B.length], N = []; for (let k = 0; k < R.length; k++) { const a = R[k], b = R[(k+1)%R.length], x = lado(p, q, a), y = lado(p, q, b); if (x >= 0) N.push(a); if (x*y < 0) { const t = x/(x-y); N.push([a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1])]); } } R = N; } return R.length > 2 && Math.abs(o(R))/2 > eps; }
/** altura de cada face na pilha (0 = fundo); faces planas vizinhas ficam no mesmo nivel quando da */
function niveis(P, s) { const n = P.faces.length, I = P.faces.map((_, i) => P.img(i, s)), o = [...P.ordem[s]].reverse(), pos = []; o.forEach((f, k) => pos[f] = k); const pai = I.map((_, i) => i), rz = i => pai[i] === i ? i : (pai[i] = rz(pai[i])); for (const v of P.vizinhos) if (det2(P.faces[v.a].iso[s])*det2(P.faces[v.b].iso[s]) > 0) pai[rz(v.a)] = rz(v.b);
  const S = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (pos[i] < pos[j] && sobrepoem(I[i], I[j])) S.push([i, j]); const tenta = c => { const z = new Array(n).fill(0); for (let k = 0; k <= n+1; k++) { let mu = false; for (const [i, j] of S) if (z[c(j)] < z[c(i)]+1) { z[c(j)] = z[c(i)]+1; mu = true; } if (!mu) return I.map((_, i) => z[c(i)]); } return null; }; const z = tenta(rz) ?? tenta(i => i), m = Math.max(...z)/2; return z.map(q => q-m); }

// M13 - Dobras compostas RIGIDAS: colapso da base quadrada, abrir-e-achatar (cone), petala, reversa por dentro e casco do barco.
// Cada uma e' um mecanismo de 1 grau de liberdade resolvido em formula fechada: as faces giram e andam, nunca esticam.

const S = Math.SQRT1_2, O3 = [0,0,0], cl = x => Math.max(-1, Math.min(1, x));
const pos = (P, f, s = P.s) => ap2(f.iso[s], centro(f.P));
/** Base quadrada (preliminar). Papel com o centro na origem e os cantos em N,S,L,O. Meias-diagonais ja cortadas. */
function colapso(P, o) {
  const s2 = [S,-S], n2 = [S,S], so = [-S,-S], no = [-S,S]; const g = f => { const [x, y] = pos(P, f); return Math.abs(x) < -y ? 'S' : Math.abs(x) < y ? 'N' : (x > 0 ? 'L' : 'O')+(y < 0 ? 'b' : 'c'); };
  return P.passo({ ...o, grupo: g, def: { S: null, N: [1,0,0,-1,0,0], Lb: [0,-1,-1,0,0,0], Lc: [0,1,-1,0,0,0], Ob: [0,1,1,0,0,0], Oc: [0,-1,1,0,0,0] }, blocos: ['S', ['Lb','Ob'], ['Lc','Oc'], 'N'], mover: t => {
    const a = t*Math.PI/2, e = 2*Math.atan(Math.sin(a)), Sg = [0,-Math.cos(a),-Math.sin(a)], N = [0,Math.cos(a),-Math.sin(a)], L = [Math.cos(e),0,-Math.sin(e)], W = [-L[0],0,L[2]], m = (q, x) => [x*S, q[1]*S, q[2]*S], G = giro3(O3, [1,0,0], -a), r = (p, q) => comp3(G, rigido([[0,0], ...p], [O3, ...q]));
    return { S: r([[0,-1], s2], [Sg, m(Sg,1)]), N: r([[0,1], n2], [N, m(N,1)]), Lb: r([[1,0], s2], [L, m(Sg,1)]), Lc: r([[1,0], n2], [L, m(N,1)]), Ob: r([[-1,0], so], [W, m(Sg,-1)]), Oc: r([[-1,0], no], [W, m(N,-1)]) }; } });
}
/** Abre um triangulo-chapeu (apice na origem, lados a 45 graus) e achata na outra direcao. frente(f) diz se a face esta na metade da frente. */
function abrirAchatar(P, frente, o) {
  P.cortar([0,0], [0,-1]); const g = f => (frente(f) ? 'f' : 't')+(pos(P, f)[0] < 0 ? 'e' : 'd'), d = (p, q, a, b) => iso2([[0,0], p, q], [[0,0], a, b]), D = [S,-S], E = [-S,-S], C = [0,-1];
  return P.passo({ ...o, grupo: g, def: { fd: d(D, C, C, E), td: d(D, C, C, D), fe: d(E, C, C, E), te: d(E, C, C, D) }, blocos: ['fd', 'td', 'fe', 'te'].map((x, i) => i === 0 ? ['fd'] : [x]), mover: t => {
    const a = (1-t)*Math.PI/4, b = Math.acos(cl(S/Math.cos(a))), R = [Math.sin(a),-Math.cos(a),0], L = [-R[0],R[1],0], F = [0,-Math.cos(b),Math.sin(b)], B = [0,F[1],-F[2]], G = giro3(O3, [0,1,0], -t*Math.PI/2), r = (p, u, v) => comp3(G, rigido([[0,0], p, C], [O3, u, v])); return t < 1e-9 ? { fd: ID3, td: ID3, fe: ID3, te: ID3 } : { fd: r(D, R, F), td: r(D, R, B), fe: r(E, L, F), te: r(E, L, B) }; } });
}
/** Petala da base passaro. frente: true/false. meia(f): face pertence a essa metade; quad(f): face do quadrante que sobe */
const PET = (() => { const k = Math.tan(Math.PI/8), p = k/(1+k); return p; })();
function petala(P, meia, quad, frente, o) {
  const p = PET, z = frente ? 1 : -1, d = [p,-p], e = [-p,-p], T = [0,-1], T1 = [0,1-2*p], X1 = [0,-p]; P.cortar(T, d, meia).cortar(T, e, meia).cortar(e, d, quad);
  const fora = (c, q) => lado(T, q, c)*(q[0] > 0 ? -1 : 1) > 0; const g = f => { const c = pos(P, f); if (!meia(f)) return 'fixo'; const q = c[0] > 0 ? d : e, s = c[0] > 0 ? 'd' : 'e'; if (c[1] < -p*(1+0) || fora(c, q)) { if (fora(c, q)) return (quad(f) ? 'q' : 'r')+s; if (quad(f)) return 'asa'; } return 'fixo'; };
  const X = x => [x*.5,-.5], def = { fixo: null, asa: espelho(e, d) }; for (const [s, q, x] of [['d', d, 1], ['e', e, -1]]) { def['q'+s] = iso2([T, X(x), q], [T1, X1, q]); def['r'+s] = iso2([T, X(x), q], [T, X1, q]); }
  const bl = [['qd','qe'], 'asa', ['rd','re'], 'fixo'];
  return P.passo({ ...o, grupo: g, def, blocos: frente ? bl : [...bl].reverse(), mover: t => { const a = t*Math.PI, q = [0,-p-(1-p)*Math.cos(a), z*(1-p)*Math.sin(a)], r = { fixo: ID3, asa: giro3([...e,0], [...d,0], -z*a) };
    for (const [s, b, x] of [['d', d, 1], ['e', e, -1]]) { if (t < 1e-6) { r['q'+s] = r['r'+s] = ID3; continue; } const B = [...b,0], Y = tresEsferas(q, S, [0,-1,0], S, B, Math.hypot(.5-p, .5-p)), m = [X(x)[0], X(x)[1], 0]; const c = Y.sort((u, v) => (v[0]-u[0])*x)[0]; void m; r['q'+s] = rigido([T, X(x), b], [q, c, B]); r['r'+s] = rigido([T, X(x), b], [[0,-1,0], c, B]); } return r; } });
}
function tresEsferas(a, ra, b, rb, c, rc) { const s = (u, v) => u.map((q, i) => q-v[i]), d = (u, v) => u[0]*v[0]+u[1]*v[1]+u[2]*v[2], x = s(b, a), l = Math.hypot(...x), ex = x.map(q => q/l), ac = s(c, a), i = d(ex, ac), y = ac.map((q, k) => q-i*ex[k]), m = Math.hypot(...y), ey = y.map(q => q/m), ez = [ex[1]*ey[2]-ex[2]*ey[1], ex[2]*ey[0]-ex[0]*ey[2], ex[0]*ey[1]-ex[1]*ey[0]], X = (ra*ra-rb*rb+l*l)/(2*l), Y = (ra*ra-rc*rc+i*i+m*m-2*i*X)/(2*m), Z = Math.sqrt(Math.max(0, ra*ra-X*X-Y*Y)); return [1, -1].map(g => a.map((q, k) => q+X*ex[k]+Y*ey[k]+g*Z*ez[k])); }
/** Reversa por dentro. K: vertice na espinha; ang(graus): dir da ponta, da linha L e do raio g por onde a aba abre. As duas folhas (frente/tras) abrem
 *  em torno de g ate a ponta poder trocar de lado, e fecham com ela invertida. aba(f): faces das duas folhas; frente(f): folha da frente. resto: 'f'|'t' */
function reversa(P, { K, ponta, L, g }, aba, frente, o) {
  const G = Math.PI/180, u = a => [Math.cos(a*G), Math.sin(a*G)], v = (a, r = 1) => [K[0]+r*u(a)[0], K[1]+r*u(a)[1]], gu = u(g), sg = Math.sign(gu[0]*u(L)[1]-gu[1]*u(L)[0]), sig = Math.acos(cl(gu[0]*u(L)[0]+gu[1]*u(L)[1])), kap = Math.acos(cl(u(L)[0]*u(ponta)[0]+u(L)[1]*u(ponta)[1])), pu = [-gu[1]*sg, gu[0]*sg];
  P.cortar(K, v(L), aba).cortar(K, v(g), aba); const ld = (a, c) => lado(K, v(a), c); const Gr = f => { const F = frente(f) ? 'f' : 't'; if (!aba(f)) return 'n'+F; const c = pos(P, f); if (ld(L, c)*ld(L, v(ponta)) > 0) return 'p'+F; return ld(g, c)*ld(g, v(L)) > 0 ? 'a'+F : 'n'+F; };
  const M = espelho(K, v(L)), dm = Math.acos(cl(Math.sqrt(Math.max(0, Math.cos(kap)**2-Math.cos(sig)**2))/Math.sin(sig))), a3 = (x, y, z) => [K[0]+x*gu[0]+y*pu[0], K[1]+x*gu[1]+y*pu[1], z];
  return P.passo({ ...o, grupo: Gr, def: { nf: null, nt: null, af: null, at: null, pf: M, pt: M }, blocos: [['nf','af'], ['pf'], ['pt'], ['nt','at']], mover: t => { const d = dm*(t < .5 ? 2*t : 2-2*t), R = Math.hypot(Math.cos(sig), Math.sin(sig)*Math.cos(d)), A = Math.atan2(Math.sin(sig)*Math.cos(d), Math.cos(sig)), h = Math.acos(cl(Math.cos(kap)/R)), e = A+(t < .5 ? h : -h), k3 = [...K,0], D = a3(Math.cos(e), Math.sin(e), 0), r = { nf: ID3, nt: ID3 };
    for (const [n, z] of [['f', 1], ['t', -1]]) { const l = a3(Math.cos(sig), Math.sin(sig)*Math.cos(d), z*Math.sin(sig)*Math.sin(d)); r['a'+n] = rigido([K, v(g), v(L)], [k3, [...v(g),0], l]); const c = [D[0]-k3[0], D[1]-k3[1], D[2]], w = [l[0]-k3[0], l[1]-k3[1], l[2]]; void c; void w; r['p'+n] = rigido([K, v(L), v(ponta)], [k3, l, D]); } return r; } });
}
/** Puxar as pontas do quadradinho: o corpo do barco vira para cima e a vela fica no meio. h = meia altura (AM = h*raiz2). ate = angulo final (PI = plano) */
function casco(P, { h, frente, aba, ate }, o) {
  P.cortar([-h,-h], [h,-h], f => !aba(f)); const g = f => { const [x, y] = pos(P, f), s = (frente(f) ? 'f' : 't')+(x < 0 ? 'e' : 'd'); return aba(f) ? 'a'+s : y < -h ? 'c'+s : 'vela'; }, m = [1,0,0,-1,0,-2*h], ro = x => iso2([[0,-2*h], [x*h,-h], [0,0]], [[0,0], [x*h,-h], [x*2*h,0]]);
  return P.passo({ ...o, extra: { parcial: ate < Math.PI-1e-9, ...o.extra }, grupo: g, def: { vela: null, cfe: m, cfd: m, cte: m, ctd: m, afe: ro(-1), afd: ro(1), ate: ro(-1), atd: ro(1) }, blocos: [['afe','afd'], ['cfe','cfd'], 'vela', ['cte','ctd'], ['ate','atd']], mover: t => { const a = t*ate, c = Math.cos(a), zb = h*Math.SQRT2/Math.sqrt(1+c*c), r = { vela: ID3 };
    for (const [n, z] of [['f', 1], ['t', -1]]) for (const [s, x] of [['e', -1], ['d', 1]]) { const C = [0,-h-h*c, z*h*Math.sin(a)], M = [x*h,-h,0], D = [0,-h,0], B = [x*(h-zb*c), -h+zb, 0]; r['c'+n+s] = rigido([[0,-2*h], [0,-h], [x*h,-h]], [C, D, M]); r['a'+n+s] = t < 1e-9 ? ID3 : rigido([[0,-2*h], [x*h,-h], [0,0]], [C, M, B]); } return r; } });
}

/* M16 — Abertura da vela com vinco que rola
 *
 * Passo 12 do barco: puxa-se o papel do fundo, a vela (o "chapeuzinho") deixa de ser
 * uma folha dobrada e vira uma pirâmide, e o casco cede papel para ela.
 *
 * Por que precisa de um motor próprio: no meio da quilha os vincos se cruzam em 90°.
 * Com vincos fixos e faces rígidas, a vela só abriria com o casco colado nela. No papel
 * de verdade o vinco da quilha ROLA: o fundo vira uma ponta e parte do casco passa a
 * ser vela. Aqui isso é exato: a cada instante o papel é cortado na quilha daquele
 * instante e cada pedaço só gira, sem esticar.
 *
 * Medidas em unidades de h (meia diagonal da vela). Em cada quarto do barco:
 *   O  topo da vela      A  canto da vela (plano z=0)     K  fundo da quilha (plano x=0)
 *   T  meio da borda do casco (plano x=0)                 S  ponta do barco (plano z=0)
 *   mu   abertura da vela: ângulo entre o eixo e a linha O-K
 *   psi  abertura do casco: ângulo entre a vertical e a linha K-T
 *   k    quanto a quilha já rolou: |OK| = 1+k e |KT| = 1-k
 * A folha impõe |AT| = raiz(2), o que dá a relação fechada
 *   psi = atan(k / tan mu) + atan2((1+k)cos mu - 1/cos mu, (1+k) sen mu)
 */

const M16_R2 = Math.SQRT2;

function m16Psi(k, mu) {
  return Math.atan2(k, Math.tan(mu)) +
    Math.atan2((1 + k) * Math.cos(mu) - 1 / Math.cos(mu), (1 + k) * Math.sin(mu));
}

function m16Rolagem(mu, psi) {
  let a = 0, b = 1;
  if (m16Psi(a, mu) > psi || m16Psi(b, mu) < psi) throw new Error("M16: abertura impossível para esta folha");
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; m16Psi(m, mu) > psi ? b = m : a = m; }
  return (a + b) / 2;
}

/* Pontos do quarto direito da frente, com O na origem. */
function m16Pontos(mu, psi) {
  mu = Math.max(mu, 1e-7);
  const k = m16Rolagem(mu, psi);
  const ca = Math.SQRT1_2 / Math.cos(mu);
  const A = [M16_R2 * Math.sqrt(1 - ca * ca), -M16_R2 * ca, 0];
  const K = [0, -(1 + k) * Math.cos(mu), (1 + k) * Math.sin(mu)];
  const T = [0, K[1] + (1 - k) * Math.cos(psi), K[2] + (1 - k) * Math.sin(psi)];
  const r2 = 4 - T[2] * T[2], dx = A[0], dy = A[1] - T[1], d = Math.hypot(dx, dy);
  const a = (r2 - 2 + d * d) / (2 * d), b = Math.sqrt(r2 - a * a);
  const S = [(a * dx - b * dy) / d, T[1] + (a * dy + b * dx) / d, 0];
  return { k, O: [0, 0, 0], A, K, T, S };
}

/* Acrescenta o passo ao modelo `n`, logo depois do corpo do barco.
 * h: tamanho da vela; frente(face): pertence ao lado da frente; de: ângulo em que o corpo parou. */
function abrirVela(n, { h, frente, de, mu, psi }, dados) {
  const ult = n.passos[n.passos.length - 1], base = ult.de, fim = n.s;
  const psi0 = Math.PI - de;
  const info = n.faces.map((f, i) => {
    const c = ap2(f.iso[base], centro(f.P)), g = f.g[base];
    return { tipo: g === "vela" ? "v" : g[0], z: frente(f) ? 1 : -1, x: c[0] < 0 ? -1 : 1 };
  });
  const quadro = (t, esp = 6e-4) => {
    const Q = m16Pontos(mu * t, psi0 + (psi - psi0) * t), { k } = Q;
    const p3 = (P, q) => [P[0] * q.x * h, P[1] * h, P[2] * q.z * h];
    const mapa = {};
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      const q = { x, z }, id = "" + x + z, A2 = [x * h, -h];
      // o papel é o mesmo; o que muda é a que plano cada pedaço pertence
      mapa["v" + id] = rigido([[0, 0], A2, [0, -h * (1 + k)]], [Q.O, Q.A, Q.K].map(P => p3(P, q)));
      mapa["c" + id] = rigido([[0, -2 * h], A2, [0, -h * (1 + k)]], [Q.T, Q.A, Q.K].map(P => p3(P, q)));
      mapa["a" + id] = rigido([[0, -2 * h], A2, [0, 0]], [Q.T, Q.A, Q.S].map(P => p3(P, q)));
    }
    const faces = [], poses = [], nivel = [], tipo = [];
    const poe = (f, i, P, tp) => {
      const o = info[i], rolou = tp === "v", e = rolou ? base : fim, c = f.iso[base], niv = n.nivel[e][i];
      faces.push({ P, iso: [f.iso[e]] });
      nivel.push(niv);
      tipo.push({ ...o, tipo: tp, orig: i });
      poses.push({
        M: comp3(mapa[tp + o.x + o.z], { R: [c[0], c[1], 0, c[2], c[3], 0, 0, 0, det2(c)], t: [c[4], c[5], 0] }),
        off: esp * det2(f.iso[e]) * niv, oz: 0
      });
    };
    n.faces.forEach((f, i) => {
      const o = info[i];
      if (o.tipo !== "c" || k < 1e-6) return poe(f, i, f.P, o.tipo);
      // corta a face do casco na quilha deste instante (linha A-K)
      const lado = P => { const q = ap2(f.iso[base], P); return q[1] + h + k * (h - Math.abs(q[0])); };
      const cima = [], baixo = [];
      f.P.forEach((P, j) => {
        const N = f.P[(j + 1) % f.P.length], a = lado(P), b = lado(N), z = 1e-10;
        if (a >= -z) cima.push(P);
        if (a <= z) baixo.push(P);
        if ((a > z && b < -z) || (a < -z && b > z)) {
          const u = a / (a - b), C = [P[0] + u * (N[0] - P[0]), P[1] + u * (N[1] - P[1])];
          cima.push(C); baixo.push(C);
        }
      });
      if (cima.length > 2 && cima.some(P => lado(P) > 1e-10)) poe(f, i, cima, "v");
      if (baixo.length > 2 && baixo.some(P => lado(P) < -1e-10)) poe(f, i, baixo, "c");
    });
    const vizinhos = vizinhanca(faces), dobrada = [];
    for (const v of vizinhos) {
      const a = tipo[v.a], b = tipo[v.b];
      const meio = a.x !== b.x && a.z === b.z;
      const plano = det2(faces[v.a].iso[0]) * det2(faces[v.b].iso[0]) > 0;
      // cor da emenda: fora da vela aparece um lado do papel; fora do casco, o outro
      const quilha = a.z === b.z && a.x === b.x && a.tipo !== b.tipo && a.tipo !== "a" && b.tipo !== "a";
      if ((meio && plano) || (quilha && !plano)) {
        const foraDaVela = a.z * det2(n.faces[a.orig].iso[base]) > 0 ? 0 : 1;
        v.cor = a.tipo === "v" && b.tipo === "v" ? foraDaVela : 1 - foraDaVela;
      }
      dobrada.push(!plano || meio);
    }
    // risco leve onde o papel já teve vinco; dentro da mesma face não existe emenda visível
    const marca = vizinhos.map(v => tipo[v.a].tipo !== tipo[v.b].tipo || tipo[v.a].x !== tipo[v.b].x);
    return {
      Q, tipo, t: poses,
      m: { faces: faces.map(f => ({ P: f.P, iso: [f.iso[0], f.iso[0]] })), vizinhos, nivel: [nivel, nivel], dobrada: [marca, dobrada] }
    };
  };
  n.passos.push({ texto: "", dur: 2.4, vista: "aberto", extra: {}, ...dados, de: fim, para: fim, quadro });
  return n;
}

// ===================== LIGACAO COM O SITE =====================
// Cada modelo exato e' dobrado inteiro uma vez (memo). O passo do site diz: {exato:{modelo, passo, ...}}.
// O encaixe entre as coordenadas do modelo e as do site e' DEDUZIDO dos proprios estados (nada de numero posto a mao):
//   W  leva o papel aberto do site (u,v) ao papel do modelo; entre as simetrias da folha, escolhe a que casa posicao E ordem de camadas
//   P0/P1 levam o plano do modelo ao plano do site no comeco e no fim; no meio o conjunto gira inteiro (rigido).
var MOD={},FEITOS={};
// modelo(id) = inteiro; modelo(id,k) = so ate o passo k, para a folha nao mostrar vincos que ainda nao foram feitos
function modelo(id,k){var ch=k===undefined?id:id+"/"+k;if(FEITOS[ch])return FEITOS[ch];if(k===undefined)return FEITOS[ch]=MOD[id]();
    var alvo=k+1,orig=Papel.prototype.passo,P=null;Papel.prototype.passo=function(o){orig.call(this,o);if(this.passos.length===alvo){P=this;throw FIM;}return this;};
    try{var T=MOD[id]();if(!P)P=T;}catch(e){if(e!==FIM)throw e;}finally{Papel.prototype.passo=orig;}
    P.folha=FOLHA[id];if(!P.nivel)P.fechar();return FEITOS[ch]=P;}
var FIM={},FOLHA={preliminar:{k:Math.SQRT2,giro:Math.PI/4},tsuru:{k:Math.SQRT2,giro:Math.PI/4},bomba:{k:2,giro:0},barco:{k:Math.SQRT2,giro:0,ret:true}};
function areaUV(P){var a=0;for(var i=0;i<P.length;i++){var p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];}return a/2;}
// simetrias da folha: site (u,v) -> modelo (isometria 2D depois da escala k)
function simetrias(M,w,h){var F=M.folha,k=F.k,out=[],i;
    for(i=0;i<8;i++){var a=(F.giro||0)+(i%4)*Math.PI/2,e=i>3?-1:1,c=Math.cos(a),s=Math.sin(a);if(F.ret&&i%2)continue;
        out.push([k*c*e,-k*s,k*s*e,k*c,-k*(c*e*w/2-s*h/2),-k*(s*e*w/2+c*h/2)]);}
    return out;}
var inv2=function(m){var d=det2(m),a=m[3]/d,b=-m[1]/d,c=-m[2]/d,e=m[0]/d;return [a,b,c,e,-(a*m[4]+b*m[5]),-(c*m[4]+e*m[5])];};
function afimFace(f){var P=f.p,b=null,mx=0,i,j;for(i=1;i<P.length-1;i++)for(j=i+1;j<P.length;j++){var d=Math.abs((P[i][2]-P[0][2])*(P[j][3]-P[0][3])-(P[j][2]-P[0][2])*(P[i][3]-P[0][3]));if(d>mx){mx=d;b=[P[0],P[i],P[j]];}}
    return mx>1e-12?iso2(b.map(function(v){return [v[2],v[3]];}),b.map(function(v){return [v[0],v[1]];})):null;}
function achar(faces,u,v){for(var i=0;i<faces.length;i++){var P=faces[i].p,s=0,ok=P.length>2;for(var j=0;ok&&j<P.length;j++){var a=P[j],b=P[(j+1)%P.length],l=(u-a[2])*(b[3]-a[3])-(v-a[3])*(b[2]-a[2]);if(Math.abs(l)<1e-12)continue;if(!s)s=l>0?1:-1;else if((l>0?1:-1)!==s)ok=false;}if(ok&&s)return i;}return -1;}
// placa(estado do site, W, isos do modelo): transformacao plana modelo->site comum a todas as faces, ou null
function placa(E,uv,isoM,W){var R=null,al=[],i;for(i=0;i<uv.length;i++){var fi=achar(E,uv[i][0],uv[i][1]);if(fi<0)return null;var A=afimFace(E[fi]);if(!A)return null;var T=comp2(A,inv2(comp2(isoM[i],W)));
        if(!R)R=T;else for(var k=0;k<6;k++)if(Math.abs(R[k]-T[k])>2e-6)return null;al.push(fi);}return {T:R,face:al};}
// a ordem das camadas do modelo (frente = nivel maior) bate com a do site (c maior = mais alto)? sentido z: +1 ou -1
function sentido(E,P,M,nivel,s){var n=P.face.length,sg=0,I=M.faces.map(function(_,i){return M.img(i,s);});
    for(var i=0;i<n;i++)for(var j=i+1;j<n;j++){var a=nivel[i]-nivel[j],b=E[P.face[i]].c-E[P.face[j]].c;if(Math.abs(a)<1e-9||Math.abs(b)<1e-9||!sobrepoem(I[i],I[j]))continue;var g=a*b>0?1:-1;if(!sg)sg=g;else if(sg!==g)return 0;}return sg||1;}
function em3(T,z){var k=Math.sqrt(Math.abs(det2(T)));return {k:k,R:[T[0]/k,T[1]/k,0,T[2]/k,T[3]/k,0,0,0,z],t:[T[4],T[5],0]};}
function transp(R){return [R[0],R[3],R[6],R[1],R[4],R[7],R[2],R[5],R[8]];}
function mul(A,B){return comp3({R:A,t:[0,0,0]},{R:B,t:[0,0,0]}).R;}
// giro que leva a base A na base B, dado como eixo e angulo
function eixoAng(A,B){var R=mul(B,transp(A)),c=Math.max(-1,Math.min(1,(R[0]+R[4]+R[8]-1)/2)),a=Math.acos(c);if(a<1e-7)return {k:[0,0,1],a:0};if(Math.PI-a<1e-5){var x=[R[0]+1,R[3],R[6]],y=[R[1],R[4]+1,R[7]],z=[R[2],R[5],R[8]+1],m=[x,y,z].sort(function(p,q){return Math.hypot(q[0],q[1],q[2])-Math.hypot(p[0],p[1],p[2]);})[0];return {k:uni(m),a:Math.PI};}
    return {k:uni([R[7]-R[5],R[2]-R[6],R[3]-R[1]]),a:a};}
function suave(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}
// descobre W, P0 e P1 do passo e guarda no proprio passo (nao vai para o JSON)
function encaixe(E,X,fim){var C=X._enc;if(C&&C.E===E&&(!fim||C.B))return C;
    if(X.segue){var a=X.segue._enc;if(!a)throw new Error("motor exato: falta o passo anterior");r={E:E,M:modelo(X.modelo,X.passo),W:a.W,V:a.V,z:a.z,A:a.A,B:null,P0:fica(a,X.segue),P1:fica(a,X.segue),c0:X.segue.centro,c1:X.segue.centro};Object.defineProperty(X,"_enc",{enumerable:false,configurable:true,writable:true,value:r});return r;}
    var r=null,M=modelo(X.modelo,X.passo),p=M.passos[X.passo],s0=p.de,s1=p.para,S=simetrias(M,X.w,X.h);
    S.some(function(W){var V=inv2(W),uv=M.faces.map(function(f){return ap2(V,centro(f.P));}),A=placa(E,uv,M.faces.map(function(f){return f.iso[s0];}),W);if(!A)return false;
        var z=sentido(E,A,M,M.nivel[s0],s0);if(!z)return false;var B=null;
        if(fim){B=placa(fim,uv,M.faces.map(function(f){return f.iso[s1];}),W);if(!B||sentido(fim,B,M,M.nivel[s1],s1)!==z)return false;}
        r={E:E,M:M,W:W,V:V,z:z,A:A,B:B};return true;});
    if(!r)throw new Error("motor exato: o passo "+X.modelo+"/"+X.passo+" nao casa com o estado do site");
    r.P0=em3(r.A.T,r.z);r.P1=r.B?em3(r.B.T,r.z):null;Object.defineProperty(X,"_enc",{enumerable:false,configurable:true,writable:true,value:r});return r;}
// face do modelo -> poligono do site: sempre no sentido do papel aberto; assim a cor de cada lado acompanha a folha sozinha
function sai(P3,uv,cor){var a=areaUV(uv),r=P3.map(function(p,i){return [p[0],p[1],p[2],uv[i][0],uv[i][1]];});if(a<0)r.reverse();return {pts:r,virada:cor,exato:true};}
// quadro do passo: E = estado antes (site), fim = estado depois (site) ou null, A/D = alturas de desenho (em camadas) antes e depois
function quadroExato(E,X,u,gap,alt,fim){var cor=corDe(E),C=encaixe(E,X,fim),M=C.M,p=M.passos[X.passo],t=suave(u)*(X.abre?X.abre():1),K=C.P0.k,h0=X.segue?null:alt(E),h1=fim?alt(fim):null,G;
    var P1=C.P1||(X.fica?fica(C,X):C.P0),q=eixoAng(C.P0.R,P1.R),g=X.gira?suave(t/X.gira):t,c0=C.c0,c1=C.c1;
    if(!c0){c0=C.c0=meioDe(M,p.de);c1=C.c1=X.fica?X.centro||c0:meioDe(M,p.para);}
    var em=function(P,c){return ap3(P,[c[0]*K,c[1]*K,0]);},w0=X.segue?C.P0.t:em(C.P0,c0),w1=X.fica||X.segue?P1.t:em(P1,c1),cm=[c0[0]+(c1[0]-c0[0])*g,c0[1]+(c1[1]-c0[1])*g],wm=[0,1,2].map(function(i){return w0[i]+(w1[i]-w0[i])*g;});
    var R=q.a?mul(giro3([0,0,0],q.k,q.a*g).R,C.P0.R):C.P0.R,poe=function(v){var a=ap3({R:R,t:[0,0,0]},[(v[0]-cm[0])*K,(v[1]-cm[1])*K,v[2]*K]);return [a[0]+wm[0],a[1]+wm[1],a[2]+wm[2]];};
    var esp=gap/K*(X.aperta?1-(1-X.aperta)*Math.sin(Math.PI*t):1); /* aperta: na dobra reversa o papel e' comprimido entre os dedos no meio do movimento */
    if(p.quadro){G=p.quadro(t,esp);return G.m.faces.map(function(f,i){var o=G.t[i];return sai(f.P.map(function(a){var v=ap3(o.M,[a[0],a[1],o.off]);v[2]+=o.oz;return poe(v);}),f.P.map(function(a){return ap2(C.V,a);}),cor);});}
    var T=p.mover(t),base=p.volta===undefined?p.de:p.volta;
    return M.faces.map(function(f,i){var m=f.iso[base],T3=comp3(T[f.g[p.de]],{R:[m[0],m[1],0,m[2],m[3],0,0,0,det2(m)],t:[m[4],m[5],0]}),d0=det2(f.iso[p.de]),d1=det2(f.iso[p.para]),
            n0=h0[C.A.face[i]]*C.z,n1=h1?h1[C.B.face[i]]*C.z:M.nivel[p.para][i],off,oz=0;
        if(p.pivo&&d0*d1<0){off=d0*(n0-n1)/2;oz=(n0+n1)/2;}else off=d0*n0+(d1*n1-d0*n0)*t;
        return sai(f.P.map(function(a){var v=ap3(T3,[a[0],a[1],off*esp]);v[2]+=oz*esp;return poe(v);}),f.P.map(function(a){return ap2(C.V,a);}),cor);});}
function meioDe(M,s){var a=[1e9,1e9,-1e9,-1e9];M.faces.forEach(function(_,i){M.img(i,s).forEach(function(q){a[0]=Math.min(a[0],q[0]);a[1]=Math.min(a[1],q[1]);a[2]=Math.max(a[2],q[0]);a[3]=Math.max(a[3],q[1]);});});return [(a[0]+a[2])/2,(a[1]+a[3])/2];}
// forma que termina em pe: o conjunto gira 90 graus; o alto do modelo vira o alto do site (z) e a frente fica para quem olha
function fica(C,X){return {k:C.P0.k,R:mul([1,0,0,0,0,-1,0,1,0],C.P0.R),t:X.fica};}
// estado do site depois do passo. Plano: faces do modelo no lugar; 3D: o ultimo quadro
function estadoExato(E,X,idx,gap,alt){var cor=corDe(E),C=encaixe(E,X,null),M=C.M,p=M.passos[X.passo];
    if(X.d3||p.quadro)return quadroExato(E,X,1,gap,alt,null).map(function(q,i){return {p:q.pts.map(function(v){return [v[0],v[1],v[3],v[4],v[2]];}),c:p.quadro?i*1e-4:M.nivel[p.para][i]*C.z,virada:q.virada,k:idx,d3:true};});
    return M.faces.map(function(f,i){var I=comp2(C.A.T,f.iso[p.para]),P=f.P.map(function(a){var x=ap2(I,a),b=ap2(C.V,a);return [x[0],x[1],b[0],b[1]];}),v=cor;if(areaUV(P)<0)P.reverse();
        if(P.length&&areaUV(P.map(function(q){return [q[2],q[3]];}))<0)v=!v;return {p:P,c:M.nivel[p.para][i]*C.z,virada:v,k:idx};});}
// lado do papel que esta para cima na folha aberta (true = o verso), a partir de qualquer estado
function corDe(E){var f=E[0];if(f.d3)return f.virada;var a=areaUV(f.p),b=areaUV(f.p.map(function(v){return [v[2],v[3]];}));return (a>0)===(b>0)?f.virada:!f.virada;}
// vincos novos do passo no papel aberto: vale (m=false) ou montanha, vistos pelo lado da cor
function vincosExatos(E,X){var C=encaixe(E,X,null),M=C.M,p=M.passos[X.passo],cor=corDe(E),out=[],s=p.para;M.vizinhos.forEach(function(v,i){if(!M.dobrada[s]||!M.dobrada[s][i]||M.dobrada[p.de][i])return;
    var up=function(f){return det2(comp2(C.A.T,comp2(M.faces[f].iso[s],C.W)))>0?!cor:cor;},a=up(v.a)?v.a:v.b,b=a===v.a?v.b:v.a;out.push({a:ap2(C.V,v.p),b:ap2(C.V,v.q),m:(M.nivel[s][b]-M.nivel[s][a])*C.z<0});});return out;}

// ===================== M17 TORCAO: parede de papel que curva =====================
// Entre o tubo em pe e o quadrado achatado nao existe caminho com paredes duras: com placas planas o papel esticava 13%. Aqui cada parede
// e' uma malha de 6 x 6 que pode CURVAR. As posicoes foram resolvidas uma vez (minimos quadrados: comprimento do papel primeiro, curvatura
// depois) e guardadas na fita abaixo. LIVRE = um andar, com as bordas soltas (caixa). PLANA = andar preso aos vizinhos (torre).
var NMAL=6,TORC=(function(){var A="#$%&'()*+,-./0123456789:;=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_`abcdefghijklmnopqrstuvwxyz{|}~",B=A.length,L={"h":[0.012,0.04,0.08,0.14,0.2,0.27,0.33,0.39,0.45,0.51,0.57,0.63,0.66,0.69,0.72,0.75,0.78,0.8,0.825,0.85,0.87,0.89,0.905,0.92,0.9325,0.945,0.955,0.965,0.97,0.975,0.98,0.985,0.99,0.996,1.0],"s":[0.0,0.02806,0.05575,0.08874,0.12184,0.15757,0.19101,0.22467,0.25858,0.29282,0.32745,0.36264,0.38914,0.41591,0.44301,0.47052,0.49839,0.5242,0.55121,0.5787,0.60527,0.63226,0.65899,0.68622,0.71385,0.74268,0.77231,0.80259,0.83246,0.86193,0.89104,0.92036,0.94826,0.97405,1.0],"q":"h7h7Q#`nh7Q#XIh7Q#Q#h7Q#IYh7Q#B4h7Q#`nh7Q+`n`nQ+XI`nQ+Q#`nQ+IY`nQ+B4`nQ+XIh7Q3XI`oQ3XHXIQ3Q#XIQ3IYXIQ3B3XIQ3Q#h7Q;Q#`oQ;Q#XIQ;Q#Q#Q;IYQ#Q;B3Q#Q;IZh7QDIZ`oQDIYXIQDIYQ#QDIYIZQDB3IZQDB4h7QLB4`oQLB4XIQLB4Q#QLB3IZQLB3B4QL9kh7QT9k`oQT9kXIQT9kQ#QT9kIZQT9kB4QThYgnQ#a4gzQEXmh+QiQGh7QkI~hCQ^BYhNQEa5g{QRa)`UQYXa`bQqQ:`nR$Ir`zQ}BLa*QmXmh+Q}Xa`bR#XTX;R$Q.XIR4IfXUR=B@XbR5QIh7RHQ;`oRCQ/XIRBP~Q#RIIYQ0RTB3Q>RXJ%hERqIt`{RgIgXVRYIYQ0RbILIhRqB'IuRyB]hQS*BOa,S%BBXcRtB3Q>RsB'IuS*AvBPSH:7h_Rk:)a9Rz9yXqS39kQKS+9^J%S29QB]S?hugGQ#aSgaQiY2gzRPQih6RTJEhMR:B}hcQgaTgaQva=`;R+Xv`UR`QQ`oRyJ,a*RsBeaARRY3g{RhXw`URmX^X0RpQ9XJS7IqXcSEBKX{S5Qoh7SXQT`oSKQ9XJSFP|Q%SVIXQ?SnB2QXSqJOhQTJJ2a,T+IrXeSoIXQ?S|I?IwTBAvJ5TOC+hkTuBlaGTaBOY#T?B3QZT>AvJ5T]A[BoU2:di+TV:FacTb:+Y>To9lQuT`9QJPTm97C+U2i-f|Q#aogGR1YQgoS5R,h6S=JehWRsCDhsR+apgHR@aM`#RZY-`JSMQf`pSqJAa7ShBzaVS7YUgoSTY/`JSZXeX%SaQBXLT:IyXrTNBUY8T7R9h9TjQl`qTRQCXLTIPyQ)TeIUQPU,B1QuU-J{h_U}JMa=UGI}XuU'IVQPU9I0J.UpAiJUV#C^i(W%C-adV>B]YBUeB3QyUeAiJVV1ABC4Vs;9iTW7:hb1Vp:;YjVQ9mRFV79EJ~VL8{C^W7i>fVQ#b*g.RXYngcSsRJh7S}K'haSMCei&RLb,g/RfaZ_iS+Y>`@T7Qx`sTfJTaET[C2alSyYugeTDYB`@THXiWxTPQIXPU=J%Y&UVB_YRU9Rbh:U}R'`uUXQKXQUKPuQ.UtIRQcVGB.R7VGKNhlWXJhaNVcJ,Y+V;ITQeVTH~JDWBAZJxWVD8i?Y,CNb&WuBjYcW1B2R@W.A[JyWeA)C]Xg;vixYu;1b]X|:MZ>X59nRwWo98KTX+8eD9Y@iFf1Q#b?ftS#Z*gYTQRdh9T_KBhkT$D&i2RlbBfuS1ad_RSXYL`7T|R+`wUWJeaTUNCDb%T_Z8gZU5YR`7U6XkWqU>QNXWV>J,Y9V`BeYoV=S/h>W7R>`zV_QQXXVLPoQ7W&IOQyWcB+RXWcL%hxY7K'abX#J6YBWPIPQ{WpHpJ`XsAMKCY/DviU[5CpbHYTByZ,X]B1RfXVANKFY>@nD/Zd=hj3^#;^c,[-:bZqY{9qSQYL9-L/Yk8ODy[EiIekQ#bPf_SLZAgQU-R{h;U;KZhtTUDBi;S.bSf`SYaj_>T)YX`0UcR9`}VHJsaeV>CTb9UBZXgRV'Yb`0V$XkWkV+QRX`W>J1YOWgBkZ0W@S[h@XPRTa%WeQVXaWMPhQBX3IKR6X~B(R}Y#L^i(ZvKEawYEJAYZXgIMR9Y/HaJ}ZFA@KnZgE_ii^@D:bk[9C,ZTZ.B1S3Z$ABKsZu@WDd]_>`jM`a=3cZ^>:y[L[i9uT/[-9#Ll[R8;Eb^MiEeIQ#b^fJSuZTgJUcS3h@UsKph}U&DZiDSJbbfLT%am_+TUYb`+VHRFa)W5K#avW,CcbNV%ZwgJVwYo`+VnXiWhVsQTXkX;J5YgXnBpZPXBT-hCYiRka-XmQZXlXNP`QPY@IFRSZ>B$SHZAM>i3]YKeb2ZjJKYvY~IHRVZKHRKD[vA3LA]BFOi{`KDfc3^$C?[$[`B1Sc[OA5LG]P@BEA_X?cjbcB=md+`P;8]+^[9zTo]m8vMQ^;8+FR`Xi:e+Q#bif8TAZdgEV8SDhEVJL%i)UPDoiHScblf:TNak^xU$Yi`)W+RNa3W~K-b-WtCnbcVb[8gEWjY{`'W[XcWgW`QUXxY9J8Z%YtBsZqYCT^hG[&S%a8YwQ^X{YPPUQbZLIARt[ZA|Ss[_N$i?_>L+bM]4JVZ9[;IDRx[gHCKj^JA&Lu^yGHj.bXE:cY_oCS[U^7B2T9]}A)L}_-@,F%aR@rjpf#>RdZbg;X]k`S:&UX_T8oN>`(7yGKbfi)dnQ#bof)ThZogDVgSOhLVyL1i2UuE#iJSybsf-Tuag^kUNYk`)WjRTa@XhK3bCX^CubwW@[VgAX]Z)`'XHXZWjXJQTY-Z5J9ZDZxBt[8ZDU4hL]AS>aF[&Q_Y1ZSPJQv[VI:S=]wAwTF]}NmiIa$LQbi^_JcZ]]WI?SC^&H4L9_y@vMS`VHJj9dhEqd%aaCk]._oB4Ts_P@yM_`h?uFmcLB1jxha?Be,e%=#^RbN:1VIa?8iO0as7nHMduhmdYQ#bre{U2ZugEW3SVhVWFL9i;V8E.iHT/bve~U@a^^cUwYk`.XIRVaQYMK6bZYBCzc/Wv[tg@YNZ2`*Y4XPWqY3QPYC[/J7Zf[zBs[_[AUlhQ^ZSVaV]1QaYH[UP=R4]`I4Sh_5AqTy_=OaiRbfL{c,`-Jp[)^uI8So_BH%LlaJ@jN6b0IVjBfvFSdNcVD+]iaMB7UVa$@oNEbD?dG`eEC[jwkB@:eYgD=P_@dO:AWBc+8fP,cb7gIXg&hNdHQ#bqesUVZwgHWXSZhcWkL>iDVTE5iDT>bvewUdaQ^]VCYh`6Y%RVaeZ.K6btY}C{cCXL]5gBZ=Z9`0YzXDW{YyQJY]]&J4[.]vBp]*]8VIhX_oSqak^9QaYc]VP/RR^gI,T9`JAkUS`RPXiYdEMLcNaVK#[V`4I4TD`[GrMFbs@_Nyc^JkjFh~G=dweKDK^Kc,B>V@bS@eO1cw?RHWg3E:jen#AAf%if>)`.fS:TX@du8eQ.eL7eJki.h9d'Q#bue_Uo['gDW~ShhjX8LMiNVvEJiFTQbzedU{aI^LVeYj`5YYR]asZjK?c/ZZD)cWXw]Rg:ZnZD`.ZVX9X#Z[QIYq]sJ5[P^hBr]P]|V}h]`_T/ax_+QdYx^KP#Rm_hI&TeaPAeV+aPQEigeMMvcnb[K3]#a9I1TqajGcM{d1@QOadyKij^j>GweLfaDj_+dDBFW'cr@[Oze@?;IJhaF?k6oBB,fik+>V`}g}:iY;fF8cR0fv7MKjjJh&ccQ#byeJV'[3g@XCSwhqX^L^iYW8E^iHTbb}ePV3a@^;W&Ym`5Z+Reb&[DKGcH[0D4cmY@]ng3[=ZL`-[+X/X&[8QHZ*^]J7[s_QBu]v^[WUhaaDTIb*_qQgZ1_7OtS,`aH|U5bMA`V_bDR3itfJNEd1cWKE]Mb7I/UEbpGRNUeA@DPGf(LkjskOHXe{gpE._ieTBQWle+@SPifW?%J?i}GOkXpaB{gKlK?-apiE;$Z9gk8dS4h:78Lkk[gncDQ#b|e7V9[=g=X[T'hzXzLkieWOEoiJTnc%e>VFa6^-W@Yn`8ZRRkb7[qKNcb[ZD>d&Y`^/g-[eZU`-[WX%X-[lQFZC_?J8]=`3Bw^B_3X/hdb&Teb:`UQjZK_{OiSKaRHvUecBA[W7c1S%j#gCNsdRdPKX]zc0I/UxcoGDO2fH@7Q0g+Mrk'l^I@fMh}ET`LfaB_XXf;@MQ[gh>mK7k7Hhksr#Cwh)ml?gbcjg;B[9i/8iT>iX7(MqljgYc-Q#c#e)VK[Dg=XkT0i)Y0LuiqW^E|iLTuc)e0VWa+^#WVYm`?ZtRobL]:KSc}[~DDd=Yz^Ng)]/Z^`1]$WvX8]@QDZ`_vJ8]e`kBx^k_dXihgbdU&bMa7QoZh``O^Sob>HqV;d0AWWqcuSwj+h9OJdteGKo^Md'I1VSdiG7OpgI@-Qyh)O#k2mkJ-fzj-F#a1gmBpYIgG@JRRht>]L4lIJ-l'sBDzhao0@LcVl,;e]?jN8tUKju6yN~mwgDbxQ#c&d{V][Hg?XsT7i6Y;L{i|WdF)iNTwc,e'Vi`|]{WkYl`I[4Rqbc]XKWd>]>DHdSZ3^og']UZh`8]KWlXH]kQA[#`KJ8^3a?Bx_:`2YIhjcCUFbaasQu[,a@OST9c$HmVqdtASXPdXTqj0i/P%e9f;L-_$dwI5W2e_G-PUhC@&Rkh}P5k8nuJ}gIk9FTathvC*Z=hO@KSNiz>PM5mTKVl.t`F+i5pRA8dImM=3^Fkj9)V^l26tP4o%g7baQ#c-dlVi[Qg=XvTDiAYDM-j.WjF7iUTzc5dsVs`s]pWzYm`O[JRxbw]qK`dZ]TDRdmZD_4f{]pZs`;]iWcXT^1QB[@`uJ=^]agB|_g`TZ'hjcmUgbrbEQ}[JaqOKT`c]HkWJeRARY.e/Ugj5ijP[eYfzLI_Te]I=WmfHG#Q9i1?{SYigQBkCodKngul+G)bXimCC[.iJ@OTHjv>CN5nOLplHuVG/ioqPB$e;nT=a_Jlv9@WmmD6jQAoog'bVQ#c3dhVw[SgCXsTHiOYAM1j;WeF=iXTuc;dmW%`j]qX-Yk`_[]Rzc5^&Kcdz]dDUe)ZP_Yfz^3[#`F^,WYXj^TQ@[ea>J>_.b-B}`8`tZhhkdDV/c+bxR+[pbHOCU/d6HiX)f+ARYnecVfj6jRQ>ezgfLk`-fFIFXQg1FyR%iy?wTNjQRXkBp_Lkh@m+Gec@jkCc]%jH@XUJkq>;O=oLN@lIvaHDj@rbByf-oi>:`Sn+9_Y&nW6kRXpifsbWQ#c4dmW&[PgPXiTGicY4M/jIWWF9i[TlcDdoW4`_]yX8Yg`u[jRwcU^/Kae@]kDReCZX`$f|^S[1`W^JWOY+^rQ;]2a[J;_bbJB|`ja3[PhldvVXcDcOR7]@byO;UddhHgXjf]AQZVf6Wjj4k;R%f@hRM4`hg0ITY;gvFuRrjb?wUIk9Svk:qYMohen,HJd)klD,]~kE@fVQlj>;PJpGOslBwjIcjisuC{fzp~>{a`o>:'ZAoi6sSxqdfkbYQ#c1dvW&[LgaXZTDixY$M+j]WIF4ifTccTdqWA`R^*X>Y`a2[mRucy^3K_eg]oDPecZ^`Nf~^n[@`j^cWEYL_,Q8]basJ;`;bbBzaCaJ]9hmeCW%c_cyRF]ocHO5VAe5HgYRg+AP[Af`Xmj2ktRkfci2M_aHgoIdZ*hVFsSikB?wVHkvU4k5rDNsi/nzI3dqlaDV^~l:@xW^m^>=Q[q8QEl@xaK$k8tuE#gmr)?dbnpH:S[`pq7#UCrWfcbdQ#c*e,V~[BgwXET:j6XiL}jsW4F)iqTUcedzWN`E^@XBYVaT[mRndF^1KWf4]mDHf'Za`zg(_,[Pa'^yW:Yw_BQ3^:b*J7`wbsBva{a^^&hnelWRc}dGRW^HcqO0W%e]HfZAgQAP]0g)Ytj.lOSYg+ipN0b,hPIxZ|i5FtTgk|?zWKlRVRk-s,O~iVomJ#e`mUE*`'m/A4XpnP>CRur(Rxl4yULJkauwF1has1@Ud#qR;)^'qx78VssNfcbkQ#c$e@Vu[9h3X+T3jRXNLtk1V|E{j&TIc{e#WW`9^VXAYMav[gRjdq^+KSfb]iDBfLZ`aLg+_@[ca@_.W2ZF_QQ0^sb8J6aXc$BtbXal^nhnf/X$d@diRk_#d6O-Whe~Hg[1gqAQ]}gIZwj+lyTHgOjFNabni(J3[sikFwUflS?~XNm%Wkk(saQ+i{pQJqfLn?E_a+mwARZ'o=>JT2rjTHl1z7Mml.vhG@iSt+ALe1rS;c_Jrx7RXJt9fdb|Q#bve_Vf[,hRWhT%jrX,LekNVbEij7T8d6e/Wb`-^xX?YBbE[ZRaeF]|KJg5]_D6fsZ[a}g1_S[wa__@W*Z|__Q,_VbBJ3b>c,Boc9av_]hnfMXUdbe-S%_bdXO,XWfAHi](h/AR^rge[~j%mGU;gsjxO9cVi^JN]pjBF~Vmm&@)YVmRY+jzt7R;jCq5Kkg9o*F>b3neAv[@p)>XURsLUyl$zuO:lRwYHWjCu'BLfAsV=H`qsy7tZ&u(fhc6Q#bgf+VOZuhwW@Snk9W_LOknVBERjMT%dPe@Wi_}_FX9Y3bw[IRTe}]jK>gk]OD(g@ZTbTg9_e]/b'_MV~[__iQ'`AbFJ-c*c.Bhc{a}`LhofgY,e,eJS>`JdwO,YOf[Hk^&hFAS_kg{^)i{mjV1h>kIOtdDj3Jo^tjrG+W|mP@0ZdmxZIjptdSPjfqrLjh*ooG#c@oOBE]_po>iVyt)WPku{LPjluxDIwk2u{CUgQtX>5b>tx8A[guqfkc^P~bPfdV/ZXiJVkSNkcW*L-l2UuE-j`SgdmeYWq_o`&X3X{cZ[0R@fb]NK'hH]6ClgkZHc-gH_u]HbW_[Vw]Q_rPya7bEJ#cyc*BZddb#a?hsg$YeeYeiSZa?e:O-ZVftHk_/hXAQ`kh3_5iun/W/hgkyPZe8jiK7`'kHG6Y=my@9[yn@[mjcu2Tmk+rTMthxp]GpdTp?Bw_+q[>~XQtbY1kb|$RIm3y4KGk{vzDlhcub?0cou}8v^Wvefpd/P}b2gIU^Z5j#V1S(l0VJKalSUEDajqSIe-ewWw_c`nX+XfdFZpR'gJ],Jii'[tCOh;Z7cdgX`&]ac1_gVq^P_xPob7b?Iqdsb|BKeOa}b2hwg8ZBf/f(S{b;eXO0[jg-Hk`@heANaphB`BipnKX0i5lIQEf1kBKda?kyGEZdnA@C^7n_^6jUuUV1kLs1O(iiqIHheiq/CU`XrG?:Z1u7ZskP|NT-mKy|L|ldwxF1irvl@5eDw(9Z`Ow]fudjP}akh5U%YgjZULRVlWUaK1lkThD-j|S&eMfBX$_XahX&XNe;ZPQfh4[^JHi_[LC-hfZ#d@gm`3]{cq_tVn_]`$Pcc@b2IaenbkB7f:avc'h}gM[$fefFTEcAeyO6^-gAHjaXhlAKbyhMaPijnfY7i_lxR8g*kzL9b]lPGU]9na@N_Ynz_ajDuuWYkesoPCjSr;Ikf}r$D8b/s1?V[vue]_k5|wUumTzjN`m=x{G_jww{AHfqx4:KbHx]g#eGP|aJhsT>YBk*TaR,ltTsJclzT*C]k(R_emfeX)_TbaW|X=f-Z.QLht[-J+j4Z|Bki0Ygdug|`;^9dW_zVp`j`)PYdEa}IRffbSB(g$aicsi#gW[`g?fYTmdFf6O@_PgPHlbqhmAJd$hObWicnsZ9j'm@S+gylPLpcul~Gg^mnx@[`{o/a)j7v(X}kwtBQ^k0s&Jqh'rqD{cYsq?q^_v)_Ik#}0W^mU{IPBmaywI3khy*B_h1y;;Dd5y]g.f3P{a)iQSTXukHSnQ[lxSzJ4lpS@C)j{R5f2g3X/_WcdWzX+fwYcQ.iJZPIijSZEBJiJYHeOh3`E^VeG`%Vxb$`0POeHafICgTb1AtgaaVdci%ga]CgrfsU@eJfUOM`|g]Hmd-hfAIe)hLcbiYn}[Bj@miT(h`m-MRe+mTGy`Io-@kbHo>bSj&v6ZHkwtvS#kRsuL%hvshEjd{tV@/`KvBa>jg}FYJm=|+R*mbzzJml8z>D$i5zI=Geqz`g9g+P{`fj%RlXLkKRvQ,lXRzIcl@ROBQjWQgfSghX4_bdmW}WvgXY8PmibYkIIjSYcB(iPY&f)hK`N^yf7`1W+cC`;PEf>aGI1h-aeAdh/a>eSi'gk^-h@g4UyfDf|O_bRgiHle;hVAHf%hDdoiMo+]MjCn:U,i-mnN>f.n.H1b*o:@zcqoGd'ilvE[rk]uQTKkMtpM>iGtfF_f.u=@Lb9vVc;jF}Z[8l[|mSrm3|&LQl6{VEMis{Z>Qg={agHgyP{`Mj3R(X+k&R'PekjR&I@kFQgB'ivQAfwh9X9_seqX)Wmg}XnPViVY.I1j/Y(Ali?Xcf^h_`V_Gfw`CWBd_`IPAf{a*I&hFa;AYhEa%fAi$gu^uhUgTV]g(gHOud$gtHof6hEAJflh8exi;o7^Sj+niV0i3nQO+fsncHIceoDA0e.oKePiPvT^6j~v*UmjwueNSiJu_GUfzu{@lc{vee-iy}o]tkV}MUPl/}&N+kZ|gFri{|f?`h8|ag]hHP}`EikQLW}j9QIPYjaQHI3j?Q:Aqi8Q*gAhRX@`.fdX3Wrh/XTPSi3XaI-iVX^Agh~XOg4hc`__sgH`TW^em`VPIgJ`tI)hI`|A_hK`rg'hsh#_[hVgpW=gSgjP5eDh#H|fzh8AWgEh2frh~oD_Li[o0W(h|o'OngFo/Hhe2oLAJf5oNfai-vc_Aj0vSVwj+vFOWi.vBHCgNvOA6eLvofUiH~%_4jE}yVkjp}iOFjY}ZH'iV}Y@ehS}UgthOQ#`Qi'Q+X+i;Q+PciNQ*I>i9Q'AuhdQ#gjhQXE`KgJX@X)h5XJPbhfXLI;hwXLAsh]XHgfhU`h`Cgn`eX#fw`eP_go`nI:hC`pAqhF`mgbhZh/`;hIh*Wtguh(PXfah/I7gYh5Aogoh3g]h^oR`7h}oMWnh^oKPLgnoLI0fXoUAjg7oVgXhbvv`3i6vrWki4voPFhdvmI%gsvpAcfkvzgUhl~;`0i=~;WhiT~7PBiL~3Hzhy~3AVhK~1h7h7Q#`nh7Q#XIh7Q#Q#h7Q#IYh7Q#B4h7Q#h7h7XI`nh7XIXIh7XIQ#h7XIIYh7XIB4h7XIh7h7`n`nh7`nXIh7`nQ#h7`nIYh7`nB4h7`nh7h7h7`nh7h7XIh7h7Q#h7h7IYh7h7B4h7h7h7h7o^`nh7o^XIh7o^Q#h7o^IYh7o^B4h7o^h7h7w&`nh7w&XIh7w&Q#h7w&IYh7w&B4h7w&h7h7~L`nh7~LXIh7~LQ#h7~LIYh7~LB4h7~L"},P={"h":[0.012,0.04,0.08,0.14,0.2,0.27,0.33,0.39,0.45,0.51,0.57,0.63,0.66,0.72,0.75,0.78,0.8,0.85,0.89,0.92,0.945,0.965,0.98,0.99,0.996,1.0],"s":[0.0,0.02427,0.05334,0.08897,0.12483,0.16393,0.20058,0.23778,0.27581,0.31498,0.35493,0.39255,0.42248,0.47432,0.50481,0.55078,0.58379,0.62143,0.69772,0.76755,0.81562,0.84982,0.89398,0.93062,0.96432,1.0],"q":"h7h7Q#`nh7Q#XIh7Q#Q#h7Q#IYh7Q#B4h7Q#`nh7Q+`n`nQ+XI`nQ+Q#`nQ+IY`nQ+B4`nQ+XIh7Q3XI`oQ3XHXIQ3Q#XIQ3IYXIQ3B3XIQ3Q#h7Q;Q#`oQ;Q#XIQ;Q#Q#Q;IYQ#Q;B3Q#Q;IZh7QDIZ`oQDIYXIQDIYQ#QDIYIZQDB3IZQDB4h7QLB4`oQLB4XIQLB4Q#QLB3IZQLB3B4QL9kh7QT9k`oQT9kXIQT9kQ#QT9kIZQT9kB4QTh7h7Q#`nh6Q#XHh6Q#Q#h6Q#IZh6Q#B4h7Q#`oh7QH`n`nQ:XI`nQ@Q#`nQCIZ`oQGB4`oQJXJh7QbXI`nQVXHXIQXQ#XIQ_IYXIQdB3XJQgQ%h7QvQ$`oQmQ#XIQoQ#Q#QuIYQ$Q|B3Q$Q}I[h8R-IZ`oR(IZXJR+IYQ$R0IXIZR6B3I[R8B6h9RFB5`pRDB5XKRGB4Q%RKB3I]ROB2B6RT9nh:Rk9m`qRk9mXLRk9lQ&Rk9kI]Rk9jB7Rkh9h3Q#`ph1Q#XKh2Q#Q&h3Q#I^h5Q#B8h7Q#`sh4Qi`p`kQZXJ`kQ]Q%`mQ`I[`oQeB6`qQiXPh7R@XL`mR2XIXHR6Q#XIR9IZXKR@B4XNRDQ+h9RlQ(`pRcQ%XKReP}Q%RkIWQ'RrB2Q)RuIdh=S;Ia`tS6I]XNS:IYQ)SAIUI`SDB/IbSHBAh@SoB=`wSnB9XRSrB5Q-SwB1IdSzB,B>S|9zhDTV9w`{TV9sXVTV9oQ1TV9kIiTV9eBDTVh3h2Q#`kh+Q#XHh*Q#Q$h+Q#I]h-Q#B7h/Q#`sh5R9`m`kR,XH`hR*Q#`iR-IZ`lR2B5`pR9XTh8S8XM`oS+XFXIS/P}XIS0IWXLS6B2XPS=Q3h>T-Q,`uT$Q%XOT'PyQ)T-ISQ,T3B-Q0T6IphDT~Ii`{TzIbXVU$IYQ1U*INIhU+B(IlU/BQhKU}BIa'U}BBX_V(B9Q9V-B/IqV0A}BLV.:5hTW7:-a/W7:%XhW79xQDW79mI|W79aBXW7h.h-Q#`ig{Q#XFgxQ#Q$gyQ#I_g}Q#B;h'Q#`xh2Rl`l`gR`XG`aRVP~`bRVIZ`hR_B6`qRmX`h:T3XR`pT'XDXJT,PzXIT'ITXOT-B/XXT7QEhEULQ6`{UDQ)XUUHPsQ/ULIMQ4UPB'Q=UTJ+hQVeIxa,VaIkXeVkIYQ?VqICIuVlAyI~VqBoh`X,B_a;X+BRXuX9BBQQXBB,J,XBAkBeX8:]hpYu:MaMYu:=Y*Yu:*QeYu9qJCYu9XB}Yuh&h&Q#`dggQ#XDgbQ#Q%geQ#IbglQ#BAgwQ#`~h/SA`i`bS5XE`US+P}`WS+IZ`cS2B7`rSBXqh>U7XY`qU-X@XKU2PuXJU,IPXTU1B,XcU:QchPW#QHa*VwQ.XaV{PiQ:W#ICQCW'AyQRW+JShfXkJ7aCXhIzX{XqIZQVXvI/J1XpAeJAXuCGi#ZbC)a_ZaBlY>ZpBMQwZwB&JTZwALC1Zm;CiB^#;%a}^#:cY^^#:BR?^#9wJ|^#9IC_^#g{gzQ#`_gRQ#XBgKQ#Q%gNQ#IegZQ#BFgkQ#a&h+Se`e`]S]XB`JSUP{`NSTIY`]SZB9`qSfY(h@V*Xb`sU~X9XMV'PpXLU~IKXYV&B(XoV-R'h[XBQ]a5X;Q3XmX>P^QHXBI7QTXFAmQkXHK&h{ZYJYaZZVJ/Y8Z^IZQrZbHwJNZ]APJfZbD)iF]{CXb)]zC.Yf^)BZRF^/A{K&^.A+Cc^'=2is`a;abV`a;2Z9`a:]R{`a9~Ka`a97DH`agrgpQ#`Xg;Q#X?g0Q#Q%g5Q#IhgFQ#BMg[Q#a+h'T+`_`UT&X=`@S~Pw`DS}IX`UT$B:`pT+Y?hDVwXj`wVqX1XPVwPiXPVtIEXbVvB#X}VzRPhiYaQwaEY]Q;X}Y]PNQZYaI(QkYeA_R-YeKci9]JK'aw]GJGYX]KI[R7]MH^Jt]JA6K9]PDwio`9D6bV`9CUZ:`ABkR{`DAsK``C@aDF`?>4jQcB=Nc9cB;iZ}cB:}ShcB:*LScB9$E@cBgng^Q$`YfuQ#XCfiQ#Q,fsQ#Isg.Q#B]gNQ#a;gyTT`_`JTSX=`/TMPy`6TKI]`QTNBB`vTTYchEWlXy`xWgX,XSWoPcXUWlI@XoWmA{Y9WqS-hx[#R=aVZyQFY4ZzP?Qq[#HuR.['AORX[(LTiX_6K^b>_1JeY~_4I_Rc_6H@KH_3@tKw_;F#jDbNE&c0bND+ZvbTC&S`bWAkLJbU@0E8bO?Qk9e~>Rd(f#=T[sf#;NTef#:9MWf#8mFNf#gogCQ%`afDQ#XMf8Q#Q;fJQ#J)foQ#BsgAQ$aVgiU'`e`:U+XC_uT|Q$`&TwIf`MTzBNa&U'Z8hCXfY6`wX_X*XUXlP`X[XgI>Y%XhA{Y]XlSwi+]BRkah]9QWYI];P.R/]BHeRT]HA@S4]IMZiy`zLFbe`tK0ZN`xIeS7`yGyL%`s@RLia%GBjzd]F'cnd]Dm[^deCHTNdiAgMBdd?TF>dXA2l+h_?rd~h`>V]uha=1Uoha:VNmha8_Gqhagkg'Q'`geeQ#XWeZP~QIeuQ#J;fLQ#C-g-Q$argXUV`k`+UbXH_ZUOQ+_nUGIo`GUKBZa2UUZqh@Y_YP`wYVX(XYYjP]XcYcI;Y:YcA|Z'YgTni9^aSBa{^VQkYa^WOzRN^aHTS&^iA/Su^kNnj>bcM8c/bZK`Z}b_IpSnb_GVLhbW@1MfbkHtkRfkG8dPfkEa]HfvCuUBfzAhNBfr>yGQf_C+lwk>AKewkA?l^wkB>%V}kB;$P,kC8]IBkBg'gHQ+`8e@P}X,e&P}P}e9P~IreiQ#BgfIQ%aRgsV)`J`DV?X(_OV#Ph_TUsIP`)UxB?`rV)ZnhWZXYCa3ZNWnXsZiPEXkZ_H~Y=Z^AdZ(ZcU-iR`#SMb9_qQiY}_sOfRo`#H?SB`/@uT5`1OKjVdJMbcNd@Ky[CdEIvT8dDG>M;d9?vN@dTIqkphyH%dshyF@]pi*DDUqi/AyNyi#>ZH@hdDNm=mwB_fDm}@q_Jn#>vWVn$;cPln%9#J3n%g+g)Q-`OdKPyXDdFP|Q9dlP~J0eMQ#C'f?Q&asg[VK`]`/VgX9_/V>Px_?V-Ic`&V5BTa*VK[@hJ[+Y[a*Z{WwXm[@PMXk[1I*YL[/AoZJ[8UgiR`]Sqb>`LQzZ)`OOcR|`_H=S_`m@tTc`oP4jbe3N6c_e&L?[Xe0J(TSe/G.Mad|?iNweAJkl*irHge3irFy^3j,DmV8j5B-OJj%>?I%iVEmmZo7Cjfgo?Ak_roB?_X(oC=;QCoF9NJloHf%eKQ(bF_+P}Z)`bPyRwb$P|Kmc=Q#DcdeQ'c9euW~a^^VXDYN[DW)R3]IVoK9_mWYD>b#X+^*g(^-Ze_x]^XuWj^FQNXI^(J6Yo^&C0[k^HW%h`avTPaaa>RMYOaQP7RDb#HyS}bPAbUlbaQ+j=etNZcGeXLj[>e{JCT@eyG4MVe]@*OWfEL'kqk$ISe%jwGy]vkHFTUdl3CmNrky>?Iij_IIlqqzF}f%q{Da_1r#B5WFr&?iPRr)=NIFr%eTeUQ(b1^}Q%Ym`%PyR_a;P{KSb@P}DYdBQ(b|f'X%aI^cXRYF[*W?R']8W6K1_rX$D.aoX6]VgD]kZO`/]pXkW{^qQDX_^cJ+Z%^[B{[t^mW4hkbSTFawagR(YkaZP*RZb[HrTHcFAXV/cFQ|j9gJNlc_fHLg[WfWJ5T[fPG'MrfG?~O}g>Lfkul;J'e0l*H-^,l8FrUom#D0Nwl}>8J>klJElgs=Gie}s;F)^{sEC>W@sG@aPUsH=^Iks?e%e-Q&a}^CQ+YX]aPwR5]9PsKna#Q#E%c]Q*bqeeX0a2^IX_YVZ#WhRR]UXCKG_IXHDJaVXD]ng,^DZg_o^NY*Wc_aQ^Xc_]JLZj_yC3]#_=X,hHcpTtafb]RUYWbhP7RKc7HzTCcbAlVGd'RAj5g~OBcTg;LR[kf`J8T_fsG'Mqfv@+P9gsMZk`mKJydwm:Hz]xm8FgUym@D}N`mv>KK-m%Kil9t_I2eJt[GM^At_GAV#tlB}O}tj>(JBtXeacwQ%bD]8Q*Z&ZXPvRQZePwL``>Q$F-cZQ(cmd[X5aQ]OX]Z%Y-X$R{[XX@L6_FXPEFasXG_'f?^X[@_@^[YHW;`)R(X_`'J}Z}`/Cu]o_YY7h-ckUeaUbyRvYZb|P;RYckI9U3dZB1WXd]TFiuh~PZc_g}ME]*gJJTU4gRFkNggP@4QthzOakfnDLWe2n2J#^En)GeVJn9D|ONnU>4LimyMmlIuTJkehuQI$^]uUHaV5u_CqPJu`=oK{uOdkdUQ%aB]yQ+YRYsP{Q}Z/PtL%_]P}ERbzQ(bje@X,`_^-X_YLY=X8R+Z;X0KJ^9X;De`}XA^xfd_5Zs_o_'XwWe`DQSXH`4JKZG`1CK]P_sY^hEdvUzaud1R{Z#d,P*S*dvI%UZecAwX$e_UBj%jYQZckiwNK]3i]K0UYiZFeO_iL@/R}jhQUkXpbN0e3pNK_^FpRIDVLp^E3P@pU>3N=p/OSlEwiL0ewwfJ6^swmITVLwvDcPawo=qM_wcd|irQ#^/gRP~U|f_Q#Njf5Q#GVeoP~@BeWP~_5ijUN^lb;V$VHacVZO(aQVnGia#V^@P`5V4Zcj1[tYObu[uVR[3[VO5[j]XGh[y]h@A[?]EXhjPc{WSc7c{TJ[RcZNsVkc+GZX7d)@)Xgd1WHj_k/VPcGk5Sb[NjyN5VJjRG,T_jL?tV[k+V%jqr@U0c[rGSD[Jr>N)V)r#FxT2qy?_U7r6U0j~yXT>ciy]S-[HyZN3UjySF~SdyP?RTHyTeOiyP~^Dh8Q#V,gKQ#NqffQ#GYf3Q#@AeyP~_}j$Un^{b_UfVYbOVWO:a=V)Gs`JUi@N`3Un^%j(]|[hbr]aVr]L]*OK]P]LG{]$]F@L]1]`^UiceD[JbTd{V_[idXOLYhdGH&Zcdb@f]Ae#_whqlU[bb)l:VQ[Zl%OOY%ksH)Ynl#A?]|l?^[i1si[Pa~sZVP[JsKOTXcsDH*Y:sJA'[]s]`(hOzw[QatzwVO[@zuOSXZzsH-YBztAg^6zugfgoQ#`TfXQ#X9fKQ#P{fMQ#IcfeQ#BLg?P~cShOVy`aaeVQX;b-W*PpahVhIGalVXA{bHV_bChL_4_?ai^dX,]n^2Pa^X^KI3^|^JAi`,^fbvgmfP_#aHf%Wz]#e_PS[;eSI4]_eeB+_yf)c|fama_'`~mDWp[km-PPZRl}I2[gm,Bi`HmIb]gEtq^s`xtdWk[_tUPRZ#tNI2[CtSB:_-tgcmfQ|%^k`y|%Wj[N|#PPYy{}I4[:{~C*`Q|#geh0P}`Ng&Q#X/fuQ#PnfyQ#IQg1Q#B5g`P~eIhLWt`Vc#W1X2cMWZPhcAWPIAcAWDAwcyWNd]h;`._tb]_TX'_o_+P_`Z_EI4`v_CAmb(_[dhg_gH__b4fvWz^wfTPU^FfNI2_9fYA}a:fxe>fcn]_Vamn9Wy^?m|PS]ZmwI1^Cn#BBa(n>cpgXug_Ia[uZWs^-uJPU[suDI4^(uJB(`=u^dpfj|x_=ad|xWt]o|uPS[i|sI6]o|tBkaQ|uh6h7P|`mgzQ#XHh,Q#Q$h=Q#I]hQQ#B6hiP~g7h7X3`gdiWaXDeHWxPzemW~IUefWtB0f&Wwfmh+`N`Kd>`)X6bb_qPtc_`)IMck`&B)d_`3f`gogh`@cygNX1axg:Piaig:IIbZgDB+cugRfXgZo%`:c]npX1aGncPha0naIFaqnhB1cPntf?gbv@`7cGv5X1a(v-Pg`bv,IIanv0B0c?v;f7ge}Y`1cI}WX/`z}VPh`O}VINat}VBPdM}Vh7h;P~`mh:Q#XGhGQ#P~hTQ#IXhbQ#B1hiQ#gqh8XA`if)X)XEf]X5P{frX6IVfeX0B0fyX3g_h0```]ej`NX>dc`DPxeF`OIReG`LB.f&`SgUh%h#`WeMgrX;d/giPsd%giIPdYgnB.eQgugLgzoB`Ve1o8X;cio3Prc]o2INd(o5B2e@o=gGgwvb`Te&v]X=cNvXPrcDvXIQd9vZB/e*vag@h$~$`Se#~#X;cJ~#Prc=~#IXd_~#B?f+~#h8h8Q#`ohHQ#XIhTQ#Q#hbQ#IYhmQ#B2hlQ#h.h8XF`mg,X>XHgIXAP~gZXBIYggXBB3g{XCh)h6`i`eg6`cXEf>`_P}fb`bIWfw`cB3gC`eh%h3h/`dg#h+XBf7h(Pyemh'IVfGh*B3g%h,g~h1oR`dfkoOXBf#oMPxejoLIReooNB3ftoQg|h/vu`cfgvtXBeqvsPxe_vrISf$vsB/fOvug{h2~;`cfa~;XBei~;PxeT~;ITf%~;B3f~~;h7h7Q#`nh7Q#XIh7Q#Q#h7Q#IYh7Q#B4h7Q#h7h7XI`nh7XIXIh7XIQ#h7XIIYh7XIB4h7XIh7h7`n`nh7`nXIh7`nQ#h7`nIYh7`nB4h7`nh7h7h7`nh7h7XIh7h7Q#h7h7IYh7h7B4h7h7h7h7o^`nh7o^XIh7o^Q#h7o^IYh7o^B4h7o^h7h7w&`nh7w&XIh7w&Q#h7w&IYh7w&B4h7w&h7h7~L`nh7~LXIh7~LQ#h7~LIYh7~LB4h7~L"},I={};for(var i=0;i<B;i++)I[A.charAt(i)]=i;
    [L,P].forEach(function(F){var s=F.q,v=new Float64Array(s.length/2);for(var i=0;i<v.length;i++)v[i]=(I[s.charAt(2*i)]*B+I[s.charAt(2*i+1)]-(B*B>>1))/4000;F.v=v;});return {livre:L,plana:P};}());
// parede(fita,t): t de 0 (achatada) a 1 (em pe) -> {h, p(i,j)} com i de 0 a NMAL na base e j na altura; a borda i=NMAL e' a i=0 girada 90 graus
function parede(F,t){var n=NMAL,s=F.s,k=1;t=Math.max(0,Math.min(1,t));while(k<s.length-1&&s[k]<t)k++;var f=(t-s[k-1])/(s[k]-s[k-1]||1),T=n*(n+1)*3,v=F.v,
        g=function(i,j){var o=(j*n+i)*3,r=[0,1,2].map(function(c){return v[(k-1)*T+o+c]*(1-f)+v[k*T+o+c]*f;});return r;};
    return {h:F.h[k-1]*(1-f)+F.h[k]*f,p:function(i,j){if(i<n)return g(i,j);var q=g(0,j);return [-q[1],q[0],q[2]];}};}
// so as linhas que sao vinco ou borda aparecem; as da malha ficam escondidas
function escondeMalha(par){return function(a,b){var z=function(x){return Math.abs(x-Math.round(x))<1e-6;};if(z(a[3])&&z(b[3])&&Math.abs(a[3]-b[3])<1e-6)return false;if(z(a[4])&&z(b[4])&&Math.abs(a[4]-b[4])<1e-6)return false;
    if(Math.abs(a[3]-4.25)<1e-6&&Math.abs(b[3]-4.25)<1e-6)return false;var d=function(p){var k=Math.min(par.length-1,Math.floor(Math.min(a[4],b[4])+1e-6));return z(par[k]?p[3]-p[4]:p[3]+p[4]);};return !(d(a)&&d(b)&&Math.abs(a[3]-b[3])>1e-6);};}
// torcao(t, andares, par): regioes do site (posar em:"uv"). par[k] = diagonal do andar k de baixo-esquerda para cima-direita
function torcao(t,par,F,cola){var n=NMAL,W=parede(F,t),m=par.length,h=W.h,reg=[],some=escondeMalha(par),k,i,j,w,
        // F guarda a diagonal (0,0)-(1,1); o andar ao contrario e' o reflexo dela no plano do chao do andar
        P=function(k,i,j){var a=par[k]?W.p(i,j):W.p(i,n-j);return [a[0],a[1],k*h+(par[k]?a[2]:h-a[2])];},
        g0=(function(){var a=P(0,0,0);return -Math.PI*3/4-Math.atan2(a[1],a[0]);}()),giro=function(w){var c=Math.cos(g0+w*Math.PI/2),s=Math.sin(g0+w*Math.PI/2);return function(q){return [.5+c*q[0]-s*q[1],.5+s*q[0]+c*q[1],q[2]];};};
    for(k=0;k<m;k++){var M=[];for(i=0;i<=n;i++){M.push([]);for(j=0;j<=n;j++)M[i].push(P(k,i,j));}
        // andares seguidos se tocam na mesma borda: os giros alternam, entao a borda de cima de um e' a de baixo do outro
        var N=M.map(function(l,i){return l.map(function(q,j){var a=M[Math.min(n,i+1)][j],b=M[Math.max(0,i-1)][j],c=l[Math.min(n,j+1)],d=l[Math.max(0,j-1)],
            v=cruzv([a[0]-b[0],a[1]-b[1],a[2]-b[2]],[c[0]-d[0],c[1]-d[1],c[2]-d[2]]);return uni(v);});});
        for(w=0;w<5;w++){var G=giro(w%4),e0=w===4?Math.min(cola,h*.015):0,q=function(i,j){var a=M[i][j],b=N[i][j],e=e0*Math.min(1,i*2)*(m>1?Math.min(1,j*2,(n-j)*2):1);return G([a[0]-b[0]*e,a[1]-b[1]*e,a[2]-b[2]*e]);},lim=w===4?Math.ceil(n*.25-1e-9):n;
            for(i=0;i<lim;i++)for(j=0;j<n;j++){var c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],T=par[k]?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]];
                T.forEach(function(x){var de=x.map(function(y){return [w+c[y][0]/n,k+c[y][1]/n];});reg.push({poli:de,de:de,para:x.map(function(y){return q(c[y][0],c[y][1]);}),sub:some});});}}}
    return {em:"uv",regioes:reg,escalaGap:0,meio:"baixo"};}
function cruzv(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
// o giro do passo: em pe -> achatada -> em pe
function vaivem(u){return Math.abs(Math.cos(Math.PI*Math.max(0,Math.min(1,u))));}
var ZIG=[false,true,false,true,false];
function poseTorreCurva(u){return torcao(vaivem(u),ZIG,TORC.plana,.0015);}
function poseCaixaCurva(u){return torcao(vaivem(u),[true],TORC.livre,.0015);}
// tubo da caixa: a tira ja enrolada (paredes 1,3,4,2 de baixo para cima) fica em pe e abre uma parede por vez; por fim a aba entra por dentro
function poseCaixaTubo(u){var E=.0012*(1-suave(u*1.05)),fase=function(a,b){return suave((u-a)/(b-a));},fe=fase(0,.22)*Math.PI/2,g=[fase(.2,.45),fase(.42,.67),fase(.64,1)].map(function(x){return Math.PI-x*Math.PI/2;}),
        // a aba comeca dobrada junto com a segunda linha; endireita no meio do caminho (onde ha espaco) e vira para dentro antes de encostar
        b=180-g[2]*180/Math.PI,aba=(b<30?-g[1]:b<45?-Math.PI/2*(1-suave((b-30)/15)):Math.PI/2*Math.min(1,(b-45)/30)),
        P=[0,0],a=0,reg=[],d=[0,-3*E,E,-2*E],L=[1,1,1,1,.25];g.push(aba);
    for(var i=0;i<5;i++){var c=Math.cos(a),s=Math.sin(a),e=i<4?d[i]:aba>0?.0015*suave(aba*2/Math.PI):-2.5*E,Q=[P[0]+c*L[i],P[1]+s*L[i]],nx=-s*e,ny=c*e,V=function(q,y){return [q[0]+nx,(q[1]+ny)*1,y];},
            K=function(q,y){var v=V(q,y),y0=y*Math.cos(fe),z0=y*Math.sin(fe);return [v[0],y0+v[1]*Math.sin(fe),z0+v[1]*Math.cos(fe)];};
        reg.push({poli:[[i,0],[i+L[i],0],[i+L[i],1],[i,1]],de:[[i,0],[i+L[i],0],[i,1]],para:[K(P,0),K(Q,0),K(P,1)]});P=Q;a+=g[i]||0;}
    return {em:"uv",regioes:reg,escalaGap:0,meio:"baixo"};}
function marcarTorcao(R){var a=R.torre_torcao,b=R.caixa_torcao,ult=function(r){return r&&r.passos[r.passos.length-1];},s=ult(a);if(s&&s.pose3d)s.pose3d=poseTorreCurva;s=ult(b);if(s&&s.pose3d)s.pose3d=poseCaixaCurva;
    if(b)b.passos.some(function(q){if(/^Passe cola na aba e cole por dentro/.test(q.t)&&!q.p&&!q.leva){q.pose3d=poseCaixaTubo;return true;}});}

// ===================== M18 COSTURA: o vinco nunca aparece aberto =====================
// Os outros motores afastam as camadas pela espessura do papel; sem isto, as duas bordas do mesmo vinco apareciam separadas (uma fresta).
// A COSTURA acha, em QUALQUER dobra e em qualquer instante, as bordas que sao o mesmo ponto do papel (u,v) e liga uma na outra:
//   dobra  -> faixa arredondada por fora do vinco (o papel dando a volta na espessura);
//   degrau -> faixa reta (duas partes do mesmo lado que so ficaram em alturas diferentes).
// A cor sai sozinha: a faixa continua a face A no sentido da folha. Nao mexe nas faces nem na medida do papel, so desenha o que faltava.
// Maior que COSTURA_MAX nao e' espessura, e' rasgo de verdade: fica aberto e aparece em .rasgos.
// Índice das costuras por coordenadas materiais, inclusive junções em T.
// Divide somente os segmentos de diagnóstico/desenho, nunca as faces físicas.
function mapaDaCostura(ps){
    var grupos={},mapa={},tol=1e-8;
    ps.forEach(function(q,qi){if(q.ponte||!q.pts||q.pts.length<3)return;var n=q.pts.length;
        for(var i=0;i<n;i++){var a=q.pts[i],b=q.pts[(i+1)%n];if(![a[3],a[4],b[3],b[4]].every(Number.isFinite))continue;
            var x=b[3]-a[3],y=b[4]-a[4],L=Math.hypot(x,y);if(L<tol)continue;
            x/=L;y/=L;if(x<-tol||(Math.abs(x)<=tol&&y<0)){x=-x;y=-y;}
            var off=-y*a[3]+x*a[4],key=[x,y,off].map(function(v){return Math.round(v*1e7);}).join(",");
            var g=grupos[key]||(grupos[key]={x:x,y:y,edges:[]});
            var t0=a[3]*g.x+a[4]*g.y,t1=b[3]*g.x+b[4]*g.y;
            g.edges.push({qi:qi,a:a,b:b,t0:t0,t1:t1,lo:Math.min(t0,t1),hi:Math.max(t0,t1)});
        }});
    Object.keys(grupos).forEach(function(k){var E=grupos[k].edges;if(E.length<2)return;
        var ts=[];E.forEach(function(e){ts.push(e.lo,e.hi);});ts.sort(function(a,b){return a-b;});
        var cuts=[];ts.forEach(function(t){if(!cuts.length||t-cuts[cuts.length-1]>tol)cuts.push(t);});
        function at(e,t){var u=Math.max(0,Math.min(1,(t-e.t0)/(e.t1-e.t0)));return e.a.map(function(v,j){return v+(e.b[j]-v)*u;});}
        // Varre os intervalos em ordem. Cada aresta entra e sai no máximo
        // uma vez, em vez de percorrer todas as arestas a cada corte.
        var ids=E.map(function(_,i){return i;}),inicio=ids.slice().sort(function(a,b){return E[a].lo-E[b].lo||a-b;}),
            fim=ids.slice().sort(function(a,b){return E[a].hi-E[b].hi||a-b;}),ativos=new Set(),ni=0,nf=0;
        for(var i=0;i+1<cuts.length;i++){var l=cuts[i],h=cuts[i+1];if(h-l<tol)continue;
            while(ni<inicio.length&&E[inicio[ni]].lo<=l+tol){var id=inicio[ni++];if(E[id].hi>=h-tol)ativos.add(id);}
            while(nf<fim.length&&E[fim[nf]].hi<h-tol)ativos.delete(fim[nf++]);
            if(ativos.size!==2)continue;
            // Conserva a ordem original das faces, inclusive para a cor do vinco.
            var cover=Array.from(ativos).sort(function(a,b){return a-b;}).map(function(id){return E[id];});
            if(cover[0].qi===cover[1].qi)continue;
            var seg=cover.map(function(e){return {qi:e.qi,a:at(e,l),b:at(e,h)};});
            // A chave da linha é apenas um índice aproximado. Confirma UV
            // nos dois extremos antes de ligar; linhas próximas não são iguais.
            function mesmaOrigem(a,b){return Math.hypot(a[3]-b[3],a[4]-b[4])<=tol;}
            if(!mesmaOrigem(seg[0].a,seg[1].a)||!mesmaOrigem(seg[0].b,seg[1].b))continue;
            // Linha + intervalo é único, mesmo quando a costura é menor
            // que a antiga grade de arredondamento de 1e-5.
            mapa[k+"|"+i]=seg;
        }});
    return mapa;
}
var COSTURA_MIN=2e-5,COSTURA_MAX=.04;
function costura(ps,o){o=o||{};var out=[],m=mapaDaCostura(ps),min=o.min||COSTURA_MIN,max=o.max||COSTURA_MAX,nf=o.fatias||3,maior=0,rasgos=[];
    var some=function(a,b,k){return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];},dif=function(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];},pt=function(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];},
        meio=function(q){var c=[0,0,0],n=q.pts.length;q.pts.forEach(function(v){c[0]+=v[0]/n;c[1]+=v[1]/n;c[2]+=v[2]/n;});return c;};
    // a face A percorre este pedaco de borda de a para b (no papel)?
    var ordem=function(q,a,b){var P=q.pts,n=P.length,x=b[3]-a[3],y=b[4]-a[4],L=Math.hypot(x,y);for(var i=0;i<n;i++){var p=P[i],r=P[(i+1)%n],X=r[3]-p[3],Y=r[4]-p[4],l=Math.hypot(X,Y);if(l<1e-9)continue;
        if(Math.abs((a[3]-p[3])*Y-(a[4]-p[4])*X)/l<1e-7&&Math.abs((b[3]-p[3])*Y-(b[4]-p[4])*X)/l<1e-7)return X*x+Y*y>0;}return L>0;};
    Object.keys(m).forEach(function(k){var A=m[k][0],B=m[k][1],d0=Math.hypot(A.a[0]-B.a[0],A.a[1]-B.a[1],A.a[2]-B.a[2]),d1=Math.hypot(A.b[0]-B.b[0],A.b[1]-B.b[1],A.b[2]-B.b[2]),d=Math.max(d0,d1);
        if(d<min)return;if(d>max){rasgos.push({faces:[A.qi,B.qi],abre:d});return;}maior=Math.max(maior,d);
        var fa=ps[A.qi],fb=ps[B.qi],s=ordem(fa,A.a,A.b),P=s?[A.b,A.a]:[A.a,A.b],Q=s?[B.b,B.a]:[B.a,B.b],mm=some(some(P[0],P[1],.5),some(Q[0],Q[1],.5),.5),e=dif(P[1],P[0]),l=Math.hypot(e[0],e[1],e[2])||1;e=e.map(function(v){return v/l;});
        // para fora = contra os dois corpos; no degrau os corpos ficam em lados opostos e a sobra e' quase nula: faixa reta
        var perp=function(v){var h=pt(v,e);v=[v[0]-h*e[0],v[1]-h*e[1],v[2]-h*e[2]];var g=Math.hypot(v[0],v[1],v[2]);return g>1e-12?v.map(function(z){return z/g;}):[0,0,0];},
            u=perp(dif(meio(fa),mm)),w=perp(dif(meio(fb),mm)),f=[-(u[0]+w[0]),-(u[1]+w[1]),-(u[2]+w[2])],g=Math.hypot(f[0],f[1],f[2]),n=g>.3?nf:1,ant=P,i;f=g>.3?f.map(function(z){return z/g;}):[0,0,0];
        // so a parte perpendicular ao vao; assim o arco e' meia-volta no vinco fechado e quase reto no vinco aberto
        for(i=1;i<=n;i++){var t=i/n,c=(1-Math.cos(Math.PI*t))/2,h=Math.sin(Math.PI*t)/2*Math.min(1,g/2),q=i===n?Q:[0,1].map(function(j){var z=some(P[j],Q[j],c),r=h*Math.hypot(P[j][0]-Q[j][0],P[j][1]-Q[j][1],P[j][2]-Q[j][2]);return [z[0]+f[0]*r,z[1]+f[1]*r,z[2]+f[2]*r,P[j][3],P[j][4]];});
            var tira=[ant[0],ant[1],q[1],q[0]].filter(function(v,j,T){var y=T[(j+1)%4];return Math.hypot(v[0]-y[0],v[1]-y[1],v[2]-y[2])>1e-9;});if(tira.length>2)out.push({pts:tira,virada:fa.virada,sub:true,ponte:true,costura:true});ant=q;}
    });out.maior=maior;out.rasgos=rasgos;return out;}

// ===================== MODELOS =====================
var quadrado=function(){return new Papel([[0,-1],[1,0],[0,1],[-1,0]]);};
// base quadrada (preliminar): cantos do papel nos eixos
MOD.preliminar=function(){var P=quadrado();P.cortar([-1,0],[1,0]).cortar([-1,-1],[1,1]).cortar([-1,1],[1,-1]);colapso(P,{titulo:"colapso"});P.cortar([0,1],[0,-1]);return P.fechar();};
// base bomba d'agua: o mesmo mecanismo com a folha girada 45 graus (as pontas passam a ser os meios dos lados)
MOD.bomba=function(){var P=new Papel([[-1,-1],[1,-1],[1,1],[-1,1]]);P.cortar([-1,0],[1,0]).cortar([-1,-1],[1,1]).cortar([-1,1],[1,-1]);colapso(P,{titulo:"colapso"});return P.fechar();};
// tsuru inteiro, depois da base passaro. Metade de baixo do papel (y<0) = camadas da frente
var TSURU={};
MOD.tsuru=function(){var P=quadrado(),p=PET,c=function(f){return centro(f.P);},fr=function(f){return c(f)[1]<0;},tr=function(f){return !fr(f);},S=function(f){return Math.abs(c(f)[0])<-c(f)[1];},N=function(f){return Math.abs(c(f)[0])<c(f)[1];},
        x=function(f){return ap2(f.iso[P.s],c(f))[0];},nome=function(n){TSURU[n]=P.passos.length;};
    P.cortar([-1,0],[1,0]).cortar([-1,-1],[1,1]).cortar([-1,1],[1,-1]);colapso(P,{titulo:"colapso"});P.cortar([0,1],[0,-1],function(f){return S(f)||N(f);});
    nome("petalaF");petala(P,fr,S,true,{titulo:"petala"});nome("petalaT");petala(P,tr,N,false,{titulo:"petala atras"});
    var t=Math.tan(Math.PI/16),fino=function(n,s,z){nome(n);P.dobrar(n,[{p:[0,-1],q:[s*t,0],move:[s*.3,-.3],sel:function(f){return (z?fr(f):tr(f))&&x(f)*s>0;},frente:z}]);};
    fino("fino1",1,true);fino("fino2",-1,true);fino("fino3",1,false);fino("fino4",-1,false);
    var K=[0,-.33];nome("pescoco");reversa(P,{K:K,ponta:-90,L:-20,g:90},function(f){return x(f)>0;},fr,{titulo:"pescoco"});
    nome("cauda");reversa(P,{K:K,ponta:-90,L:-158,g:90},function(f){return x(f)<0&&c(f)[0]<0;},fr,{titulo:"cauda"});
    var a=50*Math.PI/180,r=.5,K2=[K[0]+r*Math.cos(a),K[1]+r*Math.sin(a)],sp=P.s,pk=TSURU.pescoco;nome("cabeca");
    reversa(P,{K:K2,ponta:50,L:0,g:-90},function(f){return f.g[pk][0]==="p"&&ap2(f.iso[sp],c(f))[0]>.02;},fr,{titulo:"cabeca"});
    var y=-.155,asa=function(f){return (S(f)&&c(f)[1]<-p)||(N(f)&&c(f)[1]>p);};nome("asas");
    P.dobrar("asas",[{p:[-1,y],q:[1,y],move:[0,1],sel:function(f){return asa(f)&&fr(f);}},{p:[-1,y],q:[1,y],move:[0,1],sel:function(f){return asa(f)&&tr(f);},frente:false}],{angulo:1.38});
    return P.fechar();};
// barco: folha A4 (largura 1, altura raiz de 2)
var BARCO={};
MOD.barco=function(){var H=Math.SQRT1_2,h=.5,P=new Papel([[-.5,-H],[.5,-H],[.5,H],[-.5,H]]),sup=function(f){return centro(f.P)[1]>0;},inf=function(f){return !sup(f);},em=function(f,s){return ap2(f.iso[s],centro(f.P));},nome=function(n){BARCO[n]=P.passos.length;},y=-h,x=.5-(H-h),m=-h*Math.SQRT1_2;
    P.dobrar("meio",[{p:[-1,0],q:[1,0],move:[0,1]}]);P.dobrar("pontas",[{p:[0,0],q:[-1,-1],move:[-.5,0]},{p:[0,0],q:[1,-1],move:[.5,0]}]);
    // a faixa sobe; depois ela se afasta um pouco do corpo e cada canto que sobra entra atras dela (entre a faixa e o corpo)
    var tira=function(n,sel,z){nome(n);P.dobrar(n,[{p:[-1,y],q:[1,y],move:[0,-H],sel:sel,frente:z}]);},
        canto=function(n,e,sel,z){var a=[e*.5,y],q=[e*x,y+(H-h)];nome(n);var fx=function(f){return sel(f)&&centro(f.P)[1]*(z?1:-1)>h;};P.cortar(a,q,fx);var sg=z?1:-1,ln=lado(a,q,[e*.5,q[1]])>0?1:-1;
            P.passo({titulo:n,grupo:function(f){if(!fx(f))return "fixo";return lado(a,q,ap2(f.iso[P.s],centro(f.P)))*ln>0?"canto":"faixa";},def:{fixo:null,faixa:null,canto:espelho(a,q)},blocos:z?["faixa","canto","fixo"]:["fixo","canto","faixa"],
                mover:function(t){var A=giro3([-1,y,0],[1,y,0],sg*AFASTA*suave(Math.min(t,1-t)/.3)),B=giro3([a[0],a[1],0],[q[0],q[1],0],-sg*ln*Math.PI*suave((t-.25)/.5));return {fixo:ID3,faixa:A,canto:comp3(A,B)};}});};
    var AFASTA=115*Math.PI/180;
    tira("faixa1",sup,true);canto("canto1",-1,sup,true);canto("canto2",1,sup,true);tira("faixa2",inf,false);canto("canto3",1,inf,false);canto("canto4",-1,inf,false);
    var fundo=function(f){var q=ap2(f.iso[1],centro(f.P));return Math.abs(q[0])<-q[1];};
    nome("chapeu");abrirAchatar(P,function(f){return !(inf(f)&&fundo(f));},{titulo:"abre o chapeu"});var s7=P.s,fr1=function(f){return em(f,s7-1)[0]>0;};
    nome("ponta1");P.dobrar("ponta",[{p:[-1,m],q:[1,m],move:[0,-1],sel:fr1}]);nome("ponta2");P.dobrar("ponta atras",[{p:[-1,m],q:[1,m],move:[0,-1],sel:function(f){return !fr1(f);},frente:false}]);
    nome("achata");abrirAchatar(P,fr1,{titulo:"abre e achata"});var s9=P.s,fr2=function(f){return em(f,s9-1)[0]>0;};
    nome("casco");casco(P,{h:h/2,frente:fr2,aba:function(f){return em(f,s7)[1]<m;},ate:Math.PI*.7},{titulo:"casco"});P.fechar();
    nome("vela");abrirVela(P,{h:h/2,frente:fr2,de:Math.PI*.7,mu:Math.acos(Math.SQRT1_2**.5),psi:32*Math.PI/180},{titulo:"vela"});
    return P;};
// marca nas receitas do site os passos que passam a usar estes motores
function marcar(R){
    var poe=function(r,i,X){if(!r||!r.passos[i-1])return;X.w=r.w;X.h=r.h;var s=r.passos[i-1];Object.defineProperty(s,"exato",{enumerable:false,configurable:true,writable:true,value:X});return X;};
    if(!R._exatos){Object.defineProperty(R,"_exatos",{enumerable:false,value:true});marcarTorcao(R);
        [["prelim","preliminar"],["passaro","preliminar"],["tsuru","preliminar"],["bomba","bomba"],["balao","bomba"]].forEach(function(q){var r=R[q[0]];if(r)poe(r,5,{modelo:q[1],passo:0});});
        if(R.barquinho){modelo("barco");[[5,"faixa1"],[7,"canto1"],[8,"canto2"],[10,"faixa2"],[11,"canto3"],[12,"canto4"],[14,"chapeu"],[16,"ponta1"],[18,"ponta2"],[19,"achata"]].forEach(function(q){poe(R.barquinho,q[0],{modelo:"barco",passo:BARCO[q[1]],novo:true});});
            var c=poe(R.barquinho,20,{modelo:"barco",passo:BARCO.casco,d3:true,fica:[R.barquinho.w/2,.3,.1],centro:[0,-.25],gira:.5}),v=poe(R.barquinho,21,{modelo:"barco",passo:BARCO.vela,d3:true});if(v){v.segue=c;v.abre=function(){var a=typeof window!=="undefined"?+window.BARCO_ABERTURA:1;return a>=0&&a<=1?a:1;};}}
        if(R.tsuru||R.passaro){modelo("tsuru");[R.passaro,R.tsuru].forEach(function(r){poe(r,6,{modelo:"tsuru",passo:TSURU.petalaF});poe(r,8,{modelo:"tsuru",passo:TSURU.petalaT});});}
        if(R.tsuru){["fino1","fino2",0,"fino3","fino4",0,"pescoco","cauda","cabeca","asas"].forEach(function(n,i){if(n)poe(R.tsuru,9+i,{modelo:"tsuru",passo:TSURU[n],novo:true});});
            [14,15,16].forEach(function(i){R.tsuru.passos[i].exato.aperta=.3;});var a=R.tsuru.passos[17].exato;a.d3=true;a.fica=[.5,.4,.2];a.centro=[0,-.155];a.gira=1;}
    }return R;}


// ===================== O QUE O SITE CHAMA =====================
var API={quadro:quadroExato,estado:estadoExato,vincos:vincosExatos,modelo:modelo,modelos:MOD,receita:marcar,costura:costura,mapaDaCostura:mapaDaCostura};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else raiz.motoresExatos=API;
}(typeof window!=="undefined"?window:this));
