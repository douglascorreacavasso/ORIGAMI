const m4=require('./mec4_experimento_forro_por_dentro.js');const R=Math.PI/180;const {VERT}=m4;const FA=m4.M.FA;
const ehForro=VERT.map(v=>FA.papel[v.fi].tipo==='forro');
const psis=[];for(let p=180;p>=40;p-=5)psis.push(p);const phis=[];for(let f=0;f<=180;f+=10)phis.push(f);
const tab={};
for(const ps of psis){let linha='psi '+String(ps).padStart(3)+' ';for(const ph of phis){m4.resetar();const info={};const P=m4.pose(0,ps*R,ph*R,{info});const at=m4.atravessa(P);
  let zf=1e9,zo=1e9;P.forEach((p,i)=>{if(ehForro[i])zf=Math.min(zf,p[2]);else zo=Math.min(zo,p[2]);});const baixo=(zo-zf)*297;// mm que o forro passa abaixo do resto
  const e=(info.err||0)*100;tab[ps+','+ph]={n:at.n,e,baixo};
  linha+=(at.n?(at.n>99?'##':String(at.n).padStart(2)):(e>0.5?'e'+Math.min(9,Math.round(e)):(baixo>3?'b'+Math.min(9,Math.round(baixo/10)):' .')))+' ';}
  console.log(linha);}
console.log('colunas phi:',phis.join(' '));

