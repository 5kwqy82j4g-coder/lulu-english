/* 냥냥 콤비: 별빛 시계탑의 비밀 — 화면·연결 (docs/ESCAPE.md)
   태블릿 두 대가 서로 다른 화면을 본다. 모모(탐험가·아이)는 방 그림을 살피고 단서를 줍고, 코코(안내자·어른)는 암호책 쪽지를 읽어 준다.
   규칙 계산은 escape/puz.js(EP). 방을 만든 태블릿이 판(G)을 들고 있고, 바뀔 때마다 통째로 보낸다(3KB 정도).
   손님이 보내는 것: hello{pref} · a{a}(행동) · bye
   방 만든 쪽이 보내는 것: hi{role,g} · g{g}(판 전체) · bye
   연결은 camp/net.js 를 그대로 쓴다(NET_ROOT='luluescape/v1/'). ?local=1 이면 같은 브라우저 두 탭(시험용) */
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='lulu-escape';
/* 저장: {v:1, role, lvl, run(이어 하기용 판), clears, best} — 이 키에만 쓴다 */
function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
 if(!s||s.v!==1)s={v:1};if(s.role!=='momo')s.role='coco';if(s.lvl!=='hard')s.lvl='easy';
 s.clears=Math.max(0,s.clears|0);s.best=Math.max(0,s.best|0);
 if(!s.run||typeof s.run!=='object'||!Array.isArray(s.run.rooms)||s.run.phase==='end'||Date.now()-(s.run.t0||0)>7*864e5)s.run=null;return s}
let SAVE=load();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch(e){}};

let NETROLE='',ME='coco',G=null,link=null,room=null,lastEv=0,openPid=null,byeSent=false;
let L={};            // 이 기기에서만 쓰는 입력 중인 값 {pid:{...}}
const other=r=>r==='momo'?'coco':'momo';
const NAME={momo:'모모',coco:'코코'};
const curRoom=()=>G&&G.rooms[G.room];
const R=()=>EP.ROOMS[G.room];
const hotOf=h=>R().hots[h];

/* ---------- 화면 전환·알림 ---------- */
function show(id){['home','wait','join','play'].forEach(s=>$(s).hidden=s!==id);document.body.classList.toggle('playing',id==='play')}
let toasts=[],toastOn=false;
function toast(t){if(!t)return;if(toasts.length>3)toasts.shift();toasts.push(t);if(!toastOn)nextToast()}
function nextToast(){const t=toasts.shift();if(!t){toastOn=false;$('toast').hidden=true;return}toastOn=true;$('toast').innerHTML=t;$('toast').hidden=false;setTimeout(nextToast,2600)}
function banner(big,small){const b=$('banner');b.innerHTML=`<b>${big}</b>${small?`<small>${small}</small>`:''}`;b.classList.add('on');clearTimeout(banner.t);banner.t=setTimeout(()=>b.classList.remove('on'),2200)}
const sayEn=(t,who)=>{try{say(t,who||ME,.85)}catch(e){}};
const ding=big=>{try{chime(big)}catch(e){}};

/* ---------- 처음 화면 ---------- */
function home(){show('home');
 $('cats').innerHTML=['momo','coco'].map(r=>`<button class="role ${SAVE.role===r?'on':''}" data-r="${r}">${EA[r]()}<b>${NAME[r]}</b><small>${r==='momo'?'탐험가 · 아이':'안내자 · 엄마·아빠'}</small></button>`).join('');
 $('lvl').innerHTML=[['easy','🐱 아기 고양이','쉬움'],['hard','🐈 큰 고양이','보통']].map(([k,a,b])=>`<button data-l="${k}" class="${SAVE.lvl===k?'on':''}">${a}<small>${b}</small></button>`).join('');
 const run=SAVE.run;$('resumeB').hidden=!run;if(run)$('resumeB').textContent=`↻ 이어서 하기 (${EP.ROOMS[run.room].ko}부터)`;
 $('best').textContent=SAVE.clears?`🌟 탈출 ${SAVE.clears}번 · 최고 발자국 🐾 ${SAVE.best}`:''}
$('cats').onclick=e=>{const b=e.target.closest('.role');if(!b)return;SAVE.role=b.dataset.r;save();home()};
$('lvl').onclick=e=>{const b=e.target.closest('button');if(!b)return;SAVE.lvl=b.dataset.l;save();home()};

/* ---------- 방 만들기 ---------- */
let resumeRun=null;
async function makeRoom(resume){NETROLE='host';ME=SAVE.role;link=null;G=null;resumeRun=resume?SAVE.run:null;show('wait');
 $('code').textContent='····';$('waitMsg').textContent='방을 만드는 중…';$('startB').disabled=true;
 try{room=await NET.host(c=>{link=c;c.onmsg=hostMsg},guestLeft,st=>{if(!link&&!G)$('waitMsg').textContent=st==='down'?'인터넷이 잠깐 끊겼어요. 다시 잇는 중… (번호는 그대로예요)':waitText()})}
 catch(e){room=null;$('waitMsg').textContent='방을 만들지 못했어요. 인터넷 연결을 확인하고 다시 해 봐요.';return}
 $('code').textContent=room.code;$('waitMsg').innerHTML=waitText()}
