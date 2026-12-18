/* Nopico TEST 2: versioned public shell only; never cache API/private data. */
const CACHE='nopico-v4-rc-shell-v422-20261218';
const ASSETS=['./index.html','./config.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(async cache=>{
  for(const path of ASSETS){const res=await fetch(new Request(new URL(path,self.registration.scope),{cache:'reload',credentials:'same-origin'}));if(!res.ok)throw Error('Shell missing');await cache.put(path,res);}
 }));
});
self.addEventListener('message',event=>{if(event.data&&event.data.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('nopico-v4-rc-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),scope=new URL(self.registration.scope);
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(req.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===scope.pathname+'index.html')){event.respondWith(caches.open(CACHE).then(async c=>await c.match('./index.html')||fetch(req)));return;}
 const path='./'+url.pathname.slice(scope.pathname.length);
 if(ASSETS.includes(path)&&!url.search)event.respondWith(caches.open(CACHE).then(async c=>await c.match(path)||fetch(req)));
});

