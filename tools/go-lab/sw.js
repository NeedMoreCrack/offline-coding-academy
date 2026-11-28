// Shell revision 2: cache-check feedback; retain existing binary cache.
const CACHE='oca-go-lab-v1';
const SHELL=['./','./index.html','./app.js','./cases.js','./runner.js','./worker.js','./memfs.js','./wasm_exec.js','./assets/manifest.json'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(SHELL.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));await self.skipWaiting()})())});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(e.request);return hit||fetch(e.request)})())});