const waitText=()=>`다른 태블릿에서 <b>방 들어가기</b>를 누르고 이 번호를 넣어요.<br>이 태블릿은 <b>${NAME[ME]}</b>, 다른 태블릿은 <b>${NAME[other(ME)]}</b>예요.`;
$('hostB').onclick=()=>makeRoom(false);
$('resumeB').onclick=()=>makeRoom(true);
$('waitBack').onclick=()=>{leave();home()};
$('startB').onclick=()=>{if(!link)return;G=resumeRun||EP.newGame(SAVE.lvl);resumeRun=null;lastEv=G.ev?G.ev.n:0;L={};openPid=null;
 if(G.phase==='room')G.ready={momo:true,coco:true};changed();show('play')};

function hostMsg(m){if(!m)return;
 if(m.t==='hello'){link.send({t:'hi',role:other(ME),g:G});
  if(G){toast('친구 태블릿이 다시 들어왔어요!');render()}else{$('waitMsg').innerHTML=`<b>${NAME[other(ME)]}가 들어왔어요!</b> 시작하기를 눌러요`;$('startB').disabled=false}return}
 if(m.t==='a'&&G){if(EP.apply(G,other(ME),m.a))changed();return}
 if(m.t==='bye'){guestLeft()}}
function guestLeft(){if(!G){$('startB').disabled=true;$('waitMsg').innerHTML=waitText();link=null;return}
 link=null;toast(`친구 태블릿과 연결이 끊겼어요. 그 태블릿에서 방 번호 <b class="en">${room?room.code:''}</b>로 다시 들어오면 이어서 해요`);render()}

/* ---------- 방 들어가기 ---------- */
let jc='';
const JOINERR={nohost:'그 번호의 방을 찾지 못했어요. 번호가 맞는지, 방을 만든 태블릿 화면이 켜져 있는지 보고 다시 눌러요',nosignal:'인터넷에 연결되지 않았어요. 와이파이를 확인하고 다시 해 봐요'};
function drawCode(){$('jcode').innerHTML=[0,1,2,3].map(i=>`<span>${jc[i]||''}</span>`).join('')}
$('keys').innerHTML=['1','2','3','4','5','6','7','8','9','','0','⌫'].map(k=>k?`<button class="k en" data-k="${k}">${k}</button>`:'<span></span>').join('');
$('keys').onclick=e=>{const b=e.target.closest('.k');if(!b||link||NETROLE!=='guest')return;const k=b.dataset.k;
 if(k==='⌫')jc=jc.slice(0,-1);else if(jc.length<4)jc+=k;drawCode();if(jc.length===4)joinRoom()};
$('joinB').onclick=()=>{NETROLE='guest';G=null;jc='';link=null;drawCode();show('join');$('joinMsg').textContent='방을 만든 태블릿의 번호 4자리를 눌러요'};
$('joinBack').onclick=()=>{leave();home()};
async function joinRoom(){$('joinMsg').textContent='연결하는 중…';const slow=setTimeout(()=>{$('joinMsg').textContent='조금 더 걸려요. 다른 길로 찾는 중이에요…'},8000);
 let c;try{c=await NET.join(jc,hostLost)}catch(e){clearTimeout(slow);const k=e&&e.code||e;$('joinMsg').innerHTML=esc(JOINERR[k]||JOINERR.nohost)+(e&&e.diag?`<br><small class="diag">${esc(k+' · '+e.diag)}</small>`:'');jc='';drawCode();return}
 clearTimeout(slow);link=c;link.onmsg=guestMsg;link.send({t:'hello',pref:SAVE.role});$('joinMsg').textContent='연결됐어요!'}
function guestMsg(m){if(!m)return;
 if(m.t==='hi'){ME=m.role==='momo'?'momo':'coco';if(m.g){G=m.g;lastEv=G.ev?G.ev.n:0;show('play');render()}else $('joinMsg').innerHTML=`연결됐어요! 이 태블릿은 <b>${NAME[ME]}</b>예요. 방을 만든 태블릿에서 시작을 누르면 시작해요`;return}
 if(m.t==='g'){const first=!G;G=m.g;if(first){lastEv=0;L={};openPid=null;show('play')}render();return}
 if(m.t==='bye')hostLost()}
function hostLost(){link=null;if(NETROLE==='guest'){$('gone').hidden=false}}
$('goneB').onclick=()=>{$('gone').hidden=true;leave();home()};

