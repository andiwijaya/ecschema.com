import { clockExperiment, tick, threshold, valueAt, analyzeEdges, logicVoltage, resolveBus } from './digital.mjs';
import { packetTrace, decodeProtocol, validateTrace } from './protocols.mjs';
import { validateCircuit, endpoints } from './model.mjs';
import { boards } from './boards.mjs';
import { TransientRun } from './transient.mjs';
import { templateCircuit } from './templates.mjs';

export function mixedCapture(input,o){
  const {seconds=.01,low=.8,high=2}=o;
  if(!Number.isFinite(seconds)||seconds<1e-6||seconds>2||!Number.isFinite(low)||!Number.isFinite(high)||low>=high)throw Error('range');
  const c=validateCircuit(input),pins=new Set(endpoints(c));
  if(!pins.has(o.ref)||![o.clock,o.input].every(pin=>pins.has(pin)))throw Error('terminal');
  const run=new TransientRun(),trace=[],state=new Map(),samples=[];
  c.scope=null;c.meter=null;
  function observe(t,r){
    const row=[tick(t)];
    for(const [key,pin] of [['CLK',o.clock],['D',o.input],['RST',o.resetPin]]){
      const voltage=pin?r.voltageBetween(pin,o.ref):0;
      const value=threshold(voltage,state.get(key),low,high);
      if(state.get(key)!==value)trace.push([tick(t),key,value]);
      state.set(key,value);row.push(voltage);
    }
    samples.push(row);
    if(samples.length>20000)throw Error('budget');
  }
  const first=run.synchronize(c);
  if(!run.valid(first))throw Error('stopped');
  observe(0,first);
  const step=o.step??seconds;
  if(!Number.isFinite(step)||step<=0||seconds/step>2000)throw Error('range');
  for(let i=0;i<Math.ceil(seconds/step);i++){
    const remaining=seconds-run.elapsed/1000;
    if(remaining<1e-12)break;
    const outcome=run.advance(c,Math.min(step,remaining)*1000,{observe,maxSubstepSeconds:seconds/256});
    if(!outcome.advanced)throw Error('stopped');
  }
  const inputTrace={trace,span:seconds};
  const result=clockExperiment({...o,kind:o.device??'dff'},inputTrace);
  result.samples=samples;
  result.output=result.trace.filter(e=>e[1]==='Q0').map(([t,,v])=>[t,logicVoltage(v,o.vcc??5)]);
  result.boards=[...run.boardStates].map(([id,{state,type}])=>({
    id,type,serial:state.serial,fault:state.fault,packets:(state.packets??[]).filter(e=>e.time<seconds).map(packet=>{
      const data=packetTrace(packet),span=Math.min(data.span,seconds-packet.time);
      const trace=data.trace.filter(e=>e[0]<=span);
      return {time:packet.time,protocol:packet.protocol,trace:trace.map(([t,k,v])=>[tick(t+packet.time),k,v]),...decodeProtocol({trace,span},packet)};
    })
  }));
  return result;
}

export function boardExample(type,protocol=false){
  if(!Object.hasOwn(boards,type))throw Error('source');
  const uno=type==='uno',c=templateCircuit(uno?'arduino-adc-pwm':'esp32-gpio-adc-pwm','en');
  const m=c.components.find(p=>p.type===type);
  if(!uno)for(const p of c.components.filter(p=>p.type==='switch'))p.closed=true;
  if(protocol)m.sketch=m.sketch.replace('void setup() {','void setup() {\n  Wire.begin(); Wire.beginTransmission(80); Wire.write(165); Wire.endTransmission();\n  SPI.begin(); SPI.setDataMode(SPI_MODE0); SPI.transfer(165);');
  return {c,clock:m.id+(uno?':d9':':io18'),input:m.id+(uno?':a0':':io34'),ref:m.id+':g'};
}
export function digitalRun(circuit,o){
  let result;
  if(o.kind==='protocol'||o.kind==='import'){
    const data=o.kind==='import'?validateTrace(o.record):packetTrace(o);
    result={...data,...decodeProtocol(data,{...o,rate:o.receive??o.rate})};
  }else if(o.kind==='mixed')result=mixedCapture(circuit,o);
  else if(['uno','esp32'].includes(o.kind)){
    const {c,clock,input,ref}=boardExample(o.kind,true);
    result=mixedCapture(c,{...o,clock,input,ref});
  }else if(o.kind==='bus'){
    const a=o.pattern,b=o.second;
    if(![a,b].every(bits=>/^[01XZ]{1,128}$/.test(bits))||!(o.frequency>0))throw Error('range');
    const n=Math.max(a.length,b.length),trace=[],warnings=[];
    for(let i=0;i<n;i++){
      const time=tick(i/o.frequency);
      const [v,w]=[a,b].map(bits=>{const bit=bits[i%bits.length];return /[01]/.test(bit)?Number(bit):bit});
      const resolved=resolveBus([v,w]);
      if(resolved==='X')warnings.push([time,'conflict','BUS']);
      trace.push([time,'A',v],[time,'B',w],[time,'BUS',resolved]);
    }
    result={trace,warnings,span:n/o.frequency};
  }else result=clockExperiment(o);
  return result;
}
export function inspectTrace(data,{key,edge='rising',start=0,stop=data.span}){
  if(!(start>=0&&stop>=start&&stop<=data.span+1e-12))throw Error('range');
  const channels=[...new Set(data.trace.map(e=>e[1]))];
  return {channels,...analyzeEdges(data.trace,key,edge,start),duration:tick(stop-start),
    cursors:channels.map(ch=>[ch,valueAt(data.trace,ch,start),valueAt(data.trace,ch,stop)])};
}
