/* Lulu와 영어 놀이 — 서비스 워커
   화면(HTML)은 항상 인터넷에서 새로 받고, 인터넷이 없을 때만 저장본을 씁니다. */
const VERSION='20261129-170804';
const CACHE='lulu-'+VERSION;
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.pathname.endsWith('version.json'))return; // 항상 네트워크
  if(req.mode==='navigate'||url.origin===location.origin){
    const fresh=req.mode==='navigate'?fetch(req.url,{cache:'no-store',credentials:'same-origin'}):fetch(req,{cache:'no-store'});
    e.respondWith(fresh.then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{})}return res})
      .catch(()=>caches.match(req,{ignoreSearch:true}).then(m=>m||caches.match('index.html')).then(m=>m||fetch(req))));
    return;
  }
  // 글꼴 등 외부 파일: 저장본 먼저, 뒤에서 갱신
  e.respondWith(caches.match(req).then(m=>{const net=fetch(req).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return res}).catch(()=>m);return m||net}));
});