function leave(){const l=link,r=room;link=null;room=null;G=null;L={};openPid=null;$('panel').hidden=true;$('star').hidden=true;$('photo').hidden=true;
 if(l){byeSent=true;try{l.send({t:'bye'})}catch(e){}setTimeout(()=>{try{l.close()}catch(e){}byeSent=false},300)}
 if(r)setTimeout(()=>{try{r.close()}catch(e){}},350)}

/* ---------- 행동 ---------- */
function act(a){if(!G)return;if(NETROLE==='host'){if(EP.apply(G,ME,a))changed()}else if(link)link.send({t:'a',a});else toast('친구 태블릿과 연결이 끊겼어요')}
function changed(){if(NETROLE!=='host'||!G)return;
 if(G.phase==='end'){if(SAVE.run){SAVE.clears++;SAVE.best=Math.max(SAVE.best,G.stamps)}SAVE.run=null}else SAVE.run=G;save();
 if(link)link.send({t:'g',g:G});render()}

/* ---------- 그리기 ---------- */
function render(){if(!G)return;
 const rm=curRoom(),stars=G.rooms.filter(x=>x.star).length;
 $('hRoom').innerHTML=G.phase==='end'?'🌟 탈출 성공':`${R().em} ${G.room+1}층 ${R().ko}`;
 $('hStars').textContent=`⭐ ${stars}/4`;$('hStamp').textContent=`🐾 ${G.stamps}`;
 $('hMe').innerHTML=`${ME==='momo'?'🔦':'📖'} 나는 ${NAME[ME]}`;
 $('hLink').textContent=link?'📡':'📡✕';$('hLink').title=link?'연결됨':'연결 끊김';
 $('hCode').hidden=!(NETROLE==='host'&&room);if(room)$('hCode').textContent='방 '+room.code;
 document.body.classList.toggle('dark',!!R().dark&&G.phase!=='end');
 const ev=G.ev||{n:0};if(ev.n>lastEv){const old=lastEv;lastEv=ev.n;if(old)react(ev)}
 if(G.phase==='intro')drawIntro();else if(G.phase==='end')drawEnd();else if(ME==='momo')drawMomo();else drawCoco();
 if(openPid)drawPanel();
 $('star').hidden=!(G.phase==='room'&&rm.star);if(!$('star').hidden)drawStar()}

function react(ev){const p=ev.pid&&curRoom()&&curRoom().puz.find(x=>x.id===ev.pid);const mine=ev.role===ME;
 if(ev.k==='found'){ding(false);const h=hotOf(ev.hot);
  if(ME==='momo'){openPid=p.id;toast(`📜 ${h[0]} 속에서 쪽지를 찾았어요! ${p.by==='coco'?'코코에게 말로 설명해 줘요':'코코에게 알려 줘요'}`)}
  else toast(`📜 모모가 ${h[0]} 에서 쪽지를 찾았대요! 암호책에 새 쪽지가 생겼어요`)}
 else if(ev.k==='empty'){if(!mine)toast(`🔦 모모가 ${hotOf(ev.hot)[0]} 을(를) 살펴봤는데 아무것도 없었대요`)}
 else if(ev.k==='ok'){ding(true);if(ME==='momo'&&p&&openPid===p.id)setTimeout(()=>{if(openPid===p.id){openPid=null;$('panel').hidden=true;render()}},2600);const s=p&&p.hint?1:2;banner('딩동! 🎉',p&&p.by==='both'?'둘이 힘을 합쳤어요!':`🐾 발자국 도장 +${s}`);
  if(ev.tail){const t=curRoom().puz.find(x=>x.id===ev.tail);setTimeout(()=>toast(t.type==='lever'?'🎚️ 별 시계 레버가 나타났어요! 둘이 같이 당겨요':'🚪 현관문 손잡이가 나타났어요! 둘이 같이 눌러요'),1600)}}
 else if(ev.k==='no'){toast(`🌬️ 휘휘: 히히, 아깝다! 다시 해 봐요${ev.hint===1&&p&&p.tries===3?'<br>🦉 후후가 코코에게 힌트를 줬어요':''}`);const pn=document.querySelector('#panel .qbox');if(pn){pn.classList.remove('shake');void pn.offsetWidth;pn.classList.add('shake')}}
 else if(ev.k==='hint'){if(ME==='momo')toast('🦉 후후가 코코에게 귀띔했어요. 코코한테 물어봐요!');else toast('🦉 후후의 힌트가 쪽지 아래에 나왔어요')}
 else if(ev.k==='press'){if(!mine)toast(`🐾 ${NAME[ev.role]}가 눌렀어요! 3초 안에 같이 눌러요!`)}
 else if(ev.k==='room'){openPid=null;$('panel').hidden=true;if(G.phase==='room')banner(`${R().em} ${R().ko}`,G.room===0?'첫 번째 방이에요. 구석구석 살펴봐요!':'새 방에 들어왔어요')}
 else if(ev.k==='end'){openPid=null;$('panel').hidden=true;ding(true)}}

