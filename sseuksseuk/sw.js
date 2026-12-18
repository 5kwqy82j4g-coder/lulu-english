/* 쓱쓱 영어 미술관 — 이 폴더(sseuksseuk/)만 맡는 서비스 워커.
   항상 인터넷의 최신 파일을 먼저 받고(3초 안에 안 오면 저장본), 인터넷이 없을 때만 저장본으로 엽니다.
   Lulu 앱(상위 폴더)과 다른 앱의 저장본에는 손대지 않습니다. */
const CACHE='sseuksseuk-3';
const CORE=['./','index.html','style.css','data.js','app.js','manifest.webmanifest','img/icon-192.png','img/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sseuksseuk-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const scope=new URL('./',self.location).href;
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  if(!r.url.startsWith(scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone()).catch(()=>{});return res});
    net.catch(()=>{});
    const timeout=new Promise(ok=>setTimeout(ok,3000,null));
    try{const res=await Promise.race([net,timeout]);if(res)return res}catch(err){}
    const hit=await c.match(r,{ignoreSearch:r.mode==='navigate'})||(r.mode==='navigate'?await c.match('index.html'):null);
    return hit||net;
  })());
});
