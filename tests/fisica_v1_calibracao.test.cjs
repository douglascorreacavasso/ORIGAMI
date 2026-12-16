function run(P){let checked=0,failed=0,groups={};const ck=(k,ok)=>{checked++;groups[k]??={passed:0,failed:0};groups[k][ok?'passed':'failed']++;if(!ok)failed++;};const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(Math.abs(a),Math.abs(b),1e-15);
const profile=(h,t)=>({espessura_m:.0001+h*1e-7+t*1e-8,E_MD_Pa:4e9-h*1e7-t*1e6,E_CD_Pa:2e9-h*1e7-t*1e6,G_MDCD_Pa:8e8-h*1e6-t*1e5,crushLimit_Pa:2e6-h*1e4-t*100});
const rh_percent=[30,80],temperature_C=[10,40],grid=rh_percent.map(h=>temperature_C.map(t=>profile(h,t))),data={rh_percent,temperature_C,grid};
for(let i=0;i<2000;i++){const rh=30+(i%101)/100*50,temperature=10+(i%91)/90*30,r=P.environment(data,{rh,temperature}),ref=profile(rh,temperature);ck('bilinear',r.status==='interpolated'&&Object.keys(ref).every(k=>near(ref[k],r.properties[k])));
 const pressure_Pa=i*100,initialThickness_m=.0002,points=[{pressure_Pa:0,compressiveStrain:0},{pressure_Pa:1e5,compressiveStrain:.1},{pressure_Pa:2e5,compressiveStrain:.3}],q=P.compression({pressure_Pa,initialThickness_m,points}),e=pressure_Pa<=1e5?pressure_Pa/1e6:.1+(pressure_Pa-1e5)/5e5;ck('loading_curve',near(q.strain,e)&&near(q.thickness_m,initialThickness_m*(1-e)));}
ck('outside_environment',P.environment(data,{rh:90,temperature:20}).properties===null);
ck('outside_pressure',P.compression({initialThickness_m:.0001,pressure_Pa:2,points:[{pressure_Pa:0,compressiveStrain:0},{pressure_Pa:1,compressiveStrain:.1}]}).thickness_m===null);
let bad=false;try{P.environment({...data,grid:[]},{rh:50,temperature:20})}catch{bad=true}ck('incomplete_grid',bad);
return {checked,failed,groups};}
const r=run(require('../js/fisica_calibracao_v1.js'));console.log(JSON.stringify(r));if(r.failed)process.exitCode=1;
