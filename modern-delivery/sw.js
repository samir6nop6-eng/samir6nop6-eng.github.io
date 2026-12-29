const C='md-0.28-essai',L=["./", "index.html", "flotte.html", "leaflet.css", "leaflet.js", "zxing.js", "zxing_reader.wasm", "manifest.webmanifest", "icone-180.png", "ocr/tesseract.min.js", "ocr/worker.min.js", "ocr/fra.traineddata", "ocr/tesseract-core-simd-lstm.wasm.js", "fonts/inter-latin-400-normal.woff2", "fonts/inter-latin-500-normal.woff2", "fonts/inter-latin-600-normal.woff2", "fonts/inter-latin-700-normal.woff2"];
self.addEventListener('install',(e)=>{self.skipWaiting();e.waitUntil(caches.open(C).then((c)=>c.addAll(L)))});
self.addEventListener('activate',(e)=>e.waitUntil(caches.keys().then((k)=>Promise.all(k.filter((n)=>n!==C).map((n)=>caches.delete(n)))).then(()=>self.clients.claim())));
// Les pages viennent du réseau quand il est là, le reste de la réserve. Rien n'est gardé des autres sites.
self.addEventListener('fetch',(e)=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
const net=()=>fetch(e.request.mode==='navigate'?new Request(e.request.url,{cache:'no-cache'}):e.request).then((r)=>{if(r.ok){const k=r.clone();caches.open(C).then((c)=>c.put(e.request,k))}return r});
e.respondWith(e.request.mode==='navigate'?net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then((r)=>r||caches.match('index.html'))):caches.match(e.request).then((r)=>r||net()))});
