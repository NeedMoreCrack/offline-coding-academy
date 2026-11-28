import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,copyFileSync,readFileSync,writeFileSync,existsSync,rmSync,renameSync} from 'node:fs'
import {resolve,join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const version='go1.27.4', name='go-1.27.4', target=join(root,'public','runtimes',name), stage=target+'.tmp'
const source=join(root,'tools','go-runtime','integration')
const packages=['fmt','os','bufio','strings','sort','slices','maps','math','strconv','encoding/json','sync','time','runtime','errors','bytes','io']
const hash=b=>createHash('sha256').update(b).digest('hex')
const env={...process.env,GOTOOLCHAIN:version,GOOS:'js',GOARCH:'wasm',CGO_ENABLED:'0',GOFLAGS:'',GOEXPERIMENT:'',GOWORK:'off',GOENV:'off'}
function go(args){console.log('go '+args.join(' '));const p=spawnSync('go',args,{env,encoding:'utf8',stdio:['ignore','pipe','inherit'],maxBuffer:32*1024*1024});if(p.error)throw p.error;if(p.status!==0)throw Error('Go exited '+p.status);return p.stdout.trim()}
const bridge=['runner.js','memfs.js','resource.js','worker.js','cases.js'];
// Reuse verified existing binaries. A change to the build script invalidates the manifest.
const buildKey=hash(readFileSync(fileURLToPath(import.meta.url)))
function ready(){try{const m=JSON.parse(readFileSync(join(target,'assets','manifest.json'),'utf8'));return m.version===version&&m.buildKey===buildKey&&[...m.tools,...m.packages,m.glue].every(e=>{const b=readFileSync(join(target,e.file));return b.length===e.size&&hash(b)===e.sha256})&&['LICENSE','PATENTS'].every(n=>existsSync(join(target,'assets',n)))}catch{return false}}
function copyBridge(dest){for(const n of bridge)copyFileSync(join(source,n),join(dest,n))}
if(ready()&&!process.argv.includes('--force')){copyBridge(target);console.log('Go runtime verified and reused: '+version);process.exit(0)}
const actual=go(['version']);if(!actual.startsWith('go version '+version+' '))throw Error('Expected '+version+', got '+actual)
const goroot=go(['env','GOROOT']);const glue=[join(goroot,'lib','wasm','wasm_exec.js'),join(goroot,'misc','wasm','wasm_exec.js')].find(existsSync)
if(!glue)throw Error('Matching wasm_exec.js missing. Install the complete '+version+' distribution from https://go.dev/dl/ (not only GOTOOLCHAIN), ensure go version selects it, then retry. Never mix glue versions.')
rmSync(stage,{recursive:true,force:true});mkdirSync(join(stage,'assets','pkg'),{recursive:true})
function entry(file,extra={}){const b=readFileSync(join(stage,file));return {...extra,file,size:b.length,sha256:hash(b)}}
try{
 for(const n of ['compile','link']){go(['build','-trimpath','-o',join(stage,'assets',n+'.wasm'),'cmd/'+n]);const b=readFileSync(join(stage,'assets',n+'.wasm'));if(!WebAssembly.validate(b))throw Error('Invalid '+n+' WASM')}
 const rows=go(['list','-trimpath','-export','-deps','-f','{{if .Export}}{{.ImportPath}}\t{{.Export}}{{end}}',...packages]).split(/\r?\n/).filter(Boolean)
 const entries=[];for(const row of rows){const [pkg,path]=row.split('\t');if(!pkg||!path||! /^[A-Za-z0-9_./-]+$/.test(pkg)||pkg.split('/').includes('..'))throw Error('Invalid package row '+row);const file='assets/pkg/'+pkg+'.a';const dest=join(stage,file);mkdirSync(dirname(dest),{recursive:true});copyFileSync(path,dest);entries.push(entry(file,{name:pkg}))}
 copyFileSync(glue,join(stage,'wasm_exec.js'));for(const n of ['LICENSE','PATENTS'])copyFileSync(join(goroot,n),join(stage,'assets',n));copyBridge(stage)
 const manifest={version,buildKey,packages:entries,tools:['compile','link'].map(n=>entry('assets/'+n+'.wasm')),glue:entry('wasm_exec.js')}
 writeFileSync(join(stage,'assets','manifest.json'),JSON.stringify(manifest,null,2));rmSync(target,{recursive:true,force:true});renameSync(stage,target)
 console.log(`Go runtime prepared: ${version}; packages: ${entries.length}; bytes: ${[...entries,...manifest.tools].reduce((s,e)=>s+e.size,0)}`)
}catch(e){rmSync(stage,{recursive:true,force:true});throw e}
