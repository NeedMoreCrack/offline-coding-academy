const $=id=>document.getElementById(id)
const source={C:'#include <stdio.h>\nint main(void) { puts("Hello C!"); return 0; }','C++':'#include <iostream>\n#include <vector>\nint main() { std::vector<int> v{1,2,3}; for(int n:v) std::cout << n << "\\n"; }'}
let worker,timer
function stop(message){clearTimeout(timer);worker?.terminate();worker=undefined;$('run').disabled=false;if(message)$('out').textContent+='\n'+message}
function load(){$('code').value=source[$('lang').value]}
function log(text){$('out').textContent=($('out').textContent+'\n'+String(text)).slice(-24000)}
$('lang').onchange=()=>{stop();load()};$('stop').onclick=()=>stop('STOPPED');load()
$('run').onclick=()=>{stop();$('out').textContent='初始化編譯器…';$('run').disabled=true;const request={id:1,type:'run',source:$('code').value,input:$('lang').value==='C'?'main.c':'main.cc',stdin:$('stdin').value};try{const active=new Worker(new URL('./engine/compile-worker.js',location.href),{type:'module'});worker=active;timer=setTimeout(()=>stop('TIMEOUT：已中止 Worker（120 秒）'),120000);active.onerror=e=>{if(worker===active)stop('Worker error: '+e.message)};active.onmessage=e=>{if(worker!==active)return;const m=e.data;if(m.type==='ready'){active.postMessage(request);return}if(m.type==='progress'){log(m.stage);return}if(m.type==='log'){log(m.text);return}if(m.id!==1)return;if(m.ok&&m.run){log('STDOUT:\n'+m.run.stdout);stop('Exit code: '+m.run.exitCode+(m.run.trap?'\nTrap: '+m.run.trap:''))}else{log(m.error?.rawLog||m.error?.message||JSON.stringify(m.error));stop('ERROR')}}}catch(e){stop(String(e))}}
