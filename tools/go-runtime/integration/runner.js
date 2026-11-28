import {installMemFS} from './memfs.js';
import './wasm_exec.js';
import {manifest as readManifest,load as loadResource,version} from './resource.js';
export async function runGo({code,stdin='',load,manifest,event=()=>{}}){
  const m=manifest??await readManifest();
  const read=load??(e=>loadResource(e));
  let stage='initialize', total=0;
  const decs={1:new TextDecoder(),2:new TextDecoder()};
  let stdout='',stderr='';
  const fs=installMemFS(stdin,(fd,b)=>{total+=b.length;if(total>1024*1024)throw Error('輸出超過 1 MiB');const text=decs[fd].decode(b,{stream:true});if(fd===1)stdout+=text;else stderr+=text;event({type:'output',stage,fd,text});});
  if(m.version!==version)throw Error('Invalid Go version');
  const entries=m.packages;
  let i=0;
  for(const item of entries){const b=await read(item);if(b.length!==item.size)throw Error('資源大小不符: '+item.file);fs.put('/'+item.file,b);event({type:'progress',done:++i,total:entries.length});}
  fs.put('/work/main.go',code);
  fs.put('/work/importcfg',entries.map(e=>`packagefile ${e.name}=/${e.file}`).join('\n')+'\n');
  async function execute(bytes,args){const go=new globalThis.Go();go.argv=args;go.env={GOOS:'js',GOARCH:'wasm',GOROOT:'/goroot',TMPDIR:'/tmp',GOMAXPROCS:'1',HOME:'/work',PWD:'/work'};let exitCode=null;go.exit=n=>exitCode=n;const {instance}=await WebAssembly.instantiate(bytes,go.importObject);await go.run(instance);if(exitCode===null)throw Error('Go 結束代碼未回報');return exitCode;}
  async function tool(name,args){stage=name;event({type:'stage',stage});const file='assets/'+name+'.wasm';const entry=m.tools.find(e=>e.file===file);if(!entry)throw Error('Missing tool: '+file);const b=await read(entry);if(b.length!==entry.size||!WebAssembly.validate(b))throw Error('Invalid tool: '+file);const result=await execute(b,[name,...args]);if(result!==0)return {ok:false,stage,exitCode:result,stdout,stderr};return null;}
  const compile=await tool('compile',['-p','main','-importcfg','/work/importcfg','-o','/work/main.a','/work/main.go']);if(compile)return compile;
  const link=await tool('link',['-importcfg','/work/importcfg','-o','/work/main.wasm','/work/main.a']);if(link)return link;
  const bytes=fs.readFile('/work/main.wasm');if(!WebAssembly.validate(bytes))throw Error('Linker output is not valid WASM');
  stage='run';stdout='';stderr='';total=0;event({type:'stage',stage,wasmBytes:bytes.length});
  const exitCode=await execute(bytes,['main.wasm']);stdout+=decs[1].decode();stderr+=decs[2].decode();return {ok:exitCode===0,stage,exitCode,stdout,stderr,wasmBytes:bytes.length,version:m.version};
}
