/* 냥냥 별사탕 지키기 — 화면·연결·그리기 (docs/TOWER.md)
   낮에 짓고 밤에 막는 흐름. 혼자 하기와 방을 만든 태블릿은 tower/sim.js 로 규칙을 돌리고, 들어온 태블릿(손님)은 모습만 받아 그린다.
   그림은 10밤 버티기(camp/game.js)와 같은 방식: 풀밭 바탕 캔버스, 그림 글자(이모지) 소품, 캐릭터 그림(shared/chars.js), 밤에는 어둡게 덮고 불빛 자리만 밝게.
   각 태블릿의 캐릭터는 그 기기에서 움직인다. 땅을 누르면 걸어가고, 선물 상자나 지을 자리에 닿으면 문제 창·짓기 창이 열린다.
   손님이 보내는 것: hello · mv(위치) · b(짓기) · u(키우기) · box(상자 맞힘) · go(밤 시작) · sp(마법) · sa(마법 답) · pk(아침 선물) · pz · retry · bye
   방 만든 쪽이 보내는 것: hi · start · s(모습) · spq(마법 문제) · msg · bye */
(()=>{
const $=id=>document.getElementById(id);
const Q=new URLSearchParams(location.search),TEST=Q.has('test');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='lulu-tower';
const CHARS=[['lulu','루루'],['bobo','보보'],['pip','핍'],['me','나']];
const okChar=c=>CHARS.some(x=>x[0]===c)?c:'lulu';
const SUBJ=[['mix','섞어서'],['en','영어만'],['math','수학만']],SPEED=[['slow','느리게'],['normal','보통']];
/* 저장: v1 그대로 두고 char(캐릭터)만 더함. 옛 저장도 그대로 읽힌다 */
function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
 if(!s||s.v!==1)s={v:1};s.set=s.set&&typeof s.set==='object'?s.set:{};
 if(typeof s.set.name!=='string'){let n='';try{n=localStorage.getItem('lulu-name')||''}catch(e){}s.set.name=String(n).slice(0,8)}
 if(!SUBJ.some(x=>x[0]===s.set.subj))s.set.subj='mix';if(!SPEED.some(x=>x[0]===s.set.speed))s.set.speed='slow';
 s.best=Math.max(0,Math.min(3,s.best|0));if(s.who!=='adult')s.who='kid';s.char=okChar(s.char);s.tips=s.tips&&typeof s.tips==='object'?s.tips:{};return s}
let SAVE=load();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch(e){}};

let ROLE='',mySide='L',myLvl='easy',G=null,V=null,link=null,room=null,guestLvl='easy',guestChar='lulu',byeSent=false,guestBye=false;
const GS='R';   // 손님은 늘 R
const {W,H,CX,CY,YS,RING,SPOTS,BD,EN,PERK}=TS;
const homeXY=side=>TS.at(side==='L'?Math.PI*.82:Math.PI*.18,95);

/* ---------- 화면 전환·알림 ---------- */
function show(id){['home','wait','join','game'].forEach(s=>$(s).hidden=s!==id);document.body.classList.toggle('playing',id==='game');
 if(id==='game')requestAnimationFrame(resize);if(id==='home')homeUI()}
const toasts=[];let toastOn=false;
function toast(t){if(!t)return;if(toasts.length>3)toasts.shift();toasts.push(t);if(!toastOn)nextToast()}
function nextToast(){const t=toasts.shift();if(!t){toastOn=false;$('toast').hidden=true;return}toastOn=true;$('toast').textContent=t;$('toast').hidden=false;setTimeout(nextToast,2300)}
function tip(k,t){if(SAVE.tips[k])return;SAVE.tips[k]=1;save();toast(t)}
let bt=null;function banner(m,sub,ms){const el=$('banner');el.innerHTML=`<b>${esc(m)}</b>${sub?`<small>${esc(sub)}</small>`:''}`;el.classList.add('on');clearTimeout(bt);bt=setTimeout(()=>el.classList.remove('on'),ms||2400)}
const ding=big=>{try{chime(!!big)}catch(e){}};

/* ---------- 처음 화면 ---------- */
function homeUI(){
 $('chars').innerHTML=CHARS.map(([w,n])=>`<button type="button" class="ch${SAVE.char===w?' on':''}" data-c="${w}"><svg viewBox="-80 -180 160 190" aria-hidden="true">${chr(w,'happy')}</svg><span>${n}</span></button>`).join('');
 $('chars').querySelectorAll('.ch').forEach(b=>b.onclick=()=>{SAVE.char=okChar(b.dataset.c);save();homeUI()});
 document.querySelectorAll('.wh').forEach(b=>b.classList.toggle('on',b.dataset.who===SAVE.who));
 const kb=document.querySelector('.wh[data-who="kid"] b');kb.textContent=SAVE.set.name||'아이';
 $('best').textContent=SAVE.best?'최고 기록 '+'★'.repeat(SAVE.best)+'☆'.repeat(3-SAVE.best):''}
document.querySelectorAll('.wh').forEach(b=>b.onclick=()=>{SAVE.who=b.dataset.who;save();homeUI()});
function setMe(){myLvl=SAVE.who==='adult'?'hard':'easy'}

/* ---------- 혼자 하기 ---------- */
$('soloB').onclick=()=>{setMe();ROLE='solo';mySide='L';startGame()};

/* ---------- 방 만들기 ---------- */
$('hostB').onclick=makeRoom;
async function makeRoom(){setMe();ROLE='host';mySide='L';link=null;show('wait');$('code').textContent='····';$('waitMsg').textContent='방을 만드는 중…';$('startB').disabled=true;
 try{room=await NET.host(c=>{link=c;c.onmsg=hostMsg},guestLeft,st=>{if(ROLE==='host'&&!G&&!link)$('waitMsg').textContent=st==='down'?'인터넷이 잠깐 끊겼어요. 다시 잇는 중… (번호는 그대로예요)':'다른 태블릿에서 방 들어가기를 누르고 이 번호를 넣어요'})}
 catch(e){room=null;$('waitMsg').textContent='방을 만들지 못했어요. 인터넷 연결을 확인하고 다시 해 봐요.';return}
 if(ROLE!=='host'){try{room.close()}catch(e){}room=null;return}
 $('code').textContent=room.code;waitUI()}
const charName=c=>(CHARS.find(x=>x[0]===c)||CHARS[0])[1];
function waitUI(){if(ROLE!=='host'||G)return;$('startB').disabled=false;
 $('waitMsg').innerHTML=link?`<b>친구가 들어왔어요!</b> (${esc(charName(guestChar))} · ${guestLvl==='hard'?'어려운 문제':'쉬운 문제'})`:'다른 태블릿에서 <b>방 들어가기</b>를 누르고 이 번호를 넣어요';
 $('startB').textContent=link?'▶ 같이 시작!':'▶ 혼자 먼저 시작'}
$('startB').onclick=()=>{if(ROLE==='host')startGame()};
$('waitBack').onclick=leave;

/* ---------- 방 들어가기 ---------- */
let jc='';
const JOINERR={nohost:'그 번호의 방을 찾지 못했어요. 번호가 맞는지, 방을 만든 태블릿 화면이 켜져 있는지 보고 다시 눌러요',nosignal:'인터넷에 연결되지 않았어요. 와이파이를 확인하고 다시 해 봐요'};
$('keys').innerHTML=['1','2','3','4','5','6','7','8','9','','0','⌫'].map(k=>k?`<button class="k en" data-k="${k}">${k}</button>`:'<span></span>').join('');
$('keys').onclick=e=>{const b=e.target.closest('.k');if(!b||link||ROLE!=='guest')return;const k=b.dataset.k;
 if(k==='⌫')jc=jc.slice(0,-1);else if(jc.length<4)jc+=k;drawCode();if(jc.length===4)joinRoom()};
