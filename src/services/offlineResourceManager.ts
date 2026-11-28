export const CLANG_CACHE = 'oca-clang-v1'
export const clangFiles = ['memfs.wasm','sysroot22.tar','clang22.wasm','lld22.wasm','clang22-noeh.wasm','lld22-noeh.wasm'] as const
export type ClangFile = typeof clangFiles[number]
export type Variant = 'normal' | 'compatible' | 'both'
export const clangSizes: Record<ClangFile, number | null> = {
  'memfs.wasm': null, 'sysroot22.tar': 39876608, 'clang22.wasm': 36037953,
  'lld22.wasm': 19142147, 'clang22-noeh.wasm': 36100574, 'lld22-noeh.wasm': 19183252,
}
export const clangSelection = (variant: Variant): readonly ClangFile[] => variant === 'both' ? clangFiles : variant === 'normal' ? clangFiles.slice(0,4) : [clangFiles[0],clangFiles[1],clangFiles[4],clangFiles[5]]
// Same feature probe used by the existing Clang Worker.
export function preferredClangVariant(): 'normal'|'compatible' {
  const probe = new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,14,1,12,0,2,64,31,64,1,2,0,1,11,11,11])
  return WebAssembly.validate(probe) ? 'normal' : 'compatible'
}
export function clangReady(names: readonly string[]) {
  const has = (name: string) => names.includes(name)
  const common = has('memfs.wasm') && has('sysroot22.tar')
  return { normal: common && has('clang22.wasm') && has('lld22.wasm'), compatible: common && has('clang22-noeh.wasm') && has('lld22-noeh.wasm') }
}
export function assetURL(name: string, base = new URL('./', location.href)) {
  return new URL(`runtimes/clang-v1/${name}`, base).href
}
// Do not create an empty cache just to inspect it.
export async function listClang() {
  return Promise.all(clangFiles.map(async name => ({name, cached: !!(await caches.match(assetURL(name), {cacheName:CLANG_CACHE}))})))
}
export function validateAsset(name: ClangFile, bytes: Uint8Array) {
  const expected = clangSizes[name]
  if (expected !== null && bytes.byteLength !== expected) throw new Error(`${name} 大小不符：${bytes.byteLength} / ${expected} bytes`)
  if (name.endsWith('.wasm') && ![0,97,115,109,1,0,0,0].every((b,i)=>bytes[i]===b)) throw new Error(`${name} 不是有效的 WASM 檔頭`)
  if (name === 'sysroot22.tar' && ![117,115,116,97,114].every((b,i)=>bytes[257+i]===b)) {
    // Some tar writers use a different header format; exact size and non-HTML
    // are checked here, full archive parsing belongs to the existing runtime.
    if (bytes[0]===60) throw new Error(`${name} 疑似 HTML 回應`)
  }
}
export type DownloadProgress = { done:number; total:number; file:string; received:number; expected:number|null }
export async function downloadClang(variant: Variant, progress: (p:DownloadProgress)=>void, signal: AbortSignal) {
  const cache = await caches.open(CLANG_CACHE)
  const files = clangSelection(variant)
  let done = 0
  for (const name of files) {
    signal.throwIfAborted()
    const url = assetURL(name)
    const expected = clangSizes[name]
    const report = (received:number) => progress({done,total:files.length,file:name,received,expected})
    report(0)
    if (!(await cache.match(url))) {
      // A distinct query bypasses the existing CacheFirst regex, whose end
      // anchor matches only canonical filenames. Commit the canonical key ourselves.
      const request = new URL(url)
      request.searchParams.set('_oca_download','1')
      const fileSignal=AbortSignal.any([signal,AbortSignal.timeout(300000)])
      const response = await fetch(request, {cache:'no-store',signal:fileSignal,redirect:'error'})
      if (!response.ok || !response.body) throw new Error(`${name}：HTTP ${response.status} 或無回應內容`)
      const reader = response.body.getReader()
      const chunks: Uint8Array<ArrayBuffer>[] = []
      let received = 0
      let lastReport = 0
      try {
        while (true) {
          fileSignal.throwIfAborted()
          const {done:ended,value} = await reader.read()
          if (ended) break
          if (!value) continue
          received += value.byteLength
          if (received > (expected ?? 8*1024*1024)) throw new Error(`${name} 超過預期資源大小`)
          chunks.push(new Uint8Array(value))
          if (performance.now()-lastReport>=100){report(received);lastReport=performance.now()}
        }
      } finally { await reader.cancel().catch(()=>{}); reader.releaseLock() }
      const bytes = new Uint8Array(received)
      let offset = 0
      for (const chunk of chunks) { bytes.set(chunk,offset); offset += chunk.byteLength }
      report(received)
      validateAsset(name,bytes)
      fileSignal.throwIfAborted()
      // Fetch bodies are already decompressed: construct new headers rather than
      // retaining the network Content-Encoding / compressed Content-Length.
      await cache.put(url,new Response(bytes,{headers:{'Content-Type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream','Content-Length':String(received)}}))
      if (!(await cache.match(url))) throw new Error(`${name} 快取寫入未確認`)
    }
    done++
    progress({done,total:files.length,file:name,received:expected??0,expected})
  }
}
export async function clearClang() {
  if (!(await caches.has(CLANG_CACHE))) return
  const cache = await caches.open(CLANG_CACHE)
  // Only remove the current site's six canonical resources, never other apps' data.
  for (const name of clangFiles) await cache.delete(assetURL(name))
}
const coreGroups = [
  {name:'網站核心 / HTML / CSS / Monaco',paths:['index.html']},
  {name:'JavaScript / QuickJS',paths:[]},
  {name:'TypeScript',paths:['runtimes/typescript/libs.json']},
  {name:'Python / Pyodide',paths:['pyodide.mjs','pyodide.asm.mjs','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'].map(x=>'runtimes/python/'+x)},
  {name:'PostgreSQL / PGlite',paths:['pglite.wasm','initdb.wasm','pglite.data'].map(x=>'runtimes/postgresql/'+x)},
]
export async function inspectCore() {
  const base = new URL('./',location.href)
  const names = (await caches.keys()).filter(name=>name.startsWith('workbox-precache-'))
  const paths = new Set<string>()
  for (const name of names) {
    for (const request of await (await caches.open(name)).keys()) {
      const url = new URL(request.url)
      if (url.origin===base.origin && url.pathname.startsWith(base.pathname)) paths.add(url.pathname.slice(base.pathname.length))
    }
  }
  return coreGroups.map(group=>({name:group.name,total:group.paths.length,found:group.paths.filter(path=>paths.has(path)).length}))
}
