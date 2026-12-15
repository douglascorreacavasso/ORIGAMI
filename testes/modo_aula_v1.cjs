// Node.js: node testes/modo_aula_v1.cjs
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const root = path.resolve(__dirname,"..");
const page = fs.readFileSync(path.join(root,"index.html"),"utf8");
const start = page.indexOf("<script>/* js/modo_aula.js */");
assert.ok(start >= 0);
const before = page.slice(start+8,page.indexOf("</script>",start));
const after = fs.readFileSync(path.join(root,"js/modo_aula.v1.js"),"utf8");
function stress(code) {
  const w={oficina:{}};
  new Function("window","document","setInterval","localStorage",code)(w,{getElementById(){return null}},()=>0,{getItem(){return null}});
  const a=w.modoAula;
  a.st.passos=[{pt:"Papel aberto"}].concat(Object.entries(a.PASSO_EN).slice(0,30).map(([pt,en])=>({pt,en,img:"synthetic"})));
  let duplicates=0,invalid=0,audio=0,total=0;
  for(let i=0;i<1000;i++) for(const q of a.novoQuiz().Q){
    total++; if(new Set(q.ops).size!==q.ops.length)duplicates++;
    if(q.ops.filter(x=>x===q.certa).length!==1)invalid++;
    if(q.t==="ouvir")audio++;
  }
  return {total,duplicates,invalid,audio};
}
const a=stress(after);
assert.equal(a.total,10000);assert.equal(a.duplicates,0);assert.equal(a.invalid,0);assert.equal(a.audio,0);
console.log(JSON.stringify({before:stress(before),after:a,fixture:"synthetic; no browser or students"},null,2));
let queue=[],id="",ratio=1,bg="estudio",fail=false,callbacks=[],calls=[];
const O={escolher(k){id=k;calls.push(k)},atualId(){return id},renderizador(){return {getPixelRatio(){return ratio},setPixelRatio(v){ratio=v}}},receita(){return {passos:[{t:"Dobre o canto superior esquerdo até o centro."}]}},fundo(v){if(v)bg=v;return {escolhido:bg}},ir(){}};
const w={oficina:O,exportar:{quadro(){if(fail)throw Error("test");return {toDataURL(){return "data:image/jpeg;base64,synthetic"}}}}};
const code=after.replace("window.modoAula={","window.__test={capturar:capturar};window.modoAula={");
new Function("window","document","setInterval","setTimeout","localStorage",code)(w,{getElementById(){return null},querySelector(){return null}},()=>0,fn=>queue.push(fn),{getItem(){return null}});
const st=w.modoAula.st;st.aberto=true;const cap=w.__test.capturar;
function run(){while(queue.length)queue.shift()()}
for(let i=0;i<1000;i++){st.modelo="A";cap("A",l=>callbacks.push(["A",l]));st.modelo="B";cap("B",l=>callbacks.push(["B",l]));run();}
assert.ok(callbacks.length===1000&&callbacks.every(x=>x[0]==="B"&&x[1].length===2)&&calls.length===1000&&ratio===1&&bg==="estudio");
callbacks=[];st.modelo="A";cap("A",l=>callbacks.push(l));st.aberto=false;run();assert.equal(callbacks.length,0);
st.aberto=true;fail=true;cap("A",(l,e)=>callbacks.push([l,!!e]));run();
assert.ok(callbacks.length===1&&callbacks[0][0]===null&&callbacks[0][1]&&ratio===1&&bg==="estudio"&&!st.capturando);
console.log("Capture: 1000 rapid pairs, close and error recovery passed (mock renderer).");
