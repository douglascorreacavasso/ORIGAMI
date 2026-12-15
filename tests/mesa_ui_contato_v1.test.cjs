'use strict';
function run(UI,engine){
 const check=(a,b)=>{if(!a)throw Error(b);};
 const doc={createElement:tag=>({tag,textContent:'',children:[],disabled:false,append(...n){this.children.push(...n);},replaceChildren(...n){this.children=n;},setAttribute(){}})};
 let host=doc.createElement('section'),mesh={V:[[0,0,0],[1,0,0],[0,1,0],[0,0,0],[1,0,0],[0,1,0]],F:[[0,1,2],[3,4,5]]},focus=[],exports=[];
 let ctrl=UI.attach(host,{getMesh:()=>mesh,focusFace:i=>focus.push(i),download:(...a)=>exports.push(a),engine,doc});
 const [,,run,exp,out,list]=host.children;let checks=0;
 check(exp.disabled,'initial export disabled');checks++;
 run.onclick();check(!exp.disabled&&out.textContent.includes('1 sinais'),'contact shown');checks++;
 check(list.children.length===1,'face links');checks++;
 list.children[0].children[1].onclick();check(focus[0]===0,'focus');checks++;
 exp.onclick();check(JSON.parse(exports[0][1]).total===1,'export');checks++;
 ctrl.invalidate();exp.onclick();check(exp.disabled&&exports.length===1&&list.children.length===0,'stale cleared');checks++;
 mesh.V[3][2]=mesh.V[4][2]=mesh.V[5][2]=1;run.onclick();check(out.textContent.includes('Nenhuma proximidade')&&!exp.disabled,'new pose');checks++;
 mesh=null;run.onclick();check(exp.disabled&&!run.disabled&&out.textContent.includes('interrompida'),'error recovery');checks++;
 return checks;
}
module.exports=run;
if(typeof require==='function'&&require.main===module)console.log('Controles de interface simulados:',run(require('../js/mesa_ui_contato_v1'),require('../js/mascaras_contato_v1')));
