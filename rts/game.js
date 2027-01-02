/* 냥냥 기지 대작전 — 화면·연결·그리기 (docs/RTS.md)
   혼자 하기와 방을 만든 태블릿은 rts/sim.js 로 규칙을 돌리고, 들어온 태블릿은 모습(view)만 받아 그린다.
   각 태블릿은 자기 기지(아빠=dad 왼쪽, 아이=kid 오른쪽)를 맡는다. 사람이 없는 기지는 컴퓨터 고양이가 맡는다.
   조작: 지도를 끌면 둘러보기(두 손가락으로 크게·작게), 내 친구를 누르면 고르기(두 번 누르면 같은 친구 모두), 고른 뒤 땅·먼지·둥지·자원을 누르면 명령.
   길게 누르면 "여기 보세요" 별 표시. 본부를 누르면 일꾼, 친구의 집을 누르면 친구 만들기. 금빛 바위를 누르면 문제.
   손님이 보내는 것: hello{who} · o{ids,x,y,tk,tid} · mk{k,fast} · wk · bd{k,x,y} · gold{id} · met · gift{r} · ping{x,y,h} · pz{on} · retry · bonus{n} · bye
   방 만든 쪽이 보내는 것: hi{started} · start{map,side} · s{v,fx} · msg{m} · bye */
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='lulu-rts';
const SUBJ=[['mix','섞어서'],['math','수학'],['en','영어'],['know','상식'],['nons','넌센스']];
function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
 if(!s||s.v!==1)s={v:1};s.set=s.set&&typeof s.set==='object'?s.set:{};
 if(typeof s.set.name!=='string')s.set.name='';s.set.name=String(s.set.name).slice(0,8);
 if(!SUBJ.some(x=>x[0]===s.set.subj))s.set.subj='mix';
 if(s.who!=='dad')s.who='kid';s.stars=s.stars&&typeof s.stars==='object'?s.stars:{};s.map=[1,2,3,4].includes(s.map)?s.map:1;s.open=s.open===1?1:0;return s}
