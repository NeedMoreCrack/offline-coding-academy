import {describe,it,expect} from 'vitest'
import {initial,kinds,trace} from '../structures/model'
const last = (r: ReturnType<typeof trace>) =>
    r.frames[r.frames.length - 1]!
describe('data structure operation models',()=>{
 it('produces bounded replay frames for every supported kind',()=>{for(const k of kinds){const r=trace(k,initial(k),'find',2,0);expect(r.frames.length).toBeGreaterThan(0);for(const f of r.frames){expect(f.active.every(i=>i>=0&&i<f.cells.length)).toBe(true);expect((f.edges??[]).every(([u,v])=>u>=0&&v>=0&&u<f.cells.length&&v<f.cells.length)).toBe(true)}}})
 it('handles FIFO and LIFO with different removal order',()=>{expect(trace('stack',[10,20,30],'remove',0,0).values).toEqual([10,20]);expect(trace('queue',[10,20,30],'remove',0,0).values).toEqual([20,30])})
 it('shows capacity growth and validates array updates',()=>{const r=trace('dynamic',[10,20],'add',30,0);expect(r.values).toEqual([10,20,30]);expect(r.frames.some(f=>f.message.includes('容量不足'))).toBe(true);expect(trace('array',[10,20],'update',99,-1).values).toEqual([10,20])})
 it('probes collisions and preserves unique keys',()=>{const r=trace('openhash',[7,14],'add',21,0);expect(last(r).cells.slice(0,3)).toEqual(['7','14','21']);expect(trace('hashset',[7,14],'add',7,0).values).toEqual([7,14])})
 it('maintains minimum and maximum heap ordering',()=>{for(const k of ['heap','maxheap'] as const){const r=trace(k,[9,4,7,3],'add',2,0);for(let i=1;i<r.values.length;i++){const p=r.values[Math.floor((i-1)/2)]!,v=r.values[i]!;expect(k==='heap'?p<=v:p>=v).toBe(true)}expect(trace(k,r.values,'remove',0,0).values.length).toBe(4)}})
 it('rotates AVL and red-black trees on increasing keys',()=>{for(const k of ['avl','redblack'] as const){const r=trace(k,[10,20],'add',30,0);expect(last(r).cells[0]).toBe(20);expect(r.frames.some(f=>f.message.includes('左旋'))).toBe(true)}expect(last(trace('redblack',[10,20],'add',30,0)).labels?.[0]).toContain('黑')})
 it('splits multiway nodes and preserves searchable keys',()=>{for(const k of ['btree','bplus'] as const){const r=trace(k,[10,20,30],'add',40,0);expect(r.frames.some(f=>f.message.includes('根節點分裂'))).toBe(true);for(const key of r.values)expect(last(trace(k,r.values,'find',key,0)).message).toBe(`找到 ${key}`)}})
 it('updates graph adjacency and directed edge semantics',()=>{const r=trace('directed',[],'add',2,0);expect(last(r).rows).toEqual(['A: 0  0  1  0','B: 0  0  0  0','C: 0  0  0  0','D: 0  0  0  0']);expect(last(trace('directed',r.values,'find',0,2)).message).toBe('邊不存在')})
 it('connects sets and computes prefix sums',()=>{const a=trace('union',[],'add',1,0),b=trace('union',a.values,'add',2,1);expect(last(trace('union',b.values,'find',2,0)).message).toBe('同一集合');for(const k of ['segment','fenwick'] as const){expect(last(trace(k,[2,4,6,8],'find',3,0)).message).toBe('前 3 項總和 = 12')}})
})
