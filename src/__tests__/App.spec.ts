import { describe, it, expect } from 'vitest'
import data from '../courses/data.json'
describe('course data',()=>{
  it('has unique lesson identifiers',()=>expect(new Set(data.lessons.map(l=>l.id)).size).toBe(data.lessons.length))
  it('provides runnable language starter examples',()=>{for(const l of ['JavaScript','TypeScript','Python','HTML','CSS','SQL (PostgreSQL)']) expect((data.samples as Record<string,Record<string,string>>)[l]?.intro).toBeTruthy()})
})
