
// Máscaras e formas geométricas de papercraft (Claude, 10/11, pedido do Douglas).
// Cada modelo é uma malha de triângulos planos gerada por geometria (relevo de rosto, pirâmides, tubos, esferas, policubos,
// poliedros). Os motores de js/geo_calculos.js calculam áreas, arestas, ângulos de dobra, planificação sem sobreposição,
// folhas A4 e o molde para imprimir. Página própria no menu: "Máscaras".
(function(){
"use strict";
var RAD=Math.PI/180,$=function(i){return document.getElementById(i);},G=window.geoCalculos;
function add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];}function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}function mul(a,k){return [a[0]*k,a[1]*k,a[2]*k];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}function cruz(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function unit(a){var l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}
function bump(u,v,cu,cv,ru,rv,amp,ponta){var d=Math.hypot((u-cu)/ru,(v-cv)/rv);if(d>=1)return 0;return amp*(ponta?1-d:Math.cos(d*Math.PI/2));}
function elip(u,v,cu,cv,ru,rv){return Math.hypot((u-cu)/ru,(v-cv)/rv)<1;}
// ------------------------------------------------------------------ malhas
function Malha(){return {V:[],F:[],grupos:[]};}
function juntar(m,p,cor){var o=m.V.length;p.V.forEach(function(v){m.V.push(v);});p.F.forEach(function(f){m.F.push([f[0]+o,f[1]+o,f[2]+o]);});m.grupos.push({de:m.F.length-p.F.length,ate:m.F.length,cor:cor});return m;}
// orienta cada triângulo para fora de um ponto (ou eixo) de referência
function orientar(p,ref){p.F=p.F.map(function(f){var a=p.V[f[0]],b=p.V[f[1]],c=p.V[f[2]],n=cruz(sub(b,a),sub(c,a)),m=mul(add(add(a,b),c),1/3),r=typeof ref==="function"?ref(m):ref;return dot(n,sub(m,r))<0?[f[0],f[2],f[1]]:f;});return p;}
// relevo de rosto: grade (u,v) em -1..1, envolvida num cilindro de "env" graus, com perfil de cabeça, saliências e furos
function relevo(c){var mg=c.modo==="grade",nx=mg?(c.nx||10):Math.max(6,Math.round((c.nx||10)*.72)),ny=mg?(c.ny||11):Math.max(6,Math.round((c.ny||11)*.75)),env=((c.env||150)>200?c.env:Math.min(c.env||150,125))*RAD,L=c.larg||22,H=c.alt||26,Rr=env<Math.PI*.98?L/2/Math.sin(env/2):L/2,V=[],F=[],id=[],vmax=c.vmax||1,prof=c.prof||(c.env>200?1:.62),face=c.semRosto?0:1;
    // rosto: seção elíptica (os lados ficam rasos, como uma máscara de verdade), queixo mais estreito que a testa, maçãs, testa e ponte do nariz
    function pos(u,v){var th=u*env/2,k=(c.perfil?c.perfil(u,v):(v<0?Math.sqrt(Math.max(.15,1-.62*v*v)):Math.sqrt(Math.max(.2,1-.22*v*v)))),
        ext=face*(bump(u,v,-.5,-.12,.32,.3,.9)+bump(u,v,.5,-.12,.32,.3,.9)+bump(u,v,0,.42,.75,.2,.7)+bump(u,v,0,0,.12,.35,.6))+(c.z?c.z(u,v):0),r=Rr*k;
        return [r*Math.sin(th),H/2*v,(r*Math.cos(th))*prof+ext];}
    // contorno "encaixado": cada linha da grade vai exatamente até a borda do contorno naquela altura (antes a grade era quadrada e o
    // contorno cortava em degraus, deixando a máscara com cara de balde). Recortes internos (dentes, boca aberta) continuam valendo.
    var dentroC=function(u,v){return c.contorno?c.contorno(u,v):Math.hypot(u/1.05,(v-.05)/1.08)<1;},larg=[];
    for(var j=0;j<=ny;j++){var vv=-1+(vmax+1)*j/ny,w=0;for(var t=100;t>=0;t--){var uu=t/100;if(dentroC(uu,vv)||dentroC(-uu,vv)){w=uu;break;}}var oval=(c.modo==="grade"||c.semOval||c.env>200)?1:Math.max(.28,Math.sqrt(Math.max(0,1-Math.pow((vv-.1)/1.13,2))));larg.push(c.modo==="grade"?1:Math.min(w,oval));} /* rosto oval: a borda de cada linha segue a cabeça */
    var jit=function(i,j,k){var x=Math.sin(i*12.9898+j*78.233+k*37.719)*43758.5453;return (x-Math.floor(x))-.5;};
    // V02: explicit closed polygon holes, no nearest-vertex snapping. UV outline follows the original contour.
    var K=window.origamiV02,outer=[],N=Math.max(24,ny*2),valid=[];
    for(var j=0;j<=N;j++){var vv=-1+(vmax+1)*j/N,w=0;for(var q=100;q>=0;q--){var u=q/100;if(dentroC(u,vv)||dentroC(-u,vv)){w=u;break;}}var oval=(mg||c.semOval||c.env>200)?1:Math.max(.28,Math.sqrt(Math.max(0,1-Math.pow((vv-.1)/1.13,2))));w=Math.min(w,oval);if(w>.03)valid.push([w,vv]);}
    if(valid.length<2)throw Error('Contorno facial inválido');
    outer=valid.map(p=>[-p[0],p[1]]).concat(valid.slice().reverse().map(p=>[p[0],p[1]]));
    // preserve a central lower cutout where the original contour excludes the centre (e.g. capuz).
    var bottom=valid[0][1],top=valid[valid.length-1][1],bw=valid[0][0],cuts=[];
    if(!dentroC(0,bottom)&&!c.semRosto){for(var q=1;q<24;q++){var x=bw-2*bw*q/24,y=bottom;while(y<top&&!dentroC(x,y))y+=.015;cuts.push([x,Math.min(y,top-.015)]);}outer=outer.concat(cuts);}
    function inside(p,poly){var yes=false;for(var i=0,j=poly.length-1;i<poly.length;j=i++){var a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
    if(c.contornoP)outer=c.contornoP.map(p=>p.slice());
    var holeData=(c.furos||[]).map(h=>{var rx=h[2],ry=h[3],shape=h[4],cx=h[0],cy=h[1];if(shape==="quadrado"){var halfX=Math.min(Math.abs(pos(cx+rx,cy)[0]-pos(cx-rx,cy)[0])/2,H*ry/2),lo=0,hi=rx;for(var i=0;i<20;i++){var m=(lo+hi)/2;if(Math.abs(pos(cx+m,cy)[0]-pos(cx-m,cy)[0])/2<halfX)lo=m;else hi=m;}rx=(lo+hi)/2;ry=2*halfX/H;shape="retangulo";}return {poly:K.eye(cx,cy,rx,ry,shape),cx:cx,cy:cy,shape:shape};}).filter(h=>h.poly.every(p=>inside(p,outer))),holes=holeData.map(h=>h.poly);
    // Decomposição em faixas horizontais: contornos e furos são restrições explícitas.
    // A mesma lista de pontos de cada linha é usada pelas faixas vizinhas, evitando junções em T.
    var rings=[outer].concat(holes),edges=[],ys=[],cutsX=[];rings.forEach(r=>r.forEach((a,i)=>{var b=r[(i+1)%r.length];ys.push(a[1]);cutsX.push(a[0]);if(Math.abs(a[1]-b[1])>1e-9)edges.push([a,b]);}));
    ys=Array.from(new Set(ys.map(y=>+y.toFixed(8)))).sort((a,b)=>a-b);var bands=[],rowXs=ys.map(()=>[]),mesh={V:[],F:[]},ids={};
    function X(e,y){return e[0][0]+(e[1][0]-e[0][0])*(y-e[0][1])/(e[1][1]-e[0][1]);}
    function vert(x,y){var k=x.toFixed(8)+','+y.toFixed(8);if(ids[k]!=null)return ids[k];var i=mesh.V.length;ids[k]=i;mesh.V.push([x,y,0]);return i;}
    for(var j=0;j<ys.length-1;j++){var lo=ys[j],hi=ys[j+1],mid=(lo+hi)/2,active=edges.filter(e=>mid>Math.min(e[0][1],e[1][1])&&mid<Math.max(e[0][1],e[1][1])).sort((a,b)=>X(a,mid)-X(b,mid)),parts=[];for(var i=0;i+1<active.length;i+=2){var a=active[i],b=active[i+1],r=[X(a,lo),X(b,lo),X(a,hi),X(b,hi)];parts.push(r);rowXs[j].push(r[0],r[1]);rowXs[j+1].push(r[2],r[3]);}bands.push(parts);}
    for(var j=0;j<rowXs.length;j++){for(var k=1;k<10;k++)rowXs[j].push(-1+2*k/10);rowXs[j]=Array.from(new Set(rowXs[j].map(x=>+x.toFixed(8)))).sort((a,b)=>a-b);}
    function line(j,a,b){var x0=Math.min(a,b),x1=Math.max(a,b),xs=[x0].concat(rowXs[j].filter(x=>x>x0+1e-7&&x<x1-1e-7),[x1]);return xs.map(x=>vert(x,ys[j]));}
    bands.forEach((ps,j)=>ps.forEach(r=>{var b=line(j,r[0],r[1]),t=line(j+1,r[2],r[3]),poly=b.concat(t.reverse()).filter((v,i,a)=>i===0||v!==a[i-1]);if(poly[0]===poly[poly.length-1])poly.pop();if(poly.length<3)return;var x=(r[0]+r[1]+r[2]+r[3])/4,y=(ys[j]+ys[j+1])/2,c=vert(x,y);poly.forEach((a,i)=>{var b=poly[(i+1)%poly.length];if(a!==b)mesh.F.push([a,b,c]);});}));
    var eyeEdges=[];holeData.forEach(h=>h.poly.forEach((p,i)=>eyeEdges.push([p,h.poly[(i+1)%h.poly.length],h.cy])));
    function eyePos(p){for(var e of eyeEdges){var a=e[0],b=e[1],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L;if(t>=-1e-8&&t<=1+1e-8&&Math.abs((p[0]-a[0])*dy-(p[1]-a[1])*dx)<1e-8){var A=pos(a[0],a[1]),B=pos(b[0],b[1]);A[0]=pos(a[0],e[2])[0];B[0]=pos(b[0],e[2])[0];return add(mul(A,1-t),mul(B,t));}}return pos(p[0],p[1]);}
    mesh.V=mesh.V.map(eyePos);mesh.F=mesh.F.filter(f=>Math.hypot(...cruz(sub(mesh.V[f[1]],mesh.V[f[0]]),sub(mesh.V[f[2]],mesh.V[f[0]])))>1e-8);K.orientConsistent(mesh);return {V:mesh.V,F:mesh.F,pos:pos,olhos:holes.length,olhosSolicitados:(c.furos||[]).length};}
// pirâmide aberta na base (orelha, bico, chifre curto, ponta): base = polígono 3D, ponta = ponto
function piramide(base,ponta){var V=base.concat([ponta]),F=[],n=base.length,c=[0,0,0];base.forEach(function(b){c=add(c,b);});c=mul(c,1/n);for(var i=0;i<n;i++)F.push([i,(i+1)%n,n]);return orientar({V:V,F:F},c);}
// tubo afinando ao longo de um caminho (chifres, galhadas): anéis de "lados" lados, ponta fechada
function tubo(caminho,raios,lados){lados=lados||4;var V=[],F=[],n=caminho.length;for(var k=0;k<n;k++){var p=caminho[k],t=unit(sub(caminho[Math.min(n-1,k+1)],caminho[Math.max(0,k-1)])),a=Math.abs(t[1])<.9?[0,1,0]:[1,0,0],e1=unit(cruz(t,a)),e2=cruz(t,e1);
        if(k===n-1){V.push(p);continue;}for(var s=0;s<lados;s++){var g=2*Math.PI*s/lados;V.push(add(p,add(mul(e1,raios[k]*Math.cos(g)),mul(e2,raios[k]*Math.sin(g)))));}}
    for(k=0;k<n-2;k++)for(var s2=0;s2<lados;s2++){var a0=k*lados+s2,a1=k*lados+(s2+1)%lados,b0=(k+1)*lados+s2,b1=(k+1)*lados+(s2+1)%lados;F.push([a0,a1,b1],[a0,b1,b0]);}
    var tip=V.length-1,ult=(n-2)*lados;for(s2=0;s2<lados;s2++)F.push([ult+s2,ult+(s2+1)%lados,tip]);
    return orientar({V:V,F:F},function(m){var best=caminho[0],bd=1e9;caminho.forEach(function(p){var d=Math.hypot(m[0]-p[0],m[1]-p[1],m[2]-p[2]);if(d<bd){bd=d;best=p;}});return best;});}
function curva(p0,dir,comp,curvar,passos){var out=[],d=unit(dir),p=p0.slice();for(var k=0;k<=passos;k++){out.push(p.slice());d=unit(add(d,mul(curvar,1/passos)));p=add(p,mul(d,comp/passos));}return out;}
// esfera de gomos (abóbora, capacete redondo)
function esfera(c){var nl=c.nl||12,nv=c.nv||8,R=c.R||12,V=[],F=[],id=[];for(var j=0;j<=nv;j++){id.push([]);var fi=-Math.PI/2+Math.PI*j/nv;for(var i=0;i<nl;i++){var th=2*Math.PI*i/nl,r=R*(c.raio?c.raio(th,fi):1);
        id[j].push(V.length);V.push([r*Math.cos(fi)*Math.sin(th),r*Math.sin(fi)*(c.achata||1),r*Math.cos(fi)*Math.cos(th)]);}}
    for(j=0;j<nv;j++)for(var i2=0;i2<nl;i2++){var a=id[j][i2],b=id[j][(i2+1)%nl],cc=id[j+1][(i2+1)%nl],d=id[j+1][i2],th=2*Math.PI*(i2+.5)/nl,fi=-Math.PI/2+Math.PI*(j+.5)/nv;
        if((c.furos||[]).some(function(h){return Math.abs(((th-h[0]+3*Math.PI)%(2*Math.PI))-Math.PI)<h[2]&&Math.abs(fi-h[1])<h[3];}))continue;if(c.semFundo&&fi<c.semFundo)continue;
        if(j===0)F.push([a,cc,d]);else if(j===nv-1)F.push([a,b,cc]);else F.push([a,b,cc],[a,cc,d]);}
    return orientar({V:V,F:F},[0,0,0]);}
// policubo: superfície das faces expostas de um conjunto de cubos (as formas brancas de Riko Okaniwa)
function policubo(cel,a){a=a||3;var s={},V=[],F=[],vi={};cel.forEach(function(c){s[c.join(",")]=1;});function vx(p){var k=p.join(",");if(vi[k]==null){vi[k]=V.length;V.push(p.map(function(x){return x*a;}));}return vi[k];}
    var dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];cel.forEach(function(c){dirs.forEach(function(d){if(s[[c[0]+d[0],c[1]+d[1],c[2]+d[2]].join(",")])return;var ax=d[0]?0:d[1]?1:2,o=d[ax]>0?1:0,u=(ax+1)%3,w=(ax+2)%3,q=[];
        [[0,0],[1,0],[1,1],[0,1]].forEach(function(t){var p=c.slice();p[ax]+=o;p[u]+=t[0];p[w]+=t[1];q.push(vx(p));});var f1=[q[0],q[1],q[2]],f2=[q[0],q[2],q[3]],n=[0,0,0];n[ax]=d[ax];
        [f1,f2].forEach(function(f){var A=V[f[0]],B=V[f[1]],C=V[f[2]];F.push(dot(cruz(sub(B,A),sub(C,A)),n)>0?f:[f[0],f[2],f[1]]);});});});return {V:V,F:F};}
// poliedros
var PHI=(1+Math.sqrt(5))/2;
function poli(V,faces,R){var F=[];faces.forEach(function(f){for(var i=1;i<f.length-1;i++)F.push([f[0],f[i],f[i+1]]);});var k=R||4;return orientar({V:V.map(function(v){var l=Math.hypot(v[0],v[1],v[2]);return mul(v,k/l);}),F:F},[0,0,0]);}
var ICO={V:[[-1,PHI,0],[1,PHI,0],[-1,-PHI,0],[1,-PHI,0],[0,-1,PHI],[0,1,PHI],[0,-1,-PHI],[0,1,-PHI],[PHI,0,-1],[PHI,0,1],[-PHI,0,-1],[-PHI,0,1]],F:[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]};
function dual(P){var cent=P.F.map(function(f){var s=[0,0,0];f.forEach(function(i){s=add(s,P.V[i]);});return mul(s,1/f.length);}),faces=[];
    P.V.forEach(function(_,vi){var fs=[];P.F.forEach(function(f,fi){if(f.indexOf(vi)>=0)fs.push(fi);});var c=unit(P.V[vi]),a=unit(sub(cent[fs[0]],mul(c,dot(cent[fs[0]],c)))),b=cruz(c,a);
        fs.sort(function(x,y){var px=sub(cent[x],mul(c,dot(cent[x],c))),py=sub(cent[y],mul(c,dot(cent[y],c)));return Math.atan2(dot(px,b),dot(px,a))-Math.atan2(dot(py,b),dot(py,a));});faces.push(fs);});return {V:cent,F:faces};}
function estrelar(p,h){var V=p.V.slice(),F=[];p.F.forEach(function(f){var a=V[f[0]],b=V[f[1]],c=V[f[2]],m=mul(add(add(a,b),c),1/3),n=unit(cruz(sub(b,a),sub(c,a))),t=V.length;V.push(add(m,mul(n,h)));F.push([f[0],f[1],t],[f[1],f[2],t],[f[2],f[0],t]);});return orientar({V:V,F:F},[0,0,0]);}
function prisma(n,r,h,furo){var V=[],F=[];for(var i=0;i<n;i++){var a=2*Math.PI*i/n;V.push([r*Math.cos(a),-h/2,r*Math.sin(a)],[r*Math.cos(a),h/2,r*Math.sin(a)]);}
    if(!furo){V.push([0,-h/2,0],[0,h/2,0]);var c0=2*n,c1=2*n+1;for(i=0;i<n;i++){var j=(i+1)%n;F.push([2*i,2*j,2*j+1],[2*i,2*j+1,2*i+1],[2*i,c0,2*j],[2*i+1,2*j+1,c1]);}return orientar({V:V,F:F},function(m){return [0,m[1]*.0,0];});}
    var o=V.length;for(i=0;i<n;i++){var a2=2*Math.PI*i/n;V.push([furo*Math.cos(a2),-h/2,furo*Math.sin(a2)],[furo*Math.cos(a2),h/2,furo*Math.sin(a2)]);}
    for(i=0;i<n;i++){var k=(i+1)%n,A=2*i,B=2*k,ia=o+2*i,ib=o+2*k;F.push([A,B,B+1],[A,B+1,A+1],[ia,ib+1,ib],[ia,ia+1,ib+1],[A,ia,ib],[A,ib,B],[A+1,B+1,ib+1],[A+1,ib+1,ia+1]);}
    /* anel: orienta para fora do "miolo" do material (raio médio) */var rm=(r+furo)/2;return orientar({V:V,F:F},function(m){var l=Math.hypot(m[0],m[2])||1;return [m[0]/l*rm,0,m[2]/l*rm];});}
// ------------------------------------------------------------------ máscaras
function orelhas(m,R,u0,v0,du,h,tras,abre,cor){[-1,1].forEach(function(s){var a=R.pos(s*u0-du,v0),b=R.pos(s*u0+du,v0),c=R.pos(s*u0,v0-.1),meio=mul(add(add(a,b),c),1/3),tip=add(meio,[s*abre,h,-tras]);juntar(m,piramide([a,b,c],tip),cor);});}
function chifres(m,R,u0,v0,comp,curv,raio,lados,cor,dirIni){[-1,1].forEach(function(s){var b=R.pos(s*u0,v0),d=dirIni?[s*dirIni[0],dirIni[1],dirIni[2]]:[s*.6,1,-.2],cv=[s*curv[0],curv[1],curv[2]],cam=curva(b,d,comp,cv,6),rs=cam.map(function(_,k){return raio*(1-k/cam.length);});juntar(m,tubo(cam,rs,lados),cor);});}
function bico(m,R,cu,cv,larg,alt,comp,desce,cor,lados){var c=R.pos(cu,cv),base=[];lados=lados||4;for(var k=0;k<lados;k++){var g=2*Math.PI*k/lados+Math.PI/4;base.push(add(c,[larg*Math.cos(g),alt*Math.sin(g),-1.2]));}juntar(m,piramide(base,add(c,[0,-desce,comp])),cor);}
function rosto(cfg){if(OLHO_FORMA&&OLHO_FORMA!=="auto"&&cfg.furos){cfg=Object.assign({},cfg,{furos:cfg.furos.map((h,i)=>i<2&&Math.abs(h[0])>.1?h.slice(0,4).concat(OLHO_FORMA):h)});}var m=Malha(),R=relevo(cfg);juntar(m,{V:R.V,F:R.F},cfg.cor);m.olhosV02={solicitados:R.olhosSolicitados,gerados:R.olhos};return {m:m,R:R};}
var OLHOS=[[-.38,.18,.2,.11],[.38,.18,.2,.11]],OLHOS_FENDA=[[-.36,.16,.22,.06],[.36,.16,.22,.06]];
var M={};
function def(id,n,grupo,larg,fn,info){M[id]={id:id,n:n,grupo:grupo,larg:larg,fn:fn,info:info||""};}
def("gato","Gato low-poly (Polyform)","Máscaras",20,function(){var r=rosto({nx:12,ny:12,env:150,cor:0xdb2777,furos:OLHOS,z:function(u,v){return bump(u,v,0,-.25,.35,.45,2.4,1)+bump(u,v,0,.55,.7,.25,.8);},contorno:function(u,v){return v<.95-.15*u*u&&v>-1+.5*Math.abs(u);}});
    orelhas(r.m,r.R,.5,.85,.22,7,2,1.5,0xbe185d);return r.m;},"Gato facetado como o molde Polyform da foto: focinho em ponta, olhos vazados e orelhas altas em pirâmide.");
def("raposa","Raposa low-poly","Máscaras",20,function(){var r=rosto({nx:12,ny:12,env:150,cor:0xea580c,furos:OLHOS,z:function(u,v){return bump(u,v,0,-.1,.45,.6,1.5,1);},contorno:function(u,v){return v<.9&&v>-1+.7*Math.abs(u);}});
    bico(r.m,r.R,0,-.35,2.6,2,7,1.5,0xf97316,4);orelhas(r.m,r.R,.5,.8,.25,6.5,2.5,2,0xc2410c);return r.m;},"Focinho longo em pirâmide e orelhas grandes: a máscara de papercraft mais procurada.");
def("lobo","Lobo low-poly","Máscaras",21,function(){var r=rosto({nx:12,ny:12,env:155,cor:0x64748b,furos:OLHOS_FENDA,z:function(u,v){return bump(u,v,0,.35,.8,.2,.9);},contorno:function(u,v){return v<.9&&v>-1+.55*Math.abs(u);}});
    bico(r.m,r.R,0,-.3,3.2,2.4,8,1,0x475569,5);orelhas(r.m,r.R,.55,.78,.2,5.5,3,1,0x334155);return r.m;});
def("anubis","Anúbis (molde da foto)","Máscaras",22,function(){var r=rosto({nx:12,ny:13,env:160,cor:0xa16207,furos:OLHOS_FENDA,z:function(u,v){return bump(u,v,0,.45,.8,.25,.8);},contorno:function(u,v){return v<.85&&v>-1+.35*Math.abs(u);}});
    bico(r.m,r.R,0,-.2,3,2.6,12,2,0x92400e,4);orelhas(r.m,r.R,.4,.75,.2,14,3,1.5,0xa16207);return r.m;},"Focinho comprido e orelhas de 14 cm, como o molde de papelão Anúbis da foto.");
def("vasto_lorde","Máscara Vasto Lorde (chifres)","Máscaras",22,function(){var r=rosto({nx:14,ny:14,env:200,cor:0xf5f5f4,furos:[[-.33,.15,.18,.13],[.33,.15,.18,.13]],z:function(u,v){return bump(u,v,0,-.1,.25,.3,1.2,1)+bump(u,v,0,.5,.8,.25,.8);},
        contorno:function(u,v){var dente=(Math.abs(Math.sin(u*Math.PI*4))*.25);return v<.95&&v>-1+dente+.35*u*u;}});chifres(r.m,r.R,.62,.55,18,[.6,-.9,.6],1.6,5,0x92400e,[1.2,.6,-.4]);return r.m;},"Crânio de chifres enormes curvados para fora e para baixo, dentes recortados na borda.");
def("oni","Oni (máscara japonesa de chifres)","Máscaras",21,function(){var r=rosto({nx:12,ny:13,env:160,cor:0x1f2937,furos:OLHOS_FENDA,z:function(u,v){return bump(u,v,0,.3,.6,.2,1.2)+bump(u,v,0,-.15,.25,.25,1.6,1)-bump(u,v,0,-.62,.45,.12,.8);},contorno:function(u,v){return v<.92&&v>-.98+.3*u*u;}});
    chifres(r.m,r.R,.45,.75,9,[.2,0,-.4],1.1,4,0xa16207,[.4,1,0]);[-1,1].forEach(function(s){var b=r.R.pos(s*.3,-.6);juntar(r.m,piramide([add(b,[-.6,0,0]),add(b,[.6,0,0]),add(b,[0,.8,-.4])],add(b,[s*.2,-3.5,1.5])),0xf8fafc);});return r.m;},"Testa com chifres e presas saindo da boca, como a máscara de papercraft da foto.");
def("leao","Leão low-poly com juba","Máscaras",28,function(){var r=rosto({nx:12,ny:12,env:150,larg:18,alt:22,cor:0xd97706,furos:OLHOS,z:function(u,v){return bump(u,v,0,-.25,.4,.5,2.5,1);},contorno:function(u,v){return v<.95&&v>-1+.3*Math.abs(u);}});
    for(var k=0;k<12;k++){var a=-80+160*k/11,u=Math.sin(a*RAD)*1.05,v=Math.cos(a*RAD)*1.0-.1;var b=r.R.pos(Math.max(-1,Math.min(1,u)),Math.max(-1,Math.min(1,v)));var d=unit([b[0],b[1]+2,0]);
        juntar(r.m,piramide([add(b,[-1.4*d[1],1.4*d[0],-.3]),add(b,[1.4*d[1],-1.4*d[0],-.3]),add(b,[0,0,-2])],add(b,mul(d,6))),k%2?0x92400e:0x78350f);}
    var na=r.R.pos(0,-.2);juntar(r.m,piramide([add(na,[-1.5,1,0]),add(na,[1.5,1,0]),add(na,[0,-1,0])],add(na,[0,-.3,1.6])),0x1c1917);return r.m;},"Rosto facetado com a juba em 12 pontas e o nariz escuro, como o molde Lion Face da foto.");
def("medico_peste","Médico da peste (bico longo)","Máscaras",20,function(){var r=rosto({nx:12,ny:12,env:170,cor:0x9ca3af,furos:[[-.36,.25,.22,.16],[.36,.25,.22,.16]],contorno:function(u,v){return v<.9&&v>-.95+.3*u*u;}});
    var c=r.R.pos(0,-.1),cam=curva(c,[0,-.15,1],24,[0,-.9,0],7),rs=cam.map(function(_,k){return 3.4*(1-k/cam.length);});juntar(r.m,tubo(cam,rs,4),0x6b7280);return r.m;},"Bico curvo de 24 cm em quatro faces, olhos grandes vazados, como o molde de papelão da foto.");
def("abobora","Capacete de abóbora (12 gomos)","Máscaras",30,function(){var m=Malha();juntar(m,esfera({nl:12,nv:8,R:14,achata:.85,raio:function(th,fi){return 1+.07*Math.abs(Math.cos(6*th));},semFundo:-1.1,
        furos:[[-.45,.15,.22,.2],[.45,.15,.22,.2],[0,-.32,.55,.14]]}),0xf97316);juntar(m,prisma(5,1.4,5),0x4d7c0f);m.V=m.V.map(function(v,i){return i>=m.V.length-12?add(v,[0,14,0]):v;});return m;},"Os 12 gomos da foto, com olhos e boca vazados e o cabinho; fica aberta embaixo para a cabeça.");
def("batman","Capuz de morcego (orelhas pontudas)","Máscaras",21,function(){var r=rosto({nx:14,ny:13,env:240,cor:0x292524,furos:OLHOS_FENDA,contorno:function(u,v){return v<.95&&(v>-.35||Math.abs(u)>.42);},z:function(u,v){return bump(u,v,0,.32,.6,.15,.6);}});
    orelhas(r.m,r.R,.42,.85,.14,6,.5,.3,0x1c1917);return r.m;},"Capuz que envolve a cabeça com a boca e o queixo livres e as orelhas em ponta, como o molde da foto.");
def("homem_ferro","Capacete de armadura (viseira)","Máscaras",20,function(){var r=rosto({nx:14,ny:14,env:250,cor:0xb91c1c,furos:[[-.3,.18,.16,.05],[.3,.18,.16,.05]],z:function(u,v){return bump(u,v,0,-.05,.55,.75,.8)-bump(u,v,0,-.55,.3,.06,.5);},contorno:function(u,v){return v<.97&&v>-.97;}});return r.m;},
    "Capacete fechado com viseira de olhos em fenda e a ranhura da boca, em faces planas como no molde de papelão da foto.");
def("capacete_mercenario","Capacete de mercenário (um olho)","Máscaras",20,function(){var r=rosto({nx:14,ny:14,env:250,cor:0xe5e7eb,furos:[[.3,.15,.18,.07]],z:function(u,v){return bump(u,v,-.3,.15,.2,.1,-.5);},contorno:function(u,v){return v<.97&&v>-.97;}});return r.m;},"Capacete liso de peças largas e um só visor, como o da foto com as peças A a H.");
def("caveira","Caveira low-poly","Máscaras",20,function(){var r=rosto({nx:12,ny:13,env:170,cor:0xfafaf9,furos:[[-.33,.12,.2,.17],[.33,.12,.2,.17],[0,-.18,.07,.08]],z:function(u,v){return bump(u,v,0,.5,.8,.3,1)-bump(u,v,0,-.55,.5,.15,.6);},contorno:function(u,v){return v<.95&&v>-1+.4*Math.abs(u)+.1*Math.abs(Math.sin(u*14));}});return r.m;});
// pesquisadas (as mais vendidas e procuradas em moldes de papercraft: raposa, morcego, borboleta, gato, cão, coelho, porco, dragão, búfalo, cervo, urso)
def("coelho","Coelho low-poly","Máscaras",19,function(){var r=rosto({nx:12,ny:12,env:150,cor:0xf5f5f4,furos:OLHOS,z:function(u,v){return bump(u,v,0,-.3,.35,.35,2,1);},contorno:function(u,v){return v<.9&&v>-1+.45*Math.abs(u);}});
    [-1,1].forEach(function(s){var a=r.R.pos(s*.22-.12,.85),b=r.R.pos(s*.22+.12,.85),c=r.R.pos(s*.22,.75),tip=add(r.R.pos(s*.25,.85),[s*1.5,15,-2]);juntar(r.m,piramide([a,b,c],tip),0xfecdd3);});return r.m;});
def("porco","Porco low-poly","Máscaras",20,function(){var r=rosto({nx:12,ny:12,env:150,cor:0xf9a8d4,furos:OLHOS,contorno:function(u,v){return v<.9&&v>-.95+.3*u*u;}});var c=r.R.pos(0,-.25);
    juntar(r.m,prisma(6,2.6,3.5),0xf472b6);var o=r.m.V.length-14;for(var k=o;k<r.m.V.length;k++){var v=r.m.V[k];r.m.V[k]=add(c,[v[0],v[2],v[1]+1.6]);}orelhas(r.m,r.R,.55,.75,.22,4,1,3,0xec4899);return r.m;});
def("morcego","Morcego (máscara de olhos)","Máscaras",24,function(){var r=rosto({nx:18,ny:9,env:150,larg:24,alt:12,semRosto:true,semOval:true,contornoP:[[-1,.22],[-.76,.48],[-.49,.56],[-.19,.5],[-.12,.92],[0,.68],[.12,.92],[.19,.5],[.49,.56],[.76,.48],[1,.22],[.82,-.2],[.66,-.03],[.51,-.42],[.36,-.25],[.2,-.5],[0,-.38],[-.2,-.5],[-.36,-.25],[-.51,-.42],[-.66,-.03],[-.82,-.2]],cor:0x6b7280,furos:[[-.3,.1,.15,.26],[.3,.1,.15,.26]],contorno:function(u,v){var a=Math.abs(u);
        return v<(a<.14?.95:.62-.38*a)&&v>-.6+.36*Math.abs(Math.sin(a*Math.PI*2.4));}});return r.m;},"Meia máscara no formato de asas abertas, com as orelhas no meio.");
def("borboleta","Borboleta (máscara de olhos)","Máscaras",22,function(){var r=rosto({modo:"grade",nx:16,ny:10,env:160,larg:22,alt:14,cor:0x7c3aed,furos:[[-.3,.08,.16,.25],[.3,.08,.16,.25]],contorno:function(u,v){var a=Math.abs(u);return a<.06?Math.abs(v)<.5:Math.hypot((a-.5)/.5,(v-.15)/.85)<1||Math.hypot((a-.4)/.4,(v+.55)/.4)<1;}});return r.m;});
def("dragao","Dragão low-poly","Máscaras",22,function(){var r=rosto({nx:12,ny:12,env:160,cor:0x15803d,furos:OLHOS_FENDA,z:function(u,v){return bump(u,v,0,.35,.8,.2,1);},contorno:function(u,v){return v<.9&&v>-1+.5*Math.abs(u);}});
    bico(r.m,r.R,0,-.3,3.4,2.4,9,.5,0x166534,5);chifres(r.m,r.R,.4,.8,10,[0,-.3,-.8],1,4,0xfacc15,[.3,.8,-.6]);return r.m;});
def("bufalo","Búfalo (chifres largos)","Máscaras",22,function(){var r=rosto({nx:12,ny:12,env:160,cor:0x57534e,furos:OLHOS,z:function(u,v){return bump(u,v,0,-.35,.4,.35,2.5);},contorno:function(u,v){return v<.85&&v>-1+.25*Math.abs(u);}});
    chifres(r.m,r.R,.7,.6,12,[.2,1.2,0],1.4,5,0xe7e5e4,[1,-.1,-.1]);return r.m;});
def("cervo","Cervo com galhada","Máscaras",20,function(){var r=rosto({nx:12,ny:12,env:150,cor:0xa16207,furos:OLHOS,contorno:function(u,v){return v<.85&&v>-1+.6*Math.abs(u);}});bico(r.m,r.R,0,-.35,2.4,2,5,1.2,0x92400e,4);orelhas(r.m,r.R,.75,.55,.12,4,1,4,0xb45309);
    [-1,1].forEach(function(s){var b=r.R.pos(s*.35,.82),cam=curva(b,[s*.4,1,-.3],14,[s*.8,-.2,0],6);juntar(r.m,tubo(cam,cam.map(function(_,k){return .7*(1-k/7);}),4),0xd6d3d1);var g=cam[3],c2=curva(g,[s*.1,1,.3],6,[0,0,0],3);juntar(r.m,tubo(c2,c2.map(function(_,k){return .45*(1-k/4);}),4),0xd6d3d1);});return r.m;});
def("urso","Urso low-poly","Máscaras",21,function(){var r=rosto({nx:12,ny:12,env:155,cor:0x78350f,furos:OLHOS,z:function(u,v){return bump(u,v,0,-.3,.4,.35,2.8);},contorno:function(u,v){return v<.88&&v>-.95+.3*u*u;}});[-1,1].forEach(function(s){var c=r.R.pos(s*.62,.82);juntar(r.m,esfera({nl:6,nv:4,R:2.6,semFundo:-.3}),0x451a03);for(var k=r.m.V.length-30;k<r.m.V.length;k++)r.m.V[k]=add(r.m.V[k],c);});return r.m;});
def("panda","Panda","Máscaras",21,function(){var m=M.urso.fn();m.grupos[0].cor=0xf5f5f4;m.grupos.slice(1).forEach(function(g){g.cor=0x111827;});return m;});
def("coruja","Coruja","Máscaras",20,function(){var r=rosto({nx:12,ny:12,env:150,cor:0x92400e,furos:[[-.35,.15,.22,.2],[.35,.15,.22,.2]],z:function(u,v){return bump(u,v,-.35,.15,.4,.35,1.2)+bump(u,v,.35,.15,.4,.35,1.2);},contorno:function(u,v){return v<.9&&v>-.9+.4*Math.abs(u);}});
    bico(r.m,r.R,0,-.15,1,1,3.5,2.5,0xfacc15,3);orelhas(r.m,r.R,.6,.82,.15,3.5,1,2.5,0x78350f);return r.m;});
def("unicornio","Unicórnio","Máscaras",20,function(){var m=M.coelho.fn(),R=relevo({nx:12,ny:12,env:150});var b=R.pos(0,.75),cam=curva(b,[0,1,.5],12,[0,0,0],5);juntar(m,tubo(cam,cam.map(function(_,k){return 1.2*(1-k/6);}),5),0xfacc15);m.grupos[0].cor=0xfdf4ff;return m;});
def("tigre","Tigre","Máscaras",20,function(){var m=M.gato.fn();m.grupos[0].cor=0xea580c;m.grupos.slice(1).forEach(function(g){g.cor=0x1c1917;});return m;});
def("cavaleiro","Elmo de cavaleiro","Máscaras",20,function(){var r=rosto({nx:14,ny:14,env:260,cor:0x9ca3af,furos:[[-.28,.2,.18,.04],[.28,.2,.18,.04]],z:function(u,v){return bump(u,v,0,0,.25,1.2,1.4,1);},contorno:function(u,v){return v<.97&&v>-.97;}});return r.m;},"Elmo fechado com a quilha no meio e a fenda dos olhos.");
def("colombina","Colombina veneziana","Máscaras",18,function(){var r=rosto({modo:"grade",nx:16,ny:6,env:150,larg:18,alt:8,cor:0xca8a04,furos:[[-.33,0,.2,.45],[.33,0,.2,.45]],contorno:function(u,v){var a=Math.abs(u);return Math.abs(v)<.95-.6*a*a+.3*Math.max(0,a-.75);}});return r.m;},"Meia máscara de baile, só em volta dos olhos.");
// ------------------------------------------------------------------ formas geométricas (Riko Okaniwa e poliedros)
def("geo_cubo","Cubo","Formas geométricas",7,function(){var m=Malha();juntar(m,policubo([[0,0,0]],7),0xf8fafc);return m;});
def("geo_octaedro","Octaedro","Formas geométricas",7,function(){var m=Malha();juntar(m,poli([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]],4),0xf8fafc);return m;});
def("geo_icosaedro","Icosaedro","Formas geométricas",7,function(){var m=Malha();juntar(m,poli(ICO.V,ICO.F,4),0xf8fafc);return m;});
def("geo_dodecaedro","Dodecaedro","Formas geométricas",7,function(){var m=Malha(),d=dual({V:ICO.V,F:ICO.F});juntar(m,poli(d.V,d.F,4),0xf8fafc);return m;});
def("geo_estrela8","Estrela de 8 pontas (octaedro estrelado)","Formas geométricas",9,function(){var m=Malha(),o=poli([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]],3);juntar(m,estrelar(o,3.4),0xf8fafc);return m;});
def("geo_estrela20","Estrela de 20 pontas (icosaedro estrelado)","Formas geométricas",10,function(){var m=Malha();juntar(m,estrelar(poli(ICO.V,ICO.F,3.4),3.2),0xf8fafc);return m;});
def("geo_prisma6","Prisma hexagonal","Formas geométricas",7,function(){var m=Malha();juntar(m,prisma(6,3.5,5),0xf8fafc);return m;});
def("geo_anel6","Anel hexagonal","Formas geométricas",9,function(){var m=Malha();juntar(m,prisma(6,4.5,2,2.6),0xf8fafc);return m;});
def("geo_cruz","Cruz 3D (policubo)","Formas geométricas",9,function(){var m=Malha();juntar(m,policubo([[1,1,1],[0,1,1],[2,1,1],[1,0,1],[1,2,1],[1,1,0],[1,1,2]],3),0xf8fafc);return m;});
def("geo_escada","Escada (policubo)","Formas geométricas",9,function(){var m=Malha();juntar(m,policubo([[0,0,0],[1,0,0],[2,0,0],[1,1,0],[2,1,0],[2,2,0],[0,0,1],[1,0,1],[2,0,1],[1,1,1],[2,1,1],[2,2,1]],3),0xf8fafc);return m;});
def("geo_L","Forma em L (policubo)","Formas geométricas",9,function(){var m=Malha();juntar(m,policubo([[0,0,0],[1,0,0],[2,0,0],[0,1,0],[0,2,0]],3),0xf8fafc);return m;});
def("geo_quadro","Moldura quadrada (policubo)","Formas geométricas",9,function(){var m=Malha();juntar(m,policubo([[0,0,0],[1,0,0],[2,0,0],[0,1,0],[2,1,0],[0,2,0],[1,2,0],[2,2,0]],3),0xf8fafc);return m;});
def("geo_zigue","Zigue-zague 3D (policubo)","Formas geométricas",9,function(){var m=Malha();juntar(m,policubo([[0,0,0],[1,0,0],[1,1,0],[1,1,1],[2,1,1],[2,2,1]],3),0xf8fafc);return m;});
// ------------------------------------------------------------------ dobras curvas (js/dobra_curva.js, método da reflexão)
// 07/12 (doug: "máscara também de Papai Noel, de rena e de boneco de neve"). Peças do mesmo jeito das outras (rosto low-poly + partes coladas
// com abas de base e marca roxa); a montagem peça por peça e o molde saem dos mesmos motores.
function mover(p,d){p.V=p.V.map(function(v){return add(v,d);});return p;}
function arco(R,v,u0,u1,n,dz){var out=[];for(var k=0;k<=n;k++){var u=u0+(u1-u0)*k/n;out.push(add(R.pos(u,v),[0,0,dz||0]));}return out;}
def("papai_noel","Papai Noel","Máscaras de Natal",20,function(){var r=rosto({nx:12,ny:12,env:150,cor:0xf1c4a0,furos:OLHOS,z:function(u,v){return bump(u,v,0,-.12,.22,.22,1.6);},contorno:function(u,v){return v<.7&&v>-.75+.2*Math.abs(u);}});
    var topo=arco(r.R,.66,-.98,.98,8,0);juntar(r.m,piramide(topo,add(r.R.pos(0,.66),[5,15,-6])),0xdc2626);                       // gorro (cone vermelho dobrado para o lado)
    juntar(r.m,tubo(arco(r.R,.66,-1,1,10,.6),new Array(11).fill(1.4),6),0xf8fafc);                                                   // aba branca do gorro
    juntar(r.m,mover(esfera({nl:6,nv:4,R:1.9}),add(r.R.pos(0,.66),[5,15.5,-6])),0xf8fafc);                                            // pompom
    for(var k=0;k<5;k++){var u0=-.85+k*.34,u1=u0+.34,a=r.R.pos(u0,-.62+.18*Math.abs(u0)),b=r.R.pos(u1,-.62+.18*Math.abs(u1)),c=add(mul(add(a,b),.5),[0,1.5,-2.2]),tip=add(mul(add(a,b),.5),[0,-7+Math.abs(k-2)*1.6,1.2]);juntar(r.m,piramide([a,b,c],tip),0xf8fafc);} // barba em 5 gomos
    [-1,1].forEach(function(s){var b=r.R.pos(s*.08,-.32),cam=curva(add(b,[0,0,.6]),[s,-.25,.1],6,[0,-.6,-.3],4);juntar(r.m,tubo(cam,cam.map(function(_,k){return .9*(1-k/6);}),5),0xf8fafc);}); // bigode
    return r.m;},"Rosto, gorro vermelho com aba e pompom, barba em 5 gomos e bigode. Cada parte é uma peça do molde e cola no rosto pela marca roxa.");
