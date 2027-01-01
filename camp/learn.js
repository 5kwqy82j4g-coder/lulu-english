/* 루루 캠프 — 8탄 배움 놀이의 데이터와 작은 창 (docs/CAMP.md 31장)
   📖 이야기 그림책 · 📔 캠프 일기 · 👕 꾸미기 옷장 · 😊 인사·춤 · 🧱 블록 쌓기 · 🤝 둘이 함께 배열 · 📮 부탁 쪽지 · 🙈 숨바꼭질 · 🎤 말하기 설정 · 📚 책장.
   세계 계산은 game.js(방을 만든 쪽)가 하고, 여기는 데이터와 내 화면의 창만. 누른 것은 send 로 넘겨요.
   일기·옷장·그림책 읽은 기록은 이 태블릿에만(lulu-camp-diary·lulu-camp-look·lulu-camp-read). */
const CAMPL=(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const say=s=>{try{CAMPW.speak(s)}catch(e){}};
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const TQ=new URLSearchParams(location.search).has('test');

/* ---------- 📖 이야기 그림책: 장마다 하나. p=쪽 [그림, 영어, 한국어], b=배열하는 쪽, q=고르기, c=[A,B] 끝 ---------- */
const STORIES={
 1:{t:'🌲 숲속 작은 친구',p:[['🏕️🌲','Lulu and her friends make a camp.','루루와 친구들이 캠프를 만들어요.'],['🌙🔥','At night, they sit by the fire.','밤에 모닥불 옆에 앉아요.'],['🌳👀','Look! Something is behind the tree.','봐요! 나무 뒤에 뭔가 있어요.']],
  b:['🐾','It is a little friend.','작은 친구예요.'],q:['Who is it?','누구일까요?'],
  c:[['🐶','It is a puppy!','The puppy stays at our camp.','강아지가 캠프에 살아요 · 아침마다 🪵 나무 +2'],['🐱','It is a kitten!','The kitten stays at our camp.','고양이가 캠프에 살아요 · 아침마다 🍓 딸기 +2']]},
 2:{t:'🏔️ 눈 산의 선물',p:[['🏔️❄️','It is very cold on the snow mountain.','눈 산은 아주 추워요.'],['🥶🧣','Lulu puts on a warm hat.','루루가 따뜻한 모자를 써요.'],['❄️🤔','What can we make with the snow?','눈으로 무엇을 만들까요?']],
  b:['⛏️❄️',"Let's make something big!",'큰 것을 만들어 봐요!'],q:['What do we make?','무엇을 만들까요?'],
  c:[['⛄','A big snowman!','Now our camp has a snowman.','캠프에 눈사람 · 밤에 가까이 온 몬스터가 느려져요'],['🛖','A snow house!','Now our camp has a snow house.','캠프에 눈 집 · 옆에 있으면 하트가 천천히 차요']]},
 3:{t:'🌙 졸린 달님',p:[['🌙✨','The moon is very bright tonight.','오늘 밤 달이 아주 밝아요.'],['😴🌙','But the moon looks sleepy.','그런데 달이 졸려 보여요.'],['🐇🌙','A rabbit says the moon wants to rest.','토끼가 달이 쉬고 싶대요.']],
  b:['🛏️🌙','Where can the moon sleep?','달은 어디서 잘까요?'],q:['Where does the moon go?','달은 어디로 갈까요?'],
  c:[['☁️','Up in the clouds!','Good night, moon! You light our camp.','달이 구름 위에서 캠프를 비춰요 · 모닥불 빛이 넓어져요'],['🌊','In the cool lake!','Good night, moon! The lake is shining.','달이 호수에서 쉬어요 · 🔦 손전등이 오래가요']]}};
const READKEY='lulu-camp-read';
function readGet(){const a=LS.get(READKEY,[]);return Array.isArray(a)?a:[]}
/* ctx: {ch, choice:'a'|'b'|'', pick(c), done()} */
let bk=null;
function openStory(ctx){const S=STORIES[ctx.ch];if(!S)return;bk={...ctx,i:0,ok:false};drawStory();$('bookM').hidden=false}
function storyPages(S){return [...S.p.map(p=>({k:'p',e:p[0],en:p[1],ko:p[2]})),{k:'b',e:S.b[0],en:S.b[1],ko:S.b[2]},{k:'q'},{k:'c'}]}
function drawStory(){const S=STORIES[bk.ch],P=storyPages(S),pg=P[bk.i],box=$('bookM').querySelector('.pbox');const last=bk.i>=P.length-1;
 const nav=`<div class="row bknav"><button type="button" class="btn alt" id="bkPrev"${bk.i?'':' disabled'}>◀</button><span class="bkn">${bk.i+1} / ${P.length}</span><button type="button" class="btn mint" id="bkNext"${pg.k==='b'&&!bk.ok||pg.k==='q'&&!bk.choice||last?' disabled':''}>▶</button></div>`;
 let body='';
 if(pg.k==='p')body=`<div class="bkpic">${pg.e}</div><button type="button" class="bksay en">🔊 ${esc(pg.en)}</button><div class="bkko">${esc(pg.ko)}</div>`;
 else if(pg.k==='b')body=bk.ok?`<div class="bkpic">${pg.e}</div><button type="button" class="bksay en">🔊 ${esc(pg.en)}</button><div class="bkko">${esc(pg.ko)}</div>`:`<div class="bkbuild"></div>`;
 else if(pg.k==='q')body=`<button type="button" class="bksay en">🔊 ${esc(S.q[0])}</button><div class="bkko">${esc(S.q[1])}</div><div class="bkq">${S.c.map((c,i)=>{const k=i?'b':'a';return `<button type="button" class="bkc${bk.choice===k?' on':''}${bk.choice&&bk.choice!==k?' no':''}" data-c="${k}"${bk.choice?' disabled':''}><span>${c[0]}</span><b class="en">${esc(c[1])}</b></button>`}).join('')}</div>${bk.choice?'':'<p class="ph">골라 주면 캠프가 바뀌어요 · 둘이 하면 먼저 고른 쪽으로</p>'}`;
 else{const c=S.c[bk.choice==='b'?1:0];body=`<div class="bkpic">${c[0]}🏕️</div><button type="button" class="bksay en">🔊 ${esc(c[2])}</button><div class="bkko">${esc(c[3])}</div><div class="row"><button type="button" class="btn" id="bkEnd">📖 다 읽었어요</button></div>`}
 box.innerHTML=`<h2>📖 ${esc(S.t)}</h2>${body}${nav}<button type="button" class="x" id="bkX">닫기</button>`;
 const sb=box.querySelector('.bksay');if(sb){const t=sb.textContent.replace(/^🔊 /,'');sb.onclick=()=>say(t);setTimeout(()=>say(t),200)}
 if(pg.k==='b'&&!bk.ok)CAMPW.buildUI(box.querySelector('.bkbuild'),{line:pg.en,e:pg.e,audio:'auto',lead:'<div class="qq">다음 문장을 만들어 이야기를 이어요</div>',tail:`<div class="bkko">${esc(pg.ko)}</div>`},()=>{bk.ok=true;try{chime(false)}catch(e){}setTimeout(()=>{if(bk)drawStory()},700)});
 box.querySelectorAll('.bkc').forEach(b=>b.onclick=()=>{if(bk.choice)return;bk.choice=b.dataset.c;try{bk.pick(bk.choice)}catch(e){}say(S.c[bk.choice==='b'?1:0][1]);setTimeout(()=>{if(bk){bk.i++;drawStory()}},900)});
 $('bkPrev').onclick=()=>{if(bk.i>0){bk.i--;drawStory()}};$('bkNext').onclick=()=>{if(bk.i<P.length-1){bk.i++;drawStory()}};
 $('bkX').onclick=closeStory;const be=$('bkEnd');if(be)be.onclick=()=>{const r=readGet();if(!r.includes(bk.ch))LS.set(READKEY,[...r,bk.ch]);try{bk.done&&bk.done()}catch(e){}closeStory()}}
function closeStory(){bk=null;$('bookM').hidden=true;$('bookM').querySelector('.pbox').innerHTML=''}
/* 둘이 할 때 친구가 먼저 골랐으면 내 그림책도 그 답으로 */
function storySync(ch,c){if(bk&&bk.ch===ch&&c&&!bk.choice){bk.choice=c;drawStory()}}

/* ---------- 📔 캠프 일기: "Today I saw a ___." + "I feel ___." 를 조각으로 만들어 사진과 함께 모아요 ---------- */
const DIARYKEY='lulu-camp-diary';
/* 몬스터 → 일기 낱말 [영어, 그림] */
const SEEN={slime:['slime','🟢'],big:['slime','🟢'],wslime:['slime','🟡'],bat:['bat','🦇'],wolf:['wolf','🐺'],golem:['rock','🪨'],ghost:['ghost','👻'],bee:['bee','🐝'],mole:['mole','🐹'],moth:['butterfly','🦋'],snail:['snail','🐌'],
 hopper:['frog','🐸'],turtle:['turtle','🐢'],snowkid:['snowman','⛄'],raccoon:['raccoon','🦝'],balloon:['balloon','🎈'],cloud:['cloud','☁️'],shadow:['shadow','🌑'],bigshadow:['shadow','🌑'],shiny:['rabbit','🐇'],ram:['sheep','🐏'],spike:['hedgehog','🦔'],shroom:['mushroom','🍄'],mini:['mushroom','🍄']};
const DSAW=[...new Map(Object.values(SEEN).map(v=>[v[0],v])).values(),['star','⭐'],['fox','🦊']];
const FEELS=[['happy','😊'],['proud','😎'],['sleepy','😴'],['brave','🦸']];
const sawLine=w=>`Today I saw a ${w}.`,feelLine=f=>`I feel ${f}.`;
function diaryGet(){const a=LS.get(DIARYKEY,[]);return Array.isArray(a)?a.filter(o=>o&&typeof o.s1==='string'):[]}
/* ctx: {seen:[몬스터 키], night, canWrite, shot()→그림 주소, saved()} */
let dy=null;
function openDiary(ctx){dy={...ctx,st:ctx.canWrite?'w0':'list'};drawDiary();$('diaryM').hidden=false}
function closeDiary(){dy=null;$('diaryM').hidden=true;$('diaryM').querySelector('.pbox').innerHTML=''}
function drawDiary(){const box=$('diaryM').querySelector('.pbox'),E=diaryGet();let body='';
 if(dy.st==='list'){body=(dy.canWrite?'<div class="row"><button type="button" class="btn mint" id="dyNew">✏️ 오늘 일기 쓰기</button></div>':'<p class="ph">밤을 하나 버티면 다음 낮에 일기를 쓸 수 있어요</p>')+
  (E.length?`<div class="dylist">${E.slice().reverse().map((o,i)=>`<div class="dyp">${o.img?`<img src="${esc(o.img)}" alt="">`:'<div class="dyni">🏕️</div>'}<div><small>${esc(o.d||'')} · ${o.n|0}번째 밤</small><button type="button" class="dys en" data-i="${E.length-1-i}">🔊 ${esc(o.s1)} ${esc(o.s2||'')}</button></div></div>`).join('')}</div>`:'<p class="ph">아직 일기가 없어요</p>')}
 else if(dy.st==='w0'){const seen=[...new Set((dy.seen||[]).map(k=>SEEN[k]&&SEEN[k][0]).filter(Boolean))];const ws=shuf(seen).slice(0,3);for(const d of shuf(DSAW))if(ws.length<4&&!ws.includes(d[0]))ws.push(d[0]);
  body=`<div class="qq">어젯밤에 무엇을 봤나요?</div><div class="qq en frline">Today I saw a ＿＿.</div><div class="qopts">${ws.map(w=>{const d=DSAW.find(x=>x[0]===w);return `<button type="button" class="qo pic dyw" data-w="${esc(w)}"><span class="emo">${d?d[1]:'❓'}</span><span class="en qlab">${esc(w)}</span></button>`}).join('')}</div>`}
 else if(dy.st==='w1'){body='<div class="dybuild"></div>'}
 else if(dy.st==='w2'){body=`<div class="qq en frline">${esc(sawLine(dy.w))}</div><div class="qq">오늘 기분은 어때요?</div><div class="qopts">${FEELS.map(f=>`<button type="button" class="qo pic dyf" data-f="${f[0]}"><span class="emo">${f[1]}</span><span class="en qlab">${f[0]}</span></button>`).join('')}</div>`}
 else if(dy.st==='done'){const o=E[E.length-1];body=`<div class="dyp big">${o&&o.img?`<img src="${esc(o.img)}" alt="">`:'<div class="dyni">🏕️</div>'}<div><button type="button" class="dys en" data-i="${E.length-1}">🔊 ${esc(o?o.s1:'')} ${esc(o?o.s2:'')}</button></div></div><p class="ph">📔 일기장에 넣었어요!</p>`}
 box.innerHTML=`<h2>📔 캠프 일기 <small style="color:var(--soft)">(이 태블릿에 모여요)</small></h2>${body}<button type="button" class="x" id="dyX">${dy.st==='w0'||dy.st==='w1'||dy.st==='w2'?'다음에 쓸래요':'닫기'}</button>`;
 $('dyX').onclick=()=>{if(dy.st!=='list'&&dy.st!=='done'){dy.st='list';drawDiary()}else closeDiary()};
 const nw=$('dyNew');if(nw)nw.onclick=()=>{dy.st='w0';drawDiary()};
 box.querySelectorAll('.dys').forEach(b=>b.onclick=()=>{const o=E[+b.dataset.i];if(!o)return;say(o.s1);if(o.s2)setTimeout(()=>say(o.s2),1700)});
 box.querySelectorAll('.dyw').forEach(b=>b.onclick=()=>{dy.w=b.dataset.w;say(b.dataset.w);dy.st='w1';drawDiary()});
 if(dy.st==='w1'){const d=DSAW.find(x=>x[0]===dy.w);CAMPW.buildUI(box.querySelector('.dybuild'),{line:sawLine(dy.w),e:d?d[1]:'',audio:'auto',lead:'<div class="qq">낱말 조각으로 일기 첫 줄을 써요</div>'},()=>{setTimeout(()=>{if(dy){dy.st='w2';drawDiary()}},600)})}
 box.querySelectorAll('.dyf').forEach(b=>b.onclick=()=>{const f=b.dataset.f;let img='';try{img=dy.shot&&dy.shot()||''}catch(e){}
  const o={d:new Date().toISOString().slice(0,10),n:dy.night|0,s1:sawLine(dy.w),s2:feelLine(f),img};const A=diaryGet();A.push(o);LS.set(DIARYKEY,A.slice(-24));
  say(o.s1);setTimeout(()=>say(o.s2),1700);try{dy.saved&&dy.saved()}catch(e){}dy.canWrite=false;dy.st='done';drawDiary()})}

/* ---------- 👕 꾸미기 옷장: 스티커를 모으면 열려요(돈·뽑기 없음). [키, 그림(망토는 색), 필요한 스티커 수, 영어] ---------- */
const LOOK={hat:[['','🚫',0,''],['bow','🎀',2,'a bow'],['cap','🧢',4,'a cap'],['flower','🌸',6,'a flower'],['tophat','🎩',9,'a top hat'],['crown','👑',13,'a crown']],
 back:[['','🚫',0,''],['bag','🎒',3,'a backpack'],['balloon','🎈',7,'a balloon'],['wings','🦋',11,'butterfly wings'],['star','⭐',16,'a star']],
 cape:[['','🚫',0,''],['red','#ff5a6e',1,'a red cape'],['blue','#4d8bff',5,'a blue cape'],['yellow','#ffc93a',8,'a yellow cape'],['green','#3cc46a',12,'a green cape'],['purple','#a66cff',15,'a purple cape']]};
const LOOKS=[['hat','모자'],['back','등'],['cape','망토']];
const LOOKKEY='lulu-camp-look';
function lookFix(o){const r={hat:'',back:'',cape:''};if(o&&typeof o==='object')LOOKS.forEach(([k])=>{if(LOOK[k].some(i=>i[0]===o[k]))r[k]=o[k]});return r}
function lookGet(){return lookFix(LS.get(LOOKKEY,{}))}
const lookStr=o=>[o.hat||'',o.back||'',o.cape||''].join('|');
function lookParse(s){const a=String(s||'').split('|');return lookFix({hat:a[0],back:a[1],cape:a[2]})}
const lookItem=(k,id)=>LOOK[k].find(i=>i[0]===id)||LOOK[k][0];
/* ctx: {stk: 스티커 수, set(look)} */
function openLook(ctx){const box=$('lookM').querySelector('.pbox'),L=lookGet(),n=ctx.stk|0;
 box.innerHTML=`<h2>👕 꾸미기 옷장 <small style="color:var(--soft)">🏅 스티커 ${n}장 · 모으면 더 열려요</small></h2>`+LOOKS.map(([k,nm])=>`<div class="lkrow"><b>${nm}</b>${LOOK[k].map(i=>{const open=n>=i[2],on=L[k]===i[0];const ic=k==='cape'&&i[0]?`<i class="lkc" style="background:${i[1]}"></i>`:i[1];return `<button type="button" class="lki${on?' on':''}${open?'':' no'}" data-k="${k}" data-i="${i[0]}"${open?'':' disabled'}><span>${open?ic:'🔒'}</span><small>${open?(i[3]?esc(i[3]):'없음'):'🏅 '+i[2]}</small></button>`}).join('')}</div>`).join('')+'<p class="ph">친구 화면과 📸 사진에도 보여요</p><button type="button" class="x" id="lkX">닫기</button>';
 box.querySelectorAll('.lki').forEach(b=>b.onclick=()=>{const k=b.dataset.k,i=b.dataset.i,cur=lookGet();cur[k]=i;LS.set(LOOKKEY,cur);const it=lookItem(k,i);if(it[3])say(it[3]);try{ctx.set(cur)}catch(e){}openLook(ctx)});
 $('lkX').onclick=()=>{$('lookM').hidden=true};$('lookM').hidden=false}

/* ---------- 😊 인사·춤: 누르면 영어로 말하고 친구 화면에서도 움직여요. 둘이 같은 동작을 거의 같이 하면 💗 ---------- */
const EMOS=[['wave','👋','Hello!'],['dance','💃',"Let's dance!"],['clap','👏','Clap, clap!'],['jump','🤸','Jump, jump!'],['love','💖','I love camping!'],['bow','🙇','Thank you!']];
function emoMenu(onPick){const m=$('emoM');m.hidden=false;
 m.querySelector('.sring').innerHTML=EMOS.map(([k,e,s],i)=>{const a=-Math.PI/2+i*Math.PI*2/EMOS.length;return `<button type="button" class="sg" data-k="${k}" style="left:calc(50% + ${Math.cos(a)*130}px);top:calc(50% + ${Math.sin(a)*130}px)"><span>${e}</span><b class="en">${esc(s)}</b></button>`}).join('');
 m.querySelectorAll('.sg').forEach(b=>b.onclick=e=>{e.stopPropagation();m.hidden=true;onPick(b.dataset.k)});m.onclick=()=>m.hidden=true}

/* ---------- 🧱 블록 쌓기: 캠프 왼쪽 빈터(10×8칸)에 마음대로. 지우면 재료를 돌려받아요. 방을 만든 태블릿에 남아요(lulu-camp-blocks) ---------- */
const BW=10,BH=8,BC=30;
const BLK={w:['🪵','wood',{wood:2},'#b07a44','#8a5a2b'],s:['🪨','stone',{stone:2},'#b4b4bc','#86868f'],p:['🟫','plank',{plank:1},'#e0b070','#b8864a'],b:['🧱','brick',{brick:1},'#d0644e','#9a4433'],f:['🌷','flower',{berry:1},'',''],l:['🏮','lamp',{wood:1,stone:1},'','']};
const bbFix=s=>{s=String(s||'');let r='';for(let i=0;i<BW*BH;i++){const c=s[i];r+=BLK[c]?c:'.'}return r};
let lot=null;
/* ctx: {bb()→문자열, inv()→가진 것, put(i,v)} */
function openLot(ctx){lot={...ctx,sel:lot&&lot.sel||'w',key:''};drawLot();$('lotM').hidden=false;say(BLK[lot.sel][1])}
function closeLot(){lot=null;$('lotM').hidden=true}
function lotSync(){if(!lot||$('lotM').hidden)return;const k=lot.bb()+JSON.stringify(lot.inv());if(k!==lot.key)drawLot()}
const needS=n=>Object.keys(n).map(k=>({wood:'🪵',stone:'🪨',plank:'🟫',brick:'🧱',berry:'🍓'}[k]||k)+n[k]).join(' ');
function drawLot(){const bb=bbFix(lot.bb()),inv=lot.inv()||{},box=$('lotM').querySelector('.pbox');lot.key=bb+JSON.stringify(inv);
 const can=k=>k==='x'||Object.keys(BLK[k][2]).every(q=>(inv[q]|0)>=BLK[k][2][q]);
 box.innerHTML=`<h2>🧱 블록 쌓기 <small style="color:var(--soft)">마음대로 지어요 · 지우면 재료가 돌아와요</small></h2>
 <div class="lpal">${Object.keys(BLK).map(k=>`<button type="button" class="lp${lot.sel===k?' on':''}${can(k)?'':' no'}" data-k="${k}"><span>${BLK[k][0]}</span><b class="en">${BLK[k][1]}</b><small>${needS(BLK[k][2])}</small></button>`).join('')}<button type="button" class="lp${lot.sel==='x'?' on':''}" data-k="x"><span>🧽</span><b>지우기</b><small>재료 돌려받기</small></button></div>
 <div class="lgrid" style="grid-template-columns:repeat(${BW},1fr)">${[...bb].map((c,i)=>`<button type="button" class="lc${c!=='.'?' f':''}" data-i="${i}"${BLK[c]&&BLK[c][3]?` style="background:${BLK[c][3]};border-color:${BLK[c][4]}"`:''}>${BLK[c]&&!BLK[c][3]?BLK[c][0]:''}</button>`).join('')}</div>
 <p class="ph">블록 ${[...bb].filter(c=>c!=='.').length}개 · 위쪽이 캠프의 북쪽(뒤)이에요</p><button type="button" class="x" id="lotX">닫기</button>`;
 box.querySelectorAll('.lp').forEach(b=>b.onclick=()=>{lot.sel=b.dataset.k;if(BLK[lot.sel])say(BLK[lot.sel][1]);drawLot()});
 box.querySelectorAll('.lc').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,c=bb[i];if(lot.sel==='x'){if(c!=='.')lot.put(i,'.')}else if(c!==lot.sel)lot.put(i,lot.sel)});
 $('lotX').onclick=closeLot}

