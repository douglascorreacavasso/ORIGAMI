// Visão do Origami Studio (Claude, 08/11). Sem modelo externo: só geometria e contas sobre os pixels.
// 1) recorta a forma do papel numa imagem (fundo pela borda + limiar de Otsu + preenche buracos + maior pedaço)
// 2) compara formas sem depender de tamanho, giro ou espelho (grade canônica 48x48, IoU + cor frente/verso)
// 3) lê um manual imagem por imagem: procura a dobra simples que leva o desenho anterior ao seguinte, usando o motor de dobras
// 4) identifica um origami comparando com os modelos do catálogo
// 5) converte a silhueta de um objeto em estruturas modulares (triangulares, gomos, Sonobe, mosaico) e em pop-up
(function(raiz){
"use strict";
var G=48,AC=G*G*.2;
// ---------------------------------------------------------------- imagem -> máscara
function lum(r,g,b){return (.299*r+.587*g+.114*b)/255;}
function otsu(v,n,max){var h=new Float64Array(n),i,tot=v.length;for(i=0;i<tot;i++)h[Math.min(n-1,Math.floor(v[i]/max*n))]++;
    var soma=0;for(i=0;i<n;i++)soma+=i*h[i];var sB=0,wB=0,melhor=0,t=0;for(i=0;i<n;i++){wB+=h[i];if(!wB)continue;var wF=tot-wB;if(!wF)break;sB+=i*h[i];var mB=sB/wB,mF=(soma-sB)/wF,b=wB*wF*(mB-mF)*(mB-mF);if(b>melhor){melhor=b;t=i;}}
    return (t+.5)/n*max;}
function vizinhos(m,w,h,ini,alvo){ // flood fill 4-vizinhos; devolve lista de índices
    var pilha=[ini],vis=[],k;m[ini]=alvo;while(pilha.length){k=pilha.pop();vis.push(k);var x=k%w,y=(k/w)|0;
        if(x>0&&m[k-1]===0){m[k-1]=alvo;pilha.push(k-1);}if(x<w-1&&m[k+1]===0){m[k+1]=alvo;pilha.push(k+1);}
        if(y>0&&m[k-w]===0){m[k-w]=alvo;pilha.push(k-w);}if(y<h-1&&m[k+w]===0){m[k+w]=alvo;pilha.push(k+w);}}
    return vis;}
function morf(m,w,h,r,dil){var t=new Uint8Array(w*h),o=new Uint8Array(w*h),x,y,k,v;
    for(y=0;y<h;y++)for(x=0;x<w;x++){v=dil?0:1;for(k=-r;k<=r;k++){var xx=x+k;var q=(xx<0||xx>=w)?(dil?0:1):m[y*w+xx];if(dil?q:!q){v=dil?1:0;break;}}t[y*w+x]=v;}
    for(y=0;y<h;y++)for(x=0;x<w;x++){v=dil?0:1;for(k=-r;k<=r;k++){var yy=y+k;var q=(yy<0||yy>=h)?(dil?0:1):t[yy*w+x];if(dil?q:!q){v=dil?1:0;break;}}o[y*w+x]=v;}return o;}
function kmeansFundo(c,K){if(c.length<K)return c.length?[c[0]]:[[255,255,255]];var cs=[];for(var i=0;i<K;i++)cs.push(c[Math.floor((i+.5)/K*c.length)].slice());
    for(var it=0;it<8;it++){var s=cs.map(function(){return [0,0,0,0];});c.forEach(function(p){var k=perto(cs,p);s[k][0]+=p[0];s[k][1]+=p[1];s[k][2]+=p[2];s[k][3]++;});cs=cs.map(function(q,k){return s[k][3]?[s[k][0]/s[k][3],s[k][1]/s[k][3],s[k][2]/s[k][3]]:q;});}
    var uso=cs.map(function(){return 0;});c.forEach(function(p){uso[perto(cs,p)]++;});return cs.filter(function(q,k){return uso[k]>=c.length*.06;});}
function porFoco(rgba,w,h,bord){var n=w*h,L=new Float32Array(n),G=new Float32Array(n),i,x,y;for(i=0;i<n;i++)L[i]=.299*rgba[4*i]+.587*rgba[4*i+1]+.114*rgba[4*i+2];
    for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){var k=y*w+x,gx=L[k+1-w]+2*L[k+1]+L[k+1+w]-L[k-1-w]-2*L[k-1]-L[k-1+w],gy=L[k+w-1]+2*L[k+w]+L[k+w+1]-L[k-w-1]-2*L[k-w]-L[k-w+1];G[k]=Math.sqrt(gx*gx+gy*gy);}
    var mx=0;for(i=0;i<n;i++)if(G[i]>mx)mx=G[i];if(mx<30)return null;var t=otsu(G,96,mx),b=new Uint8Array(n);for(i=0;i<n;i++)b[i]=G[i]>t?1:0;b=morf(b,w,h,2,1);
    var f=new Uint8Array(n);for(i=0;i<n;i++)f[i]=b[i]?2:0;bord.forEach(function(k){if(f[k]===0)vizinhos(f,w,h,k,3);});var d=new Uint8Array(n);for(i=0;i<n;i++)d[i]=f[i]!==3?1:0;d=morf(morf(d,w,h,2,0),w,h,1,0);
    var lab=new Uint8Array(n),best=null,nota=-1;for(i=0;i<n;i++)lab[i]=d[i]?0:9;for(i=0;i<n;i++)if(lab[i]===0){var c=vizinhos(lab,w,h,i,5);if(c.length<n*.01)continue;var sx=0,sy=0,tb=0;c.forEach(function(k){var xx=k%w,yy=(k/w)|0;sx+=xx;sy+=yy;if(xx<2||yy<2||xx>w-3||yy>h-3)tb++;});
        var cen=1-Math.min(1,Math.hypot(sx/c.length/w-.5,sy/c.length/h-.5)*1.6),sc=c.length*(.35+cen)*(tb>(w+h)*.3?.2:1);if(sc>nota){nota=sc;best=c;}}return best;}
// foto com MOLDURA clara em volta de um fundo escuro (comum em fotos de kusudama da internet, achado com as imagens do disco D):
// a borda da foto é a moldura, então o fundo escuro todo virava "modelo" (recorte de 87% a 90%). Se o recorte passar de 80%,
// tenta de novo por dentro (6% e depois 12% de margem) e devolve o recorte de dentro e onde ele fica.
function mascaraSemMoldura(rgba,w,h,opc){var M=mascara(rgba,w,h,opc);if(M.area<=w*h*.8)return {M:M,x:0,y:0,w:w,h:h};
    for(var f=.06;f<=.121;f+=.06){var m=Math.round(Math.min(w,h)*f),W=w-2*m,H=h-2*m;if(W<24||H<24)break;var c=new Uint8ClampedArray(W*H*4);
        for(var y=0;y<H;y++)for(var x=0;x<W;x++){var o=4*((y+m)*w+x+m),q=4*(y*W+x);c[q]=rgba[o];c[q+1]=rgba[o+1];c[q+2]=rgba[o+2];c[q+3]=rgba[o+3];}
        var M2=mascara(c,W,H,opc);if(M2.area>W*H*.03&&M2.area<=W*H*.8)return {M:M2,x:m,y:m,w:W,h:H};}
    return {M:M,x:0,y:0,w:w,h:h};}
function mascara(rgba,w,h,opc){opc=opc||{};var n=w*h,i,bord=[];
    for(i=0;i<w;i++){bord.push(i,(h-1)*w+i);}for(i=0;i<h;i++){bord.push(i*w,i*w+w-1);}
    var med=[0,1,2].map(function(c){var v=bord.map(function(k){return rgba[4*k+c];}).sort(function(a,b){return a-b;});return v[v.length>>1];});
    // fundo = até 4 cores da borda (foto com parede e mesa, degradê): a distância de cada pixel é para a cor de fundo mais próxima
    var amos=bord.filter(function(k,i){return i%3===0;}).map(function(k){return [rgba[4*k],rgba[4*k+1],rgba[4*k+2]];}),fundos=[med];
    if(opc.foto!==false){fundos=kmeansFundo(amos,4);}
    var d=new Float32Array(n),mx=0;for(i=0;i<n;i++){var best=1e9;for(var f=0;f<fundos.length;f++){var dr=rgba[4*i]-fundos[f][0],dg=rgba[4*i+1]-fundos[f][1],db=rgba[4*i+2]-fundos[f][2],q=dr*dr+dg*dg+db*db;if(q<best)best=q;}d[i]=Math.sqrt(best)*(rgba[4*i+3]/255);if(d[i]>mx)mx=d[i];}
    if(mx<20)return {m:new Uint8Array(n),w:w,h:h,area:0,bg:med,rgba:rgba,cor:false};
    var t=Math.max(18,opc.limiar||otsu(d,96,mx)),b=new Uint8Array(n);for(i=0;i<n;i++)b[i]=d[i]>t?1:0;
    // fecha buracos: o que não se alcança pela borda andando no fundo é dentro da forma (desenhos de contorno).
    // Linha de contorno com falha deixa o fundo "vazar": engrossa a linha (1, 2 ou 3 px), preenche e afina de volta.
    var bx0=w,bx1=0,by0=h,by1=0;for(i=0;i<n;i++)if(b[i]){var xx=i%w,yy=(i/w)|0;if(xx<bx0)bx0=xx;if(xx>bx1)bx1=xx;if(yy<by0)by0=yy;if(yy>by1)by1=yy;}
    var tent=[];for(var rr=0;rr<=3;rr++){var bb2=rr?morf(b,w,h,rr,1):b,f=new Uint8Array(n);for(i=0;i<n;i++)f[i]=bb2[i]?2:0;bord.forEach(function(k){if(f[k]===0)vizinhos(f,w,h,k,3);});
        var dd=new Uint8Array(n),cnt=0;for(i=0;i<n;i++){dd[i]=f[i]!==3?1:0;}if(rr)dd=morf(dd,w,h,rr,0);for(i=0;i<n;i++)cnt+=dd[i];tent.push({m:dd,n:cnt});}
    var dentro=tent[3].m;for(var t2=0;t2<4;t2++)if(tent[t2].n>=tent[3].n*.7){dentro=tent[t2].m;break;} // o menor engrossamento que já não vaza
    // abertura: apaga setas, tracejados e números finos que encostam no papel (o papel é largo, a seta não)
    var ra=opc.limpar===false?0:Math.max(1,Math.round(Math.min(w,h)/110));if(ra){var ab=morf(morf(dentro,w,h,ra,0),w,h,ra,1),na=0;for(i=0;i<n;i++)na+=ab[i];if(na>n*.01)dentro=ab;}
    // maior pedaço
    var lab=new Uint8Array(n),melhor=null;for(i=0;i<n;i++)lab[i]=dentro[i]?0:9;
    // escolhe o pedaço grande e central que não é a moldura da foto (pedaço que encosta muito na borda costuma ser mesa ou parede)
    var nota=-1;for(i=0;i<n;i++)if(lab[i]===0){var comp=vizinhos(lab,w,h,i,5);if(comp.length<n*.003)continue;var sx=0,sy=0,tb=0;comp.forEach(function(k){var x=k%w,y=(k/w)|0;sx+=x;sy+=y;if(x===0||y===0||x===w-1||y===h-1)tb++;});
        var cx=sx/comp.length/w-.5,cy=sy/comp.length/h-.5,cen=1-Math.min(1,Math.hypot(cx,cy)*1.6),borda=tb/(2*(w+h)),sc=comp.length*(.35+cen)*(borda>.25?.25:1);if(sc>nota){nota=sc;melhor=comp;}}
    // foto em que o papel tem a cor do fundo: se o pedaço escolhido toma muito da foto, usa o foco (o objeto está nítido, o fundo desfocado)
    if(opc.foto!==false&&!opc.semFoco&&melhor&&melhor.length>n*.35){var fo=porFoco(rgba,w,h,bord);if(fo&&fo.length>n*.03&&fo.length<melhor.length*.85)melhor=fo;}
    var m=new Uint8Array(n);if(!melhor)return {m:m,w:w,h:h,area:0,bg:med,rgba:rgba,cor:false};
    var nc=0,nb=0,bgL=lum(med[0],med[1],med[2]);
    melhor.forEach(function(k){var r=rgba[4*k],g=rgba[4*k+1],bb=rgba[4*k+2],L=lum(r,g,bb),sat=(Math.max(r,g,bb)-Math.min(r,g,bb))/255;
        if(L<.22)m[k]=3;else if(L>.78&&sat<.12)m[k]=2;else m[k]=1;if(m[k]===1)nc++;else if(m[k]===2)nb++;});
    var tot=melhor.length,cor=nc>tot*.08&&nb>tot*.08&&bgL>.6?true:false;
    return {m:m,w:w,h:h,area:tot,bg:med,rgba:rgba,cor:cor};}
// ---------------------------------------------------------------- página de manual -> quadros
// corta a página pelos espaços vazios (linhas e colunas sem desenho), na ordem de leitura: de cima para baixo, da esquerda para a direita
// página de manual com MOLDURA em volta ou com passos encostados (comum em diagramas da internet, achado com as imagens do disco D, 09/11 noite):
// um quadro grande pode guardar vários passos. Cada quadro grande é separado de novo por dentro (corte recursivo), até 2 níveis.
function recorte(rgba,w,x0,y0,W,H){var c=new Uint8ClampedArray(W*H*4);for(var y=0;y<H;y++)for(var x=0;x<W;x++){var o=4*((y0+y)*w+x0+x),q=4*(y*W+x);c[q]=rgba[o];c[q+1]=rgba[o+1];c[q+2]=rgba[o+2];c[q+3]=255;}return c;}
function paineis(rgba,w,h,opc){opc=opc||{};var r=paineis0(rgba,w,h,opc);if(opc.dentro)return r;var area=w*h;
    function dividir(lista,nivel){var out=[];lista.forEach(function(g){if(nivel>=2||g.w*g.h<area*.12){out.push(g);return;}var m=Math.max(2,Math.round(Math.min(g.w,g.h)*.02)),x0=g.x+m,y0=g.y+m,W=g.w-2*m,H=g.h-2*m;
        if(W<40||H<40){out.push(g);return;}var d=paineis0(recorte(rgba,w,x0,y0,W,H),W,H,Object.assign({},opc,{dentro:true})).filter(function(p){return p.w*p.h>=area*.008;});
        if(d.length<2){out.push(g);return;}dividir(d.map(function(p){var o=Object.assign({},p);o.x=p.x+x0;o.y=p.y+y0;return o;}),nivel+1).forEach(function(q){out.push(q);});});return out;}
    var r2=dividir(r,0);
    // quadro grande que nem o corte por faixas separa (um passo alto ocupa duas fileiras): separa pelas manchas de desenho (componentes ligados)
    var out=[];r2.forEach(function(g){if(g.w*g.h<area*.2){out.push(g);return;}var c=manchas(rgba,w,h,g,opc.tol||28).filter(function(p){return p.w*p.h>=area*.012&&p.w>=w*.06&&p.h>=h*.04;});
        if(c.length>=2)c.forEach(function(q){out.push(q);});else out.push(g);});return out;}
function manchas(rgba,w,h,g,tol){var cel=Math.max(2,Math.round(Math.min(w,h)/160)),CW=Math.ceil(g.w/cel),CH=Math.ceil(g.h/cel),on=new Uint8Array(CW*CH),i,x,y;
    var bd=[];for(x=g.x;x<g.x+g.w;x+=3)bd.push(g.y*w+x,(g.y+g.h-1)*w+x);var f=[0,1,2].map(function(k){var v=bd.map(function(q){return rgba[4*q+k];}).sort(function(a,b){return a-b;});return v[v.length>>1];});
    for(y=0;y<g.h;y++)for(x=0;x<g.w;x++){var o=4*((g.y+y)*w+g.x+x),d0=rgba[o]-f[0],d1=rgba[o+1]-f[1],d2=rgba[o+2]-f[2];if(d0*d0+d1*d1+d2*d2>tol*tol)on[((y/cel)|0)*CW+((x/cel)|0)]=1;}
    var di=new Uint8Array(CW*CH);for(y=0;y<CH;y++)for(x=0;x<CW;x++)if(on[y*CW+x])for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){var X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<CW&&Y<CH)di[Y*CW+X]=1;}
    var lab=new Int32Array(CW*CH).fill(-1),caixas=[];for(i=0;i<CW*CH;i++){if(!di[i]||lab[i]>=0)continue;var pilha=[i],b={x0:1e9,y0:1e9,x1:-1,y1:-1};lab[i]=caixas.length;
        while(pilha.length){var k=pilha.pop(),kx=k%CW,ky=(k/CW)|0;if(kx<b.x0)b.x0=kx;if(kx>b.x1)b.x1=kx;if(ky<b.y0)b.y0=ky;if(ky>b.y1)b.y1=ky;
            [k-1,k+1,k-CW,k+CW].forEach(function(n,j){if(n<0||n>=CW*CH)return;if(j===0&&kx===0)return;if(j===1&&kx===CW-1)return;if(di[n]&&lab[n]<0){lab[n]=lab[i];pilha.push(n);}});}
        caixas.push(b);}
    return caixas.map(function(b){return {x:g.x+b.x0*cel,y:g.y+b.y0*cel,w:Math.min(g.w,(b.x1-b.x0+1)*cel),h:Math.min(g.h,(b.y1-b.y0+1)*cel)};});}
