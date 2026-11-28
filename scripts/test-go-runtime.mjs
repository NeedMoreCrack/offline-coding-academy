import {readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const site=new URL('../public/runtimes/go-1.27.4/',import.meta.url);
const {cases}=await import(new URL('cases.js',site));
const manifest=JSON.parse(await readFile(new URL('assets/manifest.json',site),'utf8'));
const {valid}=await import(new URL('resource.js',site));
if(process.argv[2]==='--case'){
  const t=cases[Number(process.argv[3])];
  const {runGo}=await import(new URL('runner.js',site));
  const r=await runGo({code:t.code,stdin:t.stdin||'',manifest,load:async e=>valid(e,new Uint8Array(await readFile(new URL(e.file,site)))),event:e=>{if(e.type==='stage')console.log('STAGE',e.stage);}});
  console.log('RESULT',JSON.stringify(r));
}else{
  let passed=0;
  for(const [i,t] of cases.entries()){
    const result=await new Promise(resolve=>{
      const child=spawn(process.execPath,[fileURLToPath(import.meta.url),'--case',String(i)],{stdio:['ignore','pipe','pipe']});let out='',err='',timedOut=false,timer;
      function timeout(ms){clearTimeout(timer);timer=setTimeout(()=>{timedOut=true;child.kill()},ms)}
      timeout(120000);let runSeen=false;
      child.stdout.on('data',b=>{out+=b;if(!runSeen&&out.includes('STAGE run')){runSeen=true;timeout(5000)}});child.stderr.on('data',b=>err+=b);
      child.on('error',e=>{clearTimeout(timer);resolve({ok:false,stage:'spawn',message:String(e)})});
      child.on('close',()=>{clearTimeout(timer);const line=out.split(/\r?\n/).find(l=>l.startsWith('RESULT '));if(timedOut)resolve({ok:false,stage:'timeout',phase:runSeen?'run':'prepare/compile/link'});else if(line){try{resolve(JSON.parse(line.slice(7)))}catch(e){resolve({ok:false,stage:'harness',message:String(e)})}}else resolve({ok:false,stage:'harness',message:out+'\n'+err});});
    });
    const ok=t.failure?result.stage===t.failure&&(t.failure!=='timeout'||result.phase==='run'):t.exitCode!==undefined?result.stage==='run'&&result.exitCode===t.exitCode:result.ok&&result.stdout===t.expected;
    if(ok)passed++;console.log(`${ok?'PASS':'FAIL'} ${t.name}`,JSON.stringify(result));
  }
  console.log(`${passed}/${cases.length} PASS (Node WASM engine; not browser E2E)`);if(passed!==cases.length)process.exitCode=1;
}