let SAVE=load();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch(e){}};
const kidName=()=>SAVE.set.name||'아이';
const bat=t=>{const c=String(t).charCodeAt(String(t).length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28>0};
const jo=(t,a,b)=>t+(bat(t)?a:b);
/* 부를 때 이름: 아빠 / 아이 이름 (받침 있으면 '이'를 붙임) */
const whoName=w=>w==='dad'?'아빠':kidName()+(bat(kidName())?'이':'');
const {W,H,UNIT,BLD,MON,MAPS,CFG,other}=RS;
const mapUnlocked=id=>id===1||SAVE.open===1||(SAVE.stars[id-1]|0)>0;

/* ---------- 그림 ---------- */
const ART={};
['u_goat.webp','u_beaver.webp','u_boar.webp','u_bee.webp','u_frog.webp','u_eagle.webp','u_penguin.webp','u_lion.webp','world3_0.jpg','world3_1.jpg','world3_2.jpg','world3_3.jpg','world4_0.jpg','world4_1.jpg','world4_2.jpg','world4_3.jpg','mini3.jpg','mini4.jpg','m_rock.webp','m_spit.webp','m_mender.webp','m_mole.webp','b_market.webp','camp_nest.webp','guard.webp','g_cat.webp','world1_0.jpg','world1_1.jpg','world1_2.jpg','world1_3.jpg','world2_0.jpg','world2_1.jpg','world2_2.jpg','world2_3.jpg','mini1.jpg','mini2.jpg','u_bear.webp','u_turtle.webp','u_rabbit.webp','u_fox.webp','b_lab.webp','b_den.webp','b_store.webp','b_farm.webp','m_bat.webp','m_wind.webp','kid_idle.webp','dad_idle.webp','u_dog.webp','u_sq.webp','u_hog.webp','u_owl.webp',
 'w_none.webp','w_fish.webp','w_wood.webp','w_gem.webp','b_hq_dad.webp','b_hq_kid.webp','b_house.webp','b_nest.webp','acorn.webp',
 'r_fish.webp','r_wood.webp','r_gem.webp','r_gold.webp','i_fish.webp','i_wood.webp','i_gem.webp','i_star.webp','i_heart.webp','i_paw.webp','star.webp',
 'm_soot.webp','m_bunny.webp','m_split.webp','m_shade.webp']
 .forEach(f=>{const im=new Image();im.decoding='async';im.src='rts/art/'+f;ART[f.replace(/\..*$/,'')]=im});
const ok=im=>im&&im.complete&&im.naturalWidth>0;
const IMG={goat:'u_goat',beaver:'u_beaver',boar:'u_boar',bee:'u_bee',frog:'u_frog',eagle:'u_eagle',penguin:'u_penguin',lion:'u_lion',rock:'m_rock',spit:'m_spit',mender:'m_mender',mole:'m_mole',hero_dad:'dad_idle',hero_kid:'kid_idle',knight:'g_cat',dog:'u_dog',sq:'u_sq',hog:'u_hog',owl:'u_owl',bear:'u_bear',turtle:'u_turtle',rabbit:'u_rabbit',fox:'u_fox',bat:'m_bat',wind:'m_wind',soot:'m_soot',bunny:'m_bunny',split:'m_split',mini:'m_soot',shade:'m_shade'};
const HT={goat:92,beaver:88,boar:104,bee:70,frog:76,eagle:96,penguin:82,lion:118,rock:84,spit:62,mender:72,mole:72,hero_dad:112,hero_kid:106,knight:94,dog:96,sq:90,hog:76,owl:86,bear:124,turtle:106,rabbit:86,fox:94,bat:70,wind:160,worker:62,soot:70,bunny:64,split:92,mini:44,shade:76};
const RI={f:'i_fish',w:'i_wood',g:'i_gem'},RN={f:'생선',w:'장작',g:'반짝돌'};
const NI={fish:'r_fish',wood:'r_wood',gem:'r_gem',gold:'r_gold'},NH={fish:150,wood:120,gem:120,gold:118};
const EM={goat:'🐐',beaver:'🦫',boar:'🐗',bee:'🐝',frog:'🐸',eagle:'🦅',penguin:'🐧',lion:'🦁',knight:'🐱',hero_dad:'😺',hero_kid:'😺',dog:'🐶',sq:'🐿️',hog:'🦔',owl:'🦉',bear:'🐻',turtle:'🐢',rabbit:'🐰',fox:'🦊'};
const BIMG={market:'b_market',house:'b_house',lab:'b_lab',den:'b_den',tower:'acorn',store:'b_store',farm:'b_farm'},BH={market:150,hq:210,house:150,lab:175,den:170,tower:150,store:140,farm:120};
const icon=(r,h)=>`<img src="rts/art/${RI[r]}.webp" alt="${RN[r]}" style="height:${h||24}px">`;
const costHTML=(c,res)=>['f','w','g'].filter(k=>c[k]).map(k=>`<span class="cost${res&&res[k]<c[k]?' no':''}">${icon(k)}${c[k]}</span>`).join(' ');

/* ---------- 상태 ---------- */
let ROLE='',mySide='kid',G=null,V=null,link=null,room=null,byeSent=false,guestBye=false,curMap=1;
let prevV=null,vAt=0,vInt=.05;
const bonusNext={dad:0,kid:0};
const cam={x:0,y:0,z:1};
let sel=new Set(),placing=null,pings=[],fx=[],marks=[],fog=null,fogCv=null,fogDirty=true,grid=null;

/* ---------- 화면 전환·알림 ---------- */
function show(id){['home','wait','join','game'].forEach(s=>$(s).hidden=s!==id);document.body.classList.toggle('playing',id==='game');
 if(id==='game')requestAnimationFrame(resize);if(id==='home'){homeUI();if(typeof bgmStop==='function'&&bgm.timer)bgmStop()}}
const toasts=[];let toastOn=false;
function toast(t){if(!t)return;if(toasts.length>3)toasts.shift();toasts.push(t);if(!toastOn)nextToast()}
function nextToast(){const t=toasts.shift();if(!t){toastOn=false;$('toast').hidden=true;return}toastOn=true;$('toast').textContent=t;$('toast').hidden=false;setTimeout(nextToast,2300)}
let bt=null;function banner(m,sub,ms){const el=$('banner');el.innerHTML=`<b>${esc(m)}</b>${sub?`<small>${esc(sub)}</small>`:''}`;el.classList.add('on');clearTimeout(bt);bt=setTimeout(()=>el.classList.remove('on'),ms||2600)}
const ding=big=>{try{chime(!!big)}catch(e){}};
const canTalk=()=>{try{if(typeof T!=='undefined'&&T)return true}catch(e){}return !!window.speechSynthesis};
const speak=(t,w)=>{try{hush();say(t,w||'lulu',.85)}catch(e){}};

/* ---------- 처음 화면 ---------- */
function homeUI(){document.querySelectorAll('.wh').forEach(b=>b.classList.toggle('on',b.dataset.who===SAVE.who));$('kidName').textContent=kidName();
 if(!mapUnlocked(SAVE.map))SAVE.map=1;
 $('maps').innerHTML=MAPS.map(m=>{const st=SAVE.stars[m.id]|0,un=mapUnlocked(m.id);return`<button type="button" class="mp${SAVE.map===m.id?' on':''}" data-m="${m.id}"${un?'':' disabled'}><img src="rts/art/mini${m.id}.jpg" alt=""><b>${m.id}. ${esc(m.name)}</b><small>${un?(st?'★'.repeat(st)+'☆'.repeat(3-st):'새 지도!'):'🔒 앞 지도를 깨면 열려요'}</small></button>`}).join('');
 document.querySelectorAll('.mp').forEach(b=>b.onclick=()=>{SAVE.map=b.dataset.m|0;save();homeUI()})}
document.querySelectorAll('.wh').forEach(b=>b.onclick=()=>{SAVE.who=b.dataset.who==='dad'?'dad':'kid';save();homeUI()});
$('soloB').onclick=()=>{ROLE='solo';mySide=SAVE.who;startGame(SAVE.map)};
$('hostB').onclick=makeRoom;
async function makeRoom(){ROLE='host';mySide=SAVE.who;link=null;show('wait');$('code').textContent='····';$('waitMsg').textContent='방을 만드는 중…';$('startB').disabled=true;
 try{room=await NET.host(c=>{link=c;c.onmsg=hostMsg},guestLeft,st=>{if(ROLE==='host'&&!G&&!link)$('waitMsg').textContent=st==='down'?'인터넷이 잠깐 끊겼어요. 다시 잇는 중… (번호는 그대로예요)':'다른 태블릿에서 방 들어가기를 누르고 이 번호를 넣어요'})}
 catch(e){room=null;$('waitMsg').textContent='방을 만들지 못했어요. 인터넷 연결을 확인하고 다시 해 봐요.';return}
 if(ROLE!=='host'){try{room.close()}catch(e){}room=null;return}
 $('code').textContent=room.code;waitUI()}
function waitUI(){if(ROLE!=='host'||G)return;$('startB').disabled=false;
 $('waitMsg').innerHTML=link?`<b>${esc(whoName(other(mySide)))} 태블릿이 들어왔어요!</b>`:'다른 태블릿에서 <b>방 들어가기</b>를 누르고 이 번호를 넣어요';
 $('startB').textContent=link?'▶ 같이 시작!':'▶ 혼자 먼저 시작'}
$('startB').onclick=()=>{if(ROLE==='host')startGame(SAVE.map)};
$('waitBack').onclick=leave;
let jc='';
const JOINERR={nohost:'그 번호의 방을 찾지 못했어요. 번호가 맞는지, 방을 만든 태블릿 화면이 켜져 있는지 보고 다시 눌러요',nosignal:'인터넷에 연결되지 않았어요. 와이파이를 확인하고 다시 해 봐요'};
$('keys').innerHTML=['1','2','3','4','5','6','7','8','9','','0','⌫'].map(k=>k?`<button class="k en" data-k="${k}">${k}</button>`:'<span></span>').join('');
$('keys').onclick=e=>{const b=e.target.closest('.k');if(!b||link||ROLE!=='guest')return;const k=b.dataset.k;
 if(k==='⌫')jc=jc.slice(0,-1);else if(jc.length<4)jc+=k;drawCode();if(jc.length===4)joinRoom()};
function drawCode(){$('jcode').innerHTML=[0,1,2,3].map(i=>`<span>${jc[i]||''}</span>`).join('')}
$('joinB').onclick=()=>{ROLE='guest';jc='';link=null;drawCode();show('join');$('joinMsg').textContent='방을 만든 태블릿의 번호 4자리를 눌러요'};
$('joinBack').onclick=leave;
async function joinRoom(){$('joinMsg').textContent='연결하는 중…';const slow=setTimeout(()=>{$('joinMsg').textContent='조금 더 걸려요. 다른 길로 찾는 중이에요…'},8000);
 let c;try{c=await NET.join(jc,hostLost)}catch(e){clearTimeout(slow);const k=e&&e.code||e;$('joinMsg').innerHTML=esc(JOINERR[k]||JOINERR.nohost)+(e&&e.diag?`<br><small class="diag">${esc(k+' · '+e.diag)}</small>`:'');jc='';drawCode();return}
 clearTimeout(slow);if(ROLE!=='guest'){try{c.close()}catch(e){}return}
 link=c;link.onmsg=guestMsg;link.send({t:'hello',who:SAVE.who});$('joinMsg').textContent='연결됐어요! 방을 만든 태블릿에서 시작을 누르면 시작해요'}
function hostLost(){link=null;if(ROLE!=='guest'||byeSent)return;closeModals();$('gone').hidden=false}
$('goneB').onclick=()=>{$('gone').hidden=true;leave()};

/* ---------- 게임 시작·끝 ---------- */
function startGame(map){curMap=map;const two=ROLE==='host'&&!!link;const hum={dad:mySide==='dad'||two,kid:mySide==='kid'||two};
 G=RS.newGame({map,human:hum,bonus:{...bonusNext}});bonusNext.dad=bonusNext.kid=0;
 V=RS.view(G);prevV=null;vAt=performance.now();vInt=RS.DT*1000;closeModals();enterGame();
 if(link)link.send({t:'start',map,side:other(mySide)})}
let selBld=null;
function bldHit(x,y,own){for(const b of V.b){if(own?b[2]!==mySide:b[2]===mySide)continue;const h=BH[b[1]]||150;if(Math.abs(b[3]-x)<h*.48&&y<b[4]+28&&y>b[4]-h*.92)return b}return null}
function openBld(b){if(b[1]==='market')marketPanel();else if(b[1]==='lab')labPanel();else if(['tower','store','farm'].includes(b[1]))toast(`${BLD[b[1]].ko}: ${BLD[b[1]].d}`);else if(b[7]<100)toast(`${b[1]==='hq'?'본부':BLD[b[1]].ko}를 짓는 중이에요 (${b[7]}%)`);else friendPanel()}
let rallying=false,groups=[[],[],[]];
function enterGame(){if(typeof bgmStart==='function'){bgmSong('calm');bgmStart()}bonusOn=null;bonusAt=0;bonusPlay=0;if($('bq'))$('bq').hidden=true;selBld=null;rallying=false;groups=[[],[],[]];grpUI();sel.clear();placing=null;fx=[];marks=[];pings=[];metW=-1;wonShown=false;lostShown=false;lastWave=-1;lastSh=-1;
 grid=RS.grid(MAPS.find(m=>m.id===curMap));fog=new Uint8Array(RS.GW*RS.GH);fogDirty=true;show('game');
 const M=MAPS.find(m=>m.id===curMap);const [hx,hy]=M.hq[mySide];resize();centerOn(hx,hy-200);
 banner(`${curMap}. ${M.name}`,`${whoName(mySide)} 기지를 맡았어요! 일꾼이 자원을 캐는 동안 친구를 만들어요`,3800);
 drawSel();setTimeout(()=>{if(V&&V.t<15)toast('친구 만들기를 눌러 첫 친구를 만들어 봐요!')},4200)}
function leave(){const r=room,l=link;room=null;link=null;
 if(l){byeSent=true;try{l.send({t:'bye'})}catch(e){}setTimeout(()=>{try{l.close()}catch(e){}byeSent=false},300)}
 if(r)setTimeout(()=>{try{r.close()}catch(e){}},300);
 G=null;V=null;ROLE='';closeModals();$('mq').hidden=true;try{hush()}catch(e){}show('home')}
function closeModals(){['pop','pause','lost','won','gone','parent'].forEach(m=>$(m).hidden=true);quiz=null}

function act(m){if(ROLE==='guest'){link&&link.send(m);return}if(G)doAct(mySide,m)}
function tell(side,t){if(side===mySide||ROLE==='solo')toast(t);else if(link)link.send({t:'msg',m:t})}
const NO={res:'자원이 모자라요. 일꾼이 더 캐 올 때까지 기다려요',cap:'친구가 가득해요 (20마리까지)',role:'이 친구는 다른 기지에서 만들어요. 서로 부탁해요!',lock:'다음 지도에서 만날 수 있어요',nohouse:'친구의 집이 있어야 해요',noden:'큰 굴이 있어야 해요',req:'먼저 지어야 하는 건물이 있어요',nolab:'별빛 연구소가 있어야 해요',hqlv:'본부를 2단계로 올리면 만들 수 있어요',
 max:'더는 지을 수 없어요',far:'본부 가까이에 지어요',spot:'여기엔 지을 수 없어요. 빈 풀밭을 눌러요',busy:'본부가 바빠요. 조금 뒤에 눌러요',no:'지금은 할 수 없어요',gone:'친구가 먼저 가져갔어요!',late:'별똥별 시간이 지났어요'};
function doAct(side,m){if(!G||!m||typeof m!=='object')return;
 if(m.t==='pz'){G.pz=m.on?1:0;return}
 if(m.t==='retry'){if(G.ph==='lost'){G=RS.retry(G);sendStart();V=RS.view(G);prevV=null;enterGameIfHost()}return}
 if(m.t==='bonus'){bonusNext[side]=Math.max(0,Math.min(30,(m.n|0)*10));return}
 if(G.pz||G.ph!=='play')return;
 if(m.t==='o'){RS.order(G,side,(Array.isArray(m.ids)?m.ids:[]).slice(0,60).map(x=>x|0),m.x,m.y,String(m.tk||''),m.tid|0)}
 else if(m.t==='mk'){const k=String(m.k||''),r=RS.makeUnit(G,side,k,!!m.fast);if(r==='ok'){const sec=UNIT[k].from==='den'?9:UNIT[k].from==='hq'?8:6;tell(side,`${jo(UNIT[k].ko,'을','를')} 만드는 중이에요 (${sec}초)`);ding()}else tell(side,NO[r]||NO.no)}
 else if(m.t==='up'){const k=String(m.k||''),r=RS.research(G,side,k,!!m.fast);tell(side,r==='ok'?`${RS.UPG[k].ko} 연구를 시작했어요 (12초)`:r==='busy'?'연구소가 다른 연구 중이에요':r==='max'?'다 키웠어요!':NO[r]||NO.no);if(r==='ok')ding()}
 else if(m.t==='hqup'){const r=RS.hqUp(G,side,m.n|0);tell(side,r==='ok'?'본부를 올리는 중이에요':r==='max'?'본부가 이미 가장 커요':r==='busy'?'벌써 올리는 중이에요':NO[r]||NO.no);if(r==='ok')ding()}
 else if(m.t==='trade'){const r=RS.trade(G,side,m.i|0,m.n|0,!!m.good);if(r!=='ok')tell(side,r==='nomarket'?'고양이 시장이 있어야 해요':NO[r]||NO.no)}
 else if(m.t==='tame'){const r=RS.tame(G,side,m.id|0,!!m.good);if(r==='tfar')tell(side,'내 친구나 일꾼이 더 가까이 가야 해요');else if(r==='miss')tell(side,'앗, 숨어 버렸어요. 8초 뒤에 다시 해 봐요');else if(r==='petmax')tell(side,'영웅 친구는 3마리까지예요');else if(r==='wait')tell(side,'아직 숨어 있어요');else if(r==='gone')tell(side,'벌써 다른 곳으로 갔어요');else if(r!=='ok')tell(side,NO[r]||NO.no)}
 else if(m.t==='skill'){const r=RS.skill(G,side,!!m.good);if(r==='cd')tell(side,'기술을 다시 쓰려면 조금 기다려요');else if(r==='nohero')tell(side,'대장 고양이가 쉬는 중이에요')}
 else if(m.t==='rally'){RS.rally(G,side,m.x,m.y)}
 else if(m.t==='bonus'){const k=['res','rush','heal','hero','boost'].includes(m.r)?m.r:'res';RS.bonus(G,side,k)}
 else if(m.t==='fix'){const r=RS.fix(G,side,m.id|0);tell(side,r==='ok'?'🔨 가까운 일꾼이 고치러 가요 (체력 10마다 장작 1)':r==='full'?'벌써 튼튼해요':r==='nowk'?'고칠 일꾼이 없어요':NO.no)}
 else if(m.t==='wk'){const r=RS.makeWorker(G,side);tell(side,r==='ok'?'꼬마 일꾼을 부르는 중이에요':NO[r]||NO.no)}
 else if(m.t==='bd'){const k=RS.BUILDABLE.includes(m.k)?m.k:'tower';const r=RS.build(G,side,k,m.x,m.y);tell(side,r==='ok'?`${jo(BLD[k].ko,'을','를')} 짓기 시작했어요!`:NO[r]||NO.no);if(r==='ok')ding()}
 else if(m.t==='gold'){const r=RS.gold(G,side,m.id|0);if(r==='ok'){tell(side,'금빛 바위! 생선 20·장작 20·반짝돌 10을 받았어요');ding(true)}else tell(side,NO[r]||NO.no)}
 else if(m.t==='met'){const r=RS.meteor(G,side);if(r==='wait')tell(side,`맞았어요! ${whoName(other(side))}도 맞히면 별똥별이 떨어져요`);else if(r==='late')tell(side,NO.late)}
 else if(m.t==='gift'){const rk=String(m.r||''),r=RS.gift(G,side,rk);if(r==='ok'){tell(side,`${whoName(other(side))}에게 ${RN[rk]} 10개를 보냈어요`);tell(other(side),`${whoName(side)}가 ${RN[rk]} 10개를 보냈어요! 🎁`)}else tell(side,`${jo(RN[rk]||'자원','이','가')} 10개 있어야 보낼 수 있어요`)}
 else if(m.t==='ping'){RS.ping(G,side,m.x,m.y,!!m.h);if(m.h)tell(other(side),`📣 ${whoName(side)}: 도와줘! 우리 기지로 와 줘요`)}}
function sendStart(){if(link)link.send({t:'start',map:G.map,side:other(mySide)})}
function enterGameIfHost(){closeModals();enterGame()}

function hostMsg(m){if(!m||typeof m!=='object'||ROLE!=='host'||!link)return;
 if(m.t==='hello'){link.send({t:'hi',started:!!G});
  if(G){RS.setHuman(G,other(mySide),true);sendStart();toast(`${whoName(other(mySide))}가 들어왔어요! 이제 둘이 함께해요`)}else{toast('다른 태블릿이 들어왔어요!');waitUI()}return}
 if(m.t==='bye'){guestBye=true;return}
 if(G)doAct(other(mySide),m)}
function guestLeft(){link=null;const bye=guestBye;guestBye=false;
 if(G){RS.setHuman(G,other(mySide),false);toast(bye?'다른 태블릿이 그만했어요. 그 기지는 컴퓨터 고양이가 맡아요':'연결이 끊겼어요. 같은 방 번호로 다시 들어올 수 있어요')}else waitUI()}
function guestMsg(m){if(!m||typeof m!=='object'||ROLE!=='guest'||!link)return;
 if(m.t==='hi'){}
 else if(m.t==='start'){mySide=m.side==='dad'?'dad':'kid';curMap=MAPS.some(x=>x.id===m.map)?m.map:1;closeModals();V=null;prevV=null;enterGame()}
 else if(m.t==='s'&&m.v&&typeof m.v==='object'){gotView(m.v,120);if(Array.isArray(m.fx))m.fx.slice(0,60).forEach(addFx);if($('game').hidden&&m.v.map){curMap=m.v.map;enterGame()}}
 else if(m.t==='msg')toast(String(m.m||'').slice(0,90));
 else if(m.t==='bye'){link=null;closeModals();$('gone').hidden=false}}
function gotView(v,int){prevV=V;V=v;vAt=performance.now();vInt=int}

/* ---------- 문제 ---------- */
const SPK='<svg viewBox="0 0 24 24" width="24" height="24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const nums=(ans,d)=>shuf([...new Set([ans,...shuf(d.map(x=>ans+x).filter(x=>x>=0&&x!==ans))].slice(0,3))]).map(v=>({v,label:String(v)}));
/* 게임 속 숫자로 내는 이야기 문제와 동물 영어 문제를 섞어서 낸다 */
function storyQ(){const r=V&&V.res?V.res[mySide]:{f:40,w:30,g:10};const t=ri(0,3);
 if(t===0){const f=Math.max(25,r.f|0)%1000;return{subj:'math',title:'생선 셈',text:`생선이 ${f}개 있어요. 강아지를 만들면 20개를 써요. 남는 생선은 몇 개일까요?`,choices:nums(f-20,[10,-10,1,-1,20]),answer:f-20,explain:`${f} − 20 = ${f-20}`}}
 if(t===1){const n=ri(3,9);return{subj:'math',title:'곱셈 이야기',text:`일꾼 고양이가 생선을 5개씩 날라요. ${n}번 나르면 모두 몇 개일까요?`,choices:nums(5*n,[5,-5,1,10]),answer:5*n,explain:`5 × ${n} = ${5*n}`}}
 if(t===2){const n=ri(2,8);return{subj:'math',title:'장작 셈',text:`다람쥐 한 마리에 장작이 10개 들어요. 다람쥐 ${n}마리를 만들려면 장작이 몇 개 필요할까요?`,choices:nums(10*n,[10,-10,1,-1]),answer:10*n,explain:`10 × ${n} = ${10*n}`}}
 const a=ri(12,48),b=ri(11,39);return{subj:'math',title:'반짝돌 셈',text:`아빠 기지에 반짝돌 ${a}개, ${whoName('kid')} 기지에 ${b}개가 있어요. 모두 몇 개일까요?`,choices:nums(a+b,[10,-10,1,-1,2]),answer:a+b,explain:`${a} + ${b} = ${a+b}`}}
const ANI=[['goat','🐐'],['frog','🐸'],['bee','🐝'],['eagle','🦅'],['penguin','🐧'],['lion','🦁'],['pig','🐗'],['dog','🐶'],['cat','🐱'],['owl','🦉'],['squirrel','🐿️'],['hedgehog','🦔'],['bear','🐻'],['rabbit','🐰'],['fish','🐟'],['bird','🐦'],['fox','🦊']];
function animalQ(){const [a,...rest]=shuf(ANI);const ch=shuf([a,...rest.slice(0,2)]);return{subj:'en',title:'동물 영어 듣기',text:'잘 듣고 맞는 동물을 골라요',say:a[0],choices:ch.map(([w,e])=>({v:w,em:e,say:w})),answer:a[0],explain:`${a[1]} ${a[0]}`}}
function makeQ(){const s=SAVE.set.subj,x=Math.random();
 if((s==='mix'&&x<.22)||(s==='math'&&x<.3))return storyQ();
 if((s==='mix'&&x<.36)||(s==='en'&&x<.3))return animalQ();
 return Q3.make({subj:s})}
const checkQ=(q,v)=>q.check?q.check(v):(typeof Q3!=='undefined'&&q.kind?Q3.check(q,v):String(q.answer)===String(v));
/* qHTML: 문제를 el 안에 그리고, 고르면 done(good) */
function drawQ(el,q,head,sub,done){const isMath=q.subj==='math'&&/^[\d ]+[+−×÷][\d ]+= \?$/.test(q.text);const emCh=q.choices.every(c=>c.em&&!c.label);
 el.innerHTML=(head?`<h3>${head}</h3>`:'')+(sub?`<div class="qleft">${sub}</div>`:'')+`<div class="qleft">${esc(q.title)}</div>`+
  (isMath?`<div class="qmath en">${esc(q.text)}</div>`:`<div class="qt">${esc(q.text)}</div>`)+(q.big?`<div class="qbig">${esc(q.big)}</div>`:'')+
  (q.say?`<button class="spk qspk">${SPK} 다시 듣기</button>`+(canTalk()?'':`<div class="qleft">이 기기는 소리를 못 내요. 읽어 봐요: <b class="en">${esc(q.say)}</b></div>`):'')+`<div class="qc${emCh?' em':''}"></div><div class="qf"></div>`;
 const sp=el.querySelector('.qspk');if(sp){sp.onclick=()=>speak(q.say);setTimeout(()=>speak(q.say),250)}
 const C=el.querySelector('.qc');let lock=false;
 q.choices.forEach(c=>{const b=document.createElement('button');b.className='qo'+(c.label&&/^[\x00-\x7f]+$/.test(c.label)?' en':'');b.innerHTML=c.em&&!c.label?esc(c.em):esc(c.label);
  b.onclick=()=>{if(lock)return;lock=true;const good=checkQ(q,c.v);if(c.say)speak(c.say);C.querySelectorAll('button').forEach(x=>x.disabled=true);b.classList.add(good?'good':'bad');
   const F=el.querySelector('.qf');if(good){F.textContent='딩동! 맞았어요';F.className='qf ok';ding(true)}else{F.innerHTML='정답: <b>'+esc(q.explain)+'</b>';F.className='qf no'}
   if(q.subj==='en'&&q.say&&!c.say)setTimeout(()=>speak(q.say),300);done(good)};C.appendChild(b)})}
let quiz=null;
function askQ(head,sub,onDone,closeLabel,fixed){const q=fixed||makeQ();quiz={q};$('pop').hidden=false;const C=$('popC');
 C.innerHTML=`<button class="x" id="qx" aria-label="닫기">✕</button><div id="qBody"></div>`;
 $('qx').onclick=()=>{$('pop').hidden=true;quiz=null;onDone(null)};
 drawQ($('qBody'),q,head,sub,good=>{setTimeout(()=>{if(!quiz)return;$('pop').hidden=true;quiz=null;onDone(good)},good?900:2300)})}

/* 함께 문제(별똥별): 먼지 무리가 오면 두 태블릿에 같은 때 나온다. 둘이 맞히면 별똥별 */
let metW=-1,metDone=false;
function metUI(){const m=V&&V.met;if(!m){if(!$('mq').hidden)$('mq').hidden=true;metW=-1;return}
 if(m.w!==metW){metW=m.w;metDone=false;newMet()}
 const L=$('mqLeft');if(L)L.textContent=m.left+'초';
 if(m.ok&&m.ok[mySide]&&!metDone){metDone=true;$('mq').innerHTML=`<h3>⭐ 맞았어요!</h3><div class="qt">${V.hum[other(mySide)]?esc(whoName(other(mySide)))+'도 맞히면 별똥별이 떨어져요':'별똥별이 떨어져요!'}</div>`}}
function newMet(){const el=$('mq');el.hidden=false;const q=makeQ();
 drawQ(el,q,'⭐ 함께 문제! <span class="qleft" id="mqLeft"></span>',V&&V.hum&&V.hum.dad&&V.hum.kid?'둘이 모두 맞히면 별똥별이 먼지에게 떨어져요':'맞히면 별똥별이 먼지에게 떨어져요',good=>{
  if(good)act({t:'met'});else setTimeout(()=>{if(V&&V.met&&V.met.w===metW&&!metDone)newMet()},2200)})}

/* ---------- 보너스 문제: 가끔 왼쪽에 나와요. 맞히면 이득, 안 풀어도 그만 ---------- */
const BONUS_TXT=(k,n)=>k==='rush'?'만드는 중인 친구·연구·본부가 바로 끝났어요':k==='heal'?'내 친구 모두 다 나았고 10초 동안 더 세져요':k==='hero'?'대장 기술을 바로 다시 쓸 수 있어요':k==='boost'?'일꾼이 45초 동안 두 배로 빨리 캐요':`생선·장작 ${n}개, 반짝돌 ${Math.round(n/2)}개를 받았어요`;
const BONUS_ASK={res:'생선·장작·반짝돌 듬뿍',rush:'만드는 중인 것 바로 완성',heal:'내 친구 모두 회복 + 힘 세짐',hero:'대장 기술 바로 다시 쓰기',boost:'일꾼 45초 동안 두 배 빨리'};
let bonusAt=0,bonusOn=null,bonusPlay=0;
function bonusPick(){const mine=(V.b||[]).filter(b=>b[2]===mySide);const c=[];if(mine.some(b=>b[8]))c.push('rush','rush');const H=V.hero&&V.hero[mySide];if(H&&(H.cd>8||H.back))c.push('hero');
 if(V.e.some(e=>e[2]===mySide&&e[1]!=='worker'&&e[5]<e[6]*.7))c.push('heal','heal');c.push('res','res','boost');return c[Math.floor(Math.random()*c.length)]}
function bonusTick(dt){if(!V||V.ph!=='play'||V.pz)return;bonusPlay+=dt;const el=$('bq');
 if(!bonusOn){if(!bonusAt)bonusAt=35;if(bonusPlay>=bonusAt&&$('mq').hidden){bonusOn={k:bonusPick(),until:bonusPlay+30,open:false};bonusCard()}return}
 if(!bonusOn.open){const L=$('bqLeft');if(L)L.textContent=Math.max(0,Math.ceil(bonusOn.until-bonusPlay))+'초';if(bonusPlay>bonusOn.until||!$('mq').hidden)bonusEnd()}}
function bonusEnd(){bonusOn=null;bonusAt=bonusPlay+40+Math.random()*25;$('bq').hidden=true}
function bonusCard(){const el=$('bq');el.hidden=false;el.className='';
 el.innerHTML=`<button class="x" id="bqx" aria-label="닫기">✕</button><h3>⭐ 보너스 문제 <span class="qleft" id="bqLeft"></span></h3><div class="qt">맞히면: <b>${BONUS_ASK[bonusOn.k]}</b></div><button class="btn" id="bqGo">풀기</button>`;
 $('bqx').onclick=bonusEnd;$('bqGo').onclick=()=>{bonusOn.open=true;el.className='open';const q=makeQ();
  drawQ(el,q,'⭐ 보너스 문제','맞히면: '+BONUS_ASK[bonusOn.k],good=>{if(good)act({t:'bonus',r:bonusOn.k});setTimeout(bonusEnd,good?1100:2800)})}}
/* ---------- 단추·창 ---------- */
const myRes=()=>V&&V.res?V.res[mySide]:{f:0,w:0,g:0};
const myUnits=()=>Object.keys(UNIT).filter(k=>(UNIT[k].side===mySide||UNIT[k].side==='both')&&!UNIT[k].hero);
function friendPanel(){if(!V)return;const r=myRes();const cnt=V.cnt[mySide];
 const mb=k=>(V.b||[]).filter(b=>b[2]===mySide&&b[1]===k&&b[7]>=100);
 const busy=(V.b||[]).filter(b=>b[2]===mySide&&(b[1]==='house'||b[1]==='den')&&b[8]).map(b=>`${EM[b[9]]||''} ${b[10]}%`).join(' · ');
 const hl=V.hqlv?V.hqlv[mySide]:1;
 const cards=myUnits().map(k=>{const U=UNIT[k];const lk=U.from==='hq'?hl<(U.hqlv||1):!mb(U.from).length;
  return`<button class="pick" data-k="${k}"${lk?' disabled':''}><img src="rts/art/${IMG[k]}.webp" alt=""><b>${esc(U.ko)}</b><small class="en">${U.en}</small><small>${esc(DESC[k])}</small><div>${lk?(U.from==='hq'?`🔒 본부를 ${U.hqlv||2}단계로 올리면 만나요`:U.from==='den'?'🔒 큰 굴이 있어야 해요':'🔒 친구의 집이 있어야 해요'):costHTML(U.cost,r)}</div></button>`}).join('');
 const lab=mb('lab').length;
 $('pop').hidden=false;$('popC').innerHTML=`<button class="x" id="px">✕</button><h3>친구 만들기</h3><div class="qleft">친구 ${cnt.f}/${V.cap[mySide]} · 친구의 집은 6초, 큰 굴은 9초 걸려요. 보너스 문제를 맞히면 바로 완성될 때도 있어요${busy?' · 만드는 중 '+busy:''}</div><div class="picks">${cards}</div>
  <div class="row"><button class="btn alt" id="pw"><img src="rts/art/w_none.webp" alt="" style="height:34px;vertical-align:middle"> 꼬마 일꾼 (${costHTML(UNIT.worker.cost,r)}) ${V.cnt[mySide].w}/${V.capW[mySide]}</button>${lab?'<button class="btn night" id="pl">🔭 연구소</button>':''}<button class="btn night" id="ph">🏰 본부 ${hl}단계${hl<3?' → 올리기':''}</button></div>`;
 $('px').onclick=()=>$('pop').hidden=true;
 $('pw').onclick=()=>{act({t:'wk'});$('pop').hidden=true};if($('pl'))$('pl').onclick=labPanel;$('ph').onclick=hqPanel;
 document.querySelectorAll('#popC .pick').forEach(b=>b.onclick=()=>{const k=b.dataset.k,U=UNIT[k];
  if(!RS.canPay(myRes(),U.cost)){toast(NO.res);return}if(V.cnt[mySide].f>=V.cap[mySide]){toast(NO.cap);return}
  speak(U.en);act({t:'mk',k})})}
function hqPanel(){if(!V)return;const r=myRes();const lv=V.hqlv[mySide];const h=(V.b||[]).find(b=>b[2]===mySide&&b[1]==='hq');const busy=h&&h[9]&&String(h[9]).startsWith('hq:');
 const nx=lv+1,c=RS.HQUP[nx];
 const eff=nx===2?'친구 +4마리, 일꾼 +2마리, 지을 수 있는 땅이 넓어지고, 고양이 기사를 만날 수 있어요':'친구 +4마리, 일꾼 +2마리, 땅이 더 넓어지고 본부가 더 튼튼해져요';
 $('pop').hidden=false;$('popC').innerHTML=`<button class="x" id="px">✕</button><h3>🏰 본부 올리기</h3>`+(lv>=3?`<div class="qt">본부가 가장 큰 3단계예요! 🎉</div>`:busy?`<div class="qt">본부를 올리는 중이에요 (${h[10]}%)</div>`:
  `<div class="qt">${lv}단계 → <b>${nx}단계</b></div><div class="qleft">${eff}</div><div class="qleft">${nx===2?15:20}초 걸려요. 보너스 문제를 맞히면 바로 끝날 때도 있어요</div><div class="row"><button class="btn" id="hgo">${costHTML(c,r)} 올리기 시작</button></div>`);
 $('px').onclick=()=>$('pop').hidden=true;
 if($('hgo'))$('hgo').onclick=()=>{if(!RS.canPay(myRes(),c)){toast(NO.res);return}act({t:'hqup',n:0});$('pop').hidden=true}}
function marketPanel(){if(!V)return;const r=myRes();const st=marketPanel.n||(marketPanel.n={});
 const row=(D,i)=>{const n=st[i]||1;return`<div class="deal"><span><img src="rts/art/${RI[D.from]}.webp" alt="">${D.a}개 → <img src="rts/art/${RI[D.to]}.webp" alt="">${D.b}개</span><span class="n"><button data-m="${i}">−</button><b class="en">×${n}</b><button data-p="${i}">+</button></span><button class="go" data-i="${i}"${r[D.from]<D.a*n?' disabled':''}>바꾸기</button></div>`};
 $('pop').hidden=false;$('popC').innerHTML=`<button class="x" id="px">✕</button><h3>🛒 고양이 시장</h3><div class="qleft">몇 번 바꿀지 고르고 바꾸기를 눌러요. 예: 생선 3개씩 2번 내면 6개를 내고 장작 4개를 받아요</div>${RS.DEALS.map(row).join('')}`;
 $('px').onclick=()=>$('pop').hidden=true;
 document.querySelectorAll('#popC [data-m]').forEach(b=>b.onclick=()=>{const i=+b.dataset.m;st[i]=Math.max(1,(st[i]||1)-1);marketPanel()});
 document.querySelectorAll('#popC [data-p]').forEach(b=>b.onclick=()=>{const i=+b.dataset.p;st[i]=Math.min(5,(st[i]||1)+1);marketPanel()});
 document.querySelectorAll('#popC .go').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,D=RS.DEALS[i],n=st[i]||1;if(myRes()[D.from]<D.a*n){toast(NO.res);return}
  act({t:'trade',i,n,good:false})})}