def("rena_natal","Rena de Natal (nariz vermelho)","Máscaras de Natal",20,function(){var r=rosto({nx:12,ny:12,env:150,cor:0x8b5a2b,furos:OLHOS,contorno:function(u,v){return v<.85&&v>-1+.6*Math.abs(u);}});
    bico(r.m,r.R,0,-.35,3,2.4,5.5,1.1,0x6b4423,6);juntar(r.m,mover(esfera({nl:8,nv:5,R:1.7}),add(r.R.pos(0,-.35),[0,-1.1,6.4])),0xdc2626);
    orelhas(r.m,r.R,.75,.55,.12,4,1,4,0x7c4a1e);
    [-1,1].forEach(function(s){var b=r.R.pos(s*.35,.8),cam=curva(b,[s*.45,1,-.3],15,[s*.9,-.2,0],6);juntar(r.m,tubo(cam,cam.map(function(_,k){return .75*(1-k/7);}),4),0xe7d7b8);
        [2,4].forEach(function(q){var g=cam[q],c2=curva(g,[s*.05,1,.35],q===2?6:4.5,[0,0,0],3);juntar(r.m,tubo(c2,c2.map(function(_,k){return .45*(1-k/4);}),4),0xe7d7b8);});});
    return r.m;},"Rena com galhada de três pontas, orelhas e o nariz vermelho em bola na ponta do focinho.");
