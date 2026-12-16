(function(root){'use strict';
const isNode=typeof module==='object'&&module.exports;
const M=isNode?require('./fisica_material_v1.js'):root.fisicaMaterialV1,O=isNode?require('./fisica_ortotropica_v1.js'):root.fisicaOrtotropicaV1,B=isNode?require('./fisica_flambagem_v1.js'):root.fisicaFlambagemV1,F=isNode?require('./fisica_fadiga_v1.js'):root.fisicaFadigaV1;
const C=isNode?require('./fisica_contato_v1.js'):root.fisicaContatoV1,A=isNode?require('./fisica_calibracao_v1.js'):root.fisicaCalibracaoV1;
const T=isNode?require('./fisica_ruptura_v1.js'):root.fisicaRupturaV1,E=isNode?require('./fisica_esmagamento_v1.js'):root.fisicaEsmagamentoV1,G=isNode?require('./folha_v08.js'):root.folhaV08;
const D=isNode?require('./fisica_dinamica_v1.js'):root.fisicaDinamicaV1,U=isNode?require('./fisica_umidade_v1.js'):root.fisicaUmidadeV1;
const K=isNode?require('./fisica_membrana_v1.js'):root.fisicaMembranaV1,J=isNode?require('./fisica_adaptativa_v1.js'):root.fisicaAdaptativaV1;
const S=isNode?require('./fisica_casca_v1.js'):root.fisicaCascaV1,R=isNode?require('./fisica_relaxamento_v1.js'):root.fisicaRelaxamentoV1;
const Z=isNode?require('./fisica_casca_dinamica_v1.js'):root.fisicaCascaDinamicaV1;
const Q=isNode?require('./fisica_implicita_v1.js'):root.fisicaImplicitaV1;
const W=isNode?require('./fisica_difusao_v1.js'):root.fisicaDifusaoV1,L=isNode?require('./fisica_casca_plastica_v1.js'):root.fisicaCascaPlasticaV1;
const H=isNode?require('./fisica_higromecanica_v1.js'):root.fisicaHigromecanicaV1;
const sampleSheet=(z,v)=>({uv:[[0,0],[.1,0],[0,.1]],faces:[[0,1,2]],positions:[[0,0,z],[.1,0,z],[0,.1,z]],velocities:[[0,0,v],[0,0,v],[0,0,v]],masses_kg:[.000133333333,.000133333333,.000133333333]});
const ort={gramatura_g_m2:80,espessura_m:.0001,E_MD_Pa:4e9,E_CD_Pa:2e9,G_MDCD_Pa:8e8,nu_MDCD:.25};
const sampleShell={uv:[[0,0],[.1,0],[0,.1],[0,-.1]],faces:[[0,1,2],[1,0,3]],positions:[[0,0,0],[.1,0,0],[0,.1,0],[0,-.1*Math.cos(.3),-.1*Math.sin(.3)]],material:ort,bendingRigidity_N_m:.001};
const presets={
 higromecanica:{sheet:{uv:[[0,0],[.1,0],[0,.1]],faces:[[0,1,2]],positions:[[0,0,0],[.1,0,0],[0,.1,0]],material:ort,bendingRigidity_N_m:.001},grid:{nx:1,ny:1,dx_m:.1,dy_m:.1,diffusivity_MD_m2_s:0,diffusivity_CD_m2_s:0,dryMassArea_kg_m2:.08},field:{time_s:0,moisture:[.1]},histories:[{time_s:0,permanentStrain:[0,0],dissipated_J_m3:0}],swelling:{referenceMoisture:.05,alpha_MD:.02,alpha_CD:.06},creepParameters:{yieldStress_Pa:[0,0],viscosity_Pa_s:[1e12,1e12],referenceMoisture:.05,moistureSensitivity:0,maxAbsStrain:.03},dt_s:1},
 difusao:{parameters:{nx:4,ny:3,dx_m:.01,dy_m:.01,diffusivity_MD_m2_s:1e-6,diffusivity_CD_m2_s:5e-7,dryMassArea_kg_m2:.08},moisture:.05,options:{dt_s:60,boundaries:{left:{exchange_m_s:.001,equilibriumMoisture:.15}}}},
 fluencia_permanente:{parameters:{yieldStress_Pa:[1e5,2e5],viscosity_Pa_s:[1e9,2e9],referenceMoisture:.05,moistureSensitivity:5,maxAbsStrain:.2},intervals:[{dt_s:60,stress_Pa:[3e5,-4e5],moisture:.1},{dt_s:60,stress_Pa:[0,0],moisture:.05}]},
 casca_plastica:{sheet:{...sampleShell,positions:sampleShell.uv.map(([x,y])=>[x,y,0])},creases:{'0:1':{yieldMoment_N_m:.0001,maxAngle_rad:3}},folds:[{axis:[0,1],moving:[3],angle:.3},{axis:[0,1],moving:[3],angle:-.06}],options:{thickness:.0001,retries:0}},
 flexao_ortotropica:{...sampleShell,bendingModel:'orthotropic',faceAngles_rad:[0,Math.PI/2]},
 implicita:{sheet:{...sampleShell,velocities:Array.from({length:4},()=>[0,0,0]),fixed:[0,1,2]},dt_s:.001,thickness_m:.0001,forceTolerance_N:1e-6},
 casca_dinamica:{input:{sheets:[{...sampleShell,velocities:Array.from({length:4},()=>[0,0,0]),fixed:[0,1,2]}],dt_s:.001,proximity:{thickness_m:.0001,activationDistance_m:.0003,contactArea_m2:.00001,mu:.3}},options:{maxDepth:10}},
 casca:sampleShell,
 relaxamento:{input:sampleShell,options:{fixed:[0,1,2],thickness_m:.0001,maxDisplacement_m:.001}},
 material:{material:{gramatura_g_m2:80,espessura_m:.0001,modulo_Pa:2e9},options:{largura_m:.21,comprimento_m:.297,forca_axial_N:0,curvatura_1_m:0}},
 fibras:{material:ort,options:{angle_rad:.5,strain:[.001,0,0],curvature:[0,0,0]}},
 coluna:{material:ort,options:{length_m:.1,width_m:.02,endCondition:'pinned-pinned',compression_N:.01}},
 placa:{material:ort,options:{length_MD_m:.21,width_CD_m:.297,compression_N_m:1}},
 contato:{velocities:[[.2,0,-1],[0,0,0]],masses_kg:[.001,.001],dt_s:.01,contacts:[{a:[{i:0,w:1}],b:[{i:1,w:1}],normal:[0,0,1],area_m2:.0001,mu:.3,crushLimit_Pa:2000}]},
 compressao:{initialThickness_m:.0001,pressure_Pa:50000,points:[{pressure_Pa:0,compressiveStrain:0},{pressure_Pa:100000,compressiveStrain:.1}]},
 ruptura:{uv:[[0,0],[.1,0],[0,.1],[.1,.1]],faces:[[0,1,2],[1,3,2]],positions:[[0,0,0],[.1,0,0],[0,.1,0],[.1,.1,0]],options:{path:[1,2],energyAvailable_J:.2,fractureEnergy_J_m:1,grammage_g_m2:80}},
 esmagamento:{parameters:{initialThickness_m:.0001,elasticModulus_Pa:1e7,yieldPressure_Pa:1e5,hardening_Pa:2e6,maxStrain:.25},pressures_Pa:[50000,200000,0]},
 ambiente:{data:{rh_percent:[30,70],temperature_C:[15,30],grid:[[{...ort,crushLimit_Pa:1e6},{...ort,crushLimit_Pa:9e5}],[{...ort,E_MD_Pa:3e9,crushLimit_Pa:8e5},{...ort,E_MD_Pa:3e9,crushLimit_Pa:7e5}]]},query:{rh:50,temperature:20}},
 dinamica:{sheets:[sampleSheet(0,.1),sampleSheet(.0002,-.1)],dt_s:.001,proximity:{thickness_m:.0001,activationDistance_m:.0003,contactArea_m2:.00001,mu:.3}},
 umidade:{parameters:{referenceMoisture:.05,moistureTime_s:60,alpha_MD:.1,alpha_CD:.4,creepCompliance_MD_Pa_inv:1e-9,creepCompliance_CD_Pa_inv:2e-9,creepTime_MD_s:30,creepTime_CD_s:45,instantCompliance_MD_Pa_inv:1e-9,instantCompliance_CD_Pa_inv:2e-9,maxAbsStrain:.2},intervals:[{dt_s:60,equilibriumMoisture:.12,stress_MD_Pa:1e6,stress_CD_Pa:1e6},{dt_s:120,equilibriumMoisture:.05}]},
 membrana:{uv:[[0,0],[.1,0],[0,.1],[.1,.1]],faces:[[0,1,2],[1,3,2]],positions:[[0,0,0],[.1001,0,0],[0,.1,0],[.1001,.1,0]],material:ort},
 adaptativa:{input:{sheets:[sampleSheet(0,.1),sampleSheet(.002,-.1)],dt_s:.015,proximity:{thickness_m:.0001,activationDistance_m:.0003,contactArea_m2:.00001,mu:0}},options:{maxDepth:12,maxAttempts:2048}},
 fadiga:{curve:[{amplitude_rad:.1,cyclesToFailure:10000},{amplitude_rad:1,cyclesToFailure:100}],bins:[{amplitude_rad:.2,count:100}]}
};
function example(mode){if(!Object.hasOwn(presets,mode))throw Error('Operação desconhecida');return JSON.parse(JSON.stringify(presets[mode]));}
function calculate(mode,input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Informe um objeto JSON.');
 switch(mode){case 'material':return M.strip(input.material,input.options);case 'fibras':return O.response(input.material,input.options);case 'coluna':return B.column(input.material,input.options);case 'placa':return B.plate(input.material,input.options);case 'contato':return C.solve(input);case 'compressao':return A.compression(input);case 'ruptura':return T.tear(G.create(input.uv,input.faces),input.positions,input.options);case 'esmagamento':{if(!Array.isArray(input.pressures_Pa)||input.pressures_Pa.length>10000)throw Error('Sequência inválida');let state=E.initial(input.parameters),steps=[];for(const p of input.pressures_Pa){const r=E.advance(input.parameters,state,p);steps.push(r);if(!r.accepted)return {accepted:false,reason:r.reason,state,steps};state=r.state;}return {accepted:true,state,steps};}case 'ambiente':return A.environment(input.data,input.query);case 'dinamica':return D.advance(input);case 'umidade':{if(!Array.isArray(input.intervals)||input.intervals.length>10000)throw Error('Sequência inválida');let state=U.initial(input.parameters),steps=[];for(const interval of input.intervals){const r=U.advance(input.parameters,state,interval);steps.push(r);if(!r.accepted)return {accepted:false,reason:r.reason,state,steps};state=r.state;}return {accepted:true,state,steps};}case 'membrana':return K.evaluate(input);case 'adaptativa':return J.advance(input.input,input.options);case 'casca':return S.evaluate(input);case 'relaxamento':return R.step(input.input,input.options);case 'casca_dinamica':return Z.advance(input.input,input.options);case 'flexao_ortotropica':return S.evaluate(input);case 'implicita':return Q.step(input);case 'difusao':return W.diffuse(input.parameters,W.initial(input.parameters,input.moisture),input.options);case 'fluencia_permanente':{if(!Array.isArray(input.intervals)||input.intervals.length>10000)throw Error('Sequência inválida');let state=W.creepInitial(),steps=[];for(const interval of input.intervals){const r=W.creep(input.parameters,state,interval);steps.push(r);if(!r.accepted)return {accepted:false,reason:r.reason,state,steps};state=r.state;}return {accepted:true,state,steps};}case 'casca_plastica':{if(!Array.isArray(input.folds)||input.folds.length>100)throw Error('Sequência inválida');let state=L.initial(input.sheet,input.creases),steps=[];for(const spec of input.folds){const r=L.fold(state,spec,input.options);steps.push(r);if(!r.accepted)return {accepted:false,reason:r.reason,state,steps};state=r.state;}return {accepted:true,state,steps};}case 'higromecanica':return H.advance(input);case 'fadiga':return F.fatigue(input.curve,input.bins);default:throw Error('Operação desconhecida');}
}
function bind(doc){
 const mode=doc.getElementById('mode'),entry=doc.getElementById('entry'),out=doc.getElementById('result'),status=doc.getElementById('status');
 const reset=()=>{entry.value=JSON.stringify(example(mode.value),null,2);out.textContent='';status.textContent='Exemplo hipotético carregado. Edite os dados antes de calcular.';};
 const run=()=>{out.textContent='';try{const r=calculate(mode.value,JSON.parse(entry.value));out.textContent=JSON.stringify(r,null,2);status.textContent=r.accepted===false?'Candidato rejeitado: '+r.reason:r.status==='outside_calibration'?'Fora da calibração: nenhum valor extrapolado.':'Cálculo executado. Resultado analítico, não homologação do material.';}catch(e){status.textContent='Entrada rejeitada: '+e.message;}};
 mode.addEventListener('change',reset);doc.getElementById('reset').addEventListener('click',reset);doc.getElementById('run').addEventListener('click',run);reset();
}
const api={example,calculate,bind};if(isNode)module.exports=api;else {root.fisicaLaboratorioV1=api;root.addEventListener('DOMContentLoaded',()=>bind(root.document));}
})(typeof window!=='undefined'?window:this);