/* ---------- 🤝 둘이 함께 배열(문장 돌): 태블릿마다 낱말을 반씩 들고 같이 문장을 완성해요. 혼자면 루루가 반을 들어요 ---------- */
const PAIRL={1:[['The cat is on the bed.','🐱🛏️'],['I can see a big tree.','🌳'],['We have two red apples.','🍎🍎'],['The fox is in the box.','🦊📦'],['Look at the yellow sun!','☀️']],
 2:[['The snowman has a blue hat.','⛄🎩'],['We need more wood for the fire.','🪵🔥'],['The little duck can swim fast.','🦆💦'],['Can you find the key under the rock?','🗝️🪨'],['My friend is next to the tent.','🧒⛺']],
 3:[['The moon is bright over the lake.','🌙🌊'],['Two owls are sleeping in the tree.','🦉🦉'],["Let's put the star on the tent!",'⭐⛺'],['The rabbit jumps over the log.','🐇🪵'],['We are a great team!','🤝']]};
let pbKey='',pbShown=false;
/* PB: [문장, 낱말들, 주인들, 몇 개 했는지, 다 했는지, 그림, 틀린 수] — 방장이 gx 로 보내요 */
function pairSync(V,myId,send){const PB=V&&V.x&&V.x.PB,el=$('pbM');
 const mine=Array.isArray(PB)&&Array.isArray(PB[2])&&PB[2].includes(myId);
 if(!mine||V.ph!=='day'){if(pbShown){pbShown=false;pbKey='';el.hidden=true}return}
 const [line,toks,own,i,dn,e,mis]=PB,k=JSON.stringify(PB);if(k===pbKey&&!el.hidden)return;pbKey=k;
 const box=el.querySelector('.pbox'),next=own[i],myTurn=next===myId,solo=!own.some(o=>o!==myId&&o!==-1)&&own.includes(-1);
 if(!pbShown){pbShown=true;setTimeout(()=>say(line),300)}
 if(dn){box.innerHTML=`<h2>🤝 같이 만든 문장!</h2><div class="qbig sm">${esc(e)}</div><button type="button" class="bksay en">🔊 ${esc(line)}</button><p class="ph">잘했어요! 🎉</p><button type="button" class="x" id="pbX">닫기</button>`;
  box.querySelector('.bksay').onclick=()=>say(line);$('pbX').onclick=()=>{el.hidden=true};el.hidden=false;return}
 const chips=toks.map((t,j)=>({t,j})).filter(c=>own[c.j]===myId&&c.j>=i);
 const order=shuf(chips);
 box.innerHTML=`<h2>🤝 둘이 같이 문장 만들기</h2><div class="qbig sm">${esc(e)}</div><button type="button" class="bksay">🔊 다시 듣기</button>
  <div class="bline en">${toks.map((t,j)=>`<span class="bw${j<i?' on':''}${j<i&&own[j]!==myId?' fr':''}">${j<i?esc(t):'＿'}</span>`).join(' ')}</div>
  <div class="pbturn">${myTurn?'👉 내 차례! 다음 낱말을 골라요':solo?'🐰 루루 차례예요…':'👂 친구 차례예요! 무슨 낱말인지 같이 말해요'}</div>
  <div class="qopts bchips">${order.map(c=>`<button type="button" class="qo word en bchip${myTurn&&(mis|0)>=2&&c.t===toks[i]?' bhint':''}" data-j="${c.j}">${esc(c.t)}</button>`).join('')}</div>${solo?`<div class="qopts luchips">${toks.map((t,j)=>({t,j})).filter(c=>own[c.j]===-1&&c.j>=i).map(c=>`<span class="qo word en luchip">🐰 ${esc(c.t)}</span>`).join('')}</div>`:''}
  <p class="ph">${solo?'분홍 낱말은 루루가 들고 있어요':'내 낱말만 보여요. 친구 낱말은 친구 화면에!'}</p><button type="button" class="x" id="pbX">닫기</button>`;
 box.querySelector('.bksay').onclick=()=>say(line);$('pbX').onclick=()=>{el.hidden=true};
 box.querySelectorAll('.bchip').forEach(b=>b.onclick=()=>{if(!myTurn){b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),400);return}say(b.textContent.replace(/[.,!?]/g,''));send({t:'pb',j:+b.dataset.j})});
 el.hidden=false}
