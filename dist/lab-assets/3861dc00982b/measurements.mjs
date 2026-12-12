import { generator } from './signals.mjs';
export { generator };
import { part, validateCircuit, wire } from './model.mjs';
import { TransientRun } from './transient.mjs';

const tau=2*Math.PI;
export const bounded=(n,lo,hi)=>{if(!Number.isFinite(n)||n<lo||n>hi)throw Error('range');return n};
function mean(v){return v.reduce((a,b)=>a+b,0)/v.length}
export function summarize(v,fs){
  if(v.length<8||!v.every(Number.isFinite))throw Error('samples');
  const dc=mean(v),min=Math.min(...v),max=Math.max(...v),mid=(min+max)/2;
  const edges=[];
  if(max-min>1e-12)for(let i=1;i<v.length;i++){
    if(v[i-1]<mid&&v[i]>=mid)edges.push(i-1+(mid-v[i-1])/(v[i]-v[i-1]));
  }
  const hz=edges.length>1?(edges.length-1)*fs/(edges.at(-1)-edges[0]):null;
  return {instant:v.at(-1),dc,min,max,vpp:max-min,rmsAC:Math.sqrt(mean(v.map(x=>(x-dc)**2))),
    rms:Math.sqrt(mean(v.map(x=>x*x))),hz,cycles:hz===null?null:hz*v.length/fs};
}

