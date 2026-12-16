/* R7: discrete proximity manifold and conservative linear step for indexed paper.
 * Uniform clearance, free lumped masses, no positional projection or shell forces. */
(function(root){'use strict';
const node=typeof module==='object'&&module.exports,F=node?require('./folha_v08.js'):root.folhaV08,C=node?require('./folha_v09.js'):root.folhaV09,I=node?require('./fisica_contato_v1.js'):root.fisicaContatoV1;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),norm=a=>Math.hypot(...a),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],clamp=x=>Math.max(0,Math.min(1,x));
const vec=p=>Array.isArray(p)&&p.length===3&&Array.from(p).every(Number.isFinite),pos=x=>Number.isFinite(x)&&x>0;
const weights=(ids,w)=>{const a=ids.map((i,k)=>({i,w:w[k]})).filter(x=>x.w>1e-10);const s=a.reduce((n,x)=>n+x.w,0);return a.map(x=>({i:x.i,w:x.w/s})).sort((x,y)=>x.i-y.i);};
const supportKey=a=>a.map(x=>x.i+':'+Math.round(x.w*1e9)).join(',');
function detect(P,faces,{thickness_m,activationDistance_m,contactArea_m2,mu=0,crushLimit_Pa=null,numericMargin=1e-9,maxPairs=100000,maxContacts=10000}={}){
 if(!Array.isArray(P)||!P.length||!Array.from(P).every(vec)||!Array.isArray(faces)||!faces.length||!pos(thickness_m)||!pos(activationDistance_m)||!pos(contactArea_m2)||!Number.isFinite(mu)||mu<0||(crushLimit_Pa!==null&&!pos(crushLimit_Pa))||!Number.isFinite(numericMargin)||numericMargin<0||!Number.isFinite(thickness_m+numericMargin)||activationDistance_m<=thickness_m+numericMargin||!Number.isSafeInteger(maxPairs)||maxPairs<1||!Number.isSafeInteger(maxContacts)||maxContacts<1||maxContacts>10000)throw RangeError('invalid proximity input');
 const boxes=Array.from(faces,(f,i)=>{
  if(!Array.isArray(f)||f.length!==3||new Set(f).size!==3||!Array.from(f).every(v=>Number.isInteger(v)&&v>=0&&v<P.length))throw RangeError('invalid face');
  const T=f.map(v=>P[v]),u=sub(T[1],T[0]),v=sub(T[2],T[0]),area=norm(cross(u,v)),scale=norm(u)*norm(v);
  if(!pos(scale)||!pos(area)||area<=1e-12*scale)throw RangeError('degenerate face');
  return {i,f,T,lo:[0,1,2].map(k=>Math.min(...T.map(x=>x[k]))),hi:[0,1,2].map(k=>Math.max(...T.map(x=>x[k])))};
 }).sort((a,b)=>a.lo[0]-b.lo[0]||a.i-b.i);
 let tested=0,adjacentSkipped=0;const contacts=[],seen=new Set();
 const result=(ok,reason,extra={})=>({ok,reason,tested,adjacentSkipped,contacts:ok?contacts:[],...extra,scope:'static nonincident face pairs; closest features; supplied nominal patch area; no exact manifold guarantee'});
 const point=w=>w.reduce((p,x)=>add(p,mul(P[x.i],x.w)),[0,0,0]);
 function emit(a,b,pair){
  const d=sub(point(a),point(b)),len=norm(d);
  if(!Number.isFinite(len))throw RangeError('nonfinite distance');
  if(len>activationDistance_m+numericMargin)return true;
  if(len<=thickness_m+numericMargin)return false;
  const ka=supportKey(a),kb=supportKey(b),key=ka<kb?ka+'|'+kb:kb+'|'+ka;
  if(seen.has(key))return true;
  if(contacts.length>=maxContacts)return false;
  seen.add(key);contacts.push({a,b,normal:mul(d,1/len),area_m2:contactArea_m2,mu,crushLimit_Pa,distance_m:len,facePair:pair});return true;
 }
 // Interior orthogonal projection, including triangle boundary; edge features handled separately.
 function projectFace(p,T){const u=sub(T[1],T[0]),v=sub(T[2],T[0]),w=sub(p,T[0]),uu=dot(u,u),vv=dot(v,v),uv=dot(u,v),den=uu*vv-uv*uv;if(!(den>1e-24*uu*vv))return null;let x=(vv*dot(u,w)-uv*dot(v,w))/den,y=(uu*dot(v,w)-uv*dot(u,w))/den;if(![x,y].every(Number.isFinite)||x< -1e-10||y< -1e-10||x+y>1+1e-10)return null;return [Math.max(0,1-x-y),Math.max(0,x),Math.max(0,y)];}
 function edgePairs(a,b,c,d){
  const u=sub(b,a),v=sub(d,c),w=sub(a,c),aa=dot(u,u),bb=dot(u,v),cc=dot(v,v),dd=dot(u,w),ee=dot(v,w),den=aa*cc-bb*bb;
  if(!pos(aa)||!pos(cc))throw RangeError('invalid edge');
  const pairs=[[0,clamp(ee/cc)],[1,clamp((ee+bb)/cc)],[clamp(-dd/aa),0],[clamp((bb-dd)/aa),1]];
  if(den>1e-24*aa*cc){const s=(bb*ee-cc*dd)/den,t=(aa*ee-bb*dd)/den;if(s>=0&&s<=1&&t>=0&&t<=1)pairs.push([s,t]);}
  let best=null,min=Infinity;for(const [s,t] of pairs){const distance=norm(sub(add(a,mul(u,s)),add(c,mul(v,t))));if(distance<min){min=distance;best=[s,t];}}return best;
 }
 for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length&&boxes[j].lo[0]<=boxes[i].hi[0]+activationDistance_m+numericMargin;j++){
  const A=boxes[i],B=boxes[j];if(++tested>maxPairs)return result(false,'pair_budget');
  if([1,2].some(k=>A.lo[k]>B.hi[k]+activationDistance_m+numericMargin||B.lo[k]>A.hi[k]+activationDistance_m+numericMargin))continue;
  if(A.f.some(v=>B.f.includes(v))){adjacentSkipped++;continue;}
  const dist=F.distance(A.T,B.T),pair=[A.i,B.i];
  if(!Number.isFinite(dist)||dist<=thickness_m+numericMargin)return result(false,'initial_clearance',{facePair:pair});
  if(dist>activationDistance_m+numericMargin)continue;
  const count=contacts.length;
  for(const [X,Y] of [[A,B],[B,A]])for(let k=0;k<3;k++){const p=projectFace(X.T[k],Y.T);if(p&&!emit([{i:X.f[k],w:1}],weights(Y.f,p),pair))return result(false,'contact_budget_or_clearance',{facePair:pair});}
  for(let k=0;k<3;k++)for(let l=0;l<3;l++){const a=(k+1)%3,b=(l+1)%3,q=edgePairs(A.T[k],A.T[a],B.T[l],B.T[b]);if(!q)return result(false,'numeric_range');if(!emit(weights([A.f[k],A.f[a]],[1-q[0],q[0]]),weights([B.f[l],B.f[b]],[1-q[1],q[1]]),pair))return result(false,'contact_budget_or_clearance',{facePair:pair});}
  // A nearest feature may already be present from a neighboring face pair; require at least one shared support in this case.
  if(contacts.length===count&&!contacts.some(c=>c.a.every(x=>A.f.includes(x.i))&&c.b.every(x=>B.f.includes(x.i))||c.b.every(x=>A.f.includes(x.i))&&c.a.every(x=>B.f.includes(x.i))))return result(false,'unresolved_near_pair',{facePair:pair});
 }
 return result(true,'detected');
}
function advance({sheets,dt_s,gravity_m_s2=[0,0,0],metricTolerance=1e-5,solverIterations=100,proximity,ccd={}}){
 if(!Array.isArray(sheets)||!sheets.length||!pos(dt_s)||!vec(gravity_m_s2)||!Number.isFinite(metricTolerance)||(metricTolerance<0||metricTolerance>1e-5))throw RangeError('invalid step');
 const reject=(reason,extra={})=>({accepted:false,reason,sheets,...extra});
 const uv=[],faces=[],P=[],velocities=[],masses_kg=[],parts=[];
 for(const s of sheets){
  const S=F.create(s.uv,s.faces),n=S.uv.length,offset=P.length;
  if(!S.report.ok||!F.metric(S,s.positions,metricTolerance).ok||!Array.isArray(s.velocities)||s.velocities.length!==n||!Array.from(s.velocities).every(vec)||!Array.isArray(s.masses_kg)||s.masses_kg.length!==n||!Array.from(s.masses_kg).every(pos))return reject('invalid_sheet');
  parts.push({S,offset,n});uv.push(...S.uv);faces.push(...S.F.map(f=>f.map(i=>i+offset)));P.push(...s.positions);velocities.push(...s.velocities.map(v=>add(v,mul(gravity_m_s2,dt_s))));masses_kg.push(...s.masses_kg);
 }
 const detected=detect(P,faces,proximity);if(!detected.ok)return reject('proximity_'+detected.reason,{detected});
 // Activate only patches whose frozen-normal closing motion can reach clearance this step.
 const pointVelocity=w=>w.reduce((v,x)=>add(v,mul(velocities[x.i],x.w)),[0,0,0]);
 const activeContacts=detected.contacts.filter(c=>dot(sub(pointVelocity(c.a),pointVelocity(c.b)),c.normal)*dt_s+c.distance_m<=proximity.thickness_m+(proximity.numericMargin??1e-9));
 const solved=I.solve({velocities,masses_kg,contacts:activeContacts,dt_s,iterations:solverIterations});
 if(!solved.accepted)return reject('impulse_'+solved.reason,{detected,solved});
 const Q=P.map((p,i)=>add(p,mul(solved.velocities[i],dt_s)));
 if(!Q.every(vec))return reject('numeric_range');
 const metrics=parts.map(({S,offset,n})=>F.metric(S,Q.slice(offset,offset+n),metricTolerance));
 // Audit the entire linear trajectory, even if the discrete detector found no contact.
 const speed=Q.map((p,i)=>norm(sub(p,P[i]))),audit=C.auditPath({uv,F:faces},t=>P.map((p,i)=>add(p,mul(sub(Q[i],p),t))),speed,{...ccd,thickness:proximity.thickness_m,numericMargin:proximity.numericMargin??1e-9,stopFirst:true});
 if(!audit.ok||metrics.some(m=>!m.ok))return reject(!audit.ok?'swept_contact':'metric_violation',{detected,solved,audit,metrics});
 return {accepted:true,reason:'accepted_linear_step',sheets:sheets.map((s,i)=>({...s,positions:Q.slice(parts[i].offset,parts[i].offset+parts[i].n),velocities:solved.velocities.slice(parts[i].offset,parts[i].offset+parts[i].n)})),detected,activeContacts,solved,audit,metrics,scope:'free nodal velocity step plus V08 metric and V09 swept gate; no shell integration or positional repair'};
}
const api={detect,advance};if(node)module.exports=api;else root.fisicaDinamicaV1=api;
})(typeof window!=='undefined'?window:this);
