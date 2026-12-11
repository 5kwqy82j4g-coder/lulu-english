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
 if(o&&o.plant&&typeof o.plant==='object'&&Number.isInteger(o.plant.n)&&o.plant.n>=0&&o.plant.n<10000&&typeof o.plant.d==='string'&&/^\d{4}-\d\d-\d\d$/.test(o.plant.d))out.plant={n:o.plant.n,d:o.plant.d};
 if(o&&o.luluLook&&typeof o.luluLook==='object'){const m={};if(has(LOUT,o.luluLook.out))m.out=o.luluLook.out;if(has(LHAT,o.luluLook.hat))m.hat=o.luluLook.hat;out.luluLook=m}
 if(o&&o.myroom&&typeof o.myroom==='object'){const m={},it=o.myroom.items;if(it&&typeof it==='object'){m.items={};for(const k of Object.keys(it)){const v=it[k];if(MROOMKEYS.has(k)&&Array.isArray(v)&&v.length===2&&v.every(n=>typeof n==='number'&&isFinite(n)))m.items[k]=[Math.max(20,Math.min(380,v[0])),Math.max(30,Math.min(258,v[1]))]}}if(has(WALLS,o.myroom.wall))m.wall=o.myroom.wall;if(has(FLOORS,o.myroom.floor))m.floor=o.myroom.floor;out.myroom=m}
 if(o&&o.school&&typeof o.school==='object'&&Number.isInteger(o.school.n)&&o.school.n>=0&&o.school.n<100000){out.school={n:o.school.n};if(typeof o.school.d==='string'&&/^\d{4}-\d\d-\d\d$/.test(o.school.d))out.school.d=o.school.d;if(Number.isInteger(o.school.c)&&o.school.c>=0&&o.school.c<100)out.school.c=o.school.c}
 if(o&&has(WALLS,o.wall))out.wall=o.wall;if(o&&has(FLOORS,o.floor))out.floor=o.floor;
 if(o&&o.photo&&typeof o.photo==='object'){const P=o.photo,p={};
  if(P.firstByDay&&typeof P.firstByDay==='object'){p.firstByDay={};for(const k of Object.keys(P.firstByDay))if(/^\d{4}-\d\d-\d\d$/.test(k)&&P.firstByDay[k]===true)p.firstByDay[k]=true}
  if(Number.isInteger(P.books)&&P.books>=0&&P.books<100000)p.books=P.books;
  if(P.voiced&&typeof P.voiced==='object'){p.voiced={};for(const k of Object.keys(P.voiced))if(/^[a-z0-9]{1,24}_\d{1,2}$/.test(k)&&P.voiced[k]===true)p.voiced[k]=true}
  /* 2차: 사진 미션(날짜별 별 받은 미션, 하루 3개까지) · 그림일기(쓴 날) */
  if(P.mission&&typeof P.mission==='object'){p.mission={};for(const k of Object.keys(P.mission)){const v=P.mission[k];if(/^\d{4}-\d\d-\d\d$/.test(k)&&Array.isArray(v)){const a=[...new Set(v.filter(x=>MISSIONIDS.includes(x)))].slice(0,3);if(a.length)p.mission[k]=a}}}
  if(P.diary&&typeof P.diary==='object'){p.diary={};for(const k of Object.keys(P.diary))if(/^\d{4}-\d\d-\d\d$/.test(k)&&P.diary[k]===true)p.diary[k]=true}
  out.photo=p}
 if(o&&o.game&&typeof o.game==='object')out.game=cleanGame(o.game);
 return out}
