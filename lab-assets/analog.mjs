import { validateCircuit, types, part, wire, emptyCircuit } from './model.mjs';
import { solve, solveLinearSystem } from './solver.mjs';
import { netIndex } from './net-routing.mjs';
import { bounded } from './measurements.mjs';

const values={resistor:'ohms',capacitor:'microfarads',inductor:'henries',battery:'volts'};
export function referenceCircuit(kind) {
  if(!['rc','rl','divider'].includes(kind))throw Error('unsupported');
  const c=emptyCircuit(kind.toUpperCase());
  for(const [type,x,y] of [['battery',-180,0],['resistor',0,-100],[kind==='rc'?'capacitor':kind==='rl'?'inductor':'resistor',180,0],['ground',0,125]]){
    const p=part(c,type,x,y);c.components.push(p);
    if(type==='capacitor')p.microfarads=100;
    if(type==='inductor'||type==='capacitor'||p.id==='R2')p.rotation=90;
  }
  const id=c.components[2].id;
  wire(c,'B1:p','R1:a');wire(c,'R1:b',id+':a');wire(c,id+':b','G1:g');wire(c,'B1:n','G1:g');
  c.probe={p:id+':a',n:'G1:g'};c.testPoints={'R1:b':'TP1'};c.netLabels={'R1:b':'OUT'};
  return c;
}
export const idealOptions={temp:26.85,rs:0,esr:0,leak:0,parallelPF:0,tc:0,watts:.25,amps:1};
function parameters(input) {
  const o={...idealOptions,...input};
  for(const [key,lo,hi] of [['rs',0,1e6],['esr',0,1e6],['parallelPF',0,1e8],['tc',-4000,4000],['temp',-100,200],['leak',0,1e12],['watts',1e-6,1e5],['amps',1e-9,1000]])bounded(o[key],lo,hi);
  return o;
}
const linear=['resistor','capacitor','inductor','ground','battery','generator','switch','changeover'];
const voltageSource=p=>p.type==='battery'||p.type==='generator';

