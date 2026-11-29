/* Dedicated classic Worker: v86's own upstream worker example uses importScripts.
 * No network relay, host mounts, screen adapter, or shared VM between sessions. */
let vm=null, started=false, timer=null, bytes=[];
const url=n=>new URL(`runtime/${n}`,self.location.href).href;
function flush(){clearTimeout(timer);timer=null;if(!bytes.length)return;const chunk=Uint8Array.from(bytes);bytes=[];self.postMessage({type:'serial',chunk},[chunk.buffer]);}
function output(b){bytes.push(b);if(bytes.length>=512)flush();else if(timer===null)timer=setTimeout(flush,8);}
const stage=(stage,detail='')=>self.postMessage({type:'stage',stage,detail});
function fail(error){flush();self.postMessage({type:'error',message:String(error?.message||error)});}
self.addEventListener('unhandledrejection',e=>{e.preventDefault();fail(e.reason);});
self.onmessage=e=>{const m=e.data;try{
  if(m.type==='boot'){
    if(started||![256,512].includes(m.ram)||typeof m.root!=='boolean')throw Error('Invalid or duplicate VM boot');
    started=true;stage('worker-boot-received');importScripts(url('libv86.js'));
    if(typeof V86!=='function')throw Error('v86 Worker API unavailable');
    stage('v86-library-loaded');
    vm=new V86({wasm_path:url('v86.wasm'),memory_size:m.ram*1048576,vga_memory_size:2*1048576,bios:{url:url('seabios.bin')},vga_bios:{url:url('vgabios.bin')},bzimage:{url:url('vmlinuz'),async:false},initrd:{url:url('initramfs.cpio.gz'),async:false},cmdline:`console=ttyS0,115200 rdinit=/init panic=10${m.root?' oca.root=1':''}`,autostart:false,disable_keyboard:true,disable_mouse:true,disable_speaker:true});
    vm.add_listener('serial0-output-byte',output);
    vm.add_listener('emulator-ready',()=>{try{stage('runtime-loaded');stage('emulator-run-requested');Promise.resolve(vm.run()).then(()=>stage('emulator-started')).catch(fail);}catch(e){fail(e);}});
  }else if(m.type==='input'&&vm&&typeof m.text==='string')vm.serial0_send(m.text);
}catch(error){fail(error);}};

stage('worker-script-loaded');