function labPanel(){if(!V)return;const r=myRes();const up=V.up[mySide];const lab=(V.b||[]).find(b=>b[2]===mySide&&b[1]==='lab'&&b[7]>=100);
 if(!lab){toast('별빛 연구소를 먼저 지어요');return}
 const busy=lab[8]?`지금 연구 중: ${RS.UPG[lab[9].slice(3)].ko} ${lab[10]}%`:'';
 const ic={hp:'i_heart',atk:'i_star',carry:'w_fish'};
 const cards=Object.entries(RS.UPG).map(([k,U])=>{const lv=up[k];const mx=lv>=U.cost.length;return`<button class="pick" data-k="${k}"${mx||lab[8]?' disabled':''}><img src="rts/art/${ic[k]}.webp" alt=""><b>${U.ko} ${'★'.repeat(lv)}${'☆'.repeat(U.cost.length-lv)}</b><small>${U.d}</small><div>${mx?'다 키웠어요!':costHTML(U.cost[lv],r)}</div></button>`}).join('');
 $('pop').hidden=false;$('popC').innerHTML=`<button class="x" id="px">✕</button><h3>🔭 별빛 연구소</h3><div class="qleft">연구는 12초 걸려요${busy?' · '+busy:''}</div><div class="picks">${cards}</div>`;
 $('px').onclick=()=>$('pop').hidden=true;
 document.querySelectorAll('#popC .pick').forEach(b=>b.onclick=()=>{const k=b.dataset.k,U=RS.UPG[k];if(!RS.canPay(myRes(),U.cost[up[k]])){toast(NO.res);return}
  act({t:'up',k})})}
