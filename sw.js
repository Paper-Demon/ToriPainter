// Tori Painter service worker: lets the app open offline once it has been used online.
const V='tori-painter-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png']).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const nav=r.mode==='navigate'||u.pathname.endsWith('/index.html');
  const ok=u.origin===location.origin||/cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.hostname);if(!ok)return;
  if(nav){// newest page when online, saved copy when offline
    e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(V).then(h=>h.put(r,c));return x}).catch(()=>caches.match(r).then(x=>x||caches.match('./index.html'))));return}
  e.respondWith(caches.match(r).then(x=>x||fetch(r).then(y=>{if(y&&(y.ok||y.type==='opaque')){const c=y.clone();caches.open(V).then(h=>h.put(r,c))}return y})))});