/* 무한 계단 게임 기록(docs/GAME.md 6장). 티켓 수는 저장하지 않고 그날 미션·플레이 수로 계산 */
const SHOPIDS=new Set(OUTFIT.map(o=>o[0]).concat(STKPACK.map(p=>p[0])));
const MAXPLAYS=[0,10,20,30,99]; // 99 = 무제한
const TICKET_PLAYS=10; // 티켓 1장 = 10판 (하루 최대 3장 = 30판)
function cleanGame(G){G=G||{};const g={};const n=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
 g.coins=n(G.coins,1e7)?G.coins:0;g.best=n(G.best,1e6)?G.best:0;g.pieces=n(G.pieces,2)?G.pieces:0;
 /* 내 기록 Top 5: [계단 수, 날짜, 판 번호(시작 시각 ms)] */
 g.top=Array.isArray(G.top)?G.top.filter(t=>Array.isArray(t)&&n(t[0],1e6)&&t[0]>0&&typeof t[1]==='string'&&/^\d{4}-\d\d-\d\d$/.test(t[1])&&n(t[2],1e15)).sort((a,b)=>b[0]-a[0]).slice(0,5):[];
 const dm=(o,max)=>{const r={};if(o&&typeof o==='object')for(const k of Object.keys(o))if(/^\d{4}-\d\d-\d\d$/.test(k)&&n(o[k],max))r[k]=o[k];return r};
 g.plays=dm(G.plays,999);g.bestBy=dm(G.bestBy,1e6);
 if(!g.top.length)g.top=Object.entries(g.bestBy).filter(e=>e[1]>0).map(([d,v])=>[v,d,Date.parse(d)||0]).sort((a,b)=>b[0]-a[0]).slice(0,5); // 예전 기록은 날짜별 최고로 채움
 g.miss={};if(G.miss&&typeof G.miss==='object')for(const k of Object.keys(G.miss))if(has(WD,k)&&Number.isInteger(G.miss[k])&&G.miss[k]>0)g.miss[k]=Math.min(30,G.miss[k]);
 g.owned=Array.isArray(G.owned)?[...new Set(G.owned.filter(x=>typeof x==='string'&&SHOPIDS.has(x)))]:[];
 g.equip={me:{},lulu:{}};if(G.equip&&typeof G.equip==='object')for(const w of ['me','lulu']){const e=G.equip[w];if(e&&typeof e==='object')for(const sl of ['head','eyes','back']){const o=OUTFIT.find(x=>x[0]===e[sl]);if(o&&o[1]===sl)g.equip[w][sl]=o[0]}}
 const S=(G.settings&&typeof G.settings==='object')?G.settings:{};g.settings={maxPlays:MAXPLAYS.includes(S.maxPlays)?S.maxPlays:30,tickets:S.tickets!==false};
 return g}
function gameState(){return state.game||(state.game=cleanGame({}))}
/* 오늘 게임 티켓: 미션 3개 → 1장, 7개 모두 → 1장 더, 오늘의 한마디 확인 → 1장 더. 1장 = 10판(TICKET_PLAYS). 부모님 설정 최대 판 수로 제한 */
function gameInfo(){const g=state.game||cleanGame({}),S=g.settings;const done=(state.days[TODAY]||[]).length,fam=!!(state.fam&&state.fam[TODAY]);
 const tickets=(done>=3?1:0)+(done>=MISSIONS.length?1:0)+(fam?1:0);const played=g.plays[TODAY]||0;
 const max=S.maxPlays===99?Infinity:S.maxPlays;const allowed=Math.min(S.tickets?tickets*TICKET_PLAYS:Infinity,max);
 return {tickets,done,fam,played,allowed,max,ticketsOn:S.tickets,left:TEST?Infinity:Math.max(0,allowed-played)}}
