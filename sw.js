const CACHE='dumu-aparati-v21';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  const net=caches.open(CACHE).then(c=>c.match(req).then(hit=>fetch(req,{cache:'no-cache'}).then(async r=>{
    if(r&&r.ok){
      let changed=false;
      if(hit&&req.mode==='navigate'){const [a,b]=await Promise.all([hit.clone().text(),r.clone().text()]);changed=a!==b}
      await c.put(req,r.clone());
      if(changed){const cs=await self.clients.matchAll();cs.forEach(x=>x.postMessage('updated'))}
    }
    return r;
  }))).catch(()=>null);
  e.waitUntil(net);
  e.respondWith(caches.match(req).then(hit=>hit||net.then(r=>r||caches.match('./index.html'))));
});