// Iterative radix-2 FFT. Amplitude is single-sided peak after coherent gain correction.
export function spectrum(samples,fs,window='hann'){
  const n=samples.length;
  if(n<32||n>8192||n&(n-1)||!samples.every(Number.isFinite))throw Error('samples');
  if(!['rect','hann','blackman'].includes(window))throw Error('range');
  const a=new Float64Array(n), b=new Float64Array(n);
  let weight=0;
  const dc=mean(samples);
  for(let i=0,j=0;i<n;i++){
    const angle=tau*i/n;
    const w=window==='rect'?1:window==='hann'?.5-.5*Math.cos(angle):.42-.5*Math.cos(angle)+.08*Math.cos(2*angle);
    a[j]=(samples[i]-dc)*w;weight+=w;
    let bit=n/2;while(j&bit){j^=bit;bit>>=1}j^=bit;
  }
  for(let width=2;width<=n;width*=2)for(let k=0;k<width/2;k++){
    const re=Math.cos(-tau*k/width),im=Math.sin(-tau*k/width);
    for(let i=k;i<n;i+=width){
      const j=i+width/2,x=a[j]*re-b[j]*im,y=a[j]*im+b[j]*re;
      a[j]=a[i]-x;b[j]=b[i]-y;a[i]+=x;b[i]+=y;
    }
  }
  const bins=Array.from({length:n/2+1},(_,k)=>[k*fs/n,Math.hypot(a[k],b[k])*(k===0||k===n/2?1:2)/weight,Math.atan2(b[k],a[k])*360/tau]);
  const peaks=bins.filter((row,i)=>i>0&&row[1]>1e-10&&row[1]>bins[i-1][1]&&row[1]>=(bins[i+1]?.[1]??0)).sort((a,b)=>b[1]-a[1]).slice(0,8);
  return {bins,peaks,resolution:fs/n,nyquist:fs/2};
}
function checkedWave(o){
  bounded(o.frequency,.1,20000);bounded(o.amplitude,.1,48);bounded(o.offset,-24,24);
  bounded(o.phase,-360,360);bounded(o.duty,.1,99.9);
  if(!['sine','triangle','square','pulse','am','fm','pair'].includes(o.waveform))throw Error('range');
  if(['am','fm','pair'].includes(o.waveform)){
    bounded(o.modHz,.1,20000);bounded(o.depth,0,1);
  }
  return o;
}
export function measurePart(circuit,{target,powered,isolated,port}){
  if(port!=='v-ohm')throw Error('port');
  if(powered||!isolated)throw Error('isolate');
  const item=validateCircuit(circuit).components.find(p=>p.id===target);
  // Two point test of the isolated ideal model. Remove the initial condition.
  const dt=1e-6;
  if(item?.type==='capacitor'){
    const current=1e-6,deltaV=current*dt/(item.microfarads*1e-6);
    return {value:current*dt/deltaV,unit:'F',dt,current,deltaV};
  }
  if(item?.type==='inductor'){
    const voltage=.1,deltaI=voltage*dt/item.henries;
    return {value:voltage*dt/deltaI,unit:'H',dt,voltage,deltaI};
  }
  throw Error('part');
}
export function acquire(circuit,o){
  if(o.source==='part')return measurePart(circuit,o);
  const n=bounded(o.count,32,8192);
  if(!Number.isInteger(n)||(n&(n-1)))throw Error('samples');
  const seconds=bounded(o.seconds,1e-6,60);
  const fs=n/seconds;
  const range=bounded(o.range,.001,1e8),probe=bounded(o.probe,1,1e7);
  if(o.port!=='v-ohm')throw Error('port');
  const records=[];
  let bandwidth=0,risk=false;
  if(o.source==='generator'){
    const source=checkedWave(o);
    const load=bounded(o.load,1,1e7),rs=bounded(o.rs,0,1e5);
    bounded(o.shift,-360,360);
    bandwidth=o.waveform==='pair'?Math.max(o.frequency,o.modHz):o.waveform==='fm'?o.frequency*(1+o.depth)+o.modHz:
      o.frequency+(o.waveform==='am'?o.modHz:0);
    risk=['pulse','square','triangle'].includes(o.waveform);
    const gain=1/(1+rs*(1/load+1/probe));
    for(let i=0;i<n;i++){
      const t=i/fs,v1=generator(source,t),v2=gain*generator({...source,phase:o.phase+o.shift},t);
      records.push([t,v1,v2,v2-v1,v2/load]);
    }
  }else if(o.source==='circuit'||o.source==='drive'){
    const c=validateCircuit(circuit);
    c.meter=null;c.scope=null;
    if(n>2048||!c.components.some(p=>p.id===o.current))throw Error('part');
    const inputs=c.components.filter(p=>p.type==='generator');
    let stimulus=null;
    if(o.source==='drive'){
      const wave=checkedWave(o);
      if(!inputs.some(p=>p.id===o.drive))throw Error('source');
      const width=wave.waveform==='pair'?Math.max(wave.frequency,wave.modHz):wave.waveform==='fm'?
        wave.frequency*(1+wave.depth)+wave.modHz:wave.frequency+(wave.waveform==='am'?wave.modHz:0);
      stimulus={target:o.drive,bandwidth:width,signal:wave};
    }
    bandwidth=Math.max(0,...inputs.map(p=>p.id===stimulus?.target?stimulus.bandwidth:p.signal.frequency));
    risk=inputs.some(p=>p.id===stimulus?.target?['pulse','square','triangle'].includes(o.waveform):p.signal.waveform!=='sine');
    if(bandwidth>=fs/2)throw Error('alias');
    if(bandwidth*seconds>128)throw Error('budget');
    const r=part(c,'resistor',0,0);r.ohms=probe;c.components.push(r);
    wire(c,r.id+':a',o.pin);wire(c,r.id+':b',o.ref);
    const run=new TransientRun(stimulus);
    let solution=run.synchronize(c);
    if(!run.valid(solution))throw Error('stopped');
    for(let i=0;i<n;i++){
      if(i){
        const step=run.advance(c,1000/fs,{maxTrials:2000});
        if(!step.advanced)throw Error('stopped');
        solution=step.result;
      }
      const a=solution.voltageBetween(o.ch1,o.ref),b=solution.voltageBetween(o.pin,o.ref);
      if(!Number.isFinite(a)||!Number.isFinite(b))throw Error('floating');
      const amps=solution.parts.get(o.current)?.current;
      records.push([i/fs,a,b,b-a,Number.isFinite(amps)?amps:null]);
    }
  }else throw Error('range');
  if(bandwidth>=fs/2)throw Error('alias');
  const channels=[1,2,3,4].map(i=>records.map(row=>row[i]));
  const ix=['ch1','ch2','diff','current'].indexOf(o.channel);
  if(ix<0||!channels[ix].every(Number.isFinite))throw Error('floating');
  const summary=summarize(channels[ix],fs);
  if(Math.max(Math.abs(summary.min),Math.abs(summary.max))>range)throw Error('overrange');
  const fft=spectrum(channels[ix],fs,o.window);
  const a=spectrum(channels[0],fs,o.window),b=spectrum(channels[1],fs,o.window);
  const peak=a.peaks[0]?.[0],bin=Math.round(peak/a.resolution);
  const stable=bin>=2&&bin<n/2&&b.bins[bin][1]>1e-9&&(!bandwidth||bandwidth*seconds>=2);
  const phase=stable?((b.bins[bin][2]-a.bins[bin][2]+540)%360)-180:null;
  if(!stable && bandwidth*seconds<2)summary.hz=null;
  return {fs,seconds,records,summary,phase,fft,risk:risk||bandwidth>fs/8,stable,unit:ix===3?'A':'V'};
}
