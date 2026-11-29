import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {bootSignal,supportedRam} from './site/boot-state.mjs';
const code=readFileSync(new URL('./site/app.js',import.meta.url),'utf8').replace(/^import[^\n]*\n/,'');
async function fixture(){
  const elements=new Map(), workers=[], terminals=[];
  const el=id=>{if(!elements.has(id))elements.set(id,{value:id==='ram'?'256':'',checked:false,disabled:true,replaceChildren(){}});return elements.get(id);};
  class Worker {constructor(){workers.push(this);} postMessage(m){(this.messages??=[]).push(m);} terminate(){this.terminated=true;}}
  class Terminal {constructor(){terminals.push(this);}open(){} write(){}focus(){}dispose(){this.disposed=true;}onData(fn){this.input=fn;return {dispose:()=>{this.inputDisposed=true;}};}}
  const files=['libv86.js','v86.wasm','seabios.bin','vgabios.bin','xterm.js','xterm.css','vmlinuz','initramfs.cpio.gz','apk-installed.txt'].map(name=>({name,bytes:1,sha256:'a'.repeat(64)}));
  const window={addEventListener(){}};const document={getElementById:el,querySelector:()=>true};
  const sandbox={window,document,Worker,Terminal,URL,Uint8Array,location:{href:'http://127.0.0.1:4185/'},navigator:{serviceWorker:{register:async()=>{},ready:Promise.resolve(),controller:true}},crypto:{subtle:{}},caches:{open:async()=>({match:async()=>({json:async()=>({schema:1,guestRevision:2,alpine:'3.24.4',v86:'0.5.473',xterm:'5.5.0',files})})})},setTimeout:()=>1,clearTimeout:()=>{},bootSignal,supportedRam};
  await runInNewContext('(async()=>{'+code+'})()',sandbox);return {el,workers,terminals,diag:window.ocaLabDiagnostics};
}
const serial=(worker,text)=>worker.onmessage({data:{type:'serial',chunk:Uint8Array.from(Buffer.from(text))}});
test('reset terminates prior worker and ignores stale serial callback',async()=>{const {el,workers,terminals,diag}=await fixture();await el('boot').onclick();const old=workers[0];const stale=old.onmessage;serial(old,'OCA_GUEST_READY user=student\r\n');assert.equal(diag().guestReady,true);await el('boot').onclick();assert.equal(old.terminated,true);assert.equal(terminals[0].disposed,true);assert.equal(terminals[0].inputDisposed,true);stale({data:{type:'serial',chunk:Uint8Array.from(Buffer.from('OCA_GUEST_READY user=student\n'))}});assert.equal(diag().guestReady,false);serial(workers[1],'OCA_GUEST_READY user=student\n');assert.equal(diag().phase,'running');el('stop').onclick();assert.equal(workers[1].terminated,true);assert.equal(diag().workerActive,false);});
test('failed boot terminates worker and preserves bounded diagnostic',async()=>{const {el,workers,diag}=await fixture();await el('boot').onclick();serial(workers[0],'rootfs image is not initramfs (write error)\r\n');assert.equal(diag().phase,'failed');assert.equal(diag().guestReady,false);assert.equal(workers[0].terminated,true);assert.match(diag().serial,/write error/);assert.equal(el('send').disabled,true);});
test('duplicate boot clicks do not create multiple live workers',async()=>{const {el,workers}=await fixture();await Promise.all([el('boot').onclick(),el('boot').onclick()]);assert.equal(workers.length,1);el('stop').onclick();});
