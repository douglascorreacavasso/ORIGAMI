(function(root){var SOL={tetra:function(){var a=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];return {v:a,f:[[0,1,2],[0,3,1],[0,2,3],[1,3,2]]};},
 octa:function(){return {v:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],f:[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]]};},
 icosa:function(){var p=(1+Math.sqrt(5))/2,v=[[-1,p,0],[1,p,0],[-1,-p,0],[1,-p,0],[0,-1,p],[0,1,p],[0,-1,-p],[0,1,-p],[p,0,-1],[p,0,1],[-p,0,-1],[-p,0,1]];
   return {v:v,f:[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]};}};

function ordenarSonobe(d){var s=d.s;if(!s||!s.f||s.tipo==="tabua"){d.con=null;return;}var K=function(a,b){return Math.min(a,b)+"-"+Math.max(a,b);},mapa={};d.mods.forEach(function(m){mapa[K(m.a,m.b)]=m;});
    var ord=[],usado={},fila=[0],vist={0:1},pir={},np=0;
    while(fila.length){var f=fila.shift();pir[f]=++np;var cy=s.f[f];cy.forEach(function(v,k){var w=cy[(k+1)%cy.length],kk=K(v,w),m=mapa[kk];if(!m)return;if(!usado[kk]){usado[kk]=1;ord.push(m);}m.fs.forEach(function(g){if(!vist[g]){vist[g]=1;fila.push(g);}});});}
    d.mods.forEach(function(m){if(!usado[K(m.a,m.b)])ord.push(m);});s.f.forEach(function(_,f){if(!pir[f])pir[f]=++np;});d.mods=ord;d.pir=pir;
    var idx={};ord.forEach(function(m,i){idx[K(m.a,m.b)]=i;});d.con=[];
    s.f.forEach(function(cy,f){var L=cy.length;cy.forEach(function(v,k){var w=cy[(k+1)%L],x=cy[(k+2)%L],de=idx[K(v,w)],pa=idx[K(w,x)];if(de==null||pa==null)return;d.con.push({f:f,de:de,para:pa,s:w,outro:x});});});}

function modConexoes(n){var d=modDados;if(!d||!d.con||n<2)return [];var i=n-1;return d.con.filter(x=>(x.de===i&&x.para<i)||(x.para===i&&x.de<i));}
function modInsercao(n,pc){var d=modDados;if(!d||!d.con||n<2)return null;var i=n-1;pc=pc||modConexoes(n)[0];if(!pc)return null;var sg=pc.de===i?1:-1;
    var V=d.s.v,c=d.ap[pc.f],s=V[pc.s],o=V[pc.outro],M=function(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];},mso=M(s,o),mcs=M(c,s),v=sub(mso,mcs),
        L=Math.hypot(v[0],v[1],v[2])*.85,nn=nrm(cruz(sub(s,c),sub(o,c))),cen=[(c[0]+s[0]+mso[0])/3,(c[1]+s[1]+mso[1])/3,(c[2]+s[2]+mso[2])/3];
    if(nn[0]*cen[0]+nn[1]*cen[1]+nn[2]*cen[2]<0)nn=[-nn[0],-nn[1],-nn[2]];return {pc:pc,sg:sg,din:nrm(v),L:L,nn:nn,c:c,s:s,mso:mso,mcs:mcs,cen:cen};}

function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}function cruz(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}function nrm(a){var l=Math.hypot(a[0],a[1],a[2]);return [a[0]/l,a[1]/l,a[2]/l];}

var modDados=null;
var api={SOL,ordenarSonobe,modInsercao,setDados:d=>modDados=d};if(typeof module==="object")module.exports=api;else root.SonobeNative=api;})(this);