import { node, group, button, field, download } from './analysis.mjs';
import { controls } from './analog-ui.mjs';
import { csv } from './analog.mjs';
import { endpoints } from './model.mjs';
import { inspectTrace } from './logic-lab.mjs';
import { boards } from './boards.mjs';
import { svg } from './schematic.mjs';

const messages={
  loop:['Osilasi tanpa kemajuan waktu','Oscillation without time progress'],
  budget:['Kurangi durasi atau jumlah kejadian','Reduce the duration or event count'],
  trace:['Data jejak tidak valid','Invalid trace data'],
  conflict:['Konflik atau nilai tidak pasti pada bus','Bus contention or indeterminate value'],
  reset:['Reset tidak pasti','Uncertain reset'],unknown:['Logika tidak diketahui','Unknown logic'],
  setup:['Pelanggaran setup','Setup violation'],hold:['Pelanggaran hold','Hold violation'],
  width:['Pulsa terlalu singkat','Pulse too short'],framing:['Bit stop salah','Invalid stop bit'],
  baud:['Baud tidak sesuai','Baud mismatch'],missing:['Frame atau kanal tidak tersedia','Missing frame or channel'],
  truncated:['Frame terpotong','Truncated frame'],nack:['Tanpa pengakuan (NACK)','Not acknowledged (NACK)'],
  'no-stop':['STOP tidak ditemukan','Missing STOP'],polarity:['Polaritas clock salah','Wrong clock polarity'],
  select:['Perangkat tidak dipilih','Device not selected'],timeout:['Waktu tunggu habis','Timeout']
};
const hex=n=>'0x'+n.toString(16).padStart(2,'0').toUpperCase();
const frameText=f=>f.stop?'STOP':(f.address!==undefined?'START · '+hex(f.address)+(f.read?' R':' W'):hex(f.byte))+(f.ack===undefined?'':f.ack?' ACK':' NACK');

