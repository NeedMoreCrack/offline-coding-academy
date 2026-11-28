import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,copyFileSync,readFileSync,writeFileSync,statSync,cpSync,existsSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const dest=join(root,'.go-lab','site'), assets=join(dest,'assets');
const version='go1.23.2'; // pinned proof-of-concept; do not use as a production support baseline
const env={...process.env,GOTOOLCHAIN:version,GOOS:'js',GOARCH:'wasm',CGO_ENABLED:'0',GOFLAGS:'',GOWORK:'off',GOENV:'off'};
const packages=['fmt','os','bufio','strings','sort','slices','maps','math','strconv','encoding/json','sync','time','runtime','errors','bytes','io'];
function go(args, capture=false){console.log('go '+args.join(' '));const p=spawnSync('go',args,{env,encoding:'utf8',stdio:capture?['ignore','pipe','inherit']:'inherit',maxBuffer:32*1024*1024});if(p.error)throw p.error;if(p.status!==0)throw Error(`Go exited ${p.status}`);return p.stdout?.trim();}
mkdirSync(join(assets,'pkg'),{recursive:true});
const actual=go(['version'],true);console.log(actual);
if(!actual.startsWith(`go version ${version} `))throw Error(`Expected ${version}, got ${actual}`);
const goroot=go(['env','GOROOT'],true);
for(const name of ['compile','link'])go(['build','-o',join(assets,name+'.wasm'),'cmd/'+name]);
const rows=go(['list','-export','-deps','-f','{{if .Export}}{{.ImportPath}}\t{{.Export}}{{end}}',...packages],true).split(/\r?\n/).filter(Boolean);
const entries=[];for(const row of rows){const [name,path]=row.split('\t');if(!name||!path)throw Error('Invalid package row: '+row);const file='pkg/'+name+'.a';const target=join(assets,file);mkdirSync(dirname(target),{recursive:true});copyFileSync(path,target);entries.push({name,file,size:statSync(target).size});}
const vendor=join(root,'tools','go-runtime',version);
const glueCandidates=[join(goroot,'lib','wasm','wasm_exec.js'),join(goroot,'misc','wasm','wasm_exec.js'),join(vendor,'wasm_exec.js')];
const expectedGlueSha256='45ce9dfe7211247544ab6f4268eb8cb5b6f3d5ae602dc3b51447b7eada99c229';
const glue=glueCandidates.find(path=>existsSync(path)&&createHash('sha256').update(readFileSync(path)).digest('hex')===expectedGlueSha256);
if(!glue)throw Error(`Matching ${version} wasm_exec.js missing or modified; checked: ${glueCandidates.join(', ')}`);
console.log(`Using ${version} wasm_exec.js: ${glue}`);
copyFileSync(glue,join(dest,'wasm_exec.js'));
for(const name of ['LICENSE','PATENTS']){const source=[join(goroot,name),join(vendor,name)].find(existsSync);if(!source)throw Error('Go notice missing: '+name);copyFileSync(source,join(assets,name));}
for(const name of ['compile','link'])if(!readFileSync(join(assets,name+'.wasm')).subarray(0,8).equals(Buffer.from([0,97,115,109,1,0,0,0])))throw Error('Invalid wasm: '+name);
const manifest={version,packages:entries,tools:['compile','link'].map(name=>({file:name+'.wasm',size:statSync(join(assets,name+'.wasm')).size}))};
writeFileSync(join(assets,'manifest.json'),JSON.stringify(manifest,null,2));
cpSync(join(root,'tools','go-lab'),dest,{recursive:true});
writeFileSync(join(dest,'package.json'),JSON.stringify({type:'module',private:true}));
console.log(`Go lab prepared: ${dest}; packages: ${entries.length}; bytes: ${[...entries,...manifest.tools].reduce((s,e)=>s+e.size,0)}`);
