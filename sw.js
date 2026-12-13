/* آفاق السيرة - تيست - خفيف وسريع - أوف لاين */
const CACHE='afaq-test-v1';
const CORE=['./','./index.html','./manifest.json','./icon.png','./adhan.mp3','./adhan-fajr.mp3','./salawat.mp3'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(async c=>{
    for(const u of CORE){ try{ await c.add(u); }catch(err){} }
  }).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET') return;
  // صفحات وملفات التطبيق: من الكاش أولاً، وبعدين النت
  if(url.origin===location.origin){
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
      const fetchP=fetch(e.request).then(res=>{
        if(res && res.status===200){
          const copy=res.clone();
          caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});
        }
        return res;
      }).catch(()=>hit);
      return hit || fetchP;
    }));
    return;
  }
  // أي حاجة تانية: النت أولاً، والكاش بديل
  e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
