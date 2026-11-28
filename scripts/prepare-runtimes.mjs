import { mkdir, copyFile, readFile, writeFile, readdir, access } from 'node:fs/promises'
const root = new URL('../', import.meta.url)
const path = p => new URL(p, root)
const out = 'public/runtimes/python/'
await mkdir(path(out), { recursive: true })
for (const name of ['pyodide.mjs','pyodide.asm.mjs','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json']) {
  await copyFile(path('node_modules/pyodide/'+name), path(out+name))
}
await mkdir(path('public/runtimes/postgresql/'), {recursive:true})
for(const name of ['pglite.wasm','initdb.wasm','pglite.data']) await copyFile(path('node_modules/@electric-sql/pglite/dist/'+name),path('public/runtimes/postgresql/'+name))
const libs = {}
for (const name of await readdir(path('node_modules/typescript/lib/'))) {
  if (/^lib\..*\.d\.ts$/.test(name)) libs[name] = await readFile(path('node_modules/typescript/lib/'+name),'utf8')
}
libs['academy.d.ts'] = 'declare const console: { log(...args: unknown[]): void; info(...args: unknown[]): void; warn(...args: unknown[]): void; error(...args: unknown[]): void }; declare function readline(): string;'
await mkdir(path('public/runtimes/typescript/'),{recursive:true})
await writeFile(path('public/runtimes/typescript/libs.json'), JSON.stringify(libs))
// Keep upstream license files available in the distributed site when present.
const pkg = JSON.parse(await readFile(path('package.json'),'utf8'))
await mkdir(path('public/licenses/'),{recursive:true})
for (const name of [...Object.keys(pkg.dependencies), 'typescript']) {
  const dir = path('node_modules/'+name+'/')
  for (const file of await readdir(dir)) if (/^(license|licence|notice|copying|third.party)/i.test(file)) {
    try { await copyFile(new URL(file,dir),path('public/licenses/'+name.replaceAll('/','_')+'-'+file)) } catch {}
  }
}
console.log('Local Python runtime, TypeScript libraries and available notices prepared.')

const workers = {
  EditorWorker: ['editor/editor.worker.js','editor/editor.worker.start.js','editor.worker.js'],
  TSWorker: ['languages/features/typescript/ts.worker.js','language/typescript/ts.worker.js'],
  HTMLWorker: ['languages/features/html/html.worker.js','language/html/html.worker.js'],
  CSSWorker: ['languages/features/css/css.worker.js','language/css/css.worker.js'],
}
let workerSource = ''
for(const [name,candidates] of Object.entries(workers)) {
  let found
  for(const candidate of candidates) {try {await access(path('node_modules/monaco-editor/esm/vs/'+candidate));found=candidate;break}catch{}}
  if(!found) {
    const files = await readdir(path('node_modules/monaco-editor/esm/vs/'),{recursive:true}); const suffix=candidates[0].split('/').pop();
    found=files.map(f=>f.replaceAll('\\','/')).find(f=>f.endsWith('/'+suffix)||f===suffix);
  }
  if(!found) throw Error('Monaco worker not found: '+name+'; inspect node_modules/monaco-editor/esm/vs')
  workerSource += `export { default as ${name} } from '../../node_modules/monaco-editor/esm/vs/${found}?worker'\n`
}
await writeFile(path('src/components/monaco-workers.ts'),workerSource)

// Clang assets are generated separately so normal builds remain offline after preparation.
const { execFileSync } = await import('node:child_process')
const { fileURLToPath } = await import('node:url')
execFileSync(process.execPath, [fileURLToPath(path('scripts/prepare-clang-runtime.mjs')), ...(process.env.CI==='true'?['--bootstrap']:[])], {stdio:'inherit'})

// Go uses a pinned full toolchain and content-addressed binary assets.
execFileSync(process.execPath,[fileURLToPath(path('scripts/prepare-go-runtime.mjs'))],{stdio:'inherit'})