function drawCode(){$('jcode').innerHTML=[0,1,2,3].map(i=>`<span>${jc[i]||''}</span>`).join('')}
$('joinB').onclick=()=>{setMe();ROLE='guest';mySide=GS;jc='';link=null;drawCode();show('join');$('joinMsg').textContent='방을 만든 태블릿의 번호 4자리를 눌러요'};
$('joinBack').onclick=leave;
async function joinRoom(){$('joinMsg').textContent='연결하는 중…';const slow=setTimeout(()=>{$('joinMsg').textContent='조금 더 걸려요. 다른 길로 찾는 중이에요…'},8000);
 let c;try{c=await NET.join(jc,hostLost)}catch(e){clearTimeout(slow);const k=e&&e.code||e;$('joinMsg').innerHTML=esc(JOINERR[k]||JOINERR.nohost)+(e&&e.diag?`<br><small class="diag">${esc(k+' · '+e.diag)}</small>`:'');jc='';drawCode();return}
 clearTimeout(slow);if(ROLE!=='guest'){try{c.close()}catch(e){}return}
 link=c;link.onmsg=guestMsg;link.send({t:'hello',lvl:myLvl,char:SAVE.char});$('joinMsg').textContent='연결됐어요! 방을 만든 태블릿에서 시작을 누르면 시작해요'}
function hostLost(){link=null;if(ROLE!=='guest'||byeSent)return;closeModals();$('gone').hidden=false}
$('goneB').onclick=()=>{$('gone').hidden=true;leave()};

/* ---------- 게임 시작·끝 ---------- */
function startGame(){G=TS.newGame({two:ROLE==='host'&&!!link,slow:SAVE.set.speed!=='normal',chL:SAVE.char,chR:guestChar});V=TS.view(G);closeModals();endShown=false;lastPh='';show('game');
 if(link)link.send({t:'start'});resetMe();firstTips()}
function firstTips(){banner('☀️ 첫 번째 낮','선물 상자를 열고 타워를 지어요',2600);
 tip('box','🎁 상자를 누르면 걸어가서 문제를 내요. 맞히면 별사탕 🍬');tip('spot','점선 자리를 누르면 고양이 타워·울타리를 지어요');tip('night','준비가 되면 위의 🌙 밤 시작을 눌러요')}
function leave(){const r=room,l=link;room=null;link=null;
 if(l){byeSent=true;try{l.send({t:'bye'})}catch(e){}setTimeout(()=>{try{l.close()}catch(e){}byeSent=false},300)}
 if(r)setTimeout(()=>{try{r.close()}catch(e){}},300);
 G=null;V=null;ROLE='';mornKey='';closeModals();try{hush()}catch(e){}show('home')}
function closeModals(){['pop','pause','lost','end','gone','parent','morn'].forEach(m=>$(m).hidden=true);sel=null}

/* 내 손으로 한 일: 방 만든 쪽(혼자 포함)은 바로 규칙에, 손님은 방 만든 쪽에 보냄 */
function act(m){if(ROLE==='guest'){link&&link.send(m);return}if(G)doAct(mySide,m)}
/* 알림을 그 사람 기기에만 */
function tell(side,t){if(side===mySide||ROLE==='solo')toast(t);else if(link)link.send({t:'msg',m:t})}
const NO={night:'밤에는 지을 수 없어요. 아침에 지어요',candy:'별사탕이 모자라요. 🎁 상자를 열어 모아요',lock:'아직 없는 건물이에요. 아침 선물로 받아요',no:'여기에는 지을 수 없어요',max:'이미 제일 커요!'};
function doAct(side,m){if(!G||!m||typeof m!=='object')return;
 if(m.t==='pz'){G.pz=m.on?1:0;return}
 if(m.t==='retry'){TS.retry(G);return}
 if(G.pz||G.ph==='won'||G.ph==='lost')return;
 if(m.t==='b'){const sid=m.s|0,k=String(m.k||''),r=TS.build(G,sid,k);tell(side,r==='ok'?`${BD[k].e} ${BD[k].ko}를 지었어요!`:NO[r]||NO.no)}
 else if(m.t==='u'){const r=TS.upgrade(G,m.s|0);tell(side,r==='ok'?'쑥쑥! 더 튼튼해졌어요':NO[r]||NO.no)}
 else if(m.t==='box'){const r=TS.openBox(G,m.id|0,true);if(r==='ok')tell(side,`🍬 별사탕 +${TS.BOX_CANDY}!`);else if(r==='gone')tell(side,'친구가 먼저 열었어요!')}
 else if(m.t==='go'){if(G.ph==='day')TS.startNight(G)}
 else if(m.t==='sp'){if(TS.spellStart(G)){spellAsk();if(G.two&&link)link.send({t:'spq'})}}
 else if(m.t==='sa'){TS.spellAns(G,side,!!m.ok)}
 else if(m.t==='pk'){TS.choose(G,String(m.k||''))}}
function spellAsk(){TQ.ask({lvl:myLvl,subj:SAVE.set.subj,title:V&&V.two?'함께 마법! 둘 다 맞히면 먼지가 모두 사라져요':'마법 문제! 맞히면 먼지가 모두 사라져요'}).then(r=>act({t:'sa',ok:!!r.ok}))}

/* ---------- 방 만든 쪽: 손님 메시지 ---------- */
function hostMsg(m){if(!m||typeof m!=='object'||ROLE!=='host'||!link)return;
 if(m.t==='hello'){guestLvl=m.lvl==='hard'?'hard':'easy';guestChar=okChar(m.char);
  link.send({t:'hi',side:GS,started:!!G});
  if(G){G.two=true;G.solo=false;TS.plJoin(G,GS,1,guestChar);link.send({t:'start'});toast('친구가 들어왔어요! 이제 둘이 함께 지켜요')}else{toast('친구가 들어왔어요!');waitUI()}return}
 if(m.t==='bye'){guestBye=true;return}
 if(m.t==='mv'){const x=+m.x,y=+m.y;if(G&&isFinite(x)&&isFinite(y))TS.setPl(G,GS,x,y,m.f,m.w);return}
 if(G)doAct(GS,m)}
function guestLeft(){link=null;const bye=guestBye;guestBye=false;
 if(G){G.two=false;G.solo=true;TS.plJoin(G,GS,0);if(G.spell){G.spell.need=1;if(mySide in G.spell.got)TS.spellEnd(G)}toast(bye?'친구가 그만했어요. 혼자서도 계속할 수 있어요':'친구 연결이 끊겼어요. 같은 방 번호로 다시 들어올 수 있어요')}
 else waitUI()}

/* ---------- 손님: 방 만든 쪽 메시지 ---------- */
function guestMsg(m){if(!m||typeof m!=='object'||ROLE!=='guest'||!link)return;
 if(m.t==='hi'){mySide=GS;resetMe();$('joinMsg').textContent='연결됐어요! 방을 만든 태블릿에서 시작을 누르면 시작해요';if(m.started)show('game')}
 else if(m.t==='start'){closeModals();endShown=false;lastPh='';mornKey='';V=null;show('game');resetMe();firstTips()}
 else if(m.t==='s'&&m.v&&typeof m.v==='object'){V=m.v;if(Array.isArray(m.fx))m.fx.slice(0,40).forEach(addFx);if($('game').hidden)show('game')}
 else if(m.t==='spq')spellAsk();
 else if(m.t==='msg')toast(String(m.m||'').slice(0,80));
 else if(m.t==='bye'){link=null;closeModals();$('gone').hidden=false}}