/* 처음 이야기 */
function drawIntro(){const me=G.ready[ME],i=L.intro|0;
 const slides=[
  [EA.clock(0),'고양이 마을의 <b>별빛 시계탑</b>이 멈췄어요.','시계가 멈춰서 마을에 밤이 오지 않아요!'],
  [EA.whee(),'장난꾸러기 바람 요정 <b>휘휘</b>가','별 조각을 탑 곳곳에 숨기고 문을 잠갔어요.'],
  ME==='momo'?[EA.momo(),'너는 탐험가 <b>모모</b>!','방을 살피고 쪽지를 찾아서 코코에게 <b>말로</b> 알려 줘.']
   :[EA.coco(),'당신은 안내자 <b>코코</b>!','탑 아래에서 무전기로 암호책 쪽지를 읽어 주고 모모를 도와 주세요.'],
  ['<div class="big">🤫</div>','<b>화면은 비밀!</b>','서로 화면을 보여 주지 말고, 말로만 이야기해요.']];
 const s=slides[Math.min(i,slides.length-1)],last=i>=slides.length-1;
 $('stage').innerHTML=`<div class="intro"><div class="art">${s[0]}</div><p class="l1">${s[1]}</p><p class="l2">${s[2]}</p>
  <div class="row">${i>0?'<button class="btn alt" id="prevB">◀</button>':''}${last?(me?`<button class="btn mint" disabled>${NAME[other(ME)]}를 기다려요…</button>`:'<button class="btn mint" id="readyB">준비 완료!</button>'):'<button class="btn" id="nextB">다음 ▶</button>'}</div></div>`;
 const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
 on('nextB',()=>{L.intro=i+1;render()});on('prevB',()=>{L.intro=i-1;render()});on('readyB',()=>act({a:'ready'}))}

/* 모모 화면: 방 그림 */
function drawMomo(){const rm=curRoom(),Rm=R();
 const tail=rm.puz.find(p=>p.by==='both');
 const hots=Rm.hots.map(([em,en],i)=>{const p=rm.puz.find(x=>x.hot===i),seen=rm.searched.includes(i);
  const badge=p&&p.found?(p.solved?'<i class="bd">✅</i>':'<i class="bd pulse">📜</i>'):'';
  return `<button class="hot" data-h="${i}"><span class="em">${em}</span><small class="en">${seen?esc(en):'?'}</small>${badge}</button>`}).join('');
 $('stage').innerHTML=`<div class="scene" style="--a:${Rm.bg[0]};--b:${Rm.bg[1]}"><p class="tip">${tipMomo(rm)}</p><div class="hots">${hots}</div>
  ${tail&&tail.found&&!tail.solved?pressBtn(tail):''}</div>`;
 $('stage').querySelectorAll('.hot').forEach(b=>b.onclick=()=>{const h=+b.dataset.h,p=rm.puz.find(x=>x.hot===h);sayEn(hotOf(h)[1],'momo');
  if(p&&p.found){openPid=p.id;drawPanel()}else act({a:'search',hot:h})});
 bindPress()}
function tipMomo(rm){const left=rm.puz.filter(p=>p.hot>=0&&!p.found).length;
 if(left)return `🔦 물건을 눌러서 살펴봐요. 숨은 쪽지가 <b>${left}</b>장 남았어요`;
 const open=rm.puz.filter(p=>p.found&&!p.solved);return open.length?'📜 찾은 쪽지를 눌러서 코코와 함께 풀어요':'⭐ 이 방을 다 풀었어요!'}
function pressBtn(p){const lv=p.type==='lever';const t=Date.now()-(L['press-'+p.id]||0)<3000;
 return `<div class="press"><button class="btn big2 ${t?'held':''}" data-press="${p.id}">${lv?'🎚️ 레버 당기기':'🐾 문 손잡이 누르기'}</button><small>${t?'눌렀어요! 친구도 3초 안에 눌러야 해요':'"하나, 둘, 셋!" 하고 둘이 동시에 눌러요'}</small></div>`}
function bindPress(){document.querySelectorAll('[data-press]').forEach(b=>b.onclick=()=>{const id=b.dataset.press;L['press-'+id]=Date.now();act({a:'press',pid:id});render();setTimeout(render,3100)})}

/* 코코 화면: 암호책 */
function drawCoco(){const rm=curRoom(),hid=rm.puz.filter(p=>p.hot>=0);const unfound=hid.filter(p=>!p.found).length;
 const tail=rm.puz.find(p=>p.by==='both');
 const cards=rm.puz.filter(p=>p.found).map(p=>`<div class="note ${p.solved?'done':''}" data-pid="${p.id}">${noteHTML(p)}</div>`).join('');
 $('stage').innerHTML=`<div class="book"><p class="tip">📖 ${R().ko} 암호책 ${unfound?`· 모모가 아직 못 찾은 쪽지 <b>${unfound}</b>장`:''}</p>
  ${unfound&&!cards?'<div class="note empty">🔦 모모가 방을 살피는 중이에요.<br>"뭐가 보여?" 하고 물어봐 주세요.</div>':''}
  <div class="notes">${cards}</div>${tail&&tail.found&&!tail.solved?pressBtn(tail):''}</div>`;
 $('stage').querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>sayEn(b.dataset.say,'coco'));
 $('stage').querySelectorAll('[data-hint]').forEach(b=>b.onclick=()=>act({a:'hint',pid:b.dataset.hint}));
 $('stage').querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{const p=rm.puz.find(x=>x.id===b.dataset.pid);if(p&&!p.solved)act({a:'answer',pid:p.id,val:b.dataset.key})});
 bindPress()}
