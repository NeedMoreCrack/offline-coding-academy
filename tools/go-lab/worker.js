import {runGo} from './runner.js';
self.onmessage=async ({data})=>{
  try {
    const result=await runGo({code:data.code,stdin:data.stdin,event:e=>{if(e.type!=='output')self.postMessage(e);}});
    self.postMessage({type:'result',...result});
  } catch(e){self.postMessage({type:'error',message:String(e?.stack||e)});}
};
