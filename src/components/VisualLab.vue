<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'
const props=defineProps<{kind:string}>()
type Frame={a:(number|string)[];active:number[];done:number[];message:string}
const values=ref([5,2,8,1,7,3]), target=ref(7), val=ref(40), frames=ref<Frame[]>([]), idx=ref(0), speed=ref(650), playing=ref(false)
let timer:ReturnType<typeof setInterval>|undefined
const current=computed(()=>frames.value[idx.value]??{a:values.value,active:[],done:[],message:'開始操作'})
const structural=computed(()=>['array','stack','queue','linked'].includes(props.kind))
function stop(){clearInterval(timer);playing.value=false}
function reset(){stop();idx.value=0;values.value=props.kind==='binary'||props.kind==='twoptr'?[1,3,5,7,9,12]:structural.value?[10,20,30]:[5,2,8,1,7,3];generate()}
function generate(){const a=[...values.value], fs:Frame[]=[];const put=(message:string,active:number[]=[],done:number[]=[],b:(number|string)[]=a)=>fs.push({a:[...b],active:[...active],done:[...done],message});put('初始狀態');const k=props.kind
if(k==='binary'){let l=0,r=a.length-1;while(l<=r){const m=Math.floor((l+r)/2),v=a[m]!;put(`left=${l}, right=${r}, mid=${m}：比較 ${v} 與 ${target.value}`,[m]);if(v===target.value){put(`找到索引 ${m}`,[m],[m]);break}if(v<target.value)l=m+1;else r=m-1;if(l>r)put('找不到目標')}}
else if(k==='sort'){for(let i=0;i<a.length-1;i++){for(let j=0;j<a.length-i-1;j++){put(`比較索引 ${j}、${j+1}`,[j,j+1]);if(a[j]!>a[j+1]!){[a[j],a[j+1]]=[a[j+1]!,a[j]!];put('左側較大，交換',[j,j+1])}}}put('排序完成',[],a.map((_,i)=>i))}
else if(k==='dynamic'){fs.length=0;const b:(number|string)[]=['空','空'];let n=0;put('初始容量 2，長度 0',[],[],b);for(const x of [10,20,30,40,50]){if(n===b.length){const old=b.slice();b.push(...Array(old.length).fill('空'));put(`配置容量 ${b.length}，複製 ${n} 個舊元素`,[],Array.from({length:n},(_,i)=>i),b)}b[n]=x;put(`寫入索引 ${n}；長度 ${n+1}，容量 ${b.length}`,[n],[],b);n++}}
else if(k==='selection'){for(let i=0;i<a.length-1;i++){let m=i;for(let j=i+1;j<a.length;j++){put(`比較 ${a[m]} 與 ${a[j]}`,[m,j]);if(a[j]!<a[m]!){m=j;put(`更新最小索引 ${m}`,[m])}}[a[i],a[m]]=[a[m]!,a[i]!];put(`放置最小值於 ${i}`,[i],Array.from({length:i+1},(_,j)=>j))}put('排序完成',[],a.map((_,i)=>i))}
else if(k==='prefix'){fs.length=0;const p=[0];put('p[0]=0',[],[],p);for(const x of a){const last=p[p.length-1]!;p.push(last+x);put(`${last} + ${x} = ${last+x}`,[p.length-1],[],p)}put('區間 [1,3) = p[3] − p[1] = '+(p[3]!-p[1]!),[1,3],[],p)}
else if(k==='counting'){fs.length=0;const src=[3,1,2,1],c=[0,0,0,0];put('輸入 [3,1,2,1]；計數陣列初始為零',[],[],c);for(const x of src){c[x]=c[x]!+1;put(`數值 ${x} 的次數增加為 ${c[x]}`,[x],[],c)}const out:number[]=[];for(let i=0;i<c.length;i++){for(let j=0;j<c[i]!;j++)out.push(i);put(`輸出數值 ${i} 共 ${c[i]} 次`,[],[],out)}put('排序完成',[],out.map((_,i)=>i),out)}
else if(k==='merge'){function sort(l:number,r:number){if(l>=r)return;const m=Math.floor((l+r)/2);put(`拆分區間 [${l}, ${r}]，mid=${m}`,Array.from({length:r-l+1},(_,i)=>l+i));sort(l,m);sort(m+1,r);const x=a.slice(l,m+1),y=a.slice(m+1,r+1);let i=0,j=0;for(let t=l;t<=r;t++){a[t]=j>=y.length||(i<x.length&&x[i]!<=y[j]!)?x[i++]!:y[j++]!;put(`合併：將 ${a[t]} 放到索引 ${t}`,[t])}}sort(0,a.length-1);put('排序完成',[],a.map((_,i)=>i))}
else if(k==='quick'){function sort(l:number,r:number){if(l>=r)return;const pivot=a[r]!;let i=l;put(`Pivot = ${pivot}，區間 [${l}, ${r}]`,[r]);for(let j=l;j<r;j++){put(`比較 ${a[j]} 與 pivot ${pivot}`,[j,r]);if(a[j]!<=pivot){[a[i],a[j]]=[a[j]!,a[i]!];put(`交換索引 ${i}、${j}`,[i,j]);i++}}[a[i],a[r]]=[a[r]!,a[i]!];put(`Pivot 放到索引 ${i}`,[i]);sort(l,i-1);sort(i+1,r)}sort(0,a.length-1);put('排序完成',[],a.map((_,i)=>i))}
else if(k==='insertion'){for(let i=1;i<a.length;i++){const key=a[i]!;let j=i-1;put(`暫存 key=${key}`,[i]);while(j>=0&&a[j]!>key){a[j+1]=a[j]!;put(`右移 ${a[j]}`,[j,j+1]);j--}a[j+1]=key;put(`插入 ${key}`,[j+1])}put('排序完成',[],a.map((_,i)=>i))}
else if(k==='linear'){for(let i=0;i<a.length;i++){put(`比較 ${a[i]} 與 ${target.value}`,[i]);if(a[i]===target.value){put(`找到索引 ${i}`,[i],[i]);break}if(i===a.length-1)put('找不到目標')}}
else if(k==='dp'){const dp=[1,1];fs.length=0;put('dp[0]=1，dp[1]=1',[],[],dp);for(let i=2;i<=7;i++){dp.push(dp[i-1]!+dp[i-2]!);put(`dp[${i}]=${dp[i-1]}+${dp[i-2]}=${dp[i]}`,[i-2,i-1,i],[i],dp)}}
else if(k==='twoptr'){let l=0,r=a.length-1;while(l<r){const sum=a[l]!+a[r]!;put(`${a[l]} + ${a[r]} = ${sum}，目標 ${target.value}`,[l,r]);if(sum===target.value){put('找到兩數',[l,r],[l,r]);break}if(sum<target.value)l++;else r--;if(l>=r)put('沒有符合的組合')}}
else if(k==='window'){let best=-Infinity;for(let i=0;i<=a.length-3;i++){const sum=a.slice(i,i+3).reduce((x,y)=>x+y,0);best=Math.max(best,sum);put(`視窗總和 ${sum}；目前最大值 ${best}`,[i,i+1,i+2])}put(`最大總和 ${best}`)}
else if(k==='bfs'||k==='dfs'){const g:Record<string,string[]>={A:['B','C'],B:['D','E'],C:['F'],D:[],E:[],F:[]},seen=new Set<string>(),pending=['A'],order=['A','B','C','D','E','F'];fs.length=0;put('從 A 開始',[],[],order);while(pending.length){const v=(k==='bfs'?pending.shift():pending.pop())!;if(seen.has(v))continue;seen.add(v);const neighbors=g[v]??[];pending.push(...(k==='dfs'?[...neighbors].reverse():neighbors));put(`拜訪 ${v}；待處理 ${pending.join(', ')||'空'}；已訪問 ${[...seen].join(', ')}`,[order.indexOf(v)],[...seen].map(x=>order.indexOf(x)),order)}}
else if(k==='array')put('點擊元素查看索引和值')
else if(k==='stack')put('右端是 Top；Push / Pop 都在右端操作')
else if(k==='queue')put('左端是 Front；加入右端、移除左端')
else if(k==='linked')put('每個節點指向下一個節點；末端指向 null')
frames.value=fs;idx.value=0}
function change(remove=false){stop();const a=[...values.value];let msg='';if(remove){if(!a.length)return;const v=props.kind==='queue'||props.kind==='linked'?a.shift():a.pop();msg=`移除 ${v}`}else{if(a.length>=9||!Number.isFinite(val.value))return;a.push(val.value);msg=`加入 ${val.value}`}values.value=a;generate();frames.value.push({a,active:[],done:[],message:msg});idx.value=frames.value.length-1}
function play(){if(playing.value){stop();return}if(idx.value===frames.value.length-1)idx.value=0;playing.value=true;timer=setInterval(()=>{if(idx.value>=frames.value.length-1)stop();else idx.value++},speed.value)}
function pick(i:number,v:number|string){if(props.kind==='array'){const f=frames.value[idx.value];if(f)f.message=`索引 ${i} 的值為 ${v}`}}
function step(d:number){stop();idx.value=Math.max(0,Math.min(frames.value.length-1,idx.value+d))}
watch(()=>props.kind,reset,{immediate:true});watch(target,()=>{stop();generate()});watch(speed,()=>{if(playing.value){stop();play()}});onBeforeUnmount(stop)
</script>
<template><section class="panel visual"><div class="section-head"><h2>互動圖解</h2><span class="muted">獨立教學動畫 · 非任意程式碼執行追蹤</span></div>
<div class="viz-controls" v-if="structural"><input v-model.number="val" type="number" aria-label="元素值"><button @click="change()">{{kind==='stack'?'Push':kind==='queue'?'Enqueue':'加入'}}</button><button @click="change(true)">{{kind==='stack'?'Pop':kind==='queue'?'Dequeue':'移除'}}</button></div>
<div class="viz-controls" v-else><label v-if="['binary','linear','twoptr'].includes(kind)">目標 <input type="number" v-model.number="target"></label><button @click="step(-1)" :disabled="idx===0">上一步</button><button @click="step(1)" :disabled="idx===frames.length-1">下一步</button><button @click="play">{{playing?'暫停':'自動播放'}}</button><label>速度 <input type="range" min="150" max="1500" step="50" v-model.number="speed"></label></div>
<svg viewBox="0 0 600 150" role="img" aria-label="資料結構狀態"><g v-for="(v,i) in current.a" :key="i" :transform="`translate(${10+i*64},35)`"><rect width="54" height="64" rx="7" :fill="current.active.includes(i)?'#b47a2a':current.done.includes(i)?'#267f60':'#294564'" stroke="#7897ba" @click="pick(i,v)"/><text x="27" y="37" text-anchor="middle" fill="white" font-size="18">{{v}}</text><text x="27" y="84" text-anchor="middle" fill="#a6b4c7" font-size="12">{{kind==='linked'?'節點':`[${i}]`}}</text><path v-if="kind==='linked'&&i<current.a.length-1" d="M54 32 H64 l-4 -4 m4 4 l-4 4" stroke="#a6b4c7" fill="none"/></g></svg>
<div class="section-head"><span>{{current.message}}</span><button @click="reset">重置</button></div><small v-if="!structural">步驟 {{idx+1}} / {{frames.length}}</small></section></template>
<style scoped>.viz-controls{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.viz-controls input[type=number]{width:80px}svg{width:100%;max-height:190px;margin-top:12px}.visual small{color:#94a3b8}</style>
