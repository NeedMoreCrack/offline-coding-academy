import {runGo} from './runner.js';
self.onmessage=async ({data})=>{
 try{const result=await runGo({code:data.source,stdin:data.stdin,event:e=>{if(e.type==='stage')self.postMessage({progress:({compile:'編譯 Go 原始碼…',link:'連結 WebAssembly…',run:'執行程式…'})[e.stage]??e.stage,phase:e.stage==='run'?'execute':e.stage});else if(e.type==='progress')self.postMessage({progress:`準備 Go 標準函式庫：${e.done} / ${e.total}`});}});
 self.postMessage({result:{output:result.stdout??'',error:result.ok?undefined:(result.stderr||`Go ${result.stage} 結束代碼：${result.exitCode}`),details:`Go 1.27.4 · ${result.stage}\n${result.wasmBytes?`產生 WASM：${result.wasmBytes} bytes\n`:''}${result.ok?result.stderr??'':''}`,exitCode:result.exitCode}});
 }catch(e){self.postMessage({result:{output:'',error:String(e?.message||e),details:String(e?.stack||'')}})}
};
