const cacheName='frontier-shell-v5';
const files=['./','index.html','app.webmanifest','icon-180.png','icon-192.png','icon-512.png','play.js','install.js','offline.js','panel.js','pack.js','legacy.js','v2.js','v3.js','touch.js','backup.js','runs.js','seed.mjs','store.js','style.css','vendor/emulator-performance.js','vendor/mgba_libretro.js','vendor/mgba_libretro.wasm','vendor/nostalgist.js','vendor/estimate.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('frontier-shell-')&&k!==cacheName)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='apply')e.waitUntil(self.skipWaiting())});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
 event.respondWith((async()=>await (await caches.open(cacheName)).match(event.request,{ignoreSearch:true})||fetch(event.request))());
});