function pairReopen(){pbKey='';$('pbM').hidden=true;pbShown=false}

/* ---------- 📮 부탁 쪽지(둘이 말로 협동): [영어 부탁, 정답 그림, 비슷한 그림 셋] — 한 명만 글을 봐요 ---------- */
const IGREQ={1:[['Bring me two apples.','🍎🍎',['🍎','🍎🍎🍎','🍌🍌']],['Bring me one fish.','🐟',['🐟🐟','⭐','🐟🐟🐟']],['Bring me three stars.','⭐⭐⭐',['⭐⭐','🌙🌙🌙','⭐']],['Bring me two hats.','🎩🎩',['🎩','🧢🧢','🎩🎩🎩']],['Bring me one cake.','🍰',['🍰🍰','🍪','🍰🍰🍰']],
  ['Bring me three balls.','⚽⚽⚽',['⚽⚽','🎈🎈🎈','⚽']],['Bring me two books.','📕📕',['📕','📕📕📕','✏️✏️']],['Bring me one flower.','🌸',['🌸🌸','🍀','🌸🌸🌸']],['Bring me two carrots.','🥕🥕',['🥕','🌽🌽','🥕🥕🥕']],['Bring me three eggs.','🥚🥚🥚',['🥚🥚','🍪🍪🍪','🥚']]],
 2:[['Bring me two red apples.','🍎🍎',['🍏🍏','🍎','🍎🍎🍎']],['Bring me one green apple.','🍏',['🍎','🍏🍏','🍐']],['Bring me three blue hearts.','💙💙💙',['❤️❤️❤️','💙💙','💚💚💚']],['Bring me two yellow flowers.','🌼🌼',['🌸🌸','🌼','🌼🌼🌼']],['Bring me one red book.','📕',['📘','📕📕','📗']],
  ['Bring me two blue cars.','🚙🚙',['🚗🚗','🚙','🚙🚙🚙']],['Bring me three green hearts.','💚💚💚',['💛💛💛','💚💚','💙💙💙']],['Bring me one yellow fish.','🐠',['🐟','🐠🐠','🐡']],['Bring me two pink flowers.','🌸🌸',['🌼🌼','🌸','🌸🌸🌸']],['Bring me four red hearts.','❤️❤️❤️❤️',['❤️❤️❤️','💜💜💜💜','❤️❤️']]],
 3:[['Bring me two red apples and one fish.','🍎🍎🐟',['🍎🐟🐟','🍏🍏🐟','🍎🍎🐠']],['Bring me one blue book and two stars.','📘⭐⭐',['📕⭐⭐','📘⭐','📘📘⭐⭐']],['Bring me three yellow hearts, please.','💛💛💛',['💛💛','❤️❤️❤️','💚💚💚']],
  ['Bring me a big cake and a small cookie.','🎂🍪',['🍪🍪','🎂🎂','🍰🍪']],['Bring me two green apples and a carrot.','🍏🍏🥕',['🍎🍎🥕','🍏🥕🥕','🍏🍏🌽']],['Bring me one red car and one blue car.','🚗🚙',['🚗🚗','🚙🚙','🚗🚙🚙']],
  ['Bring me four pink flowers, please.','🌸🌸🌸🌸',['🌼🌼🌼🌼','🌸🌸🌸','🌸🌸']],['Bring me two fish and three stars.','🐟🐟⭐⭐⭐',['🐟⭐⭐⭐','🐟🐟⭐⭐','🐠🐠⭐⭐⭐']],['Bring me one purple heart and one cake.','💜🍰',['❤️🍰','💜🍪','💜💜🍰']],['Bring me three red balloons.','🎈🎈🎈',['🎈🎈','🎈🎈🎈🎈','⚽⚽⚽']]]};
