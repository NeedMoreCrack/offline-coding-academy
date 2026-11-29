import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { hash, safeName, regular } from './common.mjs';
const raw='https://raw.githubusercontent.com/alpinelinux/aports/';
const api='https://gitlab.alpinelinux.org/api/v4/projects/alpine%2Faports/repository/archive';
const github='https://api.github.com/repos/alpinelinux/aports/contents/';
const allowed=new Set(['raw.githubusercontent.com','api.github.com','gitlab.alpinelinux.org','distfiles.alpinelinux.org','ftp.gnu.org','github.com','release-assets.githubusercontent.com','objects.githubusercontent.com']);
export async function download(url,max=256*1024*1024,timeoutMs=180000){
  for(let redirects=0;redirects<=4;redirects++){
    const u=new URL(url);if(u.protocol!=='https:'||!allowed.has(u.hostname)||u.username||u.password||u.port)throw Error('Unapproved download URL: '+url);
    const r=await fetch(u,{headers:{Accept:'*/*','User-Agent':'Offline-Coding-Academy-Source-Audit/0.5.5.5.2'},signal:AbortSignal.timeout(timeoutMs),redirect:'manual'});
    if([301,302,303,307,308].includes(r.status)){const loc=r.headers.get('location');await r.body?.cancel();if(!loc)throw Error('Redirect without location');url=new URL(loc,u).href;continue;}
    if(!r.ok){const e=Error(`HTTP ${r.status}: ${url}${r.headers.get('retry-after')?' Retry-After='+r.headers.get('retry-after'):''}`);e.status=r.status;await r.body?.cancel();throw e;}
    const chunks=[];let size=0;for await(const c of r.body){size+=c.length;if(size>max)throw Error('Download exceeds limit');chunks.push(c);}return Buffer.concat(chunks);
  }throw Error('Too many redirects');
}
export function archiveUrls(commit,sub){const q='?sha='+commit+'&path='+encodeURIComponent(sub);return [api+q,api+'.tar.gz'+q];}
function tar(args){return execFileSync('tar',args,{maxBuffer:32*1024*1024,timeout:60000,windowsHide:true});}
export function validateRecipe(text,g){const v=text.match(/^pkgver=([\w.+_-]+)\s*$/m),r=text.match(/^pkgrel=(\d+)\s*$/m);if(!v||!r||g.packages.some(p=>p.version!==`${v[1]}-r${r[1]}`))throw Error('Recipe version cannot be matched statically to installed package');}
export function bashUrls(g,name){if(g.origin!=='bash')return [];const m=g.packages[0].version.match(/^(\d+)\.(\d+)\.(\d+)-r\d+$/);if(!m)return [];const [,a,b,p]=m;const base=`${a}.${b}`;if(name===`bash-${base}-1.tar.gz`)return [`https://ftp.gnu.org/gnu/bash/bash-${base}.tar.gz`];const n=name.match(new RegExp(`^bash${a}${b}-(\\d{3})$`));return n&&+n[1]>=1&&+n[1]<=+p?[`https://ftp.gnu.org/gnu/bash/bash-${base}-patches/${name}`]:[];}
export async function recipe(g,dir,get=download){
 const attempts=[];
 for(const section of ['main','community','testing']){
  const sub=section+'/'+g.origin,url=raw+g.commit+'/'+sub+'/APKBUILD';let b;
  try{b=await get(url,2*1024*1024);}catch(e){if(e.status===404)continue;throw e;}
  validateRecipe(b.toString('utf8'),g);
  for(const archiveUrl of archiveUrls(g.commit,sub)){
   try{const bytes=await get(archiveUrl,64*1024*1024),archive=path.join(dir,'recipe.tar.gz');await writeFile(archive,bytes);
    const entries=tar(['-tzf',archive]).toString().split(/\r?\n/).filter(Boolean);
    const matches=entries.filter(x=>x.endsWith('/'+sub+'/APKBUILD')||x.endsWith('/'+g.origin+'/APKBUILD')||/^[^/]+\/APKBUILD$/.test(x));
    if(matches.length!==1||!tar(['-xOzf',archive,matches[0]]).equals(b))throw Error('Recipe archive APKBUILD mismatch');
    const base=matches[0].slice(0,-'APKBUILD'.length);await writeFile(path.join(dir,'APKBUILD'),b);
    return {meta:{url,archiveUrl,archiveSha256:hash(bytes),apkbuildSha256:hash(b),attempts},text:b.toString('utf8'),local:async name=>entries.includes(base+name)?{b:tar(['-xOzf',archive,base+name]),where:'recipe:'+base+name}:null};
   }catch(e){attempts.push({url:archiveUrl,error:e.message});if(e.status===429)throw e;}
  }
  // GitHub directory evidence: only regular files, no symlinks/submodules, no execution.
  const files=[];const root=path.join(dir,'recipe-files');await mkdir(root,{recursive:true});
  async function walk(relative='',depth=0){if(depth>5||files.length>256)throw Error('Recipe tree exceeds limit');const target=sub+(relative?'/'+relative:'');const list=JSON.parse((await get(github+target.split('/').map(encodeURIComponent).join('/')+'?ref='+g.commit,2*1024*1024)).toString());if(!Array.isArray(list)||list.length>=1000)throw Error('Incomplete GitHub directory listing');for(const e of list){const name=safeName(e.name),rel=relative?relative+'/'+name:name;if(e.type==='dir'){await walk(rel,depth+1);continue;}if(e.type!=='file'||files.length>=256)throw Error('Unsupported recipe tree entry');const u=raw+g.commit+'/'+sub+'/'+rel.split('/').map(encodeURIComponent).join('/');const data=await get(u,16*1024*1024);const dest=path.join(root,...rel.split('/'));await mkdir(path.dirname(dest),{recursive:true});await writeFile(dest,data);files.push({name:rel,sha256:hash(data),bytes:data.length,url:u});}}
  await walk();const pinned=await regular(path.join(root,'APKBUILD'));if(!pinned.equals(b))throw Error('Mirror APKBUILD mismatch');await writeFile(path.join(dir,'APKBUILD'),b);
  return {meta:{url,provider:'github-tree',files,apkbuildSha256:hash(b),attempts},text:b.toString('utf8'),local:async name=>files.some(f=>f.name===name)?{b:await regular(path.join(root,name)),where:'github-recipe:'+name}:null};
 }throw Error('Pinned recipe not found in known sections');
}
export async function verifyRecipe(dir,r){if(r.provider==='github-tree'){if(!Array.isArray(r.files)||!r.files.some(f=>f.name==='APKBUILD'))throw Error('Missing recipe files');for(const f of r.files){const parts=f.name.split('/').map(safeName);const b=await regular(path.join(dir,'recipe-files',...parts));if(b.length!==f.bytes||hash(b)!==f.sha256)throw Error('Recipe file mismatch: '+f.name);}}else if(hash(await regular(path.join(dir,'recipe.tar.gz')))!==r.archiveSha256)throw Error('Recipe archive hash mismatch');}

export function opensslUrls(g,name){
 if(g.origin!=='openssl')return [];
 const m=g.packages[0]?.version.match(/^(\d+\.\d+\.\d+)-r\d+$/);
 if(!m||name!==`openssl-${m[1]}.tar.gz`)return [];
 return [`https://github.com/openssl/openssl/releases/download/openssl-${m[1]}/${name}`];
}
