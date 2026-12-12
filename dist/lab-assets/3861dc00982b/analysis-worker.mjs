import { captureSignal } from './diagnostics.mjs';
import { acquire } from './measurements.mjs';
import { analyzeAnalog } from './analog.mjs';
import { digitalRun } from './logic-lab.mjs';
import { recordScenario } from './fault-lab.mjs';

self.onmessage=({data})=>{
  try {
    let result;
    if(data.type==='signal')result=captureSignal(data.circuit,data.options);
    else if(data.type==='measure')result=acquire(data.circuit,data.options);
    else if(data.type==='analog')result=analyzeAnalog(data.circuit,data.options);
    else if(data.type==='digital')result=digitalRun(data.circuit,data.options);
    else if(data.type==='fault')result=recordScenario(data.options);
    else throw Error('unsupported');
    self.postMessage({result});
  } catch(error) {
    self.postMessage({error:error.message});
  }
};
