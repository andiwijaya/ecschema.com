import test from 'node:test';
import assert from 'node:assert/strict';
import { scenarios, recordScenario, checkRecord, startScenario, submitScenario, fixScenario, recoverScenario } from '../lab-assets/fault-lab.mjs';
for(const d of scenarios)test(d.id+' · evidence, adverse controls, repair and independent retest',()=>{
  const config={id:d.id,pin:d.pin,mode:d.mode};
  const damaged=recordScenario(config),healthy=recordScenario({...config,stage:'healthy',revision:2});
  console.log(d.id,damaged.value,healthy.value);
  let s=startScenario(d.id,true);
  assert.equal(submitScenario(s),'hypothesis');
  assert.equal(fixScenario(s,d.id),'stage');
  s.hypothesis=d.id;
  assert.equal(submitScenario(s),'stale');
  for(const [patch,reason] of [[{pin:'wrong'},'point'],[{ref:'wrong'},'point'],[{mode:'wrong'},'mode'],[{powered:false},'power'],[{sources:[]},'power'],[{revision:0},'stale'],[{ms:damaged.ms+1},'duration'],[{trace:[]},'duration'],[{value:healthy.value},'value']]){
    s.reading={...damaged,...patch};
    assert.equal(submitScenario(s),reason,d.id+' '+JSON.stringify(patch));
  }
  if(d.id==='intermittent'){
    s.reading={...damaged,trace:damaged.trace.slice(0,9)};
    assert.equal(submitScenario(s),'duration');
  }
  s.reading=damaged;s.hypothesis='wrong';
  assert.equal(submitScenario(s),'cause');
  s.hypothesis=d.id;
  assert.equal(submitScenario(s),'ok',d.id+' faulty '+damaged.value);
  s=recoverScenario(JSON.parse(JSON.stringify(s)));
  assert.equal(fixScenario(s,'wrong'),'repair');
  if(d.id==='double'){
    assert.equal(fixScenario(s,'drift'),'ok');
    const stillBad=recordScenario({...config,stage:'partial',revision:2});
    assert.ok(Math.abs(stillBad.value-4.8)<.001);
    s.reading=stillBad;assert.equal(submitScenario(s),'remaining');
    s=recoverScenario(s);healthy.revision=3;
  }
  assert.equal(fixScenario(s,d.id),'ok');
  assert.equal(submitScenario(s),'stale');
  assert.notEqual(checkRecord(s,{...damaged,revision:s.revision},true),'ok');
  s.reading=healthy;
  assert.equal(submitScenario(s),'ok',d.id+' healthy '+healthy.value);
  assert.equal(recoverScenario(s).phase,'complete');
  s.proof.powered=false;
  assert.notEqual(recoverScenario(s).phase,'complete');
});