/* ---------- 버튼 ---------- */
let sureT=0;
$('nightB').onclick=()=>{if(!V||V.pz||V.ph!=='day')return;const left=(V.bx||[]).length;
 if(left&&performance.now()>sureT){sureT=performance.now()+3500;$('nightB').classList.add('sure');$('nightB').textContent='한 번 더 누르면 밤!';toast(`🎁 상자가 ${left}개 남았어요. 그래도 밤을 시작할까요?`);return}
 sureT=0;act({t:'go'})};
$('spellB').onclick=()=>{if(!V||V.pz)return;if(V.ph!=='night'){toast('마법은 밤에 먼지가 올 때 써요');return}
 if(V.ch<V.CH){toast(`🎁 상자 문제를 ${V.CH-V.ch}번 더 맞히면 마법을 쓸 수 있어요`);return}if(V.sp)return;act({t:'sp'})};
$('pzB').onclick=()=>{if(V)act({t:'pz',on:1})};
$('resumeB').onclick=()=>act({t:'pz',on:0});
$('quitB').onclick=()=>{if($('quitNote').textContent){leave();return}$('quitNote').textContent='정말 그만할까요? 한 번 더 누르면 처음 화면으로 가요'};
$('retryB').onclick=()=>act({t:'retry'});
$('againB').onclick=()=>{if(ROLE==='guest')return;startGame()};
$('homeB').onclick=leave;

/* ---------- 내 캐릭터: 땅을 누르면 걸어감 ---------- */
const me={x:CX,y:CY,tx:CX,ty:CY,f:1,w:0,go:null,rev:0,down:0};let mark=null;
function resetMe(){const p=homeXY(mySide);Object.assign(me,{x:p.x,y:p.y,tx:p.x,ty:p.y,f:mySide==='L'?1:-1,w:0,go:null,rev:0,down:0});camSnap=true}
const yardR=()=>RING[V?V.ring:1]+90;
function clampYard(x,y){const dx=x-CX,dy=(y-CY)/YS,d=Math.hypot(dx,dy),R=yardR();if(d<=R)return [x,y];return [CX+dx/d*R,CY+dy/d*R*YS]}
const busy=()=>!V||V.pz||V.ph==='won'||V.ph==='lost'||TQ.busy()||!$('pop').hidden||!$('morn').hidden;
function tapAt(wx,wy){if(busy()||me.down)return;
 let tgt=null,best=1e9;
 for(const [id,x,y] of V.bx||[]){const d=Math.hypot(x-wx,y-25-wy);if(d<55&&d<best){best=d;tgt={k:'box',id,x,y}}}
 if(!tgt)for(const s of SPOTS){if(s.ring>V.ring)continue;const d=Math.hypot(s.x-wx,s.y-20-wy);if(d<52&&d<best){best=d;tgt={k:'spot',id:s.id,x:s.x,y:s.y}}}
 mark={x:wx,y:wy,t:performance.now()};
 if(tgt){const dx=me.x-tgt.x,dy=me.y-tgt.y,d=Math.hypot(dx,dy)||1,stop=tgt.k==='box'?40:56;
  let [x,y]=d>stop?[tgt.x+dx/d*stop,tgt.y+dy/d*stop]:[me.x,me.y];[x,y]=clampYard(x,y);me.tx=x;me.ty=y;me.go=tgt}
 else{const [x,y]=clampYard(wx,wy);me.tx=x;me.ty=y;me.go=null}}
function moveMe(dt){if(V&&V.pz){me.w=0;return}if(me.down){me.w=0;me.tx=me.x;me.ty=me.y;me.go=null;return}
 const dx=me.tx-me.x,dy=me.ty-me.y,d=Math.hypot(dx,dy);
 if(d>1){const k=Math.min(1,230*dt/d);me.x+=dx*k;me.y+=dy*k;if(Math.abs(dx)>2)me.f=dx<0?-1:1;me.w=1}
 else{me.w=0;if(me.go){const g=me.go;me.go=null;arrive(g)}}}
/* 도착: 상자면 문제, 자리면 짓기·키우기 창 */
function arrive(g){if(busy())return;
 if(g.k==='box'){if(!(V.bx||[]).some(b=>b[0]===g.id)){toast('친구가 먼저 열었어요!');return}
  TQ.ask({lvl:myLvl,subj:SAVE.set.subj,title:`🎁 선물 상자! 맞히면 별사탕 +${TS.BOX_CANDY}`}).then(r=>{if(r.ok){ding();act({t:'box',id:g.id})}else if(!r.cancel)toast('아쉬워요! 상자를 다시 눌러서 또 해 봐요')});return}
 if(g.k==='spot'){if(V.ph!=='day'){toast(V.ph==='night'?NO.night:'아침 선물을 먼저 골라요');return}
  const b=(V.bd||[]).find(o=>o[0]===g.id);if(b)upPop(g.id,b);else buildPop(g.id)}}

/* ---------- 짓기·키우기 창 ---------- */
let sel=null;
const KIND_KO={tw:'타워 자리',wall:'울타리 자리',house:'집 자리'};
function buildPop(sid){const s=SPOTS[sid];sel=sid;const c=V.candy,list=Object.keys(BD).filter(k=>BD[k].spot===s.kind);
 $('popC').innerHTML=`<h3>${esc(KIND_KO[s.kind])}에 무엇을 지을까요?</h3>${s.kind==='wall'?'<p class="note">먼지가 오는 길 위예요. 울타리가 먼지를 막아요</p>':''}<div class="picks">`+list.map(k=>{const B=BD[k],lock=B.lock&&!(V.perks||[]).includes(B.lock);
  return `<button class="pick${lock?' lock':''}" data-k="${k}" ${!lock&&c<B.cost?'disabled':''}><span class="ic">${lock?'🔒':B.e}</span>${esc(B.ko)}<small class="en">${B.name}</small><small>${lock?'아침 선물로 받아요':esc(B.d)}</small><span class="cost">🍬 ${B.cost}</span></button>`}).join('')+
  `</div><p class="note">우리 별사탕 🍬 ${c}${c<10?' · 모자라면 🎁 상자를 열어요':''}</p><div class="row"><button class="btn alt" id="popX">닫기</button></div>`;
 $('pop').hidden=false;$('popX').onclick=()=>{$('pop').hidden=true;sel=null};
 $('popC').querySelectorAll('.pick').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(b.classList.contains('lock')){toast(NO.lock);return}$('pop').hidden=true;sel=null;ding();act({t:'b',s:sid,k})})}
function upPop(sid,b){const [,k,lv,hp]=b,B=BD[k];sel=sid;const c=V.candy,cost=lv<2?B.up[lv]:0;
 const info=B.hp?`튼튼함 ${hp}/${B.hp[lv]}`:B.give?`아침마다 🍬 ${B.give[lv]}`:`닿는 거리 ${B.range[lv]}`;
 $('popC').innerHTML=`<h3>${B.e} ${esc(B.ko)} <span style="color:#ffc23a">${'★'.repeat(lv+1)}${'☆'.repeat(2-lv)}</span></h3><p class="note">${esc(info)}</p>`+
  (lv>=2?'<p>제일 큰 단계예요! 멋져요</p><div class="row"><button class="btn alt" id="popX">닫기</button></div>':
  `<p>키우면 더 ${B.hp?'튼튼해져요':B.give?'별사탕을 많이 줘요':'멀리, 세게 해요'}.<br>이름 <b class="en">${B.name}</b> 를 맞혀요!</p><div class="row"><button class="btn sun" id="upB" ${c<cost?'disabled':''}>⬆ 키우기 🍬 ${cost}</button><button class="btn alt" id="popX">닫기</button></div>${c<cost?'<p class="note">별사탕이 모자라요. 🎁 상자를 열어 모아요</p>':''}`);
 $('pop').hidden=false;$('popX').onclick=()=>{$('pop').hidden=true;sel=null};
 const u=$('upB');if(u)u.onclick=()=>{$('pop').hidden=true;sel=null;
  TQ.ask({tower:B.name.toLowerCase(),icon:B.e,title:'키우기',canClose:true,okText:'쑥쑥! 잘했어요'}).then(r=>{if(r.ok)act({t:'u',s:sid})})}}

