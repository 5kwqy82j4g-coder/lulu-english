/* 루루 캠프: 10밤 버티기 — 게임 (docs/CAMP.md)
   방을 만든 기기(호스트)가 세계를 계산하고, 들어온 기기(손님)는 자기 위치·버튼·문제 결과만 보낸다. */
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const W=2000,H=1400,CX=1000,CY=700,DAY_LEN=120,PSPEED=200,LAST=10;
const nightLen=n=>60+5*(n-1);
/* 움직임: 바로 최고 속도가 되지 않고 살짝 붙었다가 미끄러지듯 멈춰요 */
function moveBody(o,mx,my,dt){const k=Math.min(1,dt*(mx||my?10:14));o.vx=(o.vx||0)+(mx*PSPEED-(o.vx||0))*k;o.vy=(o.vy||0)+(my*PSPEED-(o.vy||0))*k;
 if(!mx&&Math.abs(o.vx)<3)o.vx=0;if(!my&&Math.abs(o.vy)<3)o.vy=0;
 o.x=Math.max(30,Math.min(W-30,o.x+o.vx*dt));o.y=Math.max(60,Math.min(H-20,o.y+o.vy*dt));if(Math.abs(o.vx)>25)o.face=o.vx<0?-1:1}
const CHARS=[['lulu','루루'],['bobo','보보'],['pip','핍'],['me','나']];
const LEVELS=[['easy','그림·소리 문제','쉬워요 · 듣고 고르기'],['hard','철자 문제','어려워요 · 글자 맞추기']];
/* 몬스터: fire=모닥불을 1초에 깎는 양, fence=울타리를 1초에 깎는 양, cd=때리는 간격 */
const MON={slime:{hp:3,sp:58,r:20,c:'#7ee081',d:'#4fbf5a',fire:5,fence:10,cd:1.2},bat:{hp:2,sp:100,r:16,c:'#b48cff',d:'#8b63e0',fire:4,fence:8,cd:1.1},
 wolf:{hp:4,sp:125,r:19,c:'#aab6c8',d:'#6c7a8f',fire:5,fence:12,cd:.9},big:{hp:9,sp:42,r:30,c:'#ff9ec0',d:'#e0709a',fire:9,fence:18,cd:1.3},
 golem:{hp:16,sp:36,r:34,c:'#c4ad86',d:'#8a7552',fire:12,fence:32,cd:1.5},boss:{hp:90,sp:32,r:62,c:'#a68cff',d:'#7a5fd6',fire:16,fence:30,cd:1.2}};
/* 게임 난이도(방을 만든 태블릿이 정함): 몬스터 수·체력 배율 */
const DIFFS=[['easy','쉬움','몬스터가 적어요',.7],['normal','보통','밤마다 세져요',1],['hard','어려움','강한 몬스터가 많아요',1.35]];
const diffK=()=>{const d=DIFFS.find(d=>d[0]===(G&&G.diff))||DIFFS[1];return d[3]};
const RES={tree:{e:'🌳',get:'wood',a:4,s:78},rock:{e:'🪨',get:'stone',a:3,s:48},bush:{e:'🍓',get:'berry',a:3,s:40}};
const INV=[['wood','🪵','나무'],['stone','🪨','돌'],['berry','🍓','딸기'],['ammo','🏹','화살']];
const RECIPES=[
 {id:'torch',n:'횃불',e:'🔥',need:{wood:2},d:'세운 자리 주변 몬스터를 태워요',max:8},
 {id:'fence',n:'울타리',e:'🚧',need:{wood:3,stone:1},d:'몬스터를 막아요',max:12},
 {id:'ammo',n:'화살 5개',e:'🏹',need:{wood:1,stone:1},d:'멀리 있는 몬스터를 쏴요'},
 {id:'log',n:'장작',e:'🪵',need:{wood:2},d:'모닥불 체력 +25'},
 {id:'juice',n:'딸기 주스',e:'🧃',need:{berry:2},d:'둘 다 하트 가득'}];
const SAVEKEY='lulu-camp',MEKEY='lulu-camp-me';
const Q=new URLSearchParams(location.search);

/* ---------- 내 설정 ---------- */
let ME={char:'lulu',level:'easy',diff:'normal'};try{const m=JSON.parse(localStorage.getItem(MEKEY)||'{}');if(CHARS.some(c=>c[0]===m.char))ME.char=m.char;if(LEVELS.some(l=>l[0]===m.level))ME.level=m.level;if(DIFFS.some(d=>d[0]===m.diff))ME.diff=m.diff}catch(e){}
const saveMe=()=>{try{localStorage.setItem(MEKEY,JSON.stringify(ME))}catch(e){}};
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVEKEY)||'null');if(s&&s.v===1&&Number.isInteger(s.night)&&s.night>=1&&s.night<=LAST)return s}catch(e){}return null}

/* ---------- 효과음 ---------- */
function sfx(k){try{const a=ac(),t=a.currentTime;const N={pop:[[660,.06],[990,.08]],hit:[[220,.07]],hurt:[[300,.1],[200,.14]],build:[[523,.08],[784,.12]],night:[[330,.2],[247,.3]],day:[[523,.12],[659,.12],[784,.2]],shoot:[[880,.05]],boom:[[160,.12]]}[k]||[[600,.08]];
 let o=0;N.forEach(([f,d])=>{const os=a.createOscillator(),g=a.createGain();os.type=k==='hit'||k==='boom'?'square':'triangle';os.frequency.value=f;g.gain.setValueAtTime(.0001,t+o);g.gain.exponentialRampToValueAtTime(k==='hit'?.08:.16,t+o+.01);g.gain.exponentialRampToValueAtTime(.0001,t+o+d);os.connect(g).connect(a.destination);os.start(t+o);os.stop(t+o+d+.02);o+=d*.8})}catch(e){}}

/* ---------- 화면 전환 ---------- */
const SCREENS=['lobby','wait','joinS','game','end'];
function show(id){SCREENS.forEach(s=>$(s).hidden=s!==id);document.body.classList.toggle('playing',id==='game');if(id==='game')musGo()}
/* 배경 음악 (shared/music.js 엔진에 캠프 곡 3개를 더함). 켜고 끄기는 캠프만의 기록 lulu-camp-music 에 저장 */
const HAS_MUS=typeof mus!=='undefined';
if(HAS_MUS){Object.assign(SONGS,{
 campDay:{bpm:96,steps:64,vol:.06,mel:[67,0,72,0,74,0,76,0,74,0,72,0,69,0,67,0,69,0,72,0,74,0,72,0,69,0,67,0,64,0,0,0,67,0,72,0,74,0,76,0,79,0,76,0,74,0,72,0,74,0,76,0,74,0,72,0,69,0,72,0,0,0,0,0],roots:[48,53,45,43,48,53,43,48]},
 campNight:{bpm:88,steps:64,vol:.055,beat:1,mel:[69,0,0,72,0,0,76,0,74,0,72,0,71,0,0,0,69,0,0,72,0,0,76,0,77,0,76,0,74,0,0,0,72,0,0,76,0,0,79,0,77,0,76,0,74,0,72,0,71,0,72,0,74,0,71,0,69,0,0,0,0,0,0,0],roots:[45,45,41,41,48,43,40,45]},
 campBoss:{bpm:112,steps:64,vol:.055,beat:2,mel:[69,0,69,72,0,69,0,67,65,0,67,0,69,0,0,0,69,0,69,72,0,74,0,72,70,0,69,0,67,0,0,0,65,0,65,69,0,65,0,64,62,0,64,0,65,0,0,0,67,0,69,0,70,0,72,0,73,0,0,0,69,0,0,0],roots:[50,50,46,48,50,50,46,45]}});
 try{mus.on=localStorage.getItem('lulu-camp-music')!=='0'}catch(e){}
 mus.song='campDay';duckHook=on=>{try{duck(on)}catch(e){}}}
function musGo(){if(!HAS_MUS||!mus.on)return;try{mStart()}catch(e){}}
function campSong(){if(!HAS_MUS||!V)return;const n=(V.ph==='night'||V.ph==='fail')?(V.night>=LAST?'campBoss':'campNight'):'campDay';if(mus.song!==n)musSong(n)}
function musToggle(){if(!HAS_MUS)return;mus.on=!mus.on;try{localStorage.setItem('lulu-camp-music',mus.on?'1':'0')}catch(e){}if(mus.on)mStart();else mStop()}
let tt=null;function toast(m){const el=$('toast');el.textContent=m;el.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('on'),2600)}
let bt=null;function banner(m,sub,ms){const el=$('banner');el.innerHTML=`<b>${esc(m)}</b>${sub?`<small>${esc(sub)}</small>`:''}`;el.classList.add('on');clearTimeout(bt);bt=setTimeout(()=>el.classList.remove('on'),ms||2600)}

