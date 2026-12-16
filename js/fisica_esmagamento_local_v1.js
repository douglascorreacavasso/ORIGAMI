/* R15: per-face pressure-controlled compression and mechanical thickness field.
 * Constant dry areal mass and moduli; local thickness affects membrane resultants
 * and cubic bending. No watertight offset surface or automatically inferred pressure. */
(function(root){'use strict';
const N=typeof module==='object'&&module.exports,E=N?require('./fisica_esmagamento_v1.js'):root.fisicaEsmagamentoV1,K=N?require('./fisica_casca_v1.js'):root.fisicaCascaV1,F=N?require('./folha_v08.js'):root.folhaV08,C=N?require('./folha_v09.js'):root.folhaV09;
const pos=x=>Number.isFinite(x)&&x>0,near=(a,b)=>Math.abs(a-b)<=1e-10*Math.max(1e-12,Math.abs(a),Math.abs(b));
function initial(sheet,parameters){
 if(!sheet||sheet.faceThickness_m!=null||!parameters||!near(parameters.initialThickness_m,sheet.material.espessura_m))throw RangeError('invalid reference thickness');
 const r=K.evaluate(sheet);if(!r.accepted)throw RangeError('invalid shell');
 return {sheet:{...sheet,faceThickness_m:sheet.faces.map(()=>parameters.initialThickness_m)},histories:sheet.faces.map(()=>E.initial(parameters)),parameters:{...parameters}};
}
function advance(state,pressures_Pa,{ccd={}}={}){
 if(!state||!state.sheet||!Array.isArray(state.histories)||!Array.isArray(pressures_Pa)||pressures_Pa.length!==state.sheet.faces.length||state.histories.length!==pressures_Pa.length||!Array.from(pressures_Pa).every(p=>Number.isFinite(p)&&p>=0))throw RangeError('invalid face pressures');
 const {sheet,histories,parameters}=state,reject=(reason,extra={})=>({accepted:false,reason,state,...extra});
 if(!near(parameters.initialThickness_m,sheet.material.espessura_m)||!Array.isArray(sheet.faceThickness_m)||sheet.faceThickness_m.length!==histories.length)return reject('history_thickness_mismatch');
 const before=K.evaluate(sheet);if(!before.accepted)return reject(before.reason);
 const updates=[],next=[],thickness=[];let dissipation_J=0;
 for(let i=0;i<histories.length;i++){
  const s=histories[i],expected=parameters.initialThickness_m*(1-s.plasticStrain-s.pressure_Pa/parameters.elasticModulus_Pa);
  if(!near(expected,sheet.faceThickness_m[i]))return reject('history_thickness_mismatch',{face:i});
  const r=E.advance(parameters,s,pressures_Pa[i]);if(!r.accepted)return reject(r.reason,{face:i});
  next.push(r.state);thickness.push(r.thickness_m);updates.push(r);
  dissipation_J+=r.plasticDissipation_J_m3*before.elements[i].area_m2*parameters.initialThickness_m;
 }
 const nextSheet={...sheet,faceThickness_m:thickness},after=K.evaluate(nextSheet);if(!after.accepted)return reject(after.reason);
 // Uniform envelope is intentionally conservative. Do not infer pairwise variable-thickness clearance.
 const clearance_m=Math.max(...thickness),S=F.create(sheet.uv,sheet.faces),contact=C.staticContact(S,sheet.positions,{...ccd,thickness:clearance_m,stopFirst:true});
 if(!contact.ok)return reject('thickness_contact',{contact});
 const massBefore=before.nodalMasses_kg.reduce((a,b)=>a+b,0),massAfter=after.nodalMasses_kg.reduce((a,b)=>a+b,0);
 if(!near(massBefore,massAfter)||!Number.isFinite(dissipation_J))return reject('conservation');
 return {accepted:true,state:{sheet:nextSheet,histories:next,parameters},updates,clearance_m,contact,massBefore_kg:massBefore,massAfter_kg:massAfter,compressionDissipation_J:dissipation_J,shell:after,scope:'prescribed local pressures, local constitutive thickness and stiffness; dry mass preserved; conservative uniform clearance; no render extrusion, pressure discovery, or coupled energy balance'};
}
const api={initial,advance};if(N)module.exports=api;else root.fisicaEsmagamentoLocalV1=api;
})(typeof window!=='undefined'?window:this);
