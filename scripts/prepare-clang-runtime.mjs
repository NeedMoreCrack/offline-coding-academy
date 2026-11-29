// Developer/build-time only. Browser receives static files, not a native compiler.
import { mkdir, readFile, writeFile, copyFile, stat, access, rename } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const lab=join(root,'.clang-lab'), vendor=join(lab,'upstream'), site=join(lab,'site');
const out=join(root,'public','runtimes','clang-v1');
const bootstrap=process.argv.includes('--bootstrap');
const patch=JSON.parse(await readFile(join(root,'tools','clang-runtime','upstream-patch.json'),'utf8'));
const assets={'clang22':36037953,'clang22-noeh':36100574,'lld22':19142147,'lld22-noeh':19183252,'sysroot22.tar':39876608};
const exists=async p=>{try{await access(p);return true}catch{return false}};
const sha=b=>createHash('sha256').update(b).digest('hex');
const normalized=s=>s.replace(/\r\n/g,'\n');
const exec=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit'});
const request = async url => {
    const headers = {
        'User-Agent': 'offline-coding-academy-build'
    };

    const token = process.env.GITHUB_TOKEN;

    if (
        token &&
        new URL(url).origin === 'https://api.github.com'
    ) {
        headers.Authorization = `Bearer ${token}`;
    }

    const r = await fetch(url, { headers });

    if (!r.ok) {
        const remaining = r.headers.get('x-ratelimit-remaining');
        const reset = r.headers.get('x-ratelimit-reset');
        const retryAfter = r.headers.get('retry-after');
        const body = await r.text();

        throw new Error(
            `${url}: HTTP ${r.status}\n` +
            `Rate limit remaining: ${remaining}\n` +
            `Rate limit reset: ${reset}\n` +
            `Retry after: ${retryAfter}\n` +
            `Response: ${body}`
        );
    }

    return r;
};
const release=async (repo,tag)=>(await request(`https://api.github.com/repos/${repo}/releases/tags/${tag}`)).json();
async function download(asset,path){
  if(!asset)throw Error('找不到指定 Release 資源');
  console.log('下載 '+asset.name);
  const res=await request(asset.browser_download_url);
  await pipeline(Readable.fromWeb(res.body),createWriteStream(path+'.part'));
  const bytes=await readFile(path+'.part');
  if(bytes.length!==asset.size)throw Error('下載大小不符：'+asset.name);
  if(asset.digest?.startsWith('sha256:')&&sha(bytes)!==asset.digest.slice(7))throw Error('SHA256 不符：'+asset.name);
  if(!asset.digest)console.warn('發布者未提供 digest：'+asset.name);
  await rename(path+'.part',path);
}
await mkdir(site,{recursive:true});
if(!(await exists(join(vendor,'src','shared.js')))){
  if(!bootstrap)throw Error('缺少上游原始碼。保留成功的 .clang-lab，或執行 node scripts/prepare-clang-runtime.mjs --bootstrap');
  exec('git',['clone','--depth','1','--branch',patch.tag,'https://github.com/cppstudio-io/wasm-clang-runtime.git',vendor]);
}
const tag=execFileSync('git',['-C',vendor,'describe','--tags','--exact-match','HEAD'],{encoding:'utf8'}).trim();
if(tag!==patch.tag)throw Error('上游標籤不符：'+tag);
const sources={};
for(const [name,expected] of Object.entries(patch.files)){
  const text=normalized(await readFile(join(vendor,'src',name),'utf8'));
  if(sha(text)!==expected)throw Error('上游原始碼與已驗證版本不符：'+name);
  sources[name]=text;
}
let rel;
for(const [name,size] of Object.entries(assets)){
  const p=join(site,name);
  if(!(await exists(p))||(await stat(p)).size!==size){
    if(!bootstrap)throw Error('缺少或大小不符：'+p+'；請先執行 --bootstrap');
    rel??=await release('cppstudio-io/wasm-clang-runtime',patch.tag);
    const asset=rel.assets.find(a=>a.name===name&&a.size===size);
    await download(asset,p);
  }
  if(name!=='sysroot22.tar'){
    const b=await readFile(p);
    if(b.subarray(0,8).toString('hex')!=='0061736d01000000')throw Error('無效 WASM 檔頭：'+name);
    if(name.endsWith('-noeh')&&!WebAssembly.validate(b))throw Error('無效 WASM：'+name);
  }
}
const memfs=join(site,'memfs');
if(!(await exists(memfs))){
  if(!bootstrap)throw Error('缺少已編譯 memfs；請執行 --bootstrap');
  if(process.arch!=='x64'||!['win32','linux'].includes(process.platform))throw Error('自動建置目前僅支援 Windows/Linux x64；可自行準備相容 memfs');
  const tools=join(lab,'tools'); await mkdir(tools,{recursive:true});
  const sdkRel=await release('WebAssembly/wasi-sdk','wasi-sdk-33');
  const platform=process.platform==='win32'?'windows':'linux';
  const asset=sdkRel.assets.find(a=>new RegExp(`x86_64-${platform}.*\\.tar\\.gz$`).test(a.name));
  if(!asset)throw Error('找不到 WASI SDK 33：'+platform);
  const archive=join(tools,asset.name);
  if(!(await exists(archive))||(await stat(archive)).size!==asset.size)await download(asset,archive);
  const sdk=join(tools,'sdk33'); await mkdir(sdk,{recursive:true});
  exec('tar',['-xzf',archive,'-C',sdk,'--strip-components=1']);
  const clang=join(sdk,'bin',process.platform==='win32'?'clang.exe':'clang');
  const src=join(vendor,'src','memfs'), build=join(lab,'build-memfs'); await mkdir(build,{recursive:true});
  const a=join(build,'memfs.o'), b=join(build,'stb_sprintf.o');
  exec(clang,['--target=wasm32-wasip1','-O2','-Wno-unused-parameter','-c',join(src,'memfs.c'),'-o',a]);
  exec(clang,['--target=wasm32-wasip1','-DSTB_SPRINTF_IMPLEMENTATION','-x','c','-O2','-c',join(src,'stb_sprintf.h'),'-o',b]);
  exec(clang,['--target=wasm32-wasip1','-nostartfiles','-Wl,--no-entry','-Wl,--export-dynamic','-Wl,--allow-undefined',a,b,'-o',memfs]);
}
if(!WebAssembly.validate(await readFile(memfs)))throw Error('memfs WASM 驗證失敗');
let shared=sources['shared.js'];
for(const {before,after} of patch.patches){if(shared.split(before).length!==2)throw Error('Clang 修補位置不符');shared=shared.replace(before,after)}
await mkdir(out,{recursive:true});
await writeFile(join(out,'shared.js'),shared+'\nexport { API };\n');
for(const f of ['compiler-bridge.js','error-parser.js'])await writeFile(join(out,f),sources[f]);
await copyFile(join(root,'tools','clang-runtime','worker.js'),join(out,'worker.js'));
for(const name of [...Object.keys(assets),'memfs'])await copyFile(join(site,name),join(out,name.endsWith('.tar')?name:name+'.wasm'));
for(const name of ['LICENSE','LICENSE.llvm','NOTICE'])await copyFile(join(vendor,name),join(out,name+'.txt'));
await writeFile(join(out,'MODIFICATIONS.txt'),'Offline Coding Academy: C17/C++23 compile and linker separation, module export, Worker adapter. Upstream: cppstudio-io/wasm-clang-runtime v0.1.0. See repository tools/clang-runtime and scripts/prepare-clang-runtime.mjs.\n');
console.log('Clang WASM 靜態資源準備完成。');
