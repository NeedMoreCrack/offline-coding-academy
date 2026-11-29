<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { defaults, trace, graphKinds, type Frame, type GraphEdge } from '../algorithms/trace'
const props=defineProps<{lessonId:string}>()
const raw=ref(''), target=ref(7), text=ref('aabab'), pattern=ref('abab'), frames=ref<Frame[]>([]), index=ref(0), speed=ref(600), playing=ref(false), error=ref('')
let timer:ReturnType<typeof setInterval>|undefined
const graphMode=computed(()=>graphKinds.includes(props.lessonId))
const graphCount=ref(5), graphStart=ref(0), graphEdges=ref('0,1,4;0,2,1;2,1,2;1,3,1;2,4,5;3,4,3')
const points=computed(()=>Array.from({length:current.value?.graph?.count??0},(_,i)=>{const angle=2*Math.PI*i/(current.value?.graph?.count??1)-Math.PI/2;return {x:220+150*Math.cos(angle),y:155+112*Math.sin(angle)}}))
const edgeShapes=computed(()=>{const g=current.value?.graph;if(!g)return [];return g.edges.map(([u,v,w])=>{const a=points.value[u]!,b=points.value[v]!;const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;const both=g.directed&&g.edges.some(e=>e[0]===v&&e[1]===u);const shift=both?18:0;const ox=-dy/len*shift,oy=dx/len*shift;const x1=a.x+dx/len*20,y1=a.y+dy/len*20,x2=b.x-dx/len*24,y2=b.y-dy/len*24;return {d:u===v?`M${a.x-12} ${a.y-16} C${a.x-45} ${a.y-65} ${a.x+45} ${a.y-65} ${a.x+12} ${a.y-16}`:`M${x1} ${y1} Q${(a.x+b.x)/2+ox*2} ${(a.y+b.y)/2+oy*2} ${x2} ${y2}`,x:u===v?a.x:(a.x+b.x)/2+ox,y:u===v?a.y-43:(a.y+b.y)/2+oy-6,w,selected:g.selected?.some(e=>e[0]===u&&e[1]===v&&e[2]===w)??false}})})
const strings=computed(()=>['alkmp','alrabin','allcs'].includes(props.lessonId))
const needsTarget=computed(()=>['linear','binary','allower','twoptr','window','almonoq','alhash','aldiff','dp','almemo','alknapsack','recursion','alcases'].includes(props.lessonId))
const current=computed(()=>frames.value[index.value])
const lines=computed(()=>[...new Set(frames.value.map(f=>f.line).filter(Boolean))])
function stop(){if(timer!==undefined)clearInterval(timer);timer=undefined;playing.value=false}
function generate(){stop();error.value='';try{const input=raw.value.split(',').map(s=>{if(!s.trim())throw Error('請以逗號分隔整數，不可留空。');return Number(s.trim())});const graph=graphMode.value?{count:graphCount.value,start:graphStart.value,edges:graphEdges.value.trim()?graphEdges.value.split(';').map(s=>{const parts=s.split(',');if(parts.length!==3||parts.some(x=>!x.trim()))throw Error('邊格式：起點,終點,權重；用分號分隔');return parts.map(Number) as GraphEdge}):[]}:undefined;frames.value=trace(props.lessonId,input,target.value,text.value,pattern.value,graph);index.value=0}catch(e){frames.value=[];index.value=0;error.value=e instanceof Error?e.message:String(e)}}
function reset(){graphCount.value=5;graphStart.value=0;graphEdges.value='0,1,4;0,2,1;2,1,2;1,3,1;2,4,5;3,4,3';raw.value=(['albacktrack','alperm','alcomb'].includes(props.lessonId)?[1,2,3]:defaults(props.lessonId)).join(',');target.value=['window','almonoq'].includes(props.lessonId)?3:props.lessonId==='alknapsack'?5:7;text.value=props.lessonId==='allcs'?'ABCBDAB':'aabab';pattern.value=props.lessonId==='allcs'?'BDCAB':'abab';generate()}
function step(d:number){stop();index.value=Math.max(0,Math.min(frames.value.length-1,index.value+d))}
function play(){if(playing.value){stop();return}if(frames.value.length<2)return;if(index.value>=frames.value.length-1)index.value=0;playing.value=true;timer=setInterval(()=>{if(index.value<frames.value.length-1)index.value++;if(index.value>=frames.value.length-1)stop()},speed.value)}
watch(()=>props.lessonId,reset,{immediate:true});watch(speed,()=>{if(playing.value){stop();play()}});onBeforeUnmount(stop)
</script>
<template>
<section class="panel visual algorithm-lab" data-testid="algorithm-lab">
 <div class="section-head"><h2>互動圖解</h2><span class="muted">獨立演算法模型 · 非任意程式碼除錯器</span></div>
 <form class="al-controls" @submit.prevent="generate">
  <template v-if="graphMode"><label>節點數 <input type="number" min="1" max="8" v-model.number="graphCount"></label><label>起點 <input type="number" min="0" v-model.number="graphStart"></label><label>邊（起點,終點,權重） <textarea v-model="graphEdges" rows="2" maxlength="600" aria-label="自訂圖的邊"></textarea></label></template><template v-else-if="strings"><label>文字 <input v-model="text" maxlength="64"></label><label>模式／第二字串 <input v-model="pattern" maxlength="24"></label></template>
  <label v-else>自訂資料 <input v-model="raw" maxlength="100" placeholder="5,2,8,1"></label>
  <label v-if="needsTarget">{{ ['window','almonoq'].includes(lessonId)?'視窗長度':lessonId==='alknapsack'?'容量': ['dp','almemo','recursion'].includes(lessonId)?'n':'目標／參數' }} <input v-model.number="target" type="number" step="1"></label>
  <button type="submit">套用資料</button><button type="button" @click="reset">重置</button>
 </form>
 <p v-if="error" role="alert" class="al-error">{{error}}</p>
 <template v-if="current">
  <svg v-if="current.graph" viewBox="0 -25 440 335" role="img" aria-label="圖論操作圖" class="al-graph"><defs><marker id="al-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#9db2cc"/></marker></defs><g v-for="(e,i) in edgeShapes" :key="i"><path :d="e.d" fill="none" :stroke="e.selected?'#52c48a':'#9db2cc'" :stroke-width="e.selected?4:1.5" :marker-end="current.graph?.directed?'url(#al-arrow)':undefined"/><text :x="e.x" :y="e.y" text-anchor="middle" fill="#e3eaf5" stroke="#111924" stroke-width="3" paint-order="stroke" font-size="12">{{e.w}}</text></g><g v-for="(p,i) in points" :key="i"><circle :cx="p.x" :cy="p.y" r="19" :fill="current.active.includes(i)?'#9a651f':'#294564'" :stroke="i===current.graph?.start?'#52c48a':'#7897ba'" stroke-width="2"/><text :x="p.x" :y="p.y+5" text-anchor="middle" fill="white" font-size="14">{{i}}</text></g></svg>
  <div class="al-cells" role="list" aria-label="目前資料"><div v-for="(v,i) in current.cells" :key="i" role="listitem" class="al-cell" :class="{active:current.active.includes(i)}"><strong>{{v}}</strong><small>[{{i}}]</small></div></div>
  <pre v-if="current.rows.length" class="al-rows">{{current.rows.join('\n')}}</pre>
  <p data-testid="algorithm-message" aria-live="polite">{{current.message}}</p>
  <div class="al-controls"><span>已記錄比較：{{current.comparisons}}</span><span>已記錄陣列寫入：{{current.writes}}</span></div>
  <div v-if="lines.length" class="al-pseudocode"><strong>操作虛擬碼（非編輯器行號）</strong><pre v-for="line in lines" :key="line" :class="{active:current.line===line}">{{line}}</pre></div>
  <div class="al-controls"><button @click="step(-1)" :disabled="index===0">上一步</button><button @click="step(1)" :disabled="index===frames.length-1">下一步</button><button @click="play" :disabled="frames.length<2">{{playing?'暫停':'自動播放'}}</button><label>每步毫秒 <input type="range" min="150" max="1500" step="50" v-model.number="speed"></label></div>
  <label>步驟 {{index+1}} / {{frames.length}} <input type="range" min="0" :max="frames.length-1" :value="index" @input="stop();index=Number(($event.target as HTMLInputElement).value)"></label>
 </template>
 <p class="muted">計數器只統計模型中明確記錄的操作，不是 CPU 指令數。圖論最多八個節點、32 條邊；輸入格式為起點,終點,權重，以分號分隔。Prim/Kruskal 為無向圖，其餘為有向圖。背包資料格式為重量、價值成對；差分更新使用 [0,n-1)；組合與回溯示範選取兩項，排列選取全部；貪婪排程輸入起始、結束時間成對。字串索引以 UTF-16 單元計算。</p>
</section>
</template>
<style scoped>
.al-graph{width:100%;max-height:440px;min-height:170px}.al-controls textarea{max-width:100%;width:230px}.al-controls{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:12px 0}.al-controls label{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.al-controls input[type=number]{width:80px}.al-controls input:not([type]){width:170px;max-width:100%}.al-cells{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}.al-cell{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:45px;min-height:54px;padding:6px;border:1px solid #7897ba;border-radius:5px;background:#294564;color:white}.al-cell.active,.al-pseudocode .active{background:#9a651f;color:white}.al-cell small{opacity:.8;font-size:.72rem}.al-rows{white-space:pre-wrap;overflow-wrap:anywhere;max-height:320px;overflow:auto}.al-pseudocode pre{margin:3px 0;padding:5px;white-space:pre-wrap}.al-error{color:#f28d8d}.algorithm-lab input[type=range]{max-width:100%}
</style>
