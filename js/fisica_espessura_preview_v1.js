/* R16: orthographic diagnostic renderer, not a physical contact engine. */
(function(root){'use strict';
function draw(canvas,data,yaw_deg=25,pitch_deg=30){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,rad=Math.PI/180,a=yaw_deg*rad,b=pitch_deg*rad;
 if(!ctx||!Number.isFinite(a)||!Number.isFinite(b))throw Error('invalid preview');
 const c=Math.cos(a),s=Math.sin(a),d=Math.cos(b),e=Math.sin(b),rot=data.vertices.map(([x,y,z])=>{const X=c*x-s*y,Y=s*x+c*y;return [X,d*Y-e*z,e*Y+d*z];});
 const min=[0,1].map(k=>rot.reduce((m,p)=>Math.min(m,p[k]),Infinity)),max=[0,1].map(k=>rot.reduce((m,p)=>Math.max(m,p[k]),-Infinity)),scale=Math.min((w-64)/Math.max(max[0]-min[0],1e-9),(h-64)/Math.max(max[1]-min[1],1e-9));
 const p=rot.map(v=>[w/2+(v[0]-(min[0]+max[0])/2)*scale,h/2-(v[1]-(min[1]+max[1])/2)*scale,v[2]]);
 ctx.fillStyle='#101923';ctx.fillRect(0,0,w,h);
 const faces=data.triangles.map((f,i)=>({f,i,depth:f.reduce((z,j)=>z+p[j][2]/3,0)})).sort((a,b)=>a.depth-b.depth);
 const maximum=data.prisms.reduce((m,v)=>Math.max(m,v.thickness_m),0);
 for(const {f,i} of faces){const thick=data.prisms[Math.floor(i/8)].thickness_m/maximum;ctx.beginPath();ctx.moveTo(p[f[0]][0],p[f[0]][1]);for(const j of f.slice(1))ctx.lineTo(p[j][0],p[j][1]);ctx.closePath();ctx.fillStyle='hsl('+Math.round(25+150*thick)+' 55% '+(i%8<2?54:34)+'%)';ctx.fill();ctx.strokeStyle='#b4e5ed';ctx.lineWidth=.7;ctx.stroke();}
 return {trianglesDrawn:faces.length};
}
const api={draw};if(typeof module==='object'&&module.exports)module.exports=api;else root.fisicaEspessuraPreviewV1=api;
})(typeof window!=='undefined'?window:this);
