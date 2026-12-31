const CACHE='selavu-v9';
const core=['./','index.html','wallet.css','extras.css','art.js','fonts/roboto-slab.woff2','fonts/jost.woff2','expense-reader.js','manifest.webmanifest','icon-192.png','icon-512.png'];
const readers=['xlsx.js','pdf.js','pdf.worker.js','tesseract.min.js','ocr-assets.js'].map(n=>'vendor/'+n);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(core);
  // The wallet still installs if an optional document reader is unavailable.
  await Promise.allSettled(readers.map(path=>cache.add(path)));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(/^selavu-v\d+$/.test(key)&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(url.pathname.includes('/vendor/')){
      const local=await cache.match(req);if(local)return local;
    }
    try{
      const result=await fetch(req);
      if(result.ok&&result.status===200)await cache.put(req,result.clone()).catch(()=>{});
      return result;
    }catch{
      return await cache.match(req)||(req.mode==='navigate'?await cache.match('index.html'):Response.error());
    }
  })());
});
