/* 고양이 체크리스트 — 이 폴더(checklist/)만 맡는 서비스 워커.
   항상 인터넷의 최신 파일을 먼저 받고(3초 안에 안 오면 저장본), 인터넷이 없을 때만 저장본으로 엽니다.
   알림을 눌렀을 때 앱을 다시 엽니다. Lulu 앱(상위 폴더)에는 손대지 않습니다. */
const CACHE='cat-checklist-1';
const CORE=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('cat-checklist-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const scope=new URL('./',self.location).href;
const fonts=u=>u.startsWith('https://fonts.googleapis.com/')||u.startsWith('https://fonts.gstatic.com/');
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=r.url;
  if(!(u.startsWith(scope)||fonts(u)))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone()).catch(()=>{});return res});
    net.catch(()=>{});
    const timeout=new Promise(ok=>setTimeout(ok,3000,null));
    try{const res=await Promise.race([net,timeout]);if(res)return res}catch(err){}
    const hit=await c.match(r,{ignoreSearch:r.mode==='navigate'})||(r.mode==='navigate'?await c.match('index.html'):null);
    return hit||net;
  })());
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    const w=cs.find(c=>c.url.startsWith(scope));
    return w?w.focus():self.clients.openWindow('./');
  }));
});