function paineis0(rgba,w,h,opc){opc=opc||{};var tol=opc.tol||28,gapMin=opc.vao||Math.max(1,Math.round(Math.min(w,h)*.003)),out=[];
    // faixa vazia = linha (ou coluna) de cor uniforme, de qualquer cor: serve para página branca e para quadros cinza separados por faixa branca
    function difere(k,c){var d0=rgba[4*k]-c[0],d1=rgba[4*k+1]-c[1],d2=rgba[4*k+2]-c[2];return d0*d0+d1*d1+d2*d2>tol*tol;}
    // cor do fundo da página (borda de fora): uma faixa só é vão entre quadros se tiver a cor do fundo (ou branco).
    // Antes, a fileira mais larga de um papel liso (toda azul, por exemplo) contava como vão e cortava o desenho ao meio.
    var bdF=[];for(var xb=0;xb<w;xb+=3)bdF.push(xb,(h-1)*w+xb);for(var yb=0;yb<h;yb+=3)bdF.push(yb*w,yb*w+w-1);var fundo=[0,1,2].map(function(c){var v=bdF.map(function(k){return rgba[4*k+c];}).sort(function(u,v){return u-v;});return v[v.length>>1];});
    var fundo0=fundo;function corDeFundo(cs){var d=function(r){return (cs[0]-r[0])*(cs[0]-r[0])+(cs[1]-r[1])*(cs[1]-r[1])+(cs[2]-r[2])*(cs[2]-r[2]);};return d(fundo)<=tol*tol*2.2||d([255,255,255])<=tol*tol*2.2;}
    function perfil(x0,y0,x1,y1,horiz){var p=[],a,b,L=horiz?y1-y0:x1-x0,M=horiz?x1-x0:y1-y0;for(a=0;a<L;a++){var ref=null,cnt=0,ks=[];for(b=0;b<M;b+=Math.max(1,Math.floor(M/60))){ks.push(horiz?(y0+a)*w+x0+b:(y0+b)*w+x0+a);}
            var cs=[0,1,2].map(function(c){var v=ks.map(function(k){return rgba[4*k+c];}).sort(function(u,v){return u-v;});return v[v.length>>1];});
            for(b=0;b<M;b++){var k=horiz?(y0+a)*w+x0+b:(y0+b)*w+x0+a;if(difere(k,cs))cnt++;}var lim=Math.max(opc.frouxo?2:1,M*(opc.frouxo?.02:.004)),vazio=cnt<=lim;
            // luz desigual (degradê, sombra suave): a fileira muda de cor devagar mas não tem nenhuma borda de desenho — também é vão
            if(!vazio&&M>12){var bordas=0,lum=function(q){var kk=horiz?(y0+a)*w+x0+q:(y0+q)*w+x0+a;return .299*rgba[4*kk]+.587*rgba[4*kk+1]+.114*rgba[4*kk+2];},m3=function(q){return (lum(q-1)+lum(q)+lum(q+1))/3;};for(b=4;b<M-4;b++)if(Math.abs(m3(b+3)-m3(b-3))>Math.max(18,tol*.7))bordas++;if(bordas<=lim)vazio=true;}
            // fileira lisa ESCURA é uma linha (moldura do quadro, contorno do desenho), nunca vão: antes a moldura e o contorno eram "aparados" até sumir o quadro
            if(vazio&&(.299*cs[0]+.587*cs[1]+.114*cs[2])<110)vazio=false;p.push(vazio?0:Math.max(cnt,1));(p.cs=p.cs||[])[a]=cs;p.M=M;if(vazio&&!corDeFundo(cs)&&Math.max(cs[0],cs[1],cs[2])-Math.min(cs[0],cs[1],cs[2])>60)(p.cor=p.cor||{})[a]=1;/* só cor forte (papel colorido); cinza e bege de fundo de foto continuam valendo como vão */}return p;}
    function vaos(p){var v=[],k=0,igual=function(A,B){return A&&B&&(A[0]-B[0])*(A[0]-B[0])+(A[1]-B[1])*(A[1]-B[1])+(A[2]-B[2])*(A[2]-B[2])<=tol*tol*2.2;};while(k<p.length){if(!p[k]){var a=k,cor=false;while(k<p.length&&!p[k]){if(p.cor&&p.cor[k])cor=true;k++;}
            // faixa lisa de outra cor (nem fundo nem branco) com a mesma cor dominando as fileiras dos dois lados é o meio de um papel liso, não vão entre quadros
            var quase=function(q){return p[q]<p.M*.15;},meio=cor&&a>0&&k<p.length&&igual(p.cs[a],p.cs[a-1])&&igual(p.cs[a],p.cs[k])&&quase(a-1)&&quase(k);if(k-a>=gapMin&&!meio)v.push([a,k]);}else k++;}return v;}
    function corta(x0,y0,x1,y1,prof){if(x1-x0<8||y1-y0<8)return;var lin=perfil(x0,y0,x1,y1,true),col=perfil(x0,y0,x1,y1,false);
        var t0=0;while(t0<lin.length&&!lin[t0])t0++;var t1=lin.length;while(t1>t0&&!lin[t1-1])t1--;var l0=0;while(l0<col.length&&!col[l0])l0++;var l1=col.length;while(l1>l0&&!col[l1-1])l1--;
        if(t1<=t0||l1<=l0)return;if(t0||l0||t1<lin.length||l1<col.length){corta(x0+l0,y0+t0,x0+l1,y0+t1,prof);return;}
        var vh=vaos(lin),vv=vaos(col);
        if(prof<10&&vh.length){var a=0;vh.concat([[lin.length,lin.length]]).forEach(function(g){corta(x0,y0+a,x1,y0+g[0],prof+1);a=g[1];});return;}
        if(prof<10&&vv.length){var b2=0;vv.concat([[col.length,col.length]]).forEach(function(g){corta(x0+b2,y0,x0+g[0],y1,prof+1);b2=g[1];});return;}
        out.push({x:x0,y:y0,w:x1-x0,h:y1-y0});}
    // o fundo de verdade é a cor das faixas lisas da página inteira (vãos e margens); a borda da imagem engana quando um quadro encosta nela
    (function(){var cores=[];[true,false].forEach(function(hz){var pr=perfil(0,0,w,h,hz);pr.forEach(function(v,i){if(!v&&pr.cs[i])cores.push(pr.cs[i]);});});
        if(cores.length>=3){var q={};cores.forEach(function(c){var k=(c[0]>>4)+","+(c[1]>>4)+","+(c[2]>>4);q[k]=(q[k]||[]).concat([c]);});var mx=null;Object.keys(q).forEach(function(k){if(!mx||q[k].length>mx.length)mx=q[k];});
            fundo=[0,1,2].map(function(c){var v=mx.map(function(x){return x[c];}).sort(function(a,b){return a-b;});return v[v.length>>1];});}})();
    corta(0,0,w,h,0);var A=w*h,ok=out.filter(function(r){return r.w*r.h>A*.008&&r.w>w*.05&&r.h>h*.04;});
    if(ok.length<=1&&!opc.frouxo)return paineis(rgba,w,h,Object.assign({},opc,{frouxo:true})); // fotos com faixa fina e ruído: tolera alguns pixels
    return ok;}
