<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import DOMPurify from 'dompurify'
import CodeEditor from './components/CodeEditor.vue'
import VisualLab from './components/VisualLab.vue'
import StructureLab from './components/StructureLab.vue'
import { explainError } from './runtimes/diagnostics'
import raw from './courses/data.json'
import type {RunResult,TestCase} from './runtimes/types'
import RunWorker from './runtimes/execute.worker?worker'
type Lesson={id:string;group:string;title:string;sub:string;body:string;viz?:string;ex?:string;languages?:string[]}
const lessons=raw.lessons as Lesson[], samples=raw.samples as Record<string,Record<string,string>>, languages=raw.languages
const runnable=['HTML','CSS','JavaScript','TypeScript','Python','SQL (PostgreSQL)','C','C++']
const lang=ref('JavaScript'), lessonId=ref('intro'), search=ref(''), onlyAvailable=ref(false), code=ref(''), stdin=ref(''), output=ref('READY — 等待執行'), status=ref('READY'), running=ref(false), exercise=ref(false), fixture=ref(false), result=ref<RunResult|null>(null), preview=ref(''), offline=ref('尚未確認'), clangOffline=ref('尚未確認 Clang 資源'), online=ref(navigator.onLine), storageError=ref(false)
const offlineChecking=ref(false), offlineCheckedAt=ref(''), offlineCheckCount=ref(0), offlineError=ref(''), showOfflineDetails=ref(false)
const clangFiles=['memfs.wasm','sysroot22.tar','clang22.wasm','lld22.wasm','clang22-noeh.wasm','lld22-noeh.wasm']
const offlineFiles=ref<{name:string;cached:boolean|null}[]>(clangFiles.map(name=>({name,cached:null})))
const offlineCachedCount=computed(()=>offlineFiles.value.filter(file=>file.cached===true).length)
const read=<T,>(key:string, fallback:T):T=>{try{return JSON.parse(localStorage.getItem(key)??'null')??fallback}catch{return fallback}}
const settings=ref(read('oca-v4-settings',{sidebar:260,split:44,font:16,editorHeight:420}))
watch(settings, v=>{try{localStorage.setItem('oca-v4-settings',JSON.stringify(v))}catch{}},{deep:true})
const showSettings=ref(false), focusMode=ref(false)
const explanation=computed(()=>explainError(lang.value,result.value?.error??'',code.value))
function resizePanel(event:PointerEvent, which:'sidebar'|'split'){
 const el=event.currentTarget as HTMLElement; el.setPointerCapture(event.pointerId)
 const move=(e:PointerEvent)=>{if(which==='sidebar')settings.value.sidebar=Math.max(190,Math.min(420,e.clientX));else{const bounds=el.parentElement!.getBoundingClientRect();settings.value.split=Math.max(28,Math.min(70,(e.clientX-bounds.left)/bounds.width*100))}}
 const end=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('lostpointercapture',end)}
 el.addEventListener('pointermove',move);el.addEventListener('lostpointercapture',end)
}
const drafts=ref(read<Record<string,string>>('oca-v3-drafts',{})), completed=ref(read<string[]>('oca-v3-completed',[]))
const key=computed(()=>lang.value+':'+lessonId.value), lesson=computed(()=>lessons.find(l=>l.id===lessonId.value)??lessons[0]!), available=computed(()=>runnable.includes(lang.value)), example=computed(()=>samples[lang.value]?.[lessonId.value]??''), isWeb=computed(()=>['HTML','CSS'].includes(lang.value)), isSQL=computed(()=>lang.value.startsWith('SQL')), canExercise=computed(()=>['JavaScript','TypeScript','Python'].includes(lang.value)&&['func','binary'].includes(lessonId.value)), viz=computed(()=>lesson.value.viz??(['insertion','linear','dp','twoptr','window','bfs','dfs'].includes(lessonId.value)?lessonId.value:'')), body=computed(()=>DOMPurify.sanitize(lesson.value.body)), visibleLessons=computed(()=>lessons.filter(l=>!l.languages||l.languages.includes(lang.value))), groups=computed(()=>[...new Set(visibleLessons.value.map(l=>l.group))]), filtered=computed(()=>visibleLessons.value.filter(l=>(!onlyAvailable.value||!!samples[lang.value]?.[l.id])&&`${l.title} ${l.sub}`.toLowerCase().includes(search.value.toLowerCase()))), completedCount=computed(()=>visibleLessons.value.filter(l=>completed.value.includes(lang.value+':'+l.id)).length)
const isClang=computed(()=>['C','C++'].includes(lang.value))
const fileName=computed(()=>lang.value==='Java'?'Main.java':'main.'+(raw.ext[languages.indexOf(lang.value)]??'txt'))
let worker:Worker|undefined, timer:ReturnType<typeof setTimeout>|undefined
function persist(){try{localStorage.setItem('oca-v3-drafts',JSON.stringify(drafts.value));localStorage.setItem('oca-v3-completed',JSON.stringify(completed.value));storageError.value=false}catch{storageError.value=true}}
function cancel(next='STOPPED'){worker?.terminate();worker=undefined;clearTimeout(timer);running.value=false;status.value=next}
function load(){cancel('READY');exercise.value=false;code.value=drafts.value[key.value]??example.value;stdin.value=lessonId.value==='input'?'7\n8':'';fixture.value=isSQL.value&&!['intro','sqlkeys'].includes(lessonId.value);result.value=null;preview.value='';output.value=available.value?'READY — 等待執行':'教學模式：尚未整合此語言的執行環境。'}
watch([lang,lessonId],()=>{if(!visibleLessons.value.some(l=>l.id===lessonId.value)){lessonId.value='intro'}load()},{immediate:true})
function selectLesson(l:Lesson){if(l.group.startsWith('06')&&!isSQL.value)lang.value='SQL (PostgreSQL)';if(l.group.startsWith('07')&&!isWeb.value)lang.value=l.id==='htmlform'?'HTML':'CSS';if(l.id==='ownership')lang.value='Rust';lessonId.value=l.id}
function edit(s:string){code.value=s;if(!exercise.value){drafts.value[key.value]=s;persist()}}
function restore(){delete drafts.value[key.value];persist();load()}
function toggleComplete(){completed.value=completed.value.includes(key.value)?completed.value.filter(x=>x!==key.value):[...completed.value,key.value];persist()}
const tests=computed<TestCase[]>(()=>lessonId.value==='func'?[[1,2,3],[-5,3,-2],[0,0,0],[100,200,300]].map(x=>({args:x.slice(0,2),want:x[2]})):[{args:[[3,8,12,17],17],want:3},{args:[[3,8,12,17],3],want:0},{args:[[3,8,12,17],10],want:-1},{args:[[],4],want:-1},{args:[[7],7],want:0}])
function startExercise(){if(!canExercise.value)return;cancel('READY');exercise.value=true;const fn=lessonId.value==='func'?'add':'search';const args=fn==='add'?'a, b':'arr, target';code.value=lang.value==='Python'?`def ${fn}(${args}):\n    # TODO\n    return 0`:lang.value==='TypeScript'?`function ${fn}(${fn==='add'?'a: number, b: number':'arr: number[], target: number'}): number {\n    // TODO\n    return 0;\n}`:`function ${fn}(${args}) {\n    // TODO\n    return 0;\n}`;result.value=null;output.value='練習模式：請完成函式，再執行測試。'}
function run(){if(!available.value||running.value||!code.value.trim())return;cancel();result.value=null;output.value='';if(isWeb.value){const csp=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; form-action 'none'; base-uri 'none'">`;preview.value=csp+(lang.value==='HTML'?code.value:`<style>${code.value.replace(/<\/style/gi,'<\\/style')}</style><h1>Hello World!</h1><p>修改 CSS 觀察變化。</p><button>範例按鈕</button>`);status.value='PREVIEW';output.value='已更新預覽。瀏覽器容錯解析不代表語法全部正確。';return}
 running.value=true;status.value='RUNNING';const clang=isClang.value;const active=clang?new Worker(new URL('runtimes/clang-v1/worker.js',new URL('./',location.href)),{type:'module'}):new RunWorker();worker=active;const deadline=(ms:number)=>{clearTimeout(timer);timer=setTimeout(()=>{if(worker!==active)return;cancel('TIMEOUT');output.value+='\n執行逾時（'+ms/1000+' 秒）'},ms)};deadline(clang?120000:20000);active.onmessage=e=>{if(worker!==active)return;if(e.data.progress!==undefined){output.value=e.data.progress;if(clang&&e.data.phase==='execute')deadline(5000);return}const r=e.data.result as RunResult;result.value=r;output.value=(r.output||'')+(r.error?'\n'+r.error:'')||'執行完成（無文字輸出）';cancel(r.error?(/InternalError: interrupted/.test(r.error)?'TIMEOUT':'ERROR'):r.tests?(r.tests.every(t=>t.pass)?'ACCEPTED':'WRONG ANSWER'):'SUCCESS');if(clang)void checkOffline()};active.onerror=e=>{if(worker!==active)return;output.value=e.message||'Worker 啟動失敗';cancel('ERROR')};active.postMessage({language:lang.value,source:code.value,stdin:stdin.value,base:new URL('./',location.href).href,fixture:fixture.value,tests:exercise.value?tests.value:undefined,functionName:lessonId.value==='func'?'add':'search'})}
function updateOnline(){online.value=navigator.onLine}
function inspectOffline(){showOfflineDetails.value=true;void checkOffline()}
async function checkOffline(){
 if(offlineChecking.value)return
 offlineChecking.value=true
 offlineError.value=''
 offlineFiles.value=clangFiles.map(name=>({name,cached:null}))
 try{
  if(!('serviceWorker' in navigator)){offline.value='瀏覽器不支援 Service Worker';clangOffline.value='無法確認 Clang 離線執行';return}
  const reg=await navigator.serviceWorker.getRegistration()
  const controlled=!!(reg?.active&&navigator.serviceWorker.controller)
  offline.value=controlled?'已啟用離線快取（仍需斷網驗收）':'尚未啟用，請使用 pnpm preview 並重新整理'
  if(!('caches' in window)){clangOffline.value='瀏覽器不支援 Cache Storage';return}
  const base=new URL('./runtimes/clang-v1/',location.href)
  const files=await Promise.all(clangFiles.map(async name=>({name,cached:!!(await caches.match(new URL(name,base).href,{cacheName:'oca-clang-v1'}))})))
  offlineFiles.value=files
  const has=(name:string)=>files.some(file=>file.name===name&&file.cached)
  const common=has('memfs.wasm')&&has('sysroot22.tar')
  const normal=has('clang22.wasm')&&has('lld22.wasm')
  const fallback=has('clang22-noeh.wasm')&&has('lld22-noeh.wasm')
  clangOffline.value=!controlled?'Clang 資源可檢查，但 Service Worker 尚未接管頁面':common&&(normal||fallback)?'Clang 至少一組完整資源已快取（仍需斷網驗收）':'Clang 尚未完整快取；請先連線執行 C 或 C++，稍後再檢查'
 }catch(error){
  offline.value='無法確認';clangOffline.value='無法確認 Clang 快取'
  offlineError.value=error instanceof Error?`${error.name}: ${error.message}`:String(error)
 }finally{
  offlineCheckedAt.value=new Date().toLocaleString('zh-TW',{hour12:false})
  offlineCheckCount.value++
  offlineChecking.value=false
 }
}
onMounted(()=>{window.addEventListener('online',updateOnline);window.addEventListener('offline',updateOnline);navigator.serviceWorker?.addEventListener('controllerchange',checkOffline);void checkOffline()});onBeforeUnmount(()=>{cancel();window.removeEventListener('online',updateOnline);window.removeEventListener('offline',updateOnline);navigator.serviceWorker?.removeEventListener('controllerchange',checkOffline)})
function display(v:unknown){return v===null?'NULL':typeof v==='object'?JSON.stringify(v):String(v??'')}
</script>
<template>
<header class="top"><div class="brand"><span class="mark">&lt;/&gt;</span><div><strong>Offline Coding Academy</strong><small>學習程式設計 · v0.4.2</small></div></div><div class="top-right"><button @click="focusMode=!focusMode">{{focusMode?'返回教學':'專注編輯'}}</button><button @click="showSettings=!showSettings" aria-label="介面設定">設定</button><span class="online" :class="{off:!online}">{{online?'線上':'離線'}}</span><select v-model="lang" aria-label="程式語言"><option v-for="l in languages" :key="l" :value="l">{{l}} · {{runnable.includes(l)?'可執行':'教學'}}</option></select></div></header>
<div v-if="showSettings" class="settings panel"><h2>工作區設定</h2><label>側欄寬度 <input type="range" min="190" max="420" v-model.number="settings.sidebar"> {{settings.sidebar}} px</label><label>教學面板比例 <input type="range" min="28" max="70" v-model.number="settings.split"> {{Math.round(settings.split)}}%</label><label>編輯器字體 <input type="range" min="12" max="26" v-model.number="settings.font"> {{settings.font}} px</label><label>編輯器高度 <input type="range" min="260" max="850" v-model.number="settings.editorHeight"> {{settings.editorHeight}} px</label><button @click="settings={sidebar:260,split:44,font:16,editorHeight:420}">恢復預設</button></div>
<div class="layout" :class="{focused:focusMode}" :style="{'--sidebar':settings.sidebar+'px','--split':settings.split+'%','--code-font':settings.font+'px'}"><aside class="sidebar"><div class="side-intro"><strong>學習路線</strong><small>{{completedCount}} / {{visibleLessons.length}} 堂 · {{lang}}</small><div class="progress"><i :style="{width:`${100*completedCount/visibleLessons.length}%`}"></i></div><input v-model="search" placeholder="搜尋課程…" aria-label="搜尋課程"><label class="check"><input type="checkbox" v-model="onlyAvailable">只顯示有範例課程</label></div><nav><template v-for="g in groups" :key="g"><div v-if="filtered.some(l=>l.group===g)"><h4>{{g}}</h4><button v-for="l in filtered.filter(x=>x.group===g)" :key="l.id" :class="{active:l.id===lessonId}" @click="selectLesson(l)"><span>{{completed.includes(lang+':'+l.id)?'✓':'○'}}</span>{{l.title}}</button></div></template></nav></aside><div class="resize-handle side-handle" @pointerdown="resizePanel($event,'sidebar')" aria-hidden="true"></div>
<main><div class="breadcrumb">{{lesson.group}} / {{lang}}</div><div class="section-head hero"><div><h1>{{lesson.title}}</h1><p>{{lesson.sub}}</p></div><button @click="toggleComplete">{{completed.includes(key)?'✓ 已完成（取消）':'標記完成'}}</button></div><div class="workspace"><div class="left"><section class="panel lesson"><div class="eyebrow">01 / CONCEPT</div><h2>觀念與步驟</h2><div v-html="body"></div><div class="notice" v-if="!example">此課程尚無 {{lang}} 專屬範例。可切換其他語言，或自行撰寫程式。</div><div class="notice" v-if="lessonId==='pointer'&&['JavaScript','TypeScript'].includes(lang)">此範例展示物件參考，並非 C/C++ 的記憶體位址指標。</div><div class="notice" v-if="lessonId==='generics'&&lang==='JavaScript'">JavaScript 為動態型別，請切換 TypeScript 或其他靜態型別語言學習泛型。</div></section><StructureLab v-if="['pointer','hashmap','tree','heap','graph'].includes(viz)" :kind="viz"/><VisualLab v-else-if="viz" :kind="viz"/><section class="panel" v-if="canExercise"><div class="eyebrow">03 / PRACTICE</div><h2>動手練習</h2><p>{{lesson.ex}}</p><button @click="startExercise">載入練習題</button><button v-if="exercise" @click="load">退出練習</button><p v-if="exercise" class="muted">本機公開測試案例，只用於自我學習。</p></section></div>
<div class="resize-handle work-handle" @pointerdown="resizePanel($event,'split')" aria-hidden="true"></div><div class="right"><section class="panel ide"><div class="section-head ide-head"><div><div class="eyebrow">02 / CODE LAB</div><strong>{{fileName}}</strong></div><div class="actions"><button @click="restore">還原</button><button v-if="running" @click="cancel()">停止</button><button class="primary" @click="run" :disabled="!available||running||!code.trim()">{{running?'執行中…':exercise?'▶ 執行測試':isWeb?'▶ 預覽':'▶ 執行'}}</button></div></div><div class="runtime" :class="{warn:!available}">{{available?(isWeb?'瀏覽器安全預覽':lang==='Python'?'Pyodide · 本機 CPython WASM':isSQL?'PGlite · PostgreSQL WASM（每次執行新資料庫）':isClang?'Clang 22 WASM · '+(lang==='C'?'C17':'C++23')+'（首次使用下載資源）':lang==='TypeScript'?'官方 TypeScript 型別檢查 + QuickJS WASM':'QuickJS WASM · 本機隔離執行'):'尚未整合編譯器；僅教學，不會模擬執行。'}}</div><CodeEditor :model-value="code" :language="lang" :font-size="settings.font" :height="settings.editorHeight" @update:model-value="edit" @run="run"/><div v-if="['JavaScript','TypeScript','Python','C','C++'].includes(lang)" class="stdin"><label for="stdin">標準輸入 stdin（每行一筆）</label><textarea id="stdin" v-model="stdin" rows="2" :placeholder="isClang?'C 使用 scanf；C++ 使用 std::cin（輸入結束即 EOF）':'JavaScript / TypeScript 使用 readline()；Python 使用 input()'"></textarea></div><label v-if="isSQL" class="fixture"><input type="checkbox" v-model="fixture">載入 employee / department 範例資料（每次重建）</label><div class="terminal"><div class="section-head"><strong>TERMINAL</strong><span :class="['ERROR','TIMEOUT','WRONG ANSWER'].includes(status)?'error':status.toLowerCase()">{{status}}</span></div><div v-if="explanation" class="diagnostic"><strong>{{explanation.title}}</strong><p>{{explanation.help}}</p></div><pre>{{output}}</pre><small v-if="result?.exitCode!=null">結束代碼：{{result.exitCode}}</small><details v-if="result?.details"><summary>查看詳細編譯資訊</summary><pre>{{result.details}}</pre></details></div><iframe v-if="preview" title="HTML/CSS 預覽" sandbox="" :srcdoc="preview" class="preview"></iframe></section>
<section v-if="result?.tables?.length" class="panel"><h2>SQL 查詢結果</h2><div v-for="(table,i) in result.tables" :key="i" class="table-wrap"><small>結果 {{i+1}} · {{table.rows.length}} 列（顯示前 100 列）</small><table><thead><tr><th v-for="f in table.fields" :key="f">{{f}}</th></tr></thead><tbody><tr v-for="(r,j) in table.rows.slice(0,100)" :key="j"><td v-for="f in table.fields" :key="f">{{display(r[f])}}</td></tr></tbody></table></div></section>
<section v-if="result?.tests" class="panel"><h2>測試結果 · {{result.tests.filter(t=>t.pass).length}} / {{result.tests.length}}</h2><div class="table-wrap"><table><thead><tr><th>輸入</th><th>預期</th><th>實際</th><th>狀態</th></tr></thead><tbody><tr v-for="(t,i) in result.tests" :key="i"><td>{{display(t.args)}}</td><td>{{display(t.want)}}</td><td>{{t.actual}}</td><td :class="t.pass?'success':'error'">{{t.pass?'PASS':'FAIL'}}</td></tr></tbody></table></div></section></div></div>
<footer><span>{{offline}}</span><button @click="inspectOffline" :disabled="offlineChecking">{{offlineChecking?'檢查中…':'檢查離線狀態'}}</button><span role="status" aria-live="polite" data-testid="offline-check-status">{{offlineChecking?'正在檢查離線資源…':offlineCheckedAt?`第 ${offlineCheckCount} 次檢查${offlineError?'失敗':'完成'} · ${offlineCheckedAt}`:'尚未檢查'}}</span><span v-if="storageError" class="error">本機儲存失敗</span><span>不需要帳號 · 不使用遠端編譯 API</span><span v-if="isClang">{{clangOffline}}</span><span v-if="isClang">C/C++ 為 WASI 單檔教學環境，不支援原生 OS API；請勿執行不可信程式。</span><span v-if="lang==='Python'">只執行可信程式碼：Python JS bridge 非完整安全沙箱。</span><section v-if="showOfflineDetails" class="panel offline-details" aria-label="離線資源明細" :aria-busy="offlineChecking"><div class="section-head"><h2>離線資源明細</h2><button @click="showOfflineDetails=false">關閉明細</button></div><p>{{offline}}</p><p>{{clangOffline}}</p><p v-if="offlineError" class="error" role="alert">{{offlineError}}</p><p>Clang 快取：{{offlineCachedCount}} / {{clangFiles.length}} 個資源（一般版或相容版任一完整組合即可）</p><table><thead><tr><th>資源</th><th>快取狀態</th></tr></thead><tbody><tr v-for="file in offlineFiles" :key="file.name"><td>{{file.name}}</td><td :class="file.cached===true?'success':file.cached===false?'error':''">{{file.cached===null?'尚未確認':file.cached?'已快取':'未快取'}}</td></tr></tbody></table><p>此功能只檢查 Cache Storage，不會下載或清除資源。快取寫入可能晚於編譯完成。</p></section></footer></main></div>
</template>
<style src="./style.css"></style>

<style scoped>
.offline-details{flex:0 0 100%;font-size:14px;box-sizing:border-box}.offline-details h2{font-size:18px}.offline-details p{margin:8px 0}.offline-details table{font-size:14px}.offline-details button{font-size:14px}
</style>
