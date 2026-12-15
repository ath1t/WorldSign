const C='worldsign-v1.2.0';
const A=['./','./manifest.json','./assets/css/style.css','./assets/js/theme.js','./assets/js/app.js','./assets/js/safe-url.js','./assets/icon.svg'];
const MAX_CACHE_BYTES=2000000;
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok&&!r.redirected&&url.origin===self.location.origin&&!url.pathname.endsWith('/sw.js')){
      const copy=r.clone();
      copy.blob().then(body=>{
        if(body.size>MAX_CACHE_BYTES)return;
        const headers=new Headers();
        const type=r.headers.get('content-type');
        if(type) headers.set('content-type', type);
        return caches.open(C).then(cache=>cache.put(e.request,new Response(body,{status:r.status,statusText:r.statusText,headers})));
      }).catch(()=>{});
    }
    return r;
  }).catch(()=>caches.match(e.request).then(hit=>hit||Response.error())));
});
