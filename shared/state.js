/* Lulu와 영어 놀이 — 기록: lulu-progress 읽기/쓰기, 백업 코드, 아이 이름 (공용 파일: index.html·photo.html·game.html 이 함께 씀. 모듈 아님, 전역) */
let kidName='';try{kidName=(localStorage.getItem('lulu-name')||'').trim().slice(0,8)}catch(e){}
const KID={};
function setKid(n){kidName=n;const last=n?n.charCodeAt(n.length-1):0;const bat=last>=0xAC00&&last<=0xD7A3&&(last-0xAC00)%28!==0;
 const call=n?(bat?n+'이':n):'';KID.turn=n?call+' 차례!':'내 차례!';KID.ga=n?call+'가':'내가';KID.teacher=n?`고마워요, ${n} 선생님!`:'고마워요, 선생님!';KID.subj=n?call+'가':'친구가';KID.me=n?call:'나';
 const t=n?`${call}를 위한 Lulu와 영어 놀이`:'Lulu와 영어 놀이';document.title=t;const h=document.getElementById('appTitle');if(h)h.textContent=t}
setKid(kidName);
const $=id=>document.getElementById(id);
const key=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const TODAY=key(new Date());
const VALID=new Set(MISSIONS.map(m=>m.id));
let state={days:{}};let ref=null;let saveTimer=null;

function clean(o){const out={days:{}};if(o&&o.days&&typeof o.days==='object'){for(const k of Object.keys(o.days)){if(/^\d{4}-\d\d-\d\d$/.test(k)&&Array.isArray(o.days[k]))out.days[k]=o.days[k].filter(x=>VALID.has(x))}}
 if(o&&typeof o.start==='string'&&/^\d{4}-\d\d-\d\d$/.test(o.start))out.start=o.start;
 if(o&&Number.isInteger(o.week)&&o.week>=0&&o.week<4)out.week=o.week;
 if(o&&typeof o.lastBackup==='string'&&/^\d{4}-\d\d-\d\d$/.test(o.lastBackup))out.lastBackup=o.lastBackup;
 if(o&&o.room&&typeof o.room==='object'){out.room={};for(const k of Object.keys(o.room)){const v=o.room[k];if(ROOMKEYS.has(k)&&Array.isArray(v)&&v.length===2&&v.every(n=>typeof n==='number'&&isFinite(n)))out.room[k]=[Math.max(20,Math.min(380,v[0])),Math.max(30,Math.min(258,v[1]))]}}
 if(o&&o.voice&&typeof o.voice==='object'){out.voice={};for(const k of Object.keys(o.voice)){const v=o.voice[k];if(/^\d{4}-\d\d-\d\d$/.test(k)&&Number.isInteger(v)&&v>=0&&v<1000)out.voice[k]=v}}
 if(o&&o.fam&&typeof o.fam==='object'){out.fam={};for(const k of Object.keys(o.fam))if(/^\d{4}-\d\d-\d\d$/.test(k)&&o.fam[k]===true)out.fam[k]=true}
 if(o&&o.me&&typeof o.me==='object'){const m={};if(has(MEGL,o.me.glasses))m.glasses=o.me.glasses;if(has(MEOUT,o.me.outfit))m.outfit=o.me.outfit;if(has(MEHAIR,o.me.hair))m.hair=o.me.hair;out.me=m}
 if(o&&Array.isArray(o.mepos)&&o.mepos.length===2&&o.mepos.every(n=>typeof n==='number'&&isFinite(n)))out.mepos=[Math.max(24,Math.min(376,o.mepos[0])),Math.max(178,Math.min(256,o.mepos[1]))];
 if(o&&Array.isArray(o.lulu)&&o.lulu.length===2&&o.lulu.every(n=>typeof n==='number'&&isFinite(n)))out.lulu=[Math.max(24,Math.min(376,o.lulu[0])),Math.max(178,Math.min(256,o.lulu[1]))];
 if(o&&has(WALLS,o.wall))out.wall=o.wall;if(o&&has(FLOORS,o.floor))out.floor=o.floor;
 if(o&&o.photo&&typeof o.photo==='object'){const P=o.photo,p={};
  if(P.firstByDay&&typeof P.firstByDay==='object'){p.firstByDay={};for(const k of Object.keys(P.firstByDay))if(/^\d{4}-\d\d-\d\d$/.test(k)&&P.firstByDay[k]===true)p.firstByDay[k]=true}
  if(Number.isInteger(P.books)&&P.books>=0&&P.books<100000)p.books=P.books;
  if(P.voiced&&typeof P.voiced==='object'){p.voiced={};for(const k of Object.keys(P.voiced))if(/^[a-z0-9]{1,24}_\d{1,2}$/.test(k)&&P.voiced[k]===true)p.voiced[k]=true}
  out.photo=p}
 return out}
