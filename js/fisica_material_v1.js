/* Physics V1 R2 — analytical material reference, SI, no empirical defaults.
 * Small-strain isotropic linear elastic strip; not an orthotropic shell or rupture solver. */
(function(root){'use strict';
const pos=(x,n)=>{if(!Number.isFinite(x)||x<=0)throw RangeError(n+' must be positive and finite');return x;};
const finite=(x,n)=>{if(!Number.isFinite(x))throw RangeError(n+' must be finite');return x;};
function material({gramatura_g_m2,espessura_m,modulo_Pa,poisson=.3,limite_elastico_Pa=null,resistencia_tracao_Pa=null}){
 const massArea=pos(gramatura_g_m2,'gramatura')/1000,t=pos(espessura_m,'espessura'),E=pos(modulo_Pa,'modulo');
 if(!Number.isFinite(poisson)||poisson<=-1||poisson>=.5)throw RangeError('poisson outside stable isotropic range');
 if(limite_elastico_Pa!==null)pos(limite_elastico_Pa,'limite elastico');
 if(resistencia_tracao_Pa!==null)pos(resistencia_tracao_Pa,'resistencia');
 if(limite_elastico_Pa!==null&&resistencia_tracao_Pa!==null&&limite_elastico_Pa>resistencia_tracao_Pa)throw RangeError('elastic limit above tensile strength');
 const rho=pos(massArea/t,'density'),D=pos(E*t**3/(12*(1-poisson**2)),'plate rigidity');
 return {gramatura_g_m2,espessura_m:t,modulo_Pa:E,poisson,massa_area_kg_m2:massArea,densidade_kg_m3:rho,rigidez_placa_N_m:D,limite_elastico_Pa,resistencia_tracao_Pa};
}
function strip(input,{largura_m,comprimento_m,forca_axial_N=0,curvatura_1_m=0,gravidade_m_s2=9.81}){
 const m=material(input),w=pos(largura_m,'largura'),L=pos(comprimento_m,'comprimento');
 finite(forca_axial_N,'force');finite(curvatura_1_m,'curvature');finite(gravidade_m_s2,'gravity');if(gravidade_m_s2<0)throw RangeError('negative gravity');
 const A=pos(w*m.espessura_m,'cross section'),mass=pos(m.massa_area_kg_m2*w*L,'mass'),I=pos(w*m.espessura_m**3/12,'second moment'),EA=pos(m.modulo_Pa*A,'axial rigidity'),EI=pos(m.modulo_Pa*I,'beam rigidity');
 const axial=forca_axial_N/A,eps=axial/m.modulo_Pa,bend=m.modulo_Pa*(m.espessura_m/2)*curvatura_1_m;
 const top=axial+bend,bottom=axial-bend,peak=Math.max(Math.abs(top),Math.abs(bottom)),tensile=Math.max(0,top,bottom),weight=mass*gravidade_m_s2,moment=EI*curvatura_1_m;
 if(![axial,eps,bend,top,bottom,peak,tensile,weight,moment].every(Number.isFinite))throw RangeError('nonfinite response');
 // Above the measured elastic limit the extrapolated stress is only a warning, not a prediction of failure.
 const elastic=m.limite_elastico_Pa===null?'nao_informado':peak>m.limite_elastico_Pa?'fora_do_regime':'dentro_do_limite_informado';
 const tensileScreen=m.resistencia_tracao_Pa===null?'nao_informada':tensile>=m.resistencia_tracao_Pa?'limiar_de_tracao_atingido':'abaixo_do_limiar_informado';
 return {material:m,massa_kg:mass,peso_N:weight,rigidez_axial_N:EA,rigidez_viga_N_m2:EI,tensao_axial_Pa:axial,deformacao_axial:eps,momento_N_m:moment,tensoes_superficiais_Pa:[top,bottom],regime_elastico:elastic,triagem_tracao:tensileScreen,scope:'linear isotropic strip; stresses extrapolated outside elastic limit; no buckling, tear, plasticity or full plate contact certification'};
}
const api={material,strip};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.fisicaMaterialV1=api;
})(typeof window!=='undefined'?window:this);
