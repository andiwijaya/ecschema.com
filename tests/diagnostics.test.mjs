import {test} from 'node:test';
import assert from 'node:assert/strict';
import {audioCases,audioCircuit,injectFault,captureSignal,beginCase,storeEvidence,diagnose,repair,verifyCase,resumeCase} from '../lab-assets/diagnostics.mjs';
import {templateCircuit} from '../lab-assets/templates.mjs';

for (const def of audioCases) test('evidence chain and independent controls · '+def.id,()=>{
  let session=beginCase(def.id,'exam');
  const bad=captureSignal(audioCircuit(def,false,'id'),{pin:def.pin});
  const good=captureSignal(audioCircuit(def,true),{pin:def.pin});
  console.log(def.id,bad.value,good.value);
  assert.ok(Math.abs(bad.value-def.bad)<.002);
  assert.ok(Math.abs(good.value-def.good)<.002);
  assert.equal(diagnose(session,def.fault,null),'hypothesis');
  session.hypothesis=def.fault;
  assert.equal(diagnose(session,def.fault,null),'stale');
  for(const [patch,reason] of [[{pin:'G1:g'},'point'],[{ref:def.pin},'point'],[{mode:'dc'},'mode'],[{powered:false},'power'],[{sources:[]},'power'],[{ms:10},'mode'],[{value:good.value},'value'],[{trace:[]},'mode']]){
    const entry=storeEvidence(session,{...bad,...patch});
    assert.equal(diagnose(session,def.fault,entry.id),reason);
  }
  const proof=storeEvidence(session,bad);
  session.hypothesis='incorrect';
  assert.equal(diagnose(session,'incorrect',proof.id),'cause');
  session.hypothesis=def.fault;
  assert.equal(diagnose(session,def.fault,proof.id),'ok');
  session=resumeCase(JSON.parse(JSON.stringify(session)));
  assert.equal(repair(session,'incorrect'),'repair');
  assert.equal(repair(session,def.fault),'ok');
  assert.equal(verifyCase(session,proof.id),'stale');
  for(let i=0;i<10;i++)assert.notEqual(verifyCase(session,storeEvidence(session,bad).id),'ok');
  assert.equal(verifyCase(session,storeEvidence(session,good).id),'ok');
  assert.equal(resumeCase(session).stage,'complete');
  session.evidence[0].value=-1;
  assert.notEqual(resumeCase(session).stage,'complete');
});
test('inject on a separate copy · schema and invalid source controls',()=>{
  const c=templateCircuit('sound-system-mixer','en');
  const before=JSON.stringify(c);
  const contact=injectFault(c,c.wires[0].id,'contact',35);
  assert.equal(contact.components.at(-1).ohms,35);
  assert.equal(injectFault(c,c.wires[0].id,'wire-open').wires.length,c.wires.length-1);
  assert.equal(injectFault(c,'R3','drift',47000).components.find(x=>x.id==='R3').ohms,47000);
  assert.equal(injectFault(c,'R3','short').wires.length,c.wires.length+1);
  assert.equal(injectFault(c,'S1','open').components.find(x=>x.id==='S1').closed,false);
  assert.throws(()=>injectFault(c,'R3','drift',-1));
  assert.throws(()=>captureSignal(c,{pin:'U1:out',powered:false}));
  assert.throws(()=>captureSignal(c,{pin:'U9:out'}));
  assert.equal(JSON.stringify(c),before);
  assert.equal(resumeCase({version:1}),null);
});