def("boneco_neve","Boneco de neve","Máscaras de Natal",20,function(){var r=rosto({nx:12,ny:12,env:150,cor:0xf8fafc,furos:OLHOS,z:function(u,v){return bump(u,v,0,.1,.9,.9,1.5);},contorno:function(u,v){return Math.hypot(u,v*1.05)<1.02;}});
    bico(r.m,r.R,0,-.12,1.3,1.3,9,.6,0xf97316,6);                                                                                   // cenoura
    var tp=r.R.pos(0,.88);juntar(r.m,mover(prisma(12,10.5,.8),add(tp,[0,-.9,-5])),0x111827);juntar(r.m,mover(prisma(10,7,9),add(tp,[0,3.9,-5])),0x111827);juntar(r.m,mover(prisma(10,7.1,1.6),add(tp,[0,.4,-5])),0xdc2626); // cartola + fita
    for(var k=0;k<5;k++){var u=-.4+.2*k,b=r.R.pos(u,-.5-.12*Math.cos((u/.4)*Math.PI/2)),q=[add(b,[-.6,.6,0]),add(b,[.6,.6,0]),add(b,[0,-.6,0])];juntar(r.m,piramide(q,add(b,[0,0,1.1])),0x1f2937);} // sorriso de carvão
    juntar(r.m,tubo(arco(r.R,-.95,-.7,.7,8,.4),new Array(9).fill(1.6),6),0xdc2626);                                                  // cachecol
    return r.m;},"Rosto redondo de neve, nariz de cenoura, cartola com fita vermelha, sorriso de carvão e cachecol.");