// foto de página de manual tirada torta: acha o giro (em graus) que deixa as linhas de desenho mais "em fileira"
// (perfil das linhas mais concentrado). A página é desvirada antes de separar os quadros.
function inclinacao(rgba,w,h,opc){opc=opc||{};var tol=opc.tol||40,bd=[],i,x,y;for(x=0;x<w;x+=4){bd.push(0*w+x,(h-1)*w+x);}for(y=0;y<h;y+=4){bd.push(y*w,y*w+w-1);}
    var ref=[0,1,2].map(function(c){var v=bd.map(function(k){return rgba[4*k+c];}).sort(function(a,b){return a-b;});return v[v.length>>1];}),pts=[],passo=Math.max(1,Math.round(Math.sqrt(w*h/60000)));
    for(y=0;y<h;y+=passo)for(x=0;x<w;x+=passo){var k=y*w+x,d0=rgba[4*k]-ref[0],d1=rgba[4*k+1]-ref[1],d2=rgba[4*k+2]-ref[2];if(d0*d0+d1*d1+d2*d2>tol*tol)pts.push(x-w/2,y-h/2);}
    if(pts.length<50)return 0;var melhor={s:-1,a:0},L=Math.ceil(Math.hypot(w,h))+4;
    function nota(a){var c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),hl=new Float64Array(L),hc=new Float64Array(L);for(var j=0;j<pts.length;j+=2){var X=pts[j],Y=pts[j+1];hl[Math.round((-X*s+Y*c)/passo+L/2)]++;hc[Math.round((X*c+Y*s)/passo+L/2)]++;}var t=0;for(var q=0;q<L;q++)t+=hl[q]*hl[q]+hc[q]*hc[q];return t;} // perfil concentrado (soma dos quadrados): linhas e bordas retas somam mais
    for(var a=-12;a<=12;a+=.5){var sc=nota(a);if(sc>melhor.s*1.0005||(sc>=melhor.s&&Math.abs(a)<Math.abs(melhor.a)))melhor={s:sc,a:a};}
    for(var a2=melhor.a-.4;a2<=melhor.a+.4;a2+=.1){var sc2=nota(a2);if(sc2>melhor.s)melhor={s:sc2,a:a2};}return Math.round(melhor.a*10)/10;}
// ---------------------------------------------------------------- pontos e grade canônica
function pontosMascara(M,maxPts){var xs=[],ys=[],cs=[],passo=Math.max(1,Math.floor(Math.sqrt(M.area/(maxPts||3000))));
    for(var y=0;y<M.h;y+=passo)for(var x=0;x<M.w;x+=passo){var v=M.m[y*M.w+x];if(v){xs.push(x+.5);ys.push(M.h-y-.5);cs.push(M.cor?(v===3?0:v):0);}}
    return {x:xs,y:ys,c:cs,a:passo*passo,cor:M.cor};}
// faces do motor (vista de cima, ou de lado em x-z) -> pontos com a cor visível de cima
// vista: "cima", "lado" ou {az,el} (graus): modelo 3D visto de qualquer ângulo (girado em volta e de cima a de lado)
function pontosFaces(faces,vista,res){res=res||90;var obl=typeof vista==="object"&&vista,ca=obl?Math.cos(vista.az*Math.PI/180):1,sa=obl?Math.sin(vista.az*Math.PI/180):0,ce=obl?Math.cos(vista.el*Math.PI/180):1,se=obl?Math.sin(vista.el*Math.PI/180):0;
    var proj=function(v,f){if(obl){var z=f.d3?v[4]:0,xr=v[0]*ca-v[1]*sa,yr=v[0]*sa+v[1]*ca;return [xr,yr*se+z*ce];}return vista==="lado"?[v[0],f.d3?v[4]:0]:[v[0],v[1]];};
    if(obl)vista="lado";
    var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;faces.forEach(function(f){f.p.forEach(function(v){var q=proj(v,f);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});});
    var L=Math.max(x1-x0,y1-y0)||1,cel=L/res,W=Math.ceil((x1-x0)/cel)+1,H=Math.ceil((y1-y0)/cel)+1,g=new Uint8Array(W*H);
    var ord=faces.slice().sort(function(a,b){return vista==="lado"?prof(b)-prof(a):a.c-b.c;});
    function prof(f){var s=0;f.p.forEach(function(v){s+=v[1];});return s/f.p.length;}
    ord.forEach(function(f){var P=f.p.map(function(v){return proj(v,f);}),a=0,b=1e9,c=-1e9,d=1e9,e=-1e9;P.forEach(function(q){b=Math.min(b,q[0]);c=Math.max(c,q[0]);d=Math.min(d,q[1]);e=Math.max(e,q[1]);});
        var cl=vista==="lado"?1:(f.virada?2:1);
        for(var j=Math.max(0,Math.floor((d-y0)/cel));j<=Math.min(H-1,Math.ceil((e-y0)/cel));j++)for(var i=Math.max(0,Math.floor((b-x0)/cel));i<=Math.min(W-1,Math.ceil((c-x0)/cel));i++){
            var px=x0+(i+.5)*cel,py=y0+(j+.5)*cel;if(dentroPoli(P,px,py))g[j*W+i]=cl;}});
    var xs=[],ys=[],cs=[];for(var j=0;j<H;j++)for(var i=0;i<W;i++)if(g[j*W+i]){xs.push(i+.5);ys.push(j+.5);cs.push(vista==="lado"?0:g[j*W+i]);}
    return {x:xs,y:ys,c:cs,a:1,cor:vista!=="lado",areaReal:xs.length*cel*cel};}
