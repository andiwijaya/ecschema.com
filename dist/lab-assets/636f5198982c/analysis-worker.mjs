import { captureSignal } from './diagnostics.mjs';

self.onmessage=({data})=>{
  try {
    let result;
    if(data.type==='signal')result=captureSignal(data.circuit,data.options);
    else throw Error('unsupported');
    self.postMessage({result});
  } catch(error) {
    self.postMessage({error:error.message});
  }
};
