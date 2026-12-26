/* 루루 캠프 — 2탄 놀이 요소의 데이터와 작은 창(docs/CAMP.md 9장)
   영어 신호 버튼, 마법 상자, 동물 친구 식당, 축제 날, 아침 방송, 소원 게시판, 텃밭, 낚시·곤충과 숲 도감, 발판 다리, 설계도 집 짓기.
   세계 계산은 game.js(방을 만든 쪽)가 하고, 여기는 그 상태를 보여 주고 누른 것을 send(메시지)로 넘기기만 한다. */
const CAMPD=(()=>{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const num=n=>NUM[n]||String(n);
const say=s=>{try{CAMPW.speak(s)}catch(e){}};
/* 영어 신호: [키, 문장, 그림] */
const SIGS=[['help','Help me!','🆘'],['over','Over here!','👋'],['wood','I need wood!','🪵'],['thanks','Thank you!','💗'],['good','Good job!','👍'],['go',"Let's go!",'🏃']];
/* 먹을 것(식당·게시판·텃밭) */
const FOOD=[['berry','🍓','berries'],['fish','🐟','fish'],['carrot','🥕','carrots'],['corn','🌽','corn'],['pumpkin','🎃','pumpkins']];
const FD=k=>FOOD.find(f=>f[0]===k);
const plural=(k,n)=>n===1?k:(FD(k)?FD(k)[2]:k+'s');
/* 주문 문장: "Two berries and one fish, please!" */
function orderLine(items){const ks=Object.keys(items);const part=k=>num(items[k])+' '+plural(k,items[k]);
 const s=ks.length>1?ks.slice(0,-1).map(part).join(', ')+' and '+part(ks[ks.length-1]):part(ks[0]);return s[0].toUpperCase()+s.slice(1)+', please!'}
/* 게시판: 물건마다 색·모양·크기 */
const ITEMC={berry:['red','round','small'],wood:['brown','long'],stone:['gray','round'],fish:['blue','long'],carrot:['orange','long'],corn:['yellow','long'],pumpkin:['orange','round','big']};
const BUNDLES=[
 {id:'color',e:'🌈',slots:[['red',3],['orange',2],['yellow',2]],gift:'🎪 큰 텐트',gd:'아침마다 🪵+2 🍓+2'},
 {id:'shape',e:'🔷',slots:[['long',3],['round',3],['big',1]],gift:'🍯 황금 냄비',gd:'요리 선물이 2배'},
 {id:'forest',e:'🌳',slots:[['brown',4],['gray',3],['blue',2]],gift:'🌲 비밀 숲',gd:'낮마다 선물 상자 +2'}];
const slotLine=(a,n)=>`${num(n)} ${a} ${n===1?'thing':'things'}`;
/* 숲 도감: [이름, 그림, 사는 곳, 한 줄 문장] */
const CRIT=[['fish','🐟','water','A fish can swim.'],['crab','🦀','water','A crab is red.'],['frog','🐸','water','A frog can jump.'],['shrimp','🦐','water','A shrimp is small.'],['turtle','🐢','water','A turtle is slow.'],
 ['butterfly','🦋','bug','A butterfly can fly.'],['ladybug','🐞','bug','A ladybug is red.'],['bee','🐝','bug','A bee is yellow and black.'],['ant','🐜','bug','An ant is small.'],['snail','🐌','bug','A snail is slow.']];
const CR=k=>CRIT.find(c=>c[0]===k);
/* 축제: 날짜로 열려요(시험: ?fest=xmas|spring|off) */
const FEST={xmas:{n:'🎄 크리스마스 축제',find:'숨은 선물 5개',items:[['gift','🎁'],['star','⭐'],['bell','🔔'],['candy','🍬'],['sock','🧦'],['snowman','⛄']]},
 spring:{n:'🐣 봄 축제',find:'숨은 달걀 5개',items:[['red','#ff6b6b'],['blue','#5aa8ff'],['yellow','#ffd23a'],['green','#5fcf7a'],['pink','#ff9ec0']]}};
function festFor(d,q){if(q==='xmas'||q==='spring')return q;if(q==='off')return '';const m=d.getMonth()+1,day=d.getDate();
 if(m===12&&day>=15||m===1&&day<=1)return 'xmas';if(m===3&&day>=25||m===4&&day<=15)return 'spring';return ''}
/* 오늘의 도전: [키, 그림, 영어(n), 몇 개] */
const pl=(n,a,b)=>n===1?a:b;
const CHAL={torch:['🔥',n=>`build ${num(n)} ${pl(n,'torch','torches')}`,[1,2]],fence:['🚧',n=>`build ${num(n)} ${pl(n,'fence','fences')}`,[1,2]],
 berry:['🍓',n=>`find ${num(n)} berries`,[3,5]],wood:['🪵',n=>`get ${num(n)} wood`,[5,8]],box:['🎁',n=>`open ${num(n)} ${pl(n,'box','boxes')}`,[1,2]],
 fire:['🔥',n=>`feed the fire ${num(n)} times`,[3,4]],pet:['💗',n=>`help ${num(n)} ${pl(n,'pet','pets')}`,[1,2]],cook:['🍲',n=>`cook ${num(n)} ${pl(n,'dish','dishes')}`,[1,1]],
 fish:['🎣',n=>`catch ${num(n)} fish`,[1,2]],bug:['🦋',n=>`catch ${num(n)} ${pl(n,'bug','bugs')}`,[1,2]],gift:['🎁',n=>`find ${num(n)} ${pl(n,'gift','gifts')}`,[2,3]],
 plant:['🌱',n=>`plant ${num(n)} ${pl(n,'seed','seeds')}`,[1,2]]};
const chalLine=list=>'Good morning! Today: '+list.map(c=>CHAL[c.k][1](c.n)).join(', ')+'.';
/* 마법 상자: 색깔+모양 */
const MCOL={red:'#ff4f6d',blue:'#3d7dff',yellow:'#ffc23a',green:'#2fbf6a'},MSH={star:'★',moon:'☾',heart:'♥',circle:'●'};
const mbLine=seq=>'Press the '+seq.map(([c,s])=>c+' '+s).join(', then the ')+'.';
/* 집 짓기 */
const PIECE={wall:'🧱',door:'🚪',window:'🪟'},ROOFC={red:'#e5484d',blue:'#3d7dff',yellow:'#f5c02a',green:'#2fae5f'};
const bpLine=b=>`Build a house: ${num(b.w)} walls, one door, ${num(b.n)} ${b.n===1?'window':'windows'}, a ${b.roof} roof.`;
/* 다리 발판 색 */
const PCOL={red:'#ff4f6d',blue:'#3d7dff',yellow:'#ffc23a'};
const plateLine=n=>`Stand on the ${n[0]} button and the ${n[1]} button!`;

/* ---------- 작은 창(하나만 열려요) ---------- */
const $=id=>document.getElementById(id);
let cur=null,sel={};
const BTN='<button type="button" class="qsay sm" data-s="';
function shell(title,body){const p=$('play');p.hidden=false;p.querySelector('.pbox').innerHTML=`<h2>${title}</h2>${body}<button type="button" class="x" id="playX">닫기</button>`;
 $('playX').onclick=close;p.querySelectorAll('[data-s]').forEach(b=>b.onclick=e=>{e.stopPropagation();say(b.dataset.s)})}
function close(){cur=null;sel={};const p=$('play');if(p){p.hidden=true;p.querySelector('.pbox').innerHTML=''}}
const isOpen=()=>cur;
/* 냄비: 주문 카드 + 냄비 4칸 + 재료 */
function pot(V,send){const x=V.x||{};const orders=(x.OR||[]).filter(o=>!o.d);const pot=x.PO||[];
 /* 7탄: 2장부터 반은 듣기 주문(🎧). 👀 를 누르면 글이 보여요(벌칙 없음) */
 const rk=o=>o.e+orderLine(o.it),hid=o=>o.h&&!(sel.rv&&sel.rv[rk(o)]),anyH=orders.some(hid);
 const cards=orders.length?orders.map(o=>`<div class="ord"><span class="oe">${esc(o.e)}</span><span class="en">${hid(o)?'<span class="ohid">🎧 잘 듣고 만들어요</span>':esc(orderLine(o.it))}</span>${BTN}${esc(orderLine(o.it))}">🔊</button>${hid(o)?`<button type="button" class="qsay sm" data-rv="${esc(rk(o))}">👀</button>`:''}</div>`).join('')+(anyH?'<p class="ph">🎧 듣기 주문은 🔊 를 눌러 듣고 만들어요 (👀 를 누르면 글이 보여요)</p>':''):'<p class="ph">주문이 없어요. 길 잃은 친구를 구하면 주문을 해요</p>';
 const slots=[0,1,2,3,4,5].map(i=>`<button type="button" class="pslot" data-i="${i}">${pot[i]?FD(pot[i])[1]:''}</button>`).join('');
 const foods=FOOD.map(([k,e])=>`<button type="button" class="food${(V.inv[k]|0)?'':' no'}" data-k="${k}"><span>${e}</span><b>${V.inv[k]|0}</b></button>`).join('');
 shell('🍲 동물 친구 식당',`<div class="ords">${cards}</div><p class="ph">주문을 읽고 재료를 냄비에 넣어요 (넣은 것을 누르면 빼요)</p><div class="pot">${slots}</div><div class="foods">${foods}</div>
  <div class="row"><button type="button" class="btn mint" id="cookB" ${pot.length?'':'disabled'}>🍲 요리하기</button></div>`);
 document.querySelectorAll('#play .pslot').forEach(b=>b.onclick=()=>{if(pot[+b.dataset.i])send({t:'pot',a:'out',i:+b.dataset.i})});
 document.querySelectorAll('#play .food').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(!(V.inv[k]|0)||pot.length>=6)return;say(k);send({t:'pot',a:'in',k})});
 document.querySelectorAll('#play [data-rv]').forEach(b=>b.onclick=e=>{e.stopPropagation();sel.rv=sel.rv||{};sel.rv[b.dataset.rv]=1;redraw(V,send)});
 $('cookB').onclick=()=>send({t:'pot',a:'cook'})}