function dentroPoli(P,x,y){var d=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))d=!d;}return d;}
function momentos(P){var n=P.x.length,cx=0,cy=0,i;for(i=0;i<n;i++){cx+=P.x[i];cy+=P.y[i];}cx/=n;cy/=n;var a=0,b=0,c=0;for(i=0;i<n;i++){var dx=P.x[i]-cx,dy=P.y[i]-cy;a+=dx*dx;b+=dx*dy;c+=dy*dy;}
    return {cx:cx,cy:cy,ang:.5*Math.atan2(2*b,a-c),along:Math.sqrt(Math.max(a,c)/Math.max(1e-9,Math.min(a,c))),area:n*P.a};}
// est: foto inclinada. A foto tirada de lado achata o papel numa direção (fator cos da inclinação); est = {dir, k} desfaz esse achatamento.
function canon(P,th,esp,mo,est){mo=mo||momentos(P);var g=new Uint8Array(G*G),k=Math.sqrt(AC/mo.area)/(est?Math.sqrt(est.k):1),c=Math.cos(th),s=Math.sin(th),n=P.x.length,ec=est?Math.cos(est.dir):1,es=est?Math.sin(est.dir):0;
    for(var i=0;i<n;i++){var dx=(P.x[i]-mo.cx)*(esp?-1:1),dy=P.y[i]-mo.cy;if(est){var u=(dx*ec+dy*es)*est.k,v=-dx*es+dy*ec;dx=u*ec-v*es;dy=u*es+v*ec;}var X=Math.floor(G/2+k*(dx*c-dy*s)),Y=Math.floor(G/2+k*(dx*s+dy*c));if(X>=0&&X<G&&Y>=0&&Y<G){var v=P.c[i]||4;if(!g[Y*G+X]||v!==4)g[Y*G+X]=v;}}
    // fecha furinhos de amostragem
    for(var y=1;y<G-1;y++)for(var x=1;x<G-1;x++){var q=y*G+x;if(!g[q]){var o=(g[q-1]?1:0)+(g[q+1]?1:0)+(g[q-G]?1:0)+(g[q+G]?1:0);if(o>=3)g[q]=g[q-1]||g[q+1]||g[q-G]||g[q+G];}}
    return g;}
function comparar(A,B,usaCor){var inter=0,uni=0,ig=0,tc=0;for(var i=0;i<A.length;i++){var a=A[i],b=B[i];if(a||b)uni++;if(a&&b){inter++;if(usaCor&&(a===1||a===2)&&(b===1||b===2)){tc++;if(a===b)ig++;}}}
    var iou=uni?inter/uni:0;if(!usaCor||tc<20)return iou;return iou*.7+.3*(ig/tc)*iou;}
// melhor encaixe de B sobre A (A já canônico em 0°): giros de 10° (ou só pelos eixos principais, modo rápido) e espelho
function alinhar(A,moA,P,opc){opc=opc||{};var mo=momentos(P),melhor={s:-1},usaCor=!!opc.cor;
    function tenta(a,esp){var B=canon(P,a,esp,mo),s=comparar(A,B,usaCor);
        if(opc.penalGiro){var d=Math.abs((((a%(2*Math.PI))+3*Math.PI)%(2*Math.PI))-Math.PI);s-=opc.penalGiro*(Math.PI-d)/Math.PI;}if(esp&&opc.penalEsp)s-=opc.penalEsp;
        if(s>melhor.s)melhor={s:s,ang:a,esp:esp};}
    [false,true].forEach(function(esp){if(esp&&opc.semEspelho)return;var k;
        if(opc.rapido){var base=esp?moA.ang+mo.ang:moA.ang-mo.ang;for(k=0;k<4;k++)tenta(base+k*Math.PI/2,esp);}else for(k=0;k<36;k++)tenta(k*Math.PI/18,esp);});
    var a0=melhor.ang,e0=melhor.esp;[-.1,-.05,.05,.1].forEach(function(d){tenta(a0+d,e0);});
    // foto inclinada: tenta desfazer um achatamento de até ~55° de inclinação, em 6 direções, e gira de novo em volta do melhor giro.
    // Custa um pouco de nota (para não preferir esticar quando a foto já está de cima).
    if(opc.inclinada===true){var reto=melhor;[1.25,1.55,1.9].forEach(function(kk){for(var d=0;d<6;d++){var est={dir:d*Math.PI/6,k:kk};[false,true].forEach(function(esp){if(esp&&opc.semEspelho)return;for(var j=0;j<12;j++){var a=j*Math.PI/6,B=canon(P,a,esp,mo,est),sc=comparar(A,B,usaCor)-.03*(kk-1);if(sc>melhor.s)melhor={s:sc,ang:a,esp:esp,est:est};}});}});
        if(melhor!==reto&&melhor.est){var m0=melhor;[-.26,-.13,.13,.26].forEach(function(d){var B=canon(P,m0.ang+d,m0.esp,mo,m0.est),sc=comparar(A,B,usaCor)-.03*(m0.est.k-1);if(sc>melhor.s)melhor={s:sc,ang:m0.ang+d,esp:m0.esp,est:m0.est};});}}
    return melhor;}
function preparar(P){var mo=momentos(P);return {P:P,mo:mo,g:canon(P,0,false,mo)};}
// foto inclinada: o papel aparece achatado numa direção. "Branquear" a forma (deixar a espalhada igual em todas as direções)
// desfaz qualquer achatamento desses; a comparação branqueada vale para fotos tortas, a normal para fotos de cima.
function branco(P){var n=P.x.length,cx=0,cy=0,i;for(i=0;i<n;i++){cx+=P.x[i];cy+=P.y[i];}cx/=n;cy/=n;var a=0,b=0,c=0;for(i=0;i<n;i++){var dx=P.x[i]-cx,dy=P.y[i]-cy;a+=dx*dx;b+=dx*dy;c+=dy*dy;}a/=n;b/=n;c/=n;
    var tr=a+c,det=a*c-b*b,r=Math.sqrt(Math.max(0,tr*tr/4-det)),l1=tr/2+r,l2=Math.max(1e-9,tr/2-r),th=.5*Math.atan2(2*b,a-c),co=Math.cos(th),si=Math.sin(th),m=Math.sqrt(l1*l2),s1=Math.sqrt(m/l1),s2=Math.sqrt(m/l2),X=[],Y=[];
    for(i=0;i<n;i++){var dx2=P.x[i]-cx,dy2=P.y[i]-cy,u=(dx2*co+dy2*si)*s1,v=(-dx2*si+dy2*co)*s2;X.push(cx+u*co-v*si);Y.push(cy+u*si+v*co);}
    return {x:X,y:Y,c:P.c,a:P.a,cor:P.cor,along:Math.sqrt(l1/l2)};}
// ---------------------------------------------------------------- formas geométricas
function contorno(M){var w=M.w,h=M.h,m=M.m,ini=-1,i;for(i=0;i<w*h;i++)if(m[i]){ini=i;break;}if(ini<0)return [];
    var dx=[1,1,0,-1,-1,-1,0,1],dy=[0,1,1,1,0,-1,-1,-1],x=ini%w,y=(ini/w)|0,sx=x,sy=y,dir=7,pts=[],guarda=0,on=function(a,b){return a>=0&&b>=0&&a<w&&b<h&&m[b*w+a];};
    do{pts.push([x,h-y]);var ok=false;for(var k=0;k<8;k++){var d=(dir+6+k)%8,nx=x+dx[d],ny=y+dy[d];if(on(nx,ny)){x=nx;y=ny;dir=d;ok=true;break;}}if(!ok)break;}while((x!==sx||y!==sy)&&guarda++<w*h*2);
    return pts;}
function rdp(p,tol){if(p.length<3)return p;var a=p[0],b=p[p.length-1],m=0,k=0,dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;for(var i=1;i<p.length-1;i++){var d=Math.abs((p[i][0]-a[0])*dy-(p[i][1]-a[1])*dx)/n;if(d>m){m=d;k=i;}}
    if(m<tol)return [a,b];return rdp(p.slice(0,k+1),tol).slice(0,-1).concat(rdp(p.slice(k),tol));}
function poligono(M,tolRel){var c=contorno(M);if(c.length<8)return [];var L=Math.sqrt(M.area),k=0,mx=0;c.forEach(function(q,i){var d=Math.hypot(q[0]-c[0][0],q[1]-c[0][1]);if(d>mx){mx=d;k=i;}});
    var a=rdp(c.slice(0,k+1),L*(tolRel||.04)),b=rdp(c.slice(k).concat([c[0]]),L*(tolRel||.04));return a.slice(0,-1).concat(b.slice(0,-1));}
function classificar(M){var P=poligono(M,.045),A=M.area,per=0,c=poligono(M,.006);for(var i=0;i<c.length;i++){var q=c[(i+1)%c.length];per+=Math.hypot(q[0]-c[i][0],q[1]-c[i][1]);}
    var circ=per?4*Math.PI*A/(per*per):0,n=P.length,nome;
    if(circ>.85&&n>6)nome="círculo ou oval";else if(n===3)nome="triângulo";else if(n===4){var l=P.map(function(q,i){var r=P[(i+1)%4];return Math.hypot(r[0]-q[0],r[1]-q[1]);}),ang=P.map(function(q,i){var a=P[(i+3)%4],b=P[(i+1)%4],u=[a[0]-q[0],a[1]-q[1]],v=[b[0]-q[0],b[1]-q[1]];return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(u[0],u[1])*Math.hypot(v[0],v[1])))))*180/Math.PI;});
        var reto=ang.every(function(a){return Math.abs(a-90)<14;}),igual=Math.max.apply(0,l)/Math.min.apply(0,l)<1.2;nome=reto?(igual?"quadrado":"retângulo"):(igual?"losango":"quadrilátero");}
    else if(n===5)nome="pentágono";else if(n===6)nome="hexágono";else nome="polígono de "+n+" lados";
    return {poligono:P,nome:nome,lados:n,circularidade:Math.min(1,circ)};}
