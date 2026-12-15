const B=require('../js/banco_integridade.js');
(function tests(B){
  return (async()=>{
    let passed=0;
    function ok(v,m){if(!v)throw Error(m);passed++;}
    function rejects(f){try{f();return false;}catch(e){return true;}}
    function storage(initial={},fail=null){const m=new Map(Object.entries(initial));return {get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.has(k)?m.get(k):null,setItem(k,v){if(fail&&fail(k,v))throw Error("quota");m.set(k,String(v));},removeItem:k=>m.delete(k)};}
    const a={studio_meus:'[{"id":"sintetico"}]',origami_cores:"auto"};
    ok(B.canonical(B.decode(JSON.stringify(a)))===B.canonical(a),"legado");
    ok(B.canonical(B.decode(JSON.stringify({programa:"Origami Studio",schema:"origami-banco/1",dados:a})))===B.canonical(a),"envelope");
    ok(rejects(()=>B.decode('{"dados":[]}')),"array");
    ok(rejects(()=>B.decode('{"studio_meus":"{"}')),"JSON interno");
    ok(rejects(()=>B.decode('{"studio_meus":"{}"}')),"tipo interno");
    ok(rejects(()=>B.decode('{"origami_x":42}')),"valor");
    ok(rejects(()=>B.decode('{"__proto__":"x"}')),"chave proibida");
    ok(rejects(()=>B.decode('{"schema":"origami-banco/999","dados":{}}')),"versão");
    ok(rejects(()=>B.decode('{"programa":"Outro","dados":{}}')),"programa");
    ok(rejects(()=>B.decode(" ".repeat(16*1024*1024+1))),"limite");
    let s=storage({origami_cores:"auto",other:"preservar"});
    ok(B.apply(s,a)===1&&s.getItem("other")==="preservar","merge");
    ok(B.apply(s,a)===0,"idempotência");
    ok(B.conflicts(a,{origami_cores:"dark"}).length===1,"conflito");
    s=storage({origami_cores:"auto"},k=>k==="studio_meus");
    ok(rejects(()=>B.apply(s,{origami_cores:"dark",studio_meus:"[]"}))&&s.getItem("origami_cores")==="auto","rollback");
    let generated=0;
    for(let i=0;i<10000;i++){
      const d={studio_meus:JSON.stringify([{id:i,vertices:[[i,0,0],[0,1,0],[0,0,1]],faces:[[0,1,2]]}]),origami_cores:i%2?"auto":"dark"};
      if(B.canonical(B.decode(JSON.stringify({dados:d})))!==B.canonical(d))throw Error("roundtrip "+i);
      generated++;
    }
    ok(generated===10000,"estresse serialização");
    let data={origami_cores:"b"},attempts=0;
    const q=B.createQueue(()=>data,async()=>++attempts>1,{origami_cores:"a"});
    ok(await q.flush()===false&&q.dirty(),"falha não confirma");
    ok(await q.flush()===true&&!q.dirty()&&attempts===2,"retry");
    let resolve,active=0,max=0,sent=[];
    data={origami_cores:"1"};
    const q2=B.createQueue(()=>data,async raw=>{active++;max=Math.max(max,active);sent.push(raw);if(sent.length===1)await new Promise(r=>resolve=r);active--;return true;},{});
    const p=q2.flush();data={origami_cores:"2"};const p2=q2.flush();resolve();await Promise.all([p,p2]);
    ok(max===1&&sent.length===2&&!q2.dirty()&&JSON.parse(sent[1]).origami_cores==="2","fila serial com edição concorrente");
    return {assertions_passed:passed,synthetic_roundtrips:generated,scope:"pure JavaScript; simulated storage and transport"};
  })();
})(B).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1;});
