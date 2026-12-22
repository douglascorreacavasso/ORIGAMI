// Confere no index.html publicado os passos que usam os motores exatos: o papel nao pode esticar, rasgar nem atravessar.
// Uso: node tests/motores_exatos.test.cjs
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..'), html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const w = { console }; w.window = w; vm.createContext(w);
const embutido = n => { const a = html.indexOf('<script>/* js/' + n + ' */'); if (a < 0) throw new Error('falta ' + n + ' no index.html'); return html.slice(a + 8, html.indexOf('</script>', a)); };
for (const n of ['motores_exatos.js', 'regras_cola.js', 'dobra_motor.js', 'barco_malha.js', 'barco_malha_abre.js', 'barco_miolo.js', 'receitas_basicas.js']) vm.runInContext(embutido(n), w);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'motores_exatos', 'juiz.js'), 'utf8'), w);
const M = w.dobraMotor, J = w.J, R = w.RECEITAS_BASICAS.receitas, GAP = .0012;
// limites: estiramento, rasgo (so a espessura das camadas) e cruzamentos permitidos
const LIMITES = { barquinho: [1e-4, .021, 0], tsuru: [1e-4, .028, 0], passaro: [1e-4, .028, 0], bomba: [1e-4, .028, 0], prelim: [1e-4, .028, 0], comecome: [1e-4, .014, 0], caixa_torcao: [.04, .006, 2], torre_torcao: [.1, .006, 5] };
let falhas = 0;
for (const id of Object.keys(LIMITES)) {
  const r = R[id], [est, rasgo, cruz] = LIMITES[id], E = M.estados(r, GAP);
  r.passos.forEach((s, i) => {
    let e = 0, g = 0, c = 0;
    for (let k = 0; k <= 12; k++) { const ps = k === 12 ? M.poligonos(E[i + 1], GAP) : M.quadro(E[i], s, i + 1, k / 12, GAP); e = Math.max(e, J.mede(ps).est); g = Math.max(g, J.rasgo(ps).mx); c = Math.max(c, J.cruza(ps).n); }
    if (e > est || g > rasgo || c > cruz || (s.exato && s.exato._falhou)) { falhas++; console.log('FALHA', id, 'passo', i + 1, { esticou: e, rasgou: g, atravessou: c, voltouAoMotorAntigo: !!(s.exato && s.exato._falhou) }); }
  });
}
console.log(falhas ? falhas + ' passo(s) fora do limite' : 'motores exatos: ok'); process.exit(falhas ? 1 : 0);