// ---------------------------------------------------------------- aprender um manual
function candidatos(faces){var M=raiz.dobraMotor||require("./dobra_motor.js"),pts=[],seen={};faces.forEach(function(f){f.p.forEach(function(v){var k=Math.round(v[0]*1e4)+","+Math.round(v[1]*1e4);if(!seen[k]){seen[k]=1;pts.push([v[0],v[1]]);}});});
    var b=M.caixa(faces),hull=casco(pts),cen=[0,0];pts.forEach(function(q){cen[0]+=q[0]/pts.length;cen[1]+=q[1]/pts.length;});
    var mids=hull.map(function(q,i){var r=hull[(i+1)%hull.length];return [(q[0]+r[0])/2,(q[1]+r[1])/2];}),alvos=pts.slice(0,30).concat(mids,[cen,[b.cx,b.cy]]),lista=[],chaves={};
    function add(s){var r=M.resolver(s),L=Math.hypot(r.d[0],r.d[1]);if(L<1e-6)return;var nx=-r.d[1]/L,ny=r.d[0]/L,c=nx*r.a[0]+ny*r.a[1];if(nx<0||(nx===0&&ny<0)){nx=-nx;ny=-ny;c=-c;}
        var lado=M.lado(r.mover,r.a,r.d)>=0?1:-1,k=[Math.round(nx*200),Math.round(ny*200),Math.round(c*300),lado*(nx<0?-1:1),s.camadas||"",s.tipo||""].join("|");if(chaves[k])return;chaves[k]=1;lista.push(s);}
    hull.forEach(function(A){alvos.forEach(function(B){if(Math.hypot(A[0]-B[0],A[1]-B[1])>1e-3){add({leva:[A,B]});add({leva:[A,B],camadas:"cima"});}});});
    var base=hull.concat(mids,[cen]);for(var i=0;i<base.length;i++)for(var j=i+1;j<base.length;j++){var p=base[i],q=base[j],d=[q[0]-p[0],q[1]-p[1]],n=[-d[1],d[0]],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];
        [1,-1].forEach(function(sg){add({p:p,q:q,mover:[m[0]+n[0]*sg*.01,m[1]+n[1]*sg*.01]});});}
    hull.forEach(function(A,i){var pr=hull[(i+hull.length-1)%hull.length],nx=hull[(i+1)%hull.length];[[pr,cen],[nx,cen],[pr,nx]].forEach(function(par){var u=unit([par[0][0]-A[0],par[0][1]-A[1]]),v=unit([par[1][0]-A[0],par[1][1]-A[1]]),bi=[u[0]+v[0],u[1]+v[1]];if(Math.hypot(bi[0],bi[1])<1e-6)return;
        var q=[A[0]+bi[0],A[1]+bi[1]];[par[0],par[1]].forEach(function(mv){add({p:A,q:q,mover:mv});});});});
    var out=[];lista.forEach(function(s){out.push(s);var m=Object.assign({},s);m.tipo="montanha";out.push(m);});
    // dobras não simples (Claude, 19/11): invertida por dentro e por fora na ponta que é levada (pescoço, rabo, cabeça) e a dobra pétala
    // num losango (base pássaro). Sem isto a leitura de manual não acompanhava o tsuru e marcava passos certos como "suspeitos".
    if(M.aplicarInvertida){var ponta={};hull.forEach(function(A){ponta[Math.round(A[0]*1e4)+","+Math.round(A[1]*1e4)]=1;});
        lista.forEach(function(s){if(!s.leva||!ponta[Math.round(s.leva[0][0]*1e4)+","+Math.round(s.leva[0][1]*1e4)])return;
            ["dentro","fora"].forEach(function(tp){var r=M.resolver(s),q=[r.a[0]+r.d[0],r.a[1]+r.d[1]];out.push({invertida:tp,p:r.a,q:q,mover:s.leva[0]});});});}
    if(M.petalaEstados&&hull.length===4)for(var h4=0;h4<4;h4++)out.push({petala:true,ponta:hull[h4],topo:hull[(h4+2)%4],esq:hull[(h4+3)%4],dir:hull[(h4+1)%4]});
    return out;}
// a dobra mexe em alguma coisa? (a pétala não tem linha única: confere pelos três passos dela)
function mexe(M,estado,s){try{if(s.petala){var ps=M.petalaEstados(estado,s,0);return ps.estados.length>3&&ps.passos.every(function(q,i){var m=M.dobrar(ps.estados[i],q);return m.moveis.length&&m.fixas.length;});}
    var m=M.dobrar(estado,s);return m.moveis.length>0&&m.fixas.length>0;}catch(e){return false;}}
function unit(v){var l=Math.hypot(v[0],v[1])||1;return [v[0]/l,v[1]/l];}
function casco(pts){pts=pts.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});var cr=function(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);},lo=[],hi=[],i;
    for(i=0;i<pts.length;i++){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],pts[i])<=1e-12)lo.pop();lo.push(pts[i]);}
    for(i=pts.length-1;i>=0;i--){while(hi.length>=2&&cr(hi[hi.length-2],hi[hi.length-1],pts[i])<=1e-12)hi.pop();hi.push(pts[i]);}hi.pop();lo.pop();return lo.concat(hi);}
// descreve a dobra como a pessoa vê na imagem: os pontos são girados/espelhados para a posição do desenho do manual
function descrever(s,w,h,estado,ang,esp){if(s.petala)return "Dobra pétala: as duas bordas da ponta vão até o meio e a ponta sobe.";var r=(raiz.dobraMotor||require("./dobra_motor.js")).resolver(s),tr=null;
    if(estado){var pts=[];estado.forEach(function(f){f.p.forEach(function(v){pts.push([v[0],v[1]]);});});var cx=0,cy=0;pts.forEach(function(p){cx+=p[0];cy+=p[1];});cx/=pts.length;cy/=pts.length;
        var T=function(p){var dx=(p[0]-cx)*(esp?-1:1),dy=p[1]-cy,c=Math.cos(ang||0),sn=Math.sin(ang||0);return [dx*c-dy*sn,dx*sn+dy*c];},tp=pts.map(T),x0=Math.min.apply(0,tp.map(function(q){return q[0];})),x1=Math.max.apply(0,tp.map(function(q){return q[0];})),y0=Math.min.apply(0,tp.map(function(q){return q[1];})),y1=Math.max.apply(0,tp.map(function(q){return q[1];}));
        tr=function(p){var q=T(p);return [(q[0]-x0)/Math.max(1e-6,x1-x0)*w,(q[1]-y0)/Math.max(1e-6,y1-y0)*h];};}
    var nome0=function(p){if(tr)p=tr(p);var x=p[0]/w,y=p[1]/h,v=y>.66?"de cima":y<.34?"de baixo":"do meio",hz=x<.34?"à esquerda":x>.66?"à direita":"no centro";return v+" "+hz;};
    var nome=nome0,a1=s.leva?nome(s.leva[0]):nome(s.p),a2=s.leva?nome(s.leva[1]):nome(s.q);var t=s.leva?(a1===a2?"Dobre um pedaço pequeno da ponta "+a1:"Leve o ponto "+a1+" até o ponto "+a2):(a1===a2?"Dobre na linha curta perto do ponto "+a1:"Dobre na linha entre o ponto "+a1+" e o ponto "+a2);
    if(s.invertida)t=(s.invertida==="fora"?"Dobra invertida por fora: ":"Dobra invertida por dentro: ")+t.charAt(0).toLowerCase()+t.slice(1);
    return t+(s.camadas==="cima"?", só nas camadas de cima":"")+(s.tipo==="montanha"?" (para trás)":"")+".";}
function descreverVelho(s,w,h){var r=(raiz.dobraMotor||require("./dobra_motor.js")).resolver(s),nome=function(p){var x=p[0]/w,y=p[1]/h,v=y>.66?"de cima":y<.34?"de baixo":"do meio",hz=x<.34?"à esquerda":x>.66?"à direita":"no centro";return v+" "+hz;};
    var t=s.leva?"Leve o ponto "+nome(s.leva[0])+" até o ponto "+nome(s.leva[1]):"Dobre na linha entre o ponto "+nome(s.p)+" e o ponto "+nome(s.q);
    return t+(s.camadas==="cima"?", só nas camadas de cima":"")+(s.tipo==="montanha"?" (para trás)":"")+".";}
