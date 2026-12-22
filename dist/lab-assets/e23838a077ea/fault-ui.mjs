import { node,group,field,button,plot,download } from './analysis.mjs';
import { scenarios, scenarioById, duration, units, startScenario, submitScenario, fixScenario, recoverScenario, fixtureCircuit } from './fault-lab.mjs';
import { endpoints } from './model.mjs';
import { svg,viewOf,circuitBounds } from './schematic.mjs';

const errors={
  remaining:['Masih ada gangguan. Periksa hasil baru dan lengkapi perbaikan.','A fault remains. Inspect the new reading and finish the repair.'],
  duration:['Rekam seluruh interval, termasuk saat gejala muncul kembali.','Capture the whole window, including the recurring symptom.'],
  mode:['Gunakan besaran dan jendela yang sesuai dengan acuan.','Choose the measurement and window required by the reference.']
};

export function faultPage(ctx,refresh){
  const {t,format,body,language,strings,caseId,say,run,stop,fail}=ctx;
  const d=scenarioById(caseId.slice(6))??scenarios[0],key='ecschema.fault-lab.1.'+d.id;
  let s;
  try{s=recoverScenario(JSON.parse(localStorage.getItem(key)))}catch{}
  if(s?.id!==d.id)s=startScenario(d.id);
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{say(t('Progres hanya untuk sesi ini.','Progress is available for this session only.'),true)}};
  const header=group(body);
  button(header,'audio',t('Kembali ke audio','Back to audio'),()=>refresh('channel'));
  const menu=field(header,'scenario',t('Kasus lanjutan','Advanced case'),scenarios.map((x,i)=>[x.id,(i+1)+' · '+t(...x.title)]),d.id);
  menu.onchange=()=>refresh('fault-'+menu.value);
  const mode=field(header,'practice',t('Mode','Mode'),[['guided',t('Terpandu','Guided')],['exam',t('Ujian','Exam')]],s.exam?'exam':'guided');
  function reset(){s=startScenario(d.id,mode.value==='exam');save();draw()}
  mode.onchange=reset;
  button(header,'reset-fault',t('Mulai ulang','Restart'),reset);
  const main=group(body,'bench-panel');
  const logic=d.fixture==='logic';
  const nominal=fixtureCircuit(d,'healthy',language);
  const modes=logic?['edges','duty']:['dc','ma','end','vpp'];
  const options={dc:'DC · V',ma:'DC · mA',end:t('V pada akhir rekaman','V at end of capture'),vpp:'Vpp',edges:t('Jumlah tepi naik','Rising edge count'),duty:'Duty (%)'};
  const pins=logic?['CLK','Q0','Q1','PWM']:endpoints(nominal).filter(x=>!x.startsWith('@'));
  const target=()=>format(d.good)+' '+units[d.mode]+' · '+format(duration(d))+' ms';
  const alternatives=fieldName=>[['',t('Pilih…','Select…')],...scenarios.map(x=>[x.id,t(...x[fieldName])]).sort((a,b)=>a[1].localeCompare(b[1],language))];
  function draw(){
    stop();say();main.replaceChildren();
    const status={measure:t('Cari penyebab','Find the cause'),repair:t('Perbaiki','Repair'),verify:t('Uji ulang','Retest'),complete:t('Lulus','Passed')}[s.phase];
    main.append(node('h3',status+' · '+t(...d.title),{'data-fault-stage':s.phase}));
    main.append(node('p',t('Acuan sehat','Healthy reference')+' · '+d.pin+' · '+target()));
    if(!s.exam)main.append(node('p',t('Pilih hipotesis, ukur di titik acuan, lalu periksa kembali setelah perbaikan.','Choose a hypothesis, measure the reference point and retest after the repair.')));
    const columns=group(main,'bench-grid'),left=group(columns,'bench-column'),right=group(columns,'bench-column');
    if(s.phase==='measure'){
      const choice=field(left,'hypothesis',t('Hipotesis','Hypothesis'),alternatives('fault'),s.hypothesis);
      choice.onchange=()=>{s.hypothesis=choice.value;save()};
    }else left.append(node('p',t(...d.fault)));
    if(s.phase==='verify'||s.phase==='measure'){
      const controls=group(left);
      const pin=field(controls,'pin',t('Titik ukur','Probe'),pins,s.exam?pins[0]:d.pin);
      const type=field(controls,'mode',t('Alat ukur','Measurement'),modes.map(x=>[x,options[x]]),s.exam?modes[0]:d.mode);
      const power=field(controls,'power',t('Sumber','Supply'),[['on',t('Aktif','On')],['off',t('Mati','Off')]]);
      controls.addEventListener('input',()=>{
        if(s.reading?.revision===s.revision){s.reading=null;save();say(t('Setelan berubah. Ukur lagi.','Settings changed. Measure again.'))}
      });
      button(left,'measure-fault',t('Rekam bukti','Record evidence'),()=>{
        const options={id:d.id,stage:s.stage,revision:s.revision,pin:pin.value,mode:type.value,powered:power.value==='on'};
        run({type:'fault',options},reading=>{s.reading=reading;save();draw()},errors);
      },true);
      button(left,'submit-fault',s.phase==='verify'?t('Verifikasi','Verify'):t('Ajukan diagnosis','Submit diagnosis'),()=>{
        const result=submitScenario(s);
        if(result!=='ok')return fail(result,errors);
        save();draw();
      });
    }
    if(s.phase==='repair'||s.stage==='partial'){
      const action=field(left,'action',t('Tindakan','Action'),alternatives('repair'),'');
      button(left,'fix-fault',t('Terapkan perbaikan','Apply repair'),()=>{
        const result=fixScenario(s,action.value);
        if(result!=='ok')return fail(result,errors);
        save();draw();
      },true);
    }
    if(s.phase==='complete'){
      left.append(node('strong',t(...d.repair)),node('p',format(s.proof.value)+' → '+format(s.reading.value)+' '+s.reading.unit));
      button(left,'next-fault',t('Kasus berikutnya','Next case'),()=>refresh('fault-'+scenarios[(scenarios.indexOf(d)+1)%scenarios.length].id));
    }
    if(s.reading){
      const r=s.reading;
      const old=r.revision!==s.revision;
      const answer=node('strong',r.pin+' · '+format(r.value)+' '+r.unit+' · v'+r.revision+(old?t(' · rekaman lama',' · previous record'):''),{'data-reading':'fault'});
      right.append(answer);
      if(r.trace.length>1){
        const rows=d.id==='ripple'?r.trace.slice(1):r.trace;
        const series=logic?[1,2]:[2];
        plot(right,series.map(i=>({name:i===1?'CLK':r.pin,data:rows.map(row=>[row[0]*1000,row[i]])})),logic?'ms · 0 / 1':'ms · V',{digital:logic||d.id==='intermittent'});
      }
      right.append(node('p',r.ref+' · '+format(r.ms)+' ms · '+options[r.mode]));
      if(!s.exam||s.phase==='complete')button(right,'export-fault',t('Unduh bukti','Download evidence'),()=>download('case-'+(scenarios.indexOf(d)+1)+'.json',JSON.stringify(s,null,2),'application/json'));
    }
    if(nominal){
      const fig=group(right);
      fig.append(node('small',t('Skema nominal','Nominal schematic')));
      const viewport=group(right,'diagram-scroll'),diagram=svg('svg',{class:'bench-schematic','aria-hidden':'true'});
      viewOf(diagram,nominal,{camera:circuitBounds(nominal)},null,strings,language);diagram.setAttribute('inert','');viewport.append(diagram);
      const zoom=button(fig,'zoom',t('Perbesar','Enlarge'),()=>{
        const large=viewport.classList.toggle('large');viewport.tabIndex=large?0:-1;
        zoom.textContent=large?t('Sesuaikan','Fit'):t('Perbesar','Enlarge');
      });
    }else right.append(node('p',t('Clock 1 kHz · 8 siklus · penghitung 4 bit · PWM 25%','Clock 1 kHz · 8 cycles · 4-bit counter · 25% PWM')));
  }
  draw();
}