function merge(o){const r=clean(o);for(const k of Object.keys(r.days)){state.days[k]=[...new Set([...(state.days[k]||[]),...r.days[k]])]}
 if(r.start&&(!state.start||r.start<state.start))state.start=r.start;

 if(r.lastBackup&&(!state.lastBackup||r.lastBackup>state.lastBackup))state.lastBackup=r.lastBackup;
 if(r.voice){state.voice=state.voice||{};for(const k of Object.keys(r.voice))state.voice[k]=Math.max(state.voice[k]||0,r.voice[k])}if(r.fam)state.fam=Object.assign({},state.fam||{},r.fam);
 if(r.lulu&&!state.lulu)state.lulu=r.lulu;if(r.mepos&&!state.mepos)state.mepos=r.mepos;if(r.me&&!state.me)state.me=r.me;
 if(r.plant&&(!state.plant||r.plant.n>state.plant.n))state.plant=r.plant;if(r.luluLook&&!state.luluLook)state.luluLook=r.luluLook;
 if(r.myroom){const m=state.myroom||{};state.myroom={items:Object.assign({},r.myroom.items||{},m.items||{})};const w=m.wall||r.myroom.wall,f=m.floor||r.myroom.floor;if(w)state.myroom.wall=w;if(f)state.myroom.floor=f}
 if(r.school&&(!state.school||r.school.n>state.school.n))state.school=r.school;
 if(r.room)state.room=Object.assign({},r.room,state.room||{});if(r.wall&&!state.wall)state.wall=r.wall;if(r.floor&&!state.floor)state.floor=r.floor;
 if(r.photo){const P=state.photo=state.photo||{};if(r.photo.firstByDay)P.firstByDay=Object.assign({},P.firstByDay||{},r.photo.firstByDay);if(r.photo.voiced)P.voiced=Object.assign({},P.voiced||{},r.photo.voiced);if(r.photo.books!=null)P.books=Math.max(P.books||0,r.photo.books)
  if(r.photo.diary)P.diary=Object.assign({},P.diary||{},r.photo.diary);
  if(r.photo.mission){P.mission=Object.assign({},P.mission||{});for(const k of Object.keys(r.photo.mission))P.mission[k]=[...new Set((P.mission[k]||[]).concat(r.photo.mission[k]))].slice(0,3)}}
 if(r.game){const had=!!state.game,g=gameState(),q=r.game;g.coins=Math.max(g.coins,q.coins);g.best=Math.max(g.best,q.best);g.pieces=Math.max(g.pieces,q.pieces);
  {const m=new Map();for(const t of g.top.concat(q.top)){const o=m.get(t[2]);if(!o||t[0]>o[0])m.set(t[2],t)}g.top=[...m.values()].sort((a,b)=>b[0]-a[0]).slice(0,5)}
  for(const f of ['plays','bestBy','miss'])for(const k of Object.keys(q[f]))g[f][k]=Math.max(g[f][k]||0,q[f][k]);
  g.owned=[...new Set(g.owned.concat(q.owned))];for(const w of ['me','lulu'])if(!Object.keys(g.equip[w]).length)g.equip[w]=q.equip[w];if(!had)g.settings=q.settings}
 return Object.keys(r.days).length}
let idbP=null;
function idb(){return idbP||(idbP=new Promise(res=>{try{const r=indexedDB.open('lulu',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}}))}
async function idbGet(){const d=await idb();if(!d)return null;return new Promise(res=>{try{const q=d.transaction('kv').objectStore('kv').get('progress');q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(e){res(null)}})}
async function idbSet(v){const d=await idb();if(!d)return;try{d.transaction('kv','readwrite').objectStore('kv').put(v,'progress')}catch(e){}}
try{const s=localStorage.getItem('lulu-progress');if(s)state=clean(JSON.parse(s))}catch(e){}
if(!state.start)state.start=TODAY;
let TEST=null;try{if(sessionStorage.getItem('lulu-test')==='1')TEST={day:null}}catch(e){}
if(Number.isInteger(state.week)){const d=new Date(TODAY+'T00:00');d.setDate(d.getDate()-7*state.week);state.start=key(d);delete state.week}
/* 포토 스튜디오 별 (모은 별 total 에 더함): 하루 첫 작품 1개 + 사진 미션(하루 3개까지) + 그림일기 쓴 날 1개 */
function photoStars(){const P=state.photo||{};return Object.keys(P.firstByDay||{}).length+Object.values(P.mission||{}).reduce((a,v)=>a+v.length,0)+Object.keys(P.diary||{}).length}
/* 목소리 별 더하기(화면 공통 부분만. 배지·방 물건 안내는 화면이 함) */
function addVoiceRaw(n){state.voice=state.voice||{};state.voice[TODAY]=(state.voice[TODAY]||0)+n;save()}
function dayNum(k){return Math.round((Date.parse(k)-Date.parse(state.start))/864e5)}
function save(){if(TEST)return;const j=JSON.stringify(state);try{localStorage.setItem('lulu-progress',j)}catch(e){}idbSet(JSON.parse(j));
 if(!ref)return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>{Promise.resolve(ref.set(state)).catch(()=>{})},600)}
const code=()=>'LULU1.'+btoa(JSON.stringify({days:state.days,start:state.start,room:state.room,wall:state.wall,floor:state.floor,voice:state.voice,fam:state.fam,me:state.me,photo:state.photo,game:state.game,plant:state.plant,luluLook:state.luluLook,myroom:state.myroom,school:state.school}));
/* 이중 저장(IndexedDB) 에서 되살리기: 화면은 stateReady.then(바뀜=>…) 으로 다시 그림 */
const stateReady=(async()=>{try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist()}catch(e){}
 const v=await idbGet();let ch=false;if(v){merge(v);ch=true}save();return ch})();