// mascaras: lista de máscaras, uma por imagem do manual (a primeira é o papel aberto)
function aprender(mascaras,opc){opc=opc||{};var M=raiz.dobraMotor||require("./dobra_motor.js"),m0=mascaras[0],P0=pontosMascara(m0),mo0=momentos(P0),w=1,h=Math.round(Math.max(1,Math.min(1.5,mo0.along))*1000)/1000;
    if(Math.abs(h-1)<.08)h=1;if(Math.abs(h-1.414)<.08)h=1.414;var estado=M.papel(w,h),passos=[],rel=[],usaCor=mascaras.some(function(m){return m.cor;});
    // escala: se o manual mantém o mesmo tamanho de desenho, a área visível de cada imagem tem de bater com a área que a dobra deixa
    var esc=!!opc.escala,A0=m0.area,areaPapel=w*h,razoes=[];
    function penal(i,P){if(!esc)return 0;var obs=mascaras[i].area/A0,pred=P.areaReal/areaPapel;return .6*Math.abs(Math.log(Math.max(1e-3,obs)/Math.max(1e-3,pred)));}
    for(var i=1;i<mascaras.length;i++){if(opc.progresso)opc.progresso(i,mascaras.length-1,(esc?"conferindo tamanhos: ":"")+"passo "+i+" de "+(mascaras.length-1));var T=preparar(pontosMascara(mascaras[i])),cand=candidatos(estado),melhor=null;
        cand.forEach(function(s){if(!mexe(M,estado,s))return;var novo=M.passo(estado,s,passos.length+1),P=pontosFaces(novo,"cima",60),a=alinhar(T.g,T.mo,P,{cor:usaCor&&mascaras[i].cor,penalGiro:.04,penalEsp:.06,rapido:true});
            a.s-=penal(i,P);if(!melhor||a.s>melhor.a.s)melhor={s:s,a:a,novo:novo};});
        var vir=M.passo(estado,{virar:true},passos.length+1),Pv=pontosFaces(vir,"cima",60),av=alinhar(T.g,T.mo,Pv,{cor:usaCor&&mascaras[i].cor,penalGiro:.04,penalEsp:.06,rapido:true});av.s-=penal(i,Pv);
        if(!melhor||av.s>melhor.a.s+.03)melhor={s:{virar:true},a:av,novo:vir};
        if(!melhor){rel.push({passo:i,ok:false,nivel:0,texto:"Não achei nenhuma dobra possível."});break;}
        // não fechou com 1 dobra: testa todas as combinações de 2 dobras a partir das 10 melhores (o desenho pode ter pulado um passo)
        var duplo=null;if(melhor.a.s<.75&&opc.combinar!==false){var top=[];cand.forEach(function(s){if(!mexe(M,estado,s))return;var nv=M.passo(estado,s,passos.length+1),P=pontosFaces(nv,"cima",50),a=alinhar(T.g,T.mo,P,{rapido:true});top.push({s:s,nv:nv,v:a.s});});
            top.sort(function(a,b){return b.v-a.v;});top.slice(0,opc.largura||6).forEach(function(t1){candidatos(t1.nv).forEach(function(s2){if(!mexe(M,t1.nv,s2))return;var nv2=M.passo(t1.nv,s2,passos.length+2),P2=pontosFaces(nv2,"cima",60),a2=alinhar(T.g,T.mo,P2,{cor:usaCor&&mascaras[i].cor,penalGiro:.04,penalEsp:.06,rapido:true});a2.s-=penal(i,P2);
                if(!duplo||a2.s>duplo.a.s)duplo={s1:t1.s,s2:s2,a:a2,novo:nv2,meio:t1.nv};});});
            if(duplo&&duplo.a.s>melhor.a.s+.05){duplo.s1.t=descrever(duplo.s1,w,h,estado,duplo.a.ang,duplo.a.esp)+" (passo que faltou no desenho)";passos.push(duplo.s1);estado=duplo.meio;melhor={s:duplo.s2,a:duplo.a,novo:duplo.novo,faltou:duplo.s1.t};}}
        var Pm=pontosFaces(melhor.novo,"cima",60);razoes.push(Math.log(Math.max(1e-3,mascaras[i].area/A0)/Math.max(1e-3,Pm.areaReal/areaPapel)));
        var s=melhor.s,txt=s.virar?"Vire o modelo.":descrever(s,w,h,melhor.antes||estado,melhor.a.ang,melhor.a.esp),nivel=melhor.a.s;s.t=txt+(nivel<.75?" (passo incerto)":"");passos.push(s);estado=melhor.novo;
        rel.push({passo:i,ok:nivel>=.75,nivel:nivel,texto:txt,candidatos:cand.length,faltou:melhor.faltou||null});}
    // imagem final do manual: o modelo simulado tem de bater com ela (de cima, de lado ou por trás)
    var fim=null;if(opc.final){var PF=pontosMascara(opc.final),vs=[["cima",pontosFaces(estado,"cima",70)],["verso",pontosFaces(M.virar(estado),"cima",70)]];if(estado.some(function(f){return f.d3;}))vs.push(["lado",pontosFaces(estado,"lado",70)]);
        vs.forEach(function(v){var S=preparar(v[1]),a=alinhar(S.g,S.mo,PF,{});if(!fim||a.s>fim.s)fim={s:a.s,vista:v[0]};});}
    // 2ª passada: se o desenho manteve o mesmo tamanho em todas as imagens, a área visível passa a valer na escolha (pega manual embaralhado)
    if(opc.escala===undefined&&razoes.length>=2){var md=razoes.slice().sort(function(a,b){return a-b;})[razoes.length>>1],dv=razoes.map(function(r){return Math.abs(r-md);}).sort(function(a,b){return a-b;})[razoes.length>>1];
        if(dv<.07){var o2=Object.assign({},opc,{escala:true});var r2=aprender(mascaras,o2);r2.escala="mesmo tamanho em todas as imagens";return r2;}}
    var cresce=[];for(var q=1;q<mascaras.length;q++)if(mascaras[q].area>mascaras[q-1].area*1.15)cresce.push(q);
    var bons=rel.filter(function(r){return r.ok;}).length,ve=rel.length&&bons===rel.length?"coerente":bons>=rel.length*.6?"coerente em parte":"suspeito";// vista ampliada é comum em manual: o crescimento só vira aviso, não muda o veredito
    if(fim&&fim.s<.7&&ve==="coerente")ve="coerente em parte";var falt=rel.filter(function(r){return r.faltou;}).length;
    return {receita:{nome:opc.nome||"Origami aprendido",w:w,h:h,passos:passos},relatorio:rel,veredito:ve,final:fim,faltaram:falt,escala:esc?"mesmo tamanho em todas as imagens":"tamanho varia entre as imagens",cresce:cresce,
        explicacao:ve==="coerente"?"Cada imagem é o resultado de uma dobra possível da anterior: o manual faz sentido.":ve==="coerente em parte"?"Algumas imagens não saem de uma dobra simples da anterior: pode ser uma dobra que o motor ainda não faz (esmagar, afundar, puxar) ou um passo pulado.":"A maioria das imagens não sai da anterior por nenhuma dobra possível: o manual pode ser falso (gerado sem dobrar) ou usar dobras que o motor ainda não conhece."};}
function textoCresce(r){return r.cresce&&r.cresce.length?" Nas imagens "+r.cresce.map(function(i){return i+1;}).join(", ")+" o desenho ficou maior que o anterior: ou o manual aproximou a vista, ou esse passo não vem do anterior (dobrar nunca aumenta o papel).":"";}
// tamanho constante: as áreas das imagens caem sempre (dobrar nunca aumenta a área visível) e nenhuma queda passa da metade e pouco
function escalaConstante(ms){var ok=0,n=0;for(var i=1;i<ms.length;i++){var r=ms[i].area/ms[i-1].area;n++;if(r<=1.08&&r>=.42)ok++;}return n>0&&ok/n>=.6;}
// ---------------------------------------------------------------- identificar
function assinaturas(receitas,lista){var M=raiz.dobraMotor||require("./dobra_motor.js"),out=[];lista.forEach(function(k){var r=receitas[k];if(!r||!r.passos.length)return;try{var e=M.estados(r,.004),f=e[e.length-1],d3=f.some(function(x){return x.d3;});
        var pc=pontosFaces(f,"cima",70);out.push({id:k,nome:r.nome,vista:"cima",S:preparar(pc),Sw:preparar(branco(pc))});if(d3){out.push({id:k,nome:r.nome,vista:"lado",S:preparar(pontosFaces(f,"lado",70))});[[0,30],[60,30],[120,30],[0,60],[60,60],[120,60]].forEach(function(v){out.push({id:k,nome:r.nome,vista:"lado",obl:true,S:preparar(pontosFaces(f,{az:v[0],el:v[1]},70))});});} // modelo 3D: também visto de viés (de qualquer ângulo)
        else{var ult=e[e.length-1];out.push({id:k,nome:r.nome,vista:"verso",S:preparar(pontosFaces(M.virar(ult),"cima",70))});}}catch(err){}});return out;}
function identificar(Mk,assin){var P=pontosMascara(Mk),T=preparar(P),Pw=branco(P),res={};assin.forEach(function(a){var oc={cor:!!Mk.cor&&a.vista!=="lado"},s=alinhar(a.S.g,a.S.mo,P,oc).s;if(a.Sw){var sw=alinhar(a.Sw.g,a.Sw.mo,Pw,oc).s-.05;if(sw>s)s=sw;}if(!res[a.id]||s>res[a.id].s)res[a.id]={id:a.id,nome:a.nome,s:s,vista:a.vista};});
    return Object.keys(res).map(function(k){return res[k];}).sort(function(a,b){return b.s-a.s;});}
// ---------------------------------------------------------------- converter em estrutura modular
var NOMES=[["vermelho",[200,30,40]],["laranja",[240,130,30]],["amarelo",[245,210,40]],["verde",[50,160,70]],["verde-escuro",[30,90,45]],["azul",[40,90,200]],["azul-claro",[110,180,235]],["roxo",[120,60,170]],["rosa",[235,120,170]],["marrom",[120,75,40]],["preto",[25,25,25]],["cinza",[140,140,140]],["branco",[245,245,245]],["bege",[225,200,160]]];
function nomeCor(c){var m=null;NOMES.forEach(function(n){var d=(n[1][0]-c[0])*(n[1][0]-c[0])+(n[1][1]-c[1])*(n[1][1]-c[1])+(n[1][2]-c[2])*(n[1][2]-c[2]);if(!m||d<m.d)m={d:d,n:n[0]};});return m.n;}
function kmeans(cols,K){if(!cols.length)return [[200,200,200]];var cs=[];for(var i=0;i<K;i++)cs.push(cols[Math.floor((i+.5)/K*cols.length)].slice());
    for(var it=0;it<12;it++){var s=cs.map(function(){return [0,0,0,0];});cols.forEach(function(c){var k=perto(cs,c);s[k][0]+=c[0];s[k][1]+=c[1];s[k][2]+=c[2];s[k][3]++;});cs=cs.map(function(c,k){return s[k][3]?[s[k][0]/s[k][3],s[k][1]/s[k][3],s[k][2]/s[k][3]]:c;});}
    var uso=cs.map(function(){return 0;});cols.forEach(function(c){uso[perto(cs,c)]++;});return cs.filter(function(c,k){return uso[k]>cols.length*.02;});}
