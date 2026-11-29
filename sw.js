/* Lulu와 영어 놀이 — 서비스 워커 (단순 버전)
   화면 요청을 가로채지 않습니다. 앱은 항상 인터넷에서 바로 열리고,
   새 버전 확인은 페이지가 version.json 으로 직접 합니다.
   예전 버전이 남긴 저장본은 모두 지웁니다. */
const VERSION='20261129-171235';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
