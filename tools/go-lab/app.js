import {cases} from './cases.js';
const $=id=>document.getElementById(id), CACHE='oca-go-lab-v1';
const log=t=>{$('output').textContent=t;};
const append=t=>{$('output').textContent+=t;};
let busy=false, active=null, cancelSuite=false;
function state(value){busy=value;for(const id of ['run','suite','download','clear','sample'])$(id).disabled=value;$('stop').disabled=!value;}
for(const [i,t] of cases.entries())$('sample').add(new Option(t.name,String(i)));
function sample(){const t=cases[Number($('sample').value)];$('code').value=t.code;$('stdin').value=t.stdin||'';}
$('sample').onchange=sample;sample();
const asset=file=>new URL('./assets/'+file,location.href).href;
async function manifest(){const c=await caches.open(CACHE);const url=asset('manifest.json');const r=await c.match(url)||await fetch(url);if(!r.ok)throw Error('manifest HTTP '+r.status);return r.json()}
async function items(){const m=await manifest();return [...m.tools,...m.packages]}
let checkCount=0, checking=null;
function check(){
    if(checking)return checking;
    const count=++checkCount;
    $('check').disabled=true;
    $('cacheStatus').textContent=`第 ${count} 次檢查中…`;
    checking=(async()=>{
        try{
            const c=await caches.open(CACHE),entries=await items();
            let n=0;
            for(const e of entries)if(await c.match(asset(e.file)))n++;
            $('cacheStatus').textContent=`${n}/${entries.length} 個二進位資源已快取；${navigator.serviceWorker?.controller?'Service Worker 已控制頁面':'Service Worker 尚未控制頁面'}；第 ${count} 次檢查完成（${new Date().toLocaleTimeString('zh-TW',{hour12:false})}）`;
        }catch(e){$('cacheStatus').textContent=`第 ${count} 次檢查失敗：${String(e)}`;}
        finally{$('check').disabled=false;checking=null;}
    })();
    return checking;
}
$('check').onclick=check;
$('download').onclick=async()=>{if(busy)return;state(true);$('stop').disabled=true;try{const c=await caches.open(CACHE),entries=await items();let i=0;for(const e of entries){const url=asset(e.file);if(!await c.match(url)){ $('cacheStatus').textContent=`下載 ${e.file}`;const r=await fetch(url);if(!r.ok)throw Error(`${e.file}: HTTP ${r.status}`);const b=await r.arrayBuffer();if(b.byteLength!==e.size)throw Error('資源大小不符 '+e.file);await c.put(url,new Response(b,{headers:{'Content-Type':e.file.endsWith('.wasm')?'application/wasm':'application/octet-stream'}}));}if(!await c.match(url))throw Error('快取寫入失敗 '+e.file);$('progress').value=++i/entries.length;}await check();}catch(e){$('cacheStatus').textContent=String(e)}finally{state(false)}};
$('clear').onclick=async()=>{if(busy||!confirm('只清除本實驗室二進位資源？'))return;state(true);try{const c=await caches.open(CACHE);for(const e of await items())await c.delete(asset(e.file));$('progress').value=0;await check();}catch(e){$('cacheStatus').textContent=String(e)}finally{state(false)}};
function run(code,stdin,display=true){return new Promise(resolve=>{let timer;const w=new Worker(new URL('./worker.js',import.meta.url),{type:'module'});const finish=r=>{clearTimeout(timer);w.terminate();active=null;resolve(r)};active=()=>finish({type:'result',ok:false,stage:'cancelled'});timer=setTimeout(()=>finish({ok:false,stage:'timeout',phase:'prepare/compile/link'}),120000);w.onmessage=({data:d})=>{if(d.type==='stage'){if(display)append(`\n${({compile:'編譯 Go 原始碼',link:'連結 WebAssembly',run:'執行程式'})[d.stage]||d.stage}\n`);if(d.stage==='run'){clearTimeout(timer);timer=setTimeout(()=>finish({ok:false,stage:'timeout',phase:'run'}),5000);}}else if(d.type==='progress'){$('progress').value=d.done/d.total;}else if(d.type==='result'||d.type==='error')finish(d);};w.onerror=e=>finish({ok:false,stage:'worker',message:e.message});w.postMessage({code,stdin});});}
function format(r){return `${r.stdout||''}${r.stderr?'\nSTDERR:\n'+r.stderr:''}${r.message?'\n'+r.message:''}\n${r.ok?'SUCCESS':r.stage==='timeout'?'TIMEOUT':r.stage==='cancelled'?'已停止':'ERROR'}\n階段：${r.stage||'初始化'}${r.phase?' / '+r.phase:''}\n結束代碼：${r.exitCode??'未取得'}${r.wasmBytes?'\n產生 WASM：'+r.wasmBytes+' bytes':''}`;}
$('run').onclick=async()=>{if(busy)return;state(true);log('初始化 Go 編譯器…');try{const r=await run($('code').value,$('stdin').value);append('\n'+format(r));}catch(e){append('\n'+String(e))}finally{state(false)}};
$('stop').onclick=()=>{cancelSuite=true;active?.()};
$('suite').onclick=async()=>{if(busy)return;state(true);cancelSuite=false;log('Go Lab 驗收\n');let pass=0;try{for(const t of cases){if(cancelSuite)break;append('\n'+t.name+' … ');const r=await run(t.code,t.stdin||'',false);const ok=t.failure?r.stage===t.failure&&(t.failure!=='timeout'||r.phase==='run'):t.exitCode!==undefined?r.stage==='run'&&r.exitCode===t.exitCode:r.ok&&r.stdout===t.expected;if(ok)pass++;append((ok?'PASS':'FAIL')+'\n'+format(r)+'\n');}append(`\n結果：${pass}/${cases.length} PASS${cancelSuite?'（已停止）':''}`);}catch(e){append('\n'+String(e))}finally{state(false)}};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('output').textContent);$('copy').textContent='已複製';}catch(e){$('copy').textContent='複製失敗，請手動選取'}};
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(check).catch(e=>{$('cacheStatus').textContent=String(e)});navigator.serviceWorker.addEventListener('controllerchange',check);}else check();