function perto(cs,c){var m=0,md=1e18;cs.forEach(function(q,k){var d=(q[0]-c[0])*(q[0]-c[0])+(q[1]-c[1])*(q[1]-c[1])+(q[2]-c[2])*(q[2]-c[2]);if(d<md){md=d;m=k;}});return m;}
function corEm(Mk,x,y){var k=(Math.max(0,Math.min(Mk.h-1,y))*Mk.w+Math.max(0,Math.min(Mk.w-1,x)))*4,r=Mk.rgba;return [r[k],r[k+1],r[k+2]];}
function perfil(Mk){var rows=[],top=-1,bot=-1;for(var y=0;y<Mk.h;y++){var a=-1,b=-1;for(var x=0;x<Mk.w;x++)if(Mk.m[y*Mk.w+x]){if(a<0)a=x;b=x;}rows.push(a<0?null:{a:a,b:b});if(a>=0){if(top<0)top=y;bot=y;}}
    var cx=0,n=0;rows.forEach(function(r){if(r){cx+=(r.a+r.b)/2;n++;}});return {rows:rows,top:top,bot:bot,cx:n?cx/n:Mk.w/2};}
function paleta(Mk,K){var cols=[];for(var i=0;i<Mk.w*Mk.h;i+=3)if(Mk.m[i])cols.push(corEm(Mk,i%Mk.w,(i/Mk.w)|0));return kmeans(cols,K||5);}
// tipo: "triangular" | "gomos" | "sonobe" | "mosaico"
function converter(Mk,opc){opc=opc||{};var tipo=opc.tipo||"triangular",pf=perfil(Mk),H=opc.alturaCm||20,pxCm=(pf.bot-pf.top+1)/H,pal=paleta(Mk,opc.cores||5),R={tipo:tipo,manual:[],pecas:0,cores:{},geo:[],avisos:[],paleta:pal};
    if(pf.top<0){R.avisos.push("Não achei objeto na imagem.");return R;}
    var conta=function(c){var k=nomeCor(pal[perto(pal,c)]);R.cores[k]=(R.cores[k]||0)+1;return pal[perto(pal,c)];};
    var raio=function(y){var r=pf.rows[y];return r?(r.b-r.a+1)/2/pxCm:0;};
    if(tipo==="triangular"){var fr=opc.fracao||32,esc=Math.sqrt(32/fr),pitch=1.6*esc,alt=1.3*esc,nl=Math.max(2,Math.round(H/alt)),ant=0;
        R.modulo="retângulo de 1/"+fr+" de A4 ("+(29.7/Math.sqrt(fr/2)).toFixed(1)+" × "+(21/Math.sqrt(fr/2)).toFixed(1)+" cm aprox.)";
        for(var j=0;j<nl;j++){var y=Math.round(pf.bot-(j+.5)*alt*pxCm),r=raio(y);if(r<=0){continue;}var n=Math.max(3,Math.round(2*Math.PI*r/pitch));
            var linha={fileira:j+1,modulos:n,raioCm:r,altura:(j+.5)*alt};var row=pf.rows[y]||{a:0,b:0},cs=[];
            for(var k=0;k<n;k++){var ang=(k+(j%2?.5:0))/n*2*Math.PI,s=Math.sin(ang),xx=Math.round(pf.cx+s*(row.b-row.a)/2),c=Math.cos(ang)>=0?corEm(Mk,xx,y):corEm(Mk,Math.round(pf.cx-s*(row.b-row.a)/2),y);cs.push(conta(c));
                R.geo.push({t:"tri",ang:ang,r:r,y:linha.altura,w:pitch,h:alt*1.35,cor:cs[k]});}
            R.pecas+=n;R.manual.push("Fileira "+(j+1)+": "+n+" módulos"+(j?(n>ant?" (aumente "+(n-ant)+")":n<ant?" (diminua "+(ant-n)+")":" (igual à anterior)"):" (feche em anel; é a base)")+", raio "+r.toFixed(1)+" cm.");ant=n;}
        R.manual.unshift("Dobre "+R.pecas+" módulos triangulares (origami 3D) com "+R.modulo+".","Encaixe fileira por fileira, de baixo para cima: cada módulo prende as pontas de dois módulos da fileira de baixo.");
        R.manual.push("Altura final perto de "+H+" cm. A parte de trás repete a cor média de cada fileira (a imagem só mostra a frente).");}
    else if(tipo==="gomos"){var N=opc.gomos||8,seg=40,prev=null,s=0,mold=[];R.pecas=N;
        for(var i2=0;i2<=seg;i2++){var yy=Math.round(pf.top+(pf.bot-pf.top)*i2/seg),rr=raio(yy),z=H*(1-i2/seg);if(prev){s+=Math.hypot(rr-prev.r,prev.z-z);}mold.push({s:s,w:2*Math.PI*rr/N});prev={r:rr,z:z};
            for(var g=0;g<N;g++)R.geo.push({t:"anel",y:z,r:rr,g:g,N:N});}
        R.molde=mold;R.comprimentoCm=s;R.larguraMaxCm=Math.max.apply(0,mold.map(function(q){return q.w;}));
        for(var gk=0;gk<N;gk++){var nm=nomeCor(pal[gk%pal.length]);R.cores[nm]=(R.cores[nm]||0)+1;}
        R.manual=["Imprima o molde do gomo: "+s.toFixed(1)+" cm de comprimento e "+R.larguraMaxCm.toFixed(1)+" cm na parte mais larga.","Recorte "+N+" gomos iguais (papel de seda ou sulfite colorido; alterne as cores).","Dobre cada gomo ao meio no comprimento.","Cole a metade de um gomo na metade do próximo, até fechar os "+N+": fica como um balão junino.","Reforce as pontas de cima e de baixo com um círculo de papel."];if(globalThis.REGRAS_COLA)R.manual=globalThis.REGRAS_COLA.aplicarTextos(R.manual);}
    else if(tipo==="sonobe"){var b=pf.rows.filter(function(r){return r;}),lar=Math.max.apply(0,b.map(function(r){return r.b-r.a+1;}))/pxCm,asp=H/lar,circ=Mk.area/(Math.PI*Math.pow(Math.max(H,lar)*pxCm/2,2));
        var op=[{id:"tetra",nome:"Tetraedro estrelado",m:6,k:1.25},{id:"octa",nome:"Octaedro estrelado",m:12,k:1.55},{id:"icosa",nome:"Icosaedro estrelado (kusudama)",m:30,k:2.3}],esc2=circ>.7?op[2]:circ>.5?op[1]:op[0];
        if(opc.solido)esc2=op.filter(function(o){return o.id===opc.solido;})[0]||esc2;var L=Math.max(H,lar)/esc2.k;R.pecas=esc2.m;R.solido=esc2.id;R.ladoFolhaCm=L;
        for(var sk=0;sk<esc2.m;sk++){var nm2=nomeCor(pal[sk%Math.min(3,pal.length)]);R.cores[nm2]=(R.cores[nm2]||0)+1;}
        R.manual=["Forma mais próxima do objeto: "+esc2.nome+" (proporção altura/largura "+asp.toFixed(2)+", arredondamento "+Math.min(1,circ).toFixed(2)+").","Corte "+esc2.m+" quadrados de "+L.toFixed(1)+" cm (estimativa para ter "+Math.max(H,lar).toFixed(0)+" cm de diâmetro).","Dobre "+esc2.m+" módulos Sonobe (passo a passo na aba Dobras, modelo Módulo Sonobe).","Monte na aba Modulares escolhendo "+esc2.nome+": ela mostra a ordem de encaixe peça por peça."];
        if(Math.abs(asp-1)>.45)R.avisos.push("O objeto é bem mais "+(asp>1?"alto":"largo")+" que um poliedro: o Sonobe só aproxima o volume, não o contorno.");}
    else{var cols=opc.colunas||24,cel=(Mk.w)/cols,linhas=Math.max(1,Math.round((pf.bot-pf.top+1)/cel)),x0=0,mod=H/linhas;
        for(var lj=0;lj<linhas;lj++)for(var ci=0;ci<cols;ci++){var px=Math.floor((ci+.5)*cel),py=Math.floor(pf.top+(lj+.5)*cel);if(py>=Mk.h||!Mk.m[py*Mk.w+px])continue;var cc=conta(corEm(Mk,px,py));R.pecas++;R.geo.push({t:"quad",i:ci,j:lj,cor:cc});}
        R.colunas=cols;R.linhas=linhas;R.ladoModuloCm=mod;R.manual=["Mosaico de "+R.pecas+" módulos quadrados ("+cols+" colunas × "+linhas+" fileiras), cada um com "+mod.toFixed(1)+" cm de lado depois de dobrado.","Dobre cada módulo como uma base preliminar achatada (aba Dobras: Base preliminar) ou um quadrado simples.","Monte fileira por fileira, de cima para baixo, colando cada módulo no vizinho conforme o mapa de cores."];}
    R.manual.push("Cores: "+Object.keys(R.cores).map(function(k){return k+" "+R.cores[k];}).join(", ")+".");return R;}
