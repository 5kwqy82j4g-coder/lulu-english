/* 냥냥 수비대 — 화면·그리기·문제·저장·연결
   규칙은 subidae/sim.js(SB), 문제는 subidae/quiz.js(QZ), 두 태블릿 연결은 camp/net.js(NET, NET_ROOT 'lulusubi/v1/').
   둘이 같이 하기: 태블릿마다 자기 길(같은 seed 의 같은 판)을 막는다. 성문 하트와 대장 체력은 방을 만든 쪽이 모아서 나눠 준다.
   보내는 것: hello{name,leader} · start{stage,seed,hearts} · st{n,w,ph} · leak{n} · dmg{d} · help{n} · hp{h} · boss{hp,max} · win · lose · menu */
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {W,H,L,R,SQY,FENCE}=SB;
const KEY='lulu-subidae-v1';
const LEADERS=[
 {id:'kid',img:'kid_idle.webp',name:'분홍이',desc:'씩씩한 탐험가 고양이'},
 {id:'dad',img:'dad_idle.webp',name:'회색 대장',desc:'튼튼한 아빠 고양이'},
 {id:'cheese',img:'g_cat.webp',name:'치즈',desc:'방패를 든 꼬마 용사'}];
const UPS=[
 {id:'start',ic:'🐱',name:'시작 친구',desc:'판을 시작할 때 고양이가 2마리씩 더 있어요'},
 {id:'pow',ic:'🧶',name:'털뭉치 힘',desc:'털뭉치가 더 세져요'},
 {id:'spd',ic:'💨',name:'던지는 속도',desc:'털뭉치를 더 자주 던져요'},
 {id:'heart',ic:'❤️',name:'성문 하트',desc:'먼지를 한 번 더 버틸 수 있어요'}];
const COST=[40,80,130,200,280];
const SPEC={fire:{em:'🔥',name:'불꽃 고양이',desc:'가끔 큰 불꽃 털뭉치를 던져 둘레 먼지를 한꺼번에'},ice:{em:'❄️',name:'얼음 고양이',desc:'털뭉치에 맞은 먼지가 느려져요'},bolt:{em:'⚡',name:'번개 고양이',desc:'가까운 먼지 3마리에 번개를 쳐요'}};
const MONS=[['soot','m_soot.webp','작은 먼지','한 번에 여러 마리가 몰려와요'],['split','m_split.webp','뭉치 먼지','맞으면 작은 먼지 둘로 쪼개져요'],['shield','m_soot.webp','방패 먼지','나뭇잎 방패를 먼저 깨야 해요'],['boss1','m_split.webp','큰 먼지 대장','판마다 마지막에 나와요'],['boss2','m_wind.webp','회오리 대장','영어 단어 방패를 펼쳐요']];

/* ---------- 저장 ---------- */
function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
 if(!s||s.v!==1)s={v:1};
 if(!LEADERS.some(l=>l.id===s.leader))s.leader=null;
 s.lname=typeof s.lname==='string'?s.lname.slice(0,6):'';
 s.candy=Math.max(0,s.candy|0);
 s.up=s.up&&typeof s.up==='object'?s.up:{};UPS.forEach(u=>{s.up[u.id]=Math.max(0,Math.min(5,s.up[u.id]|0))});
 s.stars=s.stars&&typeof s.stars==='object'?s.stars:{};s.fails=s.fails&&typeof s.fails==='object'?s.fails:{};
 s.dex=s.dex&&typeof s.dex==='object'?s.dex:{};s.seen=s.seen&&typeof s.seen==='object'?s.seen:{};
 s.set=s.set&&typeof s.set==='object'?s.set:{};if(![1,2,3].includes(s.set.grade))s.set.grade=2;
 s.set.subj=s.set.subj&&typeof s.set.subj==='object'?s.set.subj:{};['math','en','non','know'].forEach(k=>{if(s.set.subj[k]!==0)s.set.subj[k]=1});
 if(s.set.sound!==0)s.set.sound=1;
 s.log=s.log&&typeof s.log==='object'?s.log:{};return s}
let SAVE=load();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch(e){}};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const logDay=()=>{const k=today();if(!SAVE.log[k])SAVE.log[k]={plays:0,wins:0,qok:0,qn:0};const ks=Object.keys(SAVE.log).sort();while(ks.length>30)delete SAVE.log[ks.shift()];return SAVE.log[k]};
const leader=()=>LEADERS.find(l=>l.id===SAVE.leader)||LEADERS[0];
const lname=()=>SAVE.lname||leader().name;
const maxStage=()=>{let m=1;for(let i=1;i<=10;i++)if((SAVE.stars[i]|0)>0)m=Math.min(10,i+1);return m};

/* ---------- 그림 ---------- */
const ART={};
['kid_idle.webp','dad_idle.webp','g_cat.webp','m_soot.webp','m_split.webp','m_wind.webp','i_heart.webp','star.webp','b_store.webp','b_house.webp'].forEach(f=>{const i=new Image();i.src='subidae/art/'+f;ART[f]=i});
const ok=i=>i&&i.complete&&i.naturalWidth>0;

/* ---------- 소리 ---------- */
let AC=null;const ac=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC};
function tone(f,d,type,vol,slide){if(!SAVE.set.sound)return;const a=ac();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
 g.gain.setValueAtTime(vol||0.08,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d)}
let popT=0;
const SFX={pop(){const n=performance.now();if(n-popT<60)return;popT=n;tone(520+Math.random()*200,0.08,'triangle',0.05,260)},
 gate(good){good?[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,0.16,'triangle',0.08),i*70)):tone(300,0.25,'sawtooth',0.05,150)},
 leak(){tone(180,0.3,'square',0.06,90)},box(){[784,988,1175].forEach((f,i)=>setTimeout(()=>tone(f,0.14,'sine',0.09),i*60))},
 ok(){[659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,0.18,'triangle',0.1),i*90))},no(){tone(330,0.3,'triangle',0.08,220)},
 boss(){[196,165,147].forEach((f,i)=>setTimeout(()=>tone(f,0.35,'sawtooth',0.05),i*180))},
 win(){[523,659,784,1046,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,0.2,'triangle',0.1),i*120))},
 lose(){[392,330,262].forEach((f,i)=>setTimeout(()=>tone(f,0.3,'triangle',0.08),i*200))}};
function say(text){if(!SAVE.set.sound||!text)return;
 if(T){try{T.speak(text,{voice:'buttery',language:'en',rate:0.85}).catch(()=>web(text))}catch(e){web(text)}return}web(text)}
function web(text){try{const ss=window.speechSynthesis;if(!ss)return;ss.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=0.8;
 const v=(ss.getVoices()||[]).find(v=>/^en(-|_)US/i.test(v.lang))||(ss.getVoices()||[]).find(v=>/^en/i.test(v.lang));if(v)u.voice=v;ss.speak(u)}catch(e){}}
