(function(root){'use strict';
const isNode=typeof module==='object'&&module.exports;
const M=isNode?require('./fisica_material_v1.js'):root.fisicaMaterialV1,O=isNode?require('./fisica_ortotropica_v1.js'):root.fisicaOrtotropicaV1,B=isNode?require('./fisica_flambagem_v1.js'):root.fisicaFlambagemV1,F=isNode?require('./fisica_fadiga_v1.js'):root.fisicaFadigaV1;
const ort={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25};
const presets={
 material:{material:{gramatura_g_m2:80,espessura_m:.0001,modulo_Pa:2e9},options:{largura_m:.21,comprimento_m:.297,forca_axial_N:0,curvatura_1_m:0}},
 fibras:{material:ort,options:{angle_rad:.5,strain:[.001,0,0],curvature:[0,0,0]}},
 coluna:{material:ort,options:{length_m:.1,width_m:.02,endCondition:'pinned-pinned',compression_N:.01}},
 placa:{material:ort,options:{length_MD_m:.21,width_CD_m:.297,compression_N_m:1}},
 fadiga:{curve:[{amplitude_rad:.1,cyclesToFailure:10000},{amplitude_rad:1,cyclesToFailure:100}],bins:[{amplitude_rad:.2,count:100}]}
};
function example(mode){if(!Object.hasOwn(presets,mode))throw Error('Operação desconhecida');return JSON.parse(JSON.stringify(presets[mode]));}
function calculate(mode,input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Informe um objeto JSON.');
 switch(mode){case 'material':return M.strip(input.material,input.options);case 'fibras':return O.response(input.material,input.options);case 'coluna':return B.column(input.material,input.options);case 'placa':return B.plate(input.material,input.options);case 'fadiga':return F.fatigue(input.curve,input.bins);default:throw Error('Operação desconhecida');}
}
function bind(doc){
 const mode=doc.getElementById('mode'),entry=doc.getElementById('entry'),out=doc.getElementById('result'),status=doc.getElementById('status');
 const reset=()=>{entry.value=JSON.stringify(example(mode.value),null,2);out.textContent='';status.textContent='Exemplo hipotético carregado. Edite os dados antes de calcular.';};
 const run=()=>{out.textContent='';try{const r=calculate(mode.value,JSON.parse(entry.value));out.textContent=JSON.stringify(r,null,2);status.textContent='Cálculo executado. Resultado analítico, não homologação do material.';}catch(e){status.textContent='Entrada rejeitada: '+e.message;}};
 mode.addEventListener('change',reset);doc.getElementById('reset').addEventListener('click',reset);doc.getElementById('run').addEventListener('click',run);reset();
}
const api={example,calculate,bind};if(isNode)module.exports=api;else {root.fisicaLaboratorioV1=api;root.addEventListener('DOMContentLoaded',()=>bind(root.document));}
})(typeof window!=='undefined'?window:this);