// ---------------------------------------------------------------- imagem -> pop-up (regiões de cor viram peças coladas em dois suportes)
function regioesCor(Mk,K){var pal=paleta(Mk,K||5),w=Mk.w,h=Mk.h,lab=new Int16Array(w*h).fill(-1);for(var i=0;i<w*h;i++)if(Mk.m[i])lab[i]=perto(pal,corEm(Mk,i%w,(i/w)|0));
    var out=[];pal.forEach(function(c,k){var mm=new Uint8Array(w*h),n=0;for(var i=0;i<w*h;i++)if(lab[i]===k){mm[i]=1;n++;}if(n<Mk.area*.03)return;
        // cada pedaço grande dessa cor vira uma forma (uma listra pode cortar a mesma cor em dois)
        var tmp=new Uint8Array(w*h);for(i=0;i<w*h;i++)tmp[i]=mm[i]?0:9;for(i=0;i<w*h;i++)if(tmp[i]===0){var comp=vizinhos(tmp,w,h,i,5);if(comp.length<Mk.area*.03)continue;
            var m2=new Uint8Array(w*h);comp.forEach(function(q){m2[q]=1;});var M2={m:m2,w:w,h:h,area:comp.length,rgba:Mk.rgba},x0=w,x1=0,y0=h,y1=0;comp.forEach(function(q){var x=q%w,y=(q/w)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);});
            out.push({cor:c,nome:nomeCor(c),M:M2,x0:x0,x1:x1,y0:y0,y1:y1,area:comp.length,poli:poligono(M2,.02)});}});
    return out.sort(function(a,b){return b.area-a.area;});}
// ---------------------------------------------------------------- ordem de leitura dos quadros
// Manuais não seguem sempre "linhas da esquerda para a direita": há páginas da direita para a esquerda, em colunas de cima para baixo,
// em zigue-zague. Testa as leituras possíveis e fica a que faz mais sentido como dobradura:
// começa no papel aberto, cada passo parece com o anterior (a forma muda pouco a cada dobra) e a área do papel não cresce.
function ordemLeitura(R,Ms){var n=R.length;if(n<2)return {ordem:R.map(function(_,i){return i;}),nome:"um quadro só",nota:0};
    var cx=R.map(function(r){return r.x+r.w/2;}),cy=R.map(function(r){return r.y+r.h/2;});
    function grupos(eixo){var idx=R.map(function(_,i){return i;}).sort(function(a,b){return eixo==="y"?cy[a]-cy[b]:cx[a]-cx[b];}),G=[];
        idx.forEach(function(i){var g=G[G.length-1],lo=eixo==="y"?R[i].y:R[i].x,hi=lo+(eixo==="y"?R[i].h:R[i].w);if(g&&lo<g.hi-Math.min(g.tam,hi-lo)*.35){g.m.push(i);g.hi=Math.max(g.hi,hi);g.tam=Math.min(g.tam,hi-lo);}else G.push({m:[i],hi:hi,tam:hi-lo});});return G.map(function(g){return g.m;});}
    var L=grupos("y"),C=grupos("x"),cand=[],add=function(nome,o){if(o.length===n&&!cand.some(function(c){return c.ordem.join()===o.join();}))cand.push({nome:nome,ordem:o});};
    var porX=function(a,b){return cx[a]-cx[b];},porY=function(a,b){return cy[a]-cy[b];};
    add("em linhas, da esquerda para a direita",[].concat.apply([],L.map(function(g){return g.slice().sort(porX);})));
    add("em linhas, da direita para a esquerda",[].concat.apply([],L.map(function(g){return g.slice().sort(porX).reverse();})));
    add("em colunas, de cima para baixo (esquerda primeiro)",[].concat.apply([],C.map(function(g){return g.slice().sort(porY);})));
    add("em colunas, de cima para baixo (direita primeiro)",[].concat.apply([],C.slice().reverse().map(function(g){return g.slice().sort(porY);})));
    add("em zigue-zague (linha sim, linha não ao contrário)",[].concat.apply([],L.map(function(g,k){var o=g.slice().sort(porX);return k%2?o.reverse():o;})));
    add("em zigue-zague começando pela direita",[].concat.apply([],L.map(function(g,k){var o=g.slice().sort(porX);return k%2?o:o.reverse();})));
    cand.slice().forEach(function(c){add(c.nome+", de trás para a frente",c.ordem.slice().reverse());});
    var P=Ms.map(function(M){return M&&M.area?pontosMascara(M,1500):null;}),S=P.map(function(q){return q?preparar(q):null;}),cache={},papel=Ms.map(function(M){try{return M&&M.area&&/quadrado|losango|retângulo/.test(classificar(M).nome);}catch(e){return false;}});
    function sim(a,b){var k=a+"-"+b;if(cache[k]==null){cache[k]=S[a]&&P[b]?alinhar(S[a].g,S[a].mo,P[b],{rapido:true}).s:0;}return cache[k];}
    // complexidade: linhas de vinco e camadas desenhadas dentro do papel (pixels escuros) aumentam a cada dobra; o papel aberto não tem nenhuma
    var comp=Ms.map(function(M){if(!M||!M.area||!M.rgba)return 0;var d=0,R0=M.rgba;for(var i=0;i<M.w*M.h;i++)if(M.m[i]){var l=.299*R0[4*i]+.587*R0[4*i+1]+.114*R0[4*i+2];if(l<90)d++;}return d/Math.sqrt(M.area);});
    // pista da diagramação: a linha (ou coluna) que sobra incompleta mostra o sentido da leitura.
    // Linhas da esquerda para a direita: a última linha fica encostada à esquerda; da direita para a esquerda: à direita;
    // em colunas: a coluna incompleta é a última (à direita, ou à esquerda se começa pela direita) e fica com os quadros em cima.
    var pistaNome=null;(function(){var tamL=L.map(function(g){return g.length;}),tamC=C.map(function(g){return g.length;}),mxL=Math.max.apply(0,tamL),mxC=Math.max.apply(0,tamC);
        var incL=tamL.filter(function(t){return t<mxL;}).length,incC=tamC.filter(function(t){return t<mxC;}).length,x0=Math.min.apply(0,R.map(function(r){return r.x;})),x1=Math.max.apply(0,R.map(function(r){return r.x+r.w;}));
        if(incL===1&&tamL[tamL.length-1]<mxL&&L.length>1){ /* as duas leituras podem caber; linhas é a mais comum nos manuais */var u=L[L.length-1],ux0=Math.min.apply(0,u.map(function(i){return R[i].x;})),ux1=Math.max.apply(0,u.map(function(i){return R[i].x+R[i].w;})),esq=ux0-x0<x1-ux1;
            var impar=(L.length-1)%2===1;pistaNome=esq?(impar?["em linhas, da esquerda para a direita","em zigue-zague começando pela direita"]:["em linhas, da esquerda para a direita","em zigue-zague (linha sim, linha não ao contrário)"]):(impar?["em linhas, da direita para a esquerda","em zigue-zague (linha sim, linha não ao contrário)"]:["em linhas, da direita para a esquerda","em zigue-zague começando pela direita"]);}
        else if(incC===1&&C.length>1){if(tamC[C.length-1]<mxC)pistaNome=["em colunas, de cima para baixo (esquerda primeiro)"];else if(tamC[0]<mxC)pistaNome=["em colunas, de cima para baixo (direita primeiro)"];}})();
    function pista(nome){if(!pistaNome)return 0;return pistaNome.indexOf(nome)===0?.35:pistaNome.indexOf(nome)>0?.2:0;}
    cand.forEach(function(c){var o=c.ordem,t=0,ar=0,cr=0;for(var i=1;i<n;i++){t+=sim(o[i-1],o[i]);var A0=Ms[o[i-1]]&&Ms[o[i-1]].area,A1=Ms[o[i]]&&Ms[o[i]].area;if(A0&&A1&&A1/A0<=1.08)ar++;if(comp[o[i]]>=comp[o[i-1]]*.95-.05)cr++;}
        var ip=o.findIndex?o.findIndex(function(i){return papel[i];}):-1,cedo=ip>=0?1-ip/n:0;
        c.nota=t/(n-1)+.25*cedo+.1*ar/(n-1)+.3*cr/(n-1)+pista(c.nome)-(/trás/.test(c.nome)?.02:0)-(/zigue/.test(c.nome)?.015:0)-(/direita primeiro|direita para a esquerda|pela direita/.test(c.nome)?.005:0);});
    cand.sort(function(a,b){return b.nota-a.nota;});var r=Object.assign({},cand[0]);r.candidatos=cand;return r;}
// decide a ordem pela própria dobradura: lê o manual em cada uma das leituras mais prováveis e fica a que o motor consegue dobrar de verdade
function aprenderEmOrdens(mascaras,ordens,opc){var melhor=null;ordens.forEach(function(o,k){var ms=o.map(function(i){return mascaras[i];}),r=aprender(ms,Object.assign({},opc,{progresso:opc&&opc.progresso?function(i,n,t){opc.progresso(i,n,"leitura "+(k+1)+" de "+ordens.length+": "+t);}:null}));
        var nota=r.relatorio.length?r.relatorio.reduce(function(s,x){return s+x.nivel;},0)/r.relatorio.length+.15*r.relatorio.filter(function(x){return x.ok;}).length/r.relatorio.length:0;r.notaOrdem=nota;r.ordemIdx=k;r.ordem=o;if(!melhor||nota>melhor.notaOrdem+1e-9)melhor=r;});
    melhor.ordensTestadas=ordens.length;return melhor;}
var API={mascaraSemMoldura:mascaraSemMoldura,ordemLeitura:ordemLeitura,aprenderEmOrdens:aprenderEmOrdens,inclinacao:inclinacao,mascara:mascara,pontosMascara:pontosMascara,pontosFaces:pontosFaces,preparar:preparar,branco:branco,alinhar:alinhar,comparar:comparar,canon:canon,momentos:momentos,
    contorno:contorno,poligono:poligono,classificar:classificar,candidatos:candidatos,aprender:aprender,paineis:paineis,textoCresce:textoCresce,assinaturas:assinaturas,identificar:identificar,perfil:perfil,converter:converter,paleta:paleta,nomeCor:nomeCor,regioesCor:regioesCor,G:G};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else raiz.visaoOrigami=API;
}(typeof window!=="undefined"?window:this));
