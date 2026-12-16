const result=(function(load){const C=load('mesa_mascaras_3d_continuidade'),T=load('mesa_mascaras_3d_topologia');const rows={};function ok(x){if(!x)throw Error('assertion');}function reject(f){let b=false;try{f();}catch(e){b=true;}ok(b);}function test(n,f){try{f();rows[n]='pass';}catch(e){throw Error(n+': '+e.message);}}
const m={V:[[0,0,0],[1,0,0],[0,-1,0],[0,.2,0],[1,.2,0],[1,1,0]],F:[[0,2,1],[3,4,5]]},opts={gapCm:.5,confirmTechnical:true};const s=()=>C.scan(m,1,opts);
test('near opposite boundary pair found',()=>ok(s().candidates.length>0));
test('bridge joins components without moving existing nodes',()=>{const r=C.search(m,1,opts);ok(r.mesh&&r.beforeComponents===2&&r.afterComponents===1&&JSON.stringify(r.mesh.V)===JSON.stringify(m.V)&&r.mesh.F.length===4);});
test('preserves original faces and no new contacts',()=>{const r=C.search(m,1,opts);ok(JSON.stringify(r.mesh.F.slice(0,2))===JSON.stringify(m.F)&&r.after.surface.blocked.length===0&&r.after.volume.penetration.length===0);});
test('explicit confirmation required for application',()=>{const c=s().candidates[0];reject(()=>C.apply(m,c.edgeA,c.edgeB,1,{gapCm:.5}));});
test('explicit chosen bridge can apply',()=>{const c=s().candidates[0];ok(C.apply(m,c.edgeA,c.edgeB,1,opts).mesh);});
test('protected edge excluded',()=>ok(C.scan(m,1,{...opts,locked:[0,1,2]}).candidates.length===0));
test('short gap rejects',()=>ok(C.scan(m,1,{gapCm:.01}).candidates.length===0));
test('budget fails closed',()=>ok(C.scan(m,1,{...opts,maxPairs:1}).budgetExceeded&&!C.search(m,1,{...opts,maxPairs:1}).mesh));
test('input immutable',()=>{const a=JSON.stringify(m);C.search(m,1,opts);ok(a===JSON.stringify(m));});
test('new obstruction blocks selected bridge',()=>{const c=s().candidates[0],p={V:[...m.V,[.3,.08,-.2],[.3,.08,.2],[.7,.08,0]],F:[...m.F,[6,7,8]]};const r=C.apply(p,c.edgeA,c.edgeB,1,opts);ok(!r.mesh&&r.attempts.some(t=>t.newSurface?.length||t.newVolume?.length));});
let stress=0;test('100 scaled bridge searches',()=>{for(let i=1;i<=100;i++){const p={V:m.V.map(v=>v.map(x=>x*i/10)),F:m.F};ok(C.search(p,1,opts).mesh);stress++;}});return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));