<script setup lang="ts">
import { computed } from 'vue'
import { profiles, type Area, type Lesson } from '../courses/paths'
const props=defineProps<{language:string;area:Area;lessons:Lesson[];completed:string[];available:boolean}>()
const emit=defineEmits<{start:[];select:[lesson:Lesson]}>()
const profile=computed(()=>profiles[props.language])
const other={
 structures:{title:'資料結構',summary:'先學如何組織資料，再學如何處理它。',topics:['陣列、堆疊與佇列','鏈結串列與雜湊映射','樹、堆積與圖'],note:'動畫是獨立教學模型；並非任意程式碼的即時記憶體追蹤。後續版本將擴充動畫與操作。'},
 algorithms:{title:'演算法',summary:'從搜尋與排序開始，逐步理解解題流程與效率。',topics:['時間與空間複雜度','搜尋、排序及雙指標','遞迴、圖走訪與動態規劃'],note:'建議先學基本語法及相關資料結構。52 堂演算法教材，提供獨立步進模型；圖論支援自訂節點及邊（有大小上限），動畫不是任意程式碼追蹤。'},
 linux:{title:'Linux Server',summary:'從純命令列操作開始，練習實際伺服器工作。',topics:['檔案、目錄與權限','文字處理、程序及 Shell Script','日誌分析、排程及備份'],note:'規劃中：真正的本機 Linux VM、無桌面、無外部網路、可重置。尚未提供 Linux 執行環境。'},
 git:{title:'Git',summary:'透過實際版本控制操作，理解歷史、分支與團隊協作。',topics:['init、add、commit、diff','branch、merge、衝突解決','rebase、cherry-pick、離線遠端練習'],note:'規劃中：預計共用 Linux Server VM 並使用真正的 Git CLI。尚未提供 Git 執行環境。'},
}
const overview=computed(()=>props.area==='language'?null:other[props.area])
</script>
<template>
<section class="learning-overview" data-testid="learning-overview">
 <template v-if="area==='language' && profile">
  <section class="panel overview-hero">
   <div class="eyebrow">01 / LANGUAGE GUIDE</div><h1>{{language}} 學習導覽</h1>
   <p class="overview-kind">{{profile.kind}}</p><p class="overview-summary">{{profile.summary}}</p>
   <p><strong>適合誰？</strong> {{profile.requirements}}</p>
   <div class="actions"><button class="primary" @click="emit('start')">開始第一堂課</button><span class="muted">{{lessons.length}} 堂 · {{available?'支援本機執行／預覽':'教學模式，尚未整合執行環境'}}</span></div>
  </section>
  <div class="overview-grid">
   <section class="panel"><h2>這項技術可以做什麼？</h2><ul><li v-for="use in profile.uses" :key="use">{{use}}</li></ul><h3>可以先做的實作</h3><p>{{profile.practice}}</p></section>
   <section class="panel"><h2>未來職涯方向</h2><div class="career" v-for="job in profile.jobs" :key="job.title"><strong>{{job.title}}</strong><p>延伸技能：{{job.skills}}</p></div><p class="muted">職涯方向為常見應用範例，不代表學完本課程即可就業；實際職缺要求會依公司、地區及經驗而異。</p></section>
  </div>
  <section class="panel"><h2>建議學習路線</h2><div class="overview-roadmap"><div v-for="group in profile.sections" :key="group.title" class="roadmap-section"><h3>{{group.title}}</h3><button v-for="lesson in lessons.filter(l=>group.ids.includes(l.id))" :key="lesson.id" @click="emit('select',lesson)"><span>{{completed.includes(language+':'+lesson.id)?'✓':'○'}}</span> {{lesson.title}}</button></div></div><p class="muted">完成基礎後，可從左側切換至獨立的資料結構及演算法學習領域。</p></section>
 </template>
 <template v-else-if="overview">
  <section class="panel overview-hero"><div class="eyebrow">LEARNING TRACK</div><h1>{{overview.title}}</h1><p class="overview-summary">{{overview.summary}}</p><ul><li v-for="topic in overview.topics" :key="topic">{{topic}}</li></ul><p class="notice">{{overview.note}}</p><button v-if="lessons.length" class="primary" @click="emit('start')">開始第一堂課</button></section>
  <section v-if="lessons.length" class="panel"><h2>課程列表</h2><div class="overview-roadmap"><button v-for="lesson in lessons" :key="lesson.id" @click="emit('select',lesson)">{{completed.includes(language+':'+lesson.id)?'✓':'○'}} {{lesson.title}}</button></div></section>
 </template>
</section>
</template>
<style scoped>
.learning-overview{display:grid;gap:16px;width:100%;max-width:none;min-width:0}.overview-hero{padding:clamp(20px,3vw,40px)}.overview-hero h1{font-size:2rem;line-height:1.25;margin:8px 0}.overview-kind{color:var(--blue);font-size:.9rem}.overview-hero p{max-width:90ch}.overview-summary{font-size:1.2rem;line-height:1.7;color:#d3e2f4}.overview-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.career{border-bottom:1px solid var(--line);padding:10px 0}.career p{margin:4px 0;color:var(--muted);font-size:.9rem}.overview-roadmap{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}.roadmap-section{border:1px solid var(--line);border-radius:8px;padding:12px;display:flex;flex-direction:column;gap:5px}.roadmap-section h3{margin:0 0 6px;color:var(--blue)}.overview-roadmap button{text-align:left}.overview-roadmap button span{color:var(--green)}.overview-hero .actions{flex-wrap:wrap}@media(max-width:800px){.overview-grid{grid-template-columns:1fr}}
</style>