(function(){var DC=window.dobraCurva;if(!DC)return;var cores=[0xf8fafc,0xfde68a,0xbfdbfe,0xfecaca,0xbbf7d0,0xe9d5ff,0xfed7aa];Object.keys(DC.MODELOS).forEach(function(k,i){var Dm=DC.MODELOS[k];
    def("curva_"+k,Dm.n,"Dobras curvas",14,function(){var m=Dm.fn();return {V:m.V,F:m.F,uv:m.UV,vincos:m.vincos,grupos:[{de:0,ate:m.F.length,cor:cores[i%cores.length]}]};},"Dobra curva pelo método da reflexão: o papel não estica e o molde sai exato. Linhas no 3D: só os vincos curvos e a borda.");});})();
// ------------------------------------------------------------------ cálculos de um modelo
var cache={},OLHO_FORMA="auto";
// 07/12 (doug): "formas geométricas não são máscaras, são itens de colagem; os outros são origamis modulares". As estrelas e os
// policubos saem daqui (o Modular já tem o octaedro e o icosaedro estrelados e ganhou os policubos de Sonobe); o resto vira "Itens de colagem".
var NAO_MASCARA={"Formas geométricas":1,"Dobras curvas":1,"Objetos 3D decorativos importados":1};["geo_estrela8","geo_estrela20","geo_cruz","geo_escada","geo_L","geo_quadro","geo_zigue"].forEach(function(k){if(M[k])M[k].oculto=true;});
function modelo(id,larg){var forma=arguments[2]||"auto",k=id+"|"+(larg||"")+"|"+forma;if(cache[k])return cache[k];var D=M[id],ant=OLHO_FORMA,m;OLHO_FORMA=forma;try{m=D.fn(forma);}finally{OLHO_FORMA=ant;}var grupos=m.grupos,g0=grupos[0],x0=1e9,x1=-1e9;for(var f=g0.de;f<g0.ate;f++)m.F[f].forEach(function(i){x0=Math.min(x0,m.V[i][0]);x1=Math.max(x1,m.V[i][0]);});
    var kk=(larg||D.larg)/Math.max(1e-6,x1-x0),ml={V:m.V.map(function(v){return mul(v,kk);}),F:m.F.map(function(q){return q.slice();})};ml.grupos=grupos;if(m.avisosGeometria)ml.avisosGeometria=m.avisosGeometria;if(m.olhosV02)ml.olhosV02=m.olhosV02;if(m.colaBase)ml.colaBase=m.colaBase;if(m.marcas)ml.marcas=m.marcas;if(m.pecasNomes)ml.pecasNomes=m.pecasNomes;if(m.uv){ml.uv=m.uv.map(function(q){return [q[0]*kk,q[1]*kk];});ml.vincos=m.vincos;} /* a largura é a do rosto: chifres e orelhas ficam do tamanho certo em volta */
    if(!ml.uv&&!ml.colaBase)colaAuto(ml,larg||D.larg);
    var cor=new Array(ml.F.length);grupos.forEach(function(g){for(var f=g.de;f<g.ate;f++)cor[f]=g.cor;});ml.corFace=cor;cache[k]=ml;return ml;}
// 07/12 (doug: "colando nas partes marcadas"): orelhas, chifres e focinhos feitos fora da enciclopédia não tinham aba na base nem marca no rosto,
// então o molde não dizia onde colar. Aqui cada borda aberta de uma parte que encosta no rosto ganha abas de base (B1, B2…) e o contorno roxo no rosto.
function colaAuto(ml,W){if(ml.grupos.length<2)return;var g0=ml.grupos[0],lim=W*.15,n=0;ml.colaBase={};ml.marcas=[];
    function proj(P){var best=null,bd=1e9;for(var fi=g0.de;fi<g0.ate;fi++){var t=ml.F[fi],a=ml.V[t[0]],b=ml.V[t[1]],c=ml.V[t[2]],nn=cruz(sub(b,a),sub(c,a)),ln=Math.hypot(nn[0],nn[1],nn[2]);if(ln<1e-12)continue;nn=mul(nn,1/ln);
            var dd=dot(sub(P,a),nn),Q=sub(P,mul(nn,dd)),v0=sub(b,a),v1=sub(c,a),v2=sub(Q,a),d00=dot(v0,v0),d01=dot(v0,v1),d11=dot(v1,v1),d20=dot(v2,v0),d21=dot(v2,v1),den=d00*d11-d01*d01;if(Math.abs(den)<1e-12)continue;
            var bv=(d11*d20-d01*d21)/den,bw=(d00*d21-d01*d20)/den,bu=1-bv-bw,sm=Math.max(0,bu)+Math.max(0,bv)+Math.max(0,bw)||1,B=[Math.max(0,bu)/sm,Math.max(0,bv)/sm,Math.max(0,bw)/sm],
                X=add(add(mul(a,B[0]),mul(b,B[1])),mul(c,B[2])),dx=Math.hypot(P[0]-X[0],P[1]-X[1],P[2]-X[2]);if(dx<bd){bd=dx;best={f:fi,b:B,d:dx};}}return best&&best.d<lim?best:null;} /* ponto mais perto do rosto (a base da orelha pode cair na borda recortada) */
    ml.grupos.forEach(function(g,gi){if(!gi)return;var cnt={},prox={};for(var f=g.de;f<g.ate;f++){var q=ml.F[f];[[0,1],[1,2],[2,0]].forEach(function(ab){var a=q[ab[0]],b=q[ab[1]],k=a<b?a+"-"+b:b+"-"+a;cnt[k]=(cnt[k]||0)+1;});}
        var bordas=Object.keys(cnt).filter(function(k){return cnt[k]===1;}).map(function(k){return k.split("-").map(Number);});bordas.forEach(function(e){(prox[e[0]]=prox[e[0]]||[]).push(e[1]);(prox[e[1]]=prox[e[1]]||[]).push(e[0]);});
        var usado={};bordas.forEach(function(e){var k0=e[0]+"-"+e[1];if(usado[k0])return;var laco=[e[0]],ant=e[0],at=e[1],seg=0;usado[k0]=1;
            while(at!==e[0]&&seg++<500){laco.push(at);var nx=(prox[at]||[]).filter(function(x){return x!==ant&&!usado[Math.min(at,x)+"-"+Math.max(at,x)];})[0];if(nx==null)break;usado[Math.min(at,nx)+"-"+Math.max(at,nx)]=1;ant=at;at=nx;}
            if(at!==e[0]||laco.length<3)return;var pts=laco.map(function(i){return proj(ml.V[i]);});if(pts.some(function(x){return !x;}))return;
            var rot="B"+(++n);for(var i=0;i<laco.length;i++){var a=laco[i],b=laco[(i+1)%laco.length];ml.colaBase[a<b?a+"-"+b:b+"-"+a]=rot;}ml.marcas.push({rot:rot,pts:pts,aberta:false});});});
    if(!n){delete ml.colaBase;delete ml.marcas;}}
