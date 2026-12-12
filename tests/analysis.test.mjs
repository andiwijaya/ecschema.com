import test from 'node:test';
import assert from 'node:assert/strict';
import { templateCircuit } from '../lab-assets/templates.mjs';
import { solve } from '../lab-assets/solver.mjs';
import { acquire, generator, summarize, spectrum, measurePart } from '../lab-assets/measurements.mjs';
import { referenceCircuit, network, analyzeAnalog, designFiles, importModel } from '../lab-assets/analog.mjs';
import { importCircuit, exportCircuit } from '../lab-assets/model.mjs';

const near=(actual,target,tol=1e-8)=>assert.ok(Number.isFinite(actual)&&Math.abs(actual-target)<=tol,actual+' ≠ '+target);
const signal={source:'generator',waveform:'sine',frequency:1000,amplitude:4,offset:1,phase:0,duty:20,modHz:3000,depth:.5,shift:0,
  count:1024,seconds:.016,window:'hann',channel:'ch2',range:10,probe:1e7,load:1000,rs:0,port:'v-ohm'};
const measure=options=>acquire(null,{...signal,...options});
const options={source:'B1',pin:'R1:b',ref:'G1:g',start:.01,end:1e4,points:101,marker:10/(2*Math.PI)};
const run=(kind,o={},sample='rc')=>analyzeAnalog(referenceCircuit(sample),{...options,kind,...o});
test('RMS and phase use simultaneous uniform samples including offsets and polarity',()=>{
  const {summary,phase}=measure({});
  near(summary.dc,1);near(summary.min,-1);near(summary.max,3);near(summary.rmsAC,Math.SQRT2);near(summary.rms,Math.sqrt(3));near(summary.hz,1000);near(phase,0);
  near(measure({shift:90}).phase,90);near(Math.abs(measure({shift:180}).phase),180);
  near(measure({channel:'diff',shift:180}).summary.vpp,8);
  near(measure({channel:'current'}).summary.rms,Math.sqrt(3)/1000);
  near(measure({waveform:'square',duty:50}).summary.rmsAC,2);
  near(measure({waveform:'pulse',duty:25}).summary.dc,0);
  near(measure({probe:1000,rs:500}).summary.rms,Math.sqrt(3)/2);
  assert.throws(()=>measure({port:'amp'}),/port/);
  assert.throws(()=>measure({range:2}),/overrange/);
  assert.throws(()=>summarize([1,2,3],10),/samples/);
});
test('FFT peaks, coherent gain, phase, alias guard, valid audio range and modulation',()=>{
  for(const window of ['rect','hann','blackman']){
    const {fft}=measure({waveform:'pair',window});
    near(fft.peaks[0][0],1000);near(fft.peaks[1][0],3000);near(fft.peaks[0][1],2);near(fft.peaks[1][1],1);
    near(fft.resolution,62.5);
  }
  for(const frequency of [.1,20,50,50.01,1000,20000]){
    const {summary,fft}=measure({frequency,seconds:4/frequency});
    near(summary.hz,frequency,1e-6);near(fft.peaks[0][0],frequency,fft.resolution);
  }
  const am=measure({waveform:'am',modHz:250});
  near(am.fft.peaks[1][1],.5);near(am.fft.peaks[2][1],.5);
  const fm=measure({waveform:'fm',modHz:250,depth:.1});assert.ok(fm.fft.peaks.length>=3);
  near(generator({...signal,phase:90},0),3);
  assert.equal(measure({seconds:.0001}).stable,false);
  assert.equal(measure({seconds:.0001}).summary.hz,null);
  assert.throws(()=>measure({frequency:20001}),/range/);
  assert.throws(()=>measure({seconds:.512}),/alias/);
  assert.throws(()=>spectrum([1,2,3],20),/samples/);
});
test('loaded probes, polarity and isolated capacitance / inductance with the active circuit',()=>{
  const driven=templateCircuit('signal-waveforms','en');
  const before=JSON.stringify(driven), {ch1,ch2,reference}=driven.scope;
  const control={...signal,source:'drive',drive:'FG1',count:128,ch1,pin:ch2??ch1,ref:reference,current:'R1'};
  for(const frequency of [20,50,1000,20000]){
    const r=acquire(driven,{...control,frequency,seconds:4/frequency,channel:'ch1'});
    near(r.summary.hz,frequency,.001);near(r.summary.rmsAC,Math.SQRT2);
  }
  assert.equal(JSON.stringify(driven),before);
  const o={...signal,source:'circuit',count:32,pin:'R1:b',ref:'G1:g',ch1:'B1:p',current:'R2',probe:1000,range:20};
  near(acquire(referenceCircuit('divider'),o).summary.dc,4);
  near(acquire(referenceCircuit('divider'),{...o,pin:o.ref,ref:o.pin}).summary.dc,-4);
  const iso={target:'C1',powered:false,isolated:true,port:'v-ohm'};
  near(measurePart(referenceCircuit('rc'),iso).value,1e-4);
  near(measurePart(referenceCircuit('rl'),{...iso,target:'L1'}).value,1);
  assert.throws(()=>measurePart(referenceCircuit('rc'),{...iso,powered:true}),/isolate/);
  assert.throws(()=>measurePart(referenceCircuit('rc'),{...iso,isolated:false}),/isolate/);
  assert.throws(()=>measurePart(referenceCircuit('rc'),{...iso,port:'amp'}),/port/);
});
test('DC, DC sweep, RC and RL Bode, source impedance, ESR, leakage, parasitics, temperature and ratings',()=>{
  const rc=run('bode');near(rc.marker.db,-3.0103,.001);near(rc.marker.phase,-45);
  const rl=run('bode',{marker:1e3/(2*Math.PI)},'rl');near(rl.marker.db,-3.0103,.001);near(rl.marker.phase,45);
  near(run('dc').re,12);near(run('dc',{},'rl').re,0);
  near(run('dc',{leak:1000}).re,6);near(run('dc',{rs:1000},'divider').re,4);
  near(run('dc',{tc:1000,temp:125,leak:1000}).re,12/2.1);
  near(run('dc',{esr:1000},'rl').re,6);
  // C across R equals the shunt C, so |(1+j)/(1+2j)| = sqrt(2/5).
  near(run('bode',{parallelPF:1e8}).marker.gain,Math.sqrt(2/5));
  assert.ok(run('dc',{watts:.01,amps:.005},'divider').limits.length>=3);
  assert.deepEqual(run('sweep',{start:0,end:10,points:3},'divider').rows,[[0,0],[5,2.5],[10,5]]);
  assert.throws(()=>network(templateCircuit('diode-bias','en'),options),/unsupported/);
});
test('Johnson noise integrated over the specified band, corners and reproducible sampling',()=>{
  const noise=run('noise',{start:10,end:10010,temp:26.85},'divider');
  near(noise.rms,Math.sqrt(4*1.380649e-23*300*500*10000),1e-15);
  const o={marker:0,seed:942,runs:100,tolerance:5};
  const a=run('tolerance',o,'divider');near(a.nominal,6);near(a.low,5.7);near(a.high,6.3);
  assert.deepEqual(a,run('tolerance',o,'divider'));
  assert.notDeepEqual(a.rows,run('tolerance',{...o,seed:923},'divider').rows);
  for(const [,v] of run('tolerance',{...o,tolerance:0},'divider').rows)near(v,6);
});
test('exchange with explicit units, component pin order and selected piecewise diode',()=>{
  const rc=referenceCircuit('rc');
  const m={type:'capacitor',value:1,unit:'pF',pins:['a','b']};
  const change=record=>importModel(rc,JSON.stringify({...m,...record}),'C1');
  near(change({}).components[2].microfarads,1e-6,1e-12);near(change({unit:'nF'}).components[2].microfarads,.001);
  const l=importModel(referenceCircuit('rl'),JSON.stringify({type:'inductor',value:1,unit:'uH',pins:m.pins}),'L1');
  near(l.components[2].henries,1e-6,1e-12);
  const original=templateCircuit('diode-bias','en');
  const diode=importModel(original,JSON.stringify({type:'diode',pins:['a','k'],kneeV:.34,seriesOhm:1}),'D1');
  const restored=importCircuit(exportCircuit(diode));
  near(solve(restored).parts.get('D1').voltage,.34+(12-.34)/1001);
  near(solve(original).parts.get('D1').voltage,.7,.001);
  for(const invalid of [{type:'npn'},{pins:['b','a']},{unit:'F'},{value:-1},{directive:'unmapped'}])assert.throws(()=>change(invalid));
  assert.throws(()=>importModel(rc,'invalid','C1'));
  const files=designFiles(rc);assert.match(files.bom,/microfarads/);assert.match(files.points,/TP1/);
  assert.ok(JSON.parse(files.netlist).nets.find(net=>net.name==='OUT'&&net.pins.includes('C1:a')));
});
