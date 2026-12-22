// Seconds are shared with the analog solver. Events are quantized to a
// picosecond for comparisons, sorted by time and batched by delta cycle.
export const tick=t=>Math.round(t*1e12)/1e12;
const logic=v=>[0,1,'X','Z'].includes(v);
export function resolveBus(states){
  const driven=new Set(states.filter(x=>x!=='Z'));
  if(!driven.size)return 'Z';
  const [value]=driven;
  return driven.size===1&&logic(value)?value:'X';
}
export function threshold(v,last,low=.8,high=2){
  if(!(low<high))throw Error('threshold');
  if(v===null)return 'Z';
  if(!Number.isFinite(v))return 'X';
  return v<=low?0:v>=high?1:[0,1].includes(last)?last:'X';
}
export function logicVoltage(bit,high=5){
  return bit==='Z'?null:bit===0?0:bit===1?high:NaN;
}
export function gate(kind,a,b){
  if(kind==='not')return a===1?0:a===0?1:'X';
  if(!['and','or','xor','nand','nor'].includes(kind))throw Error('gate');
  const and=kind.endsWith('and');
  const answer=kind==='xor'?([0,1].includes(a)&&[0,1].includes(b)?a^b:'X'):
    [a,b].includes(and?0:1)?(and?0:1):[a,b].every(x=>x===(and?1:0))?(and?1:0):'X';
  return kind.startsWith('n')?gate('not',answer):answer;
}
export class Timeline {
  now=0; queue=[]; signals=new Map(); drivers=new Map(); trace=[]; warnings=[]; total=0;
  constructor(limit=64){this.limit=limit}
  value(key){return this.signals.get(key)??'Z'}
  put(time,key,value,owner=key,guard=null){
    const at=tick(time);
    if(at<this.now||!Number.isFinite(time)||!logic(value)||++this.total>50000)throw Error('budget');
    const event={time:at,key,value,owner,guard};
    // Append for chronological input. Binary insert for delayed transitions.
    let l=0,h=this.queue.length;
    while(l<h){const i=(l+h)>>1;if(this.queue[i].time>at)h=i;else l=i+1}
    this.queue.splice(l,0,event);
  }
  run(until,react=()=>{}){
    if(!Number.isFinite(until)||tick(until)<this.now)throw Error('range');
    let delta=0,previous=-1;
    while(this.queue.length&&this.queue[0].time<=tick(until)){
      this.now=this.queue[0].time;
      delta=this.now===previous?delta+1:0;previous=this.now;
      if(delta>=this.limit)throw Error('loop');
      const pending=new Set(),changes=new Map();
      while(this.queue.length&&this.queue[0].time===this.now){
        const {key,value,owner,guard}=this.queue.shift();
        if(guard&&!guard())continue;
        if(!this.drivers.has(key))this.drivers.set(key,new Map());
        this.drivers.get(key).set(owner,value);pending.add(key);
      }
      for(const key of pending){
        const active=[...this.drivers.get(key).values()],value=resolveBus(active);
        if(active.includes(0)&&active.includes(1))this.warnings.push([this.now,'conflict',key]);
        const old=this.value(key);
        if(old!==value||!this.signals.has(key)){
          changes.set(key,old);this.signals.set(key,value);
          this.trace.push([this.now,key,value]);
        }
      }
      if(changes.size)react(this,changes);
    }
    this.now=tick(until);return this;
  }
}
export function valueAt(trace,key,at){
  let last='Z';
  for(const [time,id,value] of trace){if(time>tick(at))break;if(id===key)last=value}
  return last;
}
export function analyzeEdges(trace,key,edge='rising',after=0){
  const edges=[],pulses=[];
  let prior='Z',start=null;
  for(const [at,id,v] of trace){
    if(id!==key)continue;
    if((prior===1||prior===0)&&v!==prior){
      if((v===1||v===0)&&at>=after&&((edge==='rising')===(v===1)))edges.push(at);
      if(start!==null&&v===0&&prior===1)pulses.push([start,tick(at-start)]);
    }
    start=v===1?at:null;
    prior=v;
  }
  return {edges,pulses,trigger:edges[0]??null,frequency:edges.length>=2?(edges.length-1)/(edges.at(-1)-edges[0]):null};
}
export function clockExperiment(o={},external=null){
  const {frequency=1000,cycles=8,duty=50,pattern='10110010',kind='counter',fault='',ideal=false,offset=-.25,reset=-1}=o;
  const {rise=1e-6,fall=2e-6,setup=5e-6,hold=3e-6,minWidth=2e-6}=ideal?{rise:0,fall:0,setup:0,hold:0,minWidth:0}:o;
  if(!Number.isInteger(cycles)||cycles<1||cycles>256||!Number.isFinite(frequency)||frequency<.1||frequency>1e6||
    !/^[01XZ]{1,256}$/.test(pattern)||!(duty>=.1&&duty<=99.9)||!(offset>=-.45&&offset<=.45)||
    ![rise,fall,setup,hold,minWidth].every(n=>Number.isFinite(n)&&n>=0&&n<=1))throw Error('range');
  const timeline=new Timeline();
  const period=1/frequency,span=external?.span??cycles*period;
  const data=i=>['0','1'].includes(pattern[i%pattern.length])?Number(pattern[i%pattern.length]):pattern[i%pattern.length];
  const put=(time,name,v)=>timeline.put(time,name,v);
  if(external){
    for(const [time,pin,value] of external.trace)put(time,pin,value);
  }else{
    put(0,'CLK',0);put(0,'D',0);put(0,'RST',0);
    for(let i=0;i<cycles;i++){
      const start=(i+.5)*period,stop=start+period*duty/100;
      put(start+period*offset,'D',data(i));
      if(reset===i){put(start,'RST',1);put(start+period*.25,'RST',0)}
      if(fault==='clock'||fault==='missing'&&i===2)continue;
      put(start,'CLK',1);put(stop,'CLK',0);
    }
  }
  let q=0,lastData=-Infinity,lastEdge=-Infinity,lastClock=-Infinity,token=0;
  const width=kind==='counter'||kind==='shift'?4:1;
  const drive=(time,value)=>{
    const revision=++token;q=value;
    for(let i=0;i<width;i++){
      const bit=fault==='stuck'&&i===0?1:value==='X'?'X':(value>>i)&1;
      timeline.put(time+(bit===1?rise:fall),'Q'+i,bit,'register',()=>revision===token);
    }
  };
  for(let i=0;i<width;i++)timeline.put(0,'Q'+i,fault==='stuck'&&i===0?1:0,'register');
  const react=(sim,changes)=>{
    const time=sim.now,clock=sim.value('CLK'),input=sim.value('D'),rst=sim.value('RST');
    if(changes.has('D'))lastData=time;
    const violation=reason=>{sim.warnings.push([time,reason,'Q0']);drive(time,'X')};
    if(rst===1){if(changes.has('RST'))drive(time,0);lastEdge=-Infinity;lastClock=-Infinity;return}
    if(![0,1].includes(rst)&&sim.signals.has('RST')){violation('reset');return}
    if(kind==='gate'){
      if(changes.has('D')||changes.has('CLK'))drive(time,gate(o.gate??'and',input,clock));
      return;
    }
    const sensitive=kind==='shift'||kind==='dff';
    if(sensitive&&changes.has('D')&&time-lastEdge<hold-1e-13){violation('hold');return}
    if(!changes.has('CLK'))return;
    const old=changes.get('CLK');
    if(old==='Z'&&time===0)return;
    if(![0,1].includes(clock)||![0,1].includes(old)){violation('unknown');return}
    if(time-lastClock<minWidth-1e-13){lastClock=time;violation('width');return}
    lastClock=time;
    if(clock!==1||old!==0)return;
    lastEdge=time;
    if(sensitive&&time-lastData<setup-1e-13){violation('setup');return}
    const d=[0,1].includes(input)?input:'X';
    if(kind==='dff')drive(time,d);
    else if(q==='X')drive(time,'X');
    else if(kind==='divider')drive(time,1-q);
    else if(kind==='counter')drive(time,(q+1)&15);
    else if(kind==='shift')drive(time,d==='X'?'X':((q<<1)|d)&15);
    else throw Error('gate');
  };
  const end=tick(span);
  if(o.step){
    const parts=Math.ceil(end/o.step);
    if(parts>10000||parts<1)throw Error('range');
    for(let i=1;i<parts;i++)timeline.run(i*o.step,react);
  }
  timeline.run(end,react);
  const snapshot=Array.from({length:width},(_,i)=>timeline.value('Q'+i)).reverse().join('');
  return {trace:timeline.trace,warnings:timeline.warnings,span:end,snapshot};
}