// V14: audit of the actual sheet faces and flat nets, not a visual score.
function auditarPapel(ml,r){var pl=r.plan,ar=G.arestas(ml),cnt=new Array(ml.F.length).fill(0),bad=[],dup=0,faces=new Set(),seams=0,marks=new Set((ml.marcas||[]).map(function(x){return x.rot;})),unmarked=0;
    ml.F.forEach(function(f){var k=f.slice().sort(function(a,b){return a-b;}).join('-');if(faces.has(k))dup++;faces.add(k);});
    pl.pecas.forEach(function(pc){pc.faces.forEach(function(f){cnt[f]++;});});var invalidCoverage=cnt.filter(function(x){return x!==1;}).length;
    var d2=function(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);};
    pl.abas.forEach(function(a){var x=pl.pecas[a.peca].tri[a.face],y=pl.pecas[a.par].tri[a.faceParceira];if(Math.abs(d2(x[a.a],x[a.b])-d2(y[a.a],y[a.b]))>1e-6)seams++;});
    Object.keys(ml.colaBase||{}).forEach(function(k){if(!marks.has(ml.colaBase[k]))unmarked++;});
    var nonManifold=ar.lista.filter(function(e){return e.faces.length>2;}).length;
    var topo=window.origamiV02.audit(ml);if(!topo.ok)bad.push('topologia da superfície');if(dup)bad.push('faces duplicadas');if(invalidCoverage)bad.push('cobertura de faces');if(seams)bad.push('arestas de colagem incompatíveis');if(unmarked)bad.push('abas sem marca de destino');if(nonManifold)bad.push('arestas não-manifold');if(!r.conf.ok)bad.push('planificação');if(r.folhas.grandes)bad.push('peça maior que a folha');
    return {ok:!bad.length,faces:ml.F.length,duplicateFaces:dup,invalidCoverage:invalidCoverage,glueMismatch:seams,unmarked:unmarked,nonManifold:nonManifold,flatOverlap:r.conf.sobreposicoes,issues:bad,scope:'Verificação de moldes e costuras; não certifica colisões na montagem, conforto ou fidelidade visual.'};}
function calcular(id,opc){var ml=modelo(id,opc.larg,opc.olho);if(ml.uv)return calcCurva(ml,opc);var a3=opc.folha==="A3",r=G.relatorio(ml,{gramatura:opc.gsm,largura:a3?27.7:19,altura:a3?40:27.7});r.auditoriaPapelV14=auditarPapel(ml,r);return r;}
// dobra curva: o molde é o próprio papel (u,v); linha de corte = borda, linha de dobra = vincos
function calcCurva(ml,opc){var DC=window.dobraCurva,m={V:ml.V,UV:ml.uv,F:ml.F,vincos:ml.vincos},A=G.areas(ml),ar=G.arestas(ml),T=G.topologia(ml,ar),mo=DC.molde(m,{titulo:""}),cf=DC.conferir(m),col=DC.colisoes(m,20),
        folhas=Math.ceil(mo.largura/19)*Math.ceil(mo.altura/27.7),areaPapel=mo.largura*mo.altura;
    /* na dobra curva só os vincos são dobras; as outras arestas são a curvatura suave do papel */var mt=0,vl=0,ag=180;ar.lista.forEach(function(e){if(!ml.vincos[e.a<e.b?e.a+"-"+e.b:e.b+"-"+e.a])return;if(e.tipo==="montanha")mt++;else if(e.tipo==="vale")vl++;if(e.diedro!=null)ag=Math.min(ag,e.diedro);});ar.montanha=mt;ar.vale=vl;ar.agudo=ag;
    return {curva:true,areas:A,arestas:ar,topologia:T,molde:mo,conf:cf,colisoes:col.length,folhas:{n:folhas,aproveitamento:A.total/Math.max(1,folhas*19*27.7),massaG:folhas*(21*29.7/1e4)*(opc.gsm||180),grandes:0},corte:mo.corte,dobra:mo.montanha+mo.vale,plan:{pecas:[{faces:ml.F.map(function(_,i){return i;})}],abas:[]}};}
// ------------------------------------------------------------------ desenho 3D
var R3=null,cena,cam,ctl,grupo,cv;
function iniciar3D(el){if(R3)return;cv=el;R3=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});R3.setPixelRatio(Math.min(2,window.devicePixelRatio||1));cena=new THREE.Scene();cena.background=new THREE.Color(0x1e293b);
    cam=new THREE.PerspectiveCamera(35,1,.1,2000);cam.position.set(18,10,46);ctl=new THREE.OrbitControls(cam,cv);ctl.target.set(0,0,0);ctl.addEventListener("change",function(){R3.render(cena,cam);});
    cena.add(new THREE.HemisphereLight(0xffffff,0x334155,.75));var d=new THREE.DirectionalLight(0xffffff,.7);d.position.set(20,30,40);cena.add(d);var d2=new THREE.DirectionalLight(0xffffff,.25);d2.position.set(-30,-10,-20);cena.add(d2);grupo=new THREE.Group();cena.add(grupo);}
function malha3D(ml){var g=new THREE.Group(),pos=[],cols=[],lin=[];if(!ml._ar)ml._ar=G.arestas(ml);ml.F.forEach(function(f,i){var c=new THREE.Color(ml.corFace[i]||0xcccccc),n=G.normal(ml,i),k=.82+.18*Math.abs(n[1]);f.forEach(function(v){var p=ml.V[v];pos.push(p[0],p[1],p[2]);cols.push(c.r*k,c.g*k,c.b*k);});});
    ml._ar.lista.forEach(function(e){if(ml.vincos){if(e.tipo!=="borda"&&!ml.vincos[e.a<e.b?e.a+"-"+e.b:e.b+"-"+e.a])return;}else if(e.tipo==="plana"||(e.diedro!=null&&e.diedro>176))return;var a=ml.V[e.a],b=ml.V[e.b];lin.push(a[0],a[1],a[2],b[0],b[1],b[2]);});
    var geo=new THREE.BufferGeometry(),sa=geo.setAttribute?"setAttribute":"addAttribute";geo[sa]("position",new THREE.Float32BufferAttribute(pos,3));geo[sa]("color",new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})));
    var gl=new THREE.BufferGeometry();gl[sa]("position",new THREE.Float32BufferAttribute(lin,3));g.add(new THREE.LineSegments(gl,new THREE.LineBasicMaterial({color:0x0f172a,transparent:true,opacity:.35})));return g;}
function enquadrar(ml){var b=new THREE.Box3();ml.V.forEach(function(v){b.expandByPoint(new THREE.Vector3(v[0],v[1],v[2]));});var c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()),d=Math.max(s.x,s.y,s.z)*2.1;
    ctl.target.copy(c);cam.position.set(c.x+d*.42,c.y+d*.2,c.z+d*.9);cam.near=d/100;cam.far=d*20;cam.updateProjectionMatrix();ctl.update();}