const DESC={goat:'재빠르게 달려가서 첫 번째 박치기를 세 배로 세게 해요',beaver:'싸움이 없을 때 다친 건물을 저절로 고쳐요',boar:'쿵쿵 돌진해서 둘레 먼지를 밀어내요. 둥지를 두 배로 쳐요',bee:'아주 빨리 날아다녀요. 박쥐도 잘 잡아요',frog:'멀리서 독침을 쏘아 먼지를 느리게 해요',eagle:'튼튼하게 날아다니는 힘센 친구',penguin:'눈덩이로 여럿을 맞히고 얼려서 느리게 해요',lion:'가장 힘센 용사. 본부 3단계부터 아빠도 아이도 만들어요',knight:'방패와 국자로 싸우는 든든한 기사. 본부 2단계부터 아빠도 아이도 만들어요',dog:'튼튼해요. 맨 앞에서 막아요',sq:'멀리서 도토리를 던져요. 박쥐도 맞혀요',hog:'가시로 둘레 먼지를 밀어내요',owl:'날아다니며 그림자 먼지를 찾아요',bear:'아주 세요. 둥지와 웅덩이를 두 배로 쳐요',turtle:'엄청 튼튼해요. 먼지가 거북이를 먼저 노려요',rabbit:'다친 친구를 고쳐 줘요 (아빠 친구도!)',fox:'멀리서 불꽃을 쏘아 여럿을 한꺼번에'};
function buildPanel(){const r=myRes();const mine=k=>(V.b||[]).filter(b=>b[2]===mySide&&b[1]===k);
 const card=k=>{const B=BLD[k];const n=mine(k).length;const needs=B.req&&!mine(B.req).some(b=>b[7]>=100);
  return`<button class="pick" data-k="${k}"${n>=B.max||needs?' disabled':''}><img src="rts/art/${BIMG[k]}.webp" alt=""><b>${B.ko}</b><small>${esc(B.d)}</small><div>${needs?'🔒 '+BLD[B.req].ko+'가 먼저 있어야 해요':costHTML(B.cost,r)+` <small>(${n}/${B.max})</small>`}</div></button>`};
 $('pop').hidden=false;$('popC').innerHTML=`<button class="x" id="px">✕</button><h3>짓기</h3><div class="qleft">고른 다음 본부 가까이(점선 안)의 빈 풀밭을 눌러요. 창고 둘레에도 지을 수 있어요</div><div class="picks">${RS.BUILDABLE.map(card).join('')}</div>`;
 $('px').onclick=()=>$('pop').hidden=true;
 document.querySelectorAll('#popC .pick').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(!RS.canPay(myRes(),BLD[k].cost)){toast(NO.res);return}placing=k;$('pop').hidden=true;sel.clear();drawSel();banner(`${BLD[k].ko}, 어디에 지을까요?`,'점선 안의 빈 풀밭을 눌러요',2400)})}
function giftPanel(){const r=myRes();$('pop').hidden=false;
 $('popC').innerHTML=`<button class="x" id="px">✕</button><h3>🎁 ${esc(whoName(other(mySide)))}에게 선물 보내기</h3><div class="qleft">한 번에 10개씩 보내요</div><div class="picks">${['f','w','g'].map(k=>`<button class="pick" data-r="${k}"${r[k]<10?' disabled':''}><img src="rts/art/${RI[k]}.webp" alt=""><b>${RN[k]} 10개</b><small>지금 ${r[k]}개</small></button>`).join('')}</div>`;
 $('px').onclick=()=>$('pop').hidden=true;
 document.querySelectorAll('#popC .pick').forEach(b=>b.onclick=()=>{act({t:'gift',r:b.dataset.r});$('pop').hidden=true})}
$('mkB').onclick=friendPanel;$('bdB').onclick=buildPanel;$('giftB').onclick=giftPanel;
$('helpB').onclick=()=>{const M=MAPS.find(m=>m.id===curMap);const [x,y]=M.hq[mySide];act({t:'ping',x,y:y-120,h:1});toast(`${whoName(other(mySide))}에게 도와 달라고 했어요`)};
$('allB').onclick=()=>{selBld=null;const mine=myEnts().filter(e=>e[1]!=='worker');if(sel.size&&mine.every(e=>sel.has(e[0]))){sel.clear()}else{sel=new Set(mine.map(e=>e[0]));if(mine.length)toast('모두 골랐어요! 갈 곳을 눌러요');else toast('아직 친구가 없어요. 친구 만들기를 눌러요')}drawSel()};
$('pzB').onclick=()=>{act({t:'pz',on:1});$('pause').hidden=false;helpUI()};
$('resumeB').onclick=()=>{act({t:'pz',on:0});$('pause').hidden=true};
$('quitB').onclick=leave;
$('retryB').onclick=()=>{act({t:'retry'});$('lost').hidden=true};
$('lostHome').onclick=leave;
function helpUI(){$('helpList').innerHTML=[['u_lion','친구 만들기에서 새 친구를 만나요: 산양·비버·멧돼지(아빠), 꿀벌·개구리·독수리·펭귄(아이), 사자 용사(본부 3단계)'],['u_dog','내 친구를 누르면 골라요. 두 번 누르면 같은 친구가 모두 골라져요'],['i_star','고른 다음 땅을 누르면 가요. 먼지나 둥지를 누르면 싸워요'],['w_fish','일꾼을 고르고 연못·장작·반짝돌을 누르면 그걸 캐요'],['r_gold','금빛 바위를 누르고 문제를 맞히면 자원을 듬뿍 받아요'],['b_nest','방패가 약해지면 아빠와 '+esc(whoName('kid'))+'의 친구가 함께 둥지로 가요'],['b_lab','별빛 연구소를 지으면 큰 굴을 지을 수 있고, 친구를 더 강하게 키워요'],['r_wood','자원 더미는 시간이 지나면 다시 자라요. 먼 곳에는 창고를 지어요'],['dad_idle','왼쪽 위 대장 고양이를 누르면 대장을 골라요. 옆의 기술 단추는 40초마다 쓸 수 있어요'],['guard','거점 깃발 곁에 친구들이 머물면 차지해서 자원이 저절로 들어와요'],['camp_nest','야생 친구 자리에 내 친구가 가까이 가서 누르면 영웅 친구가 돼요(3마리까지). 대장 고양이를 따라다니고 싸울수록 ⭐단계가 올라요'],['i_star','왼쪽에 가끔 나오는 ⭐ 보너스 문제를 맞히면 자원·바로 완성·회복 같은 선물을 받아요'],['b_market','고양이 시장에서 자원을 다른 자원으로 바꿔요'],['g_cat','본부를 올리면 친구를 더 많이 데려오고 고양이 기사를 만나요'],['i_heart','아빠 친구와 '+esc(whoName('kid'))+' 친구가 가까이 있으면 💞 둘 다 세져요'],['w_wood','건물이 다치면 일꾼을 고르고 건물을 누르거나, 건물을 고르고 🔨 고치기를 눌러요 (체력 10마다 장작 1)'],['i_star','친구를 고른 채 왼쪽 아래 부대 단추를 누르면 저장돼요. 다시 누르면 한 번에 골라요. 다른 친구로 바꾸려면 친구를 고른 뒤 단추를 길게 눌러요'],['i_paw','지도를 길게 누르면 상대 화면에 별 표시가 떠요']].map(([i,t])=>`<div><img src="rts/art/${i}.webp" alt="">${t}</div>`).join('')}

/* 이김·짐 */
let wonShown=false,lostShown=false;
function endUI(){if(!V)return;
 if(V.ph==='lost'&&!lostShown){lostShown=true;$('lost').hidden=false;$('retryB').hidden=ROLE==='guest'}
 if(V.ph==='play'){lostShown=false;$('lost').hidden=true;if(wonShown){wonShown=false;$('won').hidden=true}}
 if(V.ph==='won'&&!wonShown){wonShown=true;const st=V.stars|0;if(ROLE!=='guest'||true){SAVE.stars[curMap]=Math.max(SAVE.stars[curMap]|0,st);save()}
  const nextOk=MAPS.some(m=>m.id===curMap+1);
  $('won').hidden=false;$('wonC').innerHTML=`<h3>먼지 구름 둥지를 무너뜨렸어요! 🎉</h3><img src="rts/art/b_nest.webp" alt="" style="height:100px;filter:grayscale(.3) brightness(1.2)"><div class="stars">${'★'.repeat(st)}<span class="off">${'★'.repeat(3-st)}</span></div>
   <div id="prep" class="qleft">다음 지도 준비 문제! 맞힐 때마다 다음 지도를 자원 10개씩 더 들고 시작해요</div><div id="prepQ"></div>
   <div class="row" style="margin-top:10px">${ROLE!=='guest'&&nextOk?'<button class="btn fire" id="nextB">▶ 다음 지도</button>':''}${ROLE!=='guest'?'<button class="btn leaf" id="againB">↻ 이 지도 다시</button>':''}<button class="btn alt" id="homeB">처음으로</button></div>${ROLE==='guest'?'<div class="note">방을 만든 태블릿에서 다음을 골라요</div>':''}`;
  let n=0,i=0;const nextPrep=()=>{if(i>=3){$('prepQ').innerHTML=`<div class="qt">준비 끝! 다음 지도에서 자원 +${n*10}</div>`;return}i++;drawQ($('prepQ'),makeQ(),'',`${i}/3`,good=>{if(good){n++;act({t:'bonus',n})}setTimeout(nextPrep,good?900:2200)})};nextPrep();
  if($('nextB'))$('nextB').onclick=()=>{$('won').hidden=true;startGame(curMap+1)};
  if($('againB'))$('againB').onclick=()=>{$('won').hidden=true;startGame(curMap)};
  $('homeB').onclick=leave}}

