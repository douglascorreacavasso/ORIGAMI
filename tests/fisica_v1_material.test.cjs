function run(P){
 let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};
 const close=(a,b)=>Math.abs(a-b)<=1e-10*Math.max(1e-12,Math.abs(a),Math.abs(b));
 const throws=f=>{try{f();return false}catch{return true}};
 const p={gramatura_g_m2:80,espessura_m:.0001,modulo_Pa:2e9,poisson:.3,limite_elastico_Pa:2e6,resistencia_tracao_Pa:4e6};
 ck('A4',close(P.strip(p,{largura_m:.21,comprimento_m:.297}).massa_kg,.0049896));
 for(let i=1;i<=3000;i++){
 const t=(30+i%500)*1e-6,g=30+i%300,E=(1+i%12)*1e9,w=.01+(i%70)/100,L=.02+(i%90)/100,F=(i%23-11)*.02,k=(i%31-15)*.01;
 const a={...p,gramatura_g_m2:g,espessura_m:t,modulo_Pa:E},r=P.strip(a,{largura_m:w,comprimento_m:L,forca_axial_N:F,curvatura_1_m:k});
 const d=P.material({...a,espessura_m:2*t});
 ck('massa_e_densidade',close(r.massa_kg,g/1000*w*L)&&close(r.material.densidade_kg_m3*t,g/1000));
 ck('rigidez_cubica',close(d.rigidez_placa_N_m/r.material.rigidez_placa_N_m,8));
 ck('tensao_e_flexao',close(r.tensao_axial_Pa,F/(w*t))&&close(r.tensoes_superficiais_Pa[0]-r.tensoes_superficiais_Pa[1],E*t*k)&&close(r.momento_N_m,E*w*t**3*k/12));
 ck('peso',close(r.peso_N,r.massa_kg*9.81));
 }
 const q={largura_m:.1,comprimento_m:.2};
 ck('elastic_limit',P.strip(p,{...q,forca_axial_N:30}).regime_elastico==='fora_do_regime');
 ck('tensile_limit',P.strip(p,{...q,forca_axial_N:50}).triagem_tracao==='limiar_de_tracao_atingido');
 ck('unmeasured',P.strip({...p,resistencia_tracao_Pa:null},q).triagem_tracao==='nao_informada');
 for(const a of [{gramatura_g_m2:0},{espessura_m:NaN},{modulo_Pa:Infinity},{poisson:.5},{limite_elastico_Pa:1e7}])ck('invalid_material',throws(()=>P.material({...p,...a})));
 for(const a of [{largura_m:0},{curvatura_1_m:Infinity},{gravidade_m_s2:-1},{comprimento_m:NaN}])ck('invalid_geometry',throws(()=>P.strip(p,{...q,...a})));
 return {checked,failed,groups};
}
const r=run(require('../js/fisica_material_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
