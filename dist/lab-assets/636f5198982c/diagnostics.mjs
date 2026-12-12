import { templateCircuit } from './templates.mjs';
import { endpoints, part, wire, copy, validateCircuit } from './model.mjs';
import { TransientRun } from './transient.mjs';
import { emptyScope } from './scope.mjs';
import { solve } from './solver.mjs';

// Measurements always come from an isolated copy, never the open document.
export const audioCases = [
  {id:'channel',slug:'sound-system-mixer',title:['Satu masukan hilang','Missing input'], pin:'U1:out', component:'S1',
    fault:'open', field:'closed', damaged:false, bad:.4, good:1,
    hint:['Bandingkan dua masukan sebelum mengukur keluaran mixer.','Compare both inputs before measuring the mixer output.']},
  {id:'peaks',slug:'sound-system-mixer',title:['Puncak sinyal mendatar','Flat peaks'],pin:'U1:out',component:'R3',
    fault:'gain',field:'ohms',damaged:100000,bad:4,good:1,
    hint:['Periksa penguatan dan batas ayunan pada mixer.','Inspect the gain and output swing at the mixer.']},
  {id:'filter',slug:'sound-system-tone',title:['Nada melemah','Tone loss'],pin:'T1:c',component:'C1',
    fault:'tone',field:'microfarads',damaged:22,bad:.0767,good:.5833,
    hint:['Bandingkan masukan dan keluaran filter pada 20 Hz.','Compare the filter input and output at 20 Hz.']},
  {id:'output',slug:'sound-system-output',title:['Beban senyap','Silent load'],pin:'R7:a',component:'S3',
    fault:'load',field:'closed',damaged:false,bad:0,good:.25,
    hint:['Bandingkan penggerak dan tegangan pada beban.','Compare the driver with the voltage at the load.']}
];

export const faults = {
  open:['Kontak S1 terbuka','Open S1 contact'], gain:['Umpan balik R3 terlalu tinggi','Excess feedback resistance R3'],
  tone:['Kapasitansi C1 terlalu besar','Excess C1 capacitance'],load:['Kontak S3 terbuka','Open S3 contact']
};
export const repairs = {
  open:['Tutup S1','Close S1'],gain:['Pulihkan R3 ke 20 kΩ','Restore R3 to 20 kΩ'],
  tone:['Pasang C1 2,2 µF','Fit C1 at 2.2 µF'],load:['Tutup S3','Close S3']
};

export function injectFault(original, target, kind, value) {
  const circuit = copy(original);
  const component = circuit.components.find(p=>p.id===target);
  const link = circuit.wires.find(w=>w.id===target);
  if (kind==='wire-open' && link) circuit.wires = circuit.wires.filter(w=>w!==link);
  else if (kind==='contact' && link) {
    const bridge=part(circuit,'resistor',0,0);
    bridge.ohms=value;
    circuit.components.push(bridge);
    const end=link.b;
    link.b=bridge.id+':a';
    wire(circuit,bridge.id+':b',end);
  } else if (!component) throw Error('target');
  else if (kind==='open') {
    if(component.type==='switch') component.closed=false;
    else circuit.wires=circuit.wires.filter(w=>![w.a,w.b].some(p=>p.startsWith(component.id+':')));
  } else if(kind==='short' && ['resistor','switch','diode','led','capacitor','inductor'].includes(component.type)){
    const pins=endpoints(circuit).filter(k=>k.startsWith(target+':'));
    if(!wire(circuit,pins[0],pins[1]))throw Error('incompatible');
  } else if(kind==='drift' && component.type==='resistor') component.ohms=value;
  else if(kind==='capacitance' && component.type==='capacitor') component.microfarads=value;
  else if(kind==='supply' && component.type==='battery') component.volts=value;
  else if(kind==='mute' && component.type==='generator') {
    // Use an ideal zero-volt path instead of an out-of-range source.
    const links = circuit.wires.filter(w=>w.a===target+':p'||w.b===target+':p');
    for(const w of links) if(w.a===target+':p') w.a=target+':n';else w.b=target+':n';
  } else throw Error('incompatible');
  return validateCircuit(circuit);
}

export function audioCircuit(def, repaired, lang='en') {
  const c=templateCircuit(def.slug,lang);
  if(!repaired) c.components.find(p=>p.id===def.component)[def.field]=def.damaged;
  return c;
}

