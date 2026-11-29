import { describe, it, expect } from 'vitest'
import data from '../courses/data.json'
import { profiles, trackLessons, generalLanguages } from '../courses/paths'
const samples=data.samples as Record<string,Record<string,string>>
describe('v0.5.2 learning paths',()=>{
 it('provides complete profiles and ordered starter lessons for all languages',()=>{
  expect(Object.keys(profiles).sort()).toEqual([...data.languages].sort())
  for(const language of data.languages){const p=profiles[language]!,ids=p.sections.flatMap(s=>s.ids),lessons=trackLessons(language,'language');expect(p.jobs.length).toBeGreaterThan(0);expect(p.uses.length).toBeGreaterThan(0);expect(lessons.map(l=>l.id)).toEqual(ids);expect(new Set(ids).size).toBe(ids.length);expect(ids[0]).toBe('intro');expect(lessons[0]?.title).not.toBe('什麼是程式？');expect(samples[language]?.intro).toBeTruthy();expect(lessons.every(l=>!l.languages||l.languages.includes(language))).toBe(true)}
 })
 it('separates language paths and prevents unrelated courses',()=>{
  expect(trackLessons('HTML','language').map(l=>l.id)).toContain('htmlform')
  expect(trackLessons('CSS','language').map(l=>l.id)).toContain('cssbox')
  expect(trackLessons('Java','language').map(l=>l.id)).toContain('javaoop')
  expect(trackLessons('Rust','language').map(l=>l.id)).toContain('rustborrow')
  expect(trackLessons('C','language').map(l=>l.id)).toContain('cmalloc')
  expect(trackLessons('Java','language').map(l=>l.id)).not.toContain('cmalloc')
 })
 it('keeps all existing lessons reachable and separates structures from algorithms',()=>{
  const structures=trackLessons('JavaScript','structures').map(l=>l.id),algorithms=trackLessons('JavaScript','algorithms').map(l=>l.id)
  expect(structures).toContain('array');expect(algorithms[0]).toBe('bigO');expect(structures.some(id=>algorithms.includes(id))).toBe(false)
  const all=new Set([...data.languages.flatMap(l=>trackLessons(l,'language').map(x=>x.id)),...structures,...algorithms]);expect([...all].sort()).toEqual(data.lessons.map(l=>l.id).sort())
  for(const l of generalLanguages){expect(trackLessons(l,'structures').map(x=>x.id)).toEqual(structures);expect(trackLessons(l,'algorithms').map(x=>x.id)).toEqual(algorithms)}
 })
 it('provides detailed HTML and CSS examples',()=>{for(const lang of ['HTML','CSS']){const path=trackLessons(lang,'language');expect(path.length).toBeGreaterThanOrEqual(17);for(const l of path){expect(samples[lang]?.[l.id]).toBeTruthy();expect(l.body).toContain('動手練習');expect(l.body).toContain('語法');}}})
 it('expands native language paths and separates new shared lessons',()=>{
  for(const [lang,n] of [['Python',37],['C',35],['C++',40],['Go',38]] as const){expect(trackLessons(lang,'language')).toHaveLength(n)}
  expect(trackLessons('Python','structures')).toHaveLength(17);expect(trackLessons('Python','algorithms')).toHaveLength(22)
  for(const id of ['dsdynamic','alselection','alprefix','alcount']){expect(samples.Python?.[id]).toBeTruthy();expect(data.lessons.find(l=>l.id===id)?.viz).toBeTruthy()}
  expect(trackLessons('Python','language').find(l=>l.id==='operators')?.body).toContain('and')
 })
 it('does not advertise Linux or Git as implemented courses',()=>{
  expect(trackLessons('JavaScript','linux')).toEqual([]);expect(trackLessons('JavaScript','git')).toEqual([])
 })
})

it('expands teaching-only language paths with complete examples',()=>{
 for(const [lang,count] of [['Java',43],['Rust',36],['Kotlin',36]] as const){
  const path=trackLessons(lang,'language');expect(path).toHaveLength(count);for(const lesson of path)expect(samples[lang]?.[lesson.id]).toBeTruthy()
 }
 expect(trackLessons('Java','language').find(l=>l.id==='jvirtual')?.body).toContain('Java 21');expect(trackLessons('Rust','language').find(l=>l.id==='rlife')?.body).toContain('生命週期');expect(trackLessons('Kotlin','language').find(l=>l.id==='ksealed')?.body).toContain('when')
})

it('expands SQL paths and isolates dialects',()=>{
 for(const lang of ['SQL (PostgreSQL)','SQL (MySQL)']){const path=trackLessons(lang,'language');expect(path).toHaveLength(43);for(const lesson of path)expect(samples[lang]?.[lesson.id]).toBeTruthy()}
 expect(trackLessons('SQL (PostgreSQL)','language').map(l=>l.id)).not.toContain('myauto');expect(trackLessons('SQL (MySQL)','language').map(l=>l.id)).not.toContain('pgidentity');expect(samples['SQL (MySQL)']?.sqlkeys).toContain('FOREIGN KEY');
})
