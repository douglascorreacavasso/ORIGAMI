const result=(function(load){const P=load('mesa_mascaras_3d_foto'),Q=load('mesa_mascaras_3d_componentes');const rows={};function ok(x){if(!x)throw Error('assertion');}function reject(f){let b=false;try{f();}catch(e){b=true;}ok(b);}function test(n,f){try{f();rows[n]='pass';}catch(e){throw Error(n+': '+e.message);}}
const m={V:[[0,0,0],[2,0,0],[0,2,0],[2,2,0]],F:[[0,1,2],[1,3,2]]},opts={confirm:true},fixture=(m,width=2,shift=.1)=>{const a=P.template(m,width),k=Q.scale(m,width),p=a.front.pxPerCm;for(const i of [0,1]){const [x,y,z]=m.V[i].map(v=>v*k);a.landmarks.push({node:i+1,frontPx:[500+x*p,500-y*p],sidePx:[500+(z+shift)*p,500-y*p]});}return a;};
test('calibration measures known depth offset',()=>ok(Math.abs(P.inspect(m,2,fixture(m)).rmsCm-.1)<1e-10));
test('depth candidate improves annotated points',()=>{let a=P.search(m,2,fixture(m),opts);ok(a.mesh&&a.rmsCm<a.info.rmsCm&&a.surface.ok&&a.volume.ok);});
test('preserve XY, face order and original mesh',()=>{let s=JSON.stringify(m),a=P.search(m,2,fixture(m),opts);ok(JSON.stringify(m)===s&&JSON.stringify(a.mesh.F)===JSON.stringify(m.F)&&a.mesh.V.every((v,i)=>v[0]===m.V[i][0]&&v[1]===m.V[i][1]));});
test('protected anchors cannot move',()=>ok(!P.search(m,2,fixture(m),{...opts,locked:[0,1]}).mesh));
test('protect neighboring nodes',()=>{let a=P.search(m,2,fixture(m),{...opts,locked:[2]});ok(a.mesh&&JSON.stringify(a.mesh.V[2])===JSON.stringify(m.V[2]));});
test('require explicit calibration confirmation',()=>reject(()=>P.search(m,2,fixture(m))));
test('reject inconsistent front point',()=>{let a=fixture(m);a.landmarks[0].frontPx[0]+=20;reject(()=>P.inspect(m,2,a));});
test('reject inconsistent side height',()=>{let a=fixture(m);a.landmarks[0].sidePx[1]+=20;reject(()=>P.inspect(m,2,a));});
test('reject wrong geometry and scale',()=>{let a=fixture(m);reject(()=>P.inspect(m,3,a));let n=JSON.parse(JSON.stringify(m));n.V[0][2]=.01;reject(()=>P.inspect(n,2,a));});
test('reject duplicate annotation',()=>{let a=fixture(m);a.landmarks[1]=a.landmarks[0];reject(()=>P.inspect(m,2,a));});
test('mirrored camera sign supported',()=>{let a=fixture(m);a.side.horizontalSign=-1;a.landmarks.forEach(p=>p.sidePx[0]=1000-p.sidePx[0]);ok(Math.abs(P.inspect(m,2,a).rmsCm-.1)<1e-10);});
test('no change if already aligned',()=>ok(!P.search(m,2,fixture(m,2,0),opts).mesh));
test('bounded displacement',()=>{let a=P.search(m,2,fixture(m,2,1),{...opts,maxShiftCm:.03});ok(a.mesh&&a.distortion.maxShiftCm<=.030000001);});
let stress=0;test('100 scale-invariant reference fits',()=>{for(let i=1;i<=100;i++){const n={V:m.V.map(v=>v.map(x=>x*i/10)),F:m.F};let a=P.search(n,2,fixture(n),opts);ok(a.mesh&&a.rmsCm<.1);stress++;}});return {passed:Object.keys(rows).length,rows,stress};})(n=>require('../js/'+n+'.js'));
console.log(JSON.stringify(result,null,2));