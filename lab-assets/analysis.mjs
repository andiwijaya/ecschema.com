import { copy, endpoints } from './model.mjs';
import { measurePage, analogPage, exchangePage } from './analog-ui.mjs';
import { digitalPage } from './digital-ui.mjs';
import { faultPage } from './fault-ui.mjs';
import { viewOf, svg, circuitBounds } from './schematic.mjs';
import { audioCases, audioCircuit, faults, repairs, beginCase, resumeCase, storeEvidence, diagnose, repair, verifyCase, injectFault } from './diagnostics.mjs';

// Use text nodes for imported circuit names, part labels and analysis output.
export function node(tag, text, attrs={}) {
  const el=document.createElement(tag);
  for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
  if(text!=null)el.textContent=text;
  return el;
}
export function group(parent,cls='bench-group') {
  const el=node('div',null,{class:cls});parent.append(el);return el;
}
export function button(parent,key,label,act,primary=false) {
  const el=node('button',label,{type:'button','data-bench':key,class:primary?'primary':''});
  el.addEventListener('click',act);parent.append(el);return el;
}
export function field(parent,key,label,options,value,attrs={}) {
  const wrap=node('label',label);
  const el=node(options?'select':'input',null,{'data-field':key,...attrs});
  if(options)for(const item of options){
    const [id,title]=Array.isArray(item)?item:[item,item];
    el.append(new Option(title,id));
  }
  if(value!=null)el.value=value;
  wrap.append(el);parent.append(wrap);return el;
}
export function download(name,content,type='text/csv') {
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=node('a',null,{download:name,href:url});a.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
export function plot(target,series,label,{digital=false}={}) {
  const chart=svg('svg',{viewBox:'0 0 660 230',class:'bench-chart',role:'img','aria-label':label});
  const values=series.flatMap(s=>s.data).filter(([x,y])=>Number.isFinite(x)&&Number.isFinite(y));
  if(!values.length)return;
  const extent=i=>values.reduce(([a,b],p)=>[Math.min(a,p[i]),Math.max(b,p[i])],[Infinity,-Infinity]);
  const [x0,x1]=extent(0),[y0,y1]=extent(1);
  const x=t=>54+(t-x0)*592/(x1-x0||1);
  const y=v=>y0===y1?107:184-(v-y0)*156/(y1-y0);
  for(let i=0;i<=10;i++)chart.append(svg('line',{x1:54+i*59.2,x2:54+i*59.2,y1:20,y2:192,stroke:'#315268'}));
  for(let i=0;i<=4;i++){
    const h=28+i*39;
    chart.append(svg('line',{x1:54,x2:646,y1:h,y2:h,stroke:'#315268'}));
    if(y0===y1 && i!==2)continue;
    const raw=y1-i*(y1-y0)/4;
    const label=Math.abs(raw)<Math.max(1e-14,(y1-y0)*1e-6)?'0':String(+raw.toPrecision(3));
    chart.append(svg('text',{x:50,y:h+5,'text-anchor':'end',...(label.length>5?{textLength:46,lengthAdjust:'spacingAndGlyphs'}:{})},label));
  }
  for(const [i,line] of series.entries()) {
    const color=['#6ce4dc','#ffd063','#f49bea','#8ebaff'][i%4];
    let path='',start=true;
    for(const [t,v] of line.data){
      if(!Number.isFinite(v)||!Number.isFinite(t)){start=true;continue;}
      path+=start?'M'+x(t)+' '+y(v):digital?'H'+x(t)+'V'+y(v):'L'+x(t)+' '+y(v);
      start=false;
    }
    chart.append(svg('path',{d:path,fill:'none',stroke:color,'stroke-width':2}));
    chart.append(svg('text',{x:54+i*146,y:16,fill:color},line.name));
  }
  chart.append(svg('text',{x:54,y:216},String(+x0.toPrecision(6))),svg('text',{x:646,y:216,'text-anchor':'end'},String(+x1.toPrecision(6))));
  chart.append(svg('text',{x:350,y:216,'text-anchor':'middle'},label));
  target.append(chart);
}
const errors={
  terminal:['Pilih dua terminal yang tersedia.','Choose two available terminals.'],
  power:['Periksa kondisi sumber dan sakelar.','Check the power supply and switch states.'],
  point:['Titik ini belum membedakan gangguan. Periksa juga referensi.','This point does not isolate the fault. Check the reference too.'],
  mode:['Gunakan Vpp dan rekam selama 1 s.','Use Vpp and record for 1 s.'],
  value:['Bukti belum menunjukkan kondisi yang diminta.','The reading does not establish the required condition.'],
  stale:['Ukur lagi pada revisi saat ini.','Measure again on this revision.'],
  hypothesis:['Pilih hipotesis dahulu.','Choose a hypothesis first.'],
  cause:['Gejala dan bukti tidak mendukung hipotesis itu.','The evidence does not support that hypothesis.'],
  repair:['Tindakan ini belum mengatasi gangguan.','That action does not resolve the fault.'],
  floating:['Tegangan tidak terdefinisi. Periksa referensi dan jalur balik.','Undefined voltage. Check the reference and return path.'],
  range:['Nilai di luar rentang.','Value out of range.'],
  samples:['Sampel tidak cukup. Periksa koneksi atau tambah waktu rekam.','Too few samples. Check connections or increase the record length.'],
  incompatible:['Pilih gangguan yang cocok dengan komponen atau kabel.','Choose a fault compatible with the part or wire.'],
  stopped:['Perhitungan dihentikan. Periksa rangkaian dan resolusi.','Calculation stopped. Check the circuit and resolution.'],
  failed:['Periksa data masukan dan batas model.','Check the input and model limits.']
};

export function openAnalysis({circuit,language,strings,initial,caseId,onClose,apply}) {
  const dialog=node('dialog',null,{class:'analysis-bench','aria-labelledby':'bench-title',lang:language});
  const header=group(dialog,'bench-head');
  const title=node('h2','',{id:'bench-title'});header.append(title);
  const locale=button(header,'language','',()=>{language=language==='id'?'en':'id';render()});
  const close=button(header,'close','',()=>dialog.close());
  const nav=group(dialog,'bench-nav');
  const body=group(dialog,'bench-body');
  const status=group(dialog,'bench-status'), note=node('span','',{role:'status'});
  status.append(note);
  let worker=null,tab=initial,timeout;
  const t=(id,en)=>language==='id'?id:en;
  const format=n=>Number.isFinite(n)?new Intl.NumberFormat(language,{maximumSignificantDigits:6}).format(n):'—';
  function stop(){
    clearTimeout(timeout);worker?.terminate();worker=null;
    cancel.hidden=true;dialog.removeAttribute('aria-busy');
  }
  function say(message='',error=false){
    note.textContent=message;note.classList.toggle('error',error);
  }
  function fail(reason,labels={}) {
    const code=reason?.message??reason;
    const label=Object.hasOwn(labels,code)?labels[code]:Object.hasOwn(errors,code)?errors[code]:errors.failed;
    say(t(...label),true);
  }
  const cancel=button(status,'cancel','',()=>{stop();say(t('Dibatalkan.','Cancelled.'))});
  function run(job,onResult,labels={}){
    stop();
    try {
      const task=new Worker(new URL('./analysis-worker.mjs',import.meta.url),{type:'module'});
      worker=task;cancel.hidden=false;dialog.setAttribute('aria-busy','true');
      say(t('Menghitung…','Calculating…'));
      const abort=code=>{if(task===worker){stop();fail(code,labels)}};
      task.onerror=()=>abort('failed');
      task.onmessage=({data})=>{
        if(task!==worker)return;
        if(data.error){abort(data.error);return;}
        stop();say();
        try { onResult(data.result); } catch(e){fail(e,labels)}
      };
      timeout=setTimeout(()=>abort('stopped'),90000);
      task.postMessage(job);
    } catch(e){stop();fail(e,labels)}
  }
  const tabs={
    measure:['Ukur','Measure'],analog:['Analog','Analog'],digital:['Digital','Digital'],diagnosis:['Diagnosis','Diagnosis'],exchange:['Data','Data']
  };
  const context={t,format,body,dialog,run,stop,fail,say,apply,circuit,strings};
  function render(){
    stop();say();
    if(!Object.hasOwn(tabs,tab))tab='measure';
    dialog.lang=language;
    title.textContent=t('Analisis rangkaian','Circuit analysis');
    locale.textContent=t('EN','ID');locale.setAttribute('aria-label',t('Switch to English','Ganti ke bahasa Indonesia'));
    close.textContent=t('Tutup','Close');cancel.textContent=t('Batalkan','Cancel');
    nav.replaceChildren();body.replaceChildren();body.scrollTop=0;
    for(const [id,label] of Object.entries(tabs)){
      const control=button(nav,id,t(...label),()=>{tab=id;render();nav.querySelector('[aria-pressed=true]').focus()});
      control.setAttribute('aria-pressed',id===tab);
    }
    Object.assign(context,{language,caseId});
    if(tab==='diagnosis')diagnosisPage(context,id=>{caseId=id;render()});
    if(tab==='measure')measurePage(context);
    if(tab==='digital')digitalPage(context);
    if(tab==='analog')analogPage(context);
    if(tab==='exchange')exchangePage(context);
  }
  body.addEventListener('input',()=>{if(worker){stop();say(t('Masukan berubah. Ukur lagi.','Input changed. Measure again.'))}},true);
  dialog.addEventListener('close',()=>{stop();dialog.remove();onClose()},{once:true});
  document.body.append(dialog);render();dialog.showModal();
}

function diagnosisPage(ctx,refresh) {
  const {body,t,language,caseId,format,strings,circuit,fail,say,run}=ctx;
  if(caseId?.startsWith('fault-'))return faultPage(ctx,refresh);
  const choices=group(body);
  button(choices,'faults',t('22 kasus lanjutan','22 advanced cases'),()=>refresh('fault-line'));
  const def=audioCases.find(c=>c.id===caseId)??audioCases[0];
  const key='ecschema.diagnosis.v1.'+def.id;
  let session;
  try {session=resumeCase(JSON.parse(localStorage.getItem(key)))}catch{}
  if(session?.id!==def.id)session=beginCase(def.id);
  const free=caseId==='free';
  const mode=field(choices,'method',t('Mode latihan','Practice mode'),[['guided',t('Terpandu','Guided')],['exam',t('Ujian','Exam')],['free',t('Bebas','Free')]], free?'free':session.mode);
  function save(){
    try {localStorage.setItem(key,JSON.stringify(session));return true}
    catch{say(t('Penyimpanan tidak tersedia. Progres hanya untuk sesi ini.','Storage unavailable. Progress lasts only for this session.'),true);return false}
  }
  mode.onchange=()=>{
    if(mode.value==='free')return refresh('free');
    session=beginCase(def.id,mode.value);save();refresh(def.id);
  };
  if(free)return freePage(ctx);
  const select=field(choices,'case',t('Kasus audio','Audio case'),audioCases.map(x=>[x.id,t(...x.title)]),def.id);
  select.onchange=()=>refresh(select.value);
  button(choices,'restart',t('Mulai ulang','Restart'),()=>{session=beginCase(def.id,session.mode);save();draw()});
  const panel=group(body,'bench-panel');
  function draw(){
    ctx.stop();panel.replaceChildren();
    const guided=session.mode==='guided', done=session.stage==='complete';
    const c=audioCircuit(def,!!session.action,language);
    const stage={measure:t('Ukur gejala','Measure the symptom'),repair:t('Perbaiki','Repair'),verify:t('Uji ulang','Retest'),complete:t('Lulus','Passed')}[session.stage];
    const heading=node('h3',stage+' · '+t(...def.title),{'data-stage':session.stage});panel.append(heading);
    panel.append(node('p',t('Kondisi sehat','Healthy target')+' · '+def.pin+' / G1:g · '+format(def.good)+' Vpp · 1 s'));
    if(guided&&!done)panel.append(node('p',t(...def.hint)));
    const track=group(panel,'bench-grid'),left=group(track,'bench-column'),right=group(track,'bench-column');
    const list=entries=>[['',t('Pilih…','Select…')],...Object.entries(entries).map(([id,pair])=>[id,t(...pair)])];
    if(session.stage==='measure'){
      const input=field(left,'hypothesis',t('Hipotesis','Hypothesis'),list(faults),session.hypothesis);
      input.onchange=()=>{session.hypothesis=input.value;save()};
    }
    const last=session.evidence.at(-1);
    if(session.stage==='measure'||session.stage==='verify'){
      probes(ctx,left,c,undefined,result=>{
        storeEvidence(session,result);save();draw();
      },guided?def.pin:last?.pin);
    }
    const diagram=svg('svg',{class:'bench-schematic','aria-hidden':'true'});
    // A nominal drawing lets students choose probes without revealing hidden changes.
    const original=audioCircuit(def,true,language);
    viewOf(diagram,original,{camera:circuitBounds(original)},null,strings,language);
    diagram.setAttribute('inert','');
    const fig=group(right),viewport=group(right,'diagram-scroll');
    fig.append(node('p',t('Skema nominal','Nominal schematic')));
    viewport.append(diagram);
    const zoom=button(fig,'zoom',t('Perbesar','Enlarge'),()=>{
      const large=viewport.classList.toggle('large');
      zoom.textContent=large?t('Sesuaikan','Fit'):t('Perbesar','Enlarge');
      zoom.setAttribute('aria-pressed',large);
      viewport.tabIndex=large?0:-1;
    });
    if(last)readingPanel(ctx,right,last,session.revision);
    const actions=group(left);
    const candidates=session.evidence.slice().reverse().map(e=>[e.id,'v'+e.revision+' · '+e.pin+' / '+e.ref+' · '+format(e.value)+' '+e.unit]);
    if(!done&&session.stage!=='repair'){
      const proof=field(left,'proof',t('Bukti','Evidence'),[['',t('Belum ada bukti','No evidence')],...candidates],last?.id);
      button(left,'prove',session.stage==='verify'?t('Verifikasi','Verify'):t('Ajukan diagnosis','Submit diagnosis'),()=>{
        const result=session.stage==='verify'?verifyCase(session,proof.value):diagnose(session,session.hypothesis,proof.value);
        if(result!=='ok')return fail(result);
        say();save();draw();
      },true);
    }
    if(session.stage==='repair'){
      const action=field(left,'action',t('Tindakan','Action'),list(repairs),'');
      button(left,'repair',t('Terapkan perbaikan','Apply repair'),()=>{
        const result=repair(session,action.value);
        if(result!=='ok')return fail(result);
        say();save();draw();
      },true);
    }
    if(session.diagnosis)actions.append(node('p',t(...faults[session.diagnosis.choice])));
    if(session.action)actions.append(node('p',t(...repairs[session.action])));
    if(done){
      const before=session.evidence.find(e=>e.id===session.diagnosis.evidenceId);
      left.append(node('strong',format(before.value)+' → '+format(last.value)+' Vpp'));
    }
    if(last&&(guided||done))button(right,'evidence',t('Unduh bukti','Download evidence'),()=>download('diagnosis-'+def.id+'.json',JSON.stringify(session,null,2),'application/json'));
  }
  draw();
}
function probes(ctx,target,circuit,make,accept,pin){
  const {t,run,fail}=ctx;
  const pins=endpoints(circuit);
  const controls=group(target);
  const red=field(controls,'pin','CH2 / +',pins,pin??circuit.scope?.ch1??circuit.probe.p??pins[0]);
  const black=field(controls,'ref',t('Referensi','Reference'),pins,circuit.scope?.reference??(pins.includes('G1:g')?'G1:g':circuit.probe.n??pins.at(-1)));
  const mode=field(controls,'mode',t('Pengukuran','Measurement'),['vpp','dc'],make?'dc':'vpp');
  const power=field(controls,'power',t('Sumber','Supply'),[['on',t('Aktif','On')],['off',t('Mati','Off')]],'on');
  button(target,'capture',t('Ukur dan rekam','Measure and record'),()=>{
    try {
      const c=make?make():circuit;
      run({type:'signal',circuit:c,options:{pin:red.value,ref:black.value,mode:mode.value,powered:power.value==='on'}},accept);
    }catch(e){fail(e)}
  },true);
}
function readingPanel(ctx,target,last,revision){
  const {t,format}=ctx;
  const stale=revision!==last.revision;
  target.append(node('strong',last.pin+' / '+last.ref+' · '+format(last.value)+' '+last.unit+(stale?t(' · rekaman lama',' · previous record'):''),{'data-reading':'signal'}));
  if(last.trace?.length){
    plot(target,[1,2].map(i=>({name:'CH'+i,data:last.trace.map(row=>[row[0],row[i]])})),'s · V');
    target.append(node('small',format(last.ms)+' ms · '+format(last.timeDiv*1000)+' ms/div · '+format(last.scale)+' V/div'));
  }
}
function freePage(ctx) {
  const {t,body,circuit,format,say}=ctx;
  body.append(node('p',t('Ukur salinan rancangan aktif. Tutup analisis untuk kembali ke dokumen asli.','Measure a copy of the active design. Close analysis to return to the original.')));
  const options=group(body);
  const items=[...circuit.components.map(p=>[p.id,p.id]),...circuit.wires.map(w=>[w.id,w.a+' ↔ '+w.b])];
  if(!items.length){body.append(node('p',t('Rakit rangkaian dahulu.','Build a circuit first.')));return}
  const target=field(options,'target',t('Komponen atau kabel','Part or wire'),items);
  const kind=field(options,'fault',t('Gangguan','Fault'),[
    ['healthy',t('Sehat','Healthy')],['open',t('Komponen putus','Open part')],['wire-open',t('Kabel putus','Open wire')],
    ['short',t('Hubung singkat','Short')],['contact',t('Resistansi kontak','Contact resistance')],['drift',t('Nilai R','Resistance')],
    ['capacitance',t('Nilai C','Capacitance')],['supply',t('Tegangan baterai','Battery voltage')],['mute',t('Sinyal hilang','Signal loss')]
  ]);
  const value=field(options,'fault-value',t('Nilai (Ω, µF, V)','Value (Ω, µF, V)'),null,100,{type:'number',step:'any'});
  const result=group(body,'bench-column');
  const make=()=>kind.value==='healthy'?copy(circuit):injectFault(circuit,target.value,kind.value,value.valueAsNumber);
  probes(ctx,options,circuit,make,reading=>{
    result.replaceChildren();readingPanel(ctx,result,reading);
    button(result,'export',t('Unduh eksperimen','Download experiment'),()=>download('experiment.json',JSON.stringify({target:target.value,fault:kind.value,value:value.valueAsNumber,reading},null,2),'application/json'));
  });
  options.addEventListener('input',()=>{result.replaceChildren();say()});
}