/* 부모 메뉴 */
$('parentB').onclick=()=>{$('parent').hidden=false;parentUI()};
function parentUI(){const s=SAVE.set;$('parentC').innerHTML=`<button class="x" id="pcx">✕</button><h3>부모 메뉴</h3><div class="set">
 <label>아이 이름 (8글자까지)</label><input id="pName" maxlength="8" value="${esc(s.name)}" placeholder="아이">
 <label>문제 과목</label><div class="seg" id="pSubj">${SUBJ.map(([k,t])=>`<button data-k="${k}" class="${s.subj===k?'on':''}">${t}</button>`).join('')}</div>
 <label>기록</label><div class="row"><button class="btn alt" id="pOpen" style="min-height:48px;font-size:18px">${SAVE.open?'지도 차례대로 열기':'지도 모두 열기'}</button><button class="btn alt" id="pReset" style="min-height:48px;font-size:18px">지도 기록 지우기</button></div></div>
 <p class="qleft">문제는 초등 3학년 수준이고, 맞힌 문제가 이어지면 조금씩 어려워져요. 동물 이름 영어 듣기와 게임 속 숫자로 내는 셈 문제가 섞여 나와요.</p>`;
 $('pcx').onclick=()=>{s.name=$('pName').value.trim().slice(0,8);save();$('parent').hidden=true;homeUI()};
 document.querySelectorAll('#pSubj button').forEach(b=>b.onclick=()=>{s.subj=b.dataset.k;save();parentUI()});
 $('pOpen').onclick=()=>{SAVE.open=SAVE.open?0:1;save();toast(SAVE.open?'지도 네 장을 모두 열었어요':'앞 지도를 깨야 다음 지도가 열려요');parentUI()};
 $('pReset').onclick=()=>{SAVE.stars={};SAVE.map=1;save();toast('지도 기록을 지웠어요');parentUI()}}

/* ---------- 그리기 ---------- */
const cv=$('cv'),cx=cv.getContext('2d'),mini=$('mini'),mx=mini.getContext('2d');let DPR=1,CW=0,CH=0;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);CW=cv.clientWidth;CH=cv.clientHeight;cv.width=Math.round(CW*DPR);cv.height=Math.round(CH*DPR);
 mini.width=mini.clientWidth*DPR;mini.height=mini.clientHeight*DPR;cam.z=Math.max(.3,Math.min(1.25,cam.z||CH/950));clampCam()}
window.addEventListener('resize',()=>{if(!$('game').hidden)resize()});
/* 전체 화면: 안드로이드 크롬·아이패드는 단추로, 아이폰은 홈 화면에 추가해서 */
const fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const fsCan=()=>{const d=document.documentElement;return !!(d.requestFullscreen||d.webkitRequestFullscreen)&&document.fullscreenEnabled!==false};
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function fsHelp(){toast(IOS?'이 기기에서는 전체 화면 단추가 안 돼요. Safari의 공유 단추 → 홈 화면에 추가로 열면 주소창 없이 넓게 열려요':'전체 화면이 안 돼요. 브라우저 메뉴의 홈 화면에 추가(앱 설치)로 열면 주소창 없이 열려요')}
function toggleFS(){const d=document.documentElement;
 if(fsOn()){const x=document.exitFullscreen||document.webkitExitFullscreen;if(x)x.call(document);return}
 if(!fsCan()){fsHelp();return}
 try{const p=(d.requestFullscreen||d.webkitRequestFullscreen).call(d,{navigationUI:'hide'});if(p&&p.catch)p.catch(fsHelp)}catch(e){fsHelp()}}
function fsUI(){const on=fsOn();for(const id of ['fsB','fsH']){const b=$(id);if(!b)continue;b.classList.toggle('on',on);b.setAttribute('aria-label',on?'전체 화면 끄기':'전체 화면')}
 $('fsB').textContent=on?'🗗':'⛶';$('fsH').textContent=on?'🗗 작게 보기':'⛶ 전체 화면';
 if(window.matchMedia&&matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches&&!on){$('fsH').hidden=true}
 setTimeout(()=>{if(!$('game').hidden)resize()},120)}
$('fsB').onclick=toggleFS;
if(typeof bgmToggle==='function'){$('musB').onclick=()=>{bgmToggle();toast(bgm.on?'🎵 배경 음악을 켰어요':'🔇 배경 음악을 껐어요')};$('musH').onclick=()=>bgmToggle();musIcon()}
let musT=0;function musicPick(dt){if(typeof bgmSong!=='function'||!V)return;musT-=dt;if(musT>0)return;musT=1;
 const hs=(V.b||[]).filter(b=>b[1]==='hq');const near=V.e.filter(e=>e[2]==='m'&&e[10]&&hs.some(h=>Math.hypot(h[3]-e[3],h[4]-e[4])<1400)).length;
 bgmSong(V.ph!=='play'?'calm':V.sh===2?'boss':(V.met||near>=3)?'fight':'calm')}$('fsH').onclick=toggleFS;
document.addEventListener('fullscreenchange',fsUI);document.addEventListener('webkitfullscreenchange',fsUI);fsUI();
function clampCam(){const vw=CW/cam.z,vh=CH/cam.z;cam.x=vw>=W?(W-vw)/2:Math.max(0,Math.min(W-vw,cam.x));cam.y=vh>=H?(H-vh)/2:Math.max(0,Math.min(H-vh,cam.y))}
function centerOn(x,y){cam.x=x-CW/cam.z/2;cam.y=y-CH/cam.z/2;clampCam()}
const toW=(sx,sy)=>({x:cam.x+sx/cam.z,y:cam.y+sy/cam.z});
/* 두 모습 사이를 부드럽게 */
function lerpMap(){const k=prevV?Math.min(1,(performance.now()-vAt)/vInt):1;const pm=new Map();if(prevV&&k<1)for(const e of prevV.e)pm.set(e[0],e);
 return V.e.map(e=>{const p=pm.get(e[0]);return p?{a:e,x:p[3]+(e[3]-p[3])*k,y:p[4]+(e[4]-p[4])*k}:{a:e,x:e[3],y:e[4]}})}
let ents=[];
const myEnts=()=>V?V.e.filter(e=>e[2]===mySide):[];
function drawImg(im,x,y,h,flip,alpha){if(!ok(im))return;const w=im.naturalWidth/im.naturalHeight*h;cx.save();if(alpha!=null)cx.globalAlpha=alpha;cx.translate(x,y);if(flip)cx.scale(-1,1);cx.drawImage(im,-w/2,-h,w,h);cx.restore()}
function bar(x,y,w,p,col){cx.fillStyle='rgba(40,25,10,.7)';cx.fillRect(x-w/2-2,y-2,w+4,9);cx.fillStyle=col;cx.fillRect(x-w/2,y,w*Math.max(0,p),5)}
const SIDECOL={dad:'#4f8dff',kid:'#f07ea3'};
function updFog(){if(!V)return;const R=RS.CS;let ch=false;const mark=(x,y,r)=>{const c0=Math.floor((x-r)/R),c1=Math.floor((x+r)/R),r0=Math.floor((y-r)/R),r1=Math.floor((y+r)/R);
  for(let cy=Math.max(0,r0);cy<=Math.min(RS.GH-1,r1);cy++)for(let cx2=Math.max(0,c0);cx2<=Math.min(RS.GW-1,c1);cx2++){const i=cy*RS.GW+cx2;if(fog[i])continue;if(Math.hypot(cx2*R+R/2-x,cy*R+R/2-y)<r){fog[i]=1;ch=true}}};
 for(const b of V.b)mark(b[3],b[4],440);for(const f of V.flags||[])if(f[3])mark(f[1],f[2],480);for(const e of V.e)if(e[2]!=='m')mark(e[3],e[4],e[1]==='owl'?420:e[1]==='worker'?240:300);
 if(ch||!fogCv){fogDirty=true}}
function fogCanvas(){if(!fogCv){fogCv=document.createElement('canvas');fogCv.width=RS.GW;fogCv.height=RS.GH}
 if(fogDirty){fogDirty=false;const c=fogCv.getContext('2d');const id=c.createImageData(RS.GW,RS.GH);for(let i=0;i<fog.length;i++){id.data[i*4]=20;id.data[i*4+1]=28;id.data[i*4+2]=18;id.data[i*4+3]=fog[i]?0:190}c.putImageData(id,0,0)}return fogCv}
