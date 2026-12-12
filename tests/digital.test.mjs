import assert from 'node:assert/strict';
import test from 'node:test';
import { gate, Timeline, resolveBus, clockExperiment, analyzeEdges, threshold, logicVoltage, valueAt } from '../lab-assets/digital.mjs';
import { packetTrace, decodeProtocol } from '../lab-assets/protocols.mjs';
import { mixedCapture, boardExample, inspectTrace, digitalRun } from '../lab-assets/logic-lab.mjs';
import { importCircuit, exportCircuit } from '../lab-assets/model.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';

test('same-time events, ordered delays, bus, hysteresis and bounded delta cycles',()=>{
  const sim=new Timeline();
  sim.put(0,'A',1,'1');sim.put(0,'A',0,'2');sim.put(1,'A','Z','2');sim.put(2,'A','Z','1');sim.run(2);
  assert.deepEqual(sim.trace,[[0,'A','X'],[1,'A',1],[2,'A','Z']]);
  assert.deepEqual(sim.warnings,[[0,'conflict','A']]);
  assert.equal(resolveBus(['Z',0,0]),0);assert.equal(resolveBus(['Z','Z']),'Z');
  assert.equal(logicVoltage(1,3.3),3.3);assert.equal(logicVoltage('Z'),null);assert.ok(Number.isNaN(logicVoltage('X')));
  assert.equal(threshold(.8,1),0);assert.equal(threshold(1.5,0),0);assert.equal(threshold(2,0),1);assert.equal(threshold(1.5,1),1);
  assert.equal(threshold(1.5,'Z'),'X');assert.equal(threshold(null,1),'Z');
  const loop=new Timeline(8);loop.put(0,'q',1);
  assert.throws(()=>loop.run(1,s=>s.put(s.now,'q',1-s.value('q'))),/loop/);
  const bus=digitalRun(null,{kind:'bus',frequency:1e3,pattern:'ZZ01',second:'Z101'});
  assert.equal(valueAt(bus.trace,'BUS',0),'Z');
});
test('24 gate vectors and propagation of X and Z',()=>{
  for(const [name,table] of Object.entries({and:'0001',or:'0111',xor:'0110',nand:'1110',nor:'1000',not:'1100'})){
    for(let i=0;i<4;i++)assert.equal(gate(name,i>>1,i%2),Number(table[i]));
  }
  assert.equal(gate('and',0,'X'),0);assert.equal(gate('or',0,'Z'),'X');
});
test('sequential circuit timing, step/replay, pulse rejection, reset and violations',()=>{
  for(const kind of ['counter','divider','dff','shift','gate']){
    const whole=clockExperiment({kind});
    assert.deepEqual(whole,clockExperiment({kind,step:.00001}));
    assert.deepEqual(whole,clockExperiment({kind}));
    assert.equal(whole.warnings.length,0);
    if(kind==='counter')assert.equal(whole.snapshot,'1000');
    if(kind==='shift')assert.equal(whole.snapshot,'0010');
  }
  const trace=clockExperiment({kind:'divider'}).trace;
  assert.deepEqual(trace.filter(x=>x[1]==='Q0').slice(0,3),[[0,'Q0',0],[.000501,'Q0',1],[.001502,'Q0',0]]);
  const a=analyzeEdges(trace,'Q0');
  assert.equal(a.trigger,.000501);assert.equal(a.pulses[0][1],.001001);assert.ok(Math.abs(a.frequency-500)<1e-6);
  const read=inspectTrace({trace,span:.008},{key:'Q0',start:.001,stop:.0035});
  assert.equal(read.trigger,.002501);assert.equal(read.duration,.0025);
  assert.equal(clockExperiment({kind:'counter',reset:3}).snapshot,'0100');
  for(const [offset,code] of [[0,'setup'],[-.003,'setup'],[.002,'hold']]){
    assert.ok(clockExperiment({kind:'dff',offset}).warnings.some(e=>e[1]===code));
    assert.equal(clockExperiment({kind:'dff',offset,ideal:true}).warnings.length,0);
  }
  assert.ok(clockExperiment({kind:'counter',duty:.1}).warnings.some(e=>e[1]==='width'));
  assert.equal(clockExperiment({fault:'missing'}).snapshot,'0111');
  assert.equal(clockExperiment({fault:'clock'}).snapshot,'0000');
  assert.equal(clockExperiment({fault:'stuck'}).snapshot,'1001');
});
for(const protocol of ['uart','i2c','spi'])test(protocol+' independent transmitter and decoder, damaged frames',()=>{
  const generate=(extra={})=>({protocol,bytes:[0x41,0xa5],address:0x52,rate:9600,mode:0,...extra});
  const run=(extra={},settings={})=>{const o=generate(extra);return decodeProtocol(packetTrace(o),{...o,...settings})};
  assert.deepEqual(run().frames.filter(x=>x.byte!==undefined).map(x=>x.byte),[0x41,0xa5]);
  assert.deepEqual(run().warnings,[]);
  const bad={uart:['framing','truncated'],i2c:['nack','no-stop'],spi:['truncated','timeout','select']};
  for(const fault of bad[protocol])assert.ok(run({fault}).warnings.some(e=>e[1]===fault),fault);
  if(protocol==='uart'){
    assert.ok(run({},{rate:11400}).warnings.some(e=>e[1]==='baud'));
    const input={span:.012,trace:[[0,'TX',1],[.001,'TX',0],[.002,'TX',1],[.003,'TX',0],[.008,'TX',1],[.009,'TX',0],[.01,'TX',1]]};
    assert.equal(decodeProtocol(input,generate({rate:1000})).frames[0].byte,65);
  }else if(protocol==='i2c'){
    assert.equal(run().frames[0].address,82);assert.equal(run().frames[0].ack,true);
    assert.equal(run({read:true}).frames[0].read,true);assert.ok(run().frames.at(-1).stop);
  }else{
    for(let mode=0;mode<4;mode++)for(const lsb of [false,true])assert.equal(run({mode,lsb}).frames[0].byte,65);
    assert.ok(run({mode:2},{mode:0}).warnings.some(e=>e[1]==='polarity'));
  }
});
for(const type of ['uno','esp32'])test(type+' sketch GPIO, ADC, PWM, UART, I²C, SPI and timing after reopening',()=>{
  const {c,clock,input,ref}=boardExample(type,true),o={clock,input,ref,seconds:.025,ideal:true};
  const capture=mixedCapture(c,o),board=capture.boards[0];
  assert.equal(board.fault,null);assert.match(board.serial,/ADC/);
  const pwm=analyzeEdges(capture.trace,'CLK');
  assert.ok(Math.abs(pwm.frequency-(type==='uno'?490:1000))<.01);
  for(const protocol of ['i2c','spi','uart']){
    const decoded=board.packets.find(p=>p.protocol===protocol);
    assert.equal(decoded.frames.find(f=>f.byte!==undefined)?.byte,protocol==='uart'?65:165,protocol);
    assert.deepEqual(decoded.warnings,[]);
  }
  const restored=importCircuit(exportCircuit(c));
  assert.deepEqual(mixedCapture(restored,{...o,step:.001}).trace,capture.trace);
  assert.deepEqual(mixedCapture(restored,o).boards,capture.boards);
  c.components.find(p=>p.type===type).sketch='void setup(){ Wire.receive(4); } void loop(){}';
  assert.equal(mixedCapture(c,o).boards[0].fault.code,'unsupported');
});
test('mixed generator uses the exact analog switch edge on the same time axis',()=>{
  const c=templateCircuit('signal-waveforms','en'),fg=c.components.find(p=>p.type==='generator');
  Object.assign(fg.signal,{waveform:'square',offset:2.5,amplitude:5,frequency:50,duty:5});
  const r=mixedCapture(c,{clock:'FG1:p',input:'FG1:p',ref:'FG1:n',seconds:.05,device:'divider',ideal:true});
  assert.deepEqual(r.trace.filter(e=>e[1]==='CLK').map(e=>e[0]),[0,.001,.02,.021,.04,.041]);
  assert.deepEqual(r.output,[[0,0],[.02,5],[.04,0]]);
});
