import { describe, expect, it } from 'vitest'
import { assetURL, clangReady, clangSelection, validateAsset } from '../services/offlineResourceManager'

describe('offline resource manifest',()=>{
  it('requires both shared files and a matching compiler/linker pair',()=>{
    expect(clangReady(['memfs.wasm','sysroot22.tar','clang22.wasm','lld22-noeh.wasm'])).toEqual({normal:false,compatible:false})
    expect(clangReady(clangSelection('normal'))).toEqual({normal:true,compatible:false})
    expect(clangReady(clangSelection('compatible'))).toEqual({normal:false,compatible:true})
    expect(clangReady(clangSelection('both'))).toEqual({normal:true,compatible:true})
  })
  it('resolves the canonical URL under GitHub Pages subpaths',()=>{
    expect(assetURL('memfs.wasm',new URL('https://example.github.io/academy/'))).toBe('https://example.github.io/academy/runtimes/clang-v1/memfs.wasm')
  })
  it('rejects HTML and truncated compiler downloads',()=>{
    expect(()=>validateAsset('memfs.wasm',new Uint8Array([60,104,116,109,108]))).toThrow(/WASM/)
    expect(()=>validateAsset('clang22.wasm',new Uint8Array([0,97,115,109,1,0,0,0]))).toThrow(/大小不符/)
    expect(()=>validateAsset('memfs.wasm',new Uint8Array([0,97,115,109,1,0,0,0]))).not.toThrow()
  })
})