let lastWave=-1,lastSh=-1;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-(frame.t||now))/1000);frame.t=now;
 if($('game').hidden||!V)return;
 if(G&&ROLE!=='guest')hostTick(dt);
 updFog();hud();heroUI();metUI();bonusTick(dt);musicPick(dt);endUI();
 ents=lerpMap();
 cx.setTransform(DPR,0,0,DPR,0,0);cx.fillStyle='#1b2618';cx.fillRect(0,0,CW,CH);
 cx.save();cx.scale(cam.z,cam.z);cx.translate(-cam.x,-cam.y);
 for(let i=0;i<4;i++){const im=ART[`world${curMap}_${i}`];if(ok(im))cx.drawImage(im,(i%2)*W/2,(i>>1)*H/2,W/2+1,H/2+1)}
 const T=now/1000;
 // 짓기 자리
 if(placing){const M=MAPS.find(m=>m.id===curMap);const [hx,hy]=M.hq[mySide];cx.setLineDash([14,10]);cx.lineWidth=4;cx.strokeStyle='rgba(255,248,220,.9)';cx.beginPath();cx.arc(hx,hy,V.buildR?V.buildR[mySide]:RS.BUILD_R,0,6.29);cx.stroke();for(const b of V.b)if(b[2]===mySide&&b[1]==='store'&&b[7]>=100){cx.beginPath();cx.arc(b[3],b[4],420,0,6.29);cx.stroke()}cx.setLineDash([])}
 // 그릴 것 모아 y 순서로
 const L=[];
 for(const n of V.n)L.push({y:n[3],f:()=>{drawImg(ART[NI[n[1]]],n[2],n[3]+40,NH[n[1]]);if(n[1]==='gold'){cx.globalAlpha=.5+.4*Math.sin(T*4);drawImg(ART.star,n[2]+40,n[3]-80,34);cx.globalAlpha=1}
  else if(n[4]<RS.NODE_MAX[n[1]]*.35){cx.fillStyle='rgba(255,248,220,.95)';cx.font='18px Jua';cx.textAlign='center';cx.fillText(n[4]<8?'🌱 다시 자라는 중':'🌱 조금 남았어요',n[2],n[3]+66)}}});
 for(const b of V.b){const [id,k,s,x,y,hp,mhp,prog,ql,qk,qp,hit]=b;L.push({y,f:()=>{
  const im=k==='hq'?ART[s==='dad'?'b_hq_dad':'b_hq_kid']:ART[BIMG[k]];const h=BH[k]||150;
  if(id===selBld){cx.strokeStyle='rgba(120,255,140,.95)';cx.lineWidth=5;cx.beginPath();cx.ellipse(x,y+6,h*.5,h*.2,0,0,6.29);cx.stroke()}
  cx.globalAlpha=prog<100?.55:1;drawImg(im,x,y+50,h);cx.globalAlpha=1;
  if(hit){cx.fillStyle='rgba(255,80,60,.25)';cx.beginPath();cx.ellipse(x,y,70,40,0,0,6.29);cx.fill()}

  cx.fillStyle=SIDECOL[s];cx.beginPath();cx.arc(x,y+62,7,0,6.29);cx.fill();
  if(prog<100)bar(x,y-h+40,90,prog/100,'#ffd25a');else if(hp<mhp)bar(x,y-h+40,90,hp/mhp,hp/mhp>.4?'#7fd25a':'#ff6a4a');
  if(ql&&qk){drawImg(ART[qk==='worker'?'w_none':qk.startsWith('up:')||qk.startsWith('hq:')?'i_star':IMG[qk]],x,y-h+20,40);bar(x,y-h+26,50,qp/100,'#9ad0ff')}}})}
 for(const d of V.dens||[]){const [id,x,y,hp,mhp,hit]=d;if(hp<=0)continue;L.push({y,f:()=>{drawImg(ART.b_nest,x,y+40,150);bar(x,y-120,110,hp/mhp,'#b06cff');if(hit){cx.fillStyle='rgba(255,255,255,.3)';cx.beginPath();cx.arc(x,y-30,60,0,6.29);cx.fill()}}})}
 const N=V.nest;L.push({y:N[1],f:()=>{drawImg(ART.b_nest,N[0],N[1]+60,250);
  if(V.sh<2){cx.save();cx.globalAlpha=.28+.08*Math.sin(T*2);cx.fillStyle=V.sh===0?'#b8c6ff':'#ffe08a';cx.beginPath();cx.ellipse(N[0],N[1]-40,170,150,0,0,6.29);cx.fill();cx.globalAlpha=.8;cx.lineWidth=5;cx.strokeStyle=V.sh===0?'#e8eeff':'#ffd25a';if(V.sh===1)cx.setLineDash([20,14]);cx.stroke();cx.restore()}
  bar(N[0],N[1]-210,160,N[2]/N[3],'#b06cff');if(N[4]){cx.fillStyle='rgba(255,255,255,.3)';cx.beginPath();cx.arc(N[0],N[1]-60,110,0,6.29);cx.fill()}}});
 for(const f of V.flags||[]){const [id,x,y,own,cp,p]=f;L.push({y,f:()=>{const col=own?SIDECOL[own]:cp?SIDECOL[cp]:'#e9dcc0';
   cx.save();cx.globalAlpha=.35;cx.fillStyle=col;cx.beginPath();cx.ellipse(x,y+4,170,64,0,0,6.29);cx.fill();cx.restore();
   drawImg(ART.guard,x,y+10,150);cx.fillStyle=col;cx.strokeStyle='#5a3a1a';cx.lineWidth=3;cx.beginPath();cx.moveTo(x+44,y-150);cx.lineTo(x+92,y-136);cx.lineTo(x+44,y-120);cx.closePath();cx.fill();cx.stroke();
   if(!own&&cp&&p>0){bar(x,y-170,110,p/100,SIDECOL[cp])}else if(own&&p<100)bar(x,y-170,110,p/100,SIDECOL[own])}})}
 for(const c of V.camps||[]){const [id,x,y,wk,miss]=c;L.push({y,f:()=>{drawImg(ART.camp_nest,x,y+50,130);
   if(wk){const h=(HT[wk]||80)*.85;drawImg(ART[IMG[wk]],x,y+18+Math.sin(T*3+id)*2,h,false,miss>0?.35:null);
    cx.fillStyle='rgba(255,252,235,.95)';cx.strokeStyle='#5f8a3a';cx.lineWidth=3;cx.beginPath();cx.arc(x+h*.42,y-h-4,17,0,6.29);cx.fill();cx.stroke();cx.font='20px Jua';cx.textAlign='center';cx.fillStyle='#3d6a22';cx.fillText(miss>0?'💤':'🍃',x+h*.42,y-h+3)}}})}
 {const rp=V.rally&&V.rally[mySide];if(rp)L.push({y:rp[1],f:()=>{cx.strokeStyle='#5a3a1a';cx.lineWidth=4;cx.beginPath();cx.moveTo(rp[0],rp[1]);cx.lineTo(rp[0],rp[1]-70);cx.stroke();cx.fillStyle=SIDECOL[mySide];cx.beginPath();cx.moveTo(rp[0],rp[1]-70);cx.lineTo(rp[0]+38,rp[1]-58);cx.lineTo(rp[0],rp[1]-46);cx.closePath();cx.fill();cx.stroke()}})}
 for(const E of ents){const e=E.a,[id,k,s,,,hp,mhp,carry,face,atk,flag,hit]=e;const bits=e[12]|0;const x=E.x,y=E.y;
  if(s==='m'&&!flag)continue;
  L.push({y:y+(UNIT[k]&&UNIT[k].fly?120:0),f:()=>{
   const h=HT[k]||56;const bob=Math.sin(T*10+id)*2.5;
   if(s!=='m'){cx.fillStyle='rgba(0,0,0,.18)';cx.beginPath();cx.ellipse(x,y+2,h*.32,h*.12,0,0,6.29);cx.fill();
    cx.strokeStyle=SIDECOL[s];cx.lineWidth=3;cx.beginPath();cx.ellipse(x,y+2,h*.34,h*.13,0,0,6.29);cx.stroke()}
   if(sel.has(id)){cx.strokeStyle='#ffe14a';cx.lineWidth=4;cx.beginPath();cx.ellipse(x,y+2,h*.45,h*.18,0,0,6.29);cx.stroke()}
   if(bits&4){cx.save();cx.globalAlpha=.4;cx.fillStyle='#9fd8ff';cx.beginPath();cx.ellipse(x,y+2,h*.42,h*.16,0,0,6.29);cx.fill();cx.restore()}
   if(bits&2){cx.save();cx.globalAlpha=.35+.15*Math.sin(T*8);cx.fillStyle='#ffd84a';cx.beginPath();cx.ellipse(x,y+2,h*.5,h*.2,0,0,6.29);cx.fill();cx.restore()}
   const im=k==='worker'?ART[carry?RI[carry].replace('i_','w_'):'w_none']:ART[IMG[k]];
   const fy=UNIT[k]&&UNIT[k].fly?-36+Math.sin(T*4+id)*5:0;
   const sc=atk?1.12:1;
   drawImg(im,x,y+bob+fy,h*sc,s==='m'?face===0:face===1,k==='shade'?.6:null);
   if(hit){cx.globalAlpha=.4;drawImg(im,x,y+bob+fy,h*sc,face===1);cx.globalAlpha=1}
   if(hp<mhp)bar(x,y-h+fy-6,h*.8,hp/mhp,s==='m'?'#b06cff':hp/mhp>.4?'#7fd25a':'#ff6a4a')
   if(bits&1){cx.font='18px Jua';cx.textAlign='center';cx.fillText('💞',x+h*.32,y-h*.75+fy)}
   if(e[13]){cx.font='16px Jua';cx.textAlign='center';cx.fillStyle='#fff3b0';cx.strokeStyle='rgba(60,35,10,.8)';cx.lineWidth=4;const tx=`⭐ ${e[13]}`;cx.strokeText(tx,x,y-h-12+fy);cx.fillText(tx,x,y-h-12+fy)}
   if(UNIT[k]&&UNIT[k].hero&&V.hero){cx.font='17px Jua';cx.textAlign='center';cx.fillStyle='#fff6d8';cx.strokeStyle='rgba(60,35,10,.8)';cx.lineWidth=4;const tx=`👑 ${V.hero[s].lv}`;cx.strokeText(tx,x,y-h-14+fy);cx.fillText(tx,x,y-h-14+fy)}}})}
 L.sort((a,b)=>a.y-b.y);for(const o of L)o.f();
 drawFx(T,dt);
 // 안개
 cx.imageSmoothingEnabled=true;cx.drawImage(fogCanvas(),0,0,W,H);
 cx.restore();
 drawMini();}


/* ---------- 효과 ---------- */
function addFx(f){if(!f||typeof f!=='object')return;const t=performance.now()/1000;
 if(f.k==='shot')fx.push({k:'shot',a:f.a,b:f.b,s:f.s,t0:t,d:.28});
 else if(f.k==='poof')fx.push({k:'poof',x:f.x,y:f.y,big:f.big,t0:t,d:.6});
 else if(f.k==='dep'&&f.s===mySide)fx.push({k:'txt',x:f.x,y:f.y,txt:'+'+f.n,ic:RI[f.r],t0:t,d:1.1});
 else if(f.k==='born'){fx.push({k:'spark',x:f.x,y:f.y,t0:t,d:.8});if(f.s===mySide&&f.u!=='worker'){ding();speak(UNIT[f.u].en)}}
 else if(f.k==='meteor')fx.push({k:'met',x:f.x,y:f.y,t0:t+Math.random()*.4,d:.9});
 else if(f.k==='metgo'){banner('⭐ 별똥별!',`먼지 ${f.n}마리에게 떨어졌어요`,2200);ding(true)}
 else if(f.k==='ping'){pings.push({x:f.x,y:f.y,s:f.s,help:f.help,t0:t});if(f.s!==mySide)ding()}
 else if(f.k==='build')fx.push({k:'spark',x:f.x,y:f.y,t0:t,d:.8});
 else if(f.k==='gold')fx.push({k:'spark',x:f.x,y:f.y,big:1,t0:t,d:1.2});
 else if(f.k==='spike')fx.push({k:'ring',x:f.x,y:f.y,t0:t,d:.35});
 else if(f.k==='lvup'){fx.push({k:'spark',x:f.x,y:f.y,big:1,t0:t,d:1});if(f.s===mySide){banner(`👑 대장 고양이 ${f.lv}단계!`,'더 튼튼하고 세졌어요',2400);ding(true)}}
 else if(f.k==='herodown'){if(f.s===mySide)toast('대장 고양이가 지쳐서 본부로 돌아갔어요. 25초 뒤에 다시 와요')}
 else if(f.k==='heroback'){fx.push({k:'spark',x:f.x,y:f.y,t0:t,d:.8});if(f.s===mySide)toast('대장 고양이가 다시 왔어요! 👑')}
 else if(f.k==='cheer'){fx.push({k:'ring',x:f.x,y:f.y,c:'120,220,90',t0:t,d:.9,r:320});if(f.s!==mySide)toast(`📣 ${whoName(f.s)}의 대장 고양이가 응원했어요!`);ding(true)}
 else if(f.k==='starfall'){fx.push({k:'ring',x:f.x,y:f.y,c:'255,215,80',t0:t,d:.9,r:280});for(let i=0;i<8;i++)fx.push({k:'spark',x:f.x+Math.cos(i*.8)*140*Math.random(),y:f.y+Math.sin(i*.8)*120*Math.random(),t0:t+i*.05,d:.7});ding(true)}
 else if(f.k==='tame'){fx.push({k:'spark',x:f.x,y:f.y,big:1,t0:t,d:1});if(f.s===mySide){banner(`🍃 ${jo(UNIT[f.u].ko,'이','가')} 영웅 친구가 됐어요!`,'대장 고양이를 따라다니고, 싸울수록 단계가 올라요',2800);ding(true);speak(UNIT[f.u].en)}else toast(`${whoName(f.s)}가 야생 ${jo(UNIT[f.u].ko,'을','를')} 길들였어요!`)}
 else if(f.k==='tamemiss')fx.push({k:'ring',x:f.x,y:f.y,t0:t,d:.4});
 else if(f.k==='flag'){fx.push({k:'spark',x:f.x,y:f.y-80,big:1,t0:t,d:1});banner(`🚩 ${whoName(f.s)}${f.s==='dad'?'가':'가'} 거점 깃발을 차지했어요!`,'4초마다 생선·장작 2개씩, 가끔 반짝돌도 들어와요',2800);ding(true)}
 else if(f.k==='flaglost'){if(f.s===mySide)toast('먼지가 거점 깃발을 빼앗았어요! 다시 가서 차지해요')}
 else if(f.k==='hqup'){if(f.s===mySide){banner(`🏰 본부 ${f.lv}단계!`,f.lv===2?'고양이 기사를 만날 수 있고, 친구도 더 많이 데려와요':'친구를 더 많이 데려오고 땅도 더 넓어졌어요',3000);ding(true)}else toast(`${whoName(f.s)}의 본부가 ${f.lv}단계가 됐어요!`)}
 else if(f.k==='trade'){if(f.s===mySide){toast(`🛒 ${jo(RN[f.r],'을','를')} ${f.n}개 받았어요`);ding()}}
 else if(f.k==='charge')fx.push({k:'txt',x:f.x,y:f.y-40,txt:'💥',t0:t,d:.6});
 else if(f.k==='raid'){if(f.tgt===mySide)toast('작은 먼지 떼가 우리 기지 쪽으로 와요!')}
 else if(f.k==='fixfx')fx.push({k:'txt',x:f.x+(Math.random()-.5)*60,y:f.y,txt:'🔨',t0:t,d:.7});
 else if(f.k==='fixed'){if(f.s===mySide){toast(`${f.b==='hq'?'본부':BLD[f.b].ko}를 다 고쳤어요! ✨`);ding()}}
 else if(f.k==='fixnow'){if(f.s===mySide)toast('장작이 없어서 고치기를 잠깐 멈췄어요')}
 else if(f.k==='bonus'){if(f.s===mySide){banner('⭐ 보너스!',BONUS_TXT(f.r,f.n),2600);ding(true)}else toast(`${whoName(f.s)}가 보너스 문제를 맞혔어요! ⭐`)}
 else if(f.k==='petlv'){fx.push({k:'spark',x:f.x,y:f.y,big:1,t0:t,d:1});if(f.s===mySide){toast(`⭐ 영웅 ${jo(UNIT[f.u].ko,'이','가')} ${f.lv}단계가 됐어요!`);ding(true)}}
 else if(f.k==='petdown'){if(f.s===mySide)toast(`영웅 ${jo(UNIT[f.u].ko,'이','가')} 지쳐서 본부로 갔어요. 40초 뒤에 다시 와요 (단계는 그대로)`)}
 else if(f.k==='petback'){fx.push({k:'spark',x:f.x,y:f.y,t0:t,d:.8});if(f.s===mySide)toast(`영웅 ${jo(UNIT[f.u].ko,'이','가')} 돌아왔어요!`)}
 else if(f.k==='mheal')fx.push({k:'txt',x:f.x,y:f.y-50,txt:'+',t0:t,d:.6});
 else if(f.k==='boom')fx.push({k:'ring',x:f.x,y:f.y,c:'255,140,40',t0:t,d:.4});
 else if(f.k==='heal')fx.push({k:'txt',x:f.x,y:f.y-60,txt:'+',ic:'i_heart',t0:t,d:.8});
 else if(f.k==='up'){if(f.s===mySide){banner(`🔭 ${RS.UPG[f.u].ko} ${f.lv}단계!`,f.u==='carry'?'일꾼이 더 많이 날라요':'친구들이 더 강해졌어요',2400);ding(true)}}
 else if(f.k==='denfall'){banner('먼지 웅덩이를 부쉈어요! 🎉','두 기지 모두 생선·장작 40, 반짝돌 20을 받고, 먼지 무리가 작아져요',3200);ding(true);fx.push({k:'spark',x:f.x,y:f.y,big:1,t0:t,d:1.2})}
 else if(f.k==='goldback')fx.push({k:'spark',x:f.x,y:f.y,t0:t,d:1});
 else if(f.k==='boss'){banner('회오리 대장을 물리쳤어요! 💪','이제 둥지만 남았어요',2800);ding(true)}
 else if(f.k==='wave'){banner('먼지 무리가 와요!',`${whoName(f.tgt)} 기지 쪽으로 와요. 함께 막아요!`,3000)}
 else if(f.k==='shield1'){banner('둥지 방패가 약해졌어요!',`아빠와 ${whoName('kid')}의 친구가 함께 둥지 곁에 가면 깨져요`,4200)}
 else if(f.k==='shield2'){banner('방패가 깨졌어요! 💥','회오리 대장이 나왔어요! 힘을 모아 둥지를 공격해요',3400);ding(true)}}