function tamanho(){if(!R3||!cv.parentNode)return;var w=cv.parentNode.clientWidth,h=cv.parentNode.clientHeight;if(w<10||h<10)return;R3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();R3.render(cena,cam);}
// ▶ Montar (doug 06/12: animação de montagem num passo só): a base fica parada e cada peça vem de fora e encaixa no lugar, uma depois da outra
var animM=null;
function animarMontagem(ml){if(animM)cancelAnimationFrame(animM);while(grupo.children.length)grupo.remove(grupo.children[0]);var c0=[0,0,0],n0=0;var g0=ml.grupos[0];for(var f=g0.de;f<g0.ate;f++)ml.F[f].forEach(function(i){c0=add(c0,ml.V[i]);n0++;});c0=mul(c0,1/Math.max(1,n0));
    var partes=ml.grupos.map(function(g,gi){var sub={V:ml.V,F:ml.F.slice(g.de,g.ate),corFace:ml.corFace.slice(g.de,g.ate)},o=malha3D(sub),cc=[0,0,0],nn=0;sub.F.forEach(function(F){F.forEach(function(i){cc=add(cc,ml.V[i]);nn++;});});cc=mul(cc,1/Math.max(1,nn));
        var d=sub3(cc,c0),l=Math.hypot(d[0],d[1],d[2])||1,dir=gi?[d[0]/l,d[1]/l+.15,d[2]/l+.6]:[0,0,0];grupo.add(o);return {o:o,dir:dir};});
    function sub3(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
    var t0=performance.now(),n=partes.length,dur=900,larg=Math.max(10,ml.V.reduce(function(s,v){return Math.max(s,Math.abs(v[0]));},0));
    (function quadro(){var t=performance.now()-t0,fim=true;partes.forEach(function(p,i){if(!i){p.o.position.set(0,0,0);return;}var u=Math.max(0,Math.min(1,(t-(i-1)*dur*.7-300)/dur));if(u<1)fim=false;var e=1-Math.pow(1-u,3),k=(1-e)*larg*1.6;
        p.o.position.set(p.dir[0]*k,p.dir[1]*k,p.dir[2]*k);p.o.rotation.y=(1-e)*.9*(i%2?1:-1);p.o.visible=u>0||t>300;});R3.render(cena,cam);if(!fim)animM=requestAnimationFrame(quadro);else animM=null;})();}
// ▶ Montar PEÇA POR PEÇA (doug 07/12: "Passo 1, conecta essa parte A com o grupo da parte B. Depois o C, depois o D, colando nas partes marcadas").
// Usa as MESMAS peças do molde impresso (P1, P2… e os números das abas). Cada peça sai plana (como recortada), dobra nos vincos e encosta
// nas peças já montadas; as bordas de cola do passo piscam em laranja com o número da aba.
var MP=null;
function montarPecas(ml,r){if(animM){cancelAnimationFrame(animM);animM=null;}while(grupo.children.length)grupo.remove(grupo.children[0]);
    var pl=r&&r.plan;if(!pl||!pl.pecas||!pl.pecas.length||!pl.pecas[0].tri){MP=null;passoCx(null);animarMontagem(ml);return;}
    if(!ml._ar)ml._ar=G.arestas(ml);var nP=pl.pecas.length,cen=[0,0,0];ml.V.forEach(function(v){cen=add(cen,v);});cen=mul(cen,1/ml.V.length);
    var larg=Math.max(4,ml.V.reduce(function(s,v){return Math.max(s,Math.abs(v[0]-cen[0]));},0)*2);
    // nome da parte (orelha, focinho…) quando a enciclopédia deu nome para cada grupo
    var grNome=function(f){if(!ml.pecasNomes||ml.pecasNomes.length!==ml.grupos.length)return "";for(var g=0;g<ml.grupos.length;g++)if(f>=ml.grupos[g].de&&f<ml.grupos[g].ate)return ml.pecasNomes[g].nome;return "";};
    // ordem: começa pela maior peça; depois sempre a que tem mais abas ligando no que já está montado
    var liga={};pl.abas.forEach(function(a){if(a.peca===a.par)return;[[a.peca,a.par],[a.par,a.peca]].forEach(function(q){var k=q[0]+"|"+q[1];(liga[k]=liga[k]||[]).push(a);});});
    var base={};if(ml.colaBase){var chv=function(a,b){return a<b?a+"-"+b:b+"-"+a;};pl.pecas.forEach(function(pc,pi){pc.faces.forEach(function(f){var q=ml.F[f];[[0,1],[1,2],[2,0]].forEach(function(ab){var a=q[ab[0]],b=q[ab[1]],r=ml.colaBase[chv(a,b)];if(!r)return;
        var B=base[pi]=base[pi]||{rot:r,ed:[],alvo:-1,pts:null};B.ed.push([a,b]);});});});
        Object.keys(base).forEach(function(pi){var B=base[pi],mc=(ml.marcas||[]).filter(function(x){return x.rot===B.rot;})[0];if(!mc)return;var cnt={};mc.pts.forEach(function(q){if(q){var j=pl.porFace[q.f];cnt[j]=(cnt[j]||0)+1;}});
            var mj=-1;Object.keys(cnt).forEach(function(j){if(+j!==+pi&&(mj<0||cnt[j]>cnt[mj]))mj=+j;});B.alvo=mj;B.pts=mc.pts.map(function(q){if(!q)return null;var F=ml.F[q.f];return add(add(mul(ml.V[F[0]],q.b[0]),mul(ml.V[F[1]],q.b[1])),mul(ml.V[F[2]],q.b[2]));});B.aberta=!!mc.aberta;});}
    var planoMontagem=window.origamiV02.assemblyOrder(pl,base),ordem=planoMontagem.order;
    var visE={};ml._ar.lista.forEach(function(e){if(e.tipo==="plana"||(e.diedro!=null&&e.diedro>176))if(e.faces.length===2)return;visE[e.a<e.b?e.a+"-"+e.b:e.b+"-"+e.a]=1;});
    var sa=THREE.BufferGeometry.prototype.setAttribute?"setAttribute":"addAttribute";
    var pecas=pl.pecas.map(function(pc,pi){var f0=pc.faces[0],F0=ml.F[f0],t0=pc.tri[f0],A=ml.V[F0[0]],B=ml.V[F0[1]],C=ml.V[F0[2]],pa=t0[F0[0]],pb=t0[F0[1]],pcc=t0[F0[2]];
            var e1=sub(B,A),l1=Math.hypot(e1[0],e1[1],e1[2])||1;e1=mul(e1,1/l1);var nn=cruz(sub(B,A),sub(C,A)),ln=Math.hypot(nn[0],nn[1],nn[2])||1;nn=mul(nn,1/ln);var e2=cruz(nn,e1);
            var u1=[pb[0]-pa[0],pb[1]-pa[1]],lu=Math.hypot(u1[0],u1[1])||1;u1=[u1[0]/lu,u1[1]/lu];var u2=[-u1[1],u1[0]],sg=((pcc[0]-pa[0])*u2[0]+(pcc[1]-pa[1])*u2[1])*dot(sub(C,A),e2)<0?-1:1;
            var plano=function(p){var d=[p[0]-pa[0],p[1]-pa[1]],x=d[0]*u1[0]+d[1]*u1[1],y=sg*(d[0]*u2[0]+d[1]*u2[1]);return add(A,add(mul(e1,x),mul(e2,y)));};
            var ini=[],fim=[],cols=[],lin=[],c3=[0,0,0],k=0;
            pc.faces.forEach(function(f){var cor=new THREE.Color(ml.corFace[f]||0xcccccc),q=ml.F[f];q.forEach(function(v){ini.push(plano(pc.tri[f][v]));fim.push(ml.V[v]);cols.push(cor.r,cor.g,cor.b);c3=add(c3,ml.V[v]);k++;});
                [[0,1],[1,2],[2,0]].forEach(function(ab){var a=q[ab[0]],b=q[ab[1]];if(visE[a<b?a+"-"+b:b+"-"+a])lin.push(ini.length-3+ab[0],ini.length-3+ab[1]);});});
            c3=mul(c3,1/Math.max(1,k));var fora=sub(c3,cen);fora=[fora[0],fora[1]+.15*larg,fora[2]+.55*larg];var lf=Math.hypot(fora[0],fora[1],fora[2])||1;fora=mul(fora,1/lf);
            var geo=new THREE.BufferGeometry(),pos=new Float32Array(ini.length*3);geo[sa]("position",new THREE.BufferAttribute(pos,3));geo[sa]("color",new THREE.Float32BufferAttribute(cols,3));
            var me=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));
            var gl=new THREE.BufferGeometry(),lp=new Float32Array(lin.length*3);gl[sa]("position",new THREE.BufferAttribute(lp,3));var li=new THREE.LineSegments(gl,new THREE.LineBasicMaterial({color:0x0f172a,transparent:true,opacity:.45}));
            var g=new THREE.Group();g.add(me);g.add(li);g.visible=false;grupo.add(g);
            var nomes={};pc.faces.forEach(function(f){var n=grNome(f);if(n)nomes[n]=1;});
            return {i:pi,rot:"P"+(pi+1),g:g,ini:ini,fim:fim,tree:window.origamiV02.hingeTree(ml,pl,pc),faces:pc.faces,lin:lin,pos:pos,lp:lp,geo:geo,gl:gl,fora:fora,nf:pc.faces.length,parte:Object.keys(nomes).slice(0,2).join(" + ")};});
    function por(p,u){var fold=ez(Math.min(1,u/.58)),fly=1-ez(Math.max(0,(u-.58)/.42)),d=fly*larg*.95,frame=window.origamiV02.hingeFrame(ml,p.tree,fold);
        for(var j=0;j<p.ini.length;j++){var a=frame[p.faces[Math.floor(j/3)]][j%3];p.pos[j*3]=a[0]+p.fora[0]*d;p.pos[j*3+1]=a[1]+p.fora[1]*d;p.pos[j*3+2]=a[2]+p.fora[2]*d;}
        for(var q=0;q<p.lin.length;q++){var o=p.lin[q]*3;p.lp[q*3]=p.pos[o];p.lp[q*3+1]=p.pos[o+1];p.lp[q*3+2]=p.pos[o+2];}
        p.geo.attributes.position.needsUpdate=true;p.geo.computeVertexNormals();p.gl.attributes.position.needsUpdate=true;p.geo.computeBoundingSphere();p.gl.computeBoundingSphere();}
    function ez(x){return x*x*(3-2*x);}
    var marcas=new THREE.Group();grupo.add(marcas);
    function rot3(txt,pos,cor){var c=document.createElement("canvas");c.width=128;c.height=64;var x=c.getContext("2d");x.fillStyle="#fff7ed";x.strokeStyle=cor;x.lineWidth=6;x.beginPath();if(x.roundRect)x.roundRect(4,4,120,56,14);else x.rect(4,4,120,56);x.fill();x.stroke();
        x.fillStyle=cor;x.font="bold 38px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(txt,64,34);var t=new THREE.CanvasTexture(c),s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));
        s.position.set(pos[0],pos[1],pos[2]);s.scale.set(larg*.085,larg*.0425,1);s.renderOrder=12;return s;}
    function marcar(k){while(marcas.children.length){var o=marcas.children.pop();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}if(o.geometry)o.geometry.dispose();}
        if(!k)return [];var cur=ordem[k],ab=[];ordem.slice(0,k).forEach(function(j){(liga[cur+"|"+j]||[]).forEach(function(a){ab.push({a:a,com:j});});});
        var raio=larg*.007,tubo=function(A,B,cor,r){var d=sub(B,A),l=Math.hypot(d[0],d[1],d[2])||1,cy=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,6),new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity:.95,depthTest:false}));
            var m=mul(add(A,B),.5);cy.position.set(m[0],m[1],m[2]);cy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(d[0]/l,d[1]/l,d[2]/l));cy.renderOrder=11;marcas.add(cy);};
        var B=base[cur];if(B){B.ed.forEach(function(e){tubo(ml.V[e[0]],ml.V[e[1]],0xea580c,raio);});if(B.pts){var P=B.pts,np=P.length,cc=[0,0,0],nc=0;for(var q=0;q<(B.aberta?np-1:np);q++){if(P[q]&&P[(q+1)%np])tubo(P[q],P[(q+1)%np],0x7c3aed,raio*.8);}
            P.forEach(function(x){if(x){cc=add(cc,x);nc++;}});if(nc){cc=mul(cc,1/nc);var fo=sub(cc,cen),lf=Math.hypot(fo[0],fo[1],fo[2])||1;marcas.add(rot3(B.rot,add(cc,mul(fo,larg*.06/lf)),"#7c3aed"));}}}
        ab.forEach(function(x){var A=ml.V[x.a.a],B=ml.V[x.a.b],d=sub(B,A),l=Math.hypot(d[0],d[1],d[2])||1,cy=new THREE.Mesh(new THREE.CylinderGeometry(raio,raio,l,6),new THREE.MeshBasicMaterial({color:0xea580c,transparent:true,opacity:.95,depthTest:false}));
            var m=mul(add(A,B),.5);cy.position.set(m[0],m[1],m[2]);cy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(d[0]/l,d[1]/l,d[2]/l));cy.renderOrder=11;marcas.add(cy);
            var fo=sub(m,cen),lf=Math.hypot(fo[0],fo[1],fo[2])||1;marcas.add(rot3(String(x.a.num),add(m,mul(fo,larg*.05/lf)),"#c2410c"));});return ab;}
    function texto(k){var p=pecas[ordem[k]],nome=p.rot+(p.parte?" ("+p.parte+")":""),cab="Passo "+(k+1)+" de "+nP+" · ";
        if(!k)return cab+"Recorte a peça "+nome+" ("+p.nf+" faces), dobre nos vincos do molde. Ela é a base: as outras peças colam nela."+(planoMontagem.steps[k].selfTabs.length?" Feche abas internas "+planoMontagem.steps[k].selfTabs.join(", ")+".":"");
        var ab=MP.ab,porPc={},stp=planoMontagem.steps[k],fecho=stp.selfTabs.length?" Feche também as abas internas "+stp.selfTabs.join(", ")+" da própria peça.":"";ab.forEach(function(x){(porPc[x.com]=porPc[x.com]||[]).push(x.a.num);});
        var B=base[ordem[k]];if(!B&&!ab.length){var cur=pecas[ordem[k]],mj=-1,md=1e9;ordem.slice(0,k).forEach(function(j){var pj=pecas[j];for(var a=0;a<cur.fim.length;a+=3)for(var b=0;b<pj.fim.length;b+=3){var d=sub(cur.fim[a],pj.fim[b]),l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];if(l<md){md=l;mj=j;}}});
            if(mj>=0)return cab+"ATENÇÃO: "+nome+" não tem conexão comprovada com as peças montadas. Revise o molde ou projete uma aba de suporte antes de colar. Não considere a montagem validada.";}
        var bt=B?"cole as abas da base"+(B.alvo>=0?" na marca roxa "+B.rot+" desenhada na peça "+pecas[B.alvo].rot:" na máscara")+" (contorno roxo)":"";
        var com=Object.keys(porPc).map(function(j){return "na peça "+pecas[j].rot+" pelas abas "+porPc[j].sort(function(a,b){return a-b;}).join(", ");}).join(" e ");
        return cab+"Dobre a peça "+nome+" nos vincos e "+([com?"cole "+com:"",bt].filter(Boolean).join("; depois ")||"encoste no conjunto")+"."+(ab.length?" Bordas em laranja = onde passa a cola: a aba cinza (número preto no molde) entra por baixo da borda com o mesmo número em vermelho.":"")+(B?" As abas da base (letra "+B.rot+" no molde) dobram para dentro e colam dentro do contorno roxo.":"")+fecho;}
    MP={k:0,t0:performance.now(),auto:false,dur:2400,espera:1500,ordem:ordem,pecas:pecas,ab:[]};
    function ir(k){k=Math.max(0,Math.min(nP-1,k));MP.k=k;MP.t0=performance.now();ordem.forEach(function(j,q){var p=pecas[j];p.g.visible=q<=k;if(q<k)por(p,1);});MP.ab=marcar(k);passoCx(texto(k),k,nP);}
    MP.ir=ir;enquadrar(ml);tamanho();ir(0);
    (function quadro(){if(!MP)return;var t=performance.now()-MP.t0,u=Math.min(1,t/MP.dur),p=pecas[ordem[MP.k]];por(p,u);
        var pulso=.55+.45*Math.sin(performance.now()/170);marcas.children.forEach(function(o){if(o.material&&!o.isSprite)o.material.opacity=pulso;});
        R3.render(cena,cam);if(MP.auto&&t>MP.dur+MP.espera&&MP.k<nP-1)ir(MP.k+1);if(MP.auto&&MP.k===nP-1&&t>MP.dur+MP.espera){MP.auto=false;passoBt();}
        animM=requestAnimationFrame(quadro);})();}
function passoCx(txt,k,n){var pa=$("mcPalco");if(!pa)return;var cx=$("mcPasso");if(!txt){if(cx)cx.remove();return;}
    if(!cx){cx=document.createElement("div");cx.id="mcPasso";cx.style.cssText="position:absolute;left:10px;right:10px;bottom:10px;z-index:5;background:rgba(255,251,235,.96);color:#1f2937;border:1px solid #f59e0b;border-radius:10px;padding:8px 10px;font-size:13px;line-height:1.35;display:flex;gap:8px;align-items:center";
        cx.innerHTML='<div id="mcPassoTx" style="flex:1"></div><button id="mcPA" title="Passo anterior">◀</button><button id="mcPP" title="Pausar / continuar">⏸</button><button id="mcPS" title="Próximo passo">▶</button><button id="mcPX" title="Fechar a montagem">✕</button>';pa.appendChild(cx);
        $("mcPA").onclick=function(){if(MP){MP.auto=false;MP.ir(MP.k-1);passoBt();}};$("mcPS").onclick=function(){if(MP){MP.auto=false;MP.ir(MP.k+1);passoBt();}};
        $("mcPP").onclick=function(){if(!MP)return;MP.auto=!MP.auto;if(MP.auto&&MP.k===MP.pecas.length-1)MP.ir(0);passoBt();};$("mcPX").onclick=function(){MP=null;passoCx(null);desenhar();};}
    $("mcPassoTx").textContent=txt;passoBt();}
