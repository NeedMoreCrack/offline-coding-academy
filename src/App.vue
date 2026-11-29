<script setup lang="ts">
import cssFixtures from './courses/cssFixtures.json'
const cssPreviewFixtures: Record<string,string> = cssFixtures
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import DOMPurify from 'dompurify'
import CodeEditor from './components/CodeEditor.vue'
import VisualLab from './components/VisualLab.vue'
import AlgorithmLab from './components/AlgorithmLab.vue'
import DataStructureLab from './components/DataStructureLab.vue'
import StructureLab from './components/StructureLab.vue'
import LearningOverview from './components/LearningOverview.vue'
import { areas, generalLanguages, trackLessons, type Area, type Lesson } from './courses/paths'
import { explainError } from './runtimes/diagnostics'
import raw from './courses/data.json'
import type {RunResult,TestCase} from './runtimes/types'
import RunWorker from './runtimes/execute.worker?worker'
import { useNetworkStatus } from './composables/useNetworkStatus'
import { clangFiles, clangReady, listClang, inspectCore, downloadClang, clearClang, preferredClangVariant, type Variant, type DownloadProgress } from './services/offlineResourceManager'
import { GO_RUNTIME, goResources, type GoInventory } from './services/goResources'
const lessons=raw.lessons as Lesson[], samples=raw.samples as Record<string,Record<string,string>>, languages=raw.languages
const runnable=['HTML','CSS','JavaScript','TypeScript','Python','SQL (PostgreSQL)','C','C++','Go']
const area=ref<Area>('language'), overview=ref(true)
const lang=ref('JavaScript'), lessonId=ref('intro'), search=ref(''), onlyAvailable=ref(false), code=ref(''), stdin=ref(''), output=ref('READY — 等待執行'), status=ref('READY'), running=ref(false), exercise=ref(false), fixture=ref(false), result=ref<RunResult|null>(null), preview=ref(''), offline=ref('尚未確認'), clangOffline=ref('尚未確認 Clang 資源'), storageError=ref(false)
const offlineChecking=ref(false), offlineCheckedAt=ref(''), offlineCheckCount=ref(0), offlineError=ref('')
const { state: networkState, label: networkLabel, checkedAt: networkCheckedAt, detail: networkDetail, refresh: refreshNetwork } = useNetworkStatus()
const goInventory=ref<GoInventory|null>(null), goInventoryError=ref(''), goMessage=ref(''), goError=ref(''), goProgress=ref<DownloadProgress|null>(null), goBusy=ref(false)
const goPercent=computed(()=>goProgress.value?Math.floor(100*goProgress.value.done/goProgress.value.total):0)
async function manageGo(action:'download'|'clear'){
 if(resourceBusy.value||offlineChecking.value||running.value)return
 if(action==='clear'&&!window.confirm('清除本網站 Go 編譯器快取？下次離線編譯前須重新下載。'))return
 resourceBusy.value=true;goBusy.value=true;goMessage.value='';goError.value='';goProgress.value=null
 try{const api=await goResources();if(action==='download'){const controller=new AbortController();downloadController=controller;await api.download(p=>{goProgress.value=p},controller.signal);goMessage.value='Go 所有資源已寫入快取，請斷網驗收。'}else{await api.clear();goMessage.value='已清除 Go 二進位快取；其他語言與學習紀錄不受影響。'}}catch(e){goError.value=e instanceof Error?`${e.name}: ${e.message}`:String(e)}finally{downloadController=undefined;resourceBusy.value=false;goBusy.value=false;await checkOffline()}
}
const coreResources=ref<Awaited<ReturnType<typeof inspectCore>>>([])
const selectedVariant=ref<Variant>(preferredClangVariant())
const resourceBusy=ref(false), resourceMessage=ref(''), resourceError=ref(''), resourceProgress=ref<DownloadProgress|null>(null)
let downloadController:AbortController|undefined
function cancelDownload(){downloadController?.abort()}
const resourcePercent=computed(()=>{const p=resourceProgress.value;return p?Math.floor(100*p.done/p.total):0})
const selectedBrowserVariant=preferredClangVariant()
const clangAvailability=computed(()=>clangReady(offlineFiles.value.filter(f=>f.cached===true).map(f=>f.name)))
const clangForBrowser=computed(()=>clangAvailability.value[selectedBrowserVariant])
async function manageClang(action:'download'|'clear'){
 if(resourceBusy.value||offlineChecking.value||running.value)return
 if(!('caches' in window)){resourceError.value='瀏覽器不支援 Cache Storage';return}
 if(action==='download'&&networkState.value==='offline'){resourceError.value='目前離線，無法下載缺少的資源';return}
 if(action==='clear'&&!window.confirm('清除本網站的 C/C++ 編譯器快取？下次離線執行前須重新下載。'))return
 resourceBusy.value=true;resourceError.value='';resourceMessage.value='';resourceProgress.value=null
 try{
  if(action==='download'){
   const controller=new AbortController();downloadController=controller
   await downloadClang(selectedVariant.value,p=>{resourceProgress.value=p},controller.signal)
   resourceMessage.value='所選資源已寫入快取，請斷網驗收。'
  }else{await clearClang();resourceMessage.value='已清除本網站 C/C++ 二進位資源；網站核心與學習紀錄不受影響。'}
 }catch(error){resourceError.value=error instanceof Error?`${error.name}: ${error.message}`:String(error)}
 finally{downloadController=undefined;resourceBusy.value=false;await checkOffline()}
}
const offlineFiles=ref<{name:string;cached:boolean|null}[]>(clangFiles.map(name=>({name,cached:null})))
const offlineCachedCount=computed(()=>offlineFiles.value.filter(file=>file.cached===true).length)
const read=<T,>(key:string, fallback:T):T=>{try{return JSON.parse(localStorage.getItem(key)??'null')??fallback}catch{return fallback}}
const defaultSettings={sidebar:260,split:44,font:16,editorHeight:420,uiFont:16}
const settings=ref({...defaultSettings,...read<Partial<typeof defaultSettings>>('oca-v4-settings',{})})
if(!Number.isFinite(settings.value.uiFont))settings.value.uiFont=16
settings.value.uiFont=Math.max(14,Math.min(22,settings.value.uiFont))
watch(()=>settings.value.uiFont,v=>{document.documentElement.style.fontSize=`${v}px`},{immediate:true})
watch(settings, v=>{try{localStorage.setItem('oca-v4-settings',JSON.stringify(v))}catch{}},{deep:true})
const focusMode=ref(false)
// One source of truth: settings, language and resource details are mutually exclusive.
const activePanel=ref<'settings'|'language'|'resources'|null>(null)
const showSettings=computed(()=>activePanel.value==='settings')
const showOfflineDetails=computed(()=>activePanel.value==='resources')
const languageOpen=computed(()=>activePanel.value==='language')
const mobileLanguage=ref(false)
const languagePicker=ref<HTMLElement>(), languageTrigger=ref<HTMLButtonElement>()
const settingsPanel=ref<HTMLElement>(), settingsTrigger=ref<HTMLButtonElement>(), settingsClose=ref<HTMLButtonElement>()
const resourcePanel=ref<HTMLElement>(), resourceTrigger=ref<HTMLButtonElement>(), resourceClose=ref<HTMLButtonElement>(), offlineCheckTrigger=ref<HTMLButtonElement>()
let resourceOpener:'header'|'footer'='header'
let languageMedia:MediaQueryList|undefined
function syncLanguageMedia(){
 mobileLanguage.value=languageMedia?.matches??false
 // A native select and custom disclosure must never be open together.
 if(!mobileLanguage.value&&languageOpen.value)closePanel()
}
function closePanel(returnFocus=false){
 const previous=activePanel.value
 activePanel.value=null
 if(!returnFocus)return
 void nextTick(()=>{
  if(activePanel.value!==null)return
  if(previous==='settings')settingsTrigger.value?.focus()
  else if(previous==='language')languageTrigger.value?.focus()
  else if(previous==='resources'){
   const opener=resourceOpener==='footer'&&!offlineCheckTrigger.value?.disabled?offlineCheckTrigger.value:resourceTrigger.value
   opener?.focus()
  }
 })
}
function toggleSettings(){
 if(showSettings.value){closePanel(true);return}
 activePanel.value='settings'
 void nextTick(()=>{
  if(!showSettings.value)return
  if(window.matchMedia('(max-width: 700px), (max-height: 500px), (pointer: coarse)').matches)settingsPanel.value?.scrollIntoView({block:'nearest'})
  settingsClose.value?.focus({preventScroll:true})
 })
}
function toggleLanguage(){if(languageOpen.value)closePanel(true);else activePanel.value='language'}
function chooseMobileLanguage(value:string){closePanel(true);if(lang.value!==value){lang.value=value;changeLanguage()}}
function closeOutside(e:MouseEvent){
 const target=e.target
 if(!(target instanceof Node))return
 // Use click, not pointerdown: removing an in-flow panel before click can move its target.
 if(showSettings.value&&!settingsPanel.value?.contains(target)&&!settingsTrigger.value?.contains(target))closePanel()
 else if(languageOpen.value&&!languagePicker.value?.contains(target))closePanel()
 else if(showOfflineDetails.value&&mobileLanguage.value&&!resourcePanel.value?.contains(target)&&!resourceTrigger.value?.contains(target)&&!offlineCheckTrigger.value?.contains(target))closePanel()
}
function onPanelEscape(e:KeyboardEvent){
 if(e.key!=='Escape'||e.defaultPrevented||!activePanel.value)return
 e.preventDefault();closePanel(true)
}
onMounted(()=>{languageMedia=window.matchMedia('(max-width: 700px), (pointer: coarse)');syncLanguageMedia();languageMedia.addEventListener('change',syncLanguageMedia);document.addEventListener('click',closeOutside);document.addEventListener('keydown',onPanelEscape)})
onBeforeUnmount(()=>{languageMedia?.removeEventListener('change',syncLanguageMedia);document.removeEventListener('click',closeOutside);document.removeEventListener('keydown',onPanelEscape)})
const headerEl=ref<HTMLElement>();let headerObserver:ResizeObserver|undefined
function measureHeader(){if(headerEl.value)document.documentElement.style.setProperty('--top-height',`${headerEl.value.offsetHeight}px`)}
const explanation=computed(()=>explainError(lang.value,result.value?.error??'',code.value))
function resizePanel(event:PointerEvent, which:'sidebar'|'split'){
 const el=event.currentTarget as HTMLElement; el.setPointerCapture(event.pointerId)
 const move=(e:PointerEvent)=>{if(which==='sidebar')settings.value.sidebar=Math.max(190,Math.min(420,e.clientX));else{const bounds=el.parentElement!.getBoundingClientRect();settings.value.split=Math.max(28,Math.min(70,(e.clientX-bounds.left)/bounds.width*100))}}
 const end=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('lostpointercapture',end)}
 el.addEventListener('pointermove',move);el.addEventListener('lostpointercapture',end)
}
const drafts=ref(read<Record<string,string>>('oca-v3-drafts',{})), completed=ref(read<string[]>('oca-v3-completed',[]))
const visibleLessons=computed(()=>trackLessons(lang.value,area.value))
const key=computed(()=>lang.value+':'+lessonId.value), lesson=computed<Lesson>(()=>visibleLessons.value.find(l=>l.id===lessonId.value)??lessons[0]!), available=computed(()=>runnable.includes(lang.value)), example=computed(()=>samples[lang.value]?.[lessonId.value]??''), isWeb=computed(()=>['HTML','CSS'].includes(lang.value)), isSQL=computed(()=>lang.value.startsWith('SQL')), canExercise=computed(()=>['JavaScript','TypeScript','Python'].includes(lang.value)&&['func','binary'].includes(lessonId.value)), viz=computed(()=>lesson.value.viz??(['insertion','linear','dp','twoptr','window','bfs','dfs'].includes(lessonId.value)?lessonId.value:'')), body=computed(()=>DOMPurify.sanitize(lesson.value.body)), groups=computed(()=>[...new Set(visibleLessons.value.map(l=>l.group))]), filtered=computed(()=>visibleLessons.value.filter(l=>(!onlyAvailable.value||!!samples[lang.value]?.[l.id])&&`${l.title} ${l.sub}`.toLowerCase().includes(search.value.toLowerCase()))), completedCount=computed(()=>visibleLessons.value.filter(l=>completed.value.includes(lang.value+':'+l.id)).length)
const isGo=computed(()=>lang.value==='Go')
const isClang=computed(()=>['C','C++'].includes(lang.value))
const fileName=computed(()=>lang.value==='Java'?'Main.java':'main.'+(raw.ext[languages.indexOf(lang.value)]??'txt'))
let worker:Worker|undefined, timer:ReturnType<typeof setTimeout>|undefined
function persist(){try{localStorage.setItem('oca-v3-drafts',JSON.stringify(drafts.value));localStorage.setItem('oca-v3-completed',JSON.stringify(completed.value));storageError.value=false}catch{storageError.value=true}}
function cancel(next='STOPPED'){worker?.terminate();worker=undefined;clearTimeout(timer);running.value=false;status.value=next}
function load(){cancel('READY');exercise.value=false;code.value=drafts.value[key.value]??example.value;stdin.value=lessonId.value==='input'?'7\n8':'';fixture.value=isSQL.value&&!['intro','sqlkeys'].includes(lessonId.value);result.value=null;preview.value='';output.value=available.value?'READY — 等待執行':'教學模式：尚未整合此語言的執行環境。'}
watch([lang,lessonId,area],()=>{if(!visibleLessons.value.some(l=>l.id===lessonId.value)){lessonId.value=visibleLessons.value[0]?.id??'intro'}load()},{immediate:true})
function resetNavigation(){cancel('READY');overview.value=true;focusMode.value=false;search.value='';onlyAvailable.value=false;lessonId.value=visibleLessons.value[0]?.id??'intro';window.scrollTo({top:0})}
function changeLanguage(){closePanel();area.value='language';resetNavigation()}
function changeArea(next:Area){area.value=next;if((next==='structures'||next==='algorithms')&&!generalLanguages.includes(lang.value))lang.value='JavaScript';resetNavigation()}
function selectLesson(l:Lesson){if(lessonId.value===l.id)load();else lessonId.value=l.id;overview.value=false;focusMode.value=false;window.scrollTo({top:0})}
function startPath(){const first=visibleLessons.value[0];if(first)selectLesson(first)}
function edit(s:string){code.value=s;if(!exercise.value){drafts.value[key.value]=s;persist()}}
function restore(){delete drafts.value[key.value];persist();load()}
function toggleComplete(){completed.value=completed.value.includes(key.value)?completed.value.filter(x=>x!==key.value):[...completed.value,key.value];persist()}
const tests=computed<TestCase[]>(()=>lessonId.value==='func'?[[1,2,3],[-5,3,-2],[0,0,0],[100,200,300]].map(x=>({args:x.slice(0,2),want:x[2]})):[{args:[[3,8,12,17],17],want:3},{args:[[3,8,12,17],3],want:0},{args:[[3,8,12,17],10],want:-1},{args:[[],4],want:-1},{args:[[7],7],want:0}])
function startExercise(){if(!canExercise.value)return;cancel('READY');exercise.value=true;const fn=lessonId.value==='func'?'add':'search';const args=fn==='add'?'a, b':'arr, target';code.value=lang.value==='Python'?`def ${fn}(${args}):\n    # TODO\n    return 0`:lang.value==='TypeScript'?`function ${fn}(${fn==='add'?'a: number, b: number':'arr: number[], target: number'}): number {\n    // TODO\n    return 0;\n}`:`function ${fn}(${args}) {\n    // TODO\n    return 0;\n}`;result.value=null;output.value='練習模式：請完成函式，再執行測試。'}
function run(){if(overview.value||!available.value||running.value||resourceBusy.value||!code.value.trim())return;if(isGo.value&&(typeof WebAssembly==='undefined'||typeof Worker==='undefined'||!globalThis.crypto?.subtle)){status.value='ERROR';result.value=null;output.value='此瀏覽器缺少 Go 所需的 WebAssembly、Web Worker 或安全環境 SHA-256 功能。請使用 HTTPS 或 localhost 的 Chrome / Firefox。';return}cancel();result.value=null;output.value='';if(isWeb.value){const csp=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; form-action 'none'; base-uri 'none'">`;preview.value='<!DOCTYPE html>'+csp+(lang.value==='HTML'?code.value.replace(/^\s*<!doctype\s+html\s*>/i,''):`<style>${code.value.replace(/<\/style/gi,'<\\/style')}</style>${cssPreviewFixtures[lessonId.value]??'<h1>Hello World!</h1><p>修改 CSS 觀察變化。</p><button>範例按鈕</button>'}`);status.value='PREVIEW';output.value='已更新預覽。瀏覽器容錯解析不代表語法全部正確。';return}
 running.value=true;status.value='RUNNING';const clang=isClang.value;const go=isGo.value;let active:Worker;try{active=go?new Worker(new URL(GO_RUNTIME+'worker.js',new URL('./',location.href)),{type:'module'}):clang?new Worker(new URL('runtimes/clang-v1/worker.js',new URL('./',location.href)),{type:'module'}):new RunWorker()}catch(e){output.value=e instanceof Error?e.message:String(e);cancel('ERROR');return}worker=active;const deadline=(ms:number)=>{clearTimeout(timer);timer=setTimeout(()=>{if(worker!==active)return;cancel('TIMEOUT');output.value+='\n執行逾時（'+ms/1000+' 秒）'},ms)};deadline(go?300000:clang?120000:20000);active.onmessage=e=>{if(worker!==active)return;if(e.data.progress!==undefined){output.value=e.data.progress;if((clang||go)&&e.data.phase==='execute')deadline(5000);return}const r=e.data.result as RunResult;result.value=r;output.value=(r.output||'')+(r.error?'\n'+r.error:'')||'執行完成（無文字輸出）';cancel(r.error?(/InternalError: interrupted/.test(r.error)?'TIMEOUT':'ERROR'):r.tests?(r.tests.every(t=>t.pass)?'ACCEPTED':'WRONG ANSWER'):'SUCCESS');if(clang||go)void checkOffline()};active.onerror=e=>{if(worker!==active)return;output.value=e.message||'Worker 啟動失敗';cancel('ERROR')};active.postMessage({language:lang.value,source:code.value,stdin:stdin.value,base:new URL('./',location.href).href,fixture:fixture.value,tests:exercise.value?tests.value:undefined,functionName:lessonId.value==='func'?'add':'search'})}
function inspectOffline(){resourceOpener='footer';activePanel.value='resources';void checkOffline()}
async function openResources(){
 resourceOpener='header';activePanel.value='resources';void checkOffline()
 await nextTick()
 if(showOfflineDetails.value){resourcePanel.value?.scrollIntoView({block:'start'});resourceClose.value?.focus({preventScroll:true})}
}
async function checkOffline(){
 if(offlineChecking.value||resourceBusy.value)return
 offlineChecking.value=true
 offlineError.value=''
 offlineFiles.value=clangFiles.map(name=>({name,cached:null}))
 coreResources.value=[]
 goInventoryError.value=''
 try{
  if(!('serviceWorker' in navigator)){offline.value='瀏覽器不支援 Service Worker';clangOffline.value='無法確認 Clang 離線執行';return}
  const reg=await navigator.serviceWorker.getRegistration()
  const controlled=!!(reg?.active&&navigator.serviceWorker.controller)
  offline.value=controlled?'已啟用離線快取（仍需斷網驗收）':'尚未啟用，請使用 pnpm preview 並重新整理'
  if(!('caches' in window)){clangOffline.value='瀏覽器不支援 Cache Storage';return}
  const files=await listClang()
  offlineFiles.value=files
  coreResources.value=await inspectCore()
  try{goInventory.value=await (await goResources()).inspect()}catch(e){goInventory.value=null;goInventoryError.value=e instanceof Error?e.message:String(e)}
  const ready=clangReady(files.filter(f=>f.cached).map(f=>f.name))
  clangOffline.value=!controlled?'Clang 資源可檢查，但 Service Worker 尚未接管頁面':ready[selectedBrowserVariant]?'目前瀏覽器的 Clang 完整組合已快取（仍需斷網驗收）':ready.normal||ready.compatible?'另一組 Clang 已快取；目前瀏覽器所需組合仍缺少資源':'Clang 尚未完整快取；可手動下載或先連線執行 C/C++'
 }catch(error){
  offline.value='無法確認';clangOffline.value='無法確認 Clang 快取'
  offlineError.value=error instanceof Error?`${error.name}: ${error.message}`:String(error)
 }finally{
  offlineCheckedAt.value=new Date().toLocaleString('zh-TW',{hour12:false})
  offlineCheckCount.value++
  offlineChecking.value=false
 }
}
onMounted(()=>{navigator.serviceWorker?.addEventListener('controllerchange',checkOffline);void checkOffline();measureHeader();if(headerEl.value&&typeof ResizeObserver!=='undefined'){headerObserver=new ResizeObserver(measureHeader);headerObserver.observe(headerEl.value)}});onBeforeUnmount(()=>{cancel();downloadController?.abort();headerObserver?.disconnect();navigator.serviceWorker?.removeEventListener('controllerchange',checkOffline);document.documentElement.style.removeProperty('font-size');document.documentElement.style.removeProperty('--top-height')})
function display(v:unknown){return v===null?'NULL':typeof v==='object'?JSON.stringify(v):String(v??'')}
</script>
<template>
<header ref="headerEl" class="top"><div class="brand"><span class="mark">&lt;/&gt;</span><div><strong>Offline Coding Academy</strong><small>學習程式設計 · v0.5.4.2</small></div></div><div class="top-right"><button v-if="!overview" @click="focusMode=!focusMode">{{focusMode?'返回教學':'專注編輯'}}</button><button ref="settingsTrigger" type="button" @click="toggleSettings" aria-label="介面設定" :aria-expanded="showSettings" aria-controls="workspace-settings">設定</button><button class="online network-status" :class="{off:networkState!=='online'}" :title="networkDetail+' · '+networkCheckedAt+'（點擊重新檢查）'" aria-label="重新檢查網站連線" @click="refreshNetwork"><span aria-hidden="true">{{networkState==='online'?'●':networkState==='checking'?'◌':'○'}}</span> <span data-testid="network-status" role="status">{{networkLabel}}</span></button><button ref="resourceTrigger" type="button" @click="openResources" :aria-expanded="showOfflineDetails" aria-controls="offline-resource-details">離線資源</button><div v-if="mobileLanguage" ref="languagePicker" class="mobile-language"><button ref="languageTrigger" type="button" class="language-trigger" aria-label="程式語言" :aria-expanded="languageOpen" aria-controls="mobile-language-options" @click="toggleLanguage"><span>{{lang}} · {{runnable.includes(lang)?'可執行':'教學'}}</span><span aria-hidden="true">{{languageOpen?'▴':'▾'}}</span></button><div v-show="languageOpen" id="mobile-language-options" role="group" aria-label="可選程式語言" class="language-options"><button v-for="l in languages" :key="l" type="button" :aria-pressed="l===lang" @click="chooseMobileLanguage(l)">{{l}} · {{runnable.includes(l)?'可執行':'教學'}}</button></div></div><select v-else v-model="lang" @change="changeLanguage" aria-label="程式語言"><option v-for="l in languages" :key="l" :value="l">{{l}} · {{runnable.includes(l)?'可執行':'教學'}}</option></select></div></header>
<section v-if="showSettings" ref="settingsPanel" id="workspace-settings" class="settings panel" aria-labelledby="workspace-settings-title"><div class="settings-heading"><h2 id="workspace-settings-title">工作區設定</h2><button ref="settingsClose" type="button" aria-label="關閉設定" @click="closePanel(true)">✕</button></div><div class="settings-body"><label>介面字體 <input aria-label="介面字體" type="range" min="14" max="22" step="1" v-model.number="settings.uiFont"> {{settings.uiFont}} px</label><label>側欄寬度 <input type="range" min="190" max="420" v-model.number="settings.sidebar"> {{settings.sidebar}} px</label><label>教學面板比例 <input type="range" min="28" max="70" v-model.number="settings.split"> {{Math.round(settings.split)}}%</label><label>編輯器字體 <input type="range" min="12" max="26" v-model.number="settings.font"> {{settings.font}} px</label><label>編輯器高度 <input type="range" min="260" max="850" v-model.number="settings.editorHeight"> {{settings.editorHeight}} px</label><button @click="settings={...defaultSettings}">恢復預設</button></div></section>
<div class="layout" :class="{focused:focusMode}" :style="{'--sidebar':settings.sidebar+'px','--split':settings.split+'%','--code-font':settings.font+'px'}"><aside class="sidebar"><div class="side-intro"><strong>學習領域</strong><div class="area-nav" aria-label="學習領域"><button v-for="item in areas" :key="item.id" :class="{active:area===item.id}" :aria-pressed="area===item.id" @click="changeArea(item.id)">{{item.label}}<small v-if="item.id==='linux'||item.id==='git'">規劃中</small></button></div><button class="overview-link" :class="{active:overview}" @click="resetNavigation">學習導覽</button><template v-if="visibleLessons.length"><strong>學習路線</strong><small v-if="area==='structures'||area==='algorithms'">範例語言：{{lang}}（從右上選語言後可返回此領域）</small><small>{{completedCount}} / {{visibleLessons.length}} 堂 · {{lang}}</small><div class="progress"><i :style="{width:`${100*completedCount/visibleLessons.length}%`}"></i></div><input v-model="search" placeholder="搜尋課程…" aria-label="搜尋課程"><label class="check"><input type="checkbox" v-model="onlyAvailable">只顯示有範例課程</label></template></div><nav aria-label="課程選單"><template v-for="g in groups" :key="g"><div v-if="filtered.some(l=>l.group===g)"><h4>{{g}}</h4><button v-for="l in filtered.filter(x=>x.group===g)" :key="l.id" :class="{active:!overview&&l.id===lessonId}" @click="selectLesson(l)"><span>{{completed.includes(lang+':'+l.id)?'✓':'○'}}</span>{{l.title}}</button></div></template></nav></aside><div class="resize-handle side-handle" @pointerdown="resizePanel($event,'sidebar')" aria-hidden="true"></div>
<main><LearningOverview v-if="overview" :language="lang" :area="area" :lessons="visibleLessons" :completed="completed" :available="available" @start="startPath" @select="selectLesson"/><template v-else><div class="breadcrumb">{{lesson.group}} / {{lang}}</div><div class="section-head hero"><div><h1>{{lesson.title}}</h1><p>{{lesson.sub}}</p></div><button @click="toggleComplete">{{completed.includes(key)?'✓ 已完成（取消）':'標記完成'}}</button></div><div class="workspace"><div class="left"><section class="panel lesson"><div class="eyebrow">01 / CONCEPT</div><h2>觀念與步驟</h2><div v-html="body"></div><div class="notice" v-if="!example">此課程尚無 {{lang}} 專屬範例。可切換其他語言，或自行撰寫程式。<button v-if="(area==='structures'||area==='algorithms')&&samples.Python?.[lessonId]" @click="lang='Python'">切換 Python 參考實作</button></div><div class="notice" v-if="lessonId==='pointer'&&['JavaScript','TypeScript'].includes(lang)">此範例展示物件參考，並非 C/C++ 的記憶體位址指標。</div><div class="notice" v-if="lessonId==='generics'&&lang==='JavaScript'">JavaScript 為動態型別，請切換 TypeScript 或其他靜態型別語言學習泛型。</div></section><AlgorithmLab v-if="area==='algorithms'" :lesson-id="lessonId" :key="lessonId"/><DataStructureLab v-else-if="area==='structures'&&viz" :kind="viz" :key="lessonId"/><StructureLab v-else-if="['pointer','hashmap','tree','heap','graph'].includes(viz)" :kind="viz"/><VisualLab v-else-if="viz" :kind="viz"/><section class="panel" v-if="canExercise"><div class="eyebrow">03 / PRACTICE</div><h2>動手練習</h2><p>{{lesson.ex}}</p><button @click="startExercise">載入練習題</button><button v-if="exercise" @click="load">退出練習</button><p v-if="exercise" class="muted">本機公開測試案例，只用於自我學習。</p></section></div>
<div class="resize-handle work-handle" @pointerdown="resizePanel($event,'split')" aria-hidden="true"></div><div class="right"><section class="panel ide"><div class="section-head ide-head"><div><div class="eyebrow">02 / CODE LAB</div><strong>{{fileName}}</strong></div><div class="actions"><button @click="restore">還原</button><button v-if="running" @click="cancel()">停止</button><button class="primary" @click="run" :disabled="!available||running||resourceBusy||!code.trim()">{{running?'執行中…':exercise?'▶ 執行測試':isWeb?'▶ 預覽':'▶ 執行'}}</button></div></div><div class="runtime" :class="{warn:!available}">{{available?(isWeb?'瀏覽器安全預覽':lang==='Python'?'Pyodide · 本機 CPython WASM':isSQL?'PGlite · PostgreSQL WASM（每次執行新資料庫）':isGo?'Go 1.27.4 · GC Compiler + Linker WASM（首次使用下載資源）':isClang?'Clang 22 WASM · '+(lang==='C'?'C17':'C++23')+'（首次使用下載資源）':lang==='TypeScript'?'官方 TypeScript 型別檢查 + QuickJS WASM':'QuickJS WASM · 本機隔離執行'):'尚未整合編譯器；僅教學，不會模擬執行。'}}</div><CodeEditor :model-value="code" :language="lang" :font-size="settings.font" :height="settings.editorHeight" @update:model-value="edit" @run="run"/><div v-if="['JavaScript','TypeScript','Python','C','C++','Go'].includes(lang)" class="stdin"><label for="stdin">標準輸入 stdin（每行一筆）</label><textarea id="stdin" v-model="stdin" rows="2" :placeholder="isGo?'Go 使用 fmt.Scan（輸入結束即 EOF）':isClang?'C 使用 scanf；C++ 使用 std::cin（輸入結束即 EOF）':'JavaScript / TypeScript 使用 readline()；Python 使用 input()'"></textarea></div><label v-if="isSQL" class="fixture"><input type="checkbox" v-model="fixture">載入 employee / department 範例資料（每次重建）</label><div class="terminal"><div class="section-head"><strong>TERMINAL</strong><span :class="['ERROR','TIMEOUT','WRONG ANSWER'].includes(status)?'error':status.toLowerCase()">{{status}}</span></div><div v-if="explanation" class="diagnostic"><strong>{{explanation.title}}</strong><p>{{explanation.help}}</p></div><pre>{{output}}</pre><small v-if="result?.exitCode!=null">結束代碼：{{result.exitCode}}</small><details v-if="result?.details"><summary>查看詳細編譯資訊</summary><pre>{{result.details}}</pre></details></div><iframe v-if="preview" title="HTML/CSS 預覽" sandbox="" :srcdoc="preview" class="preview"></iframe></section>
<section v-if="result?.tables?.length" class="panel"><h2>SQL 查詢結果</h2><div v-for="(table,i) in result.tables" :key="i" class="table-wrap"><small>結果 {{i+1}} · {{table.rows.length}} 列（顯示前 100 列）</small><table><thead><tr><th v-for="f in table.fields" :key="f">{{f}}</th></tr></thead><tbody><tr v-for="(r,j) in table.rows.slice(0,100)" :key="j"><td v-for="f in table.fields" :key="f">{{display(r[f])}}</td></tr></tbody></table></div></section>
<section v-if="result?.tests" class="panel"><h2>測試結果 · {{result.tests.filter(t=>t.pass).length}} / {{result.tests.length}}</h2><div class="table-wrap"><table><thead><tr><th>輸入</th><th>預期</th><th>實際</th><th>狀態</th></tr></thead><tbody><tr v-for="(t,i) in result.tests" :key="i"><td>{{display(t.args)}}</td><td>{{display(t.want)}}</td><td>{{t.actual}}</td><td :class="t.pass?'success':'error'">{{t.pass?'PASS':'FAIL'}}</td></tr></tbody></table></div></section></div></div></template>
<footer><span>{{offline}}</span><button ref="offlineCheckTrigger" @click="inspectOffline" :disabled="offlineChecking||resourceBusy" :aria-expanded="showOfflineDetails" aria-controls="offline-resource-details">{{offlineChecking?'檢查中…':'檢查離線狀態'}}</button><span role="status" aria-live="polite" data-testid="offline-check-status">{{offlineChecking?'正在檢查離線資源…':offlineCheckedAt?`第 ${offlineCheckCount} 次檢查${offlineError?'失敗':'完成'} · ${offlineCheckedAt}`:'尚未檢查'}}</span><span v-if="storageError" class="error">本機儲存失敗</span><span>不需要帳號 · 不使用遠端編譯 API</span><span v-if="isClang">{{clangOffline}}</span><span v-if="isClang">C/C++ 為 WASI 單檔教學環境，不支援原生 OS API；請勿執行不可信程式。</span><span v-if="isGo">Go 為 js/wasm 單檔環境，僅部分標準函式庫；syscall/js 非安全沙箱，請勿執行不可信程式。</span><span v-if="lang==='Python'">只執行可信程式碼：Python JS bridge 非完整安全沙箱。</span><section v-if="showOfflineDetails" ref="resourcePanel" id="offline-resource-details" class="panel offline-details" aria-label="離線資源明細" :aria-busy="offlineChecking"><div class="section-head resource-heading"><h2>離線資源明細</h2><button ref="resourceClose" type="button" @click="closePanel(true)">關閉明細</button></div><p v-if="resourceBusy">關閉明細不會中止目前的資源作業；可重新開啟查看進度或取消下載。</p><p>{{offline}}</p><p>{{clangOffline}}</p><p v-if="offlineError" class="error" role="alert">{{offlineError}}</p><p>Clang 快取：{{offlineCachedCount}} / {{clangFiles.length}} 個資源（一般版或相容版任一完整組合即可）</p><table><thead><tr><th>資源</th><th>快取狀態</th></tr></thead><tbody><tr v-for="file in offlineFiles" :key="file.name"><td>{{file.name}}</td><td :class="file.cached===true?'success':file.cached===false?'error':''">{{file.cached===null?'尚未確認':file.cached?'已快取':'未快取'}}</td></tr></tbody></table><div class="resource-actions"><h3>C/C++ 離線資源管理</h3><p>目前瀏覽器所需：{{selectedBrowserVariant==='normal'?'一般版':'相容版'}} · {{clangForBrowser?'必要資源已快取':'必要資源尚未完整快取'}}。C 與 C++ 共用編譯器。</p><div class="actions resource-buttons"><label>下載組合 <select v-model="selectedVariant" aria-label="Clang 下載組合" :disabled="resourceBusy||running"><option value="normal">一般版（約 95 MB）</option><option value="compatible">相容版（約 95 MB）</option><option value="both">兩組（約 150 MB）</option></select></label><button class="primary" @click="manageClang('download')" :disabled="resourceBusy||offlineChecking||running||networkState==='offline'">下載 Clang 離線資源</button><button v-if="resourceBusy&&!goBusy&&downloadController" @click="cancelDownload">取消下載</button><button @click="manageClang('clear')" :disabled="resourceBusy||offlineChecking||running">清除 Clang 快取</button></div><div v-if="resourceProgress" class="download-status" role="status"><progress :value="resourceProgress.done" :max="resourceProgress.total" aria-label="資源下載進度"></progress><span> {{resourcePercent}}%（{{resourceProgress.done}} / {{resourceProgress.total}} 個檔案已確認）</span><p>{{resourceProgress.file}} · {{(resourceProgress.received/1024**2).toFixed(1)}} MiB{{resourceProgress.expected?` / ${(resourceProgress.expected/1024**2).toFixed(1)} MiB`:''}}</p></div><p v-if="resourceMessage" role="status" class="success">{{resourceMessage}}</p><p v-if="resourceError" role="alert" class="error">{{resourceError}}</p><p>百分比依已寫入檔案數計算，另顯示單檔下載量；已有的快取會跳過。清除不影響課程、草稿或其他執行環境。</p></div><div class="resource-actions" aria-label="Go 離線資源管理"><h3>Go 離線資源管理</h3><p v-if="goInventory" data-testid="go-cache-status">Go 快取：{{goInventory.found}} / {{goInventory.total}} 個資源 · {{(goInventory.bytes/1024**2).toFixed(1)}} MiB（原始容量）</p><p v-else>{{goInventoryError?'無法確認 Go 資源：'+goInventoryError:'尚未確認 Go 資源'}}</p><div class="actions resource-buttons"><button class="primary" @click="manageGo('download')" :disabled="resourceBusy||offlineChecking||running||networkState==='offline'">下載 Go 離線資源</button><button v-if="goBusy&&downloadController" @click="cancelDownload">取消 Go 下載</button><button @click="manageGo('clear')" :disabled="resourceBusy||offlineChecking||running">清除 Go 快取</button></div><div v-if="goProgress" class="download-status" role="status"><progress :value="goProgress.done" :max="goProgress.total" aria-label="Go 資源下載進度"></progress><span> {{goPercent}}%（{{goProgress.done}} / {{goProgress.total}} 個檔案已確認）</span><p>{{goProgress.file}} · {{(goProgress.received/1024**2).toFixed(1)}} / {{((goProgress.expected??0)/1024**2).toFixed(1)}} MiB</p></div><p v-if="goMessage" role="status" class="success">{{goMessage}}</p><p v-if="goError" role="alert" class="error">{{goError}}</p><details v-if="goInventory"><summary>Go 資源明細</summary><table><thead><tr><th>資源</th><th>快取狀態</th></tr></thead><tbody><tr v-for="file in goInventory.files" :key="file.file"><td>{{file.file}}</td><td :class="file.cached?'success':'error'">{{file.cached?'已快取':'未快取'}}</td></tr></tbody></table></details><p>Go 資源只在首次編譯或手動下載時取得。下載時驗證 SHA-256，且確認寫入完成後才計入進度。存在檢查仍不能代替離線執行驗收。</p></div><h3>網站核心與其他執行環境</h3><ul class="core-resources"><li v-for="item in coreResources" :key="item.name"><strong>{{item.name}}</strong><span>{{item.total?`${item.found} / ${item.total} 個已知資源`: '與網站核心共用建置產物（未獨立驗證）'}}</span></li></ul><p>其他執行環境目前仍由 Workbox 預快取管理，暫不提供個別清除／下載。這些數字是已知檔案的存在檢查，並非完整離線驗收。快取可能被瀏覽器清除；自動寫入可能晚於編譯完成。</p><button type="button" class="resource-return" @click="closePanel(true)">返回離線資源入口</button></section></footer></main></div>
</template>
<style src="./style.css"></style>

<style scoped>
.offline-details{flex:0 0 100%;font-size:.875rem;box-sizing:border-box;scroll-margin-top:calc(var(--top-height,72px) + 16px)}.offline-details h2{font-size:1.125rem}.offline-details p{margin:8px 0}.offline-details table,.offline-details button{font-size:.875rem}.resource-actions{border-top:1px solid var(--line);margin-top:18px;padding-top:12px}.resource-buttons{flex-wrap:wrap}.download-status progress{width:min(340px,100%);accent-color:var(--green)}.core-resources{padding-left:0;list-style:none}.core-resources li{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:8px;border-bottom:1px solid var(--line)}
.mobile-language{position:relative;min-width:0;max-width:100%;flex:0 1 auto}.language-trigger{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;text-align:left;touch-action:manipulation}.language-options{position:absolute;top:calc(100% + 4px);right:0;z-index:30;display:grid;gap:3px;width:min(280px,calc(100vw - 32px));max-height:min(50vh,440px);overflow-y:auto;overscroll-behavior:contain;background:#1b2839;border:1px solid #37485f;border-radius:8px;padding:5px;box-shadow:0 8px 24px #0008}.language-options button{min-height:44px;text-align:left;touch-action:manipulation;white-space:normal}.language-options button[aria-pressed=true]{background:#233d5c;border-color:#8cbaff}.language-trigger:focus-visible,.language-options button:focus-visible{outline:2px solid var(--blue);outline-offset:-2px}@media(max-width:700px){.mobile-language{flex:1 1 100%}.language-options{position:static;width:100%;margin-top:4px;box-shadow:none;max-height:45vh}}
/* v0.5.4.2: keep the close control outside the scrolling settings body. */
.settings.panel{display:flex;flex-direction:column;gap:0;padding:0;overflow:hidden;width:min(440px,calc(100vw - 24px));max-width:calc(100vw - 24px);right:12px;max-height:calc(100vh - var(--top-height,72px) - 18px);max-height:calc(100dvh - var(--top-height,72px) - 18px)}
.settings-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border-bottom:1px solid var(--line);flex:none}
.settings-heading h2{margin:0;min-width:0;overflow-wrap:anywhere}
.settings-heading button,.resource-heading button,.resource-return{min-height:44px;touch-action:manipulation}
.settings-heading button{min-width:44px;flex:none}
.settings-body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:4px 14px 14px}
.settings-body input[type=range]{max-width:100%;min-width:0}
.settings-body label{overflow-wrap:anywhere}
.resource-heading h2{margin:0}
.resource-return{display:block;margin-top:12px}
.offline-details{max-width:100%;overflow-wrap:anywhere}
.offline-details select{max-width:100%}
@media(max-width:700px), (max-height:500px), (pointer:coarse){
 .settings.panel{position:relative;inset:auto;z-index:auto;margin:8px 12px;width:calc(100% - 24px);max-width:none;max-height:65vh;max-height:65dvh;box-shadow:none;scroll-margin-top:calc(var(--top-height,72px) + 8px)}
 .settings-body{padding:4px 12px 12px}
 .resource-buttons label{max-width:100%}
}
@media(max-width:700px){.settings.panel{scroll-margin-top:8px}.offline-details{scroll-margin-top:12px}}
</style>
