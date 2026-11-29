import {bootSignal,supportedRam} from './boot-state.mjs';
const $=id=>document.getElementById(id), CACHE='oca-linux-lab-runtime-v2';
const expected=['libv86.js','v86.wasm','seabios.bin','vgabios.bin','xterm.js','xterm.css','vmlinuz','initramfs.cpio.gz','apk-installed.txt'];
const url=name=>new URL(`runtime/${name}`,location.href).href;
let vm=null,term=null,busy=false,ready=false,guestReady=false,serial='',timer=null,seq=0,loaded=false,inputSubscription=null,phase='idle',failure=null,stage='idle',events=[],failedStage=null;
const record=(name,detail='')=>{stage=name;events.push({session:seq,stage:name,at:Date.now(),detail:String(detail).slice(0,500)});if(events.length>80)events.shift();};
const status=s=>$('status').textContent=s;
const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
function valid(m){return m?.schema===1&&m.guestRevision===2&&m.alpine==='3.24.4'&&m.v86==='0.5.473'&&m.xterm==='5.5.0'&&Array.isArray(m.files)&&m.files.length===expected.length&&expected.every(n=>m.files.filter(f=>f.name===n&&Number.isSafeInteger(f.bytes)&&f.bytes>0&&/^[a-f0-9]{64}$/.test(f.sha256)).length===1);}
function ui(){for(const id of ['download','clear'])$(id).disabled=busy||!!vm;$('boot').disabled=busy||!ready;$('stop').disabled=busy||!vm;for(const id of ['ctrlc','ctrld','command','send'])$(id).disabled=busy||!vm||!guestReady;}
async function check(){const c=await caches.open(CACHE),r=await c.match(url('manifest.json'));if(!r)return false;try{const m=await r.json();if(!valid(m))return false;for(const f of m.files)if(!await c.match(url(f.name)))return false;return true;}catch{return false;}}
async function fetchFresh(name){const r=await fetch(url(name)+'?download=1',{cache:'no-store'});if(!r.ok)throw Error(`${name}: HTTP ${r.status}`);return r;}
$('download').onclick=async()=>{if(busy||vm)return;busy=true;ui();try{const r=await fetchFresh('manifest.json'),m=await r.json();if(!valid(m))throw Error('資源 manifest 不符合固定版本或格式');await caches.delete(CACHE);ready=false;const c=await caches.open(CACHE);let done=0,total=m.files.reduce((s,f)=>s+f.bytes,0);$('progress').max=total;$('progress').value=0;for(const f of m.files){status(`下載及驗證 ${f.name} (${done}/${total} bytes)`);const response=await fetchFresh(f.name),b=await response.arrayBuffer();if(b.byteLength!==f.bytes||await digest(b)!==f.sha256)throw Error(`SHA-256 或大小不符：${f.name}`);await c.put(url(f.name),new Response(b,{headers:{'Content-Type':response.headers.get('Content-Type')||'application/octet-stream'}}));done+=f.bytes;$('progress').value=done;}await c.put(url('manifest.json'),new Response(JSON.stringify(m),{headers:{'Content-Type':'application/json'}}));ready=await check();if(!ready)throw Error('快取提交失敗');status(`資源已驗證並完成快取 (${total} bytes)`);}catch(e){await caches.delete(CACHE);ready=false;status(`下載失敗：${e.message}`);}finally{busy=false;ui();}};
$('clear').onclick=async()=>{if(busy||vm)return;busy=true;ui();try{await caches.delete(CACHE);ready=false;$('progress').value=0;status('已清除 Linux Runtime 快取');}finally{busy=false;ui();}};
const script=name=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url(name);s.onload=resolve;s.onerror=()=>reject(Error(`無法載入 ${name}`));document.head.append(s);});
async function libraries(){if(loaded)return;if(!document.querySelector('link[data-xterm]')){const link=document.createElement('link');link.rel='stylesheet';link.href=url('xterm.css');link.dataset.xterm='1';document.head.append(link);}if(!globalThis.Terminal)await script('xterm.js');if(!globalThis.Terminal)throw Error('xterm API unavailable');loaded=true;}
function stop(keepTerminal=false){if(vm)record('worker-terminated');seq++;clearTimeout(timer);timer=null;guestReady=false;const old=vm;vm=null;if(old){old.onmessage=null;old.onerror=null;old.onmessageerror=null;old.terminate();}inputSubscription?.dispose();inputSubscription=null;if(!keepTerminal){term?.dispose();term=null;$('terminal').replaceChildren();}phase='idle';if(!keepTerminal)stage='idle';ui();}
function fail(message){failure=String(message);failedStage=stage;record('failed',failure);stop(true);phase='failed';stage='failed';status(`啟動／執行失敗：${failure}`);ui();}
$('boot').onclick=async()=>{if(busy||!ready)return;busy=true;ui();let id;try{
  stop();failure=null;failedStage=null;serial='';phase='starting';id=seq;record('checking-cache');
  const deadline=Date.now()+120000;const arm=(ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(id===seq&&!guestReady)fail(`開機逾時：${stage}`);},Math.max(0,Math.min(ms,deadline-Date.now())));};arm(45000);
  const ram=Number($('ram').value),root=$('root').checked,user=root?'root':'student';
  if(!supportedRam(ram))throw Error('Guest RAM 必須為 256 或 512 MiB');
  const cached=await check();if(id!==seq)return;if(!cached){ready=false;throw Error('快取不完整，請重新下載');}
  record('loading-terminal');arm(45000);await libraries();if(id!==seq)return;
  term=new Terminal({cols:80,rows:24,fontSize:14,scrollback:1000,theme:{background:'#080d14',foreground:'#dce6f2'}});term.open($('terminal'));
  status('啟動 Linux 核心…');const worker=new Worker(new URL('./vm-worker.js',location.href));vm=worker;record('worker-created');arm(45000);let dispatched=false;
  worker.onmessage=e=>{if(id!==seq||vm!==worker)return;const m=e.data;if(m.type==='stage'){if(!guestReady){if(m.stage==='worker-script-loaded'){if(dispatched)return;dispatched=true;record(m.stage);record('boot-dispatched');arm(45000);try{worker.postMessage({type:'boot',ram,root});}catch(error){fail(error.message);}return;}if(!dispatched)return;if(serial){events.push({session:seq,stage:m.stage,at:Date.now(),detail:String(m.detail??'').slice(0,500)});if(events.length>80)events.shift();return;}record(m.stage,m.detail??'');arm(['runtime-loaded','emulator-run-requested','emulator-started'].includes(m.stage)?90000:45000);}return;}if(m.type==='error'){fail(m.message);return;}if(!dispatched||m.type!=='serial'||!(m.chunk instanceof Uint8Array))return;
    if(!serial&&!guestReady){record('first-serial');arm(90000);}term.write(m.chunk);serial=(serial+String.fromCharCode(...m.chunk)).slice(-65536);
    if(!guestReady){const signal=bootSignal(serial,user);if(signal==='failed'){fail('Guest 初始化不完整，請檢查核心輸出或改用 512 MiB。');return;}if(signal==='ready'){guestReady=true;phase='running';record('guest-ready');clearTimeout(timer);timer=null;status(`Linux 已啟動：${user}`);ui();term.focus();}}
  };
  worker.onerror=e=>{if(id===seq&&vm===worker){e.preventDefault();fail(e.message||'Worker error');}};
  worker.onmessageerror=()=>{if(id===seq&&vm===worker)fail('Worker 訊息無法解析');};
  inputSubscription=term.onData(s=>{if(id===seq&&guestReady&&vm===worker)worker.postMessage({type:'input',text:s});});
  // Dispatch only after the new Worker confirms its message handler is installed.
}catch(e){if(id===seq)fail(e.message);}finally{busy=false;ui();}};
$('stop').onclick=()=>{if(busy)return;stop();failure=null;failedStage=null;status('VM 已停止，RAM 檔案已捨棄');};
function send(s){if(vm&&guestReady)vm.postMessage({type:'input',text:s});}
// A bfcache restoration must not keep the old guest alive.
window.addEventListener('pagehide',()=>stop());
window.addEventListener('pageshow',e=>{if(e.persisted){failure=null;status(ready?'Linux 資源已快取，請重新啟動':'尚未下載 Linux 資源');ui();}});
$('ctrlc').onclick=()=>send('\x03');$('ctrld').onclick=()=>send('\x04');$('send').onclick=()=>{send($('command').value+'\r');$('command').value='';};$('command').onkeydown=e=>{if(e.key==='Enter')$('send').click();};
// Bounded local diagnostics for the smoke test; no telemetry or persistence.
window.ocaLabDiagnostics=()=>({serial,guestReady,ready,session:seq,phase,failure,workerActive:!!vm,stage,failedStage,events:events.slice(),busy,status:$('status').textContent,version:'0.5.5.3'});
try{if(!('serviceWorker' in navigator)||!crypto.subtle)throw Error('需要 localhost 或 HTTPS 及 Service Worker');await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));ready=await check();status(ready?'Linux 資源已快取，可離線啟動':'尚未下載 Linux 資源');ui();}catch(e){status(`初始化失敗：${e.message}`);}