export function timingChart(target,record,keys,cursors,label,zoom=1){
  const {trace,span}=record;
  if(!Number.isFinite(span)||span<=0)return;
  const height=keys.length*48+48;
  const chart=svg('svg',{viewBox:'0 0 680 '+height,class:'bench-chart',role:'img','aria-label':label});
  chart.style.width=zoom*100+'%';
  const x=t=>67+t/span*597;
  for(let i=0;i<=10;i++){
    const left=x(span*i/10);
    chart.append(svg('line',{x1:left,y1:4,x2:left,y2:height-28,stroke:'#375268'}));
    if(i%2===0)chart.append(svg('text',{x:left,y:height-7,'text-anchor':i===10?'end':'middle'},String(+(span*i*100).toPrecision(4))));
  }
  chart.append(svg('text',{x:8,y:height-7},'ms'));
  keys.forEach((key,i)=>{
    const mid=27+i*48,y=v=>v===0?mid+12:v===1?mid-12:mid;
    let current='Z',start=0;
    const line=(end,next)=>{
      if(end<start)return;
      const color=current==='X'?'#ff9686':current==='Z'?'#b4cbde':i%2?'#fdd36e':'#68e7d7';
      const attrs={d:'M'+x(start)+' '+y(current)+'H'+x(end)+'V'+y(next),fill:'none',stroke:color,'stroke-width':2};
      if(current==='X'||current==='Z'){
        attrs['stroke-dasharray']='5 3';
        if(x(end)-x(start)>18)chart.append(svg('text',{x:x(start)+3,y:mid-4,fill:color},current));
      }
      chart.append(svg('path',attrs));start=end;current=next;
    };
    chart.append(svg('text',{x:8,y:mid+4},key));
    for(const [t,k,v] of trace)if(k===key&&t<=span)line(t,v);
    line(span,current);
  });
  for(const [i,time] of cursors.entries())if(time!=null){
    const color=['#e782ec','#b3ff8f','#ef8367'][i];
    chart.append(svg('line',{x1:x(time),x2:x(time),y1:0,y2:height-24,stroke:color,'stroke-width':1.8,'stroke-dasharray':'6 3'}));
    chart.append(svg('text',{x:x(time)-6,y:14,fill:color},['A','B','T'][i]));
  }
  target.append(chart);
}
function warningText(ctx,warnings) {
  const {format,t}=ctx;
  return warnings.slice(0,10).map(([time,code,ch])=>format(time*1e6)+' µs · '+ch+' · '+(messages[code]?t(...messages[code]):code)).join('\n');
}
function results(ctx,out,data){
  const {format,t,fail}=ctx;
  const keys=[...new Set(data.trace.map(e=>e[1]))];
  if(!keys.length)return fail('trace',messages);
  const bar=group(out);
  const source=field(bar,'trigger',t('Pemicu','Trigger'),keys,keys[0]);
  const edge=field(bar,'edge',t('Tepi','Edge'),[['rising',t('Naik','Rising')],['falling',t('Turun','Falling')]]);
  const zoom=field(bar,'zoom',t('Perbesar','Zoom'),[1,2,4,8],1);
  const chart=group(out,'digital-scroll');chart.tabIndex=0;
  const cursors=group(out);
  const markers=['A','B'].map((id,i)=>field(cursors,'cursor'+id,id+' (ms)',null,i?data.span*500:0,{type:'number',min:0,max:data.span*1000,step:'any'}));
  const reading=node('pre');out.append(reading);
  function draw(){
    const [start,stop]=markers.map(el=>el.valueAsNumber/1000);
    chart.replaceChildren();
    try{
      const stats=inspectTrace(data,{key:source.value,edge:edge.value,start,stop});
      const value=(v,u=' ms')=>v==null?'—':format(v)+u;
      timingChart(chart,data,keys,[start,stop,stats.trigger],t('Diagram waktu','Timing diagram'),Number(zoom.value));
      reading.textContent=['Δt '+value(stats.duration*1000)+' · T '+value(stats.trigger==null?null:stats.trigger*1000),
        t('Pulsa','Pulse')+' '+value(stats.pulses.length?stats.pulses[0][1]*1000:null)+' · '+value(stats.frequency,' Hz'),
        ...stats.cursors.map(([ch,a,b])=>ch+'   '+a+' → '+b)].join('\n');
      ctx.say();
    }catch(e){reading.textContent='';fail(e,messages)}
  }
  bar.onchange=draw;cursors.onchange=draw;draw();
  if(data.snapshot)out.append(node('strong','Q · '+data.snapshot));
  if(data.warnings?.length)out.append(node('pre',warningText(ctx,data.warnings),{class:'digital-error'}));
  if(data.frames?.length)out.append(node('strong',data.frames.map(frameText).join(' · ')));
  for(const board of data.boards??[]){
    const section=node('details',null,{open:''});out.append(section);
    section.append(node('summary',boards[board.type].name+' · '+board.id));
    if(board.fault)section.append(node('strong',t('Sketch ditolak pada baris ','Sketch rejected at line ')+board.fault.line+' · '+board.fault.code+' '+(board.fault.detail??'')));
    if(board.serial)section.append(node('pre',board.serial));
    for(const packet of board.packets){
      const label=packet.protocol.toUpperCase()+' · '+format(packet.time*1000)+' ms';
      section.append(node('p',label+' · '+packet.frames.map(frameText).join(' ')));
      if(packet.warnings.length)section.append(node('pre',warningText(ctx,packet.warnings),{class:'digital-error'}));
      const detail=node('details');section.append(detail);detail.append(node('summary',t('Lihat frame','Show frame')));
      const local=packet.trace.map(([t,k,v])=>[t-packet.time,k,v]);
      if(local.length)timingChart(detail,{span:local.at(-1)[0]*1.05,trace:local},[...new Set(local.map(r=>r[1]))],[],label);
    }
  }
  const exports=group(out);
  button(exports,'logic-csv','CSV',()=>download('logic.csv',csv([['s','channel','state'],...data.trace])));
  button(exports,'logic-json','JSON',()=>download('logic.json',JSON.stringify(data,null,2),'application/json'));
  if(data.samples)button(exports,'mixed-csv','CSV · V',()=>download('mixed.csv',csv([['s','CLK V','D V','RST V'],...data.samples,[],['s','Q0 V'],...data.output])));
}