function passoBt(){var b=$("mcPP");if(b&&MP)b.textContent=MP.auto?"⏸":"⏵";}
function mostrar3D(ml){if(animM){cancelAnimationFrame(animM);animM=null;}MP=null;passoCx(null);while(grupo.children.length)grupo.remove(grupo.children[0]);grupo.add(malha3D(ml));enquadrar(ml);tamanho();}
// miniaturas: renderizador próprio, separado do da página (antes o primeiro a nascer prendia o canvas e a página ficava vazia)
var RM=null,cenaM,camM;
function miniatura(id){if(!RM){var c=document.createElement("canvas");c.width=240;c.height=180;RM=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true});RM.setSize(240,180,false);cenaM=new THREE.Scene();cenaM.background=new THREE.Color(0x1e293b);camM=new THREE.PerspectiveCamera(35,4/3,.1,2000);
        cenaM.add(new THREE.HemisphereLight(0xffffff,0x334155,.75));var d=new THREE.DirectionalLight(0xffffff,.7);d.position.set(20,30,40);cenaM.add(d);}
    var ml=modelo(id),g=malha3D(ml);cenaM.add(g);var b=new THREE.Box3();ml.V.forEach(function(v){b.expandByPoint(new THREE.Vector3(v[0],v[1],v[2]));});var c2=b.getCenter(new THREE.Vector3()),s2=b.getSize(new THREE.Vector3()),dd=Math.max(s2.x,s2.y,s2.z)*2.1;
    camM.position.set(c2.x+dd*.42,c2.y+dd*.2,c2.z+dd*.9);camM.near=dd/100;camM.far=dd*20;camM.updateProjectionMatrix();camM.lookAt(c2);RM.render(cenaM,camM);var u=RM.domElement.toDataURL("image/png");cenaM.remove(g);return u;}
// ------------------------------------------------------------------ página
var st={id:"gato",larg:null,gsm:180,vista:"3d",folha:"A4",olho:"auto"},sec=null;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function f1(x,d){return (+x).toFixed(d==null?1:d).replace(".",",");}
function montar(){if(sec)return;sec=document.createElement("section");sec.id="mascaras";sec.hidden=true;
    sec.innerHTML='<div class="mcListaCx"><input id="mcBusca" type="search" aria-label="Buscar máscara por nome, categoria, variação ou peça" placeholder="Buscar nome, categoria, variação ou peça…"><div class="mcLista" id="mcLista"></div></div><div class="mcCentro"><div class="mcTopo"><h2 id="mcNome"></h2><div class="tabs"><button data-v="3d" class="on">3D</button><button data-v="plan">Planificação</button><button id="mcMontar" title="Monta a máscara peça por peça, igual ao molde impresso (P1, P2… e os números das abas)">▶ Montar</button></div></div><div class="mcVar" id="mcVar"></div><div class="mcPalco" id="mcPalco"><canvas id="mcCv"></canvas><div id="mcPlan" hidden></div></div><p class="peq" id="mcInfo"></p></div>'+
        '<div class="mcLado"><div class="pn" id="mcRefPn" hidden><div class="tit">Foto de referência</div><div id="mcRef"></div></div><div class="pn" id="mcReceitaPn" hidden><div class="tit">Receita (enciclopédia)</div><div id="mcReceita"></div></div><div class="pn"><div class="tit">Tamanho e papel</div><label>Largura (cm)<input id="mcLarg" type="number" min="4" max="60" step="1"></label><label>Formato dos olhos<select id="mcOlho"><option value="auto">Original do modelo</option><option value="retangulo">Retangular</option><option value="quadrado">Quadrado</option><option value="triangulo">Triangular</option></select></label><label>Papel<select id="mcGsm"><option value="120">Sulfite grosso 120 g/m²</option><option value="180" selected>Cartão 180 g/m²</option><option value="240">Cartão 240 g/m²</option><option value="300">Cartão 300 g/m²</option></select></label><label>Folha<select id="mcFolha"><option value="A4" selected>A4 (peças menores, mais folhas)</option><option value="A3">A3 (peças maiores, menos emendas)</option></select></label>'+
        '<div class="bts"><button id="mcSvg" class="prim">⤓ Baixar molde (SVG)</button><button id="mcImp">⎙ Imprimir molde</button></div></div><div class="pn"><div class="tit">Motor de áreas</div><div id="mcAreas"></div></div><div class="pn"><div class="tit">Motor de arestas</div><div id="mcArestas"></div></div><div class="pn"><div class="tit">Planificação e conferência</div><div id="mcPlanInfo"></div></div></div>';
    var main=document.querySelector("main");main.appendChild(sec);
    var css=document.createElement("style");css.textContent='main.p-mascaras{height:calc(100vh - 53px);grid-template-columns:1fr}#mascaras{grid-column:1/-1;display:grid;grid-template-columns:260px 1fr 320px;gap:10px;padding:10px;height:100%;box-sizing:border-box;overflow:hidden}'+
        '#mascaras[hidden]{display:none}.mcListaCx{display:flex;flex-direction:column;gap:6px;min-height:0}#mcBusca{width:100%;box-sizing:border-box;padding:6px 8px;border-radius:8px}.mcLista h4.mcGr{cursor:pointer;user-select:none}.mcLista h4.mcGr:before{content:"▾ "}.mcLista h4.mcGr.fech:before{content:"▸ "}'+
        '.mcVar{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}.mcVar:empty{display:none}.mcVar button{font-size:.8em;padding:3px 8px}.mcVar button.on{background:#1d4ed8;color:#fff}#mcReceita{font-size:.82em;line-height:1.4}#mcReceita b{color:#e2e8f0}#mcReceita .rcP{margin:.25em 0;padding:.3em .45em;border-left:3px solid #64748b;background:rgba(148,163,184,.08);border-radius:4px}'+
        '.mcLista{flex:1;min-height:0;overflow:auto;background:var(--painel,#0f172a);border-radius:10px;padding:8px}.mcLista h4{margin:.6em .2em .3em;font-size:.85em;color:#94a3b8}.mcItem{display:flex;gap:8px;align-items:center;padding:4px;border-radius:8px;cursor:pointer;font-size:.85em}.mcItem.on{background:#1d4ed8;color:#fff}.mcItem:hover{background:#1e3a8a;color:#fff}.mcItem img{width:64px;height:48px;border-radius:6px;background:#1e293b;object-fit:cover}'+
        '.mcCentro{display:flex;flex-direction:column;min-width:0}.mcTopo{display:flex;justify-content:space-between;align-items:center;gap:8px}.mcTopo h2{margin:0;font-size:1.15em}.mcPalco{flex:1;position:relative;border-radius:10px;overflow:hidden;background:#1e293b;min-height:300px}#mcCv{width:100%;height:100%;display:block}#mcPlan{position:absolute;inset:0;overflow:auto;background:#fff}#mcPlan svg{width:100%;height:auto}'+
        '.mcLado{overflow:auto}.mcLado .pn{margin-bottom:8px}.mcLado label{display:block;font-size:.85em;margin:.3em 0}.mcLado input,.mcLado select{width:100%}.mcTab{width:100%;font-size:.82em;border-collapse:collapse}.mcTab td{padding:2px 4px;border-bottom:1px solid rgba(148,163,184,.2)}.mcTab td:last-child{text-align:right;font-variant-numeric:tabular-nums}.mcOk{color:#16a34a;font-weight:700}.mcErro{color:#dc2626;font-weight:700}';
    document.head.appendChild(css);
    iniciar3D($("mcCv"));window.addEventListener("resize",tamanho);
    sec.querySelectorAll(".tabs button[data-v]").forEach(function(b){b.onclick=function(){st.vista=b.getAttribute("data-v");sec.querySelectorAll(".tabs button[data-v]").forEach(function(x){x.classList.toggle("on",x===b);});desenhar();};});
    $("mcOlho").onchange=function(){st.olho=this.value;desenhar();};$("mcLarg").onchange=function(){st.larg=+this.value||null;desenhar();};$("mcBusca").oninput=function(){st.busca=this.value.trim().toLowerCase();lista();};
    $("mcMontar").onclick=function(){if(st.vista!=="3d"){st.vista="3d";sec.querySelectorAll(".tabs button[data-v]").forEach(function(x){x.classList.toggle("on",x.getAttribute("data-v")==="3d");});desenhar();}var lg=st.larg||M[st.id].larg;montarPecas(modelo(st.id,lg,st.olho),calcular(st.id,{larg:lg,gsm:st.gsm,folha:st.folha,olho:st.olho}));};$("mcGsm").onchange=function(){st.gsm=+this.value;desenhar();};$("mcFolha").onchange=function(){st.folha=this.value;desenhar();};
    $("mcSvg").onclick=function(){var r=calcular(st.id,st),svg=r.curva?r.molde.svg:G.moldeSVG(r.plan,r.folhas,{titulo:M[st.id].n}),b=new Blob([svg],{type:"image/svg+xml"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download="molde_"+st.id+".svg";document.body.appendChild(a);a.click();setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(u);},400);};
    $("mcImp").onclick=function(){var r=calcular(st.id,st),w=window.open("","_blank");if(!w)return;w.document.write("<!doctype html><title>Molde "+esc(M[st.id].n)+"</title><style>@page{size:"+(st.folha==="A3"?"A3":"A4")+";margin:1cm}body{margin:0}svg{width:"+(st.folha==="A3"?"27.7cm":"19cm")+";height:auto}</style>"+(r.curva?r.molde.svg:G.moldeSVG(r.plan,r.folhas,{titulo:M[st.id].n}))+"<script>print()<\/script>");w.document.close();};
    lista();}
