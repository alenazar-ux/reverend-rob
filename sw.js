// Reverend Rob: Offline-Speicher für die installierte App. Die Version ändert sich bei jedem Hochladen, dann wird alles neu geholt.
const V='rr-1798303404',KERN=['./','index.html','spiel.js','nacht.js','drei.js','vier.js','fuenf.js','sechs.js','sieben.js','acht.js','neun.js','zehn.js','boote.js','ton.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(KERN)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=V).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||r.headers.has('range'))return;
 if(r.mode=='navigate'){e.respondWith(fetch(r).then(a=>{const k=a.clone();caches.open(V).then(c=>c.put('index.html',k));return a}).catch(()=>caches.match('index.html')));return}
 e.respondWith(caches.match(r).then(h=>h||fetch(r).then(a=>{if(a.ok||a.type=='opaque'){const k=a.clone();caches.open(V).then(c=>c.put(r,k))}return a})))});