export function captureSignal(circuit,{pin,ref='G1:g',mode='vpp',powered=true,ms=1000}) {
  const c=validateCircuit(circuit), pins=new Set(endpoints(c));
  if(!pins.has(pin)||!pins.has(ref))throw Error('terminal');
  const ch1=c.scope?.ch1 ?? pin;
  const sources=c.components.filter(p=>['generator','switch','battery'].includes(p.type)).map(p=>[p.id,p.signal??p.closed??p.volts]);
  if (!powered) throw Error('power');
  if (mode==='dc') {
    const r=solve(c),value=r.voltageBetween(pin,ref);
    if(!Number.isFinite(value))throw Error('floating');
    return {sources,pin,ref,mode,powered,ms:0,value,unit:'V',trace:[],warnings:r.warnings};
  }
  if(mode!=='vpp'||!Number.isFinite(ms)||ms<=0||ms>2000)throw Error('range');
  c.scope={...emptyScope(),...c.scope,ch1,ch2:pin,reference:ref};
  const run=new TransientRun();
  run.synchronize(c);
  let r;
  for(let t=0;t<ms;t+=50){
    const step=run.advance(c,Math.min(ms-t,50));
    r=step.result;
    if (!step.advanced)throw Error(r.warnings[0]?.code??'stopped');
  }
  const samples=run.scopeSamples.filter(x=>x.time>=ms*.00075 && Number.isFinite(x.ch2));
  if(samples.length<3)throw Error('samples');
  const values=samples.map(x=>x.ch2);
  const min=Math.min(...values),max=Math.max(...values);
  const stride=Math.max(1,Math.ceil(samples.length/360));
  const trace=samples.filter((_,i)=>i%stride===0||i===samples.length-1).map(x=>[x.time,x.ch1,x.ch2]);
  const display=trace.flatMap(row=>row.slice(1)).filter(Number.isFinite);
  return {sources,pin,ref,ch1,mode,powered,ms,unit:'Vpp',value:max-min,min,max,
    timeDiv:(trace.at(-1)[0]-trace[0][0])/10,scale:(Math.max(...display)-Math.min(...display))/4,
    trace,warnings:r.warnings};
}

export function beginCase(id,mode='guided') {
  if(!audioCases.some(x=>x.id===id))throw Error('case');
  return {version:1,id,mode,revision:1,stage:'measure',hypothesis:'',evidence:[],diagnosis:null,action:null};
}
export const caseDefinition = session => audioCases.find(def=>def.id===session.id);
export function storeEvidence(session,reading) {
  const entry={...copy(reading),id:crypto.randomUUID(),caseId:session.id,revision:session.revision};
  session.evidence.push(entry);
  if (session.evidence.length>8)session.evidence.splice(session.evidence[0].id===session.diagnosis?.evidenceId?1:0,1);
  return entry;
}
function checkEvidence(session,entry,target) {
  const def=caseDefinition(session);
  if(!entry||entry.caseId!==session.id||entry.revision!==session.revision)return 'stale';
  if(!entry.powered)return 'power';
  const expected=audioCircuit(def,!!session.action).components.filter(p=>['generator','switch','battery'].includes(p.type)).map(p=>[p.id,p.signal??p.closed??p.volts]);
  if(JSON.stringify(expected)!==JSON.stringify(entry.sources))return 'power';
  if(entry.pin!==def.pin||entry.ref!=='G1:g')return 'point';
  if(entry.mode!=='vpp'||entry.ms!==1000||!entry.trace?.length||!entry.trace.every(row=>Array.isArray(row)&&row.length===3&&row.every(Number.isFinite)))return 'mode';
  if(!Number.isFinite(entry.value)||Math.abs(entry.value-target)>Math.max(.001,target*.015))return 'value';
  return 'ok';
}
export function diagnose(session,choice,evidenceId) {
  if(session.stage!=='measure')return 'stage';
  if(!session.hypothesis || choice!==session.hypothesis)return 'hypothesis';
  const def=caseDefinition(session);
  const check=checkEvidence(session,session.evidence.find(e=>e.id===evidenceId),def.bad);
  if(check!=='ok')return check;
  if(choice!==def.fault)return 'cause';
  session.diagnosis={choice,evidenceId};
  session.stage='repair';
  return 'ok';
}
export function repair(session,action) {
  if(session.stage!=='repair'||!session.diagnosis)return 'stage';
  if(action!==caseDefinition(session).fault)return 'repair';
  session.revision++;session.action=action;session.stage='verify';
  return 'ok';
}
export function verifyCase(session,evidenceId) {
  if(session.stage!=='verify'||!session.action)return 'stage';
  const check=checkEvidence(session,session.evidence.find(e=>e.id===evidenceId),caseDefinition(session).good);
  if(check==='ok')session.stage='complete';
  return check;
}
export function resumeCase(value){
  if (value?.version!==1 || !['guided','exam'].includes(value.mode) || !caseDefinition(value) || !Array.isArray(value.evidence) || value.evidence.length>8) return null;
  const current=beginCase(value.id,value.mode);
  current.hypothesis=Object.hasOwn(faults,value.hypothesis)?value.hypothesis:'';
  current.evidence=value.evidence.filter(x=>x && typeof x.id==='string' && Array.isArray(x.trace)&&x.trace.length<=361&&
    x.trace.every(row=>Array.isArray(row)&&row.length===3&&row.every(v=>v===null||Number.isFinite(v)))&&Number.isFinite(x.value));
  if(value.diagnosis)diagnose(current,value.diagnosis.choice,value.diagnosis.evidenceId);
  if(value.action)repair(current,value.action);
  if(value.stage==='complete')for(const e of current.evidence)if(verifyCase(current,e.id)==='ok')break;
  return current;
}
