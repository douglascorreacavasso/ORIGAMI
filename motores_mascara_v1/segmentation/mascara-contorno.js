/* ORIGAMI: deterministic editable silhouette; manual review required. */
(function (root, factory) {
  if (typeof module==='object' && module.exports) module.exports=factory();
  else root.OrigamiMaskSegmentV1=root.OrigamiMaskSegmentation=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const med = a => a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
  function extract(image, options={}){
    const {width:w,height:h,data:d}=image;
    if(!Number.isInteger(w)||!Number.isInteger(h)||w<3||h<3||w*h>4194304||!d||d.length!==w*h*4) throw new RangeError('ImageData: dimensões inválidas (limite 4 MP).');
    const n=w*h, bw=w+1, samples=[];
    const stride=Math.max(1,Math.floor((w+h)/512));
    const add=i=>samples.push(i);
    for(let x=0;x<w;x+=stride){add(x);add(x+w*(h-1));}
    for(let y=0;y<h;y+=stride){add(y*w);add(y*w+w-1);}
    const supplied=options.foregroundMask;
    if(supplied&&supplied.length!==n) throw new RangeError('foregroundMask deve ter largura × altura.');
    const alpha=samples.filter(i=>d[i*4+3]<32).length/samples.length;
    const bg=[0,1,2].map(c=>med(samples.map(i=>d[i*4+c])));
    const dist=i=>{const j=i*4;return Math.sqrt(((d[j]-bg[0])**2+(d[j+1]-bg[1])**2+(d[j+2]-bg[2])**2)/3);};
    const variation=med(samples.map(dist));
    const threshold=options.threshold==null?Math.max(23,Math.min(75,variation*2.8+11)):options.threshold;
    if(!Number.isFinite(threshold)||threshold<1||threshold>255) throw new RangeError('threshold fora de 1..255.');
    const source=supplied?'provided-binary':alpha>.55?'alpha':'border-color';
    const bits=new Uint8Array(n);
    let fg=0;
    for(let i=0;i<n;i++){bits[i]=supplied?Number(Boolean(supplied[i])):Number(d[4*i+3]>=32&&(source==='alpha'||dist(i)>=threshold));fg+=bits[i];}
    // Componentes de 4 conexões. Fundo não preenchido: furos reais permanecem vazios.
    const seen=new Uint8Array(n), q=new Int32Array(n);
    const components=[];let kept=0,edgePixels=0;
    const minArea=options.minArea??Math.max(4,Math.floor(n*.001));
    if(!Number.isInteger(minArea)||minArea<1||minArea>n)throw new RangeError('minArea inválido.');
    for(let i=0;i<n;i++){
      if(!bits[i]||seen[i])continue;
      let head=0,end=1,touches=0; q[0]=i;seen[i]=1;
      while(head<end){
        const j=q[head++],x=j%w,y=Math.floor(j/w);
        if(x===0||x===w-1||y===0||y===h-1)touches++;
        const put=k=>{if(bits[k]&&!seen[k]){q[end++]=k;seen[k]=1;}};
        if(x>0)put(j-1);if(x<w-1)put(j+1);if(y>0)put(j-w);if(y<h-1)put(j+w);
      }
      if(end<minArea){for(let k=0;k<end;k++)bits[q[k]]=0;continue;}
      kept+=end;edgePixels+=touches;components.push(end);
    }
    // Lados orientados do raster: com Y para baixo, exteriores têm área positiva.
    // A prioridade de virar à direita evita unir regiões com contato só diagonal.
    const out=new Map(), es=[];
    const edge=(a,b,k)=>{const j=es.length;if(j>=300000)throw new RangeError('Contorno muito fragmentado: reduza a imagem ou recorte o fundo.');es.push([a,b,k]);const s=out.get(a);if(s)s.push(j);else out.set(a,[j]);};
    for(let i=0;i<n;i++){
      if(!bits[i])continue;
      const x=i%w,y=Math.floor(i/w),a=y*bw+x;
      if(y===0||!bits[i-w])edge(a,a+1,0);
      if(x===w-1||!bits[i+1])edge(a+1,a+1+bw,1);
      if(y===h-1||!bits[i+w])edge(a+1+bw,a+bw,2);
      if(x===0||!bits[i-1])edge(a+bw,a,3);
    }
    const used=new Uint8Array(es.length), rings=[], priority=[1,0,3,2];
    let unresolved=0;
    for(let i=0;i<es.length;i++){
      if(used[i])continue;
      const start=es[i][0], pts=[];let j=i,closed=false;
      while(j>=0&&!used[j]){
        used[j]=1;const [a,b,k]=es[j];pts.push([a%bw,Math.floor(a/bw)]);
        if(b===start){closed=true;break;}
        const next=out.get(b)||[];
        j=-1;for(const turn of priority){const f=next.find(t=>!used[t]&&(es[t][2]-k+4)%4===turn);if(f!==undefined){j=f;break;}}
      }
      if(!closed){unresolved++;continue;}
      const simp=pts.filter((v,k)=>{const a=pts[(k+pts.length-1)%pts.length],b=pts[(k+1)%pts.length];return (v[0]-a[0])*(b[1]-v[1])!==(v[1]-a[1])*(b[0]-v[0]);});
      const area=simp.reduce((s,p,k)=>{const b=simp[(k+1)%simp.length];return s+p[0]*b[1]-p[1]*b[0];},0)/2;
      if(simp.length>=3&&area)rings.push({area,points:simp});
    }
    rings.sort((a,b)=>Math.abs(b.area)-Math.abs(a.area));
    const nodes=[],edges=[],contours=[];
    for(const [k,r] of rings.entries()){
      const id='contorno-'+(k+1), hole=r.area<0, ids=[];
      for(const [j,p] of r.points.entries()){
        const name=id+'-n'+(j+1);ids.push(name);nodes.push({id:name,x:p[0]/w,y:p[1]/h,xPx:p[0],yPx:p[1],contour:id,editable:true});
      }
      ids.forEach((a,j)=>edges.push({id:id+'-e'+(j+1),a,b:ids[(j+1)%ids.length],kind:'contorno-candidato',contour:id}));
      contours.push({id,kind:hole?'furo':'externo',signedAreaPx:r.area,nodes:ids});
    }
    const flags=['Não certifica vincos, materiais, escala física, identidade semântica ou geometria 3D por uma vista.'];
    const coverage=kept/n, borderShare=edgePixels/Math.max(1,2*w+2*h-4);
    let score=source==='border-color'?.68:.85;
    const holes=contours.filter(c=>c.kind==='furo').length;
    if(source==='border-color')flags.push('Sombras, cabelo e roupas podem se unir à silhueta; furos são apenas candidatos.');
    if(holes>12){flags.push('Muitas ilhas internas: textura ou sombra pode estar sendo confundida com furo.');score-=.18;}
    if(!kept){flags.push('Nenhum primeiro plano distinguível.');score=0;}
    if(coverage>.90||coverage<.015){flags.push('Cobertura extrema; inspecione enquadramento e contraste.');score-=.35;}
    if(borderShare>.04){flags.push('Primeiro plano toca a borda; provável recorte ou fundo confundido.');score-=.3;}
    if(source==='border-color'&&variation>18){flags.push('Fundo heterogêneo; prefira recorte manual ou fundo transparente.');score-=.25;}
    if(components.length>4){flags.push('Muitos fragmentos desconexos; revise olhos, ornamentos e fundo.');score-=.15;}
    if(unresolved){flags.push('Contorno ambíguo interrompido.');score-=.3;}
    return {schema:'origami-mask-graph/1',width:w,height:h,source,mask:bits,nodes,edges,contours,
      confidence:{kind:'heuristica-nao-calibrada',score:Math.max(0,Math.min(1,+score.toFixed(2))),manualReview:true},
      diagnostics:{coverage,borderShare,components:components.length,componentPixels:components,foregroundBeforeFilter:fg,
        backgroundRGB:bg,backgroundVariation:variation,threshold,unresolved},limits:flags};
  }
  function segmentar(image, opts) {
    const r=extract(image,opts), index=new Map(r.nodes.map(n=>[n.id,n]));
    return {...r,contornos:r.contours.map(c=>({id:c.id,tipo:c.kind,pontos:c.nodes.map(id=>{const n=index.get(id);return [n.xPx,n.yPx];})})),
      confianca:r.confidence.score,avisos:r.limits};
  }
  return {extract,segmentar};
});
