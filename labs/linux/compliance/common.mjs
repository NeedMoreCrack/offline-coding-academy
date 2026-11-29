import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, lstat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const linux=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const work=path.join(linux,'.work','compliance');
export const hash=(b,alg='sha256')=>createHash(alg).update(b).digest('hex');
export const json=async p=>JSON.parse(await readFile(p,'utf8'));
export async function save(p,v){await mkdir(path.dirname(p),{recursive:true});await writeFile(p,JSON.stringify(v,null,2)+'\n');}
export function safeName(n){if(typeof n!=='string'||!/^[A-Za-z0-9_][A-Za-z0-9._+~@-]*$/.test(n)||n.endsWith('.')||/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(n))throw Error('Unsafe filename: '+n);return n;}
export function inventory(a){if(a.schema!==1||! /^[a-f0-9]{64}$/.test(a.manifestSha256)||!Array.isArray(a.integrity)||a.integrity.length!==9||a.integrity.some(x=>x.pass!==true)||!Array.isArray(a.packages)||!a.packages.length||a.missingMetadata?.length!==0)throw Error('Expected successful audit schema 1');const groups=new Map(), seen=new Set();for(const p of a.packages){safeName(p.name);safeName(p.origin);if(seen.has(p.name)||!p.version||!p.license||! /^[a-f0-9]{40}$/.test(p.aportsCommit)||p.arch!=='x86')throw Error('Invalid APK metadata: '+p.name);seen.add(p.name);const id=p.origin+'-'+p.aportsCommit; if(!groups.has(id))groups.set(id,{id,origin:p.origin,commit:p.aportsCommit,packages:[]});groups.get(id).packages.push(p);}return {schema:1,manifestSha256:a.manifestSha256,groups:[...groups.values()].sort((a,b)=>a.id.localeCompare(b.id)),nonApk:['vmlinuz','seabios.bin','vgabios.bin','libv86.js','v86.wasm','xterm.js','xterm.css'],deployment:'BLOCKED'};}
export function checksums(text){const blocks=[...text.matchAll(/^sha512sums\s*=\s*"([\s\S]*?)"\s*$/gm)];if(blocks.length!==1)throw Error('Unsupported or missing static sha512sums');const rows=blocks[0][1].trim().split(/\r?\n/).filter(x=>x.trim()).map(line=>{const m=line.trim().match(/^([a-fA-F0-9]{128})\s+\*?([^\s]+)$/);if(!m)throw Error('Unsupported checksum row');return {sha512:m[1].toLowerCase(),name:safeName(m[2])};});if(!rows.length||new Set(rows.map(x=>x.name)).size!==rows.length)throw Error('Empty/duplicate checksum list');return rows;}
export async function regular(p){if(!(await lstat(p)).isFile())throw Error('Not a regular file: '+p);return readFile(p);}
export async function currentInventory(){const a=await json(path.join(linux,'.work','deployment-audit.json'));const i=inventory(a);if(hash(await regular(path.join(linux,'site/runtime/manifest.json')))!==i.manifestSha256)throw Error('Audit belongs to a different runtime; rerun audit.mjs');return i;}
export function main(fn){fn().catch(e=>{console.error(e.message);process.exitCode=1;});}

// Narrow exception: reviewed alpine-base recipe, not a generic missing-checksum bypass.
export function sourcePlan(text,g){
 const normalized=text.replace(/\r\n/g,'\n');
 if(g.origin==='alpine-base' && g.commit==='105b835acd9971b9770fb61f5a1ddcc133c180dc' && g.packages.every(p=>p.version==='3.24.4-r0') && /^pkgname=alpine-base$/m.test(normalized) && /^pkgver=3\.24\.4$/m.test(normalized) && /^pkgrel=0$/m.test(normalized) && !/\b(?:source|sha512sums|sha256sums|md5sums)\s*\+?=/.test(normalized) && /^pkgdesc="Meta package for minimal alpine base"$/m.test(normalized)) return {status:'RECIPE_ONLY_VERIFIED',rows:[]};
 return {status:'CHECKSUMS_VERIFIED',rows:checksums(text)};
}