const canSpeak=()=>!!(T||window.speechSynthesis);

/* ---------- 화면 전환 ---------- */
const SCR=['home','pick','map','shop','dex','coop','parent','play'];
function show(id){SCR.forEach(s=>$(s).hidden=s!==id);document.body.classList.toggle('playing',id==='play');if(id==='home')drawHome();window.scrollTo(0,0)}
let toastT=0;function toast(t,ms){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,ms||2200)}

function drawHome(){const l=leader();$('meImg').src='subidae/art/'+l.img;$('meName').textContent=lname();$('meCandy').textContent=SAVE.candy}

/* 대장 고르기 */
let pickSel=null,pickNext=null;
function openPick(next){pickNext=next||'home';pickSel=SAVE.leader||'kid';$('nmIn').value=SAVE.lname||'';drawPick();show('pick')}
function drawPick(){$('whoList').innerHTML=LEADERS.map(l=>`<button class="wh${l.id===pickSel?' on':''}" data-id="${l.id}"><img src="subidae/art/${l.img}" alt=""><b>${esc(l.name)}</b><small>${esc(l.desc)}</small></button>`).join('')}
$('whoList').onclick=e=>{const b=e.target.closest('.wh');if(!b)return;pickSel=b.dataset.id;drawPick()};
$('pickOk').onclick=()=>{SAVE.leader=pickSel;SAVE.lname=$('nmIn').value.trim().slice(0,6);save();if(pickNext==='map')openMap();else show('home')};

/* 지도 */
let mapMode='solo';
function openMap(mode){mapMode=mode||'solo';const m=maxStage();
 $('mapT').textContent=mapMode==='host'?'같이 지킬 판을 골라요':'어느 판을 지킬까요?';
 $('stList').innerHTML=Array.from({length:10},(_,i)=>{const s=i+1,st=SAVE.stars[s]|0,big=SB.isBig(s);
  return `<button class="st${big?' boss':''}${s===m&&!st?' next':''}" data-s="${s}" ${s>m?'disabled':''}><b>${s}</b><span class="s">${'★'.repeat(st)}${'☆'.repeat(st?3-st:0)}</span><small>${s>m?'🔒':big?'🌪️ 회오리 대장':'큰 먼지 대장'}</small></button>`}).join('');
 show('map')}
$('stList').onclick=e=>{const b=e.target.closest('.st');if(!b||b.disabled)return;const s=+b.dataset.s;
 if(mapMode==='host'){startCoop(s)}else startGame(s,{})};
$('mapBack').onclick=()=>{if(mapMode==='host'){leaveNet();show('home')}else show('home')};

/* 강화 */
function drawShop(){$('shopCandy').textContent=SAVE.candy;
 $('upList').innerHTML=UPS.map(u=>{const lv=SAVE.up[u.id],c=COST[lv];return `<div class="up"><div class="ic">${u.ic}</div><div class="tx"><b>${esc(u.name)}</b><small>${esc(u.desc)}</small><div class="dots">${'●'.repeat(lv)}${'○'.repeat(5-lv)}</div></div>
  ${lv>=5?'<span class="pill">최고!</span>':`<button class="btn leaf" data-u="${u.id}" ${SAVE.candy<c?'disabled':''}>⭐ ${c}</button>`}</div>`}).join('')}
$('upList').onclick=e=>{const b=e.target.closest('button[data-u]');if(!b)return;const id=b.dataset.u,lv=SAVE.up[id],c=COST[lv];if(lv>=5||SAVE.candy<c)return;
 SAVE.candy-=c;SAVE.up[id]++;save();SFX.ok();drawShop()};
const upVals=()=>({startN:1+2*SAVE.up.start,pow:1+0.2*SAVE.up.pow,spd:1+0.15*SAVE.up.spd,hearts:5+SAVE.up.heart});

/* 도감 */
function drawDex(){const sp=Object.entries(SPEC).map(([k,s])=>{const has=SAVE.dex[k];return `<div class="dx${has?'':' no'}"><div class="pic"><img src="subidae/art/g_cat.webp" alt=""><span class="aura">${s.em}</span></div><b>${has?esc(s.name):'???'}</b><small>${has?esc(s.desc):'보너스 상자 문제를 맞혀 만나요'}</small></div>`}).join('');
 const mo=MONS.map(([k,img,n,d])=>{const has=SAVE.seen[k];return `<div class="dx${has?'':' no'}"><div class="pic"><img src="subidae/art/${img}" alt="">${k==='shield'?'<span class="aura">🍃</span>':''}</div><b>${has?n:'???'}</b><small>${has?d:'아직 못 만났어요'}</small></div>`}).join('');
 $('dexList').innerHTML=sp+mo}

/* 부모 메뉴: 두 자리 × 한 자리 곱셈 */
let lockA=0;
function openParent(){const a=12+Math.floor(Math.random()*38),b=3+Math.floor(Math.random()*7);lockA=a*b;$('lockQ').textContent=`${a} × ${b} = ?`;$('lockIn').value='';$('lockMsg').textContent='';$('lockV').hidden=false;$('setV').hidden=true;show('parent')}
$('lockOk').onclick=()=>{if(+$('lockIn').value===lockA){$('lockV').hidden=true;$('setV').hidden=false;drawSet()}else $('lockMsg').textContent='다시 해 보세요'};
function drawSet(){const s=SAVE.set;
 $('gradeC').innerHTML=[1,2,3].map(g=>`<button class="chip${s.grade===g?' on':''}" data-g="${g}">${g}학년</button>`).join(' ');
 $('subjC').innerHTML=[['math','수학'],['en','영어'],['non','넌센스'],['know','상식']].map(([k,n])=>`<button class="chip${s.subj[k]?' on':''}" data-k="${k}">${n}</button>`).join(' ');
 $('sndC').innerHTML=`<button class="chip${s.sound?' on':''}" data-snd="1">켜기</button> <button class="chip${s.sound?'':' on'}" data-snd="0">끄기</button>`;
 const days=Object.keys(SAVE.log).sort().reverse().slice(0,7);
 $('recV').innerHTML='<b>최근 기록</b><br>'+(days.length?days.map(d=>{const x=SAVE.log[d];return `${d.slice(5).replace('-','/')} · 판 ${x.plays}번(이김 ${x.wins}) · 문제 ${x.qn}개 중 ${x.qok}개 맞힘`}).join('<br>'):'아직 기록이 없어요')+
  `<br><small>깬 판: ${Object.keys(SAVE.stars).filter(k=>SAVE.stars[k]>0).length}/10 · 수학 문제에 나눗셈은 나오지 않아요</small>`}
