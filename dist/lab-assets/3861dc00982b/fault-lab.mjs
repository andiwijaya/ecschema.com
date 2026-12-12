import { referenceCircuit } from './analog.mjs';
import { templateCircuit } from './templates.mjs';
import { solve } from './solver.mjs';
import { part, wire, validateCircuit } from './model.mjs';
import { injectFault } from './diagnostics.mjs';
import { clockExperiment, valueAt, analyzeEdges } from './digital.mjs';
import { TransientRun } from './transient.mjs';

// Targets are engineering references, never substituted for instrument data.
const define=(id,fixture,pin,mode,good,bad,title,fault,repair)=>({id,fixture,pin,mode,good,bad,title,fault,repair});
export const scenarios=[
  define('line','divider','R1:b','dc',6,12,['Tegangan atas tinggi','High upper node'],['Jalur tengah putus','Broken midpoint wire'],['Sambung R1 ke R2','Reconnect R1 to R2']),
  define('resistor','divider','R2:a','dc',6,0,['Tidak ada arus','No current'],['R1 putus','Open R1'],['Ganti R1','Replace R1']),
  define('short','divider','R1:a','ma',6,12,['Arus naik','Excess current'],['R2 terhubung singkat','R2 shorted'],['Lepas pintasan R2','Remove the R2 bypass']),
  define('drift','divider','R2:a','dc',6,3,['Rasio berubah','Ratio changed'],['R1 naik ke 3 kΩ','R1 drift to 3 kΩ'],['Pulihkan R1 ke 1 kΩ','Restore R1 to 1 kΩ']),
  define('contact','divider','R2:a','dc',6,4.8,['Drop saat dibebani','Loaded drop'],['Kontak 500 Ω','500 Ω contact resistance'],['Bersihkan kontak','Clean the contact']),
  define('leak','rc','C1:a','end',12,6,['Pengisian tidak penuh','Incomplete charge'],['C1 bocor','Leaky C1'],['Hilangkan kebocoran C1','Restore C1 insulation']),
  define('loss','rc','C1:a','end',7.585,11.999,['Respons terlalu cepat','Fast response'],['C1 tinggal 10 µF','C1 reduced to 10 µF'],['Pasang C1 100 µF','Fit a 100 µF C1']),
  define('esr','rc','R1:b','end',.1194,6.03,['Lonjakan tegangan','Voltage jump'],['ESR C1 naik','High C1 ESR'],['Ganti dengan C1 ESR rendah','Fit a low ESR C1']),
  define('bridge','rectifier-full-wave','R2:a','end',19.385,0,['Satu setengah siklus hilang','Missing half cycle'],['D1 jembatan putus','Open bridge diode D1'],['Ganti D1','Replace D1']),
  define('bias','npn-switch','Q1:b','dc',.71,0,['Basis rendah','Low base voltage'],['Bias R2 putus','Open R2 bias path'],['Perbaiki bias R2','Repair the R2 bias path']),
  define('transistor','npn-switch','R1:b','dc',.21,12,['Kolektor tinggi','High collector voltage'],['Kolektor Q1 putus','Q1 collector open'],['Ganti Q1','Replace Q1']),
  define('regulator','regulator','VR1:out','dc',11.997,8.998,['Keluaran catu turun','Low supply output'],['Regulator dropout','Regulator in dropout'],['Pulihkan masukan 16 V','Restore the 16 V input']),
  define('ripple','power-supply-12v','C1:a','vpp',.38,3.72,['Riak berlebih','Excess ripple'],['Kapasitor reservoir melemah','Depleted reservoir capacitor'],['Pulihkan 470 µF','Restore 470 µF']),
  define('clipping','opamp-inverting','U2:out','vpp',2,12,['Puncak rata','Flat peaks'],['Masukan berlebih','Input overdrive'],['Atur masukan 1 Vpp','Set input to 1 Vpp']),
  define('distort','signal-waveforms','R1:b','vpp',4,1.7,['Gelombang asimetris','Asymmetric waveform'],['Dioda menjepit keluaran','Unwanted diode clamp'],['Lepas penjepit','Remove the clamp']),
  define('mute','signal-waveforms','R1:b','vpp',4,0,['Jejak datar','Flat trace'],['Sumber terputus','Disconnected source'],['Hubungkan generator','Reconnect generator']),
  define('clock','logic','CLK','edges',8,0,['Penghitung berhenti','Stopped counter'],['Clock hilang','Clock missing'],['Pulihkan clock','Restore clock']),
  define('missing','logic','CLK','edges',8,7,['Hitungan tertinggal','Count falls behind'],['Satu pulsa hilang','Missing pulse'],['Pulihkan pulsa ketiga','Restore pulse three']),
  define('stuck','logic','Q0','edges',4,0,['Bit tidak berubah','Static bit'],['Q0 macet tinggi','Stuck-high Q0'],['Pulihkan Q0','Release Q0']),
  define('pwm','logic','PWM','duty',25,100,['Beban terus aktif','Load always on'],['PWM macet tinggi','Stuck-high PWM'],['Pulihkan duty 25%','Restore 25% duty']),
  define('intermittent','divider','R2:a','vpp',0,6,['Gangguan berkala','Periodic failure'],['Kontak terputus berkala','Intermittent contact'],['Ganti kontak','Replace contact']),
  define('double','divider','R2:a','dc',6,12/4.5,['Rasio dan kontak bermasalah','Ratio and contact faults'],['R1 dan kontak bermasalah','Both R1 and contact faults'],['Pulihkan R1 dan kontak','Repair R1 and contact'])
];
const item=(c,id)=>c.components.find(p=>p.id===id);
export const scenarioById=id=>scenarios.find(s=>s.id===id);
const durations={leak:1000,loss:100,esr:1,bridge:5,ripple:240,clipping:100,distort:100,mute:100,intermittent:1000};
export const duration=d=>d.fixture==='logic'?8:durations[d.id]??0;
export const units={dc:'V',end:'V',vpp:'Vpp',edges:'↑',duty:'%',ma:'mA'};
export function fixtureCircuit(d,stage='fault',language='en'){
  if(d.fixture==='logic')return null;
  let c;
  if(d.fixture==='divider'||d.fixture==='rc')c=referenceCircuit(d.fixture);
  else if(d.fixture==='regulator'){
    c=referenceCircuit('divider');c.wires=[];c.components.splice(1,1);
    const vr=part(c,'regulator',0,-100);c.components.push(vr);
    item(c,'R2').ohms=470;item(c,'B1').volts=16;
    wire(c,'B1:p','VR1:high');wire(c,'VR1:out','R2:a');wire(c,'VR1:low','G1:g');wire(c,'B1:n','G1:g');wire(c,'R2:b','G1:g');
    delete c.testPoints;delete c.netLabels;
  }else c=templateCircuit(d.fixture,language);
  if(d.fixture==='signal-waveforms'){
    const load=part(c,'resistor',605,195);load.ohms=1e7;load.rotation=90;
    c.components.push(load);
    c.wires=c.wires.filter(w=>!(w.a==='@output'&&w.b==='@return'));
    wire(c,'R1:b',load.id+':a');wire(c,load.id+':b','G1:g');
  }
  c.meter=null;c.scope=null;
  if(stage==='healthy')return validateCircuit(c);
  if(d.id==='resistor')return injectFault(c,'R1','open');
  if(d.id==='short')return injectFault(c,'R2','short');
  if(d.id==='drift'||d.id==='double'&&stage!=='partial')item(c,'R1').ohms=3000;
  if(['contact','line','double','intermittent'].includes(d.id)){
    const link=c.wires.find(w=>w.a==='R1:b');
    return injectFault(c,link.id,['line','intermittent'].includes(d.id)?'wire-open':'contact',500);
  }
  if(d.id==='leak'){
    const r=part(c,'resistor',350,0);c.components.push(r);wire(c,r.id+':a','C1:a');wire(c,r.id+':b','C1:b');
  }
  if(d.id==='esr')return injectFault(c,c.wires.find(w=>w.a==='R1:b').id,'contact',1000);
  if(d.id==='loss')item(c,'C1').microfarads=10;
  if(d.id==='bridge')return injectFault(c,'D1','open');
  if(d.id==='bias')return injectFault(c,'R2','open');
  if(d.id==='transistor')c.wires=c.wires.filter(w=>![w.a,w.b].includes('Q1:c'));
  if(d.id==='regulator')item(c,'B1').volts=11;
  if(d.id==='ripple')item(c,'C1').microfarads=47;
  if(d.id==='clipping')item(c,'FG1').signal.amplitude=6;
  if(d.id==='distort'){
    const diode=part(c,'diode',700,195);c.components.push(diode);
    wire(c,diode.id+':a','R1:b');wire(c,diode.id+':k','G1:g');
  }
  if(d.id==='mute')return injectFault(c,c.wires.find(w=>w.b==='R1:a'||w.a==='R1:a').id,'wire-open');
  return validateCircuit(c);
}
export function recordScenario({id,stage='fault',pin,mode,powered=true,revision=1}){
  const d=scenarioById(id);
  if(!d||!['fault','partial','healthy'].includes(stage)||!powered)throw Error('power');
  const ms=duration(d),trace=[],ref=d.fixture==='logic'?'0':'G1:g';
  let value,sources;
  if(d.fixture==='logic'){
    const bad=stage!=='healthy';
    const {trace:edges}=clockExperiment({kind:'counter',ideal:true,fault:bad?id:'',cycles:8});
    const pwm=clockExperiment({kind:'divider',ideal:true,duty:25,cycles:8}).trace;
    const stuck=bad&&id==='pwm';
    const read=(name,t)=>name==='PWM'?(stuck?1:valueAt(pwm,'CLK',t)):valueAt(edges,name,t);
    for(let i=0;i<=128;i++){
      const t=i/16000;
      trace.push([t,read('CLK',t),read(pin,t)]);
    }
    if(mode==='duty')value=trace.slice(0,-1).filter(r=>r[2]===1).length*100/128;
    else if(mode==='edges')value=analyzeEdges(trace.map(([t,,v])=>[t,pin,v]),pin).edges.length;
    else throw Error('mode');
    sources=[['clockHz',1000],['cycles',8]];
  }else{
    const c=fixtureCircuit(d,stage);
    sources=c.components.filter(p=>['battery','generator','switch'].includes(p.type)).map(p=>[p.id,p.signal??p.volts??p.closed]);
    const source=c.components.find(p=>['generator','battery'].includes(p.type));
    function sample(t,r){
      const v=mode==='ma'?r.parts.get(pin.split(':')[0])?.current*1000:r.voltageBetween(pin,ref);
      if(!Number.isFinite(v))throw Error('floating');
      trace.push([t,r.voltageBetween(source.id+':p',source.id+':n'),v]);
    }
    if(d.id==='intermittent'){
      const good=solve(fixtureCircuit(d,'healthy')),fault=solve(c);
      for(let i=0;i<=100;i++)sample(i/100,[2,6,9].includes(Math.floor(i/10))?fault:good);
    }else if(ms){
      const run=new TransientRun();
      sample(0,run.synchronize(c));
      // Resolve the valleys over the last four rectified cycles. In a first
      // estimate, 25 mA for 7 ms across 47 µF gives 3.72 V of ripple.
      const ripple=d.id==='ripple';
      const count=ripple?320:100;
      if(ripple){
        const warm=run.advance(c,200);
        if(!warm.advanced)throw Error('stopped');
        sample(.2,warm.result);
      }
      for(let i=1;i<=count;i++){
        const step=run.advance(c,(ripple?40:ms)/count);
        if(!step.advanced)throw Error('stopped');
        sample(ripple?.2+i*.04/count:i*ms/1000/count,step.result);
      }
    }else sample(0,solve(c));
    const values=trace.filter(([t])=>d.id!=='ripple'||t>=.2).map(row=>row[2]);
    value=mode==='vpp'?Math.max(...values)-Math.min(...values):values.at(-1);
  }
  return {id,revision,mode,powered,pin,ref,ms,value,unit:units[mode],trace,sources,scale:Math.max(...trace.map(r=>Math.abs(r[2])))};
}
export const startScenario=(id,exam=false)=>({version:1,id,exam,revision:1,stage:'fault',phase:'measure',hypothesis:'',proof:null,reading:null,action:''});
export function checkRecord(session,record,final=false){
  const d=scenarioById(session.id);
  if(!record||record.id!==session.id||record.revision!==session.revision)return 'stale';
  if(!record.powered||!Array.isArray(record.sources))return 'power';
  if(record.pin!==d.pin||record.ref!==(d.fixture==='logic'?'0':'G1:g'))return 'point';
  if(record.mode!==d.mode||record.unit!==units[d.mode])return 'mode';
  const expected=d.fixture==='logic'?[['clockHz',1000],['cycles',8]]:fixtureCircuit(d,session.stage).components.filter(p=>['battery','generator','switch'].includes(p.type)).map(p=>[p.id,p.signal??p.volts??p.closed]);
  if(JSON.stringify(record.sources)!==JSON.stringify(expected))return 'power';
  const trace=record.trace;
  if(record.ms!==duration(d)||!Array.isArray(trace)||!trace.length||trace.length>361||trace[0]?.[0]!==0||
    Math.abs(trace.at(-1)?.[0]*1000-record.ms)>1e-7||!trace.every((r,i)=>Array.isArray(r)&&r.length===3&&r.every(Number.isFinite)&&(!i||r[0]>trace[i-1][0])))return 'duration';
  if(final&&session.stage!=='healthy')return 'remaining';
  const target=final?d.good:d.bad;
  const tolerance=['edges','duty'].includes(d.mode)?0:d.id==='ripple'?(final?.05:.2):d.id==='bias'||d.id==='transistor'?.045:Math.max(.004,Math.abs(target)*.012);
  if(!Number.isFinite(record.value)||Math.abs(record.value-target)>tolerance)return 'value';
  if(d.id==='intermittent'&&(trace.length!==101||trace.some(([t,,v],i)=>Math.abs(v-(!final&&[2,6,9].includes(Math.floor(i/10))?0:6))>.005)))return 'duration';
  return 'ok';
}
export function submitScenario(s){
  if(!s.hypothesis)return 'hypothesis';
  if(!['measure','verify'].includes(s.phase))return 'stage';
  const final=s.phase==='verify';
  const code=checkRecord(s,s.reading,final);
  if(code!=='ok')return code;
  if(s.hypothesis!==s.id)return 'cause';
  if(final){s.phase='complete';return 'ok'}
  s.proof=s.reading;s.phase='repair';return 'ok';
}
export function fixScenario(s,action){
  if(!s.proof||!(s.phase==='repair'||s.stage==='partial'))return 'stage';
  const partial=s.id==='double'&&action==='drift';
  if(!partial&&action!==s.id)return 'repair';
  if(partial&&s.stage==='partial')return 'remaining';
  s.revision++;s.action=action;s.stage=partial?'partial':'healthy';s.phase='verify';
  return 'ok';
}
export function recoverScenario(value){
  if(value?.version!==1||!scenarioById(value.id))return null;
  const s=startScenario(value.id,!!value.exam);
  if(scenarioById(value.hypothesis))s.hypothesis=value.hypothesis;
  if(value.proof){
    s.reading=value.proof;
    if(submitScenario(s)!=='ok')return startScenario(value.id,s.exam);
    if(value.revision===3&&s.id==='double')fixScenario(s,'drift');
    if(value.action&&fixScenario(s,value.action)!=='ok')return startScenario(s.id,s.exam);
  }
  if(value.reading&&checkRecord(s,value.reading,s.phase==='verify')==='ok')s.reading=value.reading;
  if(value.phase==='complete')submitScenario(s);
  return s;
}
