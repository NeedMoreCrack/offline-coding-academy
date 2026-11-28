// Offline Coding Academy adapter. One worker and virtual filesystem per run.
import { API } from './shared.js';
import { CLANG22_CONFIG, createClangApi, compileLinkRunResult } from './compiler-bridge.js';
const probe = new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,14,1,12,0,2,64,31,64,1,2,0,1,11,11,11]);
const strip = s => String(s).replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '');
const cap = s => s.length > 24000 ? s.slice(0,24000)+'\n[輸出過長，已截斷]' : s;
const names = new Set(['memfs','clang22','clang22-noeh','lld22','lld22-noeh','sysroot22.tar']);
const labels = {memfs:'載入虛擬檔案系統',clang22:'載入 Clang 編譯器','clang22-noeh':'載入相容版 Clang 編譯器',lld22:'載入 LLD 連結器','lld22-noeh':'載入相容版 LLD 連結器','sysroot22.tar':'載入標準函式庫'};
const progress = (s, phase) => self.postMessage({progress:s,phase});
async function readBuffer(name) {
  if (!names.has(name)) throw new Error('不允許的執行資源：'+name);
  progress(labels[name]+'…');
  const url=new URL(name.endsWith('.tar')?name:name+'.wasm',import.meta.url);
  const response=await fetch(url);
  if(!response.ok) throw new Error(`無法載入 ${name}（HTTP ${response.status}）；首次使用須連線。`);
  const buf=await response.arrayBuffer();
  if(!name.endsWith('.tar') && !WebAssembly.validate(buf)) throw new Error(`無效或不相容的 WASM：${name}`);
  return buf;
}
let started=false;
self.onmessage=async ({data})=>{
  if(started) return; started=true;
  let bundle, raw='', phase='compile';
  try {
    if(!['C','C++'].includes(data.language)) throw new Error('不支援的語言');
    if(typeof data.source!=='string'||data.source.length>100000||typeof data.stdin!=='string'||data.stdin.length>24000) throw new Error('原始碼或輸入超過限制');
    const config=WebAssembly.validate(probe)?CLANG22_CONFIG:{...CLANG22_CONFIG,clang:'clang22-noeh',lld:'lld22-noeh'};
    progress('初始化編譯器…');
    bundle=createClangApi({APIClass:API,readBuffer,compileStreaming:async name=>WebAssembly.compile(await readBuffer(name)),config,showTiming:false,hostWrite:s=>{if(raw.length<240000) raw+=String(s);}});
    const api=bundle.api;
    const input=data.language==='C'?'main.c':'main.cc';
    const run=api.run.bind(api);
    api.run=async (module,...args)=>{
      if(args[0]===input+'.wasm'){phase='execute';progress('正在執行程式…','execute');}
      else if(args[0]==='wasm-ld'){phase='link';progress('正在連結…');}
      else {phase='compile';progress('正在編譯…');}
      return run(module,...args);
    };
    const r=await compileLinkRunResult(bundle,{input,contents:data.source,obj:input+'.o',wasm:input+'.wasm',stdin:data.stdin});
    const output=cap(strip(r.stdout));
    const error=r.trap?'執行錯誤：'+r.trap:r.exitCode!==0?'程式結束代碼：'+r.exitCode:undefined;
    self.postMessage({result:{output,error,details:cap(strip(raw)),exitCode:r.exitCode}});
  } catch(e) {
    const diagnostic=strip(e?.rawLog||e?.message||String(e));
    const title=phase==='link'?'連結失敗':phase==='execute'?'執行失敗':'編譯或初始化失敗';
    self.postMessage({result:{output:'',error:cap(title+'\n'+diagnostic),details:cap(strip(raw))}});
  }
};