$('setV').onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=SAVE.set;
 if(b.dataset.g)s.grade=+b.dataset.g;
 if(b.dataset.k){s.subj[b.dataset.k]=s.subj[b.dataset.k]?0:1;if(!Object.values(s.subj).some(v=>v))s.subj.math=1}
 if(b.dataset.snd)s.sound=+b.dataset.snd;
 if(b.id==='resetB'){if(!b.dataset.sure){b.dataset.sure='1';b.textContent='한 번 더 누르면 모두 지워져요';return}const keep=SAVE.set;try{localStorage.removeItem(KEY)}catch(e){}SAVE=load();SAVE.set=keep;toast('기록을 지웠어요')}
 save();drawSet()};

/* 전체 화면 */
const fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const fsCan=()=>{const d=document.documentElement;return !!(d.requestFullscreen||d.webkitRequestFullscreen)&&document.fullscreenEnabled!==false};
function fsUI(){const sa=window.matchMedia&&matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;$('fsB').hidden=!fsCan()||sa||fsOn()||!$('play').hidden}
$('fsB').onclick=()=>{const d=document.documentElement;try{const p=(d.requestFullscreen||d.webkitRequestFullscreen).call(d,{navigationUI:'hide'});if(p&&p.catch)p.catch(()=>{})}catch(e){}};
document.addEventListener('fullscreenchange',fsUI);document.addEventListener('webkitfullscreenchange',fsUI);

/* ---------- 놀이 ---------- */
let S=null,G=null,raf=0,last=0;
const cv=$('cv'),cx=cv.getContext('2d');
let view={s:1,ox:0,oy:0,dpr:1};
function resize(){const r=$('play').getBoundingClientRect();const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);
 const s=Math.min(r.width/W,r.height/H);view={s,ox:(r.width-W*s)/2,oy:(r.height-H*s)/2,dpr,w:r.width,h:r.height}}
window.addEventListener('resize',()=>{if(!$('play').hidden)resize()});

/* 배경: 잔디와 흙길, 아래 울타리 (한 번만 그림) */
const BG=document.createElement('canvas');BG.width=W;BG.height=H;
(()=>{const b=BG.getContext('2d');const g=b.createLinearGradient(0,0,0,H);g.addColorStop(0,'#6f9b45');g.addColorStop(1,'#8cba57');b.fillStyle=g;b.fillRect(0,0,W,H);
 const r=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(7);
 for(let i=0;i<500;i++){b.fillStyle=`rgba(${60+r()*40|0},${110+r()*50|0},${40+r()*30|0},.35)`;b.beginPath();b.ellipse(r()*W,r()*H,6+r()*14,3+r()*6,0,0,7);b.fill()}
 b.fillStyle='#e7cf98';b.beginPath();b.moveTo(L-10,0);b.lineTo(R+10,0);b.lineTo(R+30,H);b.lineTo(L-30,H);b.closePath();b.fill();
 for(let i=0;i<900;i++){b.fillStyle=`rgba(${170+r()*40|0},${135+r()*35|0},${80+r()*30|0},.25)`;b.beginPath();b.ellipse(L+r()*(R-L),r()*H,2+r()*6,1.5+r()*3,0,0,7);b.fill()}
 b.strokeStyle='rgba(120,90,40,.25)';b.lineWidth=6;[L-6,R+6].forEach(x=>{b.beginPath();b.moveTo(x,0);b.lineTo(x+(x<W/2?-20:20),H);b.stroke()})})();
const DECO=(()=>{const r=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(11),a=[];for(let i=0;i<34;i++){const left=r()<0.5;a.push({x:left?8+r()*(L-30):R+20+r()*(W-R-28),y:r()*H,k:Math.floor(r()*4),s:0.8+r()*0.6})}return a})();
function drawDeco(c,t){const off=(t*38)%H;for(const d of DECO){const y=(d.y+off)%H;c.save();c.translate(d.x,y);c.scale(d.s,d.s);
 if(d.k===0){c.fillStyle='#4f7a32';c.beginPath();c.arc(0,0,22,0,7);c.arc(16,6,16,0,7);c.arc(-14,8,15,0,7);c.fill();c.fillStyle='#5f8d3c';c.beginPath();c.arc(-4,-6,12,0,7);c.fill()}
 else if(d.k===1){c.fillStyle='#fff';for(let i=0;i<5;i++){c.beginPath();c.ellipse(Math.cos(i*1.26)*7,Math.sin(i*1.26)*7,5,5,0,0,7);c.fill()}c.fillStyle='#ffc23a';c.beginPath();c.arc(0,0,4,0,7);c.fill()}
 else if(d.k===2){c.fillStyle='#a9a49a';c.beginPath();c.ellipse(0,0,16,11,0,0,7);c.fill();c.fillStyle='#c4beb2';c.beginPath();c.ellipse(-4,-3,8,5,0,0,7);c.fill()}
 else{c.fillStyle='#f07ea3';c.beginPath();c.arc(0,0,6,0,7);c.fill();c.fillStyle='#f6a6c1';c.beginPath();c.arc(9,4,5,0,7);c.fill()}
 c.restore()}}

/* 꾸밈 효과 */
let FX=[];
/* 숫자 문이 오를 때: 문이 반짝(GF), 문 위에 +1 (여러 번 오르면 잠깐 모아서 +2·+3) */
const GF={},GP={};
function fx(o){FX.push(Object.assign({t:0},o))}

function hud(){if(!S)return;$('hStage').textContent=`${S.stage}판`;
 $('hWave').textContent=S.phase==='boss'||S.boss?'대장 등장!':`파도 ${S.wave+1}/3`;
 const mh=S.maxHearts;let h='';for(let i=0;i<mh;i++)h+=`<img src="subidae/art/i_heart.webp" class="${i<S.hearts?'':'off'}" alt="">`;
 if($('hHearts').dataset.k!==S.hearts+'/'+mh){$('hHearts').innerHTML=h;$('hHearts').dataset.k=S.hearts+'/'+mh}
 $('hCandy').textContent=S.candy;
 const b=S.boss;$('bossBar').hidden=!b;if(b){$('bossName').textContent=b.m==='boss2'?(b.shield?`🛡️ 회오리 대장 — 방패: ${b.shield}`:'회오리 대장'):'큰 먼지 대장';$('bossHp').style.width=Math.max(0,b.hp/b.max*100)+'%'}
 const sp=Object.keys(S.spec).map(k=>`<span title="${SPEC[k].name}">${SPEC[k].em}</span>`).join('');if($('specV').innerHTML!==sp)$('specV').innerHTML=sp;
 if(NETC.link){$('partV').hidden=false;$('partName').textContent=NETC.pname||'친구';$('partImg').src='subidae/art/'+(LEADERS.find(l=>l.id===NETC.pleader)||LEADERS[1]).img;
  const p=NETC.pst;$('partInfo').textContent=p?(p.ph==='quiz'?'문제 푸는 중 🤔':p.ph==='boss'?`고양이 ${p.n}마리 · 대장과 싸우는 중`:`고양이 ${p.n}마리 · 파도 ${p.w+1}/3`):'준비 중';
  $('helpB').disabled=S.n<6||G.helpCd>0;$('helpB').textContent=G.helpCd>0?`🐾 ${Math.ceil(G.helpCd)}초`:'🐾 응원 보내기 (3마리)'}else $('partV').hidden=true}