function merge(o){const r=clean(o);for(const k of Object.keys(r.days)){state.days[k]=[...new Set([...(state.days[k]||[]),...r.days[k]])]}
 if(r.start&&(!state.start||r.start<state.start))state.start=r.start;

 if(r.lastBackup&&(!state.lastBackup||r.lastBackup>state.lastBackup))state.lastBackup=r.lastBackup;
 if(r.voice){state.voice=state.voice||{};for(const k of Object.keys(r.voice))state.voice[k]=Math.max(state.voice[k]||0,r.voice[k])}if(r.fam)state.fam=Object.assign({},state.fam||{},r.fam);
 if(r.lulu&&!state.lulu)state.lulu=r.lulu;if(r.mepos&&!state.mepos)state.mepos=r.mepos;if(r.me&&!state.me)state.me=r.me;
 if(r.room)state.room=Object.assign({},r.room,state.room||{});if(r.wall&&!state.wall)state.wall=r.wall;if(r.floor&&!state.floor)state.floor=r.floor;
 if(r.photo){const P=state.photo=state.photo||{};if(r.photo.firstByDay)P.firstByDay=Object.assign({},P.firstByDay||{},r.photo.firstByDay);if(r.photo.voiced)P.voiced=Object.assign({},P.voiced||{},r.photo.voiced);if(r.photo.books!=null)P.books=Math.max(P.books||0,r.photo.books)}
 return Object.keys(r.days).length}
let idbP=null;
function idb(){return idbP||(idbP=new Promise(res=>{try{const r=indexedDB.open('lulu',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}}))}
async function idbGet(){const d=await idb();if(!d)return null;return new Promise(res=>{try{const q=d.transaction('kv').objectStore('kv').get('progress');q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(e){res(null)}})}
async function idbSet(v){const d=await idb();if(!d)return;try{d.transaction('kv','readwrite').objectStore('kv').put(v,'progress')}catch(e){}}
try{const s=localStorage.getItem('lulu-progress');if(s)state=clean(JSON.parse(s))}catch(e){}
if(!state.start)state.start=TODAY;
let TEST=null;try{if(sessionStorage.getItem('lulu-test')==='1')TEST={day:null}}catch(e){}
if(Number.isInteger(state.week)){const d=new Date(TODAY+'T00:00');d.setDate(d.getDate()-7*state.week);state.start=key(d);delete state.week}
/* 포토 스튜디오 별: 하루 첫 작품마다 별 1개 (모은 별 total 에 더함) */
function photoStars(){return Object.keys((state.photo&&state.photo.firstByDay)||{}).length}
/* 목소리 별 더하기(화면 공통 부분만. 배지·방 물건 안내는 화면이 함) */
function addVoiceRaw(n){state.voice=state.voice||{};state.voice[TODAY]=(state.voice[TODAY]||0)+n;save()}
function dayNum(k){return Math.round((Date.parse(k)-Date.parse(state.start))/864e5)}
function save(){if(TEST)return;const j=JSON.stringify(state);try{localStorage.setItem('lulu-progress',j)}catch(e){}idbSet(JSON.parse(j));
 if(!ref)return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>{Promise.resolve(ref.set(state)).catch(()=>{})},600)}
const code=()=>'LULU1.'+btoa(JSON.stringify({days:state.days,start:state.start,room:state.room,wall:state.wall,floor:state.floor,voice:state.voice,fam:state.fam,me:state.me,photo:state.photo}));
/* 이중 저장(IndexedDB) 에서 되살리기: 화면은 stateReady.then(바뀜=>…) 으로 다시 그림 */
const stateReady=(async()=>{try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist()}catch(e){}
 const v=await idbGet();let ch=false;if(v){merge(v);ch=true}save();return ch})();