/* 소원 게시판 */
function board(V,send){const x=V.x||{};const B=x.BD||{p:{},done:[]};const act=BUNDLES.find(b=>!B.done.includes(b.id));
 const done=BUNDLES.filter(b=>B.done.includes(b.id)).map(b=>`<div class="bdone">${b.e} ✓ ${b.gift} <small>${b.gd}</small></div>`).join('');
 if(!act){shell('📋 소원 게시판',done+'<p class="ph">꾸러미를 모두 채웠어요! 🎉</p>');return}
 const got=B.p[act.id]||act.slots.map(()=>0);if(sel.s==null||got[sel.s]>=act.slots[sel.s][1])sel.s=got.findIndex((g,i)=>g<act.slots[i][1]);
 const slots=act.slots.map(([a,n],i)=>`<button type="button" class="bslot${i===sel.s?' on':''}${got[i]>=n?' full':''}" data-i="${i}"><span class="en">${esc(slotLine(a,n))}</span><b>${got[i]}/${n}</b></button>`).join('');
 const items=Object.keys(ITEMC).map(k=>{const e=k==='wood'?'🪵':k==='stone'?'🪨':FD(k)[1];return `<button type="button" class="food${(V.inv[k]|0)?'':' no'}" data-k="${k}"><span>${e}</span><b>${V.inv[k]|0}</b></button>`}).join('');
 shell(`📋 소원 게시판 · ${act.e} 꾸러미`,`${done}<p class="ph">다 채우면 <b>${act.gift}</b> (${act.gd})</p><div class="bslots">${slots}</div><p class="ph">칸을 고르고, 맞는 물건을 눌러 넣어요</p><div class="foods">${items}</div><div class="qres" id="bdMsg"></div>`);
 document.querySelectorAll('#play .bslot').forEach(b=>b.onclick=()=>{sel.s=+b.dataset.i;say(slotLine(...act.slots[sel.s]));board(V,send)});
 document.querySelectorAll('#play .food').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(sel.s<0||!(V.inv[k]|0))return;const a=act.slots[sel.s][0];
  if(!ITEMC[k].includes(a)){const m=`No! It is not ${a}.`;say(m);$('bdMsg').innerHTML=`<span class="en">${esc(m)}</span>`;b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);return}
  say(a);send({t:'board',b:act.id,s:sel.s,k})})}