function banner(html,ms){const b=$('banner');b.innerHTML=html;b.hidden=false;clearTimeout(G.banT);G.banT=setTimeout(()=>b.hidden=true,ms||2400)}

function startGame(stage,o){
 const u=upVals(),help=(SAVE.fails[stage]|0)>=2&&!o.coop;
 S=SB.create(stage,Object.assign({},u,{seed:o.seed,help,coop:!!o.coop}));
 if(o.hearts){S.hearts=S.maxHearts=o.hearts}
 G={paused:false,quiz:false,helpCd:0,stT:0,dmgT:0,banT:0,done:false,coop:!!o.coop,host:!!o.host,stage,help};
 FX=[];show('play');resize();$('tip').hidden=false;$('banner').hidden=true;$('resM').hidden=true;$('pauseM').hidden=true;$('quizM').hidden=true;
 const lg=logDay();lg.plays++;save();
 banner(`<b>${stage}판</b><br>${SB.isBig(stage)?'🌪️ 회오리 대장이 오는 판이에요!':'먼지 군단을 막아라!'}${help?'<br><small>이번 판은 먼지가 조금 느려요</small>':''}`,2600);
 cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);fsUI()}

/* 끌기: 손가락이 움직인 만큼 대장이 움직임 (손가락이 대장을 가리지 않게) */
let drag=null;
cv.addEventListener('pointerdown',e=>{if(!S)return;ac();drag={px:e.clientX,x0:S.tx};$('tip').hidden=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!drag||!S)return;S.tx=Math.max(L+20,Math.min(R-20,drag.x0+(e.clientX-drag.px)/view.s*1.15))});
const endDrag=()=>{drag=null};cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
const keys={};window.addEventListener('keydown',e=>{keys[e.key]=1;if(e.key===' '&&S&&!$('play').hidden){e.preventDefault()}});window.addEventListener('keyup',e=>{keys[e.key]=0});

function loop(now){raf=requestAnimationFrame(loop);let dt=Math.min(0.05,(now-last)/1000);last=now;if(!S)return;
 if(keys.ArrowLeft)S.tx-=520*dt;if(keys.ArrowRight)S.tx+=520*dt;
 if(!G.paused&&!G.quiz&&!G.done){SB.step(S,dt);handleEv();netTick(dt)}else if(G.coop&&!G.done)netTick(dt);
 if(G.helpCd>0)G.helpCd-=dt;
 for(const f of FX)f.t+=dt;FX=FX.filter(f=>f.t<(f.life||1));
 draw(now/1000);hud()}

function handleEv(){for(const e of S.ev){
 if(e.k==='pop'){SFX.pop();fx({k:'pop',x:e.x,y:e.y,big:e.big,life:e.big?1.2:0.5});if(e.big)fx({k:'stars',x:e.x,y:e.y,life:1.2});SAVE.seen[e.m]=1}
 else if(e.k==='eq'){SFX.gate(e.good);fx({k:'eq',x:e.x,y:e.y,text:e.text,good:e.good,life:1.8});if(e.low)fx({k:'txt',x:W/2,y:SQY-220,text:'앗! 대장만 남았어요',life:1.6});if(e.cap)fx({k:'txt',x:W/2,y:SQY-220,text:`최대 ${SB.MAXN}마리!`,life:1.4})}
 else if(e.k==='eat'){if(e.n>0)fx({k:'txt',x:e.x,y:e.y-20,text:`−${e.n}`,red:1,life:0.9});SFX.pop()}
 else if(e.k==='leak'){SFX.leak();fx({k:'leak',x:e.x,life:0.6});if(G.coop&&!G.host)NETC.send({t:'leak',n:e.n})}
 else if(e.k==='box'){SFX.box();openQuiz()}
 else if(e.k==='gup'){GF[e.id]=performance.now()/1000;const p=GP[e.id]||(GP[e.id]={n:0,t:0});p.n+=e.n;p.x=e.x;p.y=e.y}
 else if(e.k==='boom'){fx({k:'boom',x:e.x,y:e.y,life:0.5})}
 else if(e.k==='zap'){fx({k:'zap',pts:e.pts,life:0.3})}
 else if(e.k==='boss'){SFX.boss();SAVE.seen[e.big?'boss2':'boss1']=1;banner(e.big?'🌪️ <b>회오리 대장</b>이 나타났어요!<br><small>방패가 펼쳐지면 영어 단어에 맞는 그림 문으로 지나가요</small>':'<b>큰 먼지 대장</b>이 나타났어요!',2800);
  if(G.coop){if(G.host){if(!NETC.boss)NETC.boss={hp:S.boss.max,max:S.boss.max};S.boss.hp=NETC.boss.hp;S.boss.max=NETC.boss.max}else if(NETC.boss){S.boss.hp=NETC.boss.hp;S.boss.max=NETC.boss.max}}}
 else if(e.k==='shield'){say(e.word);banner(`방패에 영어 단어가 나왔어요<br><span class="en">${esc(e.word)}</span><br><small>맞는 그림 문으로 지나가요!</small>`,3000)}
 else if(e.k==='shieldOk'){SFX.ok();say(e.word);fx({k:'txt',x:e.x,y:e.y,text:`딩동댕! ${e.word}`,life:1.4});banner('방패가 깨졌어요! 지금 털뭉치를 던져요!',1800)}
 else if(e.k==='shieldNo'){SFX.no();fx({k:'txt',x:e.x,y:e.y,text:`그건 ${e.word}!`,red:1,life:1.4})}
 else if(e.k==='win'){finish(true)}
 else if(e.k==='lose'){finish(false)}}
 const now=performance.now()/1000;for(const id in GP){const p=GP[id];if(p.n>0&&now-p.t>=0.35){fx({k:'txt',x:p.x,y:p.y-60,text:'+'+p.n,up:1,life:0.8});p.n=0;p.t=now;tone(880,0.06,'sine',0.04)}if(now-p.t>3&&!p.n)delete GP[id]}
 S.ev.length=0}

/* ---------- 그리기 ---------- */
function draw(t){const c=cx,v=view;c.setTransform(v.dpr,0,0,v.dpr,0,0);c.fillStyle='#2f4524';c.fillRect(0,0,v.w,v.h);
 c.setTransform(v.dpr*v.s,0,0,v.dpr*v.s,v.dpr*v.ox,v.dpr*v.oy);c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
 c.drawImage(BG,0,0);drawDeco(c,S?S.t:t);
 if(S){
  for(const e of S.ents)if(e.type==='gate')drawGate(c,e,t);
  for(const e of S.ents)if(e.type==='box')drawBox(c,e,t);
  for(const e of S.ents)if(e.type==='mon')drawMon(c,e,t);
  for(const e of S.ents)if(e.type==='boss')drawBoss(c,e,t);
  for(const s of S.shots)drawShot(c,s);
  drawSquad(c,t);
  drawFence(c);
  for(const f of FX)drawFx(c,f)}
 c.restore()}