const spk=t=>`<button class="spk" data-say="${esc(t)}">🔊</button>`;
const enLine=t=>`<div class="enl"><span class="en">${esc(t)}</span>${spk(t)}</div>`;
function noteHTML(p){const d=p.d,F=EP.F,AN=EP.AN;let h='';
 if(p.type==='pots')h=`<h4>🔒 자물쇠 비밀번호 쪽지</h4>${enLine('Read the paws: '+d.order.join(', '))}<p class="help">모모에게 이 순서대로 화분의 발자국 수를 물어보고, 자물쇠에 넣으라고 알려 줘요. <small>(${d.order.map(EP.ko).join(' → ')})</small></p>`;
 else if(p.type==='mats')h=`<h4>🐾 발자국 매트 쪽지</h4>${d.want.map((n,i)=>enLine((i?'Then ':'Find the mat with ')+EP.NUM[n]+' paws')).join('')}<p class="help">영어 숫자를 들려주고, 모모가 그 수만큼 발자국이 있는 매트를 누르게 해요.</p>`;
 else if(p.type==='recipe')h=`<h4>🧺 요리사 고양이의 장보기 쪽지</h4>${d.need.map(x=>enLine(EP.enCount(x.n,x.k,F(x.k).pl))).join('')}<p class="help">영어로 읽어 주면 모모가 냉장고에서 골라 바구니에 담아요. <small>(${d.need.map(x=>F(x.k).ko+' '+x.n).join(', ')})</small></p>`;
 else if(p.type==='oven')h=`<h4>🔥 오븐 다이얼 쪽지</h4>${enLine('Add the '+d.add.map(k=>F(k).pl).join(' and the '))}<p class="help">식탁에 있는 이 재료들의 개수를 모두 더한 수로 오븐을 맞춰요. <small>(${d.add.map(k=>F(k).ko).join(' + ')})</small></p>`;
 else if(p.type==='plates')h=`<h4>🍪 쿠키 접시 주문서</h4><div class="enl"><span class="en big3">${d.want.g} × ${d.want.n}</span></div><p class="help">쿠키가 <b>${d.want.n}개씩 ${d.want.g}줄</b> 있는 접시를 가져오라고 해요.</p>`;
 else if(p.type==='animals')h=`<h4>📚 동물 책장 수수께끼</h4>${d.clues.map(c=>`<p class="riddle">❓ ${esc(EP.CLUES.find(x=>x.id===c).ko)}</p>`).join('')}<p class="help">이런 동물의 책을 <b>모두</b> 꺼내야 해요. 모모가 책장에 어떤 동물이 있는지 알려 줄 거예요.</p>`;
 else if(p.type==='words')h=`<h4>📖 빌려 갈 책 쪽지</h4>${enLine(d.want.join(', then '))}<p class="help">이 순서대로 동물 책을 꺼내요. <small>(${d.want.map(w=>AN(w).ko).join(' → ')})</small></p>`;
 else if(p.type==='key')h=`<h4>🗝️ 금고 열쇠 고르기</h4><p class="help">진짜 열쇠 그림은 <b>모모 화면에만</b> 있어요. 어떤 모양이 몇 개인지 물어보고 아래에서 골라요.</p>
  <div class="keys4">${d.keys.map((k,i)=>`<button class="keyb ${p.solved&&String(i)===d.ans?'right':''}" data-key="${i}" data-pid="${p.id}" ${p.solved?'disabled':''}>${keyArt(k)}</button>`).join('')}</div>`;
 else if(p.type==='stars')h=`<h4>⭐ 별 시계판</h4><div class="slots4">${d.slots.map(s=>`<div class="slot" style="--c:${col(s.c)}"><span class="en">${s.a} × ${s.b}</span><small class="en">${s.c}</small></div>`).join('')}</div><p class="help">색 칸마다 곱셈을 알려 주면, 모모가 답이 적힌 별 조각을 그 색 칸에 끼워요.</p>`;
 else if(p.type==='door'||p.type==='lever')h=`<h4>${p.type==='lever'?'🎚️ 별 시계 레버':'🚪 현관문'}</h4><p class="help">둘이 동시에 눌러야 열려요.</p>`;
 if(p.solved)return h+`<p class="why">✅ ${esc(p.why)}</p>`;
 if(p.by!=='both')h+=`<div class="hintrow"><button class="owl" data-hint="${p.id}" ${p.hint>=3?'disabled':''}>🦉 후후에게 힌트 ${p.hint}/3</button></div>${p.hints.slice(0,p.hint).map((t,i)=>`<p class="hint">🦉 ${i+1}. ${esc(t)}</p>`).join('')}`;
 return h}
