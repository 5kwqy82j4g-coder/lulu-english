/* Lulu와 영어 놀이 — 사진·그림책 저장소 (공용 파일: photo.html·index.html. 모듈 아님, 전역)
   IndexedDB 'lulu-photo' 에 태블릿 안에만 저장한다(서버·저장소로 보내지 않음).
   photos: {id, created, w, h, jpeg: Blob, thumb: Blob, stickers:[{kind, key, x, y, s, r}]}  (좌표·크기는 사진 너비 대비 0~1)
   books : {id, created, title, pages:[{photoId, tpl, slot}], rec:{[페이지 번호]: Blob}}
   diary : {id: 날짜(YYYY-MM-DD), created, photoId, tpl, slot, rec: Blob|null}  (그림일기, 하루 한 장 — DB 버전 2에서 추가)
   photos 에는 사진 미션으로 찍은 경우 mission: 미션 id 가 더 붙는다.
   체험 모드(TEST)에서는 메모리에만 두고 저장하지 않는다(그때도 기존 사진은 읽기만 함). */
const PHOTO_LIMIT=200;
const PDB=(()=>{
 let dbP=null;const mem={photos:new Map(),books:new Map(),diary:new Map(),gone:new Set()};
 const open=()=>dbP||(dbP=new Promise(res=>{try{const r=indexedDB.open('lulu-photo',2);
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('photos'))d.createObjectStore('photos',{keyPath:'id'});if(!d.objectStoreNames.contains('books'))d.createObjectStore('books',{keyPath:'id'});if(!d.objectStoreNames.contains('diary'))d.createObjectStore('diary',{keyPath:'id'})};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{try{d.close()}catch(e){}dbP=null};res(d)};r.onerror=()=>res(null);r.onblocked=()=>setTimeout(()=>res(null),4000)}catch(e){res(null)}}));
 const req=(store,mode,fn)=>open().then(d=>d?new Promise(res=>{try{const tx=d.transaction(store,mode),q=fn(tx.objectStore(store));
  tx.oncomplete=()=>res(q?q.result:true);tx.onerror=tx.onabort=()=>res(null)}catch(e){res(null)}}):null);
 const id=()=>(Date.now().toString(36)+Math.random().toString(36).slice(2,6)).slice(0,14);
 return {
  id,
  /* 전체 목록(새것 먼저) */
  async all(store){let a=(await req(store,'readonly',s=>s.getAll()))||[];
   if(TEST){a=a.filter(x=>!mem.gone.has(x.id)&&!mem[store].has(x.id)).concat([...mem[store].values()])}
   return a.sort((x,y)=>y.created-x.created)},
  async get(store,k){if(TEST){if(mem.gone.has(k))return null;if(mem[store].has(k))return mem[store].get(k)}return (await req(store,'readonly',s=>s.get(k)))||null},
  async put(store,v){if(TEST){mem.gone.delete(v.id);mem[store].set(v.id,v);return true}return req(store,'readwrite',s=>s.put(v))},
  async del(store,k){if(TEST){mem[store].delete(k);mem.gone.add(k);return true}return req(store,'readwrite',s=>s.delete(k))},
  /* 루루의 방 액자용: 가장 최근 책의 표지(첫 장 사진 미리보기) */
  async latestCover(){const bs=await this.all('books');for(const b of bs){const p=b.pages&&b.pages[0]&&await this.get('photos',b.pages[0].photoId);if(p&&p.thumb)return {book:b,thumb:p.thumb}}return null}
 }})();
