import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({
  base: './',
  plugins: [vue(), VitePWA({
    registerType: 'autoUpdate',
    injectRegister: 'auto',
    manifest: { name: 'Offline Coding Academy', short_name: 'Coding Academy', lang: 'zh-Hant', display: 'standalone', start_url: './', scope: './', theme_color: '#101722', background_color: '#101722', icons: [{src:'icon.svg',sizes:'any',type:'image/svg+xml'}] },
    workbox: { globPatterns: ['**/*.{html,js,mjs,css,wasm,data,zip,json,svg,ico,ttf,woff,woff2,txt,gz}'], globIgnores: ['**/network-check.txt','**/runtimes/go-1.27.4/assets/**/*.a','**/runtimes/go-1.27.4/assets/*.wasm','**/runtimes/go-1.27.4.tmp/**','**/runtimes/clang-v1/*.wasm','**/runtimes/clang-v1/*.tar'], runtimeCaching: [{urlPattern: /\/network-check\.txt(?:\?.*)?$/, handler: 'NetworkOnly'}, {urlPattern: /\/runtimes\/clang-v1\/[^/]+\.(?:wasm|tar)$/, handler: 'CacheFirst', options: {cacheName:'oca-clang-v1', cacheableResponse:{statuses:[200]}}}], maximumFileSizeToCacheInBytes: 50 * 1024 * 1024, navigateFallback: 'index.html', cleanupOutdatedCaches: true },
  })],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['@electric-sql/pglite','quickjs-emscripten'] },
})
