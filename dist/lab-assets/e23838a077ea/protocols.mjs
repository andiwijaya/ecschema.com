import { tick, valueAt } from './digital.mjs';

const bytesOf=(value,lsb)=>Array.from({length:8},(_,i)=>(value>>(lsb?i:7-i))&1);
const toByte=(bits,lsb)=>bits.reduce((value,bit,i)=>value+(bit<<(lsb?i:7-i)),0);
const validByte=v=>Number.isInteger(v)&&v>=0&&v<=255;
function parameters(o){
  if(!['uart','i2c','spi'].includes(o.protocol)||!Number.isFinite(o.rate)||o.rate<1||o.rate>1e7)throw Error('range');
  if(o.protocol==='spi'&&![0,1,2,3].includes(o.mode))throw Error('range');
}
export function packetTrace(o){
  parameters(o);
  const {protocol,rate,mode=0,lsb=false,address=80,bytes=[165],fault='',read=false}=o;
  if(!Array.isArray(bytes)||bytes.length<1||bytes.length>64||!bytes.every(validByte)||!validByte(address)||address>127)throw Error('range');
  const trace=[],last=new Map();
  function emit(t,key,v){
    if(last.get(key)!==v){trace.push([tick(t/rate),key,v]);last.set(key,v)}
  }
  let time=1;
  if(protocol==='uart'){
    emit(0,'TX',1);
    for(const value of bytes){
      emit(time++,'TX',0);
      for(const bit of bytesOf(value,true))emit(time++,'TX',bit);
      emit(time++,'TX',fault==='framing'?0:1);
      emit(time++,'TX',1);
    }
  }else if(protocol==='i2c'){
    emit(0,'SCL',1);emit(0,'SDA',1);
    emit(time,'SDA',0);
    for(const value of [address*2+Number(read),...bytes]){
      for(const bit of [...bytesOf(value,false),fault==='nack'?1:0]){
        emit(time+.25,'SCL',0);emit(time+.5,'SDA',bit);emit(time+.75,'SCL',1);time++;
      }
    }
    emit(time+.25,'SCL',0);emit(time+.5,'SDA',0);emit(time+.75,'SCL',1);
    if(fault!=='no-stop')emit(time+1,'SDA',1);
    time+=2;
  }else{
    const idle=mode>>1,phase=mode&1;
    emit(0,'CS',1);emit(0,'SCK',idle);emit(0,'MOSI',0);
    if(fault!=='select')emit(time,'CS',0);
    for(const value of bytes)for(const bit of bytesOf(value,lsb)){
      if(fault==='timeout'&&time===4)time+=12;
      if(!phase)emit(time+.12,'MOSI',bit);
      emit(time+.25,'SCK',1-idle);
      if(phase)emit(time+.38,'MOSI',bit);
      emit(time+.75,'SCK',idle);
      time++;
    }
    emit(time+.1,'CS',1);time++;
  }
  const span=tick((time+(fault==='truncated'?-3:1))/rate);
  return {trace:trace.filter(e=>e[0]<=span),span};
}
export function validateTrace({trace,span}){
  if(!(span>0)||!Number.isFinite(span)||!Array.isArray(trace)||trace.length>30000)throw Error('trace');
  let last=-1;
  for(const row of trace){
    if(!Array.isArray(row)||row.length!==3||!Number.isFinite(row[0])||row[0]<0||row[0]<last||row[0]>span||
      typeof row[1]!=='string'||!/^[-A-Za-z0-9_:]{1,36}$/.test(row[1])||![0,1,'X','Z'].includes(row[2]))throw Error('trace');
    last=row[0];
  }
  return {trace,span};
}
export function decodeProtocol(input,o){
  parameters(o);
  const {trace,span}=validateTrace(input);
  const {protocol,rate,lsb=false,mode=0}=o;
  const frames=[],warnings=[];
  const issue=(time,code,key)=>warnings.push([time,code,key]);
  const channels=protocol==='uart'?['TX']:protocol==='spi'?['CS','MOSI','SCK']:['SDA','SCL'];
  if(!channels.every(k=>trace.some(row=>row[1]===k)))issue(0,'missing',protocol);
  if(trace.some(([,k,v])=>channels.includes(k)&&v!==0&&v!==1))issue(0,'unknown',protocol);
  if(warnings.length)return {frames,warnings};
  if(protocol==='uart'){
    let prior=1,next=0;
    const bit=1/rate;
    for(const [time,key,level] of trace){
      if(key!=='TX')continue;
      const start=prior===1&&level===0;prior=level;
      if(!start||time<next)continue;
      next=time+9.75*bit;
      if(time+9.5*bit>span){issue(time,'truncated','TX');break}
      const samples=Array.from({length:10},(_,i)=>valueAt(trace,'TX',time+bit*(i+.5)));
      const edges=trace.filter(([t,k])=>k==='TX'&&t>time&&t<next);
      const error=edges.some(([t])=>Math.abs((t-time)*rate-Math.round((t-time)*rate))>.18);
      if(error||samples[0]!==0)issue(time,'baud','TX');
      if(samples[9]!==1)issue(time,'framing','TX');
      if(!error&&samples[0]===0&&samples[9]===1)frames.push({time,byte:toByte(samples.slice(1,9),true)});
    }
    if(!frames.length&&!warnings.length)issue(0,'missing','TX');
  }else if(protocol==='i2c'){
    let scl=1,sda=1,bits=[],open=false,start=0,address=true;
    for(const [time,key,value] of trace){
      if(key==='SDA'){
        if(scl===1&&sda!==value){
          if(value===0){start=time;open=true;address=true;bits=[]}
          else if(open){
            if(bits.length>1)issue(time,'truncated','SDA');
            frames.push({time,stop:true});open=false;bits=[];
          }
        }
        sda=value;
      }else if(key==='SCL'){
        if(open&&scl===0&&value===1){
          bits.push(sda);
          if(bits.length===9){
            const byte=toByte(bits.slice(0,8),false),ack=bits[8]===0;
            frames.push(address?{time,start,address:byte>>1,read:Boolean(byte&1),ack}:{time,byte,ack});
            if(!ack)issue(time,'nack','SDA');
            address=false;bits=[];
          }
        }
        scl=value;
      }
    }
    if(open)issue(span,'no-stop','SDA');
    if(!frames.some(f=>f.address!==undefined))issue(0,'missing','SDA');
  }else{
    const idle=mode>>1,level=idle^(mode&1)^1;
    let selected=false,sck=idle,mosi=0,bits=[],last=null,seen=false;
    for(const [time,key,value] of trace){
      if(key==='CS'){
        selected=value===0;
        if(selected){seen=true;if(sck!==idle)issue(time,'polarity','SCK')}
        else if(bits.length)issue(time,'truncated','MOSI');
        bits=[];last=null;
      }
      if(key==='MOSI')mosi=value;
      if(key==='SCK'){
        if(selected&&sck!==value&&value===level){
          if(last!==null&&(time-last)*rate>4)issue(time,'timeout','SCK');
          last=time;bits.push(mosi);
          if(bits.length===8){frames.push({time,byte:toByte(bits,lsb)});bits=[]}
        }
        sck=value;
      }
    }
    if(selected||bits.length)issue(span,'truncated','CS');
    if(!seen)issue(0,'select','CS');
    else if(!frames.length&&!warnings.length)issue(0,'missing','SCK');
  }
  return {frames,warnings};
}