function drawFx(T,dt){fx=fx.filter(f=>T<f.t0+f.d);
 for(const f of fx){const p=(T-f.t0)/f.d;if(p<0)continue;
  if(f.k==='shot'){const x=f.a[0]+(f.b[0]-f.a[0])*p,y=f.a[1]+(f.b[1]-f.a[1])*p-Math.sin(p*3.14)*30;if(f.s==='feather'){cx.fillStyle='#c9a26a';cx.beginPath();cx.ellipse(x,y,9,4,p*6,0,6.29);cx.fill()}else if(f.s==='dart'){cx.strokeStyle='#5aa83a';cx.lineWidth=3;cx.beginPath();cx.moveTo(x-8,y);cx.lineTo(x+8,y);cx.stroke()}else if(f.s==='snow'){cx.fillStyle='#f4fbff';cx.strokeStyle='#9cc8e6';cx.lineWidth=2;cx.beginPath();cx.arc(x,y,10,0,6.29);cx.fill();cx.stroke()}else if(f.s==='goo'){cx.fillStyle='#8fd14a';cx.beginPath();cx.arc(x,y,8,0,6.29);cx.fill();cx.fillStyle='#d8f7a8';cx.beginPath();cx.arc(x-2,y-2,3,0,6.29);cx.fill()}else if(f.s==='spark'){cx.fillStyle='#ffb347';cx.beginPath();cx.arc(x,y,9,0,6.29);cx.fill();cx.fillStyle='#fff3c0';cx.beginPath();cx.arc(x,y,4,0,6.29);cx.fill()}else 
   if(f.s==='acorn'){cx.fillStyle='#8a5a2b';cx.beginPath();cx.ellipse(x,y,8,10,0,0,6.29);cx.fill();cx.fillStyle='#5a3a18';cx.fillRect(x-8,y-12,16,5)}}
  else if(f.k==='poof'){cx.fillStyle=`rgba(80,80,90,${.5*(1-p)})`;for(let i=0;i<6;i++){const a=i*1.05,r=(f.big?60:28)*p;cx.beginPath();cx.arc(f.x+Math.cos(a)*r,f.y-20+Math.sin(a)*r*.6,(f.big?26:14)*(1-p*.5),0,6.29);cx.fill()}}
  else if(f.k==='txt'){cx.globalAlpha=1-p;drawImg(ART[f.ic],f.x-18,f.y-p*50,30);cx.fillStyle='#fff8e8';cx.strokeStyle='#5a3a18';cx.lineWidth=4;cx.font='26px "Baloo 2",Jua';cx.textAlign='left';cx.strokeText(f.txt,f.x,f.y-p*50-8);cx.fillText(f.txt,f.x,f.y-p*50-8);cx.globalAlpha=1}
  else if(f.k==='spark'){cx.globalAlpha=1-p;for(let i=0;i<6;i++){const a=i*1.05+p*2,r=(f.big?90:50)*p;drawImg(ART.i_star,f.x+Math.cos(a)*r,f.y-30+Math.sin(a)*r,f.big?30:20)}cx.globalAlpha=1}
  else if(f.k==='ring'){cx.strokeStyle=`rgba(${f.c||'160,110,60'},${1-p})`;cx.lineWidth=5;cx.beginPath();cx.ellipse(f.x,f.y,(f.r||62)*p+10,(f.r||62)*.45*p+6,0,0,6.29);cx.stroke()}
  else if(f.k==='met'){const y=f.y-400*(1-p);drawImg(ART.i_star,f.x+120*(1-p),y,40);if(p>.85){cx.fillStyle='rgba(255,230,120,.5)';cx.beginPath();cx.arc(f.x,f.y-20,50,0,6.29);cx.fill()}}}
 pings=pings.filter(g=>T<g.t0+5);
 for(const g of pings){const p=((T-g.t0)%1);cx.strokeStyle=SIDECOL[g.s];cx.lineWidth=6;cx.globalAlpha=1-p;cx.beginPath();cx.arc(g.x,g.y,30+p*70,0,6.29);cx.stroke();cx.globalAlpha=1;drawImg(ART.i_star,g.x,g.y+18,46)}
 marks=marks.filter(m=>T<m.t0+.7);for(const m of marks){const p=(T-m.t0)/.7;cx.strokeStyle=m.c||'#ffe14a';cx.lineWidth=4;cx.globalAlpha=1-p;cx.beginPath();cx.ellipse(m.x,m.y,40*(1-p)+8,18*(1-p)+4,0,0,6.29);cx.stroke();cx.globalAlpha=1}}
function drawMini(){const w=mini.width,h=mini.height,sx=w/W,sy=h/H;const im=ART['mini'+curMap];if(ok(im))mx.drawImage(im,0,0,w,h);else{mx.fillStyle='#4d6b34';mx.fillRect(0,0,w,h)}
 mx.globalAlpha=.75;mx.imageSmoothingEnabled=true;mx.drawImage(fogCanvas(),0,0,w,h);mx.globalAlpha=1;
 const dot=(x,y,c,r)=>{mx.fillStyle=c;mx.beginPath();mx.arc(x*sx,y*sy,r*DPR,0,6.29);mx.fill()};
 for(const b of V.b)dot(b[3],b[4],SIDECOL[b[2]],b[1]==='hq'?6:4);
 dot(V.nest[0],V.nest[1],'#4a3a5a',7);for(const f of V.flags||[])dot(f[1],f[2],f[3]?SIDECOL[f[3]]:'#f4ead2',5);for(const c of V.camps||[])if(c[3])dot(c[1],c[2],'#7ccf4a',4);for(const d of V.dens||[])if(d[3]>0)dot(d[1],d[2],'#5a4a6a',4.5);
 for(const e of V.e){if(e[2]==='m'){if(e[10])dot(e[3],e[4],'#2a1a2a',2.5)}else dot(e[3],e[4],SIDECOL[e[2]],e[1]==='worker'?1.5:2.5)}
 for(const g of pings){mx.strokeStyle='#ffe14a';mx.lineWidth=2*DPR;mx.beginPath();mx.arc(g.x*sx,g.y*sy,6*DPR,0,6.29);mx.stroke()}
 mx.strokeStyle='#fff8e8';mx.lineWidth=2*DPR;mx.strokeRect(cam.x*sx,cam.y*sy,CW/cam.z*sx,CH/cam.z*sy)}

/* ---------- 위 알림줄 ---------- */
let hudKey='';
function hud(){const r=myRes();const c=V.cnt[mySide];const wv=V.wave;
 const k=[r.f,r.w,r.g,c.f,wv.next,V.sh,V.shAt,V.nest[2],V.cap&&V.cap[mySide]].join();if(k===hudKey)return;hudKey=k;
 $('hF').textContent=r.f;$('hW').textContent=r.w;$('hG').textContent=r.g;$('hU').textContent=`${c.f}/${V.cap?V.cap[mySide]:RS.CAP_F}`;
 const nx=Math.max(0,wv.next);const mm=`${Math.floor(nx/60)}:${String(nx%60).padStart(2,'0')}`;
 const hw=$('hWave');hw.className='pill'+(nx<=20?' warn':'');hw.innerHTML=`<img src="rts/art/m_soot.webp" alt="">${nx<=20?'곧 와요':'먼지까지'} <span class="en">${mm}</span>`;
 const hn=$('hNest');const sa=Math.max(0,V.shAt);
 hn.innerHTML=`<img src="rts/art/b_nest.webp" alt="">`+(V.sh===0?`방패 <span class="en">${Math.floor(sa/60)}:${String(sa%60).padStart(2,'0')}</span>`:V.sh===1?'둘이 함께 가요!':`둥지 <span class="en">${Math.round(V.nest[2]/V.nest[3]*100)}%</span>`);
 hn.className='pill'+(V.sh===1?' warn':' calm')}

/* ---------- 대장 고양이 단추 ---------- */
let heroKey='';
function heroUI(){if(!V||!V.hero)return;const H=V.hero[mySide];const k=[H.lv,H.xp,H.cd,H.back].join();if(k===heroKey)return;heroKey=k;
 const pb=$('hpB'),sb=$('skB');pb.classList.toggle('off',!!H.back);
 pb.innerHTML=`<img src="rts/art/${mySide==='dad'?'dad_idle':'kid_idle'}.webp" alt=""><span>${H.back?`<span class="en">${H.back}</span>초 뒤`:`👑 ${H.lv}`}${H.nx&&!H.back?`<span class="xp"><i style="width:${Math.min(100,Math.round(H.xp/H.nx*100))}%"></i></span>`:''}</span>`;
 const nm=mySide==='dad'?'📣 응원':'✨ 별빛';sb.classList.toggle('ready',!H.cd&&!H.back);sb.classList.toggle('off',!!H.back);
 sb.innerHTML=H.cd?`${nm} <span class="en">${H.cd}</span>초`:nm}
$('hpB').onclick=()=>{const h=V&&V.e.find(e=>e[2]===mySide&&e[1]==='hero_'+mySide);if(!h){toast('대장 고양이가 본부에서 쉬는 중이에요');return}
 selBld=null;sel=new Set([h[0]]);drawSel();cam.x=h[3]-CW/cam.z/2;cam.y=h[4]-CH/cam.z/2;clampCam();speak('cat')};
$('skB').onclick=()=>{if(!V||!V.hero)return;const H=V.hero[mySide];if(H.back){toast('대장 고양이가 쉬는 중이에요');return}if(H.cd){toast(`${H.cd}초 뒤에 다시 쓸 수 있어요`);return}
 act({t:'skill',good:true})};
/* ---------- 부대 단추 ---------- */
function grpUI(){document.querySelectorAll('#grp button').forEach(b=>{const g=+b.dataset.g;const ids=groups[g].filter(id=>!V||V.e.some(e=>e[0]===id));groups[g]=ids;b.classList.toggle('has',!!ids.length);b.innerHTML=`${g+1}<small>${ids.length?ids.length+'마리':'부대'}</small>`})}
{let lastG=-1,lastT=0,hold=null,held=false;
 const saveG=g=>{groups[g]=[...sel];toast(`${g+1}번 부대를 지금 고른 ${sel.size}마리로 저장했어요`);ding();grpUI()};
 document.querySelectorAll('#grp button').forEach(b=>{const g=+b.dataset.g;
 b.oncontextmenu=e=>e.preventDefault();
 b.onpointerdown=()=>{held=false;clearTimeout(hold);hold=setTimeout(()=>{held=true;
   if(sel.size)saveG(g);else if(groups[g].length){groups[g]=[];toast(`${g+1}번 부대를 비웠어요`);grpUI()}else toast('친구를 고른 다음 누르면 부대로 저장돼요')},550)};
 b.onpointerup=b.onpointerleave=b.onpointercancel=()=>clearTimeout(hold);
 b.onclick=()=>{clearTimeout(hold);if(held){held=false;return}const now=performance.now();const ids=groups[g].filter(id=>V&&V.e.some(e=>e[0]===id));
  if(!ids.length){if(sel.size)saveG(g);else toast('친구를 고른 다음 누르면 부대로 저장돼요');return}
  const same=sel.size===ids.length&&ids.every(id=>sel.has(id));
  selBld=null;sel=new Set(ids);drawSel();
  if(same&&lastG===g&&now-lastT<450){const es=V.e.filter(e=>sel.has(e[0]));const mx=es.reduce((a,e)=>a+e[3],0)/es.length,my=es.reduce((a,e)=>a+e[4],0)/es.length;cam.x=mx-CW/cam.z/2;cam.y=my-CH/cam.z/2;clampCam()}
  else toast(`${g+1}번 부대 ${ids.length}마리! 두 번 누르면 그곳으로 가요. 다른 친구로 바꾸려면 친구를 고른 뒤 길게 눌러요`);lastG=g;lastT=now}})}
