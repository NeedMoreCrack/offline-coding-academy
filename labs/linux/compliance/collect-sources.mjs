import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { currentInventory, work, save, hash, sourcePlan, regular, main } from './common.mjs';
import { download, recipe, bashUrls, opensslUrls } from './source-provider.mjs';
async function collect(g){
 const dir=path.join(work,'sources',g.id);await mkdir(dir,{recursive:true});const r=await recipe(g,dir);const files=[],pending=[];
 const plan=sourcePlan(r.text,g);
 for(const c of plan.rows){
  const attempts=[];
  try{
   if(['apkbuild','recipe.tar.gz','recipe-files'].includes(c.name.toLowerCase()))throw Error('Reserved source filename');
   let b,where;const dest=path.join(dir,c.name);
   try{const old=await regular(dest);if(hash(old,'sha512')===c.sha512){b=old;where='verified-local-cache';}}catch(e){if(e.code!=='ENOENT')throw e;}
   if(!b){const local=await r.local(c.name);if(local){if(hash(local.b,'sha512')!==c.sha512)throw Error('Recipe source SHA512 mismatch');({b,where}=local);}}
   if(!b){const urls=[...opensslUrls(g,c.name),...['v3.24','edge'].map(branch=>`https://distfiles.alpinelinux.org/distfiles/${branch}/${encodeURIComponent(c.name)}`),...bashUrls(g,c.name)];for(const url of urls){try{const data=await download(url,256*1024*1024,g.origin==='openssl'?600000:180000);if(hash(data,'sha512')!==c.sha512)throw Error('SHA512 mismatch');b=data;where=url;break;}catch(e){attempts.push({url,error:e.message});if(e.status===429)throw e;}}}
   if(!b)throw Error('No checksum-matching source found');await writeFile(dest,b);files.push({...c,sha256:hash(b),bytes:b.length,where,attempts});
  }catch(e){pending.push({name:c.name,error:e.message,attempts});if(e.status===429){pending.push({name:'remaining',error:'Rate limited; rerun later'});break;}}
 }
 return {id:g.id,status:pending.length?'PARTIAL':plan.status,recipe:r.meta,files,pending};
}
main(async()=>{const i=await currentInventory();await save(path.join(work,'source-inventory.json'),i);const arg=process.argv.slice(2);if(!arg.length||arg.includes('--plan')){console.log(`${i.groups.length} source groups; plan saved; Deployment BLOCKED`);return;}if(!arg.includes('--collect'))throw Error('Use --plan or --collect [--origin=bash]');const origin=arg.find(x=>x.startsWith('--origin='))?.slice(9);const selected=i.groups.filter(g=>!origin||g.origin===origin);if(!selected.length)throw Error('Unknown origin');const lockPath=path.join(work,'source-lock.json');let old;try{old=JSON.parse(await readFile(lockPath,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}const results=new Map(old?.manifestSha256===i.manifestSha256?old.results.map(r=>[r.id,r]):[]);for(const g of selected){let result;try{result=await collect(g);}catch(e){result={id:g.id,status:'PENDING',error:e.message};}results.set(g.id,result);await save(lockPath,{schema:1,manifestSha256:i.manifestSha256,results:[...results.values()],deployment:'BLOCKED'});console.log(g.origin,result.status,result.error||'', `${result.files?.length??0} verified`);if(/HTTP 429/.test(JSON.stringify(result))){console.log('Rate limited; stop collection and rerun later');break;}}console.log('Collection finished; review source-lock.json. Deployment BLOCKED');});