/* 숲 도감 */
function book(V){const bk=(V.x&&V.x.BK)||[];
 const card=c=>bk.includes(c[0])?`<button type="button" class="bk" data-s="${esc(c[3])}"><span class="emo">${c[1]}</span><b class="en">${c[0]}</b><small class="en">${esc(c[3])}</small></button>`:`<div class="bk no"><span class="emo">❓</span><small>${c[2]==='water'?'🎣 연못에서':'🥅 풀숲에서'}</small></div>`;
 shell(`📖 숲 도감 ${bk.length}/${CRIT.length}`,`<p class="ph">눌러서 들어 봐요</p><div class="bks">${CRIT.map(card).join('')}</div>`)}
/* 오늘의 도전 */
function chal(V){const L=(V.x&&V.x.CH)||[];if(!L.length){close();return}
 const line=chalLine(L);
 shell('📻 루루 아침 방송',`<p class="en big">${esc(line)} ${BTN}${esc(line)}">🔊</button></p><div class="chs">${L.map(c=>`<div class="chi${c.c>=c.n?' ok':''}"><span>${c.c>=c.n?'⭐':CHAL[c.k][0]}</span><b class="en">${esc(CHAL[c.k][1](c.n))}</b><small>${Math.min(c.c,c.n)}/${c.n}</small></div>`).join('')}</div>`)}
