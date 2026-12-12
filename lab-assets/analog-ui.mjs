import { node, group, field, button, plot, download } from './analysis.mjs';
import { referenceCircuit, designFiles, csv, importModel } from './analog.mjs';
import { endpoints } from './model.mjs';

const errors={
  source:['Pilih baterai atau generator sebagai sumber.','Select a battery or generator as the source.'],
  port:['Gunakan port V/Ω. Jejak arus dihitung dari arus cabang.','Use V/Ω. Current traces use the branch current.'],
  overrange:['OL · pilih rentang lebih tinggi.','OL · select a higher range.'],
  alias:['Risiko aliasing. Tambah sampel atau persingkat jendela.','Aliasing risk. Use more samples or a shorter window.'],
  part:['Pilih komponen yang sesuai.','Choose a compatible component.'],
  isolate:['Matikan sumber dan isolasi komponen dari rangkaian.','Turn off the source and isolate the component.'],
  unsupported:['Model ini tidak mendukung analisis atau parameter yang dipilih.','This model does not support the selected analysis or parameters.'],
  budget:['Kurangi ukuran rangkaian, jumlah sampel atau waktu rekam.','Reduce the circuit size, sample count or record length.'],
  model:['Periksa format JSON model.','Check the model JSON format.'],
  mapping:['Jenis, urutan pin atau satuan tidak sesuai.','Type, pin order or unit mismatch.']
};
const idOptions=(c,types)=>c.components.filter(p=>!types||types.includes(p.type)).map(p=>p.id);
export function controls(ctx){
  const {body,t,say,stop}=ctx;
  const intro=node('p');body.append(intro);
  const layout=group(body,'bench-grid'),settings=group(layout,'bench-column'),out=group(layout,'bench-column');
  out.setAttribute('aria-live','polite');
  const source=group(settings),fields=group(settings);
  const info=node('small');settings.append(info);
  const actions=group(settings);
  const select=(id,label,items,value,wrap=fields)=>field(wrap,id,label,items,value);
  const number=(id,label,value,min,max,step='any')=>field(fields,id,label,null,value,{type:'number',min,max,step,required:''});
  const values=()=>Object.fromEntries([...settings.querySelectorAll('[data-field]')].map(input=>{
    if(!input.reportValidity())throw Error('range');
    return [input.dataset.field,input.type==='number'?input.valueAsNumber:input.value];
  }));
  function dirty(){
    stop();say();
    if(out.childElementCount&&!out.querySelector('[data-held]')){
      const notice=node('strong',t('Rekaman lama · setelan berubah. Ukur lagi.','Held record · settings changed. Measure again.'),{'data-held':''});
      out.prepend(notice);
    }
  }
  settings.addEventListener('input',dirty);
  function show(){
    out.replaceChildren();
    out.setAttribute('tabindex','-1');
    requestAnimationFrame(()=>{
      if(!out.isConnected)return;
      out.focus({preventScroll:true});
      const top=out.getBoundingClientRect().top;
      if(top>innerHeight*.55||top<ctx.body.getBoundingClientRect().top)out.scrollIntoView({block:'start'});
    });
  }
  function control(key,label,act){
    button(actions,key,label,()=>{
      try{act(values())}catch(e){ctx.fail(e,errors)}
    },true);
  }
  return {intro,settings,source,fields,info,actions,out,select,number,show,control};
}
const asV=(format,value,unit='')=>Number.isFinite(value)?format(value)+' '+unit:'—';
export function measurePage(ctx){
  const {circuit,t,run,format}=ctx;
  const {intro,source,fields,info,out,select,number,show,control}=controls(ctx);
  intro.textContent=t('Rekam sinyal pada interval seragam. CH2 memakai impedansi probe yang dipilih.','Record at uniform intervals. CH2 uses the selected probe impedance.');
  const mode=select('source',t('Sumber ukur','Input'),[
    ['generator',t('Generator audio','Audio generator')],['circuit',t('Rangkaian aktif','Active circuit')],['drive',t('Generator pada rangkaian','Drive active circuit')],['part',t('C / L terisolasi','Isolated C / L')]
  ],'generator',source);
  function build(){
    fields.replaceChildren();
    select('port','Port',['v-ohm','amp']);
    if(mode.value==='part'){
      select('target',t('Komponen','Part'),idOptions(circuit,['capacitor','inductor']));
      select('powered',t('Catu','Power'),[['off',t('Mati','Off')],['on',t('Aktif','On')]]);
      select('isolated',t('Sambungan uji','Test connection'),[['no',t('Terpasang','In circuit')],['yes',t('Isolasi salinan','Isolate copy')]]);
      info.textContent=t('Uji pulsa ideal 1 µs pada salinan C atau L tanpa energi awal.','Ideal 1 µs pulse test on a copy of C or L with zero initial energy.');
      return;
    }
    const drive=mode.value==='drive',active=mode.value==='circuit'||drive;
    if(drive)select('drive',t('Ganti sinyal','Override signal'),idOptions(circuit,['generator']));
    if(!active||drive){
      select('waveform',t('Gelombang','Waveform'),[['sine',t('Sinus','Sine')],['square',t('Kotak','Square')],['triangle',t('Segitiga','Triangle')],['pulse',t('Pulsa','Pulse')],['pair',t('Dua nada','Two tones')],'am','fm']);
      number('frequency','Hz',1000,.1,20000);number('amplitude','Vpp',4,.1,48);number('offset','Offset (V)',1,-24,24);
      number('phase',t('Fase (°)','Phase (°)'),0,-360,360);if(!drive)number('shift','Δφ CH2 (°)',0,-360,360);number('duty','Duty (%)',50,.1,99.9);
      number('modHz',t('Modulasi / nada 2 (Hz)','Modulation / tone 2 (Hz)'),3000,.1,20000);number('depth',t('Indeks 0–1','Depth 0–1'),.5,0,1);
      if(!drive){number('rs',t('R sumber (Ω)','Source R (Ω)'),0,0,1e5);number('load',t('Beban (Ω)','Load (Ω)'),1000,1,1e7)}
    }
    if(active){
      const pins=endpoints(circuit);
      select('ch1','CH1',pins,circuit.scope?.ch1??circuit.probe.p??pins[0]);
      select('pin','CH2',pins,circuit.scope?.ch2??circuit.probe.p??pins[0]);
      select('ref',t('Referensi','Reference'),pins,circuit.scope?.reference??circuit.probe.n??pins.find(k=>k.endsWith(':g'))??pins.at(-1));
      select('current',t('Arus cabang','Branch current'),idOptions(circuit),circuit.components.find(p=>p.type==='resistor')?.id??circuit.components[0]?.id);
    }
    select('channel',t('Jejak ukur','Measured trace'),[['ch1','CH1'],['ch2','CH2'],['diff','CH2 − CH1'],['current',t('Arus','Current')]],'ch2');
    number('probe',t('Probe (Ω)','Probe (Ω)'),1e7,1,1e7);
    number('range',t('Rentang ±V / A','Range ±V / A'),active?50:10,.001,1e8);
    number('seconds',t('Jendela (s)','Window (s)'),drive?.004:active?.5:.016,1e-6,60);
    select('count',t('Sampel','Samples'),active?[64,128,256,512,1024,2048]:[64,128,256,512,1024,2048,4096,8192],active?256:1024);
    select('window',t('Jendela FFT','FFT window'),[['hann','Hann'],['rect',t('Persegi','Rectangular')],['blackman','Blackman']]);
    info.textContent=active?t('Dari t = 0, maksimum 128 siklus. Probe membebani CH2. Arus memakai arah model.','From t = 0, up to 128 cycles. The probe loads CH2. Current follows model polarity.'):
      t('Sumber uji terpisah 0,1 Hz–20 kHz. CH1 ideal, CH2 setelah R sumber dan beban. Indeks FM adalah deviasi relatif.','Separate 0.1 Hz–20 kHz test source. CH1 is ideal. CH2 includes source and load resistance. FM depth is fractional deviation.');
  }
  mode.onchange=build;build();
  control('acquire',t('Rekam dan ukur','Capture and measure'),o=>{
    o.count=Number(o.count);o.isolated=o.isolated==='yes';o.powered=o.powered==='on';
    run({type:'measure',circuit,options:o},r=>{
      show();
      if(o.source==='part'){
        out.append(node('strong',o.target+' · '+asV(format,r.value,r.unit)),node('p',r.unit==='F'?'1 µA · ΔV '+asV(format,r.deltaV,'V'):format(.1)+' V · ΔI '+asV(format,r.deltaI,'A')));
        return;
      }
      const {summary:s,fft,records,unit}=r;
      const metrics=group(out,'bench-metrics');
      const items=[[t('Sesaat','Instant'),s.instant],[t('Rata-rata','Average'),s.dc],['Min',s.min],['Max',s.max],['True RMS AC',s.rmsAC],['True RMS AC+DC',s.rms],['Δφ CH2 − CH1',r.phase,'°'],[t('Frekuensi','Frequency'),s.hz,'Hz']];
      for(const [key,value,u=unit] of items){
        const cell=group(metrics,'metric');cell.append(node('small',key),node('strong',asV(format,value,u)));
      }
      out.append(node('small',format(r.fs)+' Sa/s · '+format(r.seconds)+' s · Δf '+format(fft.resolution)+' Hz · Nyquist '+format(fft.nyquist)+' Hz'));
      if(r.risk||!r.stable)out.append(node('strong',r.risk?t('Harmonik dapat teralias. Naikkan laju sampel.','Harmonics may alias. Increase the sample rate.'):t('Fase belum tersedia. Periksa sinyal dan rekam beberapa siklus.','Phase unavailable. Check the signals and capture several cycles.')));
      const series=[1,2,3,4].map((k,i)=>({name:['CH1','CH2','ΔV','I'][i],data:records.map(row=>[row[0],row[k]])}));
      plot(out,o.channel==='current'?[series[3]]:series.slice(0,o.channel==='diff'?3:2),'s · '+unit);
      plot(out,[{name:'FFT',data:fft.bins}],'Hz · '+unit+' pk');
      out.append(node('p',fft.peaks.slice(0,3).map(([f,a])=>format(f)+' Hz · '+format(a)+' '+unit+' pk').join('   /   ')));
      const exports=group(out);
      button(exports,'trace-csv','CSV · t',()=>download('trace.csv',csv([['s','CH1 V','CH2 V','CH2-CH1 V','I A'],...records])));
      button(exports,'fft-csv','CSV · FFT',()=>download('fft.csv',csv([['Hz',unit+' pk','phase deg'],...fft.bins])));
      button(exports,'meter-csv','CSV · DMM',()=>download('dmm.csv',csv([['metric','value','unit'],...items.map(([k,v,u=unit])=>[k,v,u])])));
    },errors);
  });
}
export function analogPage(ctx){
  const {circuit,t,run,format}=ctx;
  const {intro,source,fields,out,info,number,select,control,show}=controls(ctx);
  intro.textContent=t('Analisis linier RLC dan DC. Setelan model hanya berlaku di sini.','Linear RLC and DC analysis. Model settings apply to this analysis only.');
  const preset=select('preset',t('Rangkaian','Circuit'),[['active',t('Rancangan aktif','Active design')],['rc','RC · 1 kΩ / 100 µF'],['rl','RL · 1 kΩ / 1 H'],['divider','1 kΩ / 1 kΩ']],'rc',source);
  const method=select('kind',t('Analisis','Analysis'),[['dc',t('Titik kerja','Operating point')],['sweep',t('Sapuan DC','DC sweep')],['bode','AC · Bode'],['noise',t('Derau termal','Thermal noise')],['tolerance',t('Toleransi','Tolerance')]],'bode',source);
  let c;
  function build(){
    fields.replaceChildren();
    c=preset.value==='active'?circuit:referenceCircuit(preset.value);
    const pins=endpoints(c),kind=method.value;
    select('source',t('Sumber','Source'),idOptions(c,['generator','battery']));
    select('pin',t('Keluaran','Output'),pins,c.probe.p??pins[0]);
    select('ref',t('Referensi','Reference'),pins,c.probe.n??pins.find(k=>k.endsWith(':g'))??pins.at(-1));
    if(['sweep','bode','noise'].includes(kind)){
      const sweep=kind==='sweep',unit=sweep?' (V)':' (Hz)';
      number('start',t('Awal','Start')+unit,sweep?.1:.01,sweep?-100:1e-6,sweep?100:1e9);
      number('end',t('Akhir','End')+unit,sweep?12:10000,sweep?-100:1e-6,sweep?100:1e9);
      number('points',t('Titik','Points'),101,2,401,1);
    }
    if(['bode','tolerance'].includes(kind))number('marker',t('Penanda (Hz)','Marker (Hz)'),kind==='tolerance'?0:preset.value==='rl'?159.15494:1.5915494,kind==='bode'?1e-6:0,1e9);
    if(kind==='tolerance'){
      number('tolerance','± %',5,0,90);number('runs','Monte Carlo',100,1,1000,1);number('seed','Seed',942,0,4294967295,1);
    }
    number('temp','T (°C)',26.85,-100,200);number('tc','R · ppm/°C',0,-4000,4000);
    number('rs',t('R sumber (Ω)','Source R (Ω)'),0,0,1e6);number('esr','ESR · C/L (Ω)',0,0,1e6);
    number('leak',t('R bocor C (Ω)','C leakage R (Ω)'),0,0,1e12);number('parallelPF',t('C paralel R (pF)','R shunt C (pF)'),0,0,1e8);
    number('watts',t('Batas daya (W)','Power limit (W)'),.25,1e-6,1e5);number('amps',t('Batas arus (A)','Current limit (A)'),1,1e-9,1000);
    info.textContent=t('Batas arus dan daya diperiksa di titik kerja. R bocor 0 menonaktifkan kebocoran. AC dan derau hanya untuk RLC pasif. Toleransi seragam untuk ≤8 komponen, 0 Hz untuk DC.','Ratings are checked at the operating point. Leakage R of 0 disables leakage. AC and noise support passive RLC only. Uniform tolerance for up to 8 parts, 0 Hz for DC.');
  }
  preset.onchange=method.onchange=build;build();
  control('compute',t('Hitung','Calculate'),o=>run({type:'analog',circuit:c,options:o},r=>{
    show();
    let table;
    if(o.kind==='dc'){
      out.append(node('strong',o.pin+' / '+o.ref+' · '+format(r.re)+' V'));
      const rows=Object.entries(r.currents).map(([id,p])=>[id,p.drop,p.current,p.power]);
      table=[['ID','V','A','W'],...rows];
      out.append(node('pre',rows.map(([id,v,i,p])=>[id,asV(format,v,'V'),asV(format,i,'A'),asV(format,p,'W')].join('   ')).join('\n')));
      if(r.limits.length)out.append(node('strong',t('Periksa batas','Check limits')+' · '+r.limits.join(', ')));
    }else if(o.kind==='bode'){
      out.append(node('strong',format(o.marker)+' Hz · '+asV(format,r.marker.db,'dB')+' · '+asV(format,r.marker.phase,'°')));
      for(const [i,name] of [[1,'dB'],[2,'°']])plot(out,[{name,data:r.rows.map(row=>[Math.log10(row[0]),row[i]])}],'log₁₀(Hz) · '+name);
      table=[['Hz','dB','degrees','V/V'],...r.rows];
    }else{
      const unit=o.kind==='noise'?'V/√Hz':o.kind==='tolerance'&&o.marker?'V/V':'V';
      if(o.kind==='noise')out.append(node('strong',format(r.rms)+' V RMS · '+format(o.start)+'–'+format(o.end)+' Hz'));
      if(o.kind==='tolerance')out.append(node('strong','Nominal '+format(r.nominal)+' '+unit+' · '+t('Sudut','Corners')+' '+format(r.low)+' … '+format(r.high)+' '+unit));
      const x=o.kind==='sweep'?'V':o.kind==='noise'?'Hz':'n';
      plot(out,[{name:unit,data:r.rows}],x+' · '+unit);
      table=[[x,unit],...r.rows];
      if(r.corners)table.push([],['corner',unit],...r.corners.map((v,i)=>[i,v]));
    }
    button(out,'table-csv','CSV',()=>download(o.kind+'.csv',csv(table)));
  },errors));
}
export function exchangePage(ctx){
  const {circuit,body,t,apply,dialog,fail}=ctx;
  const files=designFiles(circuit),buttons=group(body);
  for(const [key,name] of [['bom','BOM'],['points','Net · TP'],['netlist','Netlist']]){
    button(buttons,key,name,()=>download(key+(key==='netlist'?'.json':'.csv'),files[key],key==='netlist'?'application/json':'text/csv'));
  }
  const box=group(body,'bench-grid'),left=group(box,'bench-column'),right=group(box,'bench-column');
  left.append(node('h3',t('Impor model JSON','Import JSON model')));
  const targets=circuit.components.filter(p=>['resistor','capacitor','inductor','diode'].includes(p.type));
  if(!targets.length){left.append(node('p',t('Tambahkan R, C, L atau dioda.','Add R, C, L or a diode.')));return}
  const target=field(left,'model-part',t('Komponen','Part'),targets.map(p=>p.id));
  const editor=node('textarea',null,{'aria-label':'JSON',rows:8,maxlength:4096,spellcheck:false});
  const upload=node('input',null,{type:'file',accept:'.json,application/json','aria-label':t('Berkas model','Model file')});
  left.append(editor,upload);
  right.append(node('p',t('R dalam ohm, kohm atau Mohm. C dalam pF, nF atau uF. L dalam uH, mH atau H. Dioda memakai model linier sepotong dengan tegangan ambang dan resistansi seri.','R in ohm, kohm or Mohm. C in pF, nF or uF. L in uH, mH or H. The diode uses a piecewise linear knee and series resistance.')));
  const preview=node('pre');right.append(preview);
  const save=button(right,'model-apply',t('Terapkan ke rancangan','Apply to design'),()=>{
    try{apply(importModel(circuit,editor.value,target.value));dialog.close()}catch(e){fail(e,errors)}
  },true);
  function check(){
    save.disabled=true;
    try{
      const next=importModel(circuit,editor.value,target.value);
      preview.textContent=JSON.stringify(next.components.find(p=>p.id===target.value),null,2);
      save.disabled=false;ctx.say();
    }catch(e){preview.textContent='—';fail(e,errors)}
  }
  target.onchange=()=>{
    const p=targets.find(p=>p.id===target.value);
    const [value,unit]=p.type==='resistor'?[p.ohms,'ohm']:p.type==='inductor'?[p.henries,'H']:[p.microfarads,'uF'];
    const data=p.type==='diode'?{type:p.type,pins:['a','k'],...(p.diodeModel??{kneeV:.7,seriesOhm:.05})}:{type:p.type,pins:['a','b'],value,unit};
    editor.value=JSON.stringify(data,null,2);check();
  };
  editor.oninput=check;
  upload.onchange=async()=>{
    const file=upload.files[0];if(!file)return;
    try{editor.value=file.size<=4096?await file.text():'';check()}catch{save.disabled=true;fail('model',errors)}
  };
  target.onchange();
}