// Modified nodal analysis in rectangular form. The first half contains real
// unknowns and the second half imaginary unknowns. DC opens C and shorts L.
export function network(input,options){
  const c=validateCircuit(input);
  const o=parameters(options);
  if(c.components.some(p=>!linear.includes(p.type)))throw Error('unsupported');
  if(!c.components.some(p=>voltageSource(p)&&p.id===o.source))throw Error('source');
  const {byPin}=netIndex(c);
  const idx=new Map([[byPin.get(o.ref),-1]]);
  const node=k=>{
    const key=byPin.get(k);
    if(!key)throw Error('terminal');
    if(!idx.has(key))idx.set(key,idx.size-1);
    return idx.get(key);
  };
  if(!byPin.has(o.ref))throw Error('terminal');
  const out=node(o.pin);
  const branches=[];
  for(const p of c.components){
    if(p.type==='ground'||(p.type==='switch'&&!p.closed))continue;
    const keys=p.type==='changeover'?['c',p.position==='charge'?'a':'b']:types[p.type];
    const [a,b]=keys.map(pin=>node(p.id+':'+pin));
    if(a===b&&!voltageSource(p))continue;
    branches.push({p,a,b});
  }
  let n=idx.size-1;
  for(const branch of branches)if(!['resistor','capacitor'].includes(branch.p.type))branch.k=n++;
  if(n>52)throw Error('budget');
  const solveAt=(freq,{test=false,voltage,scale={}}={})=>{
    const w=2*Math.PI*bounded(freq,0,1e9);
    const matrix=Array.from({length:2*n},()=>new Float64Array(2*n+1));
    const add=(i,j,re,im=0)=>{
      if(i<0||j<0)return;
      matrix[i][j]+=re;matrix[i+n][j+n]+=re;matrix[i+n][j]+=im;matrix[i][j+n]-=im;
    };
    for(const {p,a,b,k} of branches){
      const mult=Object.hasOwn(scale,p.id)?scale[p.id]:1;
      let g=0,s=0;
      if(p.type==='resistor'){
        g=1/(p.ohms*mult*(1+(o.temp-25)*o.tc*1e-6));
        s=w*o.parallelPF*1e-12;
      }else if(p.type==='capacitor'){
        const wc=w*p.microfarads*mult*1e-6;
        s=wc/(1+(wc*o.esr)**2);g=wc*o.esr*s+(o.leak?1/o.leak:0);
      }else{
        add(a,k,1);add(b,k,-1);add(k,a,1);add(k,b,-1);
        if(p.type==='inductor')add(k,k,-o.esr,-w*p.henries*mult);
        if(voltageSource(p)){
          add(k,k,-o.rs);
          const dc=p.type==='battery'?p.volts:p.signal.offset;
          matrix[k][2*n]=test?0:freq?Number(o.source===p.id):o.source===p.id?(voltage??dc):dc;
        }
        continue;
      }
      add(a,a,g,s);add(b,b,g,s);add(a,b,-g,-s);add(b,a,-g,-s);
    }
    if(test&&out>=0)matrix[out][2*n]=1;
    const x=solveLinearSystem(matrix);
    if(!x)throw Error('floating');
    const v=i=>i<0?0:x[i],re=v(out),im=out<0?0:x[out+n];
    const currents={},limits=[];
    if(!freq)for(const {a,b,k,p} of branches){
      const drop=v(a)-v(b);
      const i=k!==undefined?v(k):p.type==='resistor'?drop/(p.ohms*(scale[p.id]??1)*(1+(o.temp-25)*o.tc*1e-6)):o.leak?drop/o.leak:0;
      currents[p.id]={drop,current:i,power:i*drop};
      if(Math.abs(i)>o.amps)limits.push(p.id+' · A');
      if(!voltageSource(p)&&i*drop>o.watts)limits.push(p.id+' · W');
    }
    const gain=Math.hypot(re,im);
    return {re,im,gain,db:gain?20*Math.log10(gain):null,phase:gain?Math.atan2(im,re)*180/Math.PI:null,currents,limits};
  };
  return solveAt;
}
export function analyzeAnalog(circuit,options){
  const o=parameters(options);
  const c=validateCircuit(circuit);
  const nonlinear=c.components.some(p=>!linear.includes(p.type));
  if(nonlinear){
    if(!['dc','sweep'].includes(o.kind)||c.components.some(p=>['inductor','capacitor','generator','relay','timer555','uno','esp32','solar-panel','solar-charger','rechargeable'].includes(p.type))
      ||o.rs||o.esr||o.leak||o.tc||o.parallelPF||o.temp!==idealOptions.temp)throw Error('unsupported');
    const src=c.components.find(p=>p.type==='battery'&&p.id===o.source);
    if(!src)throw Error('source');
    const point=v=>{
      src.volts=bounded(v,.1,24);
      const r=solve(c),re=r.voltageBetween(o.pin,o.ref);
      if(!Number.isFinite(re)||r.warnings.some(t=>['short','nonconvergent','conflict','ic-unstable'].includes(t.code)))throw Error('stopped');
      const currents={},limits=r.warnings.map(t=>t.code);
      for(const [key,p] of r.parts){
        currents[key]={drop:p.voltage,current:p.current,power:p.power};
        if(Math.abs(p.current)>o.amps)limits.push(key+' · A');
        if(p.power>o.watts)limits.push(key+' · W');
      }
      return {re,currents,limits};
    };
    if(o.kind==='dc')return point(src.volts);
    return {rows:steps(o,false).map(v=>[v,point(v).re])};
  }
  const at=network(c,o);
  if(o.kind==='dc')return at(0);
  if(o.kind==='sweep')return {rows:steps(o,false).map(v=>[v,at(0,{voltage:v}).re])};
  if(o.kind==='bode'){
    const rows=steps(o,true).map(f=>{const r=at(f);return [f,r.db,r.phase,r.gain]});
    const marker=at(bounded(o.marker,1e-6,1e9));
    return {rows,marker};
  }
  if(o.kind==='noise'){
    // One ampere test injection gives the Thevenin impedance with all
    // independent sources suppressed. Thermal equilibrium at a common T.
    const density=f=>Math.sqrt(4*1.380649e-23*(o.temp+273.15)*Math.max(0,at(f,{test:true}).re));
    const rows=steps(o,true).map(f=>[f,density(f)]);
    let integral=0;
    for(let i=1;i<rows.length;i++){
      const [a,x]=rows[i-1],[b,y]=rows[i];
      integral+=(b-a)*(x*x+4*density((a+b)/2)**2+y*y)/6;
    }
    return {rows,rms:Math.sqrt(integral)};
  }
  if(o.kind!=='tolerance')throw Error('range');
  const ids=c.components.filter(p=>['resistor','inductor','capacitor'].includes(p.type)).map(p=>p.id);
  if(ids.length>8||!ids.length)throw Error('budget');
  const tolerance=bounded(o.tolerance,0,90)/100,frequency=bounded(o.marker,0,1e9);
  let seed=bounded(o.seed,0,4294967295);
  if(!Number.isInteger(seed)||!Number.isInteger(o.runs))throw Error('range');
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function sample(coordinate){
    const scale=Object.fromEntries(ids.map((id,i)=>[id,1+tolerance*coordinate(i)]));
    const r=at(frequency,{scale});
    return frequency?r.gain:r.re;
  }
  const nominal=sample(()=>0);
  const corners=Array.from({length:2**ids.length},(_,mask)=>sample(i=>mask&(1<<i)?1:-1));
  const rows=Array.from({length:bounded(o.runs,1,1000)},(_,i)=>[i+1,sample(()=>random()*2-1)]);
  return {rows,nominal,corners,low:Math.min(...corners),high:Math.max(...corners)};
}
function steps(o,log){
  const count=bounded(o.points,2,401);
  if(!Number.isInteger(count))throw Error('range');
  bounded(o.start,log?1e-6:-100,log?1e9:100);bounded(o.end,o.start,log?1e9:100);
  if(o.end===o.start)throw Error('range');
  return Array.from({length:count},(_,i)=>log?o.start*(o.end/o.start)**(i/(count-1)):o.start+(o.end-o.start)*i/(count-1));
}
export function csv(rows){
  return rows.map(row=>row.map(v=>{
    let text=v==null?'':String(v);
    if(typeof v==='string'&&/^[\s]*[=+@-]/.test(text))text="'"+text;
    return '"'+text.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n');
}
export function designFiles(circuit){
  const c=validateCircuit(circuit),{nets,byPin}=netIndex(c);
  const units={ohms:'Ω',henries:'H',microfarads:'µF',volts:'V'};
  const bom=[['ID','type','value','unit','model']];
  const list=c.components.map(p=>{
    const key=values[p.type];
    const pins=Object.fromEntries(types[p.type].map(pin=>[pin,nets.indexOf(byPin.get(p.id+':'+pin))]));
    const {x,y,rotation,...model}=p;
    bom.push([p.id,p.type,p[key],units[key],JSON.stringify(model)]);
    return {model,pins};
  });
  const tp=[['net_id','net','pin','TP']];
  nets.forEach((net,i)=>net.pins.forEach(pin=>tp.push([i,net.name,pin,c.testPoints?.[pin]])));
  return {bom:csv(bom),points:csv(tp),netlist:JSON.stringify({schema:'ecschema.netlist/1',nets:nets.map(({name,pins,ground})=>({name,pins,ground})),parts:list,testPoints:c.testPoints??{}},null,2)};
}
const models={
  resistor:['ohms',{ohm:1,kohm:1e3,Mohm:1e6}],
  capacitor:['microfarads',{pF:1e-6,nF:.001,uF:1}],
  inductor:['henries',{uH:1e-6,mH:.001,H:1}]
};
// Exact allow-list. No execution or interpretation of vendor SPICE directives.
export function importModel(circuit,raw,target){
  const c=validateCircuit(circuit),p=c.components.find(p=>p.id===target);
  if(typeof raw!=='string'||raw.length>4096)throw Error('model');
  let m;
  try{m=JSON.parse(raw)}catch{throw Error('model')}
  const exact=(keys)=>Object.keys(m).sort().join(',')===keys.sort().join(',');
  if(!p||m?.type!==p.type||!Array.isArray(m.pins)||JSON.stringify(m.pins)!==JSON.stringify(types[p.type]))throw Error('mapping');
  if(p.type==='diode'&&exact(['type','pins','kneeV','seriesOhm'])){
    p.diodeModel={kneeV:bounded(m.kneeV,.05,3),seriesOhm:bounded(m.seriesOhm,.001,100)};
  }else if(Object.hasOwn(models,p.type)&&exact(['type','pins','value','unit'])){
    const [key,units]=models[p.type];
    if(typeof m.unit!=='string'||!Object.hasOwn(units,m.unit)||!Number.isFinite(m.value))throw Error('mapping');
    p[key]=m.value*units[m.unit];
  }else throw Error('unsupported');
  return validateCircuit(c);
}