/* 설계도 집 짓기 */
function house(V,send){const h=(V.x&&V.x.HS);if(!h){close();return}const bp=h.bp,line=bpLine(bp);if(!sel.p)sel.p='wall';
 const cell=(v,i)=>`<button type="button" class="hc" data-i="${i}">${v?PIECE[v]:''}</button>`;
 const pal=Object.keys(PIECE).map(k=>`<button type="button" class="hp${sel.p===k?' on':''}" data-p="${k}"><span>${PIECE[k]}</span><b class="en">${k}</b></button>`).join('')+
  Object.keys(ROOFC).map(c=>`<button type="button" class="hp roof${sel.p==='r:'+c?' on':''}" data-p="r:${c}"><span class="rsw" style="background:${ROOFC[c]}"></span><b class="en">${c} roof</b></button>`).join('');
 shell('🏗️ 설계도 보고 집 짓기',`<p class="en big">${esc(line)} ${BTN}${esc(line)}">🔊</button></p>
  <div class="hwrap"><div class="hroof" style="border-bottom-color:${h.roof?ROOFC[h.roof]:'rgba(31,42,90,.15)'}" data-i="r"></div><div class="hgrid">${h.cells.map(cell).join('')}</div></div>
  <p class="ph">조각을 고르고 칸을 눌러요 (지붕은 위 세모) · 재료 🪵6 🪨3</p><div class="hpal">${pal}</div>
  <div class="row"><button type="button" class="btn mint" id="hsB">🔨 다 지었어요</button></div>`);
 document.querySelectorAll('#play .hp').forEach(b=>b.onclick=()=>{sel.p=b.dataset.p;say(sel.p.startsWith('r:')?sel.p.slice(2)+' roof':sel.p);house(V,send)});
 document.querySelectorAll('#play .hc').forEach(b=>b.onclick=()=>{if(sel.p.startsWith('r:'))return;const i=+b.dataset.i;send({t:'hs',i,v:h.cells[i]===sel.p?'':sel.p})});
 document.querySelector('#play .hroof').onclick=()=>{if(sel.p.startsWith('r:'))send({t:'hs',i:'r',v:sel.p.slice(2)})};
 $('hsB').onclick=()=>send({t:'hs',a:'build'})}
function open(kind,V,send){if(cur!==kind)sel={};cur=kind;redraw(V,send)}
function redraw(V,send){if(!cur||!V)return;({pot,board,book,chal,house})[cur](V,send)}
/* 신호 메뉴(동그랗게) */
function sigMenu(onPick){const m=$('sigM');m.hidden=false;
 m.querySelector('.sring').innerHTML=SIGS.map(([k,s,e],i)=>{const a=-Math.PI/2+i*Math.PI*2/SIGS.length;return `<button type="button" class="sg" data-k="${k}" style="left:calc(50% + ${Math.cos(a)*130}px);top:calc(50% + ${Math.sin(a)*130}px)"><span>${e}</span><b class="en">${esc(s)}</b></button>`}).join('');
 m.querySelectorAll('.sg').forEach(b=>b.onclick=e=>{e.stopPropagation();m.hidden=true;onPick(b.dataset.k)});m.onclick=()=>m.hidden=true}
return {esc,num,SIGS,FOOD,FD,orderLine,ITEMC,BUNDLES,slotLine,CRIT,CR,FEST,festFor,CHAL,chalLine,MCOL,MSH,mbLine,PIECE,ROOFC,bpLine,PCOL,plateLine,open,redraw,close,isOpen,sigMenu};
})();
