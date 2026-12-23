// Confere no index.html que o motor COSTURA (M18) fecha os vincos de todos os origamis, no comeco, no meio e no fim de cada passo.
// Uso: node tests/costura.test.cjs
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), w = { console }; w.window = w; vm.createContext(w);
for (const n of ['motores_exatos.js', 'regras_cola.js', 'dobra_motor.js', 'barco_malha.js', 'barco_malha_abre.js', 'barco_miolo.js', 'receitas_basicas.js']) { const a = html.indexOf('<script>/* js/' + n + ' */'); if (a < 0) throw new Error('falta ' + n); vm.runInContext(html.slice(a + 8, html.indexOf('</script>', a)), w); }
const M = w.dobraMotor, X = w.motoresExatos, R = w.RECEITAS_BASICAS.receitas, GAP = .0012, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// o balao ainda rasga de verdade nos bolsos e ao encher: a COSTURA nao pode esconder isso
const RASGO_CONHECIDO = { balao: [11, 12, 19, 20, 21] };
let falhas = 0, vincos = 0, origamis = 0;
for (const id of Object.keys(R)) { const r = R[id]; if (!r.passos || !r.passos.length) continue; origamis++; const E = M.estados(r, GAP);
  r.passos.forEach((s, i) => { for (const u of [.25, .5, .75, 1]) { const ps = u === 1 ? M.poligonos(E[i + 1], GAP) : M.quadro(E[i], s, i + 1, u, GAP), f = X.costura(ps), m = X.mapaDaCostura(ps);
    vincos += Object.keys(m).filter(k => dist(m[k][0].a, m[k][1].a) > 2e-5 || dist(m[k][0].b, m[k][1].b) > 2e-5).length;
    if (f.rasgos.length && !(RASGO_CONHECIDO[id] || []).includes(i + 1)) { falhas++; console.log('FALHA', id, 'passo', i + 1, 'u', u, f.rasgos.length, 'vincos abertos'); }
    if (f.some(q => q.pts.some(v => !v.every(Number.isFinite)))) { falhas++; console.log('FALHA', id, i + 1, 'numero invalido'); } } }); }
console.log(falhas ? falhas + ' falha(s)' : 'costura: ok, ' + origamis + ' origamis, ' + vincos + ' vincos fechados'); process.exit(falhas ? 1 : 0);
