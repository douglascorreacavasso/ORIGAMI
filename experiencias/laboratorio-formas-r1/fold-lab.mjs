// ORIGAMI Studio / Laboratório de formas. Original geometry; no game assets.
const EPS=1e-8, MAX_FACES=64;
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const mul=(a,s)=>[a[0]*s,a[1]*s];
const validPoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p.every(x=>Math.abs(x)<=1000);
export function area(p){return Math.abs(p.reduce((a,v,i)=>a+v[0]*p[(i+1)%p.length][1]-v[1]*p[(i+1)%p.length][0],0))/2;}
function compact(p){
 const q=[];
 for(const v of p){if(!q.length||dist(q.at(-1),v)>EPS)q.push(v);}
 if(q.length>1&&dist(q[0],q.at(-1))<=EPS)q.pop();
 return q.length>=3&&area(q)>EPS?q:[];
}
function clip(p,mid,n,sign){
 const q=[]; const signed=v=>dot(sub(v,mid),n)*sign;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],da=signed(a),db=signed(b);
  const ina=da>=-EPS,inb=db>=-EPS;
  if(ina)q.push(a);
  if(ina!==inb&&Math.abs(da-db)>EPS){const t=Math.max(0,Math.min(1,da/(da-db)));q.push(add(a,mul(sub(b,a),t)));}
 }
 return compact(q);
}
function contains(p,q){
 let a=false,b=false;
 for(let i=0;i<p.length;i++){const c=cross(p[i],p[(i+1)%p.length],q);if(c>EPS)a=true;if(c< -EPS)b=true;}
 return !(a&&b);
}
export function paperArea(faces){return faces.reduce((a,p)=>a+area(p),0);}
export function rectangle(x0,y0,x1,y1){return [[x0,y0],[x1,y0],[x1,y1],[x0,y1]];}
export function foldFaces(faces,from,to){
 if(!validPoint(from)||!validPoint(to)||dist(from,to)<1e-5)return {ok:false,reason:'Gesto curto ou coordenadas inválidas'};
 if(!faces.some(p=>contains(p,from)))return {ok:false,reason:'Inicie sobre o papel'};
 const d=sub(from,to), n=mul(d,1/dist(from,to)),mid=mul(add(from,to),.5),fixed=[],moving=[];
 for(const p of faces){
  const f=clip(p,mid,n,-1),m=clip(p,mid,n,1);
  if(f.length)fixed.push(f);
  if(m.length)moving.push(m.map(v=>sub(v,mul(n,2*dot(sub(v,mid),n)))).reverse());
 }
 if(!fixed.length||!moving.length)return {ok:false,reason:'O vinco deve separar partes do papel'};
 const next=[...fixed,...moving.reverse()];
 if(next.length>MAX_FACES)return {ok:false,reason:'Limite de faces'};
 const err=Math.abs(paperArea(faces)-paperArea(next));
 if(err>1e-5*Math.max(1,paperArea(faces)))return {ok:false,reason:'Conservação de área falhou'};
 return {ok:true,faces:next,crease:{mid,n},error:err};
}
function pairX([p,q],[r,s]){
 const u=sub(q,p),v=sub(s,r),d=u[0]*v[1]-u[1]*v[0];
 if(Math.abs(d)<EPS)return null;
 const w=sub(r,p),t=(w[0]*v[1]-w[1]*v[0])/d,k=(w[0]*u[1]-w[1]*u[0])/d;
 return t>EPS&&t<1-EPS&&k>EPS&&k<1-EPS?p[0]+u[0]*t:null;
}
function span(p,x){
 const ys=[];
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  if(x>Math.min(a[0],b[0])&&x<Math.max(a[0],b[0]))ys.push(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));
 }
 return ys.length>=2?[Math.min(...ys),Math.max(...ys)]:null;
}
function unionLength(intervals){
 let total=0,a=0,b=0,active=false;
 intervals.sort((x,y)=>x[0]-y[0]);
 for(const i of intervals){
  if(!active){[a,b]=i;active=true;}
  else if(i[0]<=b+EPS){b=Math.max(b,i[1]);}
  else{total+=b-a;[a,b]=i;}
 }
 return total+(active?b-a:0);
}
// On each open x interval between vertices/edge intersections, interval endpoint
// ordering is constant and union-length is affine. Midpoint integrates it exactly.
export function unionArea(faces){
 if(!faces.length)return 0;
 const edges=faces.flatMap(p=>p.map((v,i)=>[v,p[(i+1)%p.length]]));
 const xs=faces.flatMap(p=>p.map(v=>v[0]));
 for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){const x=pairX(edges[i],edges[j]);if(x!==null)xs.push(x);}
 xs.sort((a,b)=>a-b);
 let total=0;
 for(let i=1;i<xs.length;i++){
  const l=xs[i-1],r=xs[i];
  if(r-l<=EPS)continue;
  total+=(r-l)*unionLength(faces.map(p=>span(p,(l+r)/2)).filter(Boolean));
 }
 return total;
}
export function score(faces,target){
 const paper=unionArea(faces),goal=unionArea(target),combined=unionArea([...faces,...target]);
 const overlap=Math.max(0,Math.min(paper,goal,paper+goal-combined));
 return {paper,goal,overlap,union:combined,extra:Math.max(0,paper-overlap),missing:Math.max(0,goal-overlap),iou:combined>EPS?overlap/combined:0};
}
export const LEVELS=[
 {name:'Janela estreita',budget:1,target:[rectangle(0,0,50,100)],hint:'Leve uma ponta à sua correspondente no lado esquerdo.',example:[[[100,0],[0,0]]]},
 {name:'Azulejo',budget:2,target:[rectangle(0,0,50,50)],hint:'Duas dobras perpendiculares: primeiro faça uma faixa.',example:[[[100,0],[0,0]],[[0,100],[0,0]]]},
 {name:'Vela triangular',budget:1,target:[[[0,0],[100,0],[0,100]]],hint:'Experimente unir os cantos opostos que não pertencem ao vinco.',example:[[[100,100],[0,0]]]},
 {name:'Fita estreita',budget:2,target:[rectangle(0,0,25,100)],hint:'Dobre pela metade, depois dobre a faixa pela metade novamente.',example:[[[100,0],[0,0]],[[50,0],[0,0]]]},
];
export class Lab{
 constructor(index=0){this.select(index);}
 select(index){if(!Number.isInteger(index)||!LEVELS[index])throw Error('Nível desconhecido');this.index=index;this.history=[];this.faces=[rectangle(0,0,100,100)];this.last=null;}
 get level(){return LEVELS[this.index];}
 get remaining(){return this.level.budget-this.history.length;}
 get result(){return score(this.faces,this.level.target);}
 get solved(){return this.result.iou>=.995&&this.history.length>0;}
 move(from,to){
  if(this.remaining<=0)return {ok:false,reason:'Sem dobras disponíveis. Desfaça ou reinicie.'};
  const r=foldFaces(this.faces,from,to);if(!r.ok)return r;
  this.history.push({faces:this.faces,last:this.last,from:[...from],to:[...to]});
  this.faces=r.faces;this.last=r.crease;return r;
 }
 undo(){const h=this.history.pop();if(!h)return false;this.faces=h.faces;this.last=h.last;return true;}
 reset(){this.select(this.index);}
}
