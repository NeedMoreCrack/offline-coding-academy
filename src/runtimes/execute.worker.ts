import type { RunRequest, RunResult } from './types'
const scope = self as unknown as { onmessage: (e: MessageEvent<RunRequest>) => void; postMessage: (d: unknown) => void }
function format(v: unknown): string { if (typeof v === 'string') return v; try { return JSON.stringify(v, (_, x) => typeof x === 'bigint' ? x.toString() : x) ?? String(v) } catch { return String(v) } }
const fixture = `CREATE TABLE department(id INT PRIMARY KEY,name VARCHAR(100)); INSERT INTO department VALUES (1,'IT'),(2,'HR'); CREATE TABLE employee(id INT PRIMARY KEY,name VARCHAR(100),salary NUMERIC(10,2),dept_id INT REFERENCES department(id)); INSERT INTO employee VALUES (1,'Amy',50000,1),(2,'Bob',65000,1),(3,'Chen',62000,2);`
async function run(d: RunRequest): Promise<RunResult> {
  let output = ''
  const append = (s: string) => { if (output.length+s.length>24000) throw new Error('輸出超過 24,000 字元限制'); output += s+'\n'; scope.postMessage({progress:output}) }
  const input = d.stdin.split(/\r?\n/); let pos=0
  try {
    if (d.language === 'Python') {
      const moduleURL = new URL('runtimes/python/pyodide.mjs',d.base).href
      const {loadPyodide}: typeof import('pyodide') = await import(/* @vite-ignore */ moduleURL)
      const py = await loadPyodide({indexURL: new URL('runtimes/python/',d.base).href, stdin: () => input[pos++] ?? null, stdout: append, stderr: append})
      const value=await py.runPythonAsync(d.source)
      if(value!==undefined && value!==null) { append(String(value)); if(typeof value==='object' && typeof value.destroy==='function') value.destroy() }
      if(d.tests && d.functionName){
        // JSON encodes only the fixed test data; Python calls the student's function.
        const payload=JSON.stringify(d.tests)
        py.globals.set('__oca_cases_json',payload)
        py.globals.set('__oca_function',d.functionName)
        const encoded=py.runPython(`import json as __oca_json
__oca_results = []
for __oca_case in __oca_json.loads(__oca_cases_json):
    try:
        __oca_actual = globals()[__oca_function](*__oca_case['args'])
        __oca_results.append({'actual': str(__oca_actual), 'pass': type(__oca_actual) == type(__oca_case['want']) and __oca_actual == __oca_case['want']})
    except Exception as __oca_error:
        __oca_results.append({'actual': str(__oca_error), 'pass': False})
__oca_json.dumps(__oca_results)`)
        const answers=JSON.parse(String(encoded)) as {actual:string;pass:boolean}[]
        return {output,tests:d.tests.map((t,i)=>({...t,actual:answers[i]?.actual??'無結果',pass:answers[i]?.pass??false}))}
      }
      return {output}
    }
    if (d.language === 'SQL (PostgreSQL)') {
      const {PGlite} = await import('@electric-sql/pglite')
      const asset=(name:string)=>new URL('runtimes/postgresql/'+name,d.base)
      const [pgliteWasmModule,initdbWasmModule,fsBundle]=await Promise.all([WebAssembly.compileStreaming(fetch(asset('pglite.wasm'))),WebAssembly.compileStreaming(fetch(asset('initdb.wasm'))),fetch(asset('pglite.data')).then(r=>r.blob())])
      const db = await PGlite.create({pgliteWasmModule,initdbWasmModule,fsBundle})
      try {
        if(d.fixture) await db.exec(fixture)
        const results=await db.exec(d.source)
        return {output:results.map((r,i)=>`Statement ${i+1}: ${r.rows.length} row(s) returned${r.affectedRows===undefined?'':`, ${r.affectedRows} affected`}`).join('\n'),tables:results.filter(r=>r.fields.length).map(r=>({fields:r.fields.map(f=>f.name),rows:r.rows.map(row=>Object.fromEntries(Object.entries(row as Record<string,unknown>).map(([k,v])=>[k,typeof v==='bigint'?v.toString():v])))}))}
      } finally {await db.close()}
    }
    let source=d.source
    if(d.language==='TypeScript') {
      const ts=await import('typescript')
      const response=await fetch(new URL('runtimes/typescript/libs.json',d.base))
      if(!response.ok) throw Error('無法載入本機 TypeScript 型別定義')
      const files:Record<string,string>=await response.json(); files['main.ts']=source
      const opts={target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,moduleDetection:ts.ModuleDetectionKind.Legacy,strict:true,noEmitOnError:true,lib:['lib.es2022.d.ts'],types:[],skipLibCheck:true} satisfies import('typescript').CompilerOptions
      const normalize=(p:string)=>p.split('/').pop() ?? p
      let emitted=''
      const host:import('typescript').CompilerHost={getSourceFile:(p,v)=>files[normalize(p)]===undefined?undefined:ts.createSourceFile(p,files[normalize(p)]!,v,true),getDefaultLibFileName:()=> 'lib.es2022.d.ts',writeFile:(p,t)=>{if(p.endsWith('.js'))emitted=t},getCurrentDirectory:()=> '/',getDirectories:()=>[],fileExists:p=>files[normalize(p)]!==undefined,readFile:p=>files[normalize(p)],getCanonicalFileName:p=>p,useCaseSensitiveFileNames:()=>true,getNewLine:()=> '\n'}
      const prog=ts.createProgram(['main.ts','academy.d.ts'],opts,host)
      const diags=ts.getPreEmitDiagnostics(prog)
      if(diags.length) return {output,error:diags.map(x=>{const p=x.file&&x.start!==undefined?x.file.getLineAndCharacterOfPosition(x.start):null;return `${p?`行 ${p.line+1}:${p.character+1} `:''}TS${x.code}: ${ts.flattenDiagnosticMessageText(x.messageText,' ')}`}).join('\n')}
      prog.emit(); source=emitted
    }
    const {getQuickJS}=await import('quickjs-emscripten')
    const q=await getQuickJS(); const runtime=q.newRuntime(); const vm=runtime.newContext()
    runtime.setMemoryLimit(32*1024*1024);runtime.setMaxStackSize(1024*1024)
    const deadline=Date.now()+3000;runtime.setInterruptHandler(()=>Date.now()>deadline)
    try {
      const log=vm.newFunction('log',(...args)=>{append(args.map(a=>format(vm.dump(a))).join(' '))})
      const consoleObj=vm.newObject();for(const k of ['log','info','warn','error'])vm.setProp(consoleObj,k,log)
      vm.setProp(vm.global,'console',consoleObj);consoleObj.dispose();log.dispose()
      const read=vm.newFunction('readline',()=>vm.newString(input[pos++]??''));vm.setProp(vm.global,'readline',read);read.dispose()
      const value=vm.evalCode(source)
      if(value.error){const err=vm.dump(value.error);value.error.dispose();throw Error(typeof err==='object'?`${err.name??'Error'}: ${err.message??format(err)}`:format(err))}
      value.value.dispose()
      if(d.tests && d.functionName){
        const tests=d.tests.map(t=>{const r=vm.evalCode(`${d.functionName}(...${JSON.stringify(t.args)})`);if(r.error){const e=vm.dump(r.error);r.error.dispose();return {...t,actual:format(e),pass:false}}const actual=vm.dump(r.value);r.value.dispose();return {...t,actual:format(actual),pass:Object.is(actual,t.want)}})
        return {output,tests}
      }
      return {output}
    } finally {vm.dispose();runtime.dispose()}
  } catch(e) {return {output,error:e instanceof Error?e.message:String(e)}}
}
scope.onmessage=async e=>scope.postMessage({result:await run(e.data)})
