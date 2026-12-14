'use strict';
const api=require('../js/folha_v25.js');
const run=function controls(api){
  const tests=[];
  const ok=(v)=>{if(!v)throw Error("assertion failed")};
  const t=(name,f)=>{f();tests.push(name)};
  const P=[[0,0,0],[1,0,0],[0,1,0],[.2,.6,.05]];
  const W=[{vertex:3,face:[0,1,2],side:1,clearance:.01}];
  const Q=[[0,0,0],[1,0,0],[0,1,1],[.2,.2,.25]];
  t("registered side clear in stationary state",()=>ok(api.audit(P,P,W).accepted));
  t("hidden intermediate order reversal despite clear endpoint states",()=>{
    ok(api.audit(P,P,W).accepted);ok(api.audit(Q,Q,W).accepted);
    const r=api.audit(P,Q,W);ok(!r.accepted&&r.records[0].status==="blocked"&&r.records[0].t>0&&r.records[0].t<1);
  });
  t("transactional restoration",()=>{const r=api.gate(P,Q,W);ok(JSON.stringify(r.P)===JSON.stringify(P)&&r.P!==P)});
  t("near contact remains uncertain instead of falsely certified",()=>{const R=P.map(p=>p.slice());R[3][2]=0;ok(api.audit(R,R,W).records[0].status==="uncertain")});
  t("wrong side flagged",()=>{const R=P.map(p=>p.slice());R[3][2]=-.05;ok(api.audit(R,R,W).records[0].status==="blocked")});
  t("orientation reversal with side reversal preserves result",()=>ok(api.audit(P,P,[{...W[0],face:[0,2,1],side:-1}]).accepted));
  t("empty witness set cannot certify",()=>ok(!api.audit(P,P,[]).accepted));
  t("invalid repeated material index rejected",()=>{let threw=false;try{api.audit(P,P,[{...W[0],vertex:0}])}catch{threw=true}ok(threw)});
  t("duplicate witness rejected",()=>{let threw=false;try{api.audit(P,P,[W[0],W[0]])}catch{threw=true}ok(threw)});
  t("500 deterministic common translations retain classification",()=>{
    for(let i=0;i<500;i++){
      const v=[Math.sin(i)*2,Math.cos(i)*2,(i%13)*.1];
      const move=X=>X.map(p=>p.map((x,j)=>x+v[j]));
      ok(api.audit(P,move(P),W).accepted);
      ok(api.audit(move(P),move(Q),W).records[0].status==="blocked");
    }
  });
  return tests;
};
const tests=run(api);console.log(JSON.stringify({passed:tests.length,tests},null,2));
