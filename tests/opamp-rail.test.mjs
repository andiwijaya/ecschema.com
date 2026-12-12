import test from 'node:test';
import assert from 'node:assert/strict';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';
import { importCircuit, exportCircuit, erase } from '../lab-assets/model.mjs';

function model(slug='opamp-inverting'){
 const c=templateCircuit(slug);
 for(const p of c.components)if(p.type==='opamp')p.opampModel='rail';
 return importCircuit(exportCircuit(c));
}
function ledger(r) {
 let input=0, output=0;
 for(const [id,part] of r.parts) {
   const power=id.startsWith('U')?part.dissipation:part.power;
   assert.ok(Number.isFinite(power),id+': missing power');
   if(power<0)input-=power;else output+=power;
 }
 assert.ok(Math.abs(input-output)<Math.max(1e-8,input*.01),JSON.stringify({input,output}));
 return {input,output};
}
test('powered op-amps source real rail current and conserve power at four load settings', () => {
 const c=model();
 for(const R of [10000,1000,100,50]){
   c.components.find(p=>p.id==='R5').ohms=R;
   const result=solve(c), u=result.parts.get('U2');
   assert.equal(result.warnings.some(x=>x.code==='opamp-limit'),R<=100);
   assert.equal(u.currentLimited,R<=100);
   assert.ok(u.current<=.0400001 && u.dissipation>0);
   assert.ok(Math.abs(-result.parts.get('B1').current-u.current-.0026)<1e-6);
   if(R>=1000)assert.ok(Math.abs(6-u.voltage)<.002);
   ledger(result);
 }
 assert.equal(solve(templateCircuit('opamp-inverting')).parts.get('U2').supplyPower,undefined);
});
test('one full cycle conserves energy with finite bandwidth and the intended feedback gain',()=>{
 for(const [slug,gain] of [['opamp-inverting',2],['opamp-non-inverting',3]]){
   const c=model(slug),run=new TransientRun();
   run.synchronize(c);
   let input=0,output=0,trace=[];
   for(let n=1;n<=100;n++){
     const {result,advanced}=run.advance(c,1);
     assert.ok(advanced,JSON.stringify(result.warnings));
     const pair=ledger(result);
     input+=pair.input*.001; output+=pair.output*.001;
     trace.push(result.parts.get('U2').voltage);
   }
   assert.ok(Math.abs(input-output)<.01*input);
   assert.ok(Math.abs(Math.max(...trace)-Math.min(...trace)-gain)<.025,slug);
 }
});
test('an unloaded follower draws idle current and losing its supply reports a diagnostic',()=>{
 const c=model('opamp-voltage-follower');
 const u=c.components.find(p=>p.type==='opamp');
 for(const p of [...c.components])if(p.type==='resistor')erase(c,'component',p.id);
 const r=solve(c);
 assert.ok(Math.abs(r.parts.get(u.id).supplyCurrent-.001)<1e-5,JSON.stringify(r.parts.get(u.id)));
 c.wires=c.wires.filter(w=>![w.a,w.b].includes(u.id+':high'));
 const failed=solve(c);assert.ok(failed.warnings.some(x=>x.code==='ic-supply'));
 assert.equal(failed.parts.get(u.id).supplyCurrent,undefined);
});