const col=c=>(EP.COLORS.find(x=>x.k===c)||{}).hex||'#ccc';
function keyArt(k){return `<span class="key"><span class="ring">🗝️</span>${k.map(x=>`<span class="kp">${Array(x.n).fill(EP.SH(x.s).ch).join('')}</span>`).join('')}</span>`}

/* ---------- 모모 퍼즐 창 ---------- */
function drawPanel(){const rm=curRoom();const p=rm&&rm.puz.find(x=>x.id===openPid);if(!p||G.phase!=='room'||ME!=='momo'){$('panel').hidden=true;openPid=null;return}
 $('panel').hidden=false;const box=$('pbody');const s=L[p.id]=L[p.id]||{};const d=p.d;let h='',ok=p.solved;
 const keypad=len=>`<div class="lock"><div class="digits">${Array.from({length:len},(_,i)=>`<span class="en">${(s.v||'')[i]||''}</span>`).join('')}</div>
  <div class="pad">${['1','2','3','4','5','6','7','8','9','⌫','0','✔'].map(k=>`<button class="k en" data-pad="${k}">${k}</button>`).join('')}</div></div>`;
 if(p.type==='pots')h=`<h3>🪴 색깔 화분과 🔒 자물쇠</h3><div class="pots">${d.pots.map(x=>`<button class="pot" data-say="${x.c}" style="--c:${col(x.c)}"><span class="paws">${'🐾'.repeat(x.n)}</span><i></i></button>`).join('')}</div><p class="help">코코에게 어떤 순서로 읽는지 물어보고 비밀번호를 넣어요.</p>${ok?'':keypad(d.len)}`;
 else if(p.type==='mats')h=`<h3>🐾 발자국 매트</h3><p class="help">코코가 말하는 영어 숫자만큼 발자국이 있는 매트를 ${d.want.length>1?'순서대로 ':''}눌러요.</p><div class="mats">${d.mats.map(n=>`<button class="mat ${(s.seq||[]).includes(n)?'sel':''}" data-mat="${n}">${'🐾'.repeat(n)}</button>`).join('')}</div>`;
 else if(p.type==='recipe'){const b=s.b||{};h=`<h3>🧊 냉장고</h3><p class="help">코코가 영어로 읽어 주는 재료를 눌러서 바구니에 담아요.</p><div class="fridge">${d.fridge.map(k=>`<button class="food" data-food="${k}" data-say="${k}">${EP.F(k).em}</button>`).join('')}</div>
  <div class="basket">🧺 ${Object.keys(b).filter(k=>b[k]).map(k=>`<span>${EP.F(k).em}×${b[k]}</span>`).join(' ')||'<small>비어 있어요</small>'}</div>${ok?'':'<div class="row"><button class="btn alt" data-clear="1">비우기</button><button class="btn mint" data-send="1">다 담았어요!</button></div>'}`}
 else if(p.type==='oven')h=`<h3>🍽️ 식탁 위 재료</h3><div class="pile">${d.pile.map(x=>`<button class="pl" data-say="${EP.F(x.k).pl}">${EP.F(x.k).em.repeat(x.n)}</button>`).join('')}</div><p class="help">코코에게 어떤 재료를 더하는지 물어보고 🔥 오븐 다이얼을 맞춰요.</p>${ok?'':keypad(d.len)}`;
 else if(p.type==='plates')h=`<h3>🍪 쿠키 접시</h3><p class="help">코코가 주문한 접시를 골라요.</p><div class="plates">${d.plates.map(x=>`<button class="plate" data-plate="${x.g*x.n}">${Array.from({length:x.g},()=>`<span>${'🍪'.repeat(x.n)}</span>`).join('')}</button>`).join('')}</div>`;
 else if(p.type==='animals'){const sel=s.sel||[];h=`<h3>📚 동물 책장</h3><p class="help">코코의 수수께끼에 맞는 책을 모두 골라요. 책을 누르면 영어 이름이 나와요.</p><div class="shelf">${d.books.map(k=>`<button class="bk ${sel.includes(k)?'sel':''}" data-book="${k}" data-say="${k}">${EP.AN(k).em}</button>`).join('')}</div>${ok?'':'<div class="row"><button class="btn mint" data-send="1">이 책들을 꺼낼래요!</button></div>'}`}
 else if(p.type==='words'){const seq=s.seq||[];h=`<h3>📖 그림책 책장</h3><p class="help">코코가 영어로 말하는 동물 책을 순서대로 ${d.want.length}권 꺼내요.</p><div class="shelf">${d.books.map(k=>`<button class="bk ${seq.includes(k)?'sel':''}" data-word="${k}" data-say="${k}">${EP.AN(k).em}${seq.includes(k)?`<i class="n">${seq.indexOf(k)+1}</i>`:''}</button>`).join('')}</div>${ok||!seq.length?'':'<div class="row"><button class="btn alt" data-clear="1">다시 고르기</button></div>'}`}
 else if(p.type==='key')h=`<h3>🗝️ 진짜 열쇠 그림</h3><p class="help">이 그림은 모모 화면에만 있어요! 어떤 모양이 몇 개인지 코코에게 말해 줘요. 모양을 누르면 영어 이름이 나와요.</p><div class="realkey">${d.real.map(x=>`<button class="shp" data-say="${x.n===1?x.s:EP.SH(x.s).pl}">${EP.SH(x.s).ch.repeat(x.n)}</button>`).join('')}</div><p class="help">${ok?'':'코코가 열쇠를 고를 거예요.'}</p>`;
 else if(p.type==='stars'){const pl=s.pl||{};h=`<h3>⭐ 별 시계</h3><p class="help">별 조각을 누르고, 끼울 색 칸을 눌러요. 어느 색 칸에 맞는지는 코코가 알려 줘요.</p>
  <div class="slots4">${d.slots.map(x=>`<button class="slot" data-slot="${x.c}" style="--c:${col(x.c)}"><span class="en">${pl[x.c]||''}</span></button>`).join('')}</div>
  <div class="pieces">${d.pieces.map((n,i)=>{const used=Object.values(pl).includes(n);return `<button class="piece ${s.pick===n?'sel':''}" data-piece="${n}" ${used?'disabled':''}>⭐<b class="en">${n}</b></button>`}).join('')}</div>${ok?'':'<div class="row"><button class="btn alt" data-clear="1">다시 끼우기</button></div>'}`}
 if(ok)h+=`<p class="why">✅ 풀었어요! ${esc(p.why)}</p>`;
 box.innerHTML=h;
 const on=(sel,f)=>box.querySelectorAll(sel).forEach(b=>b.onclick=e=>f(b,e));
 box.querySelectorAll('[data-say]').forEach(b=>b.addEventListener('click',()=>sayEn(b.dataset.say,'momo')));
 if(ok)return;
 const send=v=>act({a:'answer',pid:p.id,val:v});
 on('[data-pad]',b=>{const k=b.dataset.pad;s.v=s.v||'';const len=d.len;if(k==='⌫')s.v=s.v.slice(0,-1);else if(k==='✔'){if(s.v.length===len){send(s.v);s.v=''}}else if(s.v.length<len)s.v+=k;drawPanel()});
 on('[data-mat]',b=>{const n=+b.dataset.mat;s.seq=(s.seq||[]).concat(n);if(s.seq.length>=d.want.length){send(s.seq.join(','));s.seq=[]}drawPanel()});
 on('[data-food]',b=>{s.b=s.b||{};const k=b.dataset.food;s.b[k]=Math.min(9,(s.b[k]||0)+1);drawPanel()});
 on('[data-plate]',b=>send(b.dataset.plate));
 on('[data-book]',b=>{const k=b.dataset.book;s.sel=s.sel||[];s.sel=s.sel.includes(k)?s.sel.filter(x=>x!==k):s.sel.concat(k);drawPanel()});
 on('[data-word]',b=>{const k=b.dataset.word;s.seq=s.seq||[];if(s.seq.includes(k))return;s.seq=s.seq.concat(k);if(s.seq.length>=d.want.length){send(s.seq.join(','));s.seq=[]}drawPanel()});
 on('[data-piece]',b=>{s.pick=+b.dataset.piece;drawPanel()});
 on('[data-slot]',b=>{s.pl=s.pl||{};const c=b.dataset.slot;if(s.pick==null){if(s.pl[c]){delete s.pl[c];drawPanel()}return}s.pl[c]=s.pick;s.pick=null;
  if(Object.keys(s.pl).length===d.slots.length){send(Object.keys(s.pl).map(c=>c+':'+s.pl[c]).join(','));s.pl={}}drawPanel()});
 on('[data-clear]',()=>{s.b={};s.seq=[];s.pl={};s.pick=null;drawPanel()});
 on('[data-send]',()=>{if(p.type==='recipe'){const b=s.b||{};send(Object.keys(b).filter(k=>b[k]).map(k=>k+':'+b[k]).join(','));s.b={}}else if(p.type==='animals'){send((s.sel||[]).join(','));s.sel=[]}});
}
$('pclose').onclick=()=>{openPid=null;$('panel').hidden=true};

