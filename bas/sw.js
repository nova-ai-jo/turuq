// the newest game when there is internet, the last one that was played when there is none
const C='bas';self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||!u.href.startsWith(self.registration.scope))return;const k=u.origin+u.pathname;
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&r.status==200){const c=r.clone();e.waitUntil(caches.open(C).then(q=>q.put(k,c)))}return r}).catch(()=>caches.match(k).then(r=>r||Response.error())))});
