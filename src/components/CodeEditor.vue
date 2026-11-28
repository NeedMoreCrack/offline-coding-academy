<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import * as monaco from 'monaco-editor'
import { EditorWorker, TSWorker, HTMLWorker, CSSWorker } from './monaco-workers'
const props=defineProps<{modelValue:string;language:string}>()
const emit=defineEmits<{ 'update:modelValue':[value:string]; run:[] }>()
const host=ref<HTMLElement>(); let editor:monaco.editor.IStandaloneCodeEditor|undefined; let model:monaco.editor.ITextModel|undefined
const env=globalThis as typeof globalThis & {MonacoEnvironment?: {getWorker:(id:string,label:string)=>Worker}}
env.MonacoEnvironment={getWorker:(_id,label)=>label==='typescript'||label==='javascript'?new TSWorker():label==='html'?new HTMLWorker():['css','scss','less'].includes(label)?new CSSWorker():new EditorWorker()}
const lang=()=>({'C++':'cpp','SQL (PostgreSQL)':'sql','SQL (MySQL)':'sql'} as Record<string,string>)[props.language]??props.language.toLowerCase()
onMounted(()=>{if(!host.value)return;model=monaco.editor.createModel(props.modelValue,lang());editor=monaco.editor.create(host.value,{model,theme:'vs-dark',automaticLayout:true,fontSize:15,fontFamily:'Consolas, monospace',minimap:{enabled:false},scrollBeyondLastLine:false,tabSize:4,wordWrap:'on',padding:{top:12},ariaLabel:'程式碼編輯器'});editor.onDidChangeModelContent(()=>emit('update:modelValue',editor!.getValue()));editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter,()=>emit('run'))})
watch(()=>props.modelValue,v=>{if(model&&model.getValue()!==v)model.setValue(v)})
watch(()=>props.language,()=>{if(model)monaco.editor.setModelLanguage(model,lang())})
onBeforeUnmount(()=>{editor?.dispose();model?.dispose()})
</script>
<template><div ref="host" class="monaco-host"></div></template>
<style scoped>.monaco-host{height:340px;width:100%;min-width:0;resize:vertical;overflow:hidden}</style>