function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function outlined(c,text,x,y,size,fill,stroke){c.font=`${size}px Jua, "Baloo 2", sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=size/6;c.strokeStyle=stroke||'#3b2a1a';c.strokeText(text,x,y);c.fillStyle=fill||'#fff';c.fillText(text,x,y)}

function gateLabel(g){if(g.kind==='add')return '+'+g.v;if(g.kind==='mul')return '×'+g.v;return g.v>0?'−'+g.v:'+'+(-g.v)}
function drawGate(c,g,t){const x=g.x-g.w/2,y=g.y-g.h/2;
 if(g.kind==='pic'){c.fillStyle='rgba(255,250,240,.85)';rr(c,x,y,g.w,g.h,22);c.fill();c.lineWidth=6;c.strokeStyle='#8a5a2b';c.stroke();
  c.font='72px serif';c.textAlign='center';c.textBaseline='middle';c.fillText(g.em,g.x,g.y+4);return}
 const good=g.kind==='mul'||g.kind==='add'||(g.kind==='sub'&&g.v<0);
 const col=g.kind==='mul'?['rgba(255,200,60,.55)','#d99a10']:good?['rgba(80,170,255,.5)','#2f78d0']:['rgba(255,110,120,.5)','#d0404c'];
 c.fillStyle=col[0];rr(c,x,y,g.w,g.h,20);c.fill();c.lineWidth=6;c.strokeStyle=col[1];c.stroke();
 c.fillStyle='rgba(255,255,255,.25)';rr(c,x+8,y+6,g.w-16,14,7);c.fill();
 const fl=GF[g.id];if(fl&&t-fl<0.3){const a=1-(t-fl)/0.3;c.fillStyle=`rgba(255,255,255,${0.22*a})`;rr(c,x,y,g.w,g.h,20);c.fill();c.lineWidth=4+6*a;c.strokeStyle=`rgba(255,236,120,${0.9*a})`;rr(c,x-5,y-5,g.w+10,g.h+10,25);c.stroke()}
 outlined(c,gateLabel(g),g.x,g.y+3,58,'#fff',col[1])}
function drawBox(c,b,t){c.save();c.translate(b.x,b.y+Math.sin(t*3)*4);
 c.fillStyle='rgba(255,220,90,.35)';c.beginPath();c.arc(0,0,62+Math.sin(t*5)*4,0,7);c.fill();
 c.fillStyle='#a8743d';rr(c,-44,-30,88,62,10);c.fill();c.fillStyle='#8a5a2b';rr(c,-48,-38,96,24,10);c.fill();
 c.fillStyle='#ffc23a';c.fillRect(-8,-38,16,70);c.fillRect(-44,-6,88,8);
 if(ok(ART['star.webp']))c.drawImage(ART['star.webp'],-14,-26,28,40);
 c.restore();c.fillStyle='rgba(0,0,0,.35)';c.fillRect(b.x-40,b.y+44,80,8);c.fillStyle='#ffc23a';c.fillRect(b.x-40,b.y+44,80*Math.max(0,b.hp/b.max),8);
 outlined(c,'?',b.x+46,b.y-40,30,'#fff','#d99a10')}
function drawMon(c,e,t){const img=ART[e.m==='split'?'m_split.webp':'m_soot.webp'];const s=e.r*2.3,bob=Math.sin(e.ph*6)*3;
 if(e.slow>0){c.fillStyle='rgba(140,210,255,.45)';c.beginPath();c.arc(e.x,e.y,e.r*1.15,0,7);c.fill()}
 if(ok(img))c.drawImage(img,e.x-s/2,e.y-s/2+bob,s,s*(img.naturalHeight/img.naturalWidth));else{c.fillStyle='#333a55';c.beginPath();c.arc(e.x,e.y,e.r,0,7);c.fill()}
 if(e.m==='shield'&&e.sh>0){c.save();c.translate(e.x,e.y+e.r*0.45+bob);c.fillStyle='#5f8d3c';c.beginPath();c.ellipse(0,0,e.r*1.05,e.r*0.55,0,0,7);c.fill();c.strokeStyle='#3d6322';c.lineWidth=3;c.beginPath();c.moveTo(-e.r*0.9,0);c.lineTo(e.r*0.9,0);for(let i=-2;i<=2;i++){c.moveTo(i*e.r*0.3,0);c.lineTo(i*e.r*0.3+e.r*0.15,-e.r*0.3)}c.stroke();c.restore()}
 if(e.hp<e.max){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(e.x-e.r,e.y-e.r-12,e.r*2,6);c.fillStyle='#ff7aa8';c.fillRect(e.x-e.r,e.y-e.r-12,e.r*2*Math.max(0,e.hp/e.max),6)}}
function drawBoss(c,b,t){const big=b.m==='boss2',img=ART[big?'m_wind.webp':'m_split.webp'];const s=b.r*2.4;
 c.save();c.translate(b.x,b.y);if(b.stun>0)c.rotate(Math.sin(t*20)*0.06);
 if(ok(img)){const h=s*(img.naturalHeight/img.naturalWidth);c.drawImage(img,-s/2,-h/2,s,h)}
 if(!big){c.fillStyle='#ffc23a';c.strokeStyle='#b07a10';c.lineWidth=3;c.beginPath();c.moveTo(-34,-b.r*0.95);c.lineTo(-34,-b.r*1.25);c.lineTo(-17,-b.r*1.08);c.lineTo(0,-b.r*1.32);c.lineTo(17,-b.r*1.08);c.lineTo(34,-b.r*1.25);c.lineTo(34,-b.r*0.95);c.closePath();c.fill();c.stroke()}
 if(b.shield){c.strokeStyle='rgba(120,170,255,.9)';c.lineWidth=8;c.fillStyle='rgba(160,200,255,.28)';c.beginPath();c.arc(0,0,b.r*1.25+Math.sin(t*4)*4,0,7);c.fill();c.stroke();
  c.fillStyle='#fffaf0';rr(c,-110,b.r*1.1,220,64,18);c.fill();c.strokeStyle='#5b46b0';c.lineWidth=4;c.stroke();outlined(c,b.shield,0,b.r*1.1+33,46,'#5b46b0','#fff')}
 if(b.stun>0)outlined(c,'💫',0,-b.r*1.2,40,'#fff','#fff');
 c.restore()}
function drawShot(c,s){if(s.c==='fire'){c.fillStyle='rgba(255,140,40,.4)';c.beginPath();c.arc(s.x,s.y,20,0,7);c.fill();c.fillStyle='#ff8a2b';c.beginPath();c.arc(s.x,s.y,12,0,7);c.fill();c.fillStyle='#ffd35a';c.beginPath();c.arc(s.x,s.y-3,6,0,7);c.fill();return}
 c.fillStyle=s.c==='ice'?'#a8dcff':'#f07ea3';c.beginPath();c.arc(s.x,s.y,8,0,7);c.fill();c.strokeStyle=s.c==='ice'?'#5aa8e0':'#c0507a';c.lineWidth=2;c.beginPath();c.arc(s.x,s.y,5,0.3,2.6);c.stroke()}
function drawSquad(c,t){const n=S.n,m=Math.min(n-1,70),lx=S.x,img=ART['g_cat.webp'];const sr=SB.squadR(n);
 c.fillStyle='rgba(0,0,0,.15)';c.beginPath();c.ellipse(lx,SQY+30,sr+20,22+sr*0.25,0,0,7);c.fill();
 const pos=[];for(let i=1;i<=m;i++){const a=i*2.39996,rd=15*Math.sqrt(i);pos.push([lx+Math.cos(a)*rd*1.35,SQY+26+Math.sin(a)*rd*0.55])}
 pos.sort((a,b)=>a[1]-b[1]);
 for(const [x,y] of pos){const hop=Math.abs(Math.sin(t*9+x*0.05))*4;if(ok(img))c.drawImage(img,x-20,y-28-hop,40,50);else{c.fillStyle='#f2a65a';c.beginPath();c.arc(x,y-10,14,0,7);c.fill()}}
 if(S.spec.fire||S.spec.ice||S.spec.bolt){let i=0;for(const k of ['fire','ice','bolt'])if(S.spec[k]){const a=t*2+i*2.1;outlined(c,SPEC[k].em,lx+Math.cos(a)*(sr+24),SQY+10+Math.sin(a)*20,30,'#fff','#fff');i++}}
 const li=ART[leader().img];if(ok(li)){const h=110,w=h*li.naturalWidth/li.naturalHeight;c.drawImage(li,lx-w/2,SQY-h+30+Math.sin(t*6)*2,w,h)}
 const label=`${n}`;c.font='34px Jua, sans-serif';const tw=Math.max(56,c.measureText(label).width+28);c.fillStyle='#fffaf0';rr(c,lx-tw/2,SQY-128,tw,42,18);c.fill();c.strokeStyle='#8a5a2b';c.lineWidth=4;c.stroke();
 c.fillStyle='#3b2a1a';c.textAlign='center';c.textBaseline='middle';c.fillText(label,lx,SQY-106)}
function drawFence(c){const y=FENCE+18;c.fillStyle='#8a5a2b';c.fillRect(0,y,W,14);c.fillRect(0,y+30,W,12);
 for(let x=10;x<W;x+=44){c.fillStyle='#a8743d';rr(c,x,y-16,22,74,6);c.fill();c.fillStyle='#8a5a2b';c.beginPath();c.moveTo(x,y-14);c.lineTo(x+11,y-26);c.lineTo(x+22,y-14);c.fill()}
 const st=ART['b_store.webp'],hs=ART['b_house.webp'];if(ok(st))c.drawImage(st,W/2-70,H-120,140,142);if(ok(hs))c.drawImage(hs,-10,H-120,120,128);if(ok(hs))c.drawImage(hs,W-110,H-120,120,128)}
function drawFx(c,f){const p=f.t/(f.life||1);
 if(f.k==='pop'){c.strokeStyle=`rgba(255,255,255,${1-p})`;c.lineWidth=4;c.beginPath();c.arc(f.x,f.y,(f.big?60:18)+p*(f.big?140:40),0,7);c.stroke();
  for(let i=0;i<6;i++){const a=i*1.05;c.fillStyle=`rgba(90,90,120,${0.6*(1-p)})`;c.beginPath();c.arc(f.x+Math.cos(a)*p*50,f.y+Math.sin(a)*p*50,6*(1-p)+2,0,7);c.fill()}}
 else if(f.k==='stars'){const im=ART['star.webp'];for(let i=0;i<10;i++){const a=i*0.63;if(ok(im))c.drawImage(im,f.x+Math.cos(a)*p*200-12,f.y+Math.sin(a)*p*200-p*120-18,24,36)}}
 else if(f.k==='eq'){const y=f.y-p*50;c.globalAlpha=Math.min(1,(1-p)*2);c.fillStyle=f.good?'rgba(255,250,240,.95)':'rgba(255,230,230,.95)';c.font='46px Jua, sans-serif';const w=c.measureText(f.text).width+40;rr(c,W/2-w/2,y-34,w,68,24);c.fill();c.lineWidth=5;c.strokeStyle=f.good?'#2f78d0':'#d0404c';c.stroke();
  c.fillStyle='#3b2a1a';c.textAlign='center';c.textBaseline='middle';c.fillText(f.text,W/2,y+2);c.globalAlpha=1}
 else if(f.k==='txt'){c.globalAlpha=Math.min(1,(1-p)*2);outlined(c,f.text,f.x,f.y-p*60,f.red?34:f.up?44:38,f.red?'#ff8a8a':f.up?'#fff36a':'#fff',f.red?'#5a1a1a':f.up?'#2f78d0':'#3b2a1a');c.globalAlpha=1}
 else if(f.k==='leak'){c.fillStyle=`rgba(255,60,60,${0.45*(1-p)})`;c.fillRect(0,FENCE-40,W,120);outlined(c,'💔',f.x,FENCE-20-p*40,44,'#fff','#fff')}
 else if(f.k==='boom'){c.fillStyle=`rgba(255,140,40,${0.5*(1-p)})`;c.beginPath();c.arc(f.x,f.y,40+p*90,0,7);c.fill()}
 else if(f.k==='zap'){c.strokeStyle=`rgba(255,240,120,${1-p})`;c.lineWidth=6;c.beginPath();const pts=f.pts;c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const [x,y]=pts[i],[px,py]=pts[i-1];c.lineTo((x+px)/2+(Math.random()-0.5)*40,(y+py)/2);c.lineTo(x,y)}c.stroke()}}

/* ---------- 보너스 문제 ---------- */
let Qc=null;
function openQuiz(){G.quiz=true;const q=QZ.make({grade:SAVE.set.grade,subj:SAVE.set.subj});Qc=q;
 $('qT').textContent='🎁 보너스 상자 · '+q.title;$('qQ').textContent=q.text;$('qBig').textContent=q.big||'';$('qBig').hidden=!q.big;
 const sp=canSpeak();$('qShow').hidden=!(q.show&&!sp);$('qShow').textContent=q.show||'';$('qSayR').hidden=!q.say||!sp;
 $('qCh').innerHTML=q.choices.map((ch,i)=>`<button data-i="${i}" class="${ch.em?'em':''}${ch.label&&/^[a-z ]+$/i.test(ch.label)?' en':''}">${esc(ch.em||ch.label)}</button>`).join('');
 $('qRes').textContent='';$('quizM').hidden=false;if(G.coop)NETC.send({t:'st',n:S.n,w:S.wave,ph:'quiz'});
 if(q.say)setTimeout(()=>say(q.say),350)}
$('qSay').onclick=()=>{if(Qc&&Qc.say)say(Qc.say)};
$('qCh').onclick=e=>{const b=e.target.closest('button');if(!b||!Qc||Qc.done)return;const ch=Qc.choices[+b.dataset.i];
 if(ch.say&&!Qc.say)say(ch.say);
 const right=ch.v===Qc.answer;Qc.done=1;[...$('qCh').children].forEach((x,i)=>{if(Qc.choices[i].v===Qc.answer)x.classList.add('ok');else if(x===b)x.classList.add('no')});
 const lg=logDay();lg.qn++;if(right)lg.qok++;
 const rw=SB.reward(S,right);if(rw.got)SAVE.dex[rw.got]=1;save();
 right?SFX.ok():SFX.no();
 $('qRes').innerHTML=right?`⭕ 딩동댕! ${rw.got?`<b>${SPEC[rw.got].em} ${SPEC[rw.got].name}</b>가 왔어요! `:''}고양이 +${rw.add}`:`괜찮아요! ${esc(Qc.explain)}<br>작은 선물: 고양이 +${rw.add}`;
 setTimeout(()=>{$('quizM').hidden=true;G.quiz=false;last=performance.now();if(rw.got)banner(`${SPEC[rw.got].em} <b>${SPEC[rw.got].name}</b><br><small>${SPEC[rw.got].desc}</small>`,2200)},right?1500:2600)};

/* ---------- 끝 ---------- */
function finish(win){if(G.done)return;G.done=true;const st=SB.stars(S),candy=SB.candyTotal(S),stage=S.stage;
 SAVE.candy+=candy;
 if(win){SAVE.stars[stage]=Math.max(SAVE.stars[stage]|0,st);SAVE.fails[stage]=0;logDay().wins++;SFX.win()}else{SAVE.fails[stage]=(SAVE.fails[stage]|0)+1;SFX.lose()}
 save();
 if(G.coop&&G.host)NETC.send({t:win?'win':'lose'});
 setTimeout(()=>{
  $('rT').textContent=win?`${stage}판을 지켰어요!`:'먼지가 성문을 넘었어요';
  $('rStars').textContent=win?'★'.repeat(st)+'☆'.repeat(3-st):'';
  $('rCandy').innerHTML=`<span class="candy"><img src="subidae/art/star.webp" alt="">별사탕 +${candy}</span>`;
  $('rMsg').textContent=win?(stage===10?'10판까지 모두 지켰어요! 최고의 수비대예요!':st<3?'하트를 모두 지키면 별이 3개예요':'완벽해요!'):`모은 별사탕은 그대로 남아요. 고양이 강화를 하고 다시 도전해요!${(SAVE.fails[stage]|0)>=2?' 다음엔 먼지가 조금 느려져요.':''}`;
  const b=[];
  if(G.coop&&!G.host){b.push('<span class="sub">친구가 다음 판을 고르고 있어요</span>');b.push('<button class="btn alt" data-r="leave">그만하기</button>')}
  else{if(win&&stage<10)b.push('<button class="btn fire" data-r="next">다음 판 →</button>');b.push('<button class="btn leaf" data-r="again">다시 하기</button>');b.push(`<button class="btn alt" data-r="map">${G.coop?'판 고르기':'지도로'}</button>`);if(!G.coop)b.push('<button class="btn alt" data-r="shop">고양이 강화</button>')}
  $('rBtns').innerHTML=b.join('');$('resM').hidden=false},win?900:600)}
$('rBtns').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=b.dataset.r,st=S?S.stage:1;$('resM').hidden=true;
 if(r==='next'){G.coop?startCoop(st+1):startGame(st+1,{})}
 else if(r==='again'){G.coop?startCoop(st):startGame(st,{})}
 else if(r==='map'){stopPlay();openMap(G.coop?'host':'solo')}
 else if(r==='shop'){stopPlay();drawShop();show('shop')}
 else if(r==='leave'){stopPlay();leaveNet();show('home')}};
function stopPlay(){cancelAnimationFrame(raf);S=null;show('home')}
$('pauseB').onclick=()=>{if(!S||G.done)return;if(!G.coop)G.paused=true;$('pauseM').hidden=false};
$('resumeB').onclick=()=>{$('pauseM').hidden=true;if(G)G.paused=false;last=performance.now()};
$('quitB').onclick=()=>{$('pauseM').hidden=true;const co=G&&G.coop,host=G&&G.host;if(S&&!G.done){SAVE.candy+=S.candy;save()}stopPlay();
 if(co){if(host){NETC.send({t:'menu'});openMap('host')}else{leaveNet();show('home')}}else openMap('solo')};

/* ---------- 둘이 같이 하기 ---------- */
const NETC={link:null,room:null,host:false,pname:'',pleader:'',pst:null,boss:null,
 send(o){try{this.link&&this.link.send(o)}catch(e){}}};
function coopView(v){['coopPick','coopHost','coopJoin','coopWait'].forEach(x=>$(x).hidden=x!==v)}
$('coopB').onclick=()=>{if(!SAVE.leader){openPick('home');return}coopView('coopPick');show('coop')};
$('coopBack').onclick=()=>{leaveNet();show('home')};
$('hostB').onclick=async()=>{coopView('coopHost');$('codeV').textContent='····';$('hostMsg').textContent='방을 만드는 중…';
 try{const room=await NET.host(conn=>{NETC.link=conn;NETC.host=true;wire(conn);conn.send({t:'hello',name:lname(),leader:SAVE.leader});$('hostMsg').textContent='친구가 들어왔어요!';setTimeout(()=>openMap('host'),600)},
   ()=>{NETC.link=null;NETC.pst=null;toast('친구와 연결이 끊겼어요. 혼자 계속해요',3000);if(S){S.coop=false;G.coop=false}},
   s=>{if(s==='down')toast('인터넷이 잠깐 끊겼어요. 다시 잇는 중…')});
  NETC.room=room;$('codeV').textContent=room.code;$('hostMsg').textContent='친구를 기다리는 중…'}
 catch(e){$('hostMsg').innerHTML='방을 만들지 못했어요. 인터넷을 확인하고 다시 해 보세요'+`<span class="diag">${esc(e&&e.code||'')}</span>`}};
let typed='';
$('joinB').onclick=()=>{coopView('coopJoin');typed='';drawKeys()};
function drawKeys(){$('typed').textContent=typed.padEnd(4,'·');$('keys').innerHTML=[1,2,3,4,5,6,7,8,9,'⌫',0,'↵'].map(k=>`<button class="btn alt" data-k="${k}">${k}</button>`).join('');$('joinMsg').textContent=''}
$('keys').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;
 if(k==='⌫')typed=typed.slice(0,-1);else if(k==='↵'){if(typed.length===4)doJoin();return}else if(typed.length<4)typed+=k;
 $('typed').textContent=typed.padEnd(4,'·');if(typed.length===4)doJoin()};
async function doJoin(){$('joinMsg').textContent='들어가는 중…';
 try{const conn=await NET.join(typed,()=>{NETC.link=null;NETC.pst=null;toast('친구와 연결이 끊겼어요',3000);if(S){S.coop=false;G.coop=false}else show('home')});
  NETC.link=conn;NETC.host=false;wire(conn);conn.send({t:'hello',name:lname(),leader:SAVE.leader});coopView('coopWait');$('waitMsg').textContent='들어왔어요! 친구가 판을 고르고 있어요 🐾'}
 catch(e){$('joinMsg').innerHTML=(e&&e.code==='nohost'?'그 번호의 방이 없어요. 번호를 다시 확인해요':'연결하지 못했어요. 인터넷을 확인해요')+`<span class="diag">${esc(e&&e.diag||'')}</span>`;typed='';$('typed').textContent='····'}}
function leaveNet(){try{NETC.link&&NETC.link.close()}catch(e){}try{NETC.room&&NETC.room.close()}catch(e){}NETC.link=null;NETC.room=null;NETC.pst=null}
function wire(conn){conn.onmsg=m=>{if(!m||!m.t)return;
 if(m.t==='hello'){NETC.pname=String(m.name||'친구').slice(0,6);NETC.pleader=String(m.leader||'')}
 else if(m.t==='start'){NETC.boss=null;startGame(m.stage,{seed:m.seed,coop:true,host:false,hearts:m.hearts})}
 else if(m.t==='st'){NETC.pst=m}
 else if(!S||!G||!G.coop)return;
 else if(m.t==='leak'&&G.host){S.hearts=Math.max(0,S.hearts-(m.n|0));fx({k:'leak',x:W/2,life:0.6});SFX.leak();NETC.send({t:'hp',h:S.hearts});if(S.hearts<=0&&!G.done){S.phase='lose';finish(false)}}
 else if(m.t==='hp'&&!G.host){S.hearts=m.h;if(S.hearts<=0&&!G.done){S.phase='lose';finish(false)}}
 else if(m.t==='help'){S.n=Math.min(SB.MAXN,S.n+(m.n|0));fx({k:'txt',x:S.x,y:SQY-170,text:`🐾 ${NETC.pname||'친구'}의 응원 +${m.n}`,life:1.8})}
 else if(m.t==='dmg'&&G.host){if(!NETC.boss){const mx=SB.bossMax(S.stage,true);NETC.boss={hp:mx,max:mx}}NETC.boss.hp-=+m.d||0;checkBoss()}
 else if(m.t==='boss'&&!G.host){NETC.boss={hp:m.hp,max:m.max};if(S.boss){S.boss.hp=m.hp;S.boss.max=m.max}}
 else if(m.t==='win'&&!G.host){winNow()}
 else if(m.t==='lose'&&!G.host){if(!G.done){S.phase='lose';finish(false)}}
 else if(m.t==='menu'&&!G.host){stopPlay();show('coop');coopView('coopWait');$('waitMsg').textContent='친구가 판을 고르고 있어요 🐾'}}}
function winNow(){if(G.done)return;if(S.boss)SB.bossDown(S);else{S.phase='win';S.ev.push({k:'win'})}handleEv()}
function checkBoss(){if(NETC.boss&&NETC.boss.hp<=0&&!G.done){NETC.send({t:'boss',hp:0,max:NETC.boss.max});winNow()}}
function startCoop(stage){if(!NETC.link){toast('친구와 이어져 있지 않아요');openMap('solo');return}
 const seed=(Math.random()*1e9)|0,hearts=5+SAVE.up.heart;NETC.boss=null;
 NETC.send({t:'start',stage,seed,hearts});startGame(stage,{seed,coop:true,host:true,hearts})}
function netTick(dt){if(!G.coop||!NETC.link)return;
 G.stT-=dt;G.dmgT-=dt;
 if(G.stT<=0){G.stT=0.5;NETC.send({t:'st',n:S.n,w:S.wave,ph:G.quiz?'quiz':S.boss?'boss':'play'});if(G.host){NETC.send({t:'hp',h:S.hearts});if(NETC.boss)NETC.send({t:'boss',hp:NETC.boss.hp,max:NETC.boss.max})}}
 if(S.bossDmg>0&&G.dmgT<=0){G.dmgT=0.25;const d=S.bossDmg;S.bossDmg=0;
  if(G.host){if(!NETC.boss&&S.boss)NETC.boss={hp:S.boss.max,max:S.boss.max};if(NETC.boss){NETC.boss.hp-=d;checkBoss()}}else NETC.send({t:'dmg',d})}
 if(S.boss&&NETC.boss){S.boss.hp=Math.max(1,NETC.boss.hp);S.boss.max=NETC.boss.max}
 if(G.host&&S.boss&&!NETC.boss)NETC.boss={hp:S.boss.max,max:S.boss.max}}
$('helpB').onclick=()=>{if(!S||!G.coop||S.n<6||G.helpCd>0)return;S.n-=3;G.helpCd=8;NETC.send({t:'help',n:3});fx({k:'txt',x:S.x,y:SQY-170,text:'🐾 응원을 보냈어요',life:1.4})};
/* 혼자 놀 때 대장 쓰러뜨리기는 sim 이 함. 같이 놀다 연결이 끊기면 이쪽에서 판단 */
setInterval(()=>{if(S&&G&&!G.coop&&S.coop&&S.boss&&S.boss.hp<=0&&!G.done){S.coop=false;SB.bossDown(S);handleEv()}},300);

/* ---------- 첫 화면 단추 ---------- */
$('soloB').onclick=()=>{ac();if(!SAVE.leader){openPick('map');return}openMap('solo')};
$('shopB').onclick=()=>{drawShop();show('shop')};$('shopBack').onclick=()=>show('home');
$('dexB').onclick=()=>{drawDex();show('dex')};$('dexBack').onclick=()=>show('home');
$('pickB').onclick=()=>openPick('home');
$('parB').onclick=openParent;$('parBack').onclick=()=>show('home');
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S&&G&&!G.done&&!G.coop&&!G.quiz){G.paused=true;$('pauseM').hidden=false}});
show('home');fsUI();
window.__SUBI={get S(){return S},get G(){return G},startGame};
})();
