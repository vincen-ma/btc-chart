const prefix='btc-pro-chart-';
const version=prefix+'v1';
const files=['./','./index.html','./vendor/chart.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
// Only cache app assets. Never serve cached API responses as live quotes.
const assets=new Set([...files,'./history/btcusd.js','./history/ethusd.js'].map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!assets.has(req.url)) return;
  const response=fetch(req,{cache:'no-cache'});
  event.waitUntil(response.then(r=>{if(r.ok){const copy=r.clone();return caches.open(version).then(cache=>cache.put(req,copy));}}).catch(()=>{}));
  event.respondWith(response.catch(async()=>await caches.match(req,{cacheName:version})||Response.error()));
});