/* ---------- 아침 선물 고르기 (두 기기 모두 뜸, 먼저 고른 것으로) ---------- */
let mornKey='';
function mornUI(){const want=V&&V.ph==='pick'&&Array.isArray(V.pick)?V.n+':'+V.pick.join(','):'';
 if(want===mornKey)return;mornKey=want;if(!want){$('morn').hidden=true;return}
 $('pop').hidden=true;sel=null;
 $('mornC').innerHTML=`<h3>☀️ 아침이에요! 선물을 하나 골라요</h3>${V.grew?'<p>🌳 마당이 넓어졌어요! 새 자리에 지을 수 있어요</p>':''}<div class="picks">`+
  V.pick.filter(k=>PERK[k]).map(k=>`<button class="pick" data-k="${k}"><span class="ic">${PERK[k].e}</span>${esc(PERK[k].ko)}<small>${esc(PERK[k].d)}</small></button>`).join('')+
  `</div>${V.two?'<p class="note">둘 중 먼저 고른 선물을 받아요. 같이 이야기해서 골라요!</p>':''}`;
 $('morn').hidden=false;$('mornC').querySelectorAll('.pick').forEach(b=>b.onclick=()=>{ding(true);act({t:'pk',k:b.dataset.k})})}

/* ---------- 부모 메뉴 ---------- */
$('parentB').onclick=()=>{const a=12+Math.floor(Math.random()*8),b=3+Math.floor(Math.random()*7);
 $('parentC').innerHTML=`<h3>부모 메뉴</h3><p>어른 확인: <b class="en">${a} × ${b}</b> 는?</p><div class="set"><input id="pAns" inputmode="numeric" autocomplete="off"></div><p class="note" id="pNote"></p><div class="row"><button class="btn" id="pOk">확인</button><button class="btn alt" id="pX">닫기</button></div>`;
 $('parent').hidden=false;$('pX').onclick=()=>$('parent').hidden=true;
 $('pOk').onclick=()=>{if(+$('pAns').value===a*b)setUI();else{$('pNote').textContent='다시 계산해 봐요';$('pAns').value=''}}};
function setUI(){const s=SAVE.set,seg=(id,list,v)=>`<div class="seg" id="${id}">${list.map(([k,t])=>`<button data-v="${k}" class="${k===v?'on':''}">${t}</button>`).join('')}</div>`;
 $('parentC').innerHTML=`<h3>부모 메뉴</h3><div class="set"><label>아이 이름 (처음 화면에만 나와요)</label><input id="pName" maxlength="8" value="${esc(s.name)}">
  <label>문제 종류</label>${seg('pSubj',SUBJ,s.subj)}<label>먼지 빠르기</label>${seg('pSpeed',SPEED,s.speed)}</div>
  <p class="note">최고 기록: ${SAVE.best?'★'.repeat(SAVE.best):'아직 없어요'}</p><div class="row"><button class="btn" id="pSave">저장</button><button class="btn alt" id="pX">닫기</button></div>`;
 ['pSubj','pSpeed'].forEach(id=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;$(id).querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
 $('pX').onclick=()=>$('parent').hidden=true;
 $('pSave').onclick=()=>{s.name=$('pName').value.trim().slice(0,8);s.subj=$('pSubj').querySelector('.on').dataset.v;s.speed=$('pSpeed').querySelector('.on').dataset.v;save();$('parent').hidden=true;homeUI();toast('저장했어요')}}

/* ================= 그리기 (10밤 버티기와 같은 방식) ================= */
const cv=$('cv'),cx=cv.getContext('2d');let VW=0,VH=0,DPR=1,S=1;
const dark=document.createElement('canvas'),dx=dark.getContext('2d');
let camX=CX,camY=CY,camMode='me',camSnap=true,clock=0;
function resize(){const g=$('game');const w=g.clientWidth||innerWidth,h=g.clientHeight||innerHeight;if(!w||!h)return;DPR=Math.min(2,window.devicePixelRatio||1);
 VW=w;VH=h;cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);dark.width=Math.max(1,Math.round(w/2));dark.height=Math.max(1,Math.round(h/2));camSnap=true}
window.addEventListener('resize',resize);window.addEventListener('orientationchange',()=>setTimeout(resize,200));
$('mapB').onclick=()=>{camMode=camMode==='me'?'all':'me';$('mapB').textContent=camMode==='me'?'🗺':'🐾'};
function scaleFor(){if(camMode==='all'){const R=RING[V?V.ring:1]+230;return Math.min(VW/(R*2),VH/(R*2*YS+120))}return Math.min(VW/900,VH/560)}
function camera(dt){const S2=scaleFor(),tx=camMode==='all'?CX:me.x,ty=camMode==='all'?CY-20:me.y-40;
 if(camSnap){S=S2;camX=tx;camY=ty;camSnap=false}else{const a=Math.min(1,dt*6);S+=(S2-S)*a;camX+=(tx-camX)*Math.min(1,dt*8);camY+=(ty-camY)*Math.min(1,dt*8)}
 const hw=VW/2/S,hh=VH/2/S;camX=Math.max(Math.min(hw-40,CX),Math.min(Math.max(W-hw+40,CX),camX));camY=Math.max(Math.min(hh-40,CY),Math.min(Math.max(H-hh+40,CY),camY))}
const toWorld=(sx,sy)=>[(sx-VW/2)/S+camX,(sy-VH/2)/S+camY];
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();const [x,y]=toWorld(e.clientX-r.left,e.clientY-r.top);tapAt(x,y)});

/* 바탕 풀밭: 한 번만 그림 (camp/game.js makeGround 와 같은 색·꽃) */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
let ground=null;
function makeGround(){const g=document.createElement('canvas');g.width=W/2;g.height=H/2;const c=g.getContext('2d');c.scale(.5,.5);
 c.fillStyle='#8fd16f';c.fillRect(0,0,W,H);const r=rng(5);
 for(let i=0;i<520;i++){c.fillStyle=r()<.5?'#86c866':'#9ad979';c.beginPath();c.ellipse(r()*W,r()*H,20+r()*50,12+r()*24,0,0,7);c.fill()}
 for(let i=0;i<170;i++){c.fillStyle=['#fff','#ffd6e4','#fff2a8','#cfe3ff'][r()*4|0];const x=r()*W,y=r()*H;for(let k=0;k<5;k++){c.beginPath();c.arc(x+Math.cos(k*1.26)*4,y+Math.sin(k*1.26)*4,3,0,7);c.fill()}c.fillStyle='#ffc23a';c.beginPath();c.arc(x,y,2.4,0,7);c.fill()}
 c.fillStyle='#e9d29c';c.beginPath();c.ellipse(CX,CY,170,122,0,0,7);c.fill();c.fillStyle='#f2dfae';c.beginPath();c.ellipse(CX,CY,135,96,0,0,7);c.fill();
 c.strokeStyle='#5c9c48';c.lineWidth=10;c.strokeRect(5,5,W-10,H-10);ground=g}