/* ---------- 방을 다 풀었을 때 ---------- */
function drawStar(){const n=G.rooms.filter(x=>x.star).length,last=G.room>=G.rooms.length-1;
 $('starC').innerHTML=`<h3>⭐ 별 조각을 찾았어요!</h3><div class="clockart">${EA.clock(n,last)}</div><p>${last?'별 조각 4개가 모두 모였어요!':`별 조각 ${n}/4 · 다음은 ${EP.ROOMS[G.room+1].em} ${EP.ROOMS[G.room+1].ko}`}</p><div class="row"><button class="btn mint" id="nextRoomB">${last?'🌙 별 시계 돌리기':'다음 방으로 ▶'}</button></div>`;
 $('nextRoomB').onclick=()=>act({a:'next'})}

/* ---------- 끝 ---------- */
function drawEnd(){
 $('stage').innerHTML=`<div class="intro end"><div class="art row2"><div class="c">${EA.momo()}</div><div class="clk">${EA.clock(4,true)}</div><div class="c">${EA.coco()}</div></div>
  <p class="l1">별 시계가 다시 돌아가요! 마을에 밤이 찾아왔어요 🌙</p><p class="l2">🌬️ 휘휘: "장난쳐서 미안해. 너희 둘, 정말 잘 맞는 팀이구나!"</p>
  <p class="l2">🐾 발자국 도장 <b>${G.stamps}</b>개 · 🦉 힌트 ${G.hints}번</p>
  <div class="row"><button class="btn sun" id="photoB">📸 기념사진 찍기</button>${NETROLE==='host'?'<button class="btn" id="againB">↻ 새로 하기</button>':''}<button class="btn alt" id="homeB">처음으로</button></div>
  ${NETROLE==='host'?'':'<p class="note">새로 하기는 방을 만든 태블릿에서 눌러요.</p>'}</div>`;
 $('photoB').onclick=openPhoto;$('homeB').onclick=()=>{leave();home()};
 if($('againB'))$('againB').onclick=()=>{G=EP.newGame(SAVE.lvl);lastEv=0;L={};openPid=null;changed()}}