setInterval(()=>{if(!$('game').hidden&&V)grpUI()},1500);
/* ---------- 고른 친구 ---------- */
function drawSel(){const ids=[...sel];const es=V?V.e.filter(e=>sel.has(e[0])):[];sel=new Set(es.map(e=>e[0]));
 const el=$('selB');$('allB').classList.toggle('on',!!sel.size);
 if(!sel.size){const b=selBld&&V?V.b.find(b=>b[0]===selBld):null;if(!b){selBld=null;el.hidden=true;return}
  const nm=b[1]==='hq'?'본부':BLD[b[1]].ko,im=b[1]==='hq'?(b[2]==='dad'?'b_hq_dad':'b_hq_kid'):BIMG[b[1]];const busy=b[8]?` · 만드는 중 ${b[10]}%`:'';
  el.hidden=false;el.innerHTML=`<img src="rts/art/${im}.webp" alt=""><span>${nm}</span> <span class="qleft">체력 ${Math.ceil(b[5])}/${b[6]}${busy}</span><button id="selO">열기</button>${b[7]>=100&&b[5]<b[6]?'<button id="selR">🔨 고치기</button>':''}${['hq','house','den'].includes(b[1])?'<button id="selF">🚩 모이는 곳</button>':''}<button id="selX">✕</button>`;
  $('selO').onclick=()=>openBld(b);if($('selR'))$('selR').onclick=()=>act({t:'fix',id:b[0]});if($('selF'))$('selF').onclick=()=>{rallying=true;banner('🚩 새 친구가 모일 곳을 눌러요','지도에서 원하는 자리를 누르면 깃발이 꽂혀요',2600)};$('selX').onclick=()=>{selBld=null;drawSel()};return}
 const cnt={};for(const e of es)cnt[e[1]]=(cnt[e[1]]||0)+1;
 el.hidden=false;el.innerHTML=Object.entries(cnt).map(([k,n])=>`<img src="rts/art/${k==='worker'?'w_none':IMG[k]}.webp" alt=""><span><span class="en">${UNIT[k].en}</span> ${n}</span>`).join(' ')+` <span class="qleft">갈 곳을 눌러요</span><button id="selX">✕</button>`;
 $('selX').onclick=()=>{sel.clear();drawSel()}}

/* ---------- 손가락 ---------- */
const ptr=new Map();let drag=null,pinch=null,lp=null,lastTap={id:0,k:'',t:0,x:0,y:0};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.offsetX,y:e.offsetY});
 if(ptr.size===2){const [a,b]=[...ptr.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:cam.z};drag=null;clearTimeout(lp);return}
 drag={x0:e.offsetX,y0:e.offsetY,x:e.offsetX,y:e.offsetY,moved:false,long:false};
 clearTimeout(lp);lp=setTimeout(()=>{if(drag&&!drag.moved){drag.long=true;const w=toW(drag.x,drag.y);act({t:'ping',x:Math.round(w.x),y:Math.round(w.y)});toast('여기 보세요! 별 표시를 보냈어요')}},600)});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,{x:e.offsetX,y:e.offsetY});
 if(pinch&&ptr.size>=2){const [a,b]=[...ptr.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const mxp=(a.x+b.x)/2,myp=(a.y+b.y)/2;const w=toW(mxp,myp);cam.z=Math.max(.3,Math.min(1.4,pinch.z*d/pinch.d));cam.x=w.x-mxp/cam.z;cam.y=w.y-myp/cam.z;clampCam();return}
 if(!drag)return;const dx=e.offsetX-drag.x,dy=e.offsetY-drag.y;if(!drag.moved&&Math.hypot(e.offsetX-drag.x0,e.offsetY-drag.y0)>12){drag.moved=true;clearTimeout(lp)}
 if(drag.moved){cam.x-=dx/cam.z;cam.y-=dy/cam.z;clampCam()}drag.x=e.offsetX;drag.y=e.offsetY});
const up=e=>{ptr.delete(e.pointerId);clearTimeout(lp);if(pinch){if(ptr.size<2)pinch=null;drag=null;return}
 if(drag&&!drag.moved&&!drag.long){const w=toW(drag.x0,drag.y0);tap(w.x,w.y)}drag=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);clearTimeout(lp);drag=null;pinch=null});
cv.addEventListener('wheel',e=>{e.preventDefault();const w=toW(e.offsetX,e.offsetY);cam.z=Math.max(.3,Math.min(1.4,cam.z*(e.deltaY<0?1.1:.9)));cam.x=w.x-e.offsetX/cam.z;cam.y=w.y-e.offsetY/cam.z;clampCam()},{passive:false});
mini.addEventListener('pointerdown',e=>{e.preventDefault();const r=mini.getBoundingClientRect();centerOn((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H)});
window.addEventListener('keydown',e=>{if($('game').hidden)return;const s=60/cam.z;if(e.key==='ArrowLeft')cam.x-=s;else if(e.key==='ArrowRight')cam.x+=s;else if(e.key==='ArrowUp')cam.y-=s;else if(e.key==='ArrowDown')cam.y+=s;else if(e.key==='Escape'){sel.clear();placing=null;drawSel()}clampCam()});
function hitEnt(x,y,pred){let best=null,bd=1e9;for(const E of ents){const e=E.a;if(!pred(e))continue;const h=HT[e[1]]||56;const fy=UNIT[e[1]]&&UNIT[e[1]].fly?-36:0;const d=Math.hypot(E.x-x,(E.y+fy-h*.4)-y);if(d<Math.max(36,h*.6)&&d<bd){bd=d;best=E}}return best}
function tap(x,y){if(!V||V.ph!=='play')return;const T=performance.now()/1000;
 if(placing){const k=placing;placing=null;act({t:'bd',k,x:Math.round(x),y:Math.round(y)});return}
 if(rallying){rallying=false;act({t:'rally',x:Math.round(x),y:Math.round(y)});marks.push({x,y,t0:T,c:SIDECOL[mySide]});toast('🚩 새 친구가 여기로 모여요');return}
 // 내 친구·일꾼
 const me=hitEnt(x,y,e=>e[2]===mySide);
 if(me){const e=me.a;const k=e[1];
  if(lastTap.k===k&&T-lastTap.t<.55&&Math.hypot(lastTap.x-x,lastTap.y-y)<90/cam.z){const vw=CW/cam.z,vh=CH/cam.z;sel=new Set(ents.filter(E=>E.a[2]===mySide&&E.a[1]===k&&E.x>cam.x&&E.x<cam.x+vw&&E.y>cam.y&&E.y<cam.y+vh).map(E=>E.a[0]));toast(`${UNIT[k].ko} ${sel.size}마리를 골랐어요`)}
  else{if(sel.has(e[0])&&sel.size===1)sel.clear();else{sel=new Set([e[0]]);speak(UNIT[k].en)}}
  selBld=null;lastTap={id:e[0],k,t:T,x,y};drawSel();return}
 lastTap.t=0;
 // 내 건물: 친구를 고른 중이어도 건물로 바로 바꿔요
 {const b=bldHit(x,y,true);if(b){const onlyW=sel.size&&[...sel].every(id=>{const e=V.e.find(e=>e[0]===id);return e&&e[1]==='worker'});
  if(onlyW&&b[7]>=100&&b[5]<b[6]){act({t:'o',ids:[...sel],x:b[3],y:b[4],tk:'bld',tid:b[0]});marks.push({x:b[3],y:b[4]+40,t0:T,c:'#7fd25a'});toast('🔨 일꾼이 건물을 고치러 가요 (체력 10마다 장작 1)');return}
  sel.clear();selBld=b[0];drawSel();openBld(b);return}}
 // 먼지
 const mo=hitEnt(x,y,e=>e[2]==='m'&&e[10]);
 if(mo&&sel.size){act({t:'o',ids:[...sel],x:Math.round(mo.x),y:Math.round(mo.y),tk:'mon',tid:mo.a[0]});marks.push({x:mo.x,y:mo.y,t0:T,c:'#ff6a4a'});return}
 // 작은 먼지 웅덩이
 for(const d of V.dens||[]){if(d[3]<=0)continue;if(Math.hypot(d[1]-x,d[2]-30-y)<95){if(sel.size){act({t:'o',ids:[...sel],x:d[1],y:d[2],tk:'den',tid:d[0]});marks.push({x:d[1],y:d[2]+60,t0:T,c:'#ff6a4a'})}else toast('작은 먼지 웅덩이예요. 친구들과 부수면 두 기지 모두 자원을 받아요');return}}
 // 둥지
 const N=V.nest;if(Math.hypot(N[0]-x,N[1]-60-y)<150){if(sel.size){act({t:'o',ids:[...sel],x:N[0],y:N[1],tk:'nest',tid:0});marks.push({x:N[0],y:N[1]+80,t0:T,c:'#ff6a4a'});if(V.sh===0)toast('방패가 아직 튼튼해요. 둥지 곁에서 기다려요');else if(V.sh===1)toast(`${whoName(other(mySide))}의 친구도 함께 와야 방패가 깨져요`)}else toast(V.sh===2?'친구를 고르고 둥지를 눌러 공격해요':'먼지 구름 둥지예요. 방패가 지켜요');return}
 // 자원·금빛 바위
 for(const n of V.n){if(Math.hypot(n[2]-x,n[3]-y)<75){
  if(n[1]==='gold'){askQ('✨ 금빛 바위 문제',`맞히면 생선 ${RS.GOLD.f}·장작 ${RS.GOLD.w}·반짝돌 ${RS.GOLD.g}`,good=>{if(good)act({t:'gold',id:n[0]});else if(good===false)toast('괜찮아요. 다시 눌러 새 문제를 풀어요')});return}
  const wk=[...sel].filter(id=>{const e=V.e.find(e=>e[0]===id);return e&&e[1]==='worker'});
  if(wk.length){act({t:'o',ids:wk,x:n[2],y:n[3],tk:'node',tid:n[0]});marks.push({x:n[2],y:n[3]+30,t0:T});toast(`일꾼이 ${jo(RN[{fish:'f',wood:'w',gem:'g'}[n[1]]],'을','를')} 캐러 가요`);return}
  if(!sel.size){toast(`${jo(RN[{fish:'f',wood:'w',gem:'g'}[n[1]]],'이','가')} ${n[4]}개 남았어요. 일꾼을 고르고 누르면 캐요`);return}
  break}}
 // 야생 친구 자리
 for(const c of V.camps||[]){if(Math.hypot(c[1]-x,c[2]-40-y)>100)continue;
  if(!c[3]){toast('야생 친구 자리예요. 조금 있으면 새 친구가 찾아와요');return}
  const near=V.e.some(e=>e[2]===mySide&&Math.hypot(e[3]-c[1],e[4]-c[2])<380);
  if(!near){if(sel.size){act({t:'o',ids:[...sel],x:c[1],y:c[2]+120,tk:'',tid:0});marks.push({x:c[1],y:c[2]+120,t0:T});toast('가까이 가면 다시 눌러 길들여요')}else toast(`야생 ${UNIT[c[3]].ko}예요. 내 친구나 일꾼이 가까이 가서 누르면 영웅 친구가 돼요`);return}
  if(c[4]>0){toast(`${UNIT[c[3]].ko}가 숨어 있어요. ${c[4]}초 뒤에 다시 해 봐요`);return}
  if(V.pets&&V.pets[mySide]>=V.petMax){toast(`영웅 친구는 ${V.petMax}마리까지 데리고 다닐 수 있어요`);return}
  speak(UNIT[c[3]].en);act({t:'tame',id:c[0],good:true});return}
 // 거점 깃발
 for(const f of V.flags||[]){if(Math.hypot(f[1]-x,f[2]-50-y)>90)continue;
  if(sel.size){act({t:'o',ids:[...sel],x:f[1],y:f[2]+60,tk:'',tid:0});marks.push({x:f[1],y:f[2]+60,t0:T});toast('깃발 곁에 머물면 차지해요')}
  else toast(f[3]?`${whoName(f[3])}의 깃발이에요. 4초마다 생선·장작 2개씩 들어와요`:'거점 깃발이에요. 친구들이 곁에 머물면 차지해요');return}
 // 상대 기지 건물
 if(!sel.size){const b=bldHit(x,y,false);if(b){toast(`${whoName(b[2])} 기지예요`);return}}
 if(!sel.size&&selBld){selBld=null;drawSel()}
 if(sel.size){act({t:'o',ids:[...sel],x:Math.round(x),y:Math.round(y),tk:'',tid:0});marks.push({x,y,t0:T});return}}

/* ---------- 방장 돌리기 ---------- */
let acc=0,netT=0,pendFx=[];
function hostTick(dt){acc+=dt;let stepped=false;while(acc>=RS.DT){acc-=RS.DT;RS.step(G,RS.DT);stepped=true;const f=RS.takeFx(G);f.forEach(addFx);if(link)pendFx.push(...f)}
 if(stepped){gotView(RS.view(G),RS.DT*1000);}
 if(link){netT+=dt;if(netT>=.12){netT=0;link.send({t:'s',v:V,fx:pendFx.splice(0,60)});if(pendFx.length>200)pendFx=[]}}}
setInterval(()=>{if(!$('game').hidden&&V)drawSel()},500);
requestAnimationFrame(frame);
homeUI();
/* 자동 시험용 (tools/ui-test.js) */
window.RTS_DEBUG={G:()=>G,V:()=>V,cam,sel:()=>sel,setSel:a=>{sel=new Set(a)},selBld:()=>selBld,qi:()=>quiz?quiz.q.choices.findIndex(c=>checkQ(quiz.q,c.v)):-1,groups:()=>groups};
})();