function normalizaBuscaMascara(v){return String(v==null?"":v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();}
function termosBuscaMascara(v){return normalizaBuscaMascara(v).split(" ").filter(Boolean);}
function combinaBuscaMascara(d,termos){if(!termos.length)return true;var fam=d.fam||{},texto=normalizaBuscaMascara([d.n,d.grupo,d.id,fam.nome,fam.cat].concat((fam.var||[]).map(function(v){return v.nome;}),(fam.pecas||[]).map(function(p){return p.nome;})).join(" "));return termos.every(function(t){return texto.indexOf(t)>=0;});}
function selecionarMascarasCatalogo(M,NAO_MASCARA,gc0,bq){var gr=Object.create(null),termos=termosBuscaMascara(bq);Object.keys(M).forEach(function(k){var d=M[k];if(d.oculto)return;if(Object.prototype.hasOwnProperty.call(NAO_MASCARA,d.grupo)&&d.grupo!==gc0)return;if(!combinaBuscaMascara(d,termos))return;(gr[d.grupo]=gr[d.grupo]||[]).push(d);});return gr;}
function lista(){var el=$("mcLista"),bq=st.busca||"",fech=st.fech||(st.fech=Object.create(null)),cur0=M[st.id],gc0=cur0&&(cur0.base?(M[cur0.base]||{}).grupo:cur0.grupo),gr=selecionarMascarasCatalogo(M,NAO_MASCARA,gc0,bq);var h="",cur=M[st.id],grCur=cur&&(cur.base?(M[cur.base]||cur).grupo:cur.grupo);
    Object.keys(gr).forEach(function(g){var f=!bq&&(fech[g]!=null?fech[g]:(g.indexOf("Enciclopédia")===0&&g!==grCur));h+='<h4 class="mcGr'+(f?" fech":"")+'" data-g="'+esc(g)+'">'+esc(g)+" ("+gr[g].length+")</h4>";if(f)return;
        gr[g].forEach(function(d){var on=d.id===st.id||(cur&&cur.base===d.id);h+='<div class="mcItem'+(on?" on":"")+'" data-id="'+esc(d.id)+'"><img alt="Miniatura pendente" width="64" height="48" data-mini="masc_'+esc(d.id)+'"><span>'+esc(d.n)+"</span></div>";});});
    el.innerHTML='<p class="peq" role="status">'+Object.keys(gr).reduce(function(n,g){return n+gr[g].length;},0)+' modelos encontrados</p>'+(h||'<p class="peq">Nenhum modelo encontrado. Tente outro nome, categoria ou variação.</p>')+'<p class="peq"><a href="fontes_papercraft.html" target="_blank" rel="noopener noreferrer">Fontes de moldes e objetos 3D (biblioteca separada)</a></p>';
    var imp=document.createElement("button");imp.type="button";imp.textContent="Importar OBJ original (sessão)";el.appendChild(imp);imp.onclick=function(){var K=window.papercraftSuperficieV14;if(!K){alert("Importador não carregado.");return;}var input=document.createElement("input");input.type="file";input.accept=".obj";input.onchange=async function(){if(!input.files||!input.files[0])return;try{var file=input.files[0],text=await file.text(),kind=confirm("É uma máscara vestível? OK = máscara; Cancelar = objeto decorativo.")?"mask":"object",mesh=K.parseOBJ(text),check=K.check(mesh,kind);if(!check.ok)throw Error(check.issues.join("; "));var id="import_obj_"+Date.now();while(M[id])id+="_";var nome=file.name.replace(/\.obj$/i,""),gp=kind==="mask"?"Máscaras importadas (sessão)":"Objetos 3D decorativos importados";def(id,nome,gp,kind==="mask"?22:15,function(){return JSON.parse(JSON.stringify(mesh));},"OBJ original, sem redesenho. "+check.scope+" Importação temporária desta sessão.");M[id].originalOBJ=text;var S=window.studio;if(S&&S.catalogoLista){S.catalogoLista().push({id:"masc_"+id,mid:id,n:(kind==="mask"?"Máscara: ":"Objeto 3D: ")+nome,cat:gp,dif:"Intermediário",p:1,tipo:"masc",recursos:"Importação de superfície · planificação experimental"});if(window.telas&&window.telas.recatalogo)window.telas.recatalogo();}st.id=id;st.larg=null;lista();desenhar();}catch(e){alert("Importação não concluída: "+String(e.message||e));}};input.click();};

    el.querySelectorAll("h4.mcGr").forEach(function(t){t.onclick=function(){var g=t.getAttribute("data-g");fech[g]=!t.classList.contains("fech");lista();};});
    el.querySelectorAll(".mcItem").forEach(function(it){it.onclick=function(){st.id=it.getAttribute("data-id");st.larg=null;lista();desenhar();};});
    var ims=[].slice.call(el.querySelectorAll("img[data-mini]")),i=0,gen=(lista.gen=(lista.gen||0)+1);(function prox(){if(gen!==lista.gen||i>=ims.length)return;var img=ims[i++],k=img.getAttribute("data-mini").slice(5);try{var u=miniaturas[k]||(miniaturas[k]=miniatura(k));if(!u||u==="data:,")throw Error("Miniatura vazia");img.src=u;img.alt="";}catch(e){img.alt="Miniatura indisponível";img.title="Falha ao gerar a miniatura; tente reabrir o modelo.";}setTimeout(prox,10);})();}
var miniaturas={};
function linha(a,b){return "<tr><td>"+a+"</td><td>"+b+"</td></tr>";}
// 07/12 (doug): "abrir link por link e capturar a imagem daquelas máscaras e acrescentar no nosso repertório". As 42 fotos dos links do
// arquivo do GPT ficam em assets/referencias_mascaras_gpt (indice.json tem o título e o link de cada uma). Cada máscara mostra a(s) foto(s)
// do mesmo bicho/tipo ao lado do 3D, para conferir o formato. Só a versão do computador leva as fotos (são fotos de produtos de outras lojas).
var REF={gato:[1,3],enc001:[1,2,3],raposa:[4],enc021:[4],enc002:[5],lobo:[6],enc022:[6],enc081:[7],enc083:[8],abobora:[9],enc141:[9],enc142:[10],enc143:[10,11],vasto_lorde:[11],
    caveira:[12,24],enc121:[12,24],enc161:[13],colombina:[13],medico_peste:[14],enc150:[14],enc181:[15],enc182:[16],enc184:[17],borboleta:[18],enc101:[18],enc201:[19,23],enc210:[19,23],
    oni:[21,20],enc202:[21],enc203:[20],enc204:[22],dragao:[25],enc164:[25],unicornio:[26],enc165:[26],coelho:[27],enc004:[27],leao:[28],enc024:[28],tigre:[29],enc023:[29],
    coruja:[30],enc041:[30],enc042:[31],batman:[32],morcego:[32],enc059:[32],enc197:[32],enc013:[33],enc015:[33],enc146:[33],cervo:[34],enc027:[34],panda:[35],enc026:[35],
    enc061:[36],enc062:[36],enc074:[37],enc221:[38],enc222:[39],enc149:[40],enc147:[41],enc136:[42]},REF_IDX=window.REFERENCIAS_V15||null,REF_BASE="assets/referencias_mascaras_gpt/";
function refFotos(){var pn=$("mcRefPn");if(!pn)return;var L=REF[st.id]||REF[st.id.replace(/_v[0-9]+$/,"")]||REF[st.id.split("_")[0]];if(!L){pn.hidden=true;return;}
    if(REF_IDX===null){REF_IDX=false;fetch(REF_BASE+"indice.json").then(function(r){return r.ok?r.json():null;}).then(function(j){REF_IDX=j||{};refFotos();}).catch(function(){REF_IDX={};});return;}
    if(!REF_IDX||!REF_IDX.length){pn.hidden=true;return;}
    pn.hidden=false;$("mcRef").innerHTML=L.map(function(n){var x=REF_IDX[n-1]||{};return '<a href="'+REF_BASE+(x.arquivo||"")+'" target="_blank" title="'+esc(x.titulo||"")+'"><img src="'+REF_BASE+(x.arquivo||"")+'" alt="" style="width:'+(L.length>1?"48%":"100%")+';border-radius:8px;margin:1%"></a>';}).join("")+
        '<div class="peq" style="opacity:.75">Foto '+L.map(function(n){return "nº "+n;}).join(", ")+' dos links do arquivo do GPT (clique para ampliar). Compare o formato com o 3D.</div>';}
function desenhar(){var D=M[st.id];if(!D)return;if(MP){MP=null;passoCx(null);}var larg=st.larg||D.larg;$("mcLarg").value=larg;$("mcNome").textContent=D.n;
    var vs=D.variantes?D.variantes():null;$("mcVar").innerHTML=vs?vs.map(function(x){return '<button data-id="'+x.id+'" class="'+(x.id===st.id?"on":"")+'" title="'+esc(x.dica||"")+'">'+esc(x.rot)+"</button>";}).join(""):"";
    $("mcVar").querySelectorAll("button").forEach(function(b){b.onclick=function(){st.id=b.getAttribute("data-id");st.larg=null;desenhar();};});
    refFotos();var rc=D.receita?D.receita():"";$("mcReceitaPn").hidden=!rc;$("mcReceita").innerHTML=rc+(st.olho!=="auto"?"<p><b>V02:</b> o formato dos olhos escolhido substitui o padrão da receita; confira o molde atual.</p>":"");var ml=modelo(st.id,larg,st.olho),r=calcular(st.id,{larg:larg,gsm:st.gsm,folha:st.folha,olho:st.olho});
    $("mcInfo").textContent=(D.info?D.info+" ":"")+"Arraste para girar. Cada face é uma região plana do papel. "+(st.olho!=="auto"?"Olhos: "+st.olho+" (quando o modelo possui recorte facial parametrizado). ":"");var au=window.origamiV02.audit(ml);if(!au.ok||(ml.avisosGeometria||[]).length)$("mcInfo").textContent+=" ATENÇÃO: irregularidade topológica ou área da triangulação divergente; molde não certificado.";
    var A=r.areas,T=r.topologia,E=r.arestas,P=r.plan,C=r.conf,F=r.folhas; if(r.auditoriaPapelV14){var ap=r.auditoriaPapelV14;$("mcInfo").textContent+=" Auditoria do molde: "+(ap.ok?"critérios locais aprovados":ap.issues.join(", "))+". "+ap.scope;}
    $("mcAreas").innerHTML='<table class="mcTab">'+linha("Área de papel (sem abas)",f1(A.total)+" cm²")+linha("Faces",A.faces.length)+linha("Menor / maior face",f1(A.min,2)+" / "+f1(A.max)+" cm²")+linha("Área média",f1(A.media,2)+" cm²")+
        P.pecas.map(function(pc,i){var s=0;pc.faces.forEach(function(f){s+=A.faces[f];});return i<8?linha("Peça "+(i+1),f1(s)+" cm² · "+pc.faces.length+" faces"):"";}).join("")+(P.pecas.length>8?linha("…mais "+(P.pecas.length-8)+" peças",""):"")+"</table>";
    $("mcArestas").innerHTML='<table class="mcTab">'+linha("Vértices · arestas · faces",T.V+" · "+T.E+" · "+T.F)+linha("Euler (V − A + F)",T.euler+(T.fechada?" (superfície fechada)":""))+linha("Bordas e furos (laços)",T.lacosDeBorda)+
        linha("Comprimento de todas as arestas",f1(E.total)+" cm")+linha("Linha de corte",f1(r.corte)+" cm")+linha("Linha de dobra",f1(r.dobra)+" cm")+linha("Dobras montanha / vale",E.montanha+" / "+E.vale)+linha("Menor / maior aresta",f1(E.menor,2)+" / "+f1(E.maior)+" cm")+linha("Dobra mais fechada",f1(E.agudo,0)+"°")+"</table>";
    $("mcPlanInfo").innerHTML='<table class="mcTab">'+linha("Peças para recortar",P.pecas.length)+linha("Abas de cola numeradas",P.abas.length)+linha("Erro de comprimento",'<span class="'+(C.erroComprimento<1e-6?"mcOk":"mcErro")+'">'+C.erroComprimento.toExponential(1)+" cm</span>")+
        linha("Sobreposição no molde",'<span class="'+(C.sobreposicoes?"mcErro":"mcOk")+'">'+C.sobreposicoes+"</span>")+linha("Folhas "+(st.folha||"A4"),F.n+(F.grandes?" ("+F.grandes+" peça maior que a folha)":""))+linha("Aproveitamento do papel",f1(F.aproveitamento*100,0)+"%")+linha("Massa do papel",f1(F.massaG)+" g")+"</table>"+(window.REGRAS_COLA?'<h4 class="mcComo">Como montar</h4><ol class="mcComo">'+window.REGRAS_COLA.montagemPapercraft(P.pecas.length,P.abas.length,.7).map(function(t){return "<li>"+t.replace(/[<&]/g,"")+"</li>";}).join("")+"</ol>":"");
    if(r.curva){$("mcPlanInfo").innerHTML='<table class="mcTab">'+linha("Molde","1 folha de papel inteira (sem abas)")+linha("Tamanho do papel",f1(r.molde.largura)+" × "+f1(r.molde.altura)+" cm")+linha("Vinco montanha / vale",f1(r.molde.montanha)+" / "+f1(r.molde.vale)+" cm")+
        linha("Erro de comprimento 3D × molde",'<span class="'+(C.erroComprimento<1e-9?"mcOk":"mcErro")+'">'+C.erroComprimento.toExponential(1)+" cm</span>")+linha("Papel atravessando papel",'<span class="'+(r.colisoes?"mcErro":"mcOk")+'">'+r.colisoes+"</span>")+linha("Folhas A4",F.n)+"</table>";}
    if(st.vista==="3d"){$("mcPlan").hidden=true;mostrar3D(ml);}else{$("mcPlan").hidden=false;$("mcPlan").innerHTML=r.curva?r.molde.svg:G.moldeSVG(P,F,{titulo:D.n});}}
function abrir(){montar();sec.hidden=false;lista();desenhar();setTimeout(tamanho,30);}
// ------------------------------------------------------------------ menu, catálogo, abrir pelo catálogo
function ligarMenu(){var nav=$("abas");if(!nav||nav.querySelector('[data-a="mascaras"]'))return;var b=document.createElement("button");b.setAttribute("data-a","mascaras");b.textContent="Máscaras";var ref=nav.querySelector('[data-a="manual"]');nav.insertBefore(b,ref);
    b.addEventListener("click",function(){window.mascaras.mostrarPagina();});}
function mostrarPagina(){var O=window.oficina;if(O&&O.abrir)O.abrir("mascaras");}
window.mascaras={M:M,def:def,geo:{Malha:Malha,juntar:juntar,orientar:orientar,piramide:piramide,tubo:tubo,curva:curva,esfera:esfera,relevo:relevo,add:add,sub:sub,mul:mul,cruz:cruz,dot:dot,unit:unit},lista:function(){if(sec)lista();},miniaturas:miniaturas,abrir:abrir,modelo:modelo,calcular:calcular,miniatura:miniatura,mostrarPagina:mostrarPagina,escolher:function(id){if(M[id]){st.id=id;st.larg=null;}abrir();}};
var t=setInterval(function(){var S=window.studio,O=window.oficina;if(!S||!S.catalogoLista||!O||!O.abrir||!$("abas"))return;clearInterval(t);ligarMenu();
    var L=S.catalogoLista();if(!L.some(function(m){return m.id==="masc_gato";}))Object.keys(M).forEach(function(k){var d=M[k];if(d.oculto)return;var ge=d.grupo==="Formas geométricas",cu=d.grupo==="Dobras curvas";L.push({id:"masc_"+k,mid:k,n:(cu?"Dobra curva: ":ge?"Colagem: ":"Máscara: ")+d.n,cat:ge?"Itens de colagem":d.grupo,dif:ge?"Iniciante":"Intermediário",p:1,tipo:"masc",recursos:"Papercraft · planificação calculada · áreas e arestas"});});
    var ab=S.abrirObj;S.abrirObj=function(m){if(m&&m.tipo==="masc"){window.mascaras.escolher(m.mid);mostrarPagina();return;}return ab.apply(this,arguments);};
    var mo=O.miniatura;O.miniatura=function(m,cb){if(m&&m.tipo==="masc"){var u=null;try{u=miniaturas[m.mid]||(miniaturas[m.mid]=miniatura(m.mid));}catch(e){}cb(u);return;}return mo.apply(this,arguments);};
    if(window.telas&&window.telas.recatalogo)window.telas.recatalogo();},400);
}());