export function digitalPage(ctx){
  const {t,circuit,run}=ctx;
  const {intro,source,settings,fields,info,select,number,out,show,control}=controls(ctx);
  intro.textContent=t('Bandingkan tepi sinyal, waktu propagasi dan frame komunikasi. A dan B adalah kursor, T adalah pemicu setelah A.','Compare signal edges, propagation delays and communication frames. A and B are cursors. T marks the trigger after A.');
  const devices=[['divider',t('Pembagi frekuensi','Clock divider')],['counter',t('Penghitung 4 bit','4-bit counter')],['dff','D flip-flop'],['shift',t('Register geser','Shift register')],['gate',t('Gerbang logika','Logic gate')]];
  const kind=select('kind',t('Eksperimen','Experiment'),[...devices,['bus','Bus · 0 / 1 / X / Z'],['protocol','UART · I²C · SPI'],['import',t('Dekode jejak JSON','Decode JSON trace')],['mixed',t('Rangkaian aktif','Active design')],['uno','Arduino Uno R3'],['esp32','ESP32-DevKitC']],'counter',source);
  const support=node('details');settings.append(support);
  support.append(node('summary',t('Dukungan papan','Board support')));
  for(const b of Object.values(boards))support.append(node('p',b.name+' · '+b.voltage+' V · ADC '+b.adcBits+' bit · '+b.analog.join(', ')+' · PWM '+Object.entries(b.pwm).map(([k,v])=>k+' '+v+' Hz').join(', ')));
  support.append(node('p',t('GPIO, ADC, PWM dan kirim serial virtual. Wire mendukung tulis 7 bit dengan ACK. SPI memantulkan satu byte dengan CS otomatis. Pustaka eksternal dan periferal fisik tidak diemulasikan.','GPIO, ADC, PWM and virtual serial transmission. Wire supports 7-bit writes with ACK. SPI echoes one byte with automatic CS. External libraries and physical peripherals are outside the model.')));
  let imported;
  function build(){
    fields.replaceChildren();imported=null;
    const k=kind.value;
    const data=(name,label,value)=>field(fields,name,label,null,value,{type:'text',maxlength:128,required:''});
    if(['protocol','import'].includes(k)){
      select('protocol',t('Protokol','Protocol'),[['uart','UART 8N1'],['i2c','I²C'],['spi','SPI']]);
      if(k==='protocol'){
        data('bytes',t('Byte heksadesimal','Hex bytes'),'41 A5');
        number('address',t('Alamat I²C','I²C address'),80,0,127,1);
        number('rate',t('Kirim (Hz / baud)','TX (Hz / baud)'),9600,1,1e7);
        select('fault',t('Gangguan','Fault'),[['',t('Sehat','Healthy')],...['framing','truncated','nack','no-stop','select','timeout'].map(id=>[id,t(...messages[id])])]);
      }else{
        imported=node('textarea',null,{'aria-label':'JSON',rows:6,placeholder:'{"span":0.01,"trace":[[0,"TX",1],…]}',maxlength:500000});
        fields.append(imported);
      }
      number('receive',t('Dekoder (Hz / baud)','Decoder (Hz / baud)'),9600,1,1e7);
      select('mode','SPI · CPOL/CPHA',[0,1,2,3]);select('order','SPI · bit',['MSB','LSB']);
      info.textContent=t('UART memeriksa baud dan stop. I²C memeriksa ACK dan STOP. SPI memeriksa CS dan jeda. Atur gangguan sesuai protokol.','UART checks baud and stop. I²C checks ACK and STOP. SPI checks CS and idle gaps. Choose faults for the selected protocol.');
      return;
    }
    if(['mixed','uno','esp32'].includes(k)){
      if(k==='mixed'){
        const pins=endpoints(circuit);
        select('clock','CLK',pins,circuit.scope?.ch1??circuit.probe.p??pins[0]);select('input','D',pins,circuit.scope?.ch2??pins[0]);
        select('resetPin','RST',[['','—'],...pins]);select('ref',t('Referensi','Reference'),pins,circuit.scope?.reference??circuit.probe.n??pins.find(x=>x.endsWith(':g'))??pins.at(-1));
      }
      select('device',t('Fungsi','Function'),devices,'divider');
      number('seconds',t('Durasi (s)','Duration (s)'),.025,.000001,2);number('low','VIL (V)',.8,-50,50);number('high','VIH (V)',2,-50,50);
      number('vcc','Q · VCC (V)',k==='esp32'?3.3:5,.1,24);
      info.textContent=t('Sampel pada langkah solver, termasuk tepi PWM. Keluaran logika tidak membebani rangkaian. Contoh papan menjalankan sketch ADC/PWM serta transmisi serial.','Samples at solver steps include PWM edges. Logic outputs do not load the circuit. Board examples run ADC/PWM sketches and transmit serial data.');
    }else{
      number('frequency','CLK (Hz)',1000,.1,1e6);
      data('pattern',k==='bus'?'A':'D · 0/1/X/Z',k==='bus'?'0Z1ZZ1':'10110010');
      if(k==='bus'){
        data('second','B','Z10ZX1');
        info.textContent=t('Z melepas jalur. Penggerak berlawanan menghasilkan X.','Z releases the line. Opposing drivers produce X.');
        return;
      }
      number('cycles',t('Siklus','Cycles'),8,1,256,1);number('duty','Duty (%)',50,.1,99.9);
      number('reset',t('Reset (−1 mati)','Reset (−1 off)'),-1,-1,255,1);
      number('offset','ΔD / T',-.25,-.45,.45);
      select('fault',t('Gangguan','Fault'),[['',t('Sehat','Healthy')],['clock',t('Clock hilang','No clock')],['missing',t('Pulsa hilang','Missing pulse')],['stuck',t('Q0 macet','Stuck Q0')]]);
      info.textContent=t('Reset aktif tinggi mendahului clock pada siklus yang sama, dihitung dari 0. ΔD / T negatif berarti data datang lebih awal.','Active-high reset precedes the clock on the same cycle, counted from 0. Negative ΔD / T means data arrives earlier.');
    }
    if(['gate','mixed','uno','esp32'].includes(k))select('gate',t('Gerbang','Gate'),['and','or','xor','nand','nor','not']);
    select('timing',t('Pewaktuan','Timing'),[['delayed',t('Dengan delay','With delay')],['ideal','Ideal']]);
    for(const [key,label,value] of [['rise',t('Naik','Rise'),1],['fall',t('Turun','Fall'),2],['setup','Setup',5],['hold','Hold',3],['minWidth',t('Pulsa min','Min pulse'),2]])number(key,label+' (µs)',value,0,1e6);
  }
  kind.onchange=build;build();
  control('logic-run',t('Rekam logika','Capture logic'),o=>{
    o.ideal=o.timing==='ideal';
    for(const key of ['rise','fall','setup','hold','minWidth'])if(key in o)o[key]*=1e-6;
    if(['protocol','import'].includes(o.kind)){
      o.lsb=o.order==='LSB';o.mode=Number(o.mode);
      if(imported){
        try{o.record=JSON.parse(imported.value);o.rate=o.receive}catch{return ctx.fail('trace',messages)}
      }else{
        if(!/^[a-f0-9]{2}(\s+[a-f0-9]{2})*$/i.test(o.bytes.trim()))throw Error('range');
        o.bytes=o.bytes.trim().split(/\s+/).map(x=>parseInt(x,16));
        if(!{uart:['','framing','truncated'],i2c:['','nack','no-stop','truncated'],spi:['','select','truncated','timeout']}[o.protocol].includes(o.fault))throw Error('incompatible');
      }
    }
    run({type:'digital',circuit,options:o},data=>{show();results(ctx,out,data)},messages);
  });
}