const IGW={apple:1,apples:'apple',fish:1,star:1,stars:'star',hat:1,hats:'hat',cake:1,ball:1,balls:'ball',book:1,books:'book',flower:1,flowers:'flower',carrot:1,carrots:'carrot',egg:1,eggs:'egg',heart:1,hearts:'heart',car:1,cars:'car',cookie:1,balloon:1,balloons:'balloon'};
function igWord(line){for(const t of String(line).toLowerCase().replace(/[^a-z ]/g,'').split(' ')){const v=IGW[t];if(v)return v===1?t:v}return 'apple'}

/* ---------- 🙈 숨바꼭질: 동물 친구가 어디에 숨었는지 영어로 알려 줘요 ---------- */
const PREPS=[['behind',0,-62,'뒤(위쪽)'],['next to',78,0,'옆'],['in front of',0,62,'앞(아래쪽)']];
const hideLine=(w,p)=>`I'm ${PREPS[p][0]} the ${w}!`;

/* ---------- 📚 책장: 그림책·일기·옷장·말하기 설정을 한곳에(위 칸이 좁아서) ---------- */
/* ctx: {ch(지금 장), choices{1:'a'}, canDiary, openStory(ch), openDiary(), openLook()} */
function openLib(ctx){const box=$('libM').querySelector('.pbox'),R=readGet(),mic=CAMPW.micGet(),sr=CAMPW.srOK();
 box.innerHTML=`<h2>📚 캠프 책장</h2><div class="arms">${[1,2,3].map(ch=>{const open=ch<=ctx.ch,S=STORIES[ch];return `<button type="button" class="arm lbk${open?'':' no'}" data-ch="${ch}"${open?'':' disabled'}><span class="ae">${open?'📖':'🔒'}</span><b>${esc(S.t)}</b><small>${open?(R.includes(ch)?'✓ 읽었어요':'새 그림책!'):ch+'장에 열려요'}</small></button>`}).join('')}
  <button type="button" class="arm" id="libD"><span class="ae">📔</span><b>캠프 일기</b><small>${ctx.canDiary?'✏️ 오늘 일기를 쓸 수 있어요':diaryGet().length+'쪽'}</small></button>
  <button type="button" class="arm" id="libL"><span class="ae">👕</span><b>꾸미기 옷장</b><small>스티커로 열려요</small></button>
  <button type="button" class="arm" id="libM2"${sr?'':' disabled'}><span class="ae">🎤</span><b>말로 주문 걸기</b><small>${!sr?'이 기기는 안 돼요':mic==='1'?'켜짐 · 누르면 꺼요':'꺼짐 · 누르면 켜요'}</small></button></div>
  <p class="ph">🎤 를 켜면 크롬 음성 인식을 써서 목소리가 구글 서버로 가요. 끄면 낱말 조각으로 주문을 걸어요.</p><button type="button" class="x" id="libX">닫기</button>`;
 box.querySelectorAll('.lbk').forEach(b=>b.onclick=()=>{$('libM').hidden=true;ctx.openStory(+b.dataset.ch)});
 $('libD').onclick=()=>{$('libM').hidden=true;ctx.openDiary()};$('libL').onclick=()=>{$('libM').hidden=true;ctx.openLook()};
 $('libM2').onclick=()=>{CAMPW.micSet(CAMPW.micGet()==='1'?'0':'1');openLib(ctx)};$('libX').onclick=()=>{$('libM').hidden=true};$('libM').hidden=false}