/* 마당 둘레 숲: 마당이 넓어지면 그만큼 나무가 비켜남. 8방향 길 자리는 비워 둠 */
const TREES=[];(()=>{const r=rng(11);for(let i=0;i<900&&TREES.length<260;i++){const x=60+r()*(W-120),y=60+r()*(H-120),dx=x-CX,dy=(y-CY)/YS,d=Math.hypot(dx,dy);if(d<RING[1]+110)continue;
 const a=Math.atan2(dy,dx);if(TS.DIRS.some(b=>{let q=Math.abs(a-b)%(Math.PI*2);q=Math.min(q,Math.PI*2-q);return q<Math.PI/2&&Math.sin(q)*d<75}))continue;
 if(TREES.some(t=>Math.hypot(t.x-x,t.y-y)<58))continue;TREES.push({x,y,d,e:r()<.7?'🌳':'🌲',s:58+r()*26})}})();

const EC={};let ECn=0;
function emo(e,size){const k=e+size;if(EC[k])return EC[k];if(++ECn>300){for(const q in EC)delete EC[q];ECn=1}const px=Math.ceil(size*S*DPR*1.3)+4;const c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d');x.font=`${Math.round(size*S*DPR)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(e,px/2,px/2+size*S*DPR*.06);return EC[k]=c}
function dEmo(e,x,y,size){const q=Math.max(8,Math.round(size/4)*4);const c=emo(e,q);const w=c.width/(S*DPR)*size/q;cx.drawImage(c,x-w/2,y-w/2,w,w)}
/* 지도 전체 보기처럼 크기가 많이 바뀌면 그림 글자를 새로 만든다 */
let lastS=0;function emoReset(){if(Math.abs(S-lastS)/(lastS||1)>.15){for(const q in EC)delete EC[q];ECn=0;lastS=S}}
function shadow(x,y,rx){cx.fillStyle='rgba(0,0,0,.15)';cx.beginPath();cx.ellipse(x,y,rx,rx*.3,0,0,7);cx.fill()}
function label(s,x,y,sz,col){cx.font=`bold ${sz||16}px Jua,"Baloo 2",sans-serif`;cx.textAlign='center';cx.textBaseline='alphabetic';cx.lineWidth=4;cx.strokeStyle='rgba(31,42,90,.75)';cx.strokeText(s,x,y);cx.fillStyle=col||'#fff';cx.fillText(s,x,y)}
function lvStars(x,y,lv){for(let i=0;i<=lv;i++)dEmo('⭐',x+(i-lv/2)*14,y,13)}

/* 캐릭터 그림: chr() 를 그림으로 한 번만 */
const SPR={};
function makeSprites(){CHARS.forEach(([w])=>{const img=new Image();img.onload=()=>{SPR[w]=img};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -180 160 190" width="160" height="190">${chr(w,'happy')}</svg>`)})}
const WALK={};
function walkAnim(k,o,dt){const w=WALK[k]||(WALK[k]={x:o.x,y:o.y,ph:0,amt:0,fs:o.f||1});const sp=dt>0?Math.hypot(o.x-w.x,o.y-w.y)/dt:0;w.x=o.x;w.y=o.y;
 const moving=sp>18&&sp<1500&&!o.down;w.amt+=((moving?1:0)-w.amt)*Math.min(1,dt*10);if(moving)w.ph+=dt*Math.min(sp,260)*.055;
 w.fs+=((o.f||1)-w.fs)*Math.min(1,dt*14);return Object.assign({},o,{wph:w.ph,wamt:w.amt,fs:w.fs})}
const disp={};
function smooth(k,x,y,dt){const d=disp[k]||(disp[k]={x,y});if(Math.hypot(x-d.x,y-d.y)>300){d.x=x;d.y=y}const a=Math.min(1,dt*12);d.x+=(x-d.x)*a;d.y+=(y-d.y)*a;return d}

/* --- 소품 --- */
function drawRoad(P){cx.lineJoin='round';cx.lineCap='round';const line=()=>{cx.beginPath();P.pts.forEach((p,i)=>i?cx.lineTo(p.x,p.y):cx.moveTo(p.x,p.y))};
 line();cx.strokeStyle='#d9b77a';cx.lineWidth=74;cx.stroke();line();cx.strokeStyle='#e9d29c';cx.lineWidth=56;cx.stroke()}
function drawPad(s,day){const B={tw:'🐱',wall:'🪵',house:'🏠'}[s.kind];cx.fillStyle=day?'rgba(160,122,74,.35)':'rgba(160,122,74,.18)';cx.beginPath();cx.ellipse(s.x,s.y,40,16,0,0,7);cx.fill();
 if(!day)return;cx.save();cx.setLineDash([7,6]);cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=3;cx.beginPath();cx.ellipse(s.x,s.y,40,16,0,0,7);cx.stroke();cx.restore();
 cx.globalAlpha=.45;dEmo(B,s.x,s.y-22,34);cx.globalAlpha=1;const c={tw:BD.cat.cost,wall:BD.wall.cost,house:BD.house.cost}[s.kind];label('🍬'+c,s.x,s.y+30,14,V.candy>=c?'#fff':'#ffc2d6')}
function drawTower(s,k,lv,night){const x=s.x,y=s.y,B=BD[k];shadow(x,y,34);
 /* 나무 받침 + 둥근 단 (10밤 버티기 울타리와 같은 나무색) */
 cx.fillStyle='#c8925a';cx.strokeStyle='#8a5a2b';cx.lineWidth=3;const h=30+lv*8;
 cx.beginPath();cx.moveTo(x-22,y);cx.lineTo(x-17,y-h);cx.lineTo(x+17,y-h);cx.lineTo(x+22,y);cx.closePath();cx.fill();cx.stroke();
 cx.beginPath();cx.moveTo(x-17,y-h*.45);cx.lineTo(x+17,y-h*.45);cx.stroke();
 cx.fillStyle=k==='cat'?'#ffd6e4':k==='sun'?'#fff2a8':'#cfe3ff';cx.beginPath();cx.ellipse(x,y-h,30,11,0,0,7);cx.fill();cx.stroke();
 const sz=38+lv*7,bob=Math.sin(clock*3+x)*2;
 if(k==='fan'){cx.save();cx.translate(x,y-h-sz*.45+bob);cx.rotate(clock*(night?8:1.5));const q=Math.max(8,Math.round(sz/4)*4),c=emo('🌀',q),w=c.width/(S*DPR)*sz/q;cx.drawImage(c,-w/2,-w/2,w,w);cx.restore()}
 else dEmo(B.e,x,y-h-sz*.45+bob,sz);
 lvStars(x,y+14,lv)}
function drawFence(s,lv,hp){const mh=BD.wall.hp[lv],a=Math.max(.35,hp/mh),big=lv>=2;cx.globalAlpha=a;cx.fillStyle=big?'#b07a44':lv===1?'#bf8a50':'#c8925a';cx.strokeStyle='#8a5a2b';cx.lineWidth=3;
 const ps=big?[-30,-15,0,15,30]:lv===1?[-27,-9,9,27]:[-18,0,18],hg=big?52:lv===1?48:42,x=s.x,y=s.y;
 for(const o of ps){cx.beginPath();cx.moveTo(x+o-6,y);cx.lineTo(x+o-6,y-hg+8);cx.lineTo(x+o,y-hg);cx.lineTo(x+o+6,y-hg+8);cx.lineTo(x+o+6,y);cx.closePath();cx.fill();cx.stroke()}
 const w=(ps[ps.length-1]-ps[0])+24;cx.fillRect(x-w/2,y-28,w,7);cx.fillRect(x-w/2,y-14,w,7);if(big){cx.fillStyle='#8a8a8a';cx.fillRect(x-w/2,y-40,w,6)}cx.globalAlpha=1;
 if(hp<mh){cx.fillStyle='rgba(31,42,90,.5)';cx.fillRect(x-28,y+10,56,6);cx.fillStyle=hp/mh>.5?'#3cc9a0':hp/mh>.25?'#ffc23a':'#ff4f7b';cx.fillRect(x-28,y+10,56*Math.max(0,hp)/mh,6)}else lvStars(x,y+16,lv)}
function drawHouse(s,lv){const x=s.x,y=s.y,w=60+lv*8,h=36+lv*4;shadow(x,y,w*.6);
 cx.fillStyle='#f6e2b3';cx.strokeStyle='#8a5a2b';cx.lineWidth=3;cx.fillRect(x-w/2,y-h,w,h);cx.strokeRect(x-w/2,y-h,w,h);
 cx.fillStyle=['#ff8fb3','#b48cff','#5aa8ff'][lv]||'#ff8fb3';cx.beginPath();cx.moveTo(x-w/2-8,y-h);cx.lineTo(x,y-h-30-lv*4);cx.lineTo(x+w/2+8,y-h);cx.closePath();cx.fill();cx.stroke();
 cx.fillStyle='#a8743f';cx.fillRect(x-7,y-20,14,20);cx.fillStyle='#bfe6ff';cx.fillRect(x+w/2-20,y-h+8,12,11);cx.strokeRect(x+w/2-20,y-h+8,12,11);
 dEmo('🍬',x-w/2+14,y-h+16,18);lvStars(x,y+14,lv)}
let jarFlash=-9;
function drawJar(){const x=CX,y=CY;shadow(x,y+4,56);
 /* 나무 받침대 */
 cx.fillStyle='#8a5a2b';cx.fillRect(x-46,y-10,92,10);cx.fillRect(x-40,y,8,6);cx.fillRect(x+32,y,8,6);
 const red=clock-jarFlash<.5,w=64,h=74,top=y-10-h;
 cx.fillStyle=red?'rgba(255,120,150,.7)':'rgba(225,243,255,.85)';cx.strokeStyle='#fff';cx.lineWidth=4;
 cx.beginPath();cx.moveTo(x-w/2+12,top);cx.arcTo(x-w/2,top,x-w/2,top+12,12);cx.lineTo(x-w/2,y-22);cx.arcTo(x-w/2,y-10,x-w/2+12,y-10,12);cx.lineTo(x+w/2-12,y-10);cx.arcTo(x+w/2,y-10,x+w/2,y-22,12);cx.lineTo(x+w/2,top+12);cx.arcTo(x+w/2,top,x+w/2-12,top,12);cx.closePath();cx.fill();cx.stroke();
 cx.fillStyle='#ff6f9f';cx.fillRect(x-w/2+4,top-12,w-8,14);cx.fillStyle='#ffd6e4';cx.fillRect(x-w/2+4,top-12,w-8,4);
 const n=Math.min(16,V?V.jar:TS.JARMAX),cols=['#ff6f9f','#ffc23a','#4f8dff','#3cc9a0','#b07cff'];
 for(let i=0;i<n;i++){const px=x-21+(i%4)*14,py=y-22-Math.floor(i/4)*14;cx.fillStyle=cols[i%5];cx.beginPath();cx.arc(px,py,6.5,0,7);cx.fill()}
 cx.fillStyle='rgba(255,255,255,.55)';cx.fillRect(x-w/2+8,top+8,6,h-24);
 /* 체력 고리 (10밤 버티기 모닥불 고리와 같음) */
 const f=V?V.jar/V.jmax:1;cx.lineWidth=7;cx.strokeStyle='rgba(31,42,90,.3)';cx.beginPath();cx.arc(x,y-50,72,Math.PI*.8,Math.PI*2.2);cx.stroke();
 cx.strokeStyle=f>.5?'#ffc23a':f>.25?'#ff8a3d':'#ff4f7b';cx.beginPath();cx.arc(x,y-50,72,Math.PI*.8,Math.PI*.8+Math.PI*1.4*f);cx.stroke()}
function drawBox(id,x,y){const b=Math.sin(clock*4+id)*3;cx.fillStyle='rgba(255,226,120,.4)';cx.beginPath();cx.arc(x,y-24,34+Math.sin(clock*5+id)*4,0,7);cx.fill();shadow(x,y,22);dEmo('🎁',x,y-24+b,40)}
/* 먼지: 10밤 버티기 몬스터와 같은 말랑한 모양, 먼지 빛깔 */
const DC={dust:['#dcd6ea','#a59cbf'],hop:['#ecdcff','#b48cff'],puff:['#cfc8de','#8f86a8'],boss:['#a596e0','#6f5fb3']};
function drawDust(id,k,x,y,hp,f,st){const E=EN[k]||EN.dust,r=E.r,c=DC[k]||DC.dust,sq=1+Math.sin(clock*7+id)*.08;
 shadow(x,y,r);const hop=k==='hop'?Math.abs(Math.sin(clock*8+id))*14:0,sh=st?Math.sin(clock*40)*2:0,y0=y-hop;
 cx.save();cx.translate(x+sh,y0);cx.scale(sq,2-sq);
 cx.fillStyle=c[0];cx.strokeStyle=c[1];cx.lineWidth=3;
 cx.beginPath();cx.moveTo(-r,0);cx.quadraticCurveTo(-r*1.15,-r*.9,-r*.6,-r*1.35);cx.quadraticCurveTo(-r*.3,-r*1.9,r*.15,-r*1.65);cx.quadraticCurveTo(r*.75,-r*1.85,r*.85,-r*1.2);cx.quadraticCurveTo(r*1.2,-r*.7,r,0);cx.closePath();cx.fill();cx.stroke();
 cx.fillStyle='rgba(255,255,255,.55)';cx.beginPath();cx.ellipse(-r*.4,-r*1.2,r*.2,r*.12,-.5,0,7);cx.fill();
 if(k==='boss'){cx.strokeStyle='rgba(255,255,255,.7)';cx.lineWidth=3;cx.beginPath();for(let a=0;a<7;a+=.35){const rr=r*.09*a,t=a+clock*4;a===0?cx.moveTo(Math.cos(t)*rr,-r*.75+Math.sin(t)*rr*.6):cx.lineTo(Math.cos(t)*rr,-r*.75+Math.sin(t)*rr*.6)}cx.stroke()}
 const ex=r*.3*(f||1);cx.fillStyle='#1f2a5a';cx.beginPath();cx.ellipse(-r*.3+ex*.3,-r*.8,r*.11,r*.16,0,0,7);cx.ellipse(r*.3+ex*.3,-r*.8,r*.11,r*.16,0,0,7);cx.fill();
 cx.fillStyle='#ffb3cb';cx.beginPath();cx.ellipse(-r*.55,-r*.5,r*.14,r*.08,0,0,7);cx.ellipse(r*.55,-r*.5,r*.14,r*.08,0,0,7);cx.fill();
 cx.restore();
 if(k==='boss')dEmo('👑',x,y0-r*1.95,46);
 if(hp<100){const w=Math.max(30,r*2),by=y0-r*2-(k==='boss'?30:8);cx.fillStyle='rgba(31,42,90,.5)';cx.fillRect(x-w/2,by,w,6);cx.fillStyle='#ff4f7b';cx.fillRect(x-w/2,by,w*hp/100,6)}}
function drawPlayer(p,mine,two){const img=SPR[p.ch];
 cx.fillStyle='rgba(0,0,0,.15)';cx.beginPath();cx.ellipse(p.x,p.y,24,8,0,0,7);cx.fill();
 if(mine){cx.strokeStyle='rgba(255,255,255,.8)';cx.lineWidth=3;cx.beginPath();cx.ellipse(p.x,p.y,30,11,0,0,7);cx.stroke()}
 cx.save();cx.translate(p.x,p.y);if(p.down){cx.rotate(1.35*(p.f||1));cx.globalAlpha=.75}
 const wa=p.wamt||0,wp=p.wph||0,step=Math.abs(Math.sin(wp));
 const bob=p.down?0:-step*7*wa+Math.sin(clock*3)*1.2*(1-wa),hh=78,ww=hh*160/190;
 if(!p.down)cx.rotate(Math.sin(wp)*.08*wa);const fs=p.fs==null?(p.f<0?-1:1):(Math.abs(p.fs)<.15?.15*Math.sign(p.fs||1):p.fs);
 cx.scale(fs*(1+.04*step*wa),1-.05*step*wa);
 if(img)cx.drawImage(img,-ww/2,-hh+bob,ww,hh);else{cx.fillStyle='#fff';cx.beginPath();cx.arc(0,-30,26,0,7);cx.fill()}
 cx.restore();cx.globalAlpha=1;
 if(p.down){dEmo('💫',p.x,p.y-60,30);label(`${p.down}초 쉬어요`,p.x,p.y-84,17,'#ffd6e4')}
 else{const m=p.mhp||3;for(let i=0;i<m;i++)dEmo(i<p.hp?'❤️':'🤍',p.x-(m-1)*10+i*20,p.y-92,16)}
 if(two)label(mine?'나':'친구',p.x,p.y+24,16)}

/* --- 효과 --- */
let FX=[],flashT=-9;
function addFx(f){if(!f||typeof f!=='object'||FX.length>=90)return;const o=Object.assign({},f,{t:0});
 if(o.k==='jar')jarFlash=clock;if(o.k==='flash')flashT=clock;
 if(o.k==='dusk'){banner('🌙 밤이 됐어요','먼지 구름을 막아요!',2200)}
 FX.push(o)}
const FXLIFE={pop:1.3,poof:.5,shot:.28,hit:.4,sun:.4,wind:.4,bite:.4,ouch:.7};
function drawFx(dt){FX=FX.filter(f=>(f.t+=dt)<(FXLIFE[f.k]||0));
 for(const f of FX){const p=f.t/FXLIFE[f.k];
  if(f.k==='pop'){cx.globalAlpha=Math.max(0,1-p);label(String(f.s||'✨').slice(0,12),f.x,f.y-f.t*40,22);cx.globalAlpha=1}
  else if(f.k==='poof'){cx.globalAlpha=1-p;cx.fillStyle='#fff';for(let i=0;i<6;i++){const a=i*1.05;cx.beginPath();cx.arc(f.x+Math.cos(a)*f.t*90,f.y-20+Math.sin(a)*f.t*90,10*(1-p),0,7);cx.fill()}cx.globalAlpha=1}
  else if(f.k==='shot'){dEmo(String(f.e||'🧶'),f.x1+(f.x2-f.x1)*p,f.y1+(f.y2-f.y1)*p-Math.sin(p*Math.PI)*30,22)}
  else if(f.k==='hit'){cx.globalAlpha=1-p;cx.strokeStyle='#fff';cx.lineWidth=5;cx.beginPath();cx.arc(f.x,f.y,26+p*20,-1,1.2);cx.stroke();dEmo(String(f.e||'🐾'),f.x,f.y-10-p*20,24);cx.globalAlpha=1}
  else if(f.k==='sun'||f.k==='wind'){cx.globalAlpha=1-p;cx.strokeStyle=f.k==='sun'?'#ffc23a':'#8fd3f5';cx.lineWidth=8;cx.beginPath();cx.ellipse(f.x,f.y,Math.max(1,(f.r||140)*p),Math.max(1,(f.r||140)*p*YS),0,0,7);cx.stroke();cx.globalAlpha=1}
  else if(f.k==='bite'){cx.globalAlpha=1-p;dEmo('💢',f.x+10,f.y-40-p*10,18);cx.globalAlpha=1}
  else if(f.k==='ouch'){cx.globalAlpha=1-p;dEmo('💔',f.x,f.y-110-p*20,24);cx.globalAlpha=1}}}

/* --- 한 장면 --- */
function render(dt){clock+=dt;if(!V||!VW)return;if(!ground)makeGround();emoReset();
 cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#5c9c48';cx.fillRect(0,0,cv.width,cv.height);
 const T=()=>cx.setTransform(S*DPR,0,0,S*DPR,(VW/2-camX*S)*DPR,(VH/2-camY*S)*DPR);T();
 cx.drawImage(ground,0,0,W,H);
 const hw=VW/2/S,hh=VH/2/S,vis=(x,y)=>x>camX-hw-100&&x<camX+hw+100&&y>camY-hh-100&&y<camY+hh+160;
 const day=V.ph==='day',night=V.ph==='night'||V.ph==='lost',R=RING[V.ring]||RING[1];
 /* 마당 가장자리: 옅은 점선 */
 cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=6;cx.setLineDash([2,16]);cx.lineCap='round';cx.beginPath();cx.ellipse(CX,CY,R+40,(R+40)*YS,0,0,7);cx.stroke();cx.setLineDash([]);
 /* 먼지가 오는 흙길(열린 방향 모두) */
 TS.openDirs(V.ring).forEach(i=>drawRoad(TS.pathFor(i,V.ring)));
 /* 바닥 자리 */
 const built={};(V.bd||[]).forEach(b=>built[b[0]]=b);
 SPOTS.forEach(s=>{if(s.ring<=V.ring&&!built[s.id]&&vis(s.x,s.y))drawPad(s,day)});
 if(sel!=null&&SPOTS[sel]){const s=SPOTS[sel];cx.strokeStyle='#fff';cx.lineWidth=4;cx.beginPath();cx.ellipse(s.x,s.y,46,19,0,0,7);cx.stroke()}
 if(mark&&performance.now()-mark.t<600){const a=(performance.now()-mark.t)/600;cx.strokeStyle=`rgba(255,255,255,${1-a})`;cx.lineWidth=3;cx.beginPath();cx.ellipse(mark.x,mark.y,10+24*a,(10+24*a)*.4,0,0,7);cx.stroke()}
 /* 깊이(y) 순서대로 세워 그리기 */
 const items=[];
 TREES.forEach(t=>{if(t.d>R+110&&vis(t.x,t.y))items.push([t.y,()=>{shadow(t.x,t.y,26);dEmo(t.e,t.x,t.y-t.s*.42,t.s)}])});
 (V.bd||[]).forEach(([sid,k,lv,hp])=>{const s=SPOTS[sid];if(!s||!BD[k]||!vis(s.x,s.y))return;items.push([s.y,()=>k==='wall'?drawFence(s,lv,hp):k==='house'?drawHouse(s,lv):drawTower(s,k,lv,night)])});
 (V.bx||[]).forEach(([id,x,y])=>vis(x,y)&&items.push([y,()=>drawBox(id,x,y)]));
 items.push([CY,drawJar]);
 const seen={};
 (V.en||[]).forEach(([id,k,x,y,hp,f,st])=>{let q={x,y};if(ROLE==='guest')q=smooth('e'+id,x,y,dt);seen['e'+id]=1;if(vis(q.x,q.y))items.push([q.y,()=>drawDust(id,k,q.x,q.y,hp,f,st)])});
 for(const k in disp)if(k[0]==='e'&&!seen[k])delete disp[k];
 const pl=V.pl||{};
 for(const sd in pl){const a=pl[sd];if(!a||!a[9])continue;const mine=sd===mySide;
  let o={x:a[0],y:a[1],f:a[2],hp:a[4],mhp:a[5],down:a[6],ch:a[8]};
  if(mine){o.x=me.x;o.y=me.y;o.f=me.f}else{const d=smooth('p'+sd,a[0],a[1],dt);o.x=d.x;o.y=d.y}
  o=walkAnim('p'+sd,o,dt);items.push([o.y,()=>drawPlayer(o,mine,V.two)])}
 items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
 /* 오늘 밤 먼지가 올 쪽 표시(낮) */
 if(day)(V.sides||[]).forEach(i=>{const P=TS.pathFor(i,V.ring),p=TS.posOn(P,200),b=Math.sin(clock*6)*4;dEmo('⚠️',p.x,p.y-30+b,44);dEmo('🌫️',p.x,p.y+14,30)});
 /* 밤: 어둡게 덮고 병·타워·친구 둘레만 밝게 (10밤 버티기와 같은 방법) */
 const nt=night?.66:V.ph==='pick'?.12:0;
 if(nt>0&&dark.width>1){dx.setTransform(1,0,0,1,0,0);dx.globalCompositeOperation='source-over';dx.clearRect(0,0,dark.width,dark.height);dx.fillStyle=`rgba(14,20,60,${nt})`;dx.fillRect(0,0,dark.width,dark.height);
  if(night){dx.globalCompositeOperation='destination-out';const sx=x=>(x-camX)*S/2+dark.width/2,sy=y=>(y-camY)*S/2+dark.height/2;
   const hole=(x,y,r)=>{const g=dx.createRadialGradient(sx(x),sy(y),0,sx(x),sy(y),r*S/2);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.6,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');dx.fillStyle=g;dx.beginPath();dx.arc(sx(x),sy(y),r*S/2,0,7);dx.fill()};
   hole(CX,CY-40,260+Math.sin(clock*4)*6);(V.bd||[]).forEach(([sid,k])=>{const s=SPOTS[sid];if(!s||k==='wall')return;hole(s.x,s.y-40,k==='house'?120:170)});
   for(const sd in pl){const a=pl[sd];if(a&&a[9])hole(sd===mySide?me.x:a[0],(sd===mySide?me.y:a[1])-30,150)}}
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(dark,0,0,cv.width,cv.height);T()}
 drawFx(dt);
 cx.setTransform(1,0,0,1,0,0);
 if(V.sl){cx.fillStyle='rgba(120,180,255,.12)';cx.fillRect(0,0,cv.width,cv.height)}
 if(clock-flashT<.5){cx.fillStyle=`rgba(255,255,230,${.8*(1-(clock-flashT)/.5)})`;cx.fillRect(0,0,cv.width,cv.height)}}

/* ---------- 위쪽 글씨·버튼 ---------- */
let lastPh='',endShown=false;
function hud(){if(!V)return;
 const nt=V.ph==='night'||V.ph==='lost';
 $('hN').textContent=nt?`🌙 ${V.n+1}번째 밤 / ${V.N}`:V.ph==='won'?'🎉 다 지켰어요':`☀️ ${Math.min(V.N,V.n+1)}번째 낮`;
 $('hJar').textContent=`🫙 ${V.jar}/${V.jmax}`;$('hCandy').textContent=`🍬 ${V.candy}`;
 const info=V.pz?'잠깐 멈췄어요':V.sp?'✨ 마법 문제를 풀어요!':nt?`먼지 ${V.left}`:V.ph==='day'?`🎁 ${(V.bx||[]).length}`:'';
 $('hInfo').textContent=info;$('hInfo').hidden=!info;
 const nb=$('nightB');nb.hidden=V.ph!=='day';if(sureT&&performance.now()>sureT)sureT=0;if(!sureT){nb.classList.remove('sure');nb.textContent=V.n+1>=V.N?'🌙 마지막 밤 시작':'🌙 밤 시작'}
 const ready=V.ch>=V.CH&&V.ph==='night'&&!V.sp;$('spellB').classList.toggle('ready',ready);
 $('spellB').textContent=`✨ ${V.two?'함께 ':''}마법 ${Math.min(V.ch,V.CH)}/${V.CH}`;
 $('pause').hidden=!V.pz;if(!V.pz)$('quitNote').textContent='';
 mornUI();
 /* 내 캐릭터: 쓰러지면 멈추고, 일어나면 병 옆 제자리로 */
 const a=V.pl&&V.pl[mySide];if(a){me.down=a[6]|0;if(a[7]!==me.rev){me.rev=a[7];me.x=me.tx=a[0];me.y=me.ty=a[1];me.go=null}}
 if(V.ph!==lastPh){
  if(V.ph==='lost'){$('pop').hidden=true;sel=null;$('lost').hidden=false;try{say('Oh no!','lulu')}catch(e){}}else $('lost').hidden=true;
  if(V.ph==='night'&&lastPh==='day'){tip('fight','밤에는 냥이도 가까운 먼지를 저절로 콩콩 때려요');if(V.n===0)tip('spell','상자 문제를 6번 맞히면 ✨ 마법을 쓸 수 있어요')}
  if(V.ph==='pick'&&lastPh==='night'){ding(true);try{say('Good morning!','lulu')}catch(e){}}
  if(V.ph==='day'&&lastPh==='pick')banner(`☀️ ${V.n+1}번째 낮`,V.n+1>=V.N?'마지막 밤에는 회오리 대장이 와요!':'상자를 열고 더 지어요',2400);
  if(V.ph==='won'&&!endShown){endShown=true;$('pop').hidden=true;sel=null;
   if(V.st>SAVE.best){SAVE.best=V.st;save()}
   $('endStars').innerHTML=[0,1,2].map(i=>`<span class="${i<V.st?'':'off'}">★</span>`).join('');
   $('endInfo').textContent=`${V.N}밤을 버텼어요 · 별사탕 병 ${V.jar}칸 · 맞힌 문제 ${V.wd}개`+(V.two?' · 둘이 함께 해냈어요!':'');
   $('againB').hidden=ROLE==='guest';$('end').hidden=false;ding(true)}
  if(V.ph!=='won'){endShown=false;$('end').hidden=true}
  lastPh=V.ph}}

/* ---------- 돌리기 ---------- */
let last=performance.now(),sendT=0,outFx=[];
function loop(now){const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
 const on=!$('game').hidden;
 if(V&&on)moveMe(dt);
 if(G&&ROLE!=='guest'){TS.setPl(G,mySide,me.x,me.y,me.f,me.w);TS.step(G,dt);
  if(G.fx.length){G.fx.forEach(f=>{addFx(f);if(link)outFx.push(f)});G.fx=[]}
  if(G.msg.length){G.msg.forEach(t=>{toast(t);if(link)link.send({t:'msg',m:t})});G.msg=[]}
  V=TS.view(G);sendT-=dt;if(link&&sendT<=0){sendT=.1;link.send({t:'s',v:V,fx:outFx.slice(-40)});outFx=[]}}
 if(ROLE==='guest'&&link&&V){sendT-=dt;if(sendT<=0){sendT=.1;link.send({t:'mv',x:Math.round(me.x),y:Math.round(me.y),f:me.f,w:me.w})}}
 if(on&&V){if(!VW)resize();camera(dt);render(dt);hud()}
 requestAnimationFrame(loop)}
makeSprites();
requestAnimationFrame(loop);
window.addEventListener('beforeunload',()=>{if(link){try{link.send({t:'bye'})}catch(e){}}});

homeUI();
if(TEST)window.__tw={get G(){return G},get V(){return V},get ROLE(){return ROLE},get side(){return mySide},act,doAct,me,get cam(){return camMode},
 tapWorld:(x,y)=>tapAt(x,y),tapScreen:(x,y)=>{const r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+(x-camX)*S+VW/2,clientY:r.top+(y-camY)*S+VH/2,bubbles:true}))},
 arrive,resize,get S(){return S}};
})();