/* ---------- 캐릭터 그림(공용 chr) → 이미지 ---------- */
const SPR={};
function makeSprites(){return Promise.all(CHARS.map(([w])=>new Promise(res=>{const img=new Image();img.onload=()=>{SPR[w]=img;res()};img.onerror=()=>res();
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -180 160 190" width="160" height="190">${chr(w,'happy')}</svg>`)})))}

/* ---------- 처음 화면 ---------- */
function lobby(){
 $('chars').innerHTML=CHARS.map(([w,n])=>`<button type="button" class="ch${ME.char===w?' on':''}" data-c="${w}"><svg viewBox="-80 -180 160 190" aria-hidden="true">${chr(w,'happy')}</svg><span>${n}</span></button>`).join('');
 $('levels').innerHTML=LEVELS.map(([w,n,s])=>`<button type="button" class="lv${ME.level===w?' on':''}" data-l="${w}"><b>${n}</b><small>${s}</small></button>`).join('');
 $('chars').querySelectorAll('.ch').forEach(b=>b.onclick=()=>{ME.char=b.dataset.c;saveMe();lobby()});
 $('levels').querySelectorAll('.lv').forEach(b=>b.onclick=()=>{ME.level=b.dataset.l;saveMe();lobby()});
 $('diffs').innerHTML=DIFFS.map(([w,n,s])=>`<button type="button" class="lv${ME.diff===w?' on':''}" data-d="${w}"><b>${n}</b><small>${s}</small></button>`).join('');
 $('diffs').querySelectorAll('.lv').forEach(b=>b.onclick=()=>{ME.diff=b.dataset.d;saveMe();lobby()});
 const s=loadSave();$('saveNote').textContent=s?`저장된 판: ${s.night}번째 밤 전 낮 · 단어 카드 ${s.words.length}장`:'';
 show('lobby')}

/* ================= 호스트: 세계 계산 ================= */
let G=null;           // 호스트의 세계
let ROLE=null;        // 'host' | 'guest' | 'solo'
let link=null;        // 손님과의 연결(호스트) 또는 호스트와의 연결(손님)
let room=null;        // 호스트 방
let guestInfo=null;   // 손님 hello
let myId=0;
let uid=1;const nid=()=>uid++;
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function newPlayer(id,info){return {id,char:info.char,level:info.level,x:CX+(id?60:-60),y:CY+90,hp:3,down:false,quiz:false,cd:0,hurt:0,face:1,mx:0,my:0,on:true,tp:1,anim:0}}
function newWorld(save){
 G={ph:'day',night:save?save.night:1,t:DAY_LEN,fire:save?save.fire:100,inv:save?{...save.inv}:{wood:0,stone:0,berry:0,ammo:0},
  res:[],chests:[],torches:save?save.torches.map(([x,y])=>({x,y})):[],fences:save?save.fences.map(([x,y,hp])=>({id:nid(),x,y,hp})):[],
  mons:[],arrows:[],words:save?[...save.words]:[],nightWords:0,players:[newPlayer(0,ME)],quizzes:{},spawnLeft:0,spawnT:0,bossT:0,phT:0,resDirty:true,ck:null,diff:ME.diff};
 if(guestInfo&&ROLE==='host')G.players[1]=newPlayer(1,guestInfo);
 startDay(true)}
function alive(){return G.players.filter(p=>p&&p.on)}
function startDay(first){
 G.ph='day';G.t=DAY_LEN;G.mons=[];G.arrows=[];G.nightWords=0;
 const r=rng(G.night*7919+11);G.res=[];G.chests=[];
 const place=(min)=>{for(let k=0;k<60;k++){const x=80+r()*(W-160),y=90+r()*(H-170);if(Math.hypot(x-CX,y-CY)<230)continue;if(G.res.concat(G.chests).some(o=>Math.hypot(o.x-x,o.y-y)<min))continue;return [x,y]}return [80+r()*(W-160),90+r()*(H-170)]};
 [['tree',22],['rock',14],['bush',12]].forEach(([k,n])=>{for(let i=0;i<n;i++){const [x,y]=place(80);G.res.push({id:nid(),k,x,y,a:RES[k].a})}});
 for(let i=0;i<3;i++){const [x,y]=place(110);G.chests.push({id:nid(),x,y})}
 G.players.forEach((p,i)=>{if(!p)return;p.down=false;p.hp=3;p.quiz=false;p.x=CX+(i?60:-60);p.y=CY+90;p.tp++});
 G.resDirty=true;
 if(G.night===1&&first&&!G.words.length)tip(['낮에는 나무·돌·딸기를 모아요!','🎁 선물 상자를 열면 영어 문제가 나와요','🔨 만들기로 횃불·울타리를 만들어요']);
 else bannerAll(`${G.night}번째 낮`,G.night===LAST?'오늘 밤에는 왕 슬라임이 와요! 준비해요':'재료를 모으고 캠프를 지켜요',2600);
 sfxAll('day')}
function tip(list){list.forEach((m,i)=>setTimeout(()=>{if(G&&G.ph==='day')bannerAll(m,'',3000)},i*3400))}
function checkpoint(){return JSON.stringify({fire:G.fire,inv:G.inv,torches:G.torches,fences:G.fences})}
function startNight(){
 G.ph='night';G.t=G.night===LAST?0:nightLen(G.night);G.ck=checkpoint();
 const n=G.night,two=alive().length>1;
 G.spawnLeft=Math.round((4+3*n)*(two?1.4:1)*diffK());if(n===LAST)G.spawnLeft=Math.round(8*diffK());
 G.spawnT=1.5;G.bossT=7;G.spawnGap=(n===LAST?40:nightLen(n))*.72/G.spawnLeft;
 G.chests=[];G.resDirty=true;
 if(n===LAST){const b=spawn('boss');b.mhp=b.hp=Math.round(MON.boss.hp*(two?1.4:1)*diffK())}
 bannerAll(n===LAST?'마지막 밤!':`${n}번째 밤이에요!`,n===LAST?'왕 슬라임을 물리쳐요!':'모닥불을 지켜요!',2600);sfxAll('night')}
function spawn(k,nx,ny){const d=MON[k];let x,y;
 if(nx!=null){x=nx;y=ny}else{const side=Math.random()*4|0;x=side<2?(side?W-30:30):60+Math.random()*(W-120);y=side>=2?(side===2?40:H-30):60+Math.random()*(H-120)}
 const n=G.night,hp=k==='boss'?d.hp:Math.round(d.hp*(1+.15*(n-1))*Math.max(.8,diffK()));
 const m={id:nid(),k,x,y,hp,mhp:hp,cd:0,slow:0,sp:1+.035*(n-1)};G.mons.push(m);return m}
/* 밤이 깊을수록 강한 몬스터가 섞이고, 3번째 밤부터는 가끔 무리로 몰려와요 */
function pickMon(n){const r=Math.random(),h=diffK()>1.1?.08:0;return n>=6&&r<.14+h?'golem':n>=4&&r<.3+h?'big':n>=3&&r<.5+h?'wolf':n>=2&&r<.68?'bat':'slime'}
function failNight(why){G.ph='fail';G.phT=4;bannerAll(why,'괜찮아요! 이번 밤 다시 해 봐요',3800);sfxAll('hurt')}
function retryNight(){const c=JSON.parse(G.ck);G.fire=c.fire;G.inv=c.inv;G.torches=c.torches;G.fences=c.fences;
 G.players.forEach((p,i)=>{if(!p)return;p.down=false;p.hp=3;p.quiz=false;p.x=CX+(i?60:-60);p.y=CY+90;p.tp++});G.mons=[];G.arrows=[];startNight()}
function dawn(){G.ph='dawn';G.phT=4;G.mons.forEach(m=>fxAll({k:'poof',x:m.x,y:m.y}));G.mons=[];G.arrows=[];
 bannerAll(`${G.night}번째 밤을 버텼어요! 🌅`,`이번 밤 단어 카드 +${G.nightWords} · 모두 ${G.words.length}장`,3800);sfxAll('day');
 G.fire=Math.min(100,Math.max(50,G.fire+20));G.night++;writeSave()}
function writeSave(){try{localStorage.setItem(SAVEKEY,JSON.stringify({v:1,night:G.night,inv:G.inv,fire:Math.round(G.fire),torches:G.torches.map(t=>[t.x|0,t.y|0]),fences:G.fences.map(f=>[f.x|0,f.y|0,Math.round(f.hp)]),words:G.words}))}catch(e){}}
function win(){G.ph='win';G.phT=99;try{localStorage.removeItem(SAVEKEY)}catch(e){}send({t:'end',words:G.words});showEnd(G.words)}

/* 행동: 상황에 따라 줍기/열기/살리기/공격 */
function near(list,x,y,r){let best=null,bd=r;for(const o of list){const d=Math.hypot(o.x-x,o.y-y);if(d<bd){bd=d;best=o}}return best}
function context(V,p,partners){ // V: 보기용 상태(호스트=G 와 같은 모양)
 if(!p)return null;
 const mate=partners.find(o=>o!==p&&o.on&&o.down&&Math.hypot(o.x-p.x,o.y-p.y)<90);
 if(p.down)return partners.filter(o=>o.on).length<2?{k:'self',l:'일어나기'}:{k:'wait',l:'도와줘!'};
 if(mate)return {k:'revive',l:'살리기',o:mate};
 const ch=near(V.chests,p.x,p.y,80);if(ch)return {k:'open',l:'열기',o:ch};
 if(V.ph==='night'){const m=near(V.mons,p.x,p.y,95);if(m)return {k:'hit',l:'공격',o:m};
  if(V.inv.ammo>0){const f=near(V.mons,p.x,p.y,360);if(f)return {k:'shoot',l:'쏘기',o:f}}}
 const r=near(V.res.filter(o=>o.a>0),p.x,p.y,80);if(r)return {k:'gather',l:'줍기',o:r,e:RES[r.k].e};
 if(V.ph==='night')return {k:'hit',l:'공격'};
 return null}
function act(pid){const p=G.players[pid];if(!p||!p.on||p.quiz||G.ph==='fail'||G.ph==='win')return;
 const c=context(G,p,G.players.filter(Boolean));if(!c||p.cd>0&&(c.k==='gather'||c.k==='hit'||c.k==='shoot'))return;
 if(c.k==='gather'){p.cd=.28;const r=c.o;r.a--;const g=RES[r.k].get;G.inv[g]=Math.min(99,G.inv[g]+1);G.resDirty=true;fxAll({k:'pop',x:r.x,y:r.y-30,s:'+1 '+INV.find(i=>i[0]===g)[1]});sfxTo(pid,'pop')}
 else if(c.k==='hit'){p.cd=.35;p.anim=.25;let any=false;for(const m of G.mons){if(Math.hypot(m.x-p.x,m.y-p.y)<95+MON[m.k].r*.4){hurtMon(m,1);const a=Math.atan2(m.y-p.y,m.x-p.x);if(m.k!=='boss'){const kb=m.k==='golem'?10:28;m.x+=Math.cos(a)*kb;m.y+=Math.sin(a)*kb}any=true}}fxAll({k:'swing',x:p.x,y:p.y-30,f:p.face});sfxTo(pid,any?'hit':'shoot')}
 else if(c.k==='shoot'){p.cd=.45;G.inv.ammo--;const a=Math.atan2(c.o.y-(p.y-30),c.o.x-p.x);G.arrows.push({x:p.x,y:p.y-30,vx:Math.cos(a)*700,vy:Math.sin(a)*700,life:.8});sfxTo(pid,'shoot')}
 else if(c.k==='open')quiz(pid,{k:'open',id:c.o.id},'🎁 선물 상자 열기');
 else if(c.k==='revive')quiz(pid,{k:'revive',id:c.o.id},'💖 친구 살리기');
 else if(c.k==='self')quiz(pid,{k:'revive',id:p.id},'💖 다시 일어나기')}
function craft(pid,rid){const p=G.players[pid];const R=RECIPES.find(r=>r.id===rid);if(!p||!R||p.quiz||p.down)return;
 const lack=Object.keys(R.need).filter(k=>G.inv[k]<R.need[k]);
 if(lack.length){msgTo(pid,'재료가 모자라요: '+lack.map(k=>INV.find(i=>i[0]===k)[2]).join(', '));return}
 if(R.id==='torch'&&G.torches.length>=R.max||R.id==='fence'&&G.fences.length>=R.max){msgTo(pid,`${R.n}는 ${R.max}개까지 세울 수 있어요`);return}
 quiz(pid,{k:'craft',r:rid},`${R.e} ${R.n} 만들기`)}
function quiz(pid,ctx,title){const p=G.players[pid];const qid=nid();p.quiz=true;G.quizzes[qid]={pid,ctx};
 if(pid===myId)CAMPW.ask(ME.level,title).then(r=>quizDone(qid,r.ok,r.word));else send({t:'quiz',qid,title})}
function quizDone(qid,ok,word){const q=G.quizzes[qid];if(!q)return;delete G.quizzes[qid];const p=G.players[q.pid];if(p)p.quiz=false;
 if(ok&&typeof word==='string'&&CAMPW.LIST.includes(word)){if(!G.words.includes(word))G.words.push(word);G.nightWords++}
 if(!ok){msgTo(q.pid,'아쉬워요! 다시 해 봐요');return}
 const c=q.ctx;
 if(c.k==='open'){const ch=G.chests.find(o=>o.id===c.id);if(!ch){msgTo(q.pid,'상자가 사라졌어요');return}G.chests=G.chests.filter(o=>o!==ch);G.resDirty=true;
  const R=[{wood:4},{stone:3},{berry:3},{ammo:6},{wood:2,stone:2}][Math.random()*5|0];
  Object.keys(R).forEach(k=>G.inv[k]=Math.min(99,G.inv[k]+R[k]));
  fxAll({k:'pop',x:ch.x,y:ch.y-40,s:Object.keys(R).map(k=>'+'+R[k]+' '+INV.find(i=>i[0]===k)[1]).join(' ')});sfxAll('build')}
 else if(c.k==='revive'){const o=G.players[c.id];if(o&&o.down){o.down=false;o.hp=2;o.hurt=1.5;fxAll({k:'pop',x:o.x,y:o.y-80,s:'💖 일어났다!'});sfxAll('day')}}
 else if(c.k==='craft'){const R=RECIPES.find(r=>r.id===c.r);if(Object.keys(R.need).some(k=>G.inv[k]<R.need[k])){msgTo(q.pid,'그 사이에 재료가 모자라졌어요');return}
  Object.keys(R.need).forEach(k=>G.inv[k]-=R.need[k]);
  const fx=p?p.x+p.face*46:CX,fy=p?p.y+6:CY;
  if(R.id==='torch')G.torches.push({x:fx,y:fy});
  else if(R.id==='fence')G.fences.push({id:nid(),x:fx,y:fy,hp:40});
  else if(R.id==='ammo')G.inv.ammo=Math.min(99,G.inv.ammo+5);
  else if(R.id==='log')G.fire=Math.min(100,G.fire+25);
  else if(R.id==='juice')G.players.forEach(o=>{if(o&&!o.down)o.hp=3});
  fxAll({k:'pop',x:fx,y:fy-50,s:R.e+' '+R.n+'!'});sfxAll('build')}}
function hurtMon(m,d){m.hp-=d;m.flash=.15;if(m.hp<=0&&!m.dead){m.dead=true;fxAll({k:'poof',x:m.x,y:m.y});if(m.k==='boss')setTimeout(win,900)}}

function step(dt){
 const P=G.players.filter(p=>p&&p.on);
 P.forEach(p=>{p.cd=Math.max(0,p.cd-dt);p.hurt=Math.max(0,p.hurt-dt);p.anim=Math.max(0,p.anim-dt)});
 if(G.ph==='day'){G.t-=dt;if(G.t<=0)startNight()}
 else if(G.ph==='dawn'||G.ph==='fail'){G.phT-=dt;if(G.phT<=0){if(G.ph==='dawn')startDay();else retryNight()}}
 else if(G.ph==='night'){
  if(G.night<LAST){G.t-=dt;if(G.t<=0){dawn();return}}
  G.spawnT-=dt;
  if(G.spawnLeft>0&&G.spawnT<=0){const n=G.night,k=pickMon(n);const pack=n>=3&&Math.random()<.25?Math.min(G.spawnLeft,2+(Math.random()*2|0)):1;const a=spawn(k);G.spawnLeft--;for(let i=1;i<pack;i++){spawn(i%2?k:'slime',a.x+(Math.random()-.5)*90,a.y+(Math.random()-.5)*90);G.spawnLeft--}G.spawnT=G.spawnGap*pack}
  if(G.night===LAST){G.bossT-=dt;const b=G.mons.find(m=>m.k==='boss');if(b&&G.bossT<=0){G.bossT=7;spawn(b.hp<b.mhp/2?'wolf':'slime',b.x+50,b.y+20);spawn(b.hp<b.mhp/2?'bat':'slime',b.x-50,b.y+20);if(b.hp<b.mhp/3&&Math.random()<.5)spawn('golem',b.x,b.y+60)}}
  for(const m of G.mons){const d=MON[m.k];m.cd=Math.max(0,m.cd-dt);m.flash=Math.max(0,(m.flash||0)-dt);
   let slow=1;for(const t of G.torches)if(Math.hypot(t.x-m.x,t.y-m.y)<110){slow=.55;hurtMon(m,.6*dt)}
   const targets=P.filter(p=>!p.down&&!p.quiz);let tg=null,td=320;for(const p of targets){const dd=Math.hypot(p.x-m.x,p.y-m.y);if(dd<td){td=dd;tg=p}}
   const tx=tg?tg.x:CX,ty=tg?tg.y:CY;const a=Math.atan2(ty-m.y,tx-m.x);const sp=d.sp*(m.sp||1)*slow;let nx=m.x+Math.cos(a)*sp*dt,ny=m.y+Math.sin(a)*sp*dt;
   const f=G.fences.find(f=>Math.hypot(f.x-nx,f.y-ny)<d.r+24);
   if(f){f.hp-=d.fence*dt;if(f.hp<=0){G.fences=G.fences.filter(o=>o!==f);fxAll({k:'poof',x:f.x,y:f.y})}}
   else if(tg&&Math.hypot(tg.x-m.x,tg.y-m.y)<d.r+20){if(m.cd<=0&&tg.hurt<=0){m.cd=d.cd;tg.hp--;tg.hurt=1;sfxTo(tg.id,'hurt');if(tg.hp<=0){tg.down=true;tg.hp=0;fxAll({k:'pop',x:tg.x,y:tg.y-80,s:'도와줘! 💫'})}}}
   else if(!tg&&Math.hypot(CX-m.x,CY-m.y)<d.r+42){G.fire-=d.fire*dt}
   else{m.x=nx;m.y=ny}
   m.f=Math.cos(a)<0?-1:1}
  // 몬스터끼리 살짝 밀어내기
  for(let i=0;i<G.mons.length;i++)for(let j=i+1;j<G.mons.length;j++){const a=G.mons[i],b=G.mons[j],rr=MON[a.k].r+MON[b.k].r-6,dx=b.x-a.x,dy=b.y-a.y,dd=Math.hypot(dx,dy);if(dd>0&&dd<rr){const push=(rr-dd)/2;if(a.k!=='boss'){a.x-=dx/dd*push;a.y-=dy/dd*push}if(b.k!=='boss'){b.x+=dx/dd*push;b.y+=dy/dd*push}}}
  for(const ar of G.arrows){ar.x+=ar.vx*dt;ar.y+=ar.vy*dt;ar.life-=dt;const m=G.mons.find(m=>!m.dead&&Math.hypot(m.x-ar.x,m.y-ar.y)<MON[m.k].r+8);if(m){hurtMon(m,2);ar.life=0}}
  G.arrows=G.arrows.filter(a=>a.life>0);G.mons=G.mons.filter(m=>!m.dead);
  if(G.fire<=0){G.fire=0;failNight('앗! 모닥불이 꺼졌어요');return}
  if(P.length&&P.every(p=>p.down)&&!(P.length===1&&P[0].quiz)){ if(P.length>1){failNight('둘 다 쓰러졌어요')}}
 }
}

/* ---------- 호스트 → 손님 보내기 ---------- */
function send(o){if(ROLE==='host'&&link)link.send(o)}
function fxAll(e){FX.push({...e,t:0});send({t:'fx',e})}
function sfxAll(k){sfx(k);send({t:'sfx',k})}
function sfxTo(pid,k){if(pid===myId)sfx(k);else send({t:'sfx',k})}
function msgTo(pid,m){if(pid===myId)toast(m);else send({t:'msg',m})}
function bannerAll(m,s,ms){banner(m,s,ms);send({t:'ban',m,s,ms})}
const r1=v=>Math.round(v*10)/10;
function snap(){return {t:'s',ph:G.ph,n:G.night,tm:r1(G.t),fire:Math.round(G.fire),inv:G.inv,wc:G.words.length,
 P:G.players.map(p=>p&&[p.id,Math.round(p.x),Math.round(p.y),p.hp,p.down?1:0,p.quiz?1:0,p.face,p.char,p.on?1:0,p.tp,p.anim>0?1:0,p.hurt>0?1:0]),
 M:G.mons.map(m=>[m.id,m.k,Math.round(m.x),Math.round(m.y),Math.ceil(m.hp),m.mhp,m.f||1,m.flash>0?1:0]),
 A:G.arrows.map(a=>[Math.round(a.x),Math.round(a.y),Math.round(a.vx),Math.round(a.vy)]),T:G.torches.map(t=>[Math.round(t.x),Math.round(t.y)]),F:G.fences.map(f=>[f.id,Math.round(f.x),Math.round(f.y),Math.round(f.hp)])}}
function world(){return {t:'w',R:G.res.map(r=>[r.id,r.k,Math.round(r.x),Math.round(r.y),r.a]),C:G.chests.map(c=>[c.id,Math.round(c.x),Math.round(c.y)])}}

/* ================= 보기 상태(호스트·손님 공통) ================= */
let V=null;           // 화면에 그릴 상태
let W0={R:[],C:[]};   // 재료·상자
const disp={};        // 손님 쪽 부드럽게 보이기
const local={x:CX,y:CY+90,face:1,tp:0}; // 손님 내 위치
let FX=[];
function toView(s){const v={ph:s.ph,night:s.n,t:s.tm,fire:s.fire,inv:s.inv,wc:s.wc,
 players:s.P.map(a=>a&&{id:a[0],x:a[1],y:a[2],hp:a[3],down:!!a[4],quiz:!!a[5],face:a[6],char:a[7],on:!!a[8],tp:a[9],anim:!!a[10],hurt:!!a[11]}),
 mons:s.M.map(a=>({id:a[0],k:a[1],x:a[2],y:a[3],hp:a[4],mhp:a[5],f:a[6],flash:!!a[7]})),arrows:s.A.map(a=>({x:a[0],y:a[1],vx:a[2],vy:a[3]})),
 torches:s.T.map(a=>({x:a[0],y:a[1]})),fences:s.F.map(a=>({id:a[0],x:a[1],y:a[2],hp:a[3]})),res:W0.R,chests:W0.C};return v}
function setWorld(w){W0={R:w.R.map(a=>({id:a[0],k:a[1],x:a[2],y:a[3],a:a[4]})),C:w.C.map(a=>({id:a[0],x:a[1],y:a[2]}))}}

/* ================= 입력 ================= */
const inp={mx:0,my:0,keys:new Set(),jid:null,ox:0,oy:0};
function setupInput(){
 const pad=$('pad'),knob=$('knob'),base=$('jbase');
 pad.addEventListener('pointerdown',e=>{if(inp.jid!==null)return;inp.jid=e.pointerId;pad.setPointerCapture(e.pointerId);inp.ox=e.clientX;inp.oy=e.clientY;base.style.left=e.clientX+'px';base.style.top=e.clientY+'px';base.classList.add('on');knob.style.transform='translate(-50%,-50%)';try{ac()}catch(_){}});
 pad.addEventListener('pointermove',e=>{if(e.pointerId!==inp.jid)return;let dx=e.clientX-inp.ox,dy=e.clientY-inp.oy;const d=Math.hypot(dx,dy),R=56;if(d>R){dx*=R/d;dy*=R/d}inp.mx=dx/R;inp.my=dy/R;knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`});
 const end=e=>{if(e.pointerId!==inp.jid)return;inp.jid=null;inp.mx=inp.my=0;base.classList.remove('on')};
 pad.addEventListener('pointerup',end);pad.addEventListener('pointercancel',end);
 addEventListener('keydown',e=>{if($('game').hidden||!$('quiz').hidden)return;const k=e.key.toLowerCase();inp.keys.add(k);if(k===' '||k==='enter'){e.preventDefault();doAct()}if(k==='c')openCraft()});
 addEventListener('keyup',e=>inp.keys.delete(e.key.toLowerCase()));
 $('actB').addEventListener('pointerdown',e=>{e.preventDefault();try{ac()}catch(_){}doAct();holdT=setInterval(()=>{const c=curCtx;if(c&&(c.k==='gather'||c.k==='hit'||c.k==='shoot'))doAct()},300)});
 const stopHold=()=>{clearInterval(holdT)};$('actB').addEventListener('pointerup',stopHold);$('actB').addEventListener('pointerleave',stopHold);$('actB').addEventListener('pointercancel',stopHold);
 $('craftB').addEventListener('click',openCraft);$('craftX').addEventListener('click',()=>$('craft').hidden=true);
 if($('mus')){$('mus').addEventListener('click',musToggle);try{musIcon()}catch(e){}}
 /* 소리는 손을 댄 뒤에만 나므로, 게임 화면을 처음 누를 때 음악을 켬 */
 addEventListener('pointerdown',()=>{if(HAS_MUS&&mus.on&&!mus.timer&&!$('game').hidden)musGo()});
 document.addEventListener('visibilitychange',()=>{if(!HAS_MUS)return;if(document.hidden)mStop();else if(!$('game').hidden)musGo()});
 $('skipB').addEventListener('click',()=>{if(ROLE==='guest')link&&link.send({t:'skip'});else if(G&&G.ph==='day')G.t=Math.min(G.t,3)});
}
let holdT=null,curCtx=null;
function moveVec(){let mx=inp.mx,my=inp.my;const k=inp.keys;if(k.has('arrowleft')||k.has('a'))mx-=1;if(k.has('arrowright')||k.has('d'))mx+=1;if(k.has('arrowup')||k.has('w'))my-=1;if(k.has('arrowdown')||k.has('s'))my+=1;const d=Math.hypot(mx,my);if(d>1){mx/=d;my/=d}return [mx,my]}
function doAct(){if(!$('quiz').hidden)return;if(ROLE==='guest'){link&&link.send({t:'act'})}else if(G)act(myId)}
function openCraft(){if(!$('quiz').hidden||!V)return;const inv=V.inv;
 $('craftList').innerHTML=RECIPES.map(r=>{const ok=Object.keys(r.need).every(k=>inv[k]>=r.need[k]);return `<button type="button" class="rc${ok?'':' no'}" data-r="${r.id}"><span class="re">${r.e}</span><b>${r.n}</b><small>${r.d}</small><span class="need">${Object.keys(r.need).map(k=>{const it=INV.find(i=>i[0]===k);return `<i class="${inv[k]>=r.need[k]?'':'lack'}">${it[1]} ${r.need[k]}</i>`}).join('')}</span></button>`}).join('');
 $('craftList').querySelectorAll('.rc').forEach(b=>b.onclick=()=>{$('craft').hidden=true;if(ROLE==='guest')link&&link.send({t:'craft',r:b.dataset.r});else craft(myId,b.dataset.r)});
 $('craft').hidden=false}

/* ================= 그리기 ================= */
const cv=$('cv');const cx=cv.getContext('2d');let S=1,DPR=1,VW=0,VH=0;const dark=document.createElement('canvas');const dx=dark.getContext('2d');
let ground=null;const EC={};let ECn=0;
function resize(){DPR=Math.min(2,devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=VW*DPR|0;cv.height=VH*DPR|0;cv.style.width=VW+'px';cv.style.height=VH+'px';S=Math.min(VW/900,VH/560);dark.width=Math.ceil(VW/2);dark.height=Math.ceil(VH/2);for(const k in EC)delete EC[k];ECn=0}
addEventListener('resize',resize);
function makeGround(){const g=document.createElement('canvas');g.width=W/2;g.height=H/2;const c=g.getContext('2d');c.scale(.5,.5);
 c.fillStyle='#8fd16f';c.fillRect(0,0,W,H);const r=rng(5);
 for(let i=0;i<500;i++){c.fillStyle=r()<.5?'#86c866':'#9ad979';c.beginPath();c.ellipse(r()*W,r()*H,20+r()*50,12+r()*24,0,0,7);c.fill()}
 for(let i=0;i<160;i++){c.fillStyle=['#fff','#ffd6e4','#fff2a8','#cfe3ff'][r()*4|0];const x=r()*W,y=r()*H;for(let k=0;k<5;k++){c.beginPath();c.arc(x+Math.cos(k*1.26)*4,y+Math.sin(k*1.26)*4,3,0,7);c.fill()}c.fillStyle='#ffc23a';c.beginPath();c.arc(x,y,2.4,0,7);c.fill()}
 c.fillStyle='#e9d29c';c.beginPath();c.ellipse(CX,CY,210,150,0,0,7);c.fill();c.fillStyle='#f2dfae';c.beginPath();c.ellipse(CX,CY,170,118,0,0,7);c.fill();
 c.strokeStyle='#5c9c48';c.lineWidth=10;c.strokeRect(5,5,W-10,H-10);ground=g}

function emo(e,size){const k=e+size;if(EC[k])return EC[k];if(++ECn>300){for(const q in EC)delete EC[q];ECn=1}const px=Math.ceil(size*S*DPR*1.3)+4;const c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d');x.font=`${Math.round(size*S*DPR)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(e,px/2,px/2+size*S*DPR*.06);return EC[k]=c}
/* 크기가 조금씩 바뀌는 그림(불꽃 깜빡임 등)도 4px 단위로만 새로 만들고 늘려 그린다: 매 프레임 새 캔버스가 쌓여 느려지던 문제 */
function dEmo(e,x,y,size){const q=Math.max(8,Math.round(size/4)*4);const c=emo(e,q);const w=c.width/(S*DPR)*size/q;cx.drawImage(c,x-w/2,y-w/2,w,w)}
let camX=CX,camY=CY,clock=0;
function render(dt){clock+=dt;if(!V)return;
 const me=V.players[myId]||V.players.find(Boolean);const mx=ROLE==='guest'?local.x:me.x,my=ROLE==='guest'?local.y:me.y;
 camX+=(mx-camX)*Math.min(1,dt*8);camY+=(my-40-camY)*Math.min(1,dt*8);
 const hw=VW/2/S,hh=VH/2/S;camX=Math.max(hw-40,Math.min(W-hw+40,camX));camY=Math.max(hh-40,Math.min(H-hh+40,camY));
 cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#5c9c48';cx.fillRect(0,0,cv.width,cv.height);
 cx.setTransform(S*DPR,0,0,S*DPR,(VW/2-camX*S)*DPR,(VH/2-camY*S)*DPR);
 cx.drawImage(ground,0,0,W,H);
 const L=camX-hw-100,R=camX+hw+100,T=camY-hh-100,B=camY+hh+140;const vis=o=>o.x>L&&o.x<R&&o.y>T&&o.y<B;
 const items=[];
 V.res.forEach(r=>vis(r)&&items.push([r.y,()=>drawRes(r)]));
 V.chests.forEach(c=>vis(c)&&items.push([c.y,()=>{const b=Math.sin(clock*4+c.id)*3;dEmo('🎁',c.x,c.y-24+b,46);cx.fillStyle='rgba(255,255,255,.8)';cx.beginPath();cx.arc(c.x+22,c.y-52+b,4+Math.sin(clock*6)*2,0,7);cx.fill()}]));
 V.torches.forEach(t=>vis(t)&&items.push([t.y,()=>drawTorch(t)]));
 V.fences.forEach(f=>vis(f)&&items.push([f.y,()=>drawFence(f)]));
 items.push([CY,drawFire]);
 V.players.forEach((p,i)=>{if(!p||!p.on)return;let q=p;if(i===myId){if(ROLE==='guest')q={...p,x:local.x,y:local.y,face:local.face}}else q=smooth('p'+i,p);q=walkAnim('p'+i,q,dt);items.push([q.y,()=>drawPlayer(q,i===myId)])});
 V.mons.forEach(m=>{const q=ROLE==='guest'?smooth('m'+m.id,m):m;vis(q)&&items.push([q.y,()=>drawMon(q)])});
 items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
 cx.strokeStyle='#8a5a2b';cx.lineWidth=4;cx.lineCap='round';V.arrows.forEach(a=>{const d=Math.hypot(a.vx,a.vy)||1;cx.beginPath();cx.moveTo(a.x-a.vx/d*18,a.y-a.vy/d*18);cx.lineTo(a.x,a.y);cx.stroke()});
 // 밤 어둡게
 let night=0;if(V.ph==='night'||V.ph==='fail')night=.74;else if(V.ph==='day'&&V.t<15)night=.74*(1-V.t/15)*.8;else if(V.ph==='dawn')night=.3;
 if(night>0){dx.setTransform(1,0,0,1,0,0);dx.globalCompositeOperation='source-over';dx.clearRect(0,0,dark.width,dark.height);dx.fillStyle=`rgba(14,20,60,${night})`;dx.fillRect(0,0,dark.width,dark.height);
  dx.globalCompositeOperation='destination-out';const sx=x=>(x-camX)*S/2+dark.width/2,sy=y=>(y-camY)*S/2+dark.height/2;
  const hole=(x,y,r)=>{const g=dx.createRadialGradient(sx(x),sy(y),0,sx(x),sy(y),r*S/2);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.6,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');dx.fillStyle=g;dx.beginPath();dx.arc(sx(x),sy(y),r*S/2,0,7);dx.fill()};
  hole(CX,CY-10,230+Math.sin(clock*9)*6);V.torches.forEach(t=>hole(t.x,t.y-30,150+Math.sin(clock*11+t.x)*5));V.players.forEach(p=>p&&p.on&&hole(p.x,p.y-30,120));
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(dark,0,0,cv.width,cv.height);cx.setTransform(S*DPR,0,0,S*DPR,(VW/2-camX*S)*DPR,(VH/2-camY*S)*DPR)}
 // 효과
 FX=FX.filter(f=>(f.t+=dt)<(f.k==='pop'?1.3:.5));
 FX.forEach(f=>{if(f.k==='pop'){cx.globalAlpha=Math.max(0,1-f.t/1.3);cx.font='bold 22px Jua,sans-serif';cx.textAlign='center';cx.lineWidth=5;cx.strokeStyle='rgba(31,42,90,.85)';cx.strokeText(f.s,f.x,f.y-f.t*40);cx.fillStyle='#fff';cx.fillText(f.s,f.x,f.y-f.t*40);cx.globalAlpha=1}
  else if(f.k==='poof'){cx.globalAlpha=1-f.t/.5;cx.fillStyle='#fff';for(let i=0;i<6;i++){const a=i*1.05;cx.beginPath();cx.arc(f.x+Math.cos(a)*f.t*90,f.y-20+Math.sin(a)*f.t*90,10*(1-f.t),0,7);cx.fill()}cx.globalAlpha=1}
  else if(f.k==='swing'){cx.globalAlpha=1-f.t/.5;cx.strokeStyle='#fff';cx.lineWidth=6;cx.beginPath();cx.arc(f.x,f.y,70,f.f>0?-1.2:2.0,f.f>0?1.2:4.4);cx.stroke();cx.globalAlpha=1}});
}
/* 걷는 모습: 그려지는 위치가 움직인 만큼 통통 걷고, 돌아설 때 천천히 뒤집혀요 */
const WALK={};
function walkAnim(k,o,dt){const w=WALK[k]||(WALK[k]={x:o.x,y:o.y,ph:0,amt:0,fs:o.face||1});const sp=dt>0?Math.hypot(o.x-w.x,o.y-w.y)/dt:0;w.x=o.x;w.y=o.y;
 const moving=sp>18&&sp<1500&&!o.down&&!o.quiz;w.amt+=((moving?1:0)-w.amt)*Math.min(1,dt*10);if(moving)w.ph+=dt*Math.min(sp,260)*.055;
 w.fs+=((o.face||1)-w.fs)*Math.min(1,dt*14);return {...o,wph:w.ph,wamt:w.amt,fs:w.fs}}
function smooth(k,o){const d=disp[k]||(disp[k]={x:o.x,y:o.y});const a=Math.min(1,frameDt*14);if(Math.hypot(o.x-d.x,o.y-d.y)>300){d.x=o.x;d.y=o.y}d.x+=(o.x-d.x)*a;d.y+=(o.y-d.y)*a;return {...o,x:d.x,y:d.y}}
function drawRes(r){const d=RES[r.k];if(r.a<=0){cx.fillStyle='#a07a4a';cx.beginPath();cx.ellipse(r.x,r.y-4,r.k==='tree'?16:12,7,0,0,7);cx.fill();return}
 cx.fillStyle='rgba(0,0,0,.12)';cx.beginPath();cx.ellipse(r.x,r.y,d.s*.38,d.s*.13,0,0,7);cx.fill();
 if(r.k==='bush'){cx.fillStyle='#4fae4a';cx.beginPath();cx.arc(r.x-12,r.y-16,16,0,7);cx.arc(r.x+12,r.y-16,16,0,7);cx.arc(r.x,r.y-28,17,0,7);cx.fill();for(let i=0;i<r.a;i++)dEmo('🍓',r.x-14+i*14,r.y-20-(i%2)*10,18)}
 else dEmo(d.e,r.x,r.y-d.s*.45,d.s)}
function drawTorch(t){cx.fillStyle='#8a5a2b';cx.fillRect(t.x-4,t.y-46,8,46);const f=1+Math.sin(clock*12+t.x)*.08;dEmo('🔥',t.x,t.y-60,30*f)}
function drawFence(f){const a=Math.max(.35,f.hp/40);cx.globalAlpha=a;cx.fillStyle='#c8925a';cx.strokeStyle='#8a5a2b';cx.lineWidth=3;
 for(const o of[-18,0,18]){cx.beginPath();cx.moveTo(f.x+o-6,f.y);cx.lineTo(f.x+o-6,f.y-34);cx.lineTo(f.x+o,f.y-42);cx.lineTo(f.x+o+6,f.y-34);cx.lineTo(f.x+o+6,f.y);cx.closePath();cx.fill();cx.stroke()}
 cx.fillRect(f.x-26,f.y-28,52,7);cx.fillRect(f.x-26,f.y-14,52,7);cx.globalAlpha=1}
function drawFire(){cx.fillStyle='#8a8a8a';for(let i=0;i<8;i++){const a=i/8*6.28;cx.beginPath();cx.arc(CX+Math.cos(a)*36,CY+Math.sin(a)*16,9,0,7);cx.fill()}
 cx.fillStyle='#8a5a2b';cx.save();cx.translate(CX,CY-6);cx.rotate(.4);cx.fillRect(-30,-6,60,12);cx.rotate(-.8);cx.fillRect(-30,-6,60,12);cx.restore();
 const k=Math.max(.35,V.fire/100);const f=1+Math.sin(clock*10)*.07;dEmo('🔥',CX,CY-34*k-8,70*k*f);
 // 체력 고리
 cx.lineWidth=7;cx.strokeStyle='rgba(31,42,90,.35)';cx.beginPath();cx.arc(CX,CY-30,62,Math.PI*.8,Math.PI*2.2);cx.stroke();
 cx.strokeStyle=V.fire>50?'#ffc23a':V.fire>25?'#ff8a3d':'#ff4f7b';cx.beginPath();cx.arc(CX,CY-30,62,Math.PI*.8,Math.PI*.8+Math.PI*1.4*V.fire/100);cx.stroke()}
function drawPlayer(p,mine){const img=SPR[p.char];
 cx.fillStyle='rgba(0,0,0,.15)';cx.beginPath();cx.ellipse(p.x,p.y,24,8,0,0,7);cx.fill();
 if(mine){cx.strokeStyle='rgba(255,255,255,.8)';cx.lineWidth=3;cx.beginPath();cx.ellipse(p.x,p.y,30,11,0,0,7);cx.stroke()}
 cx.save();cx.translate(p.x,p.y);if(p.down){cx.rotate(1.35*p.face);cx.globalAlpha=.75}
 const wa=p.wamt||0,wp=p.wph||0,step=Math.abs(Math.sin(wp));
 const bob=p.down?0:-step*7*wa+Math.sin(clock*3)*1.2*(1-wa),hh=78,ww=hh*160/190;
 if(!p.down)cx.rotate(Math.sin(wp)*.08*wa);const fs=p.fs==null?(p.face<0?-1:1):(Math.abs(p.fs)<.15?.15*Math.sign(p.fs||1):p.fs);
 cx.scale(fs*(1+.04*step*wa),1-.05*step*wa);
 if(p.hurt&&!p.down&&Math.floor(clock*12)%2)cx.globalAlpha=.45;
 if(img)cx.drawImage(img,-ww/2,-hh+bob,ww,hh);else{cx.fillStyle='#fff';cx.beginPath();cx.arc(0,-30,26,0,7);cx.fill()}
 cx.restore();cx.globalAlpha=1;
 if(p.quiz){cx.strokeStyle='rgba(120,200,255,.9)';cx.lineWidth=4;cx.beginPath();cx.arc(p.x,p.y-38,50,0,7);cx.stroke();dEmo('❓',p.x,p.y-104,30)}
 else if(p.down){dEmo('💫',p.x,p.y-60,30);cx.font='bold 18px Jua,sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='#fff';cx.strokeText('도와줘!',p.x,p.y-84);cx.fillStyle='#ff4f7b';cx.fillText('도와줘!',p.x,p.y-84)}
 else{for(let i=0;i<3;i++)dEmo(i<p.hp?'❤️':'🤍',p.x-20+i*20,p.y-92,16)}
 cx.font='bold 16px Jua,sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(31,42,90,.7)';const nm=mine?'나':'친구';cx.strokeText(nm,p.x,p.y+22);cx.fillStyle='#fff';cx.fillText(nm,p.x,p.y+22)}
function drawMon(m){const d=MON[m.k],r=d.r,sq=1+Math.sin(clock*7+m.id)*.08;
 cx.fillStyle='rgba(0,0,0,.15)';cx.beginPath();cx.ellipse(m.x,m.y,r,r*.3,0,0,7);cx.fill();
 const y0=m.k==='bat'?m.y-24-Math.sin(clock*9+m.id)*6:m.y;
 cx.save();cx.translate(m.x,y0);cx.scale(sq,2-sq);
 if(m.k==='bat'){cx.fillStyle=d.d;cx.beginPath();const w=Math.sin(clock*20)*8;cx.moveTo(-r*.6,-r*.6);cx.quadraticCurveTo(-r*2,-r*1.6+w,-r*2.2,-r*.4);cx.quadraticCurveTo(-r*1.3,-r*.6,-r*.6,-r*.2);cx.moveTo(r*.6,-r*.6);cx.quadraticCurveTo(r*2,-r*1.6+w,r*2.2,-r*.4);cx.quadraticCurveTo(r*1.3,-r*.6,r*.6,-r*.2);cx.fill()}
 if(m.k==='wolf'){cx.fillStyle=d.d;cx.beginPath();cx.moveTo(-r*.75,-r*1.3);cx.lineTo(-r*.55,-r*2.25);cx.lineTo(-r*.15,-r*1.6);cx.moveTo(r*.75,-r*1.3);cx.lineTo(r*.55,-r*2.25);cx.lineTo(r*.15,-r*1.6);cx.fill()}
 cx.fillStyle=m.flash?'#fff':d.c;cx.strokeStyle=d.d;cx.lineWidth=3;cx.beginPath();cx.moveTo(-r,0);cx.quadraticCurveTo(-r,-r*1.7,0,-r*1.75);cx.quadraticCurveTo(r,-r*1.7,r,0);cx.closePath();cx.fill();cx.stroke();
 cx.fillStyle='rgba(255,255,255,.5)';cx.beginPath();cx.ellipse(-r*.4,-r*1.25,r*.18,r*.12,-.5,0,7);cx.fill();
 if(m.k==='golem'){cx.strokeStyle=d.d;cx.lineWidth=3;cx.beginPath();cx.moveTo(-r*.2,-r*1.7);cx.lineTo(0,-r*1.35);cx.lineTo(-r*.15,-r*1.1);cx.moveTo(r*.6,-r*.5);cx.lineTo(r*.4,-r*.3);cx.lineTo(r*.55,-r*.1);cx.stroke()}
 if(m.k==='wolf'||m.k==='golem'){cx.strokeStyle='#1f2a5a';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(-r*.48,-r*1.05);cx.lineTo(-r*.15,-r*.95);cx.moveTo(r*.48,-r*1.05);cx.lineTo(r*.15,-r*.95);cx.stroke()}
 const ex=r*.32*m.f;cx.fillStyle='#1f2a5a';cx.beginPath();cx.ellipse(-r*.3+ex*.3,-r*.8,r*.11,r*.16,0,0,7);cx.ellipse(r*.3+ex*.3,-r*.8,r*.11,r*.16,0,0,7);cx.fill();
 cx.fillStyle='#ffb3cb';cx.beginPath();cx.ellipse(-r*.55,-r*.5,r*.14,r*.08,0,0,7);cx.ellipse(r*.55,-r*.5,r*.14,r*.08,0,0,7);cx.fill();
 cx.restore();
 if(m.k==='boss')dEmo('👑',m.x,y0-r*1.9,46);
 if(m.hp<m.mhp&&m.k!=='boss'){cx.fillStyle='rgba(31,42,90,.5)';cx.fillRect(m.x-r,y0-r*2-8,r*2,6);cx.fillStyle='#ff4f7b';cx.fillRect(m.x-r,y0-r*2-8,r*2*m.hp/m.mhp,6)}}

/* ---------- 위쪽 정보 ---------- */
let hudT=0;
function hud(dt){hudT-=dt;if(hudT>0||!V)return;hudT=.2;
 const ph=V.ph,me=V.players[myId];
 $('nightN').textContent=`${V.night>LAST?LAST:V.night}/${LAST}`;
 const len=ph==='night'?nightLen(V.night):DAY_LEN;
 const boss=V.mons.find(m=>m.k==='boss');
 if(boss){$('phase').textContent='👑 왕 슬라임';$('tbar').style.width=(100*boss.hp/boss.mhp)+'%';$('tbar').className='bar boss'}
 else{$('phase').textContent=ph==='day'?`☀️ 낮 ${Math.ceil(V.t)}초`:ph==='night'?`🌙 밤 ${Math.ceil(V.t)}초`:ph==='dawn'?'🌅 아침':ph==='fail'?'💫':'';$('tbar').style.width=(ph==='day'||ph==='night'?100*Math.max(0,V.t)/len:100)+'%';$('tbar').className='bar '+(ph==='night'?'night':'day')}
 $('fireV').textContent=V.fire;$('fireBar').style.width=V.fire+'%';
 $('inv').innerHTML=INV.map(([k,e])=>`<span class="iv">${e}<b>${V.inv[k]}</b></span>`).join('')+`<span class="iv">🃏<b>${V.wc}</b></span>`;
 const mate=V.players.find((p,i)=>p&&p.on&&i!==myId);
 $('mate').textContent=ROLE==='solo'?'혼자 하기':mate?(mate.down?'친구: 도와줘! 💫':mate.quiz?'친구: 문제 푸는 중 ❓':'친구: '+'❤️'.repeat(mate.hp)):'친구 기다리는 중…';
 $('skipB').hidden=ph!=='day'||V.t<5;
 const p=me&&{...me,x:ROLE==='guest'?local.x:me.x,y:ROLE==='guest'?local.y:me.y};
 curCtx=context(V,p,V.players.filter(Boolean).map(o=>o.id===myId?p:o));
 const ab=$('actB');ab.innerHTML=curCtx?`<span class="ai">${curCtx.e||({open:'🎁',revive:'💖',self:'💖',hit:'💥',shoot:'🏹',wait:'💫'}[curCtx.k]||'')}</span>${curCtx.l}`:'<span class="ai">✋</span>행동';ab.classList.toggle('dim',!curCtx||curCtx.k==='wait');
}

/* ================= 반복 ================= */
let last=0,frameDt=0,sendT=0,inT=0;
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.1,(ts-last)/1000||0);last=ts;frameDt=dt;if($('game').hidden)return;campSong();
 const [mx,my]=moveVec();
 if(ROLE!=='guest'&&G){const p=G.players[myId];if(p&&!p.down&&!p.quiz&&G.ph!=='fail')moveBody(p,mx,my,dt);else if(p){p.vx=p.vy=0}
  if(G.ph!=='win')step(dt);
  if(G.resDirty){G.resDirty=false;setWorld(world());send(world())}
  const s=snap();V=toView(s);sendT-=dt;if(sendT<=0){sendT=1/12;send(s)}}
 else if(ROLE==='guest'&&V){const me=V.players[myId];
  if(me&&me.tp!==local.tp){local.tp=me.tp;local.x=me.x;local.y=me.y;local.vx=local.vy=0}
  if(me&&(me.down||me.quiz)){local.x=me.x;local.y=me.y;local.vx=local.vy=0}
  else if(V.ph!=='fail')moveBody(local,mx,my,dt)
  inT-=dt;if(inT<=0){inT=1/15;link&&link.send({t:'in',x:Math.round(local.x),y:Math.round(local.y),f:local.face})}}
 render(dt);hud(dt)}

/* ================= 연결 ================= */
function hostMsg(m){if(!G&&m.t!=='hello')return;const p=G&&G.players[1];
 if(m.t==='hello'){guestInfo={char:CHARS.some(c=>c[0]===m.char)?m.char:'bobo',level:m.level==='hard'?'hard':'easy'};
  if(G){if(!G.players[1])G.players[1]=newPlayer(1,guestInfo);else{G.players[1].on=true;G.players[1].char=guestInfo.char;G.players[1].level=guestInfo.level;G.players[1].tp++}link.send({t:'hi',you:1,started:true});link.send(world());toast('친구가 들어왔어요!')}
  else{link.send({t:'hi',you:1,started:false});waitUI()}return}
 if(!p)return;
 if(m.t==='in'){if(!p.down&&!p.quiz){p.x=Math.max(30,Math.min(W-30,+m.x||0));p.y=Math.max(60,Math.min(H-20,+m.y||0));p.face=m.f<0?-1:1}}
 else if(m.t==='act')act(1);
 else if(m.t==='craft')craft(1,m.r);
 else if(m.t==='qr')quizDone(m.qid,!!m.ok,m.w);
 else if(m.t==='skip'){if(G.ph==='day')G.t=Math.min(G.t,3)}}
function onGuestLeave(){link=null;if(G&&G.players[1]){const p=G.players[1];p.on=false;p.quiz=false;Object.keys(G.quizzes).forEach(k=>{if(G.quizzes[k].pid===1)delete G.quizzes[k]});toast('친구 연결이 끊겼어요. 같은 방 번호로 다시 들어올 수 있어요')}else waitUI()}
async function makeRoom(){ROLE='host';myId=0;show('wait');$('code').textContent='····';$('waitMsg').textContent='방을 만드는 중…';$('startB').hidden=true;$('resumeB').hidden=true;
 try{room=await NET.host(c=>{link=c;c.onmsg=hostMsg},onGuestLeave,hostSig)}catch(e){$('waitMsg').textContent='방을 만들지 못했어요. 인터넷 연결을 확인하고 다시 해 봐요.';return}
 $('code').textContent=room.code;waitUI()}
/* 방 만든 태블릿이 신호 서버와 잠깐 끊겼다 다시 붙음(화면 꺼짐 등). 번호는 그대로 */
function hostSig(st){if(ROLE!=='host'||G||link)return;if(st==='down')$('waitMsg').textContent='인터넷이 잠깐 끊겼어요. 다시 잇는 중… (번호는 그대로예요)';else waitUI()}
function waitUI(){if(ROLE!=='host'||G)return;const s=loadSave();
 $('waitMsg').innerHTML=link&&guestInfo?`<b>친구가 들어왔어요!</b> (${esc(CHARS.find(c=>c[0]===guestInfo.char)[1])} · ${guestInfo.level==='hard'?'철자 문제':'그림·소리 문제'})`:'다른 태블릿에서 <b>방 들어가기</b>를 누르고 이 번호를 넣어요';
 $('startB').hidden=false;$('startB').textContent=s?'처음부터 시작':(link?'같이 시작!':'혼자 먼저 시작');
 $('resumeB').hidden=!s;if(s)$('resumeB').textContent=`${s.night}번째 밤부터 이어하기`}
function startHost(save){if(!link)guestInfo=null;newWorld(save);show('game');resize();send({t:'go'});send(world())}
function startSolo(){ROLE='solo';myId=0;guestInfo=null;show('wait');$('code').textContent='혼자';$('waitMsg').textContent='혼자 해 보기: 쓰러지면 스스로 문제를 풀고 일어나요';$('startB').hidden=false;$('startB').textContent='처음부터 시작';const s=loadSave();$('resumeB').hidden=!s;if(s)$('resumeB').textContent=`${s.night}번째 밤부터 이어하기`}
let joinCode='';
const JOINERR={
 nohost:'그 번호의 방이 없어요. 번호를 다시 확인해요',
 noanswer:'방을 만든 태블릿이 대답하지 않아요. 그 태블릿 화면이 켜져 있고 번호가 맞는지 보고 다시 눌러요',
 nosignal:'인터넷에 연결되지 않았어요. 와이파이를 확인하고 다시 해 봐요',
 ice:'두 태블릿이 서로 이어지지 못했어요. 잠깐 뒤에 다시 눌러 봐요'};
function joinUI(){joinCode='';show('joinS');drawCode();$('joinMsg').textContent='방을 만든 태블릿의 번호 4자리를 눌러요'}
function drawCode(){$('jcode').innerHTML=[0,1,2,3].map(i=>`<span>${joinCode[i]||''}</span>`).join('')}
async function joinRoom(){ROLE='guest';myId=1;$('joinMsg').textContent='연결하는 중…';
 const slow=setTimeout(()=>{$('joinMsg').textContent='조금 더 걸려요. 다른 길로 잇는 중이에요…'},8000);
 try{link=await NET.join(joinCode,lostHost);clearTimeout(slow)}catch(e){clearTimeout(slow);const c=e&&e.code||e;$('joinMsg').innerHTML=esc(JOINERR[c]||JOINERR.ice)+(e&&e.diag?`<br><small class="diag">${esc(c+' · '+e.diag)}</small>`:'');joinCode='';drawCode();return}
 link.onmsg=guestMsg;link.send({t:'hello',char:ME.char,level:ME.level});$('joinMsg').textContent='연결됐어요! 방을 만든 쪽에서 시작을 누르면 시작해요'}
function lostHost(){link=null;if(ROLE!=='guest')return;$('lost').hidden=false}
function guestMsg(m){
 if(m.t==='hi'){if(m.started){show('game');resize()}}
 else if(m.t==='go'){show('game');resize();$('end').hidden=true}
 else if(m.t==='w')setWorld(m);
 else if(m.t==='s'){V=toView(m);if($('game').hidden&&m.ph!=='win'&&$('end').hidden){show('game');resize()}}
 else if(m.t==='fx')FX.push({...m.e,t:0});
 else if(m.t==='sfx')sfx(m.k);
 else if(m.t==='msg')toast(m.m);
 else if(m.t==='ban')banner(m.m,m.s,m.ms);
 else if(m.t==='quiz'){$('craft').hidden=true;CAMPW.ask(ME.level,m.title).then(r=>link&&link.send({t:'qr',qid:m.qid,ok:r.ok,w:r.word}))}
 else if(m.t==='end')showEnd(m.words)}
function showEnd(words){show('end');if(HAS_MUS)try{musSong('campDay')}catch(e){}try{chime(true)}catch(e){}
 $('cards').innerHTML=words.length?words.map(w=>`<button type="button" class="card" data-w="${esc(w)}"><span class="emo">${CAMPW.pic(w)}</span><b class="en">${esc(w)}</b><small>${esc(CAMPW.ko(w))}</small></button>`).join(''):'<p>이번 판에 모은 카드가 없어요</p>';
 $('endN').textContent=words.length;$('cards').querySelectorAll('.card').forEach(b=>b.onclick=()=>CAMPW.speak(b.dataset.w))}

/* ---------- 시작 ---------- */
function setup(){
 $('mkB').onclick=makeRoom;$('jnB').onclick=joinUI;$('soloB').onclick=startSolo;
 $('startB').onclick=()=>{if(ROLE==='solo'||ROLE==='host'){try{localStorage.removeItem(SAVEKEY)}catch(e){}startHost(null)}};
 $('resumeB').onclick=()=>startHost(loadSave());
 document.querySelectorAll('.back').forEach(b=>b.onclick=()=>location.reload());
 $('keys').innerHTML=[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(k=>`<button type="button" class="k" data-k="${k}">${k}</button>`).join('');
 $('keys').querySelectorAll('.k').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='⌫')joinCode=joinCode.slice(0,-1);else if(k==='✓'){if(joinCode.length===4)joinRoom();return}else if(joinCode.length<4)joinCode+=k;drawCode();if(joinCode.length===4)joinRoom()});
 $('reB').onclick=()=>{$('lost').hidden=true;$('joinMsg').textContent='다시 연결하는 중…';show('joinS');drawCode();joinRoom()};
 $('againB').onclick=()=>location.reload();
 setupInput();resize();makeGround();requestAnimationFrame(loop);
 if(Q.has('test'))window.__camp={get G(){return G},get V(){return V},act:()=>doAct(),craft:r=>ROLE==='guest'?link.send({t:'craft',r}):craft(myId,r),local,inp,startNight:()=>G&&startNight(),setNight:n=>{if(G)G.night=n}};
}
/* 처음 화면은 바로 보여 주고(그림 준비를 기다리지 않음), 캐릭터 그림은 뒤에서 만든다 */
const LOG=(a,b)=>{try{window.campLog&&campLog(a,b)}catch(e){}};
try{lobby();LOG('처음 화면')}catch(e){LOG('오류','lobby '+e.message);show('lobby')}
try{setup();LOG('준비 끝')}catch(e){LOG('오류','setup '+e.message)}
Promise.race([makeSprites(),new Promise(r=>setTimeout(r,4000))]).then(()=>LOG('그림 준비',Object.keys(SPR).length+'개'),e=>LOG('오류','그림 '+e));
})();
