const C='naim-3',L=['./','manifest.webmanifest','icone-180.png','icone-192.png','fonts/Anton-Regular.woff2','fonts/Barlow-Regular.woff2','fonts/Barlow-SemiBold.woff2','fonts/BarlowCondensed-SemiBold.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(L)))});
// On ne vide que ses propres anciennes réserves : d'autres applis partagent cette adresse.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('naim-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/c/'))return;const nav=e.request.mode==='navigate',cle=nav?'./':e.request;
const net=()=>fetch(nav?new Request(e.request.url,{cache:'no-cache'}):e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(cle,k)))}return r});
e.respondWith(nav?net().catch(()=>caches.match(cle)):caches.match(cle).then(r=>r||net()))});
