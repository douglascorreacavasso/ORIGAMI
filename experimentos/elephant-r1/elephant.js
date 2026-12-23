(function(root,f){if(typeof module==='object')module.exports=f();else root.ElephantR1=f()})(this,function(){
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/len(a));const colors=['#b8ada0','#c7b9aa','#827b72','#ebe1ca'];
function make(){let V=[],F=[],parts=[];function tube(name,center,rad,c=colors[0],n=6){let first=V.length,fs=F.length;center.forEach((o,j)=>{const t=unit(sub(center[Math.min(j+1,center.length-1)],center[Math.max(0,j-1)])),b=unit(cross(t,Math.abs(t[2])>.95?[0,1,0]:[0,0,1])),d=cross(t,b);for(let k=0;k<n;k++){let a=(k+.5)*2*Math.PI/n;V.push(add(o,add(mul(b,rad[j][0]*Math.cos(a)),mul(d,rad[j][1]*Math.sin(a)))))}if(j)for(let k=0;k<n;k++){let a=first+(j-1)*n+k,b=first+(j-1)*n+(k+1)%n,c=first+j*n+k,d=first+j*n+(k+1)%n;F.push([a,b,c],[b,d,c])}});let a=V.length,tail=first+(center.length-1)*n;V.push(center[0],center[center.length-1]);for(let k=0;k<n;k++)F.push([a,first+(k+1)%n,first+k],[a+1,tail+k,tail+(k+1)%n]);parts.push({name,color:c,start:fs,end:F.length})}
tube('trunk body',[[-40,65,0],[-16,69,0],[25,66,0],[55,65,0]],[[22,22],[30,30],[28,28],[18,20]]);
tube('head',[[-73,77,0],[-58,79,0],[-40,70,0]],[[13,14],[23,22],[18,17]],colors[1]);
tube('trunk curled',[[-68,68,0],[-84,57,0],[-99,58,0],[-109,71,0],[-108,88,0],[-115,97,0]],[[10,10],[8,8],[6,6],[5,5],[4,4],[3,3]],colors[1]);
tube('tail',[[56,64,0],[68,48,0],[70,35,0]],[[4,4],[2,2],[1,1]],colors[2],5);
for(const s of [-1,1]){
 tube('ear '+s,[[-56,72,s*16],[-43,68,s*33],[-34,58,s*48]],[[21,6],[26,7],[17,1]],colors[1],6);
 tube('front leg '+s,[[-34,52,s*18],[-35,30,s*19],[-38,7,s*20],[-41,2,s*20]],[[13,12],[10,10],[8,9],[10,10]],colors[2]);
 tube('rear leg '+s,[[40,47,s*19],[39,29,s*20],[34,7,s*20],[33,2,s*20]],[[14,13],[11,11],[8,9],[10,10]],colors[0]);
 tube('tusk '+s,[[-66,64,s*11],[-84,54,s*13],[-103,57,s*14]],[[3,3],[2,2],[.35,.35]],colors[3],5)
}
const min=[0,1,2].map(i=>Math.min(...V.map(v=>v[i]))),max=[0,1,2].map(i=>Math.max(...V.map(v=>v[i]))),target=[180,120,100];V=V.map(v=>v.map((x,i)=>(x-min[i])/(max[i]-min[i])*target[i]-(i===1?0:target[i]/2)));return {V,F,parts,source:'Authored model inferred visually; dimensions are mockup target, not measured real origami.'}}
function audit(m,base){let b=[0,1,2].map(i=>Math.max(...m.V.map(v=>v[i]))-Math.min(...m.V.map(v=>v[i]))),area=0,err=0,mn=Infinity;for(const f of m.F){let [a,b,c]=f.map(i=>m.V[i]),x=len(sub(b,a)),y=len(sub(c,a)),z=len(sub(c,b)),p=(x*x+y*y-z*z)/(2*x),q=Math.sqrt(Math.max(0,y*y-p*p));err=Math.max(err,Math.abs(y-Math.hypot(p,q)),Math.abs(z-Math.hypot(p-x,q)));let ar=len(cross(sub(b,a),sub(c,a)))/2;area+=ar;mn=Math.min(mn,ar)}return {boundsMM:b,vertices:m.V.length,triangles:m.F.length,components:m.parts.length,totalFaceAreaMM2:area,minArea:mn,triangleFlattenMaxErrorMM:err,topology:base.audit(m),physical:'Not validated; closed disconnected components, seams and intersections untested. Impact forces and stress from screenshot are mockup values; no material calibration.'}}
function obj(m){return ['# candidate elephant; no single-sheet crease validation',...m.V.map(v=>'v '+v.join(' ')),...m.F.map(f=>'f '+f.map(i=>i+1).join(' '))].join('\n')}
return {make,audit,obj};
});