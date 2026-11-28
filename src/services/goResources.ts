import type { DownloadProgress } from './offlineResourceManager'
export type GoFile={file:string;size:number;sha256:string;cached:boolean}
export type GoInventory={version:string;files:GoFile[];total:number;found:number;bytes:number}
type GoResources={inspect:()=>Promise<GoInventory>;download:(progress:(p:DownloadProgress)=>void,signal:AbortSignal)=>Promise<void>;clear:()=>Promise<void>}
export const GO_RUNTIME='runtimes/go-1.27.4/'
export async function goResources():Promise<GoResources>{
 const url=new URL(GO_RUNTIME+'resource.js',new URL('./',location.href)).href
 return await import(/* @vite-ignore */ url) as GoResources
}
