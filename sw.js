const cacheName='frontier-shell-v41';
const files=['./','index.html','app.webmanifest','icon-180.png','icon-192.png','icon-512.png','play.js','popular.js','intro.js','install.js','offline.js','panel.js','pack.js','preview7.js','text7.js','banner7.js','legacy.js','v2.js','v3.js','v4.js','v5.js','v6.js','v7.js','v8.js','v9.js','v10.js','v11.js','v12.js','v13.js','v14.js','v15.js','v16.js','v17.js','v18.js','v19.js','v20.js','touch.js','backup.js','runs.js','seed.mjs','store.js','style.css','vendor/emulator-performance.js','vendor/mgba_libretro.js','vendor/mgba_libretro.wasm','vendor/nostalgist.js','vendor/estimate.js'];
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