/* 기념사진: 밤하늘에 두 고양이, 스티커를 눌러 붙이고 태블릿에 저장 */
let PH={stk:[],pick:'⭐'};
function openPhoto(){$('photo').hidden=false;PH={stk:[],pick:'⭐'};$('stk').innerHTML=['⭐','🌙','🎉','💖','🌈','🍰','🐾','✨','🎀','🦉'].map(s=>`<button data-s="${s}" class="${s===PH.pick?'on':''}">${s}</button>`).join('');drawPhoto()}
$('stk').onclick=e=>{const b=e.target.closest('button');if(!b)return;PH.pick=b.dataset.s;$('stk').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
const imgOf=svg=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
async function drawPhoto(){const c=$('pcv'),x=c.getContext&&c.getContext('2d');if(!x)return;const W=c.width,H=c.height;
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1d2260');g.addColorStop(1,'#5a3f9a');x.fillStyle=g;x.fillRect(0,0,W,H);
 const r=EP.rng(G?G.seed:7);x.fillStyle='#fff';for(let i=0;i<70;i++){x.globalAlpha=.4+r()*.6;x.beginPath();x.arc(r()*W,r()*H*.6,1+r()*2,0,7);x.fill()}x.globalAlpha=1;
 x.fillStyle='#ffe9a6';x.beginPath();x.arc(W*.84,H*.16,46,0,7);x.fill();x.fillStyle='#3a8a4a';x.fillRect(0,H*.86,W,H*.14);
 const [a,b,ck]=await Promise.all([imgOf(EA.momo()),imgOf(EA.coco()),imgOf(EA.clock(4,false))]);
 if(ck)x.drawImage(ck,W/2-90,40,180,180);if(a)x.drawImage(a,W*.18,H*.36,250,297);if(b)x.drawImage(b,W*.56,H*.36,250,297);
 x.fillStyle='#fff';x.font='40px Jua, sans-serif';x.textAlign='center';x.fillText('냥냥 콤비 탈출 성공!',W/2,H*.32);
 x.font='60px sans-serif';PH.stk.forEach(s=>x.fillText(s.s,s.x,s.y+20))}
$('pcv').onclick=e=>{const c=$('pcv'),b=c.getBoundingClientRect();PH.stk.push({s:PH.pick,x:(e.clientX-b.left)*c.width/b.width,y:(e.clientY-b.top)*c.height/b.height});drawPhoto()};
$('pundo').onclick=()=>{PH.stk.pop();drawPhoto()};
$('psave').onclick=()=>{const c=$('pcv');try{c.toBlob(bl=>{if(!bl){toast('저장하지 못했어요');return}const u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download='nyangnyang-'+new Date().toISOString().slice(0,10)+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('📸 태블릿에 저장했어요')},'image/png')}catch(e){toast('저장하지 못했어요')}};
$('pclose2').onclick=()=>{$('photo').hidden=true};

window.addEventListener('beforeunload',()=>{if(link){try{link.send({t:'bye'})}catch(e){}}});
window.__ESC={get G(){return G},get ME(){return ME},act,render,leave};   // 시험용
home();
})();
