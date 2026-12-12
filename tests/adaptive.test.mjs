import test from 'node:test';
import assert from 'node:assert/strict';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { TransientRun } from '../lab-assets/transient.mjs';

function fresh(C=3, R=1000) {
  const c=templateCircuit('rc-charge-discharge');
  c.components.find(x=>x.id==='C1').microfarads=C;
  c.components.find(x=>x.id==='R1').ohms=R;
  const run=new TransientRun();
  run.synchronize(c);
  return {c,run};
}
test('fast and slow charge and discharge meet 0.5 percent full-scale at tau, 5tau and display ticks', () => {
  for(const C of [1,2,3,4,5,10,20,50,100,1000]) {
    const {c,run}=fresh(C);
    const times=[...new Set([C,5*C,50,100])].sort((a,b)=>a-b);
    for(const discharging of [false,true]) {
      if (discharging) {
        c.components.find(p=>p.id==='T1').position='discharge';
        run.synchronize(c);
      }
      const initial=run.voltages.get('C1');
      const target=discharging?0:12;
      let prior=0;
      for(const time of times) {
        const {advanced,result}=run.advance(c,time-prior);
        assert.ok(advanced,JSON.stringify(result.warnings));
        const value=result.parts.get('C1').voltage;
        const expected=target+(initial-target)*Math.exp(-time/C);
        assert.ok(Math.abs(expected-value)<=.06,JSON.stringify({C,time,initial,value,expected}));
        prior=time;
      }
    }
  }
});
test('coarse RC regression contracts the internal step and agrees with an independent tiny step',()=>{
  for(const R of [1,10,100,1000]) {
    const {run,c}=fresh(3,R);
    const voltage=run.advance(c,50).result.parts.get('C1').voltage;
    assert.ok(run.integration.rejected>0);
    assert.ok(Math.abs(voltage-12*(1-Math.exp(-50/(.003*R))))<.06);
    if(R===1000){
      const fine=fresh();
      const control=fine.run.advance(fine.c,50,{maxSubstepSeconds:.0001});
      assert.ok(Math.abs(voltage-control.result.parts.get('C1').voltage)<.06);
    }
  }
});
test('yielding a live interval preserves all samples and abandoning it never commits partial results', () => {
  for (const slug of ['rc-charge-discharge', 'signal-waveforms', 'sound-system-mono', 'arduino-adc-pwm']) {
    const circuit = templateCircuit(slug, 'en');
    if (slug === 'signal-waveforms') Object.assign(circuit.components.find(p => p.type === 'generator').signal,
      { waveform: 'square', frequency: 50, duty: 5, amplitude: 5, offset: 2.5 });
    const live = new TransientRun(), reference = new TransientRun();
    live.synchronize(circuit);
    reference.synchronize(circuit);
    const stable = run => {
      const { integration, ...persistent } = run;
      return structuredClone(persistent);
    };
    const before = stable(live);
    const discarded = live.advanceSlices(circuit, 50, {}, () => true);
    assert.equal(discarded.next().done, false);
    assert.equal(discarded.next().done, false);
    discarded.return();
    assert.deepEqual(stable(live), before);
    const paced = live.advanceSlices(circuit, 50, {}, () => true);
    let step = paced.next(), yields = 0;
    while (!step.done) {
      assert.equal(live.elapsed, 0);
      assert.ok(++yields < 40000);
      step = paced.next();
    }
    assert.equal(step.value.advanced, true);
    assert.equal(reference.advance(circuit, 50).advanced, true);
    assert.deepEqual(stable(live), stable(reference));
  }
});

test('trial rejection and cancellation leave all recorded data and state untouched',()=>{
  for (const option of [{maxTrials:1},{cancelled:()=>true}]) {
    const {run,c}=fresh(3);
    const before=structuredClone({...run});
    const attempt=run.advance(c,50,option);
    assert.equal(attempt.advanced,false);
    assert.ok(attempt.result.warnings.some(w=>w.code.startsWith('integration-')));
    const {integration,...after}=run;
    assert.deepEqual(after,before);
    const next=run.advance(c,100), two=fresh();
    two.run.advance(two.c,50);
    const half=two.run.advance(two.c,50);
    assert.ok(Math.abs(next.result.parts.get('C1').voltage-half.result.parts.get('C1').voltage)<.06);
  }
});
