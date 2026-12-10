// Test actual recipe pose functions and slider, independent of browser drawing.
const c=require('./v04_inspect.cjs'),fs=require('fs'),r=c.RECEITAS_BASICAS.receitas.barquinho,B=c.BARCO_MIOLO,C=c.BARCO_V04_CANDIDATO,D=c.BARCO_V06_INTERMEDIARIOS,K=c.origamiV02,E=K.paperConstraints(B.uv,B.tri);c.BARCO_V04_USAR_CANDIDATO=true;
function pts(def){let p=[];def.regioes.forEach((g,i)=>B.tri[i].forEach((j,k)=>p[j]=g.para[k]));return p;}
function diff(a,b){return Math.max(...a.map((p,i)=>Math.hypot(...p.map((x,j)=>x-b[i][j]))));}
let out={levels:[],transitions:[],midpoints:[]};for(let l of [0,.25,.5,.75,1]){c.BARCO_ABERTURA=l;let p=pts(r.passos[20].pose3d(1));let d=diff(p,D.levels[String(l*100)]);out.levels.push({l,d,...K.paperError(p,E)});if(d>1e-10)throw Error('level mismatch '+l+' '+d);}
c.BARCO_ABERTURA=1;let e=pts(r.passos[20].pose3d(1));c.BARCO_ABERTURA=.999999;out.sliderNearEnd=diff(e,pts(r.passos[20].pose3d(1)));c.BARCO_ABERTURA=1;
for(let [label,a,b] of [['20→21',r.passos[19].pose3d(1),r.passos[20].pose3d(0)],['21A→21B',r.passos[20].pose3d(.4-1e-10),r.passos[20].pose3d(.4)]]){let d=diff(pts(a),pts(b));out.transitions.push({label,d});}
// At fixed 21 phase, use exact times for intermediate frame samples.
for(let j=0;j<36;j++){let t=.4+.6*(j+.5)/36,p=pts(r.passos[20].pose3d(t)),d=diff(p,D.midpoints.quadros[j]);out.midpoints.push({j,d});if(d>1e-9)throw Error('midpoint mismatch '+j);}
fs.writeFileSync(process.argv[2],JSON.stringify(out,null,2));console.log(JSON.stringify({...out,midpoints:out.midpoints.length}));
