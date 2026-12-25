/* Lulu와 영어 놀이 — 서비스 워커는 더 이상 쓰지 않습니다.
   예전에 설치된 기기에서 이 파일이 받아지면 스스로 등록을 해제하고 저장본을 지웁니다. */
const VERSION='20261225-212019';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>!k.startsWith('cat-checklist-')).map(k=>caches.delete(k)))).then(()=>self.registration.unregister()))});
