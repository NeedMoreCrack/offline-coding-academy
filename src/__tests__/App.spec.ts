import { describe, it, expect } from 'vitest'
import data from '../courses/data.json'
describe('course data',()=>{
  it('has unique lesson identifiers',()=>expect(new Set(data.lessons.map(l=>l.id)).size).toBe(data.lessons.length))
  it('provides runnable language starter examples',()=>{for(const l of ['JavaScript','TypeScript','Python','HTML','CSS','SQL (PostgreSQL)','C','C++','Go']) expect((data.samples as Record<string,Record<string,string>>)[l]?.intro).toBeTruthy()})
})

import { explainError } from '../runtimes/diagnostics'
describe('v0.4 diagnostics',()=>{
 it('explains Python declarations but keeps language distinction',()=>{
  expect(explainError('Python','SyntaxError: invalid syntax','var a = 1')?.title).toBe('Python 變數宣告錯誤')
  expect(explainError('JavaScript','SyntaxError: invalid syntax','var a = 1')?.title).toBe('語法錯誤')
 })
 it('explains interrupted QuickJS execution',()=>expect(explainError('JavaScript','InternalError: interrupted','while(true){}')?.title).toBe('執行逾時'))
 it('includes language-specific C and C++ lessons',()=>{
  expect(data.lessons.filter(l=>('languages' in l && l.languages?.includes('C'))&&l.id.startsWith('c')).length).toBeGreaterThanOrEqual(6)
  expect(data.lessons.filter(l=>('languages' in l && l.languages?.includes('C++'))&&l.id.startsWith('cpp')).length).toBeGreaterThanOrEqual(6)
 })
})

describe('Go course integration',()=>{it('provides Go-only slice, struct and channel examples',()=>{for(const id of ['goslice','gostruct','gochannel']){const lesson=data.lessons.find(l=>l.id===id);expect(lesson&&'languages' in lesson?lesson.languages:undefined).toEqual(['Go']);expect((data.samples.Go as Record<string,string>)[id]).toContain('package main')}})})
