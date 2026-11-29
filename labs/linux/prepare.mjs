import { execFileSync } from 'node:child_process';
import { mkdir, rm, cp, readFile, writeFile, readdir, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { selectX86Manifest } from './image-manifest.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const work = path.join(here,'.work'), target=path.join(here,'site','runtime');
const stage=path.join(work,'runtime'), v86='0.5.473', xterm='5.5.0', alpine='3.24.4';
const run=(cmd,args,cwd=work)=>execFileSync(cmd,args,{cwd,encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim();
const npm=(args)=>process.platform==='win32'?run('cmd.exe',['/d','/s','/c','npm',...args]):run('npm',args);
const hash=b=>createHash('sha256').update(b).digest('hex');
async function download(url,file){console.log('GET',url);const r=await fetch(url,{signal:AbortSignal.timeout(180000)});if(!r.ok)throw Error(`${url}: ${r.status}`);await writeFile(file,Buffer.from(await r.arrayBuffer()));}
async function pack(spec,dir){const info=JSON.parse(npm(['pack',spec,'--json','--ignore-scripts']));const filename=info[0].filename;await rm(dir,{recursive:true,force:true});await mkdir(dir,{recursive:true});run('tar',['-xf',path.join(work,filename),'-C',dir]);return {dir:path.join(dir,'package'),integrity:info[0].integrity};}
await mkdir(work,{recursive:true}); await rm(stage,{recursive:true,force:true}); await mkdir(stage,{recursive:true});
try{
  const imageTag=`docker.io/library/alpine:${alpine}`;
  const index=JSON.parse(run('docker',['buildx','imagetools','inspect','--raw',imageTag]));
  const alpineImage=`${imageTag}@${selectX86Manifest(index)}`;
  console.log('Alpine linux/386 image:',alpineImage);
  const v=await pack(`v86@${v86}`,path.join(work,'v86'));const x=await pack(`@xterm/xterm@${xterm}`,path.join(work,'xterm'));
  const meta=JSON.parse(await readFile(path.join(v.dir,'package.json'),'utf8'));
  let commit=process.env.OCA_V86_BIOS_COMMIT||meta.gitHead;
  if(!commit){try{commit=npm(['view',`v86@${v86}`,'gitHead']).trim()}catch{}}
  if(!commit){commit=run('git',['ls-remote','https://github.com/copy/v86.git','HEAD']).split(/\s+/)[0];console.warn('BIOS source uses resolved upstream HEAD, not verified against npm build. Record:',commit)}
  if(!/^[0-9a-f]{40}$/i.test(commit))throw Error('Invalid BIOS commit');
  for(const n of ['libv86.js','v86.wasm'])await cp(path.join(v.dir,'build',n),path.join(stage,n));
  for(const n of ['seabios.bin','vgabios.bin'])await download(`https://raw.githubusercontent.com/copy/v86/${commit}/bios/${n}`,path.join(stage,n));
  await cp(path.join(x.dir,'lib','xterm.js'),path.join(stage,'xterm.js'));await cp(path.join(x.dir,'css','xterm.css'),path.join(stage,'xterm.css'));
  await download(`https://dl-cdn.alpinelinux.org/alpine/v3.24/releases/x86/netboot-${alpine}/vmlinuz-lts`,path.join(stage,'vmlinuz'));
  const context=path.join(work,'guest');await mkdir(context,{recursive:true});for(const n of ['Dockerfile','init','archive.py','profile.sh'])await writeFile(path.join(context,n),(await readFile(path.join(here,'guest',n),'utf8')).replace(/\r\n/g,'\n'));
  console.log('Building x86 Alpine initramfs (Docker Linux containers required)');
  const guestOut=path.join(work,'guest-output');await rm(guestOut,{recursive:true,force:true});
  execFileSync('docker',['build','--platform','linux/386','--build-arg',`ALPINE_IMAGE=${alpineImage}`,'--output',`type=local,dest=${guestOut}`,context],{stdio:'inherit'});
  for(const n of ['initramfs.cpio.gz','apk-installed.txt'])await cp(path.join(guestOut,n),path.join(stage,n));
  const notices=path.join(stage,'notices');await mkdir(notices);for(const [name,dir] of [['v86',v.dir],['xterm',x.dir]])for(const n of await readdir(dir))if(/^(license|notice|copying)/i.test(n))await cp(path.join(dir,n),path.join(notices,`${name}-${n}`),{recursive:true});
  await download(`https://raw.githubusercontent.com/copy/v86/${commit}/LICENSE`,path.join(notices,'v86-upstream-LICENSE'));
  const files=[];for(const n of ['libv86.js','v86.wasm','seabios.bin','vgabios.bin','xterm.js','xterm.css','vmlinuz','initramfs.cpio.gz','apk-installed.txt']){const b=await readFile(path.join(stage,n));if(!b.length)throw Error(`Empty ${n}`);files.push({name:n,bytes:b.length,sha256:hash(b)});}
  await writeFile(path.join(stage,'manifest.json'),JSON.stringify({schema:1,guestRevision:2,v86,xterm,alpine,alpineImage,biosCommit:commit,npmIntegrity:{v86:v.integrity,xterm:x.integrity},files},null,2));
  await rm(target,{recursive:true,force:true});await rename(stage,target);console.log('Prepared',target,files.reduce((s,f)=>s+f.bytes,0),'bytes');
}catch(e){console.error('Preparation failed; existing site/runtime left unchanged until final replacement.',e.message);process.exitCode=1;}