const anyOpen=()=>['bookM','diaryM','lookM','lotM','libM','emoM'].some(id=>$(id)&&!$(id).hidden);
function closeAll(){['bookM','diaryM','lookM','lotM','libM','emoM'].forEach(id=>{if($(id))$(id).hidden=true});bk=null;lot=null;dy=null}

/* 녹음할 영어 문장 모두(시험·tools 에서 씀) */
function lines(){const L=[];const push=s=>{if(s&&!L.includes(s))L.push(s)};
 Object.values(STORIES).forEach(S=>{S.p.forEach(p=>push(p[1]));push(S.b[1]);push(S.q[0]);S.c.forEach(c=>{push(c[1]);push(c[2])})});
 DSAW.forEach(d=>{push(d[0]);push(sawLine(d[0]))});FEELS.forEach(f=>{push(f[0]);push(feelLine(f[0]))});
 Object.values(LOOK).forEach(a=>a.forEach(i=>push(i[3])));EMOS.forEach(e=>push(e[2]));Object.values(BLK).forEach(b=>push(b[1]));
 Object.values(PAIRL).forEach(a=>a.forEach(p=>{push(p[0]);p[0].split(' ').forEach(t=>push(t.replace(/[.,!?]/g,'')))}));Object.values(IGREQ).forEach(a=>a.forEach(r=>push(r[0])));
 return L}
return {STORIES,openStory,closeStory,storySync,readGet,SEEN,openDiary,closeDiary,diaryGet,LOOK,LOOKS,lookGet,lookStr,lookParse,lookItem,openLook,EMOS,emoMenu,
 BW,BH,BC,BLK,bbFix,openLot,closeLot,lotSync,PAIRL,pairSync,pairReopen,IGREQ,igWord,PREPS,hideLine,openLib,anyOpen,closeAll,lines,get lotOpen(){return !!lot}};
})();
