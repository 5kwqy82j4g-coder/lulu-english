/* 루루 캠프: 15밤 버티기(5밤씩 세 장) — 게임 (docs/CAMP.md)
   방을 만든 기기(호스트)가 세계를 계산하고, 들어온 기기(손님)는 자기 위치·버튼·문제 결과만 보낸다. */
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* 3탄 둘째 묶음: 맵 1.5배(3000×2100), 15밤(5밤씩 세 장). 예전 2000×1400 배치는 가운데로 옮김(OX·OY)
   7탄: 맵을 4880×3380 으로 한 번 더(MDX 940·MDY 640). 6탄: 맵을 3900×2700 으로 한 번 더 키움. 예전 3000×2100 배치는 가운데로(MDX·MDY), 바깥 네 구역이 넓어져요. 예전 저장은 loadSave 에서 옮겨요 */
const MDX=940,MDY=640,MAPV=3;
const W=3000+2*MDX,H=2100+2*MDY,OX=500+MDX,OY=350+MDY,CX=1000+OX,CY=700+OY,DAY_LEN=120,PSPEED=200,LAST=15;
const nightLen=n=>Math.min(90,60+5*(n-1));
/* 장: 1장 숲(1~5밤) · 2장 눈 산(6~10밤) · 3장 달밤(11~15밤). 5·10·15번째 밤은 보스가 와요 */
const CHAP=n=>Math.min(3,Math.ceil(n/5)),CHAPN=['','🌲 1장 숲','🏔️ 2장 눈 산','🌙 3장 달밤'];
const BOSSN={5:'shroomboss',10:'boss',15:'moonboss'};
const BOSS={shroomboss:{n:'🍄 버섯 대장',weak:1},boss:{n:'👑 왕 슬라임'},moonboss:{n:'🌙 달 구름 거인',weak:1}};
/* 움직임: 바로 최고 속도가 되지 않고 살짝 붙었다가 미끄러지듯 멈춰요 */
function moveBody(o,mx,my,dt){const k=Math.min(1,dt*(mx||my?10:14));o.vx=(o.vx||0)+(mx*PSPEED-(o.vx||0))*k;o.vy=(o.vy||0)+(my*PSPEED-(o.vy||0))*k;
 if(!mx&&Math.abs(o.vx)<3)o.vx=0;if(!my&&Math.abs(o.vy)<3)o.vy=0;
 o.x=Math.max(30,Math.min(W-30,o.x+o.vx*dt));o.y=Math.max(60,Math.min(H-20,o.y+o.vy*dt));if(Math.abs(o.vx)>25)o.face=o.vx<0?-1:1}
const CHARS=[['lulu','루루'],['bobo','보보'],['pip','핍'],['me','나']];
const LEVELS=[['easy','그림·소리 문제','쉬워요 · 듣고 고르기'],['hard','철자 문제','어려워요 · 글자 맞추기']];
/* 역할: 고르기만 하면 돼요(돈·구매 없음) */
const ROLES=[['wood','wood helper','🪓','나무를 더 많이 모아요'],['cook','cook','🍳','딸기를 더 모으고 · 주스는 딸기 1개'],['light','light helper','🏮','내 빛이 넓고 몬스터가 느려져요']];
/* 몬스터: fire=모닥불을 1초에 깎는 양, fence=울타리를 1초에 깎는 양, cd=때리는 간격 */
const MON={slime:{hp:3,sp:58,r:20,c:'#7ee081',d:'#4fbf5a',fire:5,fence:10,cd:1.2},bat:{hp:2,sp:100,r:16,c:'#b48cff',d:'#8b63e0',fire:4,fence:8,cd:1.1},
 wolf:{hp:4,sp:125,r:19,c:'#aab6c8',d:'#6c7a8f',fire:5,fence:12,cd:.9},big:{hp:9,sp:42,r:30,c:'#ff9ec0',d:'#e0709a',fire:9,fence:18,cd:1.3},
 golem:{hp:16,sp:36,r:34,c:'#c4ad86',d:'#8a7552',fire:12,fence:32,cd:1.5},boss:{hp:90,sp:32,r:62,c:'#a68cff',d:'#7a5fd6',fire:16,fence:30,cd:1.2},
 /* 3탄 새 몬스터(모두 둥글고 귀여운 그림): e=그림, fly=높이 떠서 칼이 안 닿음, hide=등불 빛 안에서만 잘 보임 */
 spike:{hp:5,sp:140,r:20,e:'🦔',fire:6,fence:40,cd:1},shroom:{hp:6,sp:50,r:24,e:'🍄',fire:6,fence:12,cd:1.2},mini:{hp:2,sp:85,r:14,e:'🍄',fire:3,fence:6,cd:1},
 balloon:{hp:3,sp:72,r:18,e:'🎈',fly:1,fire:4,fence:0,cd:1.1},turtle:{hp:10,sp:40,r:28,e:'🐢',fire:8,fence:16,cd:1.3},snowkid:{hp:5,sp:62,r:22,e:'⛄',fire:6,fence:12,cd:1.2},
 raccoon:{hp:5,sp:115,r:20,e:'🦝',fire:4,fence:8,cd:1},wslime:{hp:6,sp:55,r:22,c:'#ffd76e',d:'#e0b040',fire:5,fence:10,cd:1.2},cloud:{hp:6,sp:66,r:24,e:'☁️',hide:1,fire:7,fence:12,cd:1.2},
 /* 3탄 둘째 묶음 보스: 반짝(✨ 약점)일 때 크게 줄어요 */
 shroomboss:{hp:60,sp:34,r:56,e:'🍄',fire:12,fence:24,cd:1.3},moonboss:{hp:160,sp:30,r:66,e:'☁️',fire:16,fence:30,cd:1.2},
 /* 🌑 몽실 그림자(딸 아이디어): 칼이 안 통하고 🔦 빛을 비추면 반딧불이 되어 날아가요. shade=2는 빛 두 개가 필요한 큰 그림자 */
 shadow:{hp:1,sp:72,r:24,shade:1,fire:0,fence:6,cd:1.6},bigshadow:{hp:1,sp:50,r:40,shade:2,fire:0,fence:14,cd:1.8},
 shiny:{hp:6,sp:150,r:18,e:'🐇',shiny:1,fire:0,fence:0,cd:9},
 ram:{hp:7,sp:46,r:24,e:'🐏',ram:1,fire:6,fence:14,cd:1.2},
 /* 8탄 새 몬스터(docs/CAMP.md 31장): 👻 유령(울타리를 지나가고 가끔 흐려져요, 빛 안에선 또렷), 🐝 벌떼(넷이 같이·지그재그), 🐹 두더지(땅속으로 와서 뿅!),
    🦋 나비(높이 떠서 둘레 몬스터를 치료해요), 🐌 달팽이(끈끈한 길을 남겨요), 🐸 폴짝 개구리(울타리를 뛰어넘어요) */
 ghost:{hp:4,sp:70,r:22,e:'👻',ghost:1,fire:6,fence:0,cd:1.2},bee:{hp:1,sp:118,r:13,e:'🐝',bee:1,fire:2,fence:5,cd:.9},mole:{hp:5,sp:84,r:20,e:'🐹',mole:1,fire:6,fence:12,cd:1.1},
 moth:{hp:3,sp:60,r:18,e:'🦋',fly:1,heal:1,fire:0,fence:0,cd:9},snail:{hp:8,sp:30,r:22,e:'🐌',goo:1,fire:5,fence:10,cd:1.4},hopper:{hp:6,sp:0,r:20,e:'🐸',hop:1,fire:6,fence:12,cd:1.1},
 boar:{hp:9,sp:62,r:26,e:'🐗',boar:1,fire:7,fence:24,cd:1.2},beaver:{hp:4,sp:92,r:18,e:'🦫',beaver:1,fire:3,fence:14,cd:1}};
const NEWM=['ghost','bee','mole','moth','snail','hopper'];
/* 게임 난이도(방을 만든 태블릿이 정함): 몬스터 수·체력 배율 */
const DIFFS=[['easy','쉬움','몬스터가 적어요',.7],['normal','보통','밤마다 세져요',1],['hard','어려움','강한 몬스터가 많아요',1.35]];
const diffK=()=>{const d=DIFFS.find(d=>d[0]===(G&&G.diff))||DIFFS[1];return d[3]};
const RES={tree:{e:'🌳',get:'wood',a:4,s:78},rock:{e:'🪨',get:'stone',a:3,s:48},bush:{e:'🍓',get:'berry',a:3,s:40}};
const INV=[['wood','🪵','나무'],['stone','🪨','돌'],['berry','🍓','딸기'],['ammo','🏹','화살'],['fish','🐟','물고기'],['carrot','🥕','당근'],['corn','🌽','옥수수'],['pumpkin','🎃','호박'],['plank','🟫','판자'],['brick','🧱','벽돌'],['spark','✨','별조각']];
const invFix=o=>{const r={};INV.forEach(([k])=>r[k]=Math.max(0,Math.min(99,(o&&o[k])|0)));return r};
const RECIPES=[
 {id:'torch',n:'횃불',e:'🔥',need:{wood:2},d:'세운 자리 주변 몬스터를 태워요',max:8},
 {id:'fence',n:'울타리',e:'🚧',need:{wood:3,stone:1},d:'몬스터를 막아요'},
 {id:'ammo',n:'화살 5개',e:'🏹',need:{wood:1,stone:1},d:'멀리 있는 몬스터를 쏴요'},
 {id:'log',n:'장작',e:'🪵',need:{wood:2},d:'모닥불 체력 +25'},
 {id:'juice',n:'딸기 주스',e:'🧃',need:{berry:2},d:'모두 하트 가득'},
 {id:'lamp',n:'등불',e:'🏮',need:{wood:2,stone:2},d:'넓게 밝히고 몬스터가 느려져요',max:4,lv:2},
 {id:'bigfence',n:'큰 울타리',e:'🧱',need:{wood:4,stone:3},d:'아주 튼튼한 울타리',lv:3},
 /* 5탄 남는 자원: ⚒️ 작업대(판자·벽돌), 튼튼 울타리, 캠프 넓히기, 캠프 꾸미기 */
 {id:'plank',n:'판자',e:'🟫',need:{wood:5},d:'나무 5개로 판자 1개 · 동상·튼튼 울타리에 써요',pool:['wood','log','tree']},
 {id:'brick',n:'벽돌',e:'🧱',need:{stone:5},d:'돌 5개로 벽돌 1개 · 동상·튼튼 울타리에 써요',pool:['rock','stone','wall']},
 {id:'sfence',n:'튼튼 울타리',e:'🛡️',need:{plank:1,brick:2},d:'큰 울타리보다 훨씬 튼튼해요',pool:['wall','big']},
 {id:'zone',n:'캠프 넓히기',e:'🏕️',need:{wood:8,stone:6},d:'모닥불 빛이 넓어지고 놓을 자리가 늘어요',pool:['camp','big','light','fire']},
 {id:'bag',n:'가방 키우기',e:'🎒',need:{plank:2,berry:6},d:'나무·돌·딸기를 더 많이 들어요',pool:['bag','big','box']},
 {id:'d_bench',dec:'bench'},{id:'d_bed',dec:'bed'},{id:'d_fount',dec:'fount'},
 {id:'t_pop',trap:'pop',need:{wood:1,stone:1,berry:1}},{id:'t_honey',trap:'honey',need:{berry:2}},{id:'t_ice',trap:'ice',need:{stone:2}},
 {id:'t_wind',trap:'wind',need:{wood:3}},{id:'t_bell',trap:'bell',need:{wood:1,stone:2}}];
const FENCE_MAX=12;
/* 5탄 (docs/CAMP.md 22장) 🗿 큰 동상: 낮에 나무·돌·판자·벽돌을 넣어 쌓고, 다 차면 동상 문제 → 한 단계. 끝이 없어요(10단계부터는 축하만) */
const STATUE={x:CX+440,y:CY-240},SPT={wood:1,stone:1,plank:6,brick:6},SPUT=['brick','plank','stone','wood'],sNeed=lv=>12+4*Math.min(lv,10),ST_MAXB=10;
const stFire=lv=>1-.04*Math.min(lv|0,ST_MAXB),stMorning=lv=>10*Math.floor(Math.min(lv|0,9)/3);
function stBonus(lv){return lv>ST_MAXB?'👑 다 컸어요! 계속 쌓으면 축하해 줘요':lv%3===0?'🔥 모닥불이 덜 다치고, 아침마다 모닥불 +'+stMorning(lv):'🔥 모닥불이 몬스터에게 조금 덜 다쳐요'}
/* 🏕️ 캠프 넓히기: 모닥불 빛 +50, 횃불·꾸미기 2개씩 더 */
const ZONE_MAX=3,ZONE_R=50,zoneNeed=z=>[{wood:8,stone:6},{wood:10,stone:8,plank:1},{wood:12,stone:10,plank:1,brick:1}][Math.max(0,Math.min(2,z|0))];
/* 🪑 캠프 꾸미기: 모닥불 빛 안에 놓아요 */
const DECS={bench:{n:'벤치',e:'🪑',d:'옆에 있으면 하트가 천천히 차요',need:{wood:4},pool:['bench','sit']},
 bed:{n:'꽃밭',e:'🌷',d:'아침마다 딸기 2개가 자라요',need:{wood:2,stone:3},pool:['flower','grow','plant']},
 fount:{n:'분수',e:'⛲',d:'가까이 온 몬스터가 느려져요',need:{stone:5},pool:['water']}};
const decMax=z=>3+2*(z|0),BENCH_R=85,BENCH_T=5,FOUNT_R=170;
const zlNow=()=>G?G.zl|0:((V&&V.x||{}).ZL|0);
/* ---------- 6탄 (docs/CAMP.md 25장): 뗏목·비밀 섬, 동물 친구 타기, 사진관, 보물 지도 쪽지, 스티커북 ---------- */
/* 🛶 바닷가 왼쪽 아래 바다 건너 비밀 섬. 장마다 섬 친구 1명·조개 단어 3개 */
const ISL2={x:230,y:H-200,r:140},SEA_R=300,DOCK={x:600,y:H-320},RAFT_NEED={plank:3,wood:6},
 ISLW=[['shell','crab','turtle'],['parrot','banana','coconut'],['penguin','fish','snowman']],ISLF=[['turtle','🐢'],['parrot','🦜'],['penguin','🐧']];
/* ---------- 7탄 (docs/CAMP.md 28장): 🎒 가방, 🗼 등대, ✨ 반짝 토끼, 👑 왕관 몬스터 ---------- */
/* 🎒 나무·돌·딸기는 가방만큼만 들어가요(30 → 50 → 75 → 99). 🔨 만들기 ⚒️ 재료 줄의 '가방 키우기'로 늘려요 */
const BAGK=['wood','stone','berry'],BAGC=[30,50,75,99],BAG_MAX=3,bagNeed=b=>[{plank:2,berry:6},{plank:4,brick:2},{plank:6,brick:4}][Math.max(0,Math.min(2,b|0))];
const bagNow=()=>G?G.bag|0:((V&&V.x||{}).BG|0),capOf=k=>BAGK.includes(k)?BAGC[Math.max(0,Math.min(BAG_MAX,bagNow()))]:99;
/* 🗼 등대(6번째 밤부터): 층마다 재료를 넣고 '문장 만들기' 문제를 풀면 한 층. 밤에 빛이 빙글 돌며 몬스터를 느리게(3층부터 조금 다치게, 5층은 빛 두 줄) */
const LH={x:CX,y:CY+440},LH_N=6,LH_MAX=5,LH_A=.26,
 lhNeed=lv=>[{wood:12,stone:8},{wood:16,stone:12,plank:2},{stone:10,plank:4,brick:4},{plank:5,brick:5,spark:1},{plank:6,brick:6,spark:2}][Math.max(0,Math.min(4,lv|0))],
 lhR=lv=>420+70*lv,lhSp=lv=>lv>=4?1.15:.85;
/* ✨ 반짝 토끼(7번째 밤부터 밤마다 한 마리): 다치게 하지 않고 도망만 가요. 잡으면 ✨ 별조각. 👑 왕관 몬스터(8번째 밤부터): 더 튼튼하고 판자·벽돌을 떨어뜨려요 */
/* ---------- 7탄 둘째 묶음 (docs/CAMP.md 29장): 🌊 큰 물결·⛄ 눈덩이 수레, ⚡ 필살기, 🌀 구르기, 🐏 쿵쿵 양, 🎁 보물 상자 ---------- */
const WAVE_N=3,CART_R=235,CARTS=[[1,0],[-1,0],[0,-1],[0,1]].map(([dx,dy],d)=>({d,dx,dy,x:CX+dx*CART_R+(dy<0?80:0),y:CY+dy*CART_R}));
const SGW={sword:7,hammer:12,arrow:6,water:2.5,boom:6},ROLL_T=.3,ROLL_K=2.8,ROLL_CD=1.1,myRoll={t:0,a:0,cd:0};
const RAM_N=6,RAM_D=560,RAM_SP=520;
const PWS={dmg:['⚡','두 배 힘','Super power!'],fast:['👟','빠른 발','So fast!'],heart:['💖','하트 +2','More hearts!'],ice:['❄️','얼음 펑','Freeze!']};
const SHINY_N=7,ELITE_N=8,LHO={x:LH.x,y:LH.y-80},lhAngs=(a,lv)=>lv>=5?[a,a+Math.PI]:[a],
 LHB=['','밤에 빛이 돌며 몬스터를 느리게 해요','빛이 더 멀리 가요','빛에 닿은 몬스터가 조금씩 다쳐요','빛이 더 빨리 돌아요','빛이 두 줄이 됐어요! 🌟'];
const lhLeft=(g,need)=>Object.keys(need).filter(k=>(g[k]|0)<need[k]).map(k=>`${INV.find(i=>i[0]===k)[1]} ${g[k]|0}/${need[k]}`).join(' ');
const ISLAND=(()=>{const a=Math.atan2(DOCK.y-ISL2.y,DOCK.x-ISL2.x);return {land:{x:Math.round(ISL2.x+Math.cos(a)*(ISL2.r-34)),y:Math.round(ISL2.y+Math.sin(a)*(ISL2.r-34))},
 shells:[0,1,2].map(i=>{const b=a+2.1+i*1.0;return {x:Math.round(ISL2.x+Math.cos(b)*82),y:Math.round(ISL2.y+Math.sin(b)*72)}})}})();
const chIdx=n=>Math.max(0,Math.min(2,CHAP(n)-1));
function seaClamp(o,on){const dx=o.x-ISL2.x,dy=o.y-ISL2.y,d=Math.hypot(dx,dy)||1;if(on){const R=ISL2.r-12;if(d>R){o.x=ISL2.x+dx/d*R;o.y=ISL2.y+dy/d*R}}else if(d<SEA_R+6){const R=SEA_R+6;o.x=ISL2.x+dx/d*R;o.y=ISL2.y+dy/d*R}}
/* 🐴 다 자란 동물 친구 타기: 1.6배 빨라요 */
const RIDE_K=1.6;
/* 📸 사진관 */
const PHOTO={x:CX-440,y:CY-240},PH_ST=['⭐','💖','🌈','🦋','🎀','🍓','👑','✨','🐾','🌸'],PH_CAP=['Best friends!','Happy camping!','We did it!','I love camping!','Good night, camp!'];
/* 📜 보물 지도 쪽지: 2번째 밤부터 낮마다 3곳. 쪽지 두 장을 따라가 세 번째 곳에서 파요 */
const LM=[['pond','🏞️',()=>({x:POND.x+120,y:POND.y+40})],['beach','🏖️',()=>({x:TPS[2].x+70,y:TPS[2].y+40})],['snow','❄️',()=>({x:TPS[3].x-70,y:TPS[3].y+40})],
 ['tree','🌲',()=>({x:TPS[0].x+70,y:TPS[0].y+40})],['rock','🪨',()=>({x:TPS[1].x-70,y:TPS[1].y+40})],['boat','🛶',()=>({x:DOCK.x+80,y:DOCK.y-60})],
 ['statue','🗿',()=>({x:STATUE.x+90,y:STATUE.y+30})],['bridge','🌉',()=>({x:ISLE.x-ISLE.r-70,y:ISLE.y+50})],['tent','⛺',()=>({x:BIGTENT.x-90,y:BIGTENT.y+40})]];
const tqLine=(t,i)=>{const w=LM[t[i]][0];return i<2?`Go to the ${w}.`:`Dig by the ${w}!`};
/* 🏅 스티커북: 판이 끝나도 남아요(기기마다 lulu-camp-stk) */
const STK=[['n1','🌙','첫 밤 버티기',g=>g.night>=2],['n5','🌗','5번째 밤 넘기',g=>g.night>=6],['n10','🌕','10번째 밤 넘기',g=>g.night>=11],['win','🏆','15밤 모두 버티기',g=>g.ph==='win'],
 ['w50','📚','단어 50개 모으기',g=>g.words.length>=50],['w100','🎓','단어 100개 모으기',g=>g.words.length>=100],['fire5','🔥','모닥불 5단계',g=>g.fireLv>=5],
 ['fr4','🦊','친구 4명 모두 구하기',g=>g.saved.length>=4],['hs3','🏡','친구 집 3채 짓기',g=>g.houses.length>=3],['pet','🐕','동물 친구 다 키우기',g=>g.pets.some(o=>o.stage>=2)],
 ['ride','🐴','동물 친구 타기',g=>(g.rides|0)>0],['st1','🗿','동상 1단계',g=>g.su.lv>=1],['st5','🏛️','동상 5단계',g=>g.su.lv>=5],['zone3','🏕️','캠프 다 넓히기',g=>g.zl>=3],
 ['raft','🛶','뗏목 짓기',g=>!!g.raft],['isl1','🐢','첫째 섬 친구 만나기',g=>g.isl[0]===7],['isl2','🦜','둘째 섬 친구 만나기',g=>g.isl[1]===7],['isl3','🐧','셋째 섬 친구 만나기',g=>g.isl[2]===7],
 ['tq1','🗺️','보물 지도 끝까지 가기',g=>(g.tqN|0)>=1],['tq5','💎','보물 지도 5번',g=>(g.tqN|0)>=5],['photo','📸','캠프 사진 찍기',null],
 ['lh1','🗼','등대 1층 짓기',g=>g.lh&&g.lh.lv>=1],['lh5','🌟','등대 5층 다 짓기',g=>g.lh&&g.lh.lv>=5],['shiny','🐇','반짝 토끼 잡기',g=>(g.inv.spark|0)>0||g.lh&&g.lh.lv>=4],
 ['emo2','💃','친구와 같이 춤추기',g=>(g.emo2|0)>0],['pair','🤝','둘이 같이 문장 만들기',g=>(g.pbT|0)>0],['mail','📮','부탁 쪽지 들어주기',g=>(g.igT|0)>0],['hide','🙈','숨은 친구 3번 찾기',g=>(g.hkN|0)>=3],
 ['wire','💡','가로등 고치기',g=>(g.fxN|0)>0],['block','🧱','블록 20개 쌓기',g=>String(g.bb||'').replace(/\./g,'').length>=20],['spell','🎤','마법 주문 걸기',g=>(g.spN|0)>0],['book','📖','그림책 끝까지 읽기',null],['diary','📔','캠프 일기 쓰기',null],
 ['fort','🏰','요새 벽 다 잇기',g=>!!g.fwAll],['plan','📐','설계도대로 건물 3채',g=>(g.bpN|0)>=3],['bld6','🏗️','건물 6채 다 짓기',g=>(g.bl||[]).length>=6],['castle','👑','캠프 성 되기',g=>(g.cl|0)>=5],['tower9','🧗','망루 올라가기',g=>(g.tupN|0)>0],['wfix','🔨','벽 고치기',g=>(g.wfN|0)>0],
 ['mons','👻','새 몬스터 6종 만나기',g=>NEWM.every(k=>(g.seenM||[]).includes(k))],['endless','🌌','끝없는 밤 20번째 밤',g=>!!g.en&&g.night>=21],
 ['gate','🌸','꽃 정원 열기',g=>g.gk>=2],['pad','🦘','점프 패드 타기',g=>(g.padN|0)>0],['sled','🛷','썰매 별 다 모으기',g=>!!g.sledAll],['cart','🚃','광산 수레 타기',g=>(g.cartN|0)>0],['mus','🎵','음악 돌 노래 완성',g=>(g.musN|0)>0],['bp','📦','밀기 상자 퍼즐 풀기',g=>(g.bpN|0)>0]];
const STKKEY='lulu-camp-stk';
/* 모닥불 키우기: 나무를 넣어 게이지를 채우고, 모두 '불꽃 문제'를 맞히면 다음 단계 */
const FIRE_MAX=5,fireNeed=lv=>3+2*lv,fireR=(lv,owl,z,mo)=>230+45*(lv-1)+(owl?40:0)+ZONE_R*(z|0)+(mo?40:0),fireSlow=lv=>1-.06*lv;
const FIREW=['fire','wood','light','log','sun','star','tent','tree'];
/* 횃불·울타리 강화 1→2→3단계 */
const TORCH_R=[0,110,140,170],TORCH_D=[0,.6,1,1.5],FENCE_HP=[0,40,70,110,180];
const UPC={torch:{wood:2,stone:1},fence:{wood:2,stone:2}};
/* 3탄 함정: 낮에 만들어 몬스터 오는 길에 심어요(친구는 밟아도 괜찮아요). u=쓸 수 있는 횟수(-1은 계속) */
const TRAPS={pop:{n:'펑펑 꽃',e:'🌼',d:'밟으면 펑! 주변 몬스터 체력 4',pool:['pop','flower'],u:1},
 honey:{n:'끈끈 꿀',e:'🍯',d:'밟은 몬스터가 3초 동안 아주 느려져요(3번)',pool:['honey','slow'],u:3},
 ice:{n:'얼음 덫',e:'🧊',d:'밟은 몬스터가 2초 멈춰요(2번)',pool:['ice','stop','snow'],u:2},
 wind:{n:'바람개비',e:'🌀',d:'가까이 온 몬스터를 뒤로 밀어요',pool:['wind'],u:-1},
 bell:{n:'딸랑 종',e:'🔔',d:'몬스터가 모닥불 대신 종으로 가요',pool:['bell'],u:-1}};
const TRAP_MAX=10,BELL_HP=40;
/* 3탄 들고 쓰는 무기: 🔁 버튼으로 바꿔요. 조건을 채우면 열려요(돈·뽑기 없음) */
const WEAP=[['sword','🗡️','칼','늘 있어요'],['boom','🪃','부메랑','모닥불 2단계'],['hammer','🏏','뿅방망이','모닥불 3단계'],['water','💦','물총','숲 도감 5칸'],['star','✨','별 지팡이','단어 카드 20장']];
function wpOpen(V){const o=['sword'],X=V.x||{};if(V.fireLv>=2)o.push('boom');if(V.fireLv>=3)o.push('hammer');if((X.BK||[]).length>=5)o.push('water');if(V.wc>=20)o.push('star');return o}
const WPE=k=>(WEAP.find(w=>w[0]===k)||WEAP[0])[1];
RECIPES.forEach(r=>{if(r.trap){const T=TRAPS[r.trap];r.n=T.n;r.e=T.e;r.d=T.d}if(r.dec){const T=DECS[r.dec];r.n=T.n;r.e=T.e;r.d=T.d;r.need=T.need;r.pool=T.pool}});
/* 🔦 손전등: 2번째 밤부터 모두 하나씩. 걷는 쪽을 비추고(가만히 있으면 가까운 그림자 쪽으로 살짝 돌아가요), 🔋 배터리는 모닥불 옆에서 빨리 차요 */
const BEAM_R=300,BEAM_A=.5,FL_ON=n=>n>=2,SHADE_NEED={shadow:1.4,bigshadow:3},BIGSHADOW={4:1,9:1,14:1};
const shadowN=n=>n<2||bossOf(n,G&&G.en)?0:Math.min(4,1+Math.floor((n-1)/3));
/* 🌙 오늘 밤 카드(4탄 첫 묶음, docs/CAMP.md 17장): 2번째 밤부터 보스 밤이 아닌 밤마다 하나. 낮이 시작될 때 알려 줘서 그날 낮이 준비 시간이 돼요.
   ch=처음 나오는 장. 같은 카드가 연달아 나오지 않아요 */
const NCARDS={windy:{e:'🌬️',en:'Windy night',ko:'몬스터가 네 쪽에서 와요',tip:'함정과 울타리를 네 쪽에 골고루',ch:1},
 firefly:{e:'✨',en:'Firefly night',ko:'밤에 반딧불이 날아다녀요',tip:'반딧불에 닿으면 잡혀요. 하나마다 모닥불 +3',ch:1},
 gift:{e:'🎁',en:'Gift night',ko:'밤중에 선물 상자가 떨어져요',tip:'그림자가 생긴 곳에 가서 주워요',ch:1},
 slow:{e:'🐢',en:'Slow night',ko:'몬스터가 느리지만 아주 많이 와요',tip:'🪃 부메랑과 🌼 펑펑 꽃이 좋아요',ch:1},
 egg:{e:'🥚',en:'Egg night',ko:'모닥불과 함께 🪺 둥지도 지켜요',tip:'아침까지 지키면 알을 받아요',ch:2},
 fog:{e:'🌫️',en:'Foggy night',ko:'안개가 껴서 빛 안만 보여요',tip:'🏮 등불과 🔦 손전등이 중요해요',ch:2},
 parade:{e:'🐾',en:'Parade night',ko:'아기 동물 셋이 캠프를 지나가요',tip:'몬스터에게서 지켜 주면 큰 선물',ch:3}};
const PARADE_E=['🐥','🐇','🐿️'];
Object.keys(NCARDS).forEach(k=>NCARDS[k].k0=k);
/* 🃏 아침 강화 카드(4탄 둘째 묶음, docs/CAMP.md 18장): 밤을 버틴 아침마다 3장 중 1장을 골라요. 이번 판(15밤) 동안만 가고, 새로 시작하면 처음부터.
   m=최대 단계, n=몇 번째 밤부터. 고르는 사람은 둘이면 번갈아(짝수 밤 아침은 방장, 홀수는 손님) */
const UPS={torch:{e:'🔥',en:'Bigger torch light!',ko:'횃불 빛이 넓어져요',m:2},arrow:{e:'🏹',en:'Two arrows!',ko:'화살이 두 발씩 나가요',m:1},
 berry:{e:'🍓',en:'More berries!',ko:'딸기를 하나 더 주워요',m:2},wood:{e:'🪓',en:'More wood!',ko:'나무를 하나 더 베어요',m:2},
 pop:{e:'🌼',en:'Double pop!',ko:'펑펑 꽃이 두 번 터져요',m:1},heart:{e:'💖',en:'One more heart!',ko:'모두 하트가 1개 더',m:1},
 fire:{e:'🪵',en:'Strong fire!',ko:'모닥불이 덜 줄어요',m:2},fence:{e:'🚧',en:'Strong fences!',ko:'울타리가 더 튼튼해요',m:1},
 sword:{e:'🗡️',en:'Big swing!',ko:'칼이 더 넓게 닿아요',m:1},feet:{e:'👟',en:'Fast feet!',ko:'더 빨리 걸어요',m:1},
 pet:{e:'🐾',en:'Brave friends!',ko:'동물 친구 곁의 몬스터가 더 느려요',m:1},bat:{e:'🔋',en:'Long battery!',ko:'손전등이 오래가요',m:1,n:2}};
const torR=(lv,u)=>TORCH_R[lv||1]*(1+.2*(u|0));
/* 🗼 동물 친구 탑(4탄 셋째 묶음, docs/CAMP.md 19장): 구해 준 친구가 올라가 밤에 혼자 지켜요. 낮에 탑 옆에서 두 갈래(A·B) 중 하나로 한 번 키워요.
   세울 수 있는 수: 1장 2개, 2장 3개, 3장 4개. 몬스터는 탑을 부수지 않아요 */
const TOWERS={arrow:{fr:'fox',e:'🏹',n:'화살 탑',en:'arrow tower',d:'가까운 몬스터를 쏴요',need:{wood:4,stone:2},A:['멀리 쏘기','🔭'],B:['빨리 쏘기','⚡']},
 water:{fr:'duck',e:'💦',n:'물방울 탑',en:'water tower',d:'맞은 몬스터가 느려져요',need:{wood:3,stone:3},A:['넓게 뿌리기','🌊'],B:['꽁꽁 멈추기','🧊']},
 song:{fr:'rabbit',e:'🎵',n:'노래 탑',en:'song tower',d:'둘레 친구의 하트를 채워요',need:{wood:3,berry:3},A:['하트 더 빨리','💖'],B:['넓게 들려요','📢']},
 light:{fr:'owl',e:'🔦',n:'빛 탑',en:'light tower',d:'그림자를 비춰요(빛 하나)',need:{wood:3,stone:2},A:['빛 하나 더','💡'],B:['멀리 비추기','🔭']}};
const TW_UPC={wood:3,stone:3},towMax=n=>1+CHAP(n);
const towR=t=>t.k==='arrow'?(t.br==='A'?380:260):t.k==='water'?(t.br==='A'?240:220):t.k==='song'?(t.br==='B'?320:200):(t.br==='B'?420:300);
Object.keys(TOWERS).forEach(k=>{const T=TOWERS[k];RECIPES.push({id:'w_'+k,tow:k,n:T.n,e:T.e,d:T.d,need:T.need})});
/* 길 잃은 동물 친구 4마리: [단어, 그림, 구하면 주는 도움] */
const FRIENDS=[['rabbit','🐰','하트가 1개 더 생겨요'],['fox','🦊','나무를 1개 더 주워요'],['duck','🦆','딸기를 1개 더 주워요'],['owl','🦉','밤에 모닥불 빛이 넓어져요']];
const FR=k=>FRIENDS.find(f=>f[0]===k)||FRIENDS[0];
const TENTS=[[CX-280,CY-150],[CX+280,CY-150],[CX-300,CY+170],[CX+300,CY+170]];
/* 알에서 태어나는 동물 친구: 아기→어린이→다 큼 */
const PETK={chick:['🐣','🐥','🐔'],cat:['🐱','🐱','🐈'],dog:['🐶','🐶','🐕']};
const NESTS=[[CX-130,CY+135],[CX,CY+160],[CX+130,CY+135]];
const NEEDK=['hungry','sleepy','thirsty','sad','cold'],NEED_E={hungry:'😋',sleepy:'😴',thirsty:'🥤',sad:'😢',cold:'🥶'};
/* 냇가 징검다리(하루 한 번) */
const CREEK={x:1700+OX,y0:420+OY,y1:980+OY},STONE={x:1700+OX,y:700+OY};
/* 넓어진 맵의 네 구역. 끝마다 순간이동 돌(TPS)이 있고, 한 번 깨우면 캠프의 같은 색 돌(TPC)과 오갈 수 있어요 */
const ZONES=[{k:'forest',n:'숲',to:'숲으로',e:'🌲',c:'#6fb85a',r:[60,80,1100+MDX,880+MDY],pool:['tree','wood']},{k:'cave',n:'동굴',to:'동굴로',e:'🪨',c:'#b9a88a',r:[1900+MDX,80,W-60,880+MDY],pool:['rock']},
 {k:'beach',n:'바닷가',to:'바닷가로',e:'🏖️',c:'#f1dca0',r:[60,1240+MDY,1100+MDX,H-60],pool:['crab','fish','boat']},{k:'snow',n:'눈밭',to:'눈밭으로',e:'⛄',c:'#eef5ff',r:[1900+MDX,1240+MDY,W-60,H-60],pool:['snow','ice','cold']}];
/* 구역 돌: 구역 안 같은 자리(예전 380·330 등과 같은 비율) */
const TPS=ZONES.map((Z,i)=>{const [x0,y0,x1,y1]=Z.r;return {x:Math.round(x0+(x1-x0)*(i%2?.692:.308)),y:Math.round(y0+(y1-y0)*(i<2?.3125:.675))}});
const TPC=[{x:CX-420,y:CY-320},{x:CX+420,y:CY-320},{x:CX-420,y:CY+340},{x:CX+420,y:CY+340}];
/* ---------- 7탄 셋째 묶음 (docs/CAMP.md 30장): 넓어진 맵(4880×3380) · 🌸 꽃 정원(🗝️ 열쇠·비밀 문) · 🦘 점프 패드 · 🛷 썰매 언덕 · 🚃 광산 수레 · 🎵 음악 징검다리 · 📦 밀기 상자 ---------- */
const GDN={x0:CX-380,y0:CY+700,x1:CX+380,y1:CY+1450},GATE={x:CX,y:CY+700};
const KFL=[['red','🌹',{x:CX-720,y:CY+380}],['yellow','🌻',{x:CX+720,y:CY+420}],['purple','🪻',{x:CX-180,y:CY-640}]],keyLine=c=>`The key is under the ${KFL[c][0]} flower.`;
const MUS=['red','orange','yellow','green','blue'].map((c,i)=>({x:CX-240+i*120,y:CY+900+(i%2?34:0),c,col:['#ff6b6b','#ffa94d','#ffd43b','#69db7c','#4dabf7'][i]})),MSIGN={x:CX-330,y:CY+800};
const BPA={x0:CX+60,y0:CY+1010,x1:CX+360,y1:CY+1420},BPB=[{x:CX+150,y:CY+1090},{x:CX+270,y:CY+1180}],BPP=[{x:CX+130,y:CY+1350},{x:CX+300,y:CY+1350}],BSIGN={x:CX+20,y:CY+1050};
const PADS=[[CREEK.x-120,CY-120,0],[CREEK.x+120,CY-60,Math.PI],[CX-560,CY-430,-2.4],[CX-300,CY+1250,-Math.PI/2],[TPS[2].x+180,TPS[2].y-160,-.8],[TPS[3].x-220,TPS[3].y-60,Math.PI]].map(([x,y,a])=>({x:Math.round(x),y:Math.round(y),a})),PAD_D=420,PAD_T=.7;
const SLOPE=(()=>{const [x0,y0,x1,y1]=ZONES[3].r,c=Math.round(x0+(x1-x0)*.55);return {x0:c-170,x1:c+170,y0:y0+160,y1:Math.min(y1-80,y0+1060)}})(),SLED={x:Math.round((SLOPE.x0+SLOPE.x1)/2),y:SLOPE.y0-30};
const MCS={x:CX+600,y:CY+200},MCJ={x:CX+890,y:CY+110},MCL={x:MCS.x-90,y:MCS.y+10},
 MCE=[{x:Math.round(TPS[1].x-260),y:Math.round(TPS[1].y+260),w:'Cave'},{x:SLED.x-220,y:SLED.y-40,w:'Snow'}],mcPath=(d,back)=>{const p=[MCS,MCJ,MCE[d]];return back?p.slice().reverse():p};
let myMove=null,padCd=0;
/* ---------- 8탄 (docs/CAMP.md 31장): 🧱 블록 빈터 · 🤝 문장 돌 · 💡 가로등 · 📮 부탁 우체통 · 🙈 숨바꼭질 자리 · ⛄ 그림책 선물 자리 · 🌌 끝없는 밤 ---------- */
const BLOT={x0:CX-920,y0:CY-120},BLOTW=CAMPL.BW*CAMPL.BC,BLOTH=CAMPL.BH*CAMPL.BC,TSTONE={x:CX-560,y:CY+220},FIXP={x:CX+290,y:CY-390},MAILB={x:CX+560,y:CY+60},SNOWP={x:CX+60,y:CY-160},VISP={x:CX+110,y:CY+75};
const BLKEY='lulu-camp-blocks',BESTKEY='lulu-camp-best',ENDKEY='lulu-camp-endless',DYKEY='lulu-camp-dn';
const HSPOT=[['pot',()=>POT],['board',()=>BOARD],['statue',()=>STATUE],['fire',()=>({x:CX,y:CY})],['cart',()=>MCS],['lamp',()=>FIXP],['mailbox',()=>MAILB]];
const HIDERS=['🐿️','🦔','🐥','🐰','🦊','🐧'],hidePos=h=>{const o=HSPOT[h.s][1](),P0=CAMPL.PREPS[h.p];return {x:o.x+P0[1],y:o.y+P0[2]}};
const SPELL_CD=25,EMO_T=2.4,HIDE_N=3,PAIR_N=3,IG_N=3,FIX_N=2,FIXR=270;
const ECARDS={fast:['💨','Fast night!','몬스터가 빨라요'],many:['👾','Busy night!','몬스터가 더 많이 와요'],tough:['🛡️','Tough night!','몬스터가 더 튼튼해요'],dark:['🌑','Dark night!','아주 깜깜해요 · 🔦 빛이 중요해요']};
const bossOf=(n,en)=>BOSSN[n]||(en&&n>LAST&&n%5===0?['shroomboss','boss','moonboss'][(n/5|0)%3]:'');
const inLot=(o,m)=>o.x>BLOT.x0-(m|0)&&o.x<BLOT.x0+BLOTW+(m|0)&&o.y>BLOT.y0-(m|0)&&o.y<BLOT.y0+BLOTH+(m|0);
const CRL={torch:'Make a torch.',fence:'Make a fence.',ammo:'Make five arrows.',log:'Put wood on the fire.',juice:'Make berry juice.',lamp:'Make a lamp.',bigfence:'Make a big fence.',plank:'Make a plank.',brick:'Make a brick.',sfence:'Make a strong fence.',zone:'Make our camp big.',bag:'Make my bag big.'};
const crLine=r=>CRL[r.id]||(r.trap?'Make a trap.':r.tow?'Build a tower.':r.dec?({bench:'Make a bench.',bed:'Make a flower bed.',fount:'Make a fountain.'}[r.dec]||''):'');
function gardenClamp(o,open){if(open)return;const m=22;if(o.x>GDN.x0-m&&o.x<GDN.x1+m&&o.y>GDN.y0-m&&o.y<GDN.y1+m){const d=[o.x-(GDN.x0-m),GDN.x1+m-o.x,o.y-(GDN.y0-m),GDN.y1+m-o.y],k=d.indexOf(Math.min(...d));if(k===0)o.x=GDN.x0-m;else if(k===1)o.x=GDN.x1+m;else if(k===2)o.y=GDN.y0-m;else o.y=GDN.y1+m}}
/* 몬스터가 나오는 테두리: 맵 끝보다 조금 안쪽(맵이 넓어져도 오는 시간이 비슷하게) */
const SB={x0:OX-250,x1:W-OX+250,y0:OY-220,y1:H-OY+220};
/* 캠프 꾸미기 장식: [영어 이름, 그림, 종류, 색] */
const DECO=[['red flag','🚩','flag','#ff4f6d'],['blue flag','🚩','flag','#4f8bff'],['yellow flag','🚩','flag','#ffc23a'],['pink flowers','🌸','flower','🌸'],['yellow flowers','🌼','flower','🌼'],
 ['star lights','⭐','lights','#fff2a8'],['pink lights','💡','lights','#ff9ec0'],['green tent','⛺','tent','#3cc9a0'],['purple tent','⛺','tent','#a68cff'],['blue tent','⛺','tent','#5aa8ff']];
/* 루루 패션쇼 옷장: [영어, 그림, 색] */
const FS={hat:[['hat','👒','yellow'],['cap','🧢','blue'],['crown','👑','yellow'],['bow','🎀','red']],neck:[['scarf','🧣','red'],['glasses','👓','black'],['flower','🌸','pink']],
 body:[['dress','👗','blue'],['shirt','👕','blue'],['coat','🧥','brown']],feet:[['boots','👢','brown'],['shoes','👟','blue'],['socks','🧦','red']]};
const FSLOT=[['hat','모자'],['neck','얼굴·목'],['body','옷'],['feet','신발']];
const THEMES=[['Something red!','🔴',i=>i[2]==='red'],['Something blue!','🔵',i=>i[2]==='blue'],['Ready for snow!','❄️',i=>['scarf','coat','boots','hat'].includes(i[0])],['Party time!','🎉',i=>['crown','dress','bow','flower'].includes(i[0])]];
const SAVEKEY='lulu-camp',MEKEY='lulu-camp-me',PETKEY='lulu-camp-pets',DECOKEY='lulu-camp-deco',DAILYKEY='lulu-camp-daily',TUTKEY='lulu-camp-tut';
const Q=new URLSearchParams(location.search);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- 내 설정 ---------- */
let ME={char:'lulu',level:'easy',diff:'normal',role:'wood'};try{const m=JSON.parse(localStorage.getItem(MEKEY)||'{}');if(CHARS.some(c=>c[0]===m.char))ME.char=m.char;if(LEVELS.some(l=>l[0]===m.level))ME.level=m.level;if(DIFFS.some(d=>d[0]===m.diff))ME.diff=m.diff;if(ROLES.some(r=>r[0]===m.role))ME.role=m.role}catch(e){}
const saveMe=()=>{try{localStorage.setItem(MEKEY,JSON.stringify(ME))}catch(e){}};
ME.look=CAMPL.lookStr(CAMPL.lookGet());
/* 예전(작은 맵) 저장: 세운 것들의 자리를 새 맵 가운데로 옮겨요 */
/* 예전 저장의 자리 옮기기: mv 0·1 은 3000×2100 기준, mv 2 는 3900×2700 기준(MDX 450·MDY 300) */
function mapMig(s){const v=s.mv|0;if(v>=MAPV)return s;const ox=MDX-(v>=2?450:0),oy=MDY-(v>=2?300:0);const mv=(a,i)=>{if(Array.isArray(a)&&typeof a[i]==='number'){a[i]+=ox;a[i+1]+=oy}};
 (s.torches||[]).forEach(a=>mv(a,0));(s.fences||[]).forEach(a=>mv(a,0));(s.tr||[]).forEach(a=>mv(a,1));(s.tow||[]).forEach(a=>mv(a,1));(s.dec||[]).forEach(a=>mv(a,1));s.mv=MAPV;return s}
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVEKEY)||'null');if(s&&s.v===1&&Number.isInteger(s.night)&&s.night>=1&&(s.night<=LAST||s.en&&s.night<=999))return mapMig(s)}catch(e){}return null}
function loadDeco(){const d=LS.get(DECOKEY,[]);return Array.isArray(d)?d.filter(l=>DECO.some(x=>x[0]===l)).slice(-5):[]}

/* ---------- 효과음 ---------- */
/* 같은 효과음이 아주 빨리 겹치면(물총·탑이 여러 번 맞힐 때) 70ms 안에 한 번만: 소리 끊김·버벅임 줄이기 */
const SFXT={};function sfx(k){const nw=performance.now();if(nw-(SFXT[k]||0)<70)return;SFXT[k]=nw;try{const a=ac(),t=a.currentTime;const N={pop:[[660,.06],[990,.08]],hit:[[220,.07]],hurt:[[300,.1],[200,.14]],build:[[523,.08],[784,.12]],night:[[330,.2],[247,.3]],day:[[523,.12],[659,.12],[784,.2]],shoot:[[880,.05]],boom:[[160,.12]],up:[[523,.08],[659,.08],[784,.08],[1047,.2]],n0:[[523,.32]],n1:[[587,.32]],n2:[[659,.32]],n3:[[698,.32]],n4:[[784,.32]]}[k]||[[600,.08]];
 let o=0;N.forEach(([f,d])=>{const os=a.createOscillator(),g=a.createGain();os.type=k==='hit'||k==='boom'?'square':'triangle';os.frequency.value=f;g.gain.setValueAtTime(.0001,t+o);g.gain.exponentialRampToValueAtTime(k==='hit'?.08:.16,t+o+.01);g.gain.exponentialRampToValueAtTime(.0001,t+o+d);os.connect(g).connect(a.destination);os.start(t+o);os.stop(t+o+d+.02);o+=d*.8})}catch(e){}}

/* ---------- 화면 전환 ---------- */
const SCREENS=['lobby','wait','joinS','game','end'];
function show(id){SCREENS.forEach(s=>$(s).hidden=s!==id);document.body.classList.toggle('playing',id==='game');if(id==='game'){musGo();tutStart()}}
/* 배경 음악 (shared/music.js 엔진에 캠프 곡 3개를 더함). 켜고 끄기는 캠프만의 기록 lulu-camp-music 에 저장 */
const HAS_MUS=typeof mus!=='undefined';
if(HAS_MUS){Object.assign(SONGS,{
 campDay:{bpm:96,steps:64,vol:.06,mel:[67,0,72,0,74,0,76,0,74,0,72,0,69,0,67,0,69,0,72,0,74,0,72,0,69,0,67,0,64,0,0,0,67,0,72,0,74,0,76,0,79,0,76,0,74,0,72,0,74,0,76,0,74,0,72,0,69,0,72,0,0,0,0,0],roots:[48,53,45,43,48,53,43,48]},
 campNight:{bpm:88,steps:64,vol:.055,beat:1,mel:[69,0,0,72,0,0,76,0,74,0,72,0,71,0,0,0,69,0,0,72,0,0,76,0,77,0,76,0,74,0,0,0,72,0,0,76,0,0,79,0,77,0,76,0,74,0,72,0,71,0,72,0,74,0,71,0,69,0,0,0,0,0,0,0],roots:[45,45,41,41,48,43,40,45]},
 campBoss:{bpm:112,steps:64,vol:.055,beat:2,mel:[69,0,69,72,0,69,0,67,65,0,67,0,69,0,0,0,69,0,69,72,0,74,0,72,70,0,69,0,67,0,0,0,65,0,65,69,0,65,0,64,62,0,64,0,65,0,0,0,67,0,69,0,70,0,72,0,73,0,0,0,69,0,0,0],roots:[50,50,46,48,50,50,46,45]}});
 try{mus.on=localStorage.getItem('lulu-camp-music')!=='0'}catch(e){}
 mus.song='campDay';duckHook=on=>{try{duck(on)}catch(e){}}}
function musGo(){if(!HAS_MUS||!mus.on)return;try{mStart()}catch(e){}}
function campSong(){if(!HAS_MUS||!V)return;const n=(V.ph==='night'||V.ph==='fail')?(bossOf(V.night,V.en)?'campBoss':'campNight'):'campDay';if(mus.song!==n)musSong(n)}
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
 $('roles').innerHTML=ROLES.map(([w,en,e,s])=>`<button type="button" class="lv${ME.role===w?' on':''}" data-r="${w}"><b>${e} <span class="en">${en}</span></b><small>${s}</small></button>`).join('');
 $('chars').querySelectorAll('.ch').forEach(b=>b.onclick=()=>{ME.char=b.dataset.c;saveMe();lobby()});
 $('levels').querySelectorAll('.lv').forEach(b=>b.onclick=()=>{ME.level=b.dataset.l;saveMe();lobby()});
 $('roles').querySelectorAll('.lv').forEach(b=>b.onclick=()=>{ME.role=b.dataset.r;saveMe();try{CAMPW.speak(ROLES.find(r=>r[0]===ME.role)[1])}catch(e){}lobby()});
 $('diffs').innerHTML=DIFFS.map(([w,n,s])=>`<button type="button" class="lv${ME.diff===w?' on':''}" data-d="${w}"><b>${n}</b><small>${s}</small></button>`).join('');
 $('diffs').querySelectorAll('.lv').forEach(b=>b.onclick=()=>{ME.diff=b.dataset.d;saveMe();lobby()});
 const s=loadSave(),bst=LS.get(BESTKEY,0)|0;$('saveNote').textContent=(s?`저장된 판: ${s.en?'🌌 끝없는 밤':CHAPN[CHAP(s.night)]} · ${s.night}번째 밤 전 낮 · 단어 카드 ${s.words.length}장`:'')+(bst?` · 🌌 끝없는 밤 최고 ${bst}밤`:'');
 const pets=LS.get(PETKEY,{pets:[]});$('petNote').textContent=Array.isArray(pets.pets)&&pets.pets.length?'우리 동물 친구: '+pets.pets.filter(p=>p&&PETK[p.k]).map(p=>PETK[p.k][Math.min(2,p.stage|0)]).join(' '):'';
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
/* 날씨 밤: 비(불이 빨리 줄어요)·눈(몬스터가 느려요). 무지개 낮: 상자 2배 */
const weatherFor=n=>{if(n<2||bossOf(n,G&&G.en))return '';const r=rng(n*31+7)();return r<.22?'rain':r<(CHAP(n)===2?.55:.4)?'snow':''};
const rainbowDay=n=>n>=2&&!bossOf(n,G&&G.en)&&rng(n*53+5)()<.22;
/* 몬스터가 주로 오는 두 방향(낮 끝에 미리 보여 줘요). 0왼쪽 1오른쪽 2위 3아래 */
function sidesFor(n){const r=rng(n*97+3);const a=r()*4|0;let b=r()*4|0;if(b===a)b=(a+1+(r()*3|0))%4;return [a,b]}
const SIDEP=[[SB.x0+80,CY],[SB.x1-80,CY],[CX,SB.y0+90],[CX,SB.y1-70]];
function newPlayer(id,info){return {id,char:info.char,level:info.level,role:info.role||'wood',x:CX+(id?60:-60),y:CY+90,hp:3,mhp:3,down:false,quiz:false,cd:0,hurt:0,face:1,mx:0,my:0,on:true,tp:1,anim:0,wp:'sword',star:0,slowT:0,fl:0,bat:100,la:0,ba:0,as:0,look:typeof info.look==='string'?CAMPL.lookStr(CAMPL.lookParse(info.look)):'',em:'',emT:0,emAt:-9,spT:0}}
function newWorld(save){
 const ps=LS.get(PETKEY,{pets:[],eggs:[]});
 G={ph:'day',night:save?save.night:1,t:DAY_LEN,fire:save?save.fire:100,inv:invFix(save&&save.inv),
  res:[],chests:[],torches:save?save.torches.map(([x,y,lv,l])=>({x,y,lv:Math.min(3,lv|0)||1,l:l?1:0})):[],fences:save?save.fences.map(([x,y,hp,lv])=>({id:nid(),x,y,hp,lv:Math.min(4,lv|0)||1})):[],
  mons:[],arrows:[],booms:[],traps:save&&Array.isArray(save.tr)?save.tr.filter(a=>Array.isArray(a)&&TRAPS[a[0]]).slice(0,TRAP_MAX).map(a=>({id:nid(),k:a[0],x:+a[1]||CX,y:+a[2]||CY,u:a[3]|0||TRAPS[a[0]].u,hp:a[4]|0||BELL_HP})):[],words:save?[...save.words]:[],nightWords:0,players:[newPlayer(0,ME)],quizzes:{},spawnLeft:0,spawnT:0,bossT:0,phT:0,resDirty:true,ck:null,diff:ME.diff,
  fireLv:save&&Math.min(FIRE_MAX,save.fireLv|0)||1,fireXp:save&&save.fireXp|0||0,fireReady:false,fireDone:[],
  saved:save&&Array.isArray(save.saved)?save.saved.filter(k=>FRIENDS.some(f=>f[0]===k)):[],lost:null,
  wc:save&&save.wc&&typeof save.wc==='object'?{...save.wc}:{},gold:0,up:upFix(save&&save.up),uc:null,tow:towFix(save&&save.tow),
  pets:(Array.isArray(ps.pets)?ps.pets:[]).filter(p=>p&&PETK[p.k]).slice(0,3).map((p,i)=>({id:nid(),k:p.k,stage:Math.min(2,p.stage|0),grow:p.grow|0,need:null,needT:20+i*9,helpT:30,x:NESTS[i][0],y:NESTS[i][1],f:1})),
  eggs:(Array.isArray(ps.eggs)?ps.eggs:[]).slice(0,3).map(e=>({id:nid(),n:Math.max(1,e&&e.n|0)})),
  weather:'',rainbow:false,stoneDone:false,sides:[0,1],deco:loadDeco(),tps:save&&Array.isArray(save.tps)?save.tps.filter(k=>ZONES.some(z=>z.k===k)):[],ce:0,clk:0,missed:[],rec:{},fails:{},easeN:0,lg:null,tm:null,hw:null,tw:null,rv:null,nr:null,daily:LS.get(DAILYKEY,'')!==today(),warned:false};
 extraInit(save);fiveInit(save);sixInit(save);sevenInit(save);eightInit(save);nineInit(save);
 while(G.pets.length+G.eggs.length>3)G.eggs.pop();
 G.gold=Object.values(G.wc).filter(n=>n>=3).length;
 if(guestInfo&&ROLE==='host')G.players[1]=newPlayer(1,guestInfo);
 startDay(true)}
function alive(){return G.players.filter(p=>p&&p.on)}
function towFix(a){return Array.isArray(a)?a.filter(o=>Array.isArray(o)&&TOWERS[o[0]]).slice(0,4).map(o=>({id:nid(),k:o[0],x:Math.max(40,Math.min(W-40,+o[1]||CX)),y:Math.max(80,Math.min(H-30,+o[2]||CY)),lv:o[3]===2?2:1,br:o[4]==='A'||o[4]==='B'?o[4]:'',cd:0})):[]}
function upFix(o){const r={};if(o&&typeof o==='object')Object.keys(UPS).forEach(k=>{const n=o[k]|0;if(n>0)r[k]=Math.min(UPS[k].m,n)});return r}
const U=k=>(G&&G.up&&G.up[k])|0;
const has=k=>G.saved.includes(k);
function startDay(first){
 G.ph='day';G.t=DAY_LEN;G.mons=[];G.arrows=[];G.booms=[];G.nightWords=0;G.weather='';G.stoneDone=false;G.warned=false;G.prep=false;
 G.rainbow=rainbowDay(G.night);G.sides=sidesFor(G.night);
 G.uc=null;if(!first&&G.night>=2&&G.night<=LAST)upOffer();
 if(!first)fiveMorning();
 G.nc=pickNc(G.night);eightDay(first);nineDay(first);if(G.nc){G.lastNc=G.nc;if(G.nc==='windy')G.sides=[0,1,2,3];const C0=NCARDS[G.nc];setTimeout(()=>{if(G&&G.ph==='day'&&G.nc===C0.k0)bannerAll(`🌙 오늘 밤 카드: ${C0.e} ${C0.en}`,`${C0.ko} · ${C0.tip}`,4600)},first?6500:1200)}
 const r=rng(G.night*7919+11);G.res=[];G.chests=[];
 const bad=(x,y)=>Math.hypot(x-CX,y-CY)<230||Math.abs(x-CREEK.x)<90&&y>CREEK.y0-40&&y<CREEK.y1+40||Math.hypot(x-POND.x,y-POND.y)<150||Math.hypot(x-ISLE.x,y-ISLE.y)<ISLE.r+60||x>1290+OX&&x<1670+OX&&y>280+OY&&y<740+OY||Math.hypot(x-TWIN.x,y-TWIN.y)<200||Math.hypot(x-RVP.x,y-RVP.y)<80||Math.hypot(x-POT.x,y-POT.y)<110||Math.hypot(x-BOARD.x,y-BOARD.y)<110||TPS.some(t=>Math.hypot(x-t.x,y-t.y)<110)||TPC.some(t=>Math.hypot(x-t.x,y-t.y)<90)
  ||HSITES.some(h=>Math.hypot(x-h.x,y-h.y)<120)||Math.abs(y-PLOTS[0].y)<70&&Math.abs(x-CX)<200||Math.hypot(x-BIGTENT.x,y-BIGTENT.y)<100||Math.hypot(x-TREE.x,y-TREE.y)<90||G.tow.some(t=>Math.hypot(x-t.x,y-t.y)<70)||Math.hypot(x-ISL2.x,y-ISL2.y)<SEA_R+60||Math.hypot(x-DOCK.x,y-DOCK.y)<110||Math.hypot(x-PHOTO.x,y-PHOTO.y)<100||Math.hypot(x-LH.x,y-LH.y)<120||x>GDN.x0-70&&x<GDN.x1+70&&y>GDN.y0-70&&y<GDN.y1+70||x>SLOPE.x0-50&&x<SLOPE.x1+50&&y>SLOPE.y0-80&&y<SLOPE.y1+50||PADS.some(o=>Math.hypot(x-o.x,y-o.y)<90)||KFL.some(f=>Math.hypot(x-f[2].x,y-f[2].y)<150)||[MCS,MCJ,MCL,SLED,...MCE].some(o=>Math.hypot(x-o.x,y-o.y)<170)||Math.hypot(x-STATUE.x,y-STATUE.y)<110||G.dec.some(o=>Math.hypot(x-o.x,y-o.y)<70)||inLot({x,y},70)||[TSTONE,FIXP,MAILB,SNOWP,VISP].some(o=>Math.hypot(x-o.x,y-o.y)<110)||Math.abs(fwD(x,y))<125||PL9.some(o=>Math.hypot(x-o.x,y-o.y)<150)||Math.hypot(x-HQ.x,y-HQ.y)<150||FW_TOWI.some(i=>{const q=fwPos(i,.7);return Math.hypot(x-q.x,y-q.y)<140});
 const place=(min)=>{for(let k=0;k<60;k++){const x=80+r()*(W-160),y=90+r()*(H-170);if(bad(x,y))continue;if(G.res.concat(G.chests).some(o=>Math.hypot(o.x-x,o.y-y)<min))continue;return [x,y]}return [80+r()*(W-160),90+r()*(H-170)]};
 /* 구역마다 많은 재료: 숲 나무, 동굴 돌, 바닷가 딸기, 눈밭(2장부터) 돌 */
 const zone=(i,min)=>{const R=ZONES[i].r;for(let k=0;k<40;k++){const x=R[0]+r()*(R[2]-R[0]),y=R[1]+r()*(R[3]-R[1]);if(bad(x,y))continue;if(G.res.concat(G.chests).some(o=>Math.hypot(o.x-x,o.y-y)<min))continue;return [x,y]}return place(min)};
 const bias={tree:[0,.45],rock:[1,.45],bush:[2,.4]};
 [['tree',62],['rock',40],['bush',34]].forEach(([k,n])=>{for(let i=0;i<n;i++){const b=bias[k];const snow=k==='rock'&&CHAP(G.night)>=2&&r()<.3;const [x,y]=snow?zone(3,80):r()<b[1]?zone(b[0],80):place(80);G.res.push({id:nid(),k,x,y,a:RES[k].a})}});
 for(let i=0;i<(G.rainbow?12:8);i++){const [x,y]=place(110);G.chests.push({id:nid(),x,y})}
 {const [x,y]=zone(1,110);G.chests.push({id:nid(),x,y})}
 missionDay(r,zone,place);
 G.ms={seq:musSeq(),i:0,done:0};G.bp={b:BPB.map(o=>({...o})),done:0,pr:[0,0]};{let sx=SLED.x;G.sst=[0,1,2,3,4,5].map(i=>{sx=Math.max(SLOPE.x0+40,Math.min(SLOPE.x1-40,sx+(r()-.5)*180));return {id:nid(),x:Math.round(sx),y:Math.round(SLOPE.y0+120+i*(SLOPE.y1-SLOPE.y0-180)/5),got:0}})}
 if(G.gk>=2)for(let i=0;i<5;i++)G.res.push({id:nid(),k:'bush',x:Math.round(GDN.x0+70+i*60),y:Math.round(GDN.y0+380+(i%2)*170),a:RES.bush.a});
 if(G.daily)G.chests.push({id:nid(),x:CX+175,y:CY-70,g:1});
 extraDay(r,place,first);
 /* 길 잃은 친구: 아직 못 구한 친구 하나가 캠프에서 먼 큰 나무 옆에 있어요 */
 G.lost=null;const left=FRIENDS.filter(f=>!has(f[0]));
 if(left.length){const trees=G.res.filter(o=>o.k==='tree'&&Math.hypot(o.x-CX,o.y-CY)>560);const t=trees.length?trees[r()*trees.length|0]:{x:300+OX,y:300+OY};G.lost={k:left[0][0],x:Math.max(60,Math.min(W-60,t.x+34)),y:Math.max(100,Math.min(H-40,t.y+12))}}
 G.pets.forEach(pt=>pt.rider=null);G.players.forEach((p,i)=>{if(!p)return;p.isl=0;p.ride=null;p.mhp=(has('rabbit')?4:3)+U('heart');p.down=false;p.hp=p.mhp;p.quiz=false;p.x=CX+(i?60:-60);p.y=CY+90;p.tp++});
 G.resDirty=true;
 if(!(G.night===1&&first&&!G.words.length))bannerAll((G.night%5===1&&G.night>1?CHAPN[CHAP(G.night)]+' · ':'')+`${G.night}번째 낮`,bossOf(G.night,G.en)?`오늘 밤에는 ${BOSS[bossOf(G.night,G.en)].n} 이 와요! 준비해요`:G.rainbow?'🌈 무지개 낮! 상자가 2배예요':'재료를 모으고 캠프를 지켜요',2600);
 if(G.rainbow)setTimeout(()=>{if(G&&G.ph==='day')weatherQuizAll('rainbow')},5200);
 if(G.night>=LH_N&&!G.lh.lv&&!Object.keys(G.lh.g).length)setTimeout(()=>{if(G&&G.ph==='day')bannerAll('🗼 새로 생겼어요: 등대 터!','모닥불 아래쪽에 등대를 지으면 밤에 빛이 빙글 돌아요',4000)},G.rainbow?9000:5600);
 if(G.gNote&&G.gk<2){G.gNote=false;setTimeout(()=>{if(G&&G.ph==='day')bannerAll('🌸 캠프 아래에 꽃 정원이 생겼어요!','문 앞 📜 쪽지를 읽고 🗝️ 열쇠를 찾아요',4200)},first?8000:3200)}
 if(G.bagNote){G.bagNote=false;setTimeout(()=>{if(G&&G.ph==='day')bannerAll(`🎒 이제 가방이 있어요 (${BAGC[G.bag]}개까지)`,'나무·돌·딸기는 가방만큼 들어요 · 🔨 만들기에서 가방을 키워요',4200)},G.rainbow?13000:10000)}
 sfxAll('day')}
function checkpoint(){return JSON.stringify({fire:G.fire,inv:G.inv,torches:G.torches,fences:G.fences,traps:G.traps,tow:G.tow,su:G.su,zl:G.zl,dec:G.dec,fw:G.fw})}
function startNight(){
 const n=G.night,two=alive().length>1,bk=bossOf(n,G.en);
 G.ph='night';G.t=bk?0:nightLen(n);G.ck=checkpoint();
 G.players.forEach(p=>{if(p&&p.isl){p.isl=0;p.x=DOCK.x+40;p.y=DOCK.y+40;p.vx=p.vy=0;p.tp++}});
 G.spawnLeft=Math.round(Math.min(40,4+3*n)*(two?1.4:1)*diffK());if(bk)G.spawnLeft=Math.round((n===LAST?10:6)*diffK());
 if(G.en&&G.ec==='many'&&!bk)G.spawnLeft=Math.round(G.spawnLeft*1.35);
 G.spawnT=1.5;G.bossT=7;G.spawnGap=(bk?40:nightLen(n))*.72/G.spawnLeft;G.goo=[];
 G.chests=G.chests.filter(c=>c.g);G.resDirty=true;G.weather=weatherFor(n);if(G.fest==='xmas'&&!G.weather&&!bk&&Math.random()<.5)G.weather='snow';
 if(bk){const b=spawn(bk);b.mhp=b.hp=Math.round(MON[bk].hp*(two?1.4:1)*diffK()*(n>LAST?1+.08*(n-LAST):1));b.wkT=6}
 if(G.easeN===n)G.spawnLeft=Math.round(G.spawnLeft*.65);
 G.shinyT=n>=SHINY_N&&!bk?8+Math.random()*12:0;
 if(n>=2&&TUT&&!TUT.rs){TUT.rs=1;tutSave();setTimeout(()=>{if(G&&G.ph==='night')bannerAll('🌀 구르기 · ⚡ 필살기','🌀 를 누르면 휙 굴러 피하고, 몬스터를 치면 ⚡ 가 차요',4000)},2500)}
 G.carts=n>=WAVE_N?[0,0,0,0]:[1,1,1,1];G.balls=[];G.drops=[];G.wv=n>=WAVE_N&&!bk?{st:0,at:Math.round(nightLen(n)*.45),t:0,left:0,gap:0}:null;
 ncNight(n,two);
 G.shLeft=Math.round(shadowN(n)*(two?1.5:1));if(G.easeN===n)G.shLeft=Math.max(0,G.shLeft-1);G.shBig=BIGSHADOW[n]?1:0;G.shT=9;
 nightRoles();
 const wsub={rain:"🌧️ It's rainy! 불이 빨리 줄어요",snow:"❄️ It's snowy! 몬스터가 느려요"}[G.weather];
 bannerAll(bk?(n===LAST?'마지막 밤!':`${n}번째 밤: 보스가 와요!`):`${n}번째 밤이에요!`,bk?`${BOSS[bk].n} 을 물리쳐요!`+(BOSS[bk].weak?' ✨ 반짝일 때 쳐요':''):wsub||'모닥불을 지켜요!',2600);sfxAll('night');
 if(G.weather)setTimeout(()=>{if(G&&G.ph==='night')weatherQuizAll(G.weather)},1200)}
function weatherQuizAll(w){alive().forEach(p=>{if(!p.down&&!p.quiz)quiz(p.id,{k:'weather',w},'🌦️ 날씨 문제',{type:'weather',w})})}
function spawn(k,nx,ny){const d=MON[k];let x,y;
 if(nx!=null){x=nx;y=ny}else{const side=Math.random()<.75?G.sides[Math.random()*G.sides.length|0]:Math.random()*4|0;x=side<2?(side?SB.x1:SB.x0):SB.x0+Math.random()*(SB.x1-SB.x0);y=side>=2?(side===2?SB.y0:SB.y1):SB.y0+Math.random()*(SB.y1-SB.y0)}
 const n=G.night,hp=BOSS[k]?d.hp:Math.round(d.hp*(1+.15*(n-1))*Math.max(.8,diffK()));
 const hp2=G.easeN===n&&!BOSS[k]?Math.max(1,Math.round(hp*.8)):hp;const m={id:nid(),k,x,y,hp:hp2,mhp:hp2,cd:0,slow:0,sp:1+.035*(n-1),ang:0};if(k==='wslime'){const l=CAMPW.LIST;m.w=l[Math.random()*l.length|0]}if(G.nc==='slow'&&!BOSS[k]&&!d.shade){m.sp*=.6;m.hp=m.mhp=Math.max(1,Math.round(m.hp*.7))}if(G.night>=ELITE_N&&nx==null&&!BOSS[k]&&!d.shade&&!d.shiny&&k!=='mini'&&Math.random()<(G.night>=12?.16:.11)){m.el=1;m.hp=m.mhp=Math.round(m.hp*2.2);
  if(!G.elSeen){G.elSeen=true;bannerAll('👑 왕관 몬스터가 왔어요!','더 튼튼하지만 잡으면 판자·벽돌을 줘요',3200)}}
 if(d.mole)m.ug=1;if(d.hop)m.hc=.6+Math.random()*.6;if(d.heal)m.hlT=3;
 if(G.en&&G.ec&&!BOSS[k]&&!d.shade){if(G.ec==='fast')m.sp*=1.25;else if(G.ec==='tough'){m.hp=m.mhp=Math.round(m.hp*1.3)}}
 if(NEWM.includes(k)&&!G.seenM.includes(k))G.seenM.push(k);if((k==='boar'||k==='beaver')&&G.fwSeen)fwSeen(k);
 G.mons.push(m);if(k==='bee'&&nx==null)for(let i=0;i<3;i++)spawn('bee',m.x+(Math.random()-.5)*70,m.y+(Math.random()-.5)*70);return m}
/* 밤이 깊을수록 강한 몬스터가 섞이고, 3번째 밤부터는 가끔 무리로 몰려와요 */
function pickMon(n){const r=Math.random(),h=diffK()>1.1?.08:0;
 if(n>=4&&G.fw&&G.fw.filter(w=>w.lv>0&&w.hp>0).length>=4&&Math.random()<.2)return n>=6&&Math.random()<.5?'boar':'beaver';
 /* 3탄 새 몬스터: 3번째 밤부터 섞여요(눈 오는 밤엔 눈 꼬마) */
 if((n>=3||G.weather==='snow')&&Math.random()<(n>=8?.45:.38)){const l=[];if(n>=3)l.push('spike');if(n>=4)l.push('shroom');if(n>=5)l.push('balloon');if(n>=6)l.push('turtle');if(n>=7)l.push('raccoon');if(n>=8)l.push('wslime');if(n>=11)l.push('cloud');if(n>=RAM_N)l.push('ram');if(n>=3)l.push('bee');if(n>=4)l.push('ghost');if(n>=5)l.push('mole');if(n>=6)l.push('snail');if(n>=8)l.push('moth');if(n>=9)l.push('hopper');if(G.weather==='snow')l.push('snowkid','snowkid');if(l.length)return l[Math.random()*l.length|0]}return n>=6&&r<.14+h?'golem':n>=4&&r<.3+h?'big':n>=3&&r<.5+h?'wolf':n>=2&&r<.68?'bat':'slime'}
function failNight(why){G.ph='fail';G.phT=4;G.fails[G.night]=(G.fails[G.night]|0)+1;bannerAll(why,'괜찮아요! 이번 밤 다시 해 봐요',3800);sfxAll('hurt')}
function retryNight(){const c=JSON.parse(G.ck);G.fire=c.fire;G.inv=c.inv;G.torches=c.torches;G.fences=c.fences;G.traps=c.traps||[];G.tow=c.tow||G.tow;if(c.su)G.su=c.su;if(c.zl!=null)G.zl=c.zl;if(c.dec)G.dec=c.dec;if(c.fw)G.fw=c.fw;G.booms=[];G.torches.forEach(t=>t.out=0);
 G.players.forEach((p,i)=>{if(!p)return;p.down=false;p.hp=p.mhp;p.quiz=false;p.up=0;p.x=CX+(i?60:-60);p.y=CY+90;p.tp++});G.mons=[];G.arrows=[];startNight();
 if(G.fails[G.night]===2&&G.easeN!==G.night){G.ce=-1;pzSet(true,0)}}
function dawn(){G.ph='dawn';G.tow.forEach(t=>t.on=0);G.phT=4;G.mons.forEach(m=>fxAll({k:'poof',x:m.x,y:m.y}));G.mons=[];G.arrows=[];G.booms=[];G.weather='';G.torches.forEach(t=>t.out=0);G.players.forEach(p=>{if(p){p.slowT=0;p.pw='';p.roll=0}});G.drops=[];G.balls=[];G.wv=null;
 G.goo=[];G.fire=Math.min(100,Math.max(50,G.fire+20));G.night++;if(G.en){const b=LS.get(BESTKEY,0)|0;if(G.night-1>b)LS.set(BESTKEY,G.night-1);G.best=Math.max(b,G.night-1)}G.garden.forEach(g=>{if(g.s===2)g.s=3});
 /* 알: 밤을 지날 때마다 한 칸씩, 다 되면 태어나요 */
 const ncl=ncDawn();
 let born='';G.eggs.forEach(e=>e.n--);G.eggs.filter(e=>e.n<=0).forEach(()=>{const ks=Object.keys(PETK);const k=ks[Math.random()*ks.length|0];const i=G.pets.length;G.pets.push({id:nid(),k,stage:0,grow:0,need:null,needT:15,helpT:30,x:NESTS[i%3][0],y:NESTS[i%3][1],f:1});born=k});G.eggs=G.eggs.filter(e=>e.n>0);
 if(born){bannerAll(`🐣 아기 ${born} 가 태어났어요!`,`${PETK[born][0]} 머리 위 그림을 보고 돌봐 줘요`+(ncl?' · '+ncl:''),4200);sfxAll('up')}
 else{const on=G.players.filter(o=>o&&o.on);const line=on.length>1?on.map(o=>{const r=G.rec[o.id]||{};const parts=[['🗡️',r.k],['🔦',r.l],['🌼',r.t],['🚧',r.f],['💖',r.r],['🃏',r.w]].filter(x=>x[1]>0).map(x=>x[0]+x[1]).join(' ');return nm(o)+(parts?' '+parts:' 💗')}).join(' · '):`이번 밤 단어 카드 +${G.nightWords} · 모두 ${G.words.length}장`;
  bannerAll(`${G.night-1}번째 밤을 버텼어요! 🌅`,line+(ncl?' · '+ncl:''),4200)}
 sfxAll('day');writeSave();writePets();
 /* 장이 끝나면(5·10번째 밤 뒤) 쉬어 갈지 물어봐요: 멈춤 판에 '계속하기 / 그만하기' */
 const done=G.night-1;if(done%5===0&&done<LAST){const ce=CHAP(done);setTimeout(()=>{if(G&&G.ph==='day'&&!G.pz){G.ce=ce;pzSet(true,0)}},4400)}}
function writeSave(){LS.set(SAVEKEY,{v:1,night:G.night,inv:G.inv,fire:Math.round(G.fire),torches:G.torches.map(t=>[t.x|0,t.y|0,t.lv||1,t.l?1:0]),fences:G.fences.map(f=>[f.x|0,f.y|0,Math.round(f.hp),f.lv||1]),words:G.words,
 fireLv:G.fireLv,fireXp:G.fireXp,up:G.up,tow:G.tow.map(t=>[t.k,t.x|0,t.y|0,t.lv,t.br||'']),saved:G.saved,wc:G.wc,gd:G.garden,st:G.stars,tr:G.traps.map(t=>[t.k,t.x|0,t.y|0,t.u,Math.round(t.hp||0)]),tps:G.tps,mv:MAPV,raft:G.raft?1:0,isl:G.isl,tqN:G.tqN|0,su:[G.su.lv,G.su.pt,G.su.rd],zl:G.zl,dec:G.dec.map(d=>[d.k,d.x|0,d.y|0]),bag:G.bag|0,lh:[G.lh.lv,G.lh.rd?1:0,G.lh.g],gk:[G.gk,G.gkc],bk:G.bk,en:G.en?1:0,fw:fwFix(G.fw),wt:G.wt,cl:G.cl,bl:G.bl.map(b=>[b.k,b.lv,b.p]),bpN:G.bpN|0})}
function writePets(){LS.set(PETKEY,{pets:G.pets.map(p=>({k:p.k,stage:p.stage,grow:p.grow})),eggs:G.eggs.map(e=>({n:e.n}))})}
function win(){if(G.ph==='win')return;try{writeSave();const es=LS.get(SAVEKEY,null);if(es){es.night=LAST+1;es.en=1;LS.set(ENDKEY,es)}}catch(e){}G.ph='win';G.phT=99;try{stkCheck()}catch(e){}try{localStorage.removeItem(SAVEKEY)}catch(e){}writePets();
 const ps=alive();const easy=ps.find(p=>p.level==='easy');
 const data={t:'end',words:G.words,gold:Object.keys(G.wc).filter(w=>G.wc[w]>=3),saved:G.saved,theme:Math.random()*THEMES.length|0,dresser:easy?easy.id:0,solo:ps.length<2,cst:G.stars|0,en:1};
 send(data);showEnd(data)}

/* 행동: 상황에 따라 줍기/열기/살리기/공격/불 키우기/구하기/돌보기/징검다리/강화 */
function near(list,x,y,r){let best=null,bd=r;for(const o of list){const d=Math.hypot(o.x-x,o.y-y);if(d<bd){bd=d;best=o}}return best}
function context(V,p,partners){ // V: 보기용 상태(호스트=G 와 같은 모양)
 if(!p)return null;
 const mate=partners.find(o=>o!==p&&o.on&&o.down&&Math.hypot(o.x-p.x,o.y-p.y)<90);
 if(p.down)return partners.filter(o=>o.on).length<2?{k:'self',l:'일어나기'}:{k:'wait',l:'도와줘!'};
 if(mate)return {k:'revive',l:'살리기',o:mate};
 if(p.up)return upCtx(V,p);
 const ch=near(V.chests,p.x,p.y,80);if(ch)return {k:'open',l:'열기',o:ch,e:ch.g?'✨':'🎁'};
 if(V.ph==='night'){const wp=p.wp||'sword',far=wp==='boom'||wp==='water',we=wp==='sword'?undefined:WPE(wp);
  /* 🔤 단어 슬라임은 단어를 맞히면 한 방 */
  const ws=near(V.mons.filter(o=>o.k==='wslime'),p.x,p.y,95);if(ws)return {k:'wq',l:'단어!',o:ws,e:'🔤'};
  if(wp==='star'&&(p.star|0)>=3&&near(V.mons.filter(o=>!MON[o.k].shade),p.x,p.y,280))return {k:'hit',l:'별 공격!',e:'🌟'};
  const m=near(V.mons.filter(o=>(far||!MON[o.k].fly)&&!MON[o.k].shade),p.x,p.y,far?360:95);if(m)return {k:'hit',l:far?(wp==='boom'?'던지기':'쏘기'):'공격',o:m,e:we};
  if(V.inv.ammo>0){const f=near(V.mons.filter(o=>!MON[o.k].shade),p.x,p.y,360);if(f)return {k:'shoot',l:'쏘기',o:f}}
  /* 🌑 그림자 옆에서 행동 버튼 = 손전등 켜기 */
  if(FL_ON(V.night)&&!p.fl&&near(V.mons.filter(o=>MON[o.k].shade),p.x,p.y,280))return {k:'flash',l:'비추기',e:'🔦'};
  const t=near(V.torches.filter(o=>o.out),p.x,p.y,75);if(t)return {k:'relight',l:'불 켜기',o:t,e:'🔥'};
  {const c9=fwCtx(V,p,true);if(c9)return c9}
  if(V.inv.wood>0){const f=near(V.fences.filter(o=>o.hp<(FENCE_HP[o.lv]||40)-1),p.x,p.y,70);if(f)return {k:'fix',l:'고치기',o:f,e:'🔧'}}}
 if(V.lost&&Math.hypot(V.lost.x-p.x,V.lost.y-p.y)<90)return {k:'rescue',l:'구하기',e:FR(V.lost.k)[1]};
 /* 💗 돌보기는 따로 있는 💗 버튼으로(행동 버튼은 나무 줍기 등에 그대로) */
 const X=V.x||{},day=V.ph==='day';
 if(day&&X.MB&&Math.hypot(X.MB[0]-p.x,X.MB[1]-p.y)<90)return {k:'mb',l:'마법 상자',e:'🔮'};
 if(day&&X.FE){const f=near(X.FE.filter(o=>!o.got),p.x,p.y,70);if(f)return {k:'find',l:'찾았다!',o:f,e:'🔍'}}
 if(V.br&&V.br.open&&!V.br.got&&Math.hypot(ISLE.x-p.x,ISLE.y-p.y)<95)return {k:'isle',l:'보물 상자',e:'💎'};
 if(V.ph==='day'&&V.fw&&fwE(p.x,p.y)<1&&fwD(p.x,p.y)>-60&&!nearOwn(V,p)){const c9=fwCtx(V,p,false);if(c9&&c9.k!=='info')return c9}
 if(V.ph==='day'&&!V.stoneDone&&Math.hypot(STONE.x-p.x,STONE.y-p.y)<95)return {k:'stones',l:'징검다리',e:'🪨'};
 if(Math.hypot(CX-p.x,CY-p.y)<125){
  if(V.fireReady&&!V.fireDone.includes(p.id))return {k:'fireq',l:'불꽃 문제',e:'🔥'};
  if(!V.fireReady&&V.fireLv<FIRE_MAX&&V.inv.wood>0)return {k:'feed',l:'불 키우기',e:'🪵'}}
 if(day){
  /* 8탄: 🤝 문장 돌 · 📮 우체통 · 💡 가로등 · 🧱 빈터 (🙈 숨은 친구는 그 자리에 서면 저절로 찾아요) */
  if(Math.hypot(TSTONE.x-p.x,TSTONE.y-p.y)<90){const PB=X.PB;if(Array.isArray(PB)&&Array.isArray(PB[2])&&PB[2].includes(p.id)&&!PB[4])return {k:'pairo',l:'문장 돌',e:'🤝'};if(PB)return {k:'info',l:'문장 돌',e:'🤝',m:'🤝 지금 문장을 만들고 있어요'};
   if((X.PN|0)>=PAIR_N)return {k:'info',l:'문장 돌',e:'🤝',m:'🤝 오늘 문장 돌은 다 했어요! 내일 또 와요'};return {k:'pair',l:'같이 문장',e:'🤝'}}
  if(Math.hypot(MAILB.x-p.x,MAILB.y-p.y)<85){if(X.IGB)return {k:'info',l:'우체통',e:'📮',m:'📮 부탁을 들어주는 중이에요'};if((X.MN|0)>=IG_N)return {k:'info',l:'우체통',e:'📮',m:'📮 오늘 부탁은 다 했어요! 내일 또 와요'};return {k:'mail',l:'부탁 쪽지',e:'📮'}}
  if(Math.hypot(FIXP.x-p.x,FIXP.y-p.y)<95)return X.FXP&&X.FXP[0]?{k:'wire',l:'고치기',e:'⚡'}:{k:'info',l:'가로등',e:'💡',m:'💡 가로등이 켜져 있어요! 밤에 둘레 몬스터가 느려지고 👻 유령이 또렷해져요'};
  if(inLot(p,40))return {k:'lot',l:'블록 쌓기',e:'🧱'};
  if(Math.hypot(PHOTO.x-p.x,PHOTO.y-p.y)<90)return {k:'photo',l:'사진관',e:'📸'};
  {const gk=X.GK||[0,0];
   if(Math.hypot(GATE.x-p.x,GATE.y-p.y)<95&&gk[0]<2)return gk[0]===1?{k:'gate',l:'문 열기',e:'🗝️'}:{k:'say',l:'쪽지 읽기',e:'📜',s:keyLine(gk[1]),m:'📜 '+keyLine(gk[1])};
   if(gk[0]===0){const fi=KFL.findIndex(f=>Math.hypot(f[2].x-p.x,f[2].y-p.y)<70);if(fi>=0)return {k:'kdig',l:'꽃 밑 보기',e:'🔍',i:fi}}
   if(gk[0]>=2){if(Math.hypot(MSIGN.x-p.x,MSIGN.y-p.y)<70&&X.MS){const [q,i,dn]=X.MS;return dn?{k:'info',l:'음악 돌',e:'🎵',m:'🎵 오늘 노래는 완성했어요! 내일 새 노래가 나와요'}:{k:'say',l:'노래 듣기',e:'🎵',s:musLine(q),seq:q.map(k=>MUS[k].c),m:`🎵 ${musLine(q)} (이 색 순서로 돌을 밟아요 · ${i}/${q.length})`}}
    if(Math.hypot(BSIGN.x-p.x,BSIGN.y-p.y)<70)return {k:'say',l:'읽기',e:'🪧',s:'Push the boxes onto the buttons!',m:'🪧 Push the boxes onto the buttons! (상자를 밀어 단추 두 개에 올려요. 친구가 단추에 서도 돼요)'}}}
  if(Math.hypot(SLED.x-p.x,SLED.y-p.y)<75)return {k:'sled',l:'썰매 타기',e:'🛷'};
  if(Math.hypot(MCL.x-p.x,MCL.y-p.y)<55)return {k:'mcl',l:'갈래 바꾸기',e:'🕹️'};
  if(Math.hypot(MCS.x-p.x,MCS.y-p.y)<75){const d=(X.MC|0);return {k:'cart',l:'수레 타기 → '+MCE[d].w,e:'🚃',d,back:0}}
  {const ei=MCE.findIndex(o=>Math.hypot(o.x-p.x,o.y-p.y)<75);if(ei>=0)return {k:'cart',l:'수레 타기 → Camp',e:'🚃',d:ei,back:1}}
  if(X.TQ&&!X.TQ[4]){const sp=LM[X.TQ[X.TQ[3]]][2]();if(Math.hypot(sp.x-p.x,sp.y-p.y)<80)return X.TQ[3]<2?{k:'tq',l:'쪽지 읽기',e:'📜'}:{k:'tq',l:'보물 파기',e:'⛏️'}}
  if(X.SX){const SX=X.SX;
   if(!p.isl&&Math.hypot(DOCK.x-p.x,DOCK.y-p.y)<100)return SX[0]?{k:'sail',l:'섬으로 가기',e:'🛶'}:{k:'raftb',l:'뗏목 짓기',e:'🛶'};
   if(p.isl){if(Math.hypot(ISLAND.land.x-p.x,ISLAND.land.y-p.y)<70)return {k:'sailb',l:'캠프로 가기',e:'🛶'};
    const si=ISLAND.shells.findIndex((o,i)=>!(SX[1]>>i&1)&&Math.hypot(o.x-p.x,o.y-p.y)<60);if(si>=0)return {k:'shell',l:'조개 열기',e:'🐚',i:si};
    if(SX[1]===7&&Math.hypot(ISL2.x-p.x,ISL2.y-p.y)<70)return {k:'info',l:ISLF[SX[2]][1]+' 친구',e:ISLF[SX[2]][1],m:'섬 친구를 만났어요! 다음 장에 새 친구가 와요'}}}
  if(Math.hypot(POT.x-p.x,POT.y-p.y)<90)return {k:'pot',l:'식당',e:'🍲'};
  if(Math.hypot(BOARD.x-p.x,BOARD.y-p.y)<90)return {k:'board',l:'게시판',e:'📋'};
  const hb=(X.HB||[]).length;if(hb<3&&X.HS){const s=HSITES[hb];if(Math.hypot(s.x-p.x,s.y-p.y)<110)return {k:'house',l:'집 짓기',e:'🏗️'}}
  if(X.LH&&Math.hypot(LH.x-p.x,LH.y-p.y)<105){const [lv,rd,g,nd]=X.LH;if(rd)return {k:'lhq',l:'등대 문제',e:'🗼'};if(lv>=LH_MAX)return {k:'info',l:'등대',e:'🗼',m:'🗼 등대를 다 지었어요! 밤에 빛 두 줄이 돌아요'};
   if(Object.keys(nd).some(k=>(g[k]|0)<nd[k]&&(V.inv[k]|0)>0))return {k:'lh',l:'등대 짓기',e:'🗼'};return {k:'info',l:'등대',e:'🗼',m:`🗼 ${lv+1}층에 필요해요: `+lhLeft(g,nd)+(nd.spark?' · ✨ 는 밤에 반짝 토끼를 잡으면 나와요':'')}}
  if(X.SU&&Math.hypot(STATUE.x-p.x,STATUE.y-p.y)<95){if(X.SU[2])return {k:'statq',l:'동상 문제',e:'🗿'};if(SPUT.some(k=>V.inv[k]>0))return {k:'stat',l:'동상 쌓기',e:'🗿'};return {k:'info',l:'동상',e:'🗿',m:'나무·돌·판자·벽돌을 가져와서 동상을 쌓아요'}}
  if(V.br&&Math.hypot(SIGN.x-p.x,SIGN.y-p.y)<90)return {k:'sign',l:'읽기',e:'🪧'};
  const tl=toolsOf(V,p.id),gi=(X.GD||[]).findIndex((g,i)=>Math.hypot(PLOTS[i].x-p.x,PLOTS[i].y-p.y)<55);
  if(gi>=0){const g=X.GD[gi];
   if(g.s===0)return tl.includes('seed')?{k:'plant',l:'씨 심기',e:'🌱',i:gi}:{k:'info',l:'친구가 🌱',e:'🤝',m:'씨 심기는 친구 차례예요. 💬 신호로 불러 봐요'};
   if(g.s===1)return tl.includes('can')?{k:'water',l:'물 주기',e:'💧',i:gi}:{k:'info',l:'친구가 💧',e:'🤝',m:'물 주기는 친구 차례예요. 💬 신호로 불러 봐요'};
   if(g.s===2)return {k:'info',l:'내일 자라요',e:'🌱',m:'밤이 지나면 다 자라요'};
   return {k:'harvest',l:'수확',e:(D.FD(g.v)||[0,'🧺'])[1],i:gi}}
  if(Math.hypot(POND.x-p.x,POND.y-p.y)<130)return tl.includes('rod')?{k:'fish',l:'낚시',e:'🎣'}:{k:'info',l:'친구가 🎣',e:'🤝',m:'낚시는 친구 차례예요. 나는 🥅 로 곤충을 잡아요!'};
  if(tl.includes('net')){const b=near((V.bugs||[]).filter(o=>!(o.rt>0)),p.x,p.y,65);if(b)return {k:'bug',l:'잡기',o:b,e:'🥅'}}}
 /* 3탄 협동 미션 */
 {const X=V.x||{};
  if(day&&X.TM&&!X.TM[3]&&Math.hypot(X.TM[0]-p.x,X.TM[1]-p.y)<75&&(X.TM[2]!==p.id||V.players.filter(o=>o&&o.on).length<2))return {k:'dig',l:'파기',e:'⛏️'};
  if(day&&X.HW&&!X.HW[2]&&Math.hypot(X.HW[0]-p.x,X.HW[1]-p.y)<90)return {k:'half',l:'반쪽 단어',e:'🧩'};
  if(day&&X.TW&&!X.TW[1]&&Math.hypot(TWIN.x-p.x,TWIN.y-p.y)<90&&X.TW[0])return {k:'twinbox',l:'보물 상자',e:'🎁'};
  if(day&&X.TW&&!X.TW[0]){const li=LEVERS.findIndex(l=>Math.hypot(l.x-p.x,l.y-p.y)<60);if(li>=0)return {k:'lever',l:'당기기',e:'💪',i:li}}
  if(day&&X.RV&&X.RV.length&&Math.hypot(RVP.x-p.x,RVP.y-p.y)<70)return {k:'review',l:'복습 상자',e:'📦'};
  if(day&&V.inv.wood>0){const f=near(V.fences.filter(o=>o.hp<(FENCE_HP[o.lv]||40)-1),p.x,p.y,70);if(f)return {k:'fix',l:'고치기',o:f,e:'🔧'}}}
 /* 🌀 순간이동 돌 */
 {const tp=(V.x&&V.x.TP)||[];const zi=TPS.findIndex(t=>Math.hypot(t.x-p.x,t.y-p.y)<80);
  if(zi>=0){const Z=ZONES[zi];if(tp.includes(Z.k))return {k:'tp',l:'캠프로',e:'🌀',i:zi,to:'camp'};
   return Z.k==='snow'&&CHAP(V.night)<2?{k:'info',l:'2장에 열려요',e:'⛄',m:'눈밭 돌은 2장(6번째 밤)부터 깨울 수 있어요'}:{k:'tpw',l:'돌 깨우기',e:'✨',i:zi}}
  const ci=TPC.findIndex(t=>Math.hypot(t.x-p.x,t.y-p.y)<60);
  if(ci>=0){const Z=ZONES[ci];return tp.includes(Z.k)?{k:'tp',l:Z.to,e:Z.e,i:ci,to:'zone'}:{k:'info',l:'잠자는 돌',e:'💤',m:`${Z.e} ${Z.n} 끝에 있는 돌을 먼저 깨우면 여기서 바로 가요`}}}
 const r=near(V.res.filter(o=>o.a>0),p.x,p.y,80);if(r)return {k:'gather',l:'줍기',o:r,e:RES[r.k].e};
 if(V.ph==='day'){const tw=near((V.tow||[]).filter(o=>o.lv<2),p.x,p.y,80);if(tw)return {k:'twup',l:'탑 키우기',o:tw,e:'⬆️'}}
 if(V.ph==='day'){const t=near(V.torches.filter(o=>!o.l&&o.lv<3),p.x,p.y,70);const f=t?null:near(V.fences.filter(o=>o.lv<3),p.x,p.y,70);const o=t||f;if(o)return {k:'up',l:`강화 ${o.lv}→${o.lv+1}`,o,ty:t?'torch':'fence',e:'⬆️'}}
 if(V.ph==='day'){const c9=nineCtx(V,p);if(c9)return c9}
 if(V.ph==='night'){const wp=p.wp||'sword';return {k:'hit',l:'공격',e:wp==='sword'?undefined:WPE(wp)}}
 return null}
/* 줍는 양: 역할과 구한 친구가 도와줘요 */
function gainFor(p,g){let n=1;if(g==='wood'){if(p.role==='wood')n++;if(has('fox'))n++;n+=U('wood')}if(g==='berry'){if(p.role==='cook')n++;if(has('duck'))n++;n+=U('berry')}return n}
function act(pid){const p=G.players[pid];if(!p||!p.on||p.quiz||G.ph==='fail'||G.ph==='win')return;
 const c=context({...G,x:gx()},p,G.players.filter(Boolean));if(!c||p.cd>0&&(c.k==='gather'||c.k==='hit'||c.k==='shoot'||c.k==='tshot'||c.k==='feed'||c.k==='find'||c.k==='bug'||c.k==='plant'||c.k==='water'||c.k==='harvest'||c.k==='stat'))return;
 if(c.k==='gather'){p.cd=.28;const r=c.o;r.a--;const g=RES[r.k].get,n=add(g,gainFor(p,g));G.resDirty=true;if(!n&&!(p.fullT>G.clk)){p.fullT=G.clk+6;msgTo(pid,`🎒 가방이 꽉 찼어요! (${capOf(g)}개) 🔨 판자·벽돌로 바꾸거나 가방을 키워요`)}fxAll({k:'pop',x:r.x,y:r.y-30,s:n?'+'+n+' '+INV.find(i=>i[0]===g)[1]:'🎒 꽉!'});sfxTo(pid,'pop');
  if(g==='wood'||g==='berry')chalBump(g,n);if(g==='wood')G.sig.forEach(s=>{if(s.k==='wood'&&!s.ok&&s.pid!==pid)sigOk(s,p)})}
 else if(c.k==='hit')attack(p,pid,c.o);
 else if(nineAct(pid,p,c)){}
 else if(c.k==='flash')flToggle(pid);
 else if(c.k==='stat'){p.cd=.25;statPut(pid)}
 else if(c.k==='statq')quiz(pid,{k:'statq'},'🗿 동상 문제',{pool:['big','tall','rock','stone','star']});
 else if(c.k==='lh'){p.cd=.3;lhPut(pid)}
 else if(c.k==='kdig')kDig(pid,c.i);
 else if(c.k==='gate'){if(G.gk===1)quiz(pid,{k:'gate'},'🗝️ 꽃 정원 문 열기',{pool:['key','door','flower']})}
 else if(c.k==='mcl'){G.mc=1-(G.mc|0);G.resDirty=true;fxAll({k:'pop',x:MCL.x,y:MCL.y-70,s:'🕹️ → '+MCE[G.mc].w});sayAll(MCE[G.mc].w+'!');sfxAll('build')}
 else if(c.k==='lhq'){if(G.lh.rd)quiz(pid,{k:'lhq'},`🗼 등대 ${G.lh.lv+1}층 · 문장 만들기`,{x:'build'})}
 else if(c.k==='wq')quiz(pid,{k:'wq',id:c.o.id},'🔤 단어 슬라임',{word:c.o.w});
 else if(c.k==='relight'){const t=c.o;if(t&&t.out){t.out=0;fxAll({k:'pop',x:t.x,y:t.y-70,s:'🔥 다시 켰어요!'});sfxTo(pid,'build')}}
 else if(c.k==='shoot'){p.cd=.45;G.inv.ammo--;const a=Math.atan2(c.o.y-(p.y-30),c.o.x-p.x);G.arrows.push({x:p.x,y:p.y-30,vx:Math.cos(a)*700,vy:Math.sin(a)*700,life:.8,pid});if(U('arrow'))G.arrows.push({x:p.x,y:p.y-30,vx:Math.cos(a+.18)*700,vy:Math.sin(a+.18)*700,life:.8,pid});sfxTo(pid,'shoot')}
 else if(c.k==='feed'){p.cd=.3;G.inv.wood--;G.fireXp++;G.fire=Math.min(100,G.fire+3);chalBump('fire');fxAll({k:'pop',x:CX,y:CY-90,s:`🪵 ${G.fireXp}/${fireNeed(G.fireLv)}`});sfxTo(pid,'pop');
  if(G.fireXp>=fireNeed(G.fireLv)){G.fireReady=true;G.fireDone=[];bannerAll('🔥 불꽃 문제!',alive().length>1?'둘 다 맞히면 불이 커져요':'맞히면 불이 커져요',2600);alive().forEach(o=>{if(!o.down&&!o.quiz)fireQuiz(o.id)})}}
 else if(c.k==='fireq')fireQuiz(pid);
 else if(c.k==='open'){if(c.o.g){const wd=CAMPW.LIST[Math.abs(hashStr(today()))%CAMPW.LIST.length];quiz(pid,{k:'open',id:c.o.id},'✨ 오늘의 깜짝 상자 · 오늘의 단어',{word:wd})}else quiz(pid,{k:'open',id:c.o.id},'🎁 선물 상자 열기')}
 else if(c.k==='revive')quiz(pid,{k:'revive',id:c.o.id},'💖 친구 살리기');
 else if(c.k==='self')quiz(pid,{k:'revive',id:p.id},'💖 다시 일어나기');
 else if(c.k==='rescue'&&G.lost)quiz(pid,{k:'rescue'},`${FR(G.lost.k)[1]} 길 잃은 친구 구하기`,{word:G.lost.k});
 else if(c.k==='mb')mbAct(pid);
 else if(c.k==='pair')pairStart(pid);
 else if(c.k==='mail')mailAct(pid);
 else if(c.k==='wire'){if(G.fxp.br)quiz(pid,{k:'wire'},'💡 캠프 가로등 고치기',{type:'wire',n:FIX_N+CHAP(G.night)})}
 else if(c.k==='dig')digAct(pid);
 else if(c.k==='raftb')raftAct(pid);
 else if(c.k==='sail'){if(G.raft&&G.ph==='day')sail(pid,true)}
 else if(c.k==='sailb')sail(pid,false);
 else if(c.k==='shell')quiz(pid,{k:'shell',i:c.i},'🐚 조개 단어',{word:ISLW[chIdx(G.night)][c.i]});
 else if(c.k==='tq')tqAct(pid);
 else if(c.k==='half')hwAct(pid);
 else if(c.k==='lever')leverAct(pid,c.i);
 else if(c.k==='twinbox')twinBox(pid);
 else if(c.k==='review'){if(G.rv&&G.rv.ws.length)quiz(pid,{k:'review'},'📦 복습 상자 · 어제 틀린 단어',{word:G.rv.ws[0]})}
 else if(c.k==='fix'){const f=c.o;if(f&&G.inv.wood>0){G.inv.wood--;f.hp=FENCE_HP[f.lv]||40;fxAll({k:'pop',x:f.x,y:f.y-60,s:'🔧 고쳤어요!'});sfxTo(pid,'build');rec(pid,'f');roleDone(pid,'fix')}}
 else if(c.k==='tpw'){const Z=ZONES[c.i];if(!G.tps.includes(Z.k))quiz(pid,{k:'tpw',z:Z.k},`✨ ${Z.e} ${Z.n} 순간이동 돌 깨우기`,{pool:Z.pool})}
 else if(c.k==='tp'){const d=c.to==='camp'?TPC[c.i]:TPS[c.i];fxAll({k:'poof',x:p.x,y:p.y});p.x=d.x;p.y=d.y+60;p.vx=p.vy=0;p.tp++;fxAll({k:'poof',x:p.x,y:p.y});sfxTo(pid,'up')}
 else if(c.k==='find'){p.cd=.3;findAct(pid,c.o.id)}
 else if(c.k==='isle')isleAct(pid);
 else if(c.k==='plant'||c.k==='water'||c.k==='harvest'){p.cd=.4;plotAct(pid,c.k,c.i)}
 else if(c.k==='fish')fishAct(pid);
 else if(c.k==='bug'){p.cd=.3;bugAct(pid,c.o.id)}
 else if(c.k==='stones')quiz(pid,{k:'stones'},'🪨 징검다리 건너기',{type:'stones'});
 else if(c.k==='up'){const obj=c.o;const need=UPC[c.ty];const lack=Object.keys(need).filter(k=>G.inv[k]<need[k]);
  if(lack.length){msgTo(pid,`강화하려면 ${Object.keys(need).map(k=>INV.find(i=>i[0]===k)[1]+need[k]).join(' ')} 이 필요해요`);return}
  quiz(pid,{k:'up',ty:c.ty,x:obj.x,y:obj.y},`⬆️ ${c.ty==='torch'?'횃불':'울타리'} ${obj.lv+1}단계 강화`,{len:obj.lv>=2?[5,8]:[4,4]})}}
/* 무기로 공격: 칼·뿅방망이는 가까이, 부메랑·물총은 멀리, 별 지팡이는 별 3개가 차면 큰 별 */
function attack(p,pid,tg){const wp=p.wp||'sword';p.anim=.25;comboCheck(p,pid);const aim=()=>tg?Math.atan2(tg.y-(p.y-30),tg.x-p.x):(p.face<0?Math.PI:0);
 if(wp==='star'&&(p.star|0)>=3){p.cd=.6;p.star=0;fxAll({k:'star',x:p.x,y:p.y-30});for(const m of G.mons)if(!m.dead&&Math.hypot(m.x-p.x,m.y-p.y)<280)hurtMon(m,6,{w:'star',x:p.x,y:p.y,pid});sfxAll('up');return}
 if(wp==='boom'){p.cd=.75;const a=aim();G.booms.push({id:nid(),x:p.x,y:p.y-30,vx:Math.cos(a)*620,vy:Math.sin(a)*620,t:0,pid,hit:[]});sfxTo(pid,'shoot');return}
 if(wp==='water'){p.cd=.18;const a=aim();G.arrows.push({x:p.x,y:p.y-30,vx:Math.cos(a)*650,vy:Math.sin(a)*650,life:.5,w:1,pid});sfxTo(pid,'pop');return}
 const ham=wp==='hammer',R=(ham?115:95)*(U('sword')?1.25:1),dmg=ham?3:1;p.cd=ham?.8:.35;let any=false;
 for(const m of G.mons){if(m.dead||MON[m.k].fly)continue;if(Math.hypot(m.x-p.x,m.y-p.y)<R+MON[m.k].r*.4){hurtMon(m,dmg,{w:ham?'hammer':'sword',x:p.x,y:p.y,pid});const a=Math.atan2(m.y-p.y,m.x-p.x);
  if(!BOSS[m.k]&&!MON[m.k].shiny){const kb=(m.k==='golem'||m.k==='turtle'?10:28)*(ham?2.2:1);m.x+=Math.cos(a)*kb;m.y+=Math.sin(a)*kb}any=true}}
 fxAll({k:'swing',x:p.x,y:p.y-30,f:p.face,b:ham?1:0});sfxTo(pid,any?'hit':'shoot')}
/* 🔁 무기 바꾸기: 열린 무기를 차례로 */
function wpSwitch(pid){const p=G.players[pid];if(!p)return;const o=wpOpen({fireLv:G.fireLv,wc:G.words.length,x:{BK:G.book}});if(o.length<2){msgTo(pid,'새 무기는 모닥불을 키우면 열려요');return}
 const i=o.indexOf(p.wp);p.wp=o[(i+1)%o.length];const W=WEAP.find(w=>w[0]===p.wp);msgTo(pid,`${W[1]} ${W[2]}`+(p.wp==='star'?` · 별 ${p.star|0}/3 (문제를 맞히면 차요)`:''));sfxTo(pid,'pop')}
function hashStr(s){let h=7;for(let i=0;i<s.length;i++)h=h*31+s.charCodeAt(i)|0;return h}
function fireQuiz(pid){quiz(pid,{k:'fireq'},'🔥 불꽃 문제',{pool:FIREW})}
function fireCheck(){if(!G.fireReady)return;const ps=alive();if(ps.length&&ps.every(o=>G.fireDone.includes(o.id))){
 G.fireLv=Math.min(FIRE_MAX,G.fireLv+1);G.fireXp=0;G.fireReady=false;G.fireDone=[];G.fire=100;
 bannerAll(`🔥 모닥불 ${G.fireLv}단계!`,G.fireLv===2?'🏮 등불을 만들 수 있어요':G.fireLv===3?'🧱 큰 울타리를 만들 수 있어요':'빛이 더 넓어지고 몬스터가 느려져요',3200);fxAll({k:'pop',x:CX,y:CY-120,s:'🔥 LEVEL UP!'});sfxAll('up')}}
/* ---------- 5탄: 남는 자원 쓰기 ---------- */
function fiveInit(save){const s=save&&Array.isArray(save.su)?save.su:[];G.su={lv:Math.max(0,s[0]|0),pt:Math.max(0,s[1]|0),rd:s[2]?1:0};
 G.zl=Math.max(0,Math.min(ZONE_MAX,save&&save.zl|0));
 G.dec=(save&&Array.isArray(save.dec)?save.dec:[]).filter(a=>Array.isArray(a)&&DECS[a[0]]).slice(0,decMax(G.zl)).map(a=>({id:nid(),k:a[0],x:+a[1]||CX,y:+a[2]||CY,bt:0}))}
function statPut(pid){const s=G.su;if(s.rd||G.ph!=='day')return;const k=SPUT.find(k=>G.inv[k]>0);if(!k)return;G.inv[k]--;s.pt+=SPT[k];const nd=sNeed(s.lv);
 fxAll({k:'pop',x:STATUE.x,y:STATUE.y-120-Math.min(s.lv,ST_MAXB)*6,s:`${INV.find(i=>i[0]===k)[1]} ${Math.min(s.pt,nd)}/${nd}`});sfxTo(pid,'pop');
 if(s.pt>=nd){s.pt=nd;s.rd=1;bannerAll('🗿 동상 문제!','맞히면 동상이 한 단계 커져요',2600)}G.resDirty=true}
function statUp(pid){const s=G.su;s.rd=0;s.pt=0;s.lv++;bannerAll(`🗿 동상 ${s.lv}단계!`,stBonus(s.lv),3600);fxAll({k:'pop',x:STATUE.x,y:STATUE.y-170-Math.min(s.lv,ST_MAXB)*6,s:'🎉 '+s.lv});sfxAll('up');sayAll('What a big statue!');G.resDirty=true;writeSave()}
function fiveMorning(){const fb=stMorning(G.su.lv);if(fb)G.fire=Math.min(100,G.fire+fb);
 const beds=G.dec.filter(o=>o.k==='bed');if(beds.length){add('berry',2*beds.length);beds.forEach(o=>fxAll({k:'pop',x:o.x,y:o.y-60,s:'🍓 +2'}))}}
function benchStep(dt,P){const bs=G.dec.filter(o=>o.k==='bench');if(!bs.length)return;
 for(const p of P){if(p.down||p.hp>=p.mhp){p.bt=0;continue}if(!bs.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<BENCH_R)){p.bt=0;continue}
  p.bt=(p.bt||0)+dt;if(p.bt>=BENCH_T){p.bt=0;p.hp=Math.min(p.mhp,p.hp+1);fxAll({k:'pop',x:p.x,y:p.y-90,s:'🪑 💗+1'});sfxTo(p.id,'pop')}}}
function craftD(r){const z=zlNow(),X=V&&V.x||{};if(r.id==='zone')return z>=ZONE_MAX?'🏕️ 다 넓혔어요':`${r.d} (${z}/${ZONE_MAX})`;
 if(r.dec)return `${r.d} (${(X.DC||[]).length}/${decMax(z)})`;return r.d}
/* 7탄 저장: bag(가방 단계), lh[층, 문제 준비, 넣은 재료]. 예전 저장은 장에 맞춰 가방을 줘요(2장이면 50개) */
function sevenInit(save){G.bag=save&&save.bag!=null?Math.max(0,Math.min(BAG_MAX,save.bag|0)):save?Math.max(0,Math.min(BAG_MAX,CHAP(save.night|0||1)-1)):0;
 G.bagNote=!!(save&&save.bag==null&&BAGK.some(k=>(G.inv[k]|0)>capOf(k)-5));
 const l=save&&Array.isArray(save.lh)?save.lh:[],g0=l[2]&&typeof l[2]==='object'?l[2]:{},g={};INV.forEach(([k])=>{if((g0[k]|0)>0)g[k]=Math.min(99,g0[k]|0)});
 G.lh={lv:Math.max(0,Math.min(LH_MAX,l[0]|0)),rd:l[1]?1:0,g};G.lha=0;G.shinyT=0;G.elSeen=false;G.carts=[1,1,1,1];G.balls=[];G.wv=null;G.drops=[];
 const gk=save&&Array.isArray(save.gk)?save.gk:null;G.gk=gk?Math.max(0,Math.min(2,gk[0]|0)):0;G.gkc=gk?Math.max(0,Math.min(2,gk[1]|0)):Math.random()*3|0;G.mc=0;G.ms=null;G.bp={b:BPB.map(o=>({...o})),done:0,pr:[0,0]};G.sst=[];G.gNote=G.gk<2}
function lhPut(pid){const L=G.lh;if(G.night<LH_N||G.ph!=='day'||L.rd||L.lv>=LH_MAX)return;const need=lhNeed(L.lv),put=[];
 Object.keys(need).forEach(k=>{const n=Math.min(need[k]-(L.g[k]|0),G.inv[k]|0);if(n>0){G.inv[k]-=n;L.g[k]=(L.g[k]|0)+n;put.push(INV.find(i=>i[0]===k)[1]+'+'+n)}});
 if(!put.length){msgTo(pid,`🗼 ${L.lv+1}층에 필요해요: `+lhLeft(L.g,need));return}
 fxAll({k:'pop',x:LH.x,y:LH.y-120-L.lv*26,s:put.join(' ')});sfxTo(pid,'build');G.resDirty=true;
 if(Object.keys(need).every(k=>(L.g[k]|0)>=need[k])){L.rd=1;bannerAll(`🗼 ${L.lv+1}층 재료를 다 모았어요!`,'등대 옆에서 문장 만들기 문제를 풀어요',3200);sfxAll('up')}
 else msgTo(pid,'🗼 더 필요해요: '+lhLeft(L.g,need))}
function lhUp(pid){const L=G.lh;L.rd=0;L.g={};L.lv=Math.min(LH_MAX,L.lv+1);G.resDirty=true;
 bannerAll(`🗼 등대 ${L.lv}층!`,LHB[L.lv],3800);fxAll({k:'pop',x:LH.x,y:LH.y-150-L.lv*26,s:'🎉 '+L.lv+'층'});sfxAll('up');sayAll(L.lv>=LH_MAX?'The lighthouse is done!':'The lighthouse is tall!');writeSave()}
/* 빛 안에 있나요: 등대 꼭대기에서 빙글 도는 빛줄기 */
function lhIn(x,y){const lv=G.lh.lv,dd=Math.hypot(x-LHO.x,y-LHO.y);if(!lv||dd>lhR(lv)||dd<30)return false;const a=Math.atan2(y-LHO.y,x-LHO.x);return lhAngs(G.lha||0,lv).some(b=>Math.abs(angN(a-b))<LH_A+20/dd)}
function shinySpawn(){const a=Math.random()*6.28,R=520+Math.random()*200,two=alive().length>1;
 const m=spawn('shiny',Math.max(120,Math.min(W-120,CX+Math.cos(a)*R)),Math.max(140,Math.min(H-120,CY+Math.sin(a)*R)));m.hp=m.mhp=two?7:5;m.sp=1;m.life=55;
 bannerAll('✨ 반짝 토끼가 나왔어요!',two?'잡으면 ✨ 별조각! 둘이 양쪽에서 막아요':'잡으면 ✨ 별조각! 화살·물총도 닿아요',3400);sfxAll('up')}
/* 반짝 토끼: 가까운 친구에게서 도망가고, 아니면 캠프 둘레를 깡충깡충. 아무도 다치게 하지 않아요 */
function shinyStep(m,d,dt,P){m.life-=dt;if(m.frz>0){m.frz-=dt;return}
 if(m.life<=0){m.dead=true;fxAll({k:'poof',x:m.x,y:m.y});bannerAll('🐇 반짝 토끼가 숨었어요','다음 밤에 또 와요',2600);return}
 let q=null,qd=300;for(const p of P){if(p.down)continue;const dd=Math.hypot(p.x-m.x,p.y-m.y);if(dd<qd){qd=dd;q=p}}
 let a;if(q)a=Math.atan2(m.y-q.y,m.x-q.x)+Math.sin(G.clk*3+m.id)*.5;
 else{if(!m.wp||Math.hypot(m.wp.x-m.x,m.wp.y-m.y)<40){const b=Math.random()*6.28,R=380+Math.random()*420;m.wp={x:CX+Math.cos(b)*R,y:CY+Math.sin(b)*R}}a=Math.atan2(m.wp.y-m.y,m.wp.x-m.x)}
 let sp=d.sp*(q?1:.55);if(m.stk>0){m.stk-=dt;sp*=.4}
 m.x=Math.max(100,Math.min(W-100,m.x+Math.cos(a)*sp*dt));m.y=Math.max(130,Math.min(H-100,m.y+Math.sin(a)*sp*dt));m.ang=a;m.f=Math.cos(a)<0?-1:1}
/* 🌊 큰 물결: 밤이 반쯤 지나면 5초 조용하다가 한꺼번에 몰려와요(3번째 밤부터, 보스 밤 빼고) */
function waveStep(dt){const w=G.wv;
 if(w.st===0&&G.t<=w.at){w.st=1;w.t=5;bannerAll('🌊 큰 물결이 와요!','잠깐 조용해요 · 울타리와 횃불을 살펴요',3000);sfxAll('night')}
 else if(w.st===1){w.t-=dt;G.spawnT=Math.max(G.spawnT,.3);if(w.t<=0){w.st=2;w.left=Math.round((5+G.night*.6)*(alive().length>1?1.3:1)*diffK());w.gap=0;bannerAll('🌊 지금 몰려와요!','모두 힘을 모아요!',2200);sfxAll('hurt')}}
 else if(w.st===2){w.gap-=dt;if(w.gap<=0&&w.left>0){w.gap=.14;w.left--;spawn(pickMon(G.night))}if(w.left<=0)w.st=3}}
/* ⛄ 눈덩이 수레: 캠프 네 쪽에 하나씩, 몬스터가 모닥불 가까이(190) 오면 그쪽으로 한 번 굴러 쓸어 가요. 밤마다 다시 채워져요 */
function cartStep(dt){
 if(G.ph==='night')CARTS.forEach(c=>{if(G.carts[c.d])return;const m=G.mons.find(m=>{if(m.dead||BOSS[m.k]||MON[m.k].shade||MON[m.k].shiny)return false;const dx=m.x-CX,dy=m.y-CY,dd=Math.hypot(dx,dy);return dd<190&&dx*c.dx+dy*c.dy>dd*.7});
  if(m){G.carts[c.d]=1;G.balls.push({d:c.d,x:CX+c.dx*70,y:CY+c.dy*70,g:0,hit:[]});bannerAll('⛄ 눈덩이 수레 출발!','이쪽 몬스터를 쓸어 가요',2200);sfxAll('build')}});
 for(const b of G.balls){const c=CARTS[b.d],st=700*dt;b.x+=c.dx*st;b.y+=c.dy*st;b.g+=st;
  for(const m of G.mons){if(m.dead||b.hit.includes(m.id)||MON[m.k].shade)continue;if(Math.hypot(m.x-b.x,m.y-b.y)<70+MON[m.k].r){b.hit.push(m.id);hurtMon(m,BOSS[m.k]?6:25,{w:'boom',x:b.x,y:b.y});if(!BOSS[m.k]){m.x+=c.dx*90;m.y+=c.dy*90}}}}
 G.balls=G.balls.filter(b=>b.g<1000)}
/* 🎁 보물 상자: 왕관 몬스터가 떨어뜨리면 밟아서 열어요. 그 밤 동안 힘 하나(두 배 힘·빠른 발) 또는 바로(하트 +2·얼음 펑) */
function dropStep(P){if(!G.drops.length)return;
 for(const dr of G.drops){const p=P.find(q=>!q.down&&!q.quiz&&Math.hypot(q.x-dr.x,q.y-dr.y)<55);if(!p)continue;dr.got=1;
  const ks=Object.keys(PWS).filter(k=>k!==p.pw),k=ks[Math.random()*ks.length|0],P0=PWS[k];
  if(k==='dmg'||k==='fast')p.pw=k;else if(k==='heart'){p.mhp+=2;p.hp=p.mhp}else for(const m of G.mons)if(!m.dead&&!BOSS[m.k]&&!MON[m.k].shade&&Math.hypot(m.x-p.x,m.y-p.y)<480)m.frz=Math.max(m.frz||0,3);
  fxAll({k:'chest',x:Math.round(dr.x),y:Math.round(dr.y),s:P0[0]});msgTo(p.id,`🎁 ${P0[0]} ${P0[1]}!`+(k==='dmg'||k==='fast'?' (이번 밤 동안)':''));sayTo(p.id,P0[2]);sfxAll('up')}
 G.drops=G.drops.filter(d=>!d.got)}
/* ⚡ 필살기: 몬스터를 칠수록 차요. 친구 것도 차 있으면 🌈 합동 기술(둘 다 써요) */
function supAct(pid){const p=G.players[pid];if(!p||p.down||p.quiz||G.ph!=='night'||!(p.sg>=100))return;
 const o=alive().find(q=>q.id!==pid&&!q.down&&q.sg>=100),hit=(q,R,dmg,fz)=>{fxAll({k:'star',x:Math.round(q.x),y:Math.round(q.y-30)});for(const m of G.mons)if(!m.dead&&Math.hypot(m.x-q.x,m.y-q.y)<R){hurtMon(m,dmg,{w:'super',x:q.x,y:q.y,pid:q.id});if(!BOSS[m.k]&&!MON[m.k].shade)m.frz=Math.max(m.frz||0,fz)}};
 p.sg=0;if(o){o.sg=0;hit(p,400,9,2);hit(o,400,9,2);bannerAll('🌈 합동 기술!','둘의 힘이 모였어요!',2600);sayAll('Together!');sfxAll('up');return}
 hit(p,270,5,1.2);sayTo(pid,'Super!');sfxAll('up')}
/* 🐏 쿵쿵 양(6번째 밤부터): 가까이 오면 ❗ 를 띄우고 1초 뒤 일직선으로 돌진. 끝나면 어지러워(💫) 두 배로 다쳐요 */
function ramStep(m,d,dt,tg,slow){m.rc=Math.max(0,(m.rc||0)-dt);const cs=m.cs|0;
 if(cs===0){if(tg&&m.rc<=0&&Math.hypot(tg.x-m.x,tg.y-m.y)<430){m.cs=1;m.ct=1;m.ca=Math.atan2(tg.y-m.y,tg.x-m.x);m.cg=0;m.f=Math.cos(m.ca)<0?-1:1;return true}return false}
 if(cs===1){m.ct-=dt;if(m.ct<=0)m.cs=2;return true}
 if(cs===2){const st=RAM_SP*dt*Math.max(.5,slow),nx=m.x+Math.cos(m.ca)*st,ny=m.y+Math.sin(m.ca)*st;m.cg+=st;
  let stop=m.cg>=RAM_D||nx<40||ny<70||nx>W-40||ny>H-30;const f=G.fences.find(f=>Math.hypot(f.x-nx,f.y-ny)<d.r+26);
  if(f){f.hp-=45;fxAll({k:'pop',x:f.x,y:f.y-60,s:'💥 쿵!'});if(f.hp<=0){G.fences=G.fences.filter(o=>o!==f);fxAll({k:'poof',x:f.x,y:f.y})}stop=true}
  {const wi=fwBlk(m,nx,ny,d.r);if(wi>=0){fwHurt(wi,45);const q=fwPos(wi);fxAll({k:'pop',x:Math.round(q.x),y:Math.round(q.y-60),s:'💥 쿵!'});stop=true}}
  for(const p of G.players){if(!p||!p.on||p.down||p.quiz||p.up||Math.hypot(p.x-nx,p.y-ny)>=d.r+24)continue;if(!(p.roll>0)&&p.hurt<=0){p.hp--;p.hurt=1;p.x=Math.max(30,Math.min(W-30,p.x+Math.cos(m.ca)*60));p.y=Math.max(60,Math.min(H-20,p.y+Math.sin(m.ca)*60));p.tp++;sfxTo(p.id,'hurt');msgTo(p.id,'🐏 쿵! ❗ 가 보이면 옆으로 피하거나 🌀 굴러요');if(p.hp<=0){p.down=true;p.hp=0;fxAll({k:'pop',x:p.x,y:p.y-80,s:'도와줘! 💫'})}stop=true}}
  if(Math.hypot(nx-CX,ny-CY)<70){G.fire-=6;fxAll({k:'pop',x:CX,y:CY-80,s:'🐏 쿵! 🔥-6'});stop=true}
  if(!stop){m.x=nx;m.y=ny}else{m.cs=3;m.ct=1.5}return true}
 m.ct-=dt;if(m.ct<=0){m.cs=0;m.rc=2.5}return true}
/* 🎵 음악 징검다리: 그날의 색 순서(1장 4개, 2장부터 5개) */
function musSeq(){const n=CHAP(G.night)>=2?5:4,q=[];while(q.length<n){const k=Math.random()*5|0;if(k!==q[q.length-1])q.push(k)}return q}
const musLine=q=>q.map(k=>MUS[k].c).join(', ').replace(/^./,c=>c.toUpperCase())+'!';
/* 꽃 정원 안(문이 열린 뒤): 음악 돌 밟기, 상자 밀기, 썰매 별 줍기 */
function gardenStep(P){
 for(const st of G.sst){if(st.got)continue;if(P.some(p=>!p.down&&Math.hypot(p.x-st.x,p.y-st.y)<44)){st.got=1;G.resDirty=true;add('ammo',1);fxAll({k:'pop',x:st.x,y:st.y-40,s:'⭐ 🏹+1'});sfxAll('pop');
  if(G.sst.every(o=>o.got)){addAll({berry:3,wood:3});G.sledAll=1;bannerAll('🛷 별 6개를 다 모았어요!','🍓+3 🪵+3',3000);sayAll('Wow, so fast!')}}}
 if(G.gk<2)return;const M=G.ms;
 for(const p of P){if(p.down){p.msk=-1;continue}const k=MUS.findIndex(o=>Math.hypot(o.x-p.x,o.y-p.y)<40);if(k===p.msk)continue;p.msk=k;if(k<0)continue;
  sfxAll('n'+k);fxAll({k:'pop',x:MUS[k].x,y:MUS[k].y-50,s:'🎵'});if(!M||M.done||G.ph!=='day')continue;
  if(M.seq[M.i]===k){M.i++;G.resDirty=true;if(M.i>=M.seq.length){M.done=1;G.musN=(G.musN|0)+1;addAll({ammo:5,berry:3});add('brick',1);bannerAll('🎵 노래가 완성됐어요!','🏹+5 🍓+3 🧱+1',3200);sayAll('Beautiful song!');setTimeout(()=>{try{for(let i=0;i<5;i++)setTimeout(()=>sfxAll('n'+i),i*160)}catch(e){}},300)}}
  else{M.i=M.seq[0]===k?1:0;G.resDirty=true;fxAll({k:'pop',x:MUS[k].x,y:MUS[k].y-80,s:'처음부터 다시!'})}}
 const B=G.bp;if(B.done||G.ph!=='day')return;
 for(const b of B.b){for(const p of P){if(p.down)continue;const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)||1;if(d<52){b.x+=dx/d*(52-d);b.y+=dy/d*(52-d)}}
  for(const o of B.b){if(o===b)continue;const dx=b.x-o.x,dy=b.y-o.y,d=Math.hypot(dx,dy)||1;if(d<56){b.x+=dx/d*(56-d)/2;b.y+=dy/d*(56-d)/2}}
  b.x=Math.max(BPA.x0+30,Math.min(BPA.x1-30,b.x));b.y=Math.max(BPA.y0+30,Math.min(BPA.y1-30,b.y))}
 const pr=BPP.map(q=>B.b.some(b=>Math.hypot(b.x-q.x,b.y-q.y)<34)||P.some(p=>!p.down&&Math.hypot(p.x-q.x,p.y-q.y)<34));B.pr=pr.map(v=>v?1:0);
 if(pr.every(Boolean)){B.done=1;G.bpN=(G.bpN|0)+1;addAll({wood:4,stone:4,ammo:5});add('plank',1);G.resDirty=true;bannerAll('📦 상자 퍼즐을 풀었어요!','🪵+4 🪨+4 🏹+5 🟫+1',3200);sayAll('We did it!');sfxAll('up')}}
function kDig(pid,i){if(G.gk!==0)return;if(i===G.gkc){G.gk=1;G.resDirty=true;bannerAll('🗝️ 열쇠를 찾았어요!','꽃 정원 문으로 가요',3200);sayAll('I found the key!');sfxAll('up')}else{msgTo(pid,'여기엔 없어요. 문 앞 📜 쪽지를 다시 읽어요');sayTo(pid,'Not here!');sfxTo(pid,'hit')}}
/* ================= 8탄 (docs/CAMP.md 31장) =================
   🤝 둘이 함께 배열 · 📮 부탁 쪽지 · 🙈 숨바꼭질 · 💡 가로등 고치기 · 🧱 블록 쌓기 · 😊 인사·춤 · 👕 옷장 · 🎤 마법 주문 · 📖 그림책 선물 · 🌌 끝없는 밤 · 새 몬스터 6종 */
const bkIs=(ch,c)=>!!(G&&G.bk&&G.bk[ch]===c);
function eightInit(save){G.bb=CAMPL.bbFix(LS.get(BLKEY,''));const b=save&&save.bk&&typeof save.bk==='object'?save.bk:{};G.bk={};[1,2,3].forEach(ch=>{if(b[ch]==='a'||b[ch]==='b')G.bk[ch]=b[ch]});
 G.en=save&&save.en?1:0;G.best=LS.get(BESTKEY,0)|0;G.seenM=[];G.goo=[];G.hk=null;G.hkT=0;G.hkD=0;G.hkN=0;G.fxp={br:0};G.fxN=0;G.pb=null;G.pbN=0;G.pbT=0;G.pbU=[];G.ig=null;G.igq=null;G.igN=0;G.igT=0;G.igR=0;G.spN=0;G.emo2=0;G.emoD=-1;G.ec='';G.shT2=0}
function eightDay(first){const n=G.night;G.goo=[];G.pb=null;G.pbN=0;G.pbU=[];G.igq=null;G.igN=0;G.hk=null;G.hkD=0;G.hkT=n>=2?G.clk+18:0;G.fxp={br:n>=2?1:0};
 G.players.forEach(p=>{if(p){p.em='';p.emT=0}});
 /* 📖 그림책 선물: 아침마다 */
 if(!first){if(G.bk[1]==='a')add('wood',2);else if(G.bk[1]==='b')add('berry',2)}
 /* 🌌 끝없는 밤: 밤마다 카드 하나 */
 G.ec='';if(G.en&&n>LAST&&!bossOf(n,1)){const ks=Object.keys(ECARDS);G.ec=ks[Math.random()*ks.length|0];if(G.ec==='dark'&&!G.nc)G.nc='fog';const E=ECARDS[G.ec];setTimeout(()=>{if(G&&G.ph==='day')bannerAll(`🌌 끝없는 밤 카드: ${E[0]} ${E[1]}`,E[2]+` · 최고 기록 ${Math.max(G.best|0,n-1)}밤`,4200)},first?3500:2600)}
 const ch=CHAP(n),bn={2:1,6:2,11:3}[n];if(bn&&!G.bk[bn])setTimeout(()=>{if(G&&G.ph==='day')bannerAll('📖 새 그림책이 열렸어요!','위의 📚 책장에서 읽고 이야기 속 답을 골라요',4200)},first?12000:7500);
 if(n===2)setTimeout(()=>{if(G&&G.ph==='day')bannerAll('💡 캠프 가로등이 고장 났어요!','캠프 오른쪽 위 가로등에서 전선을 이어 고쳐요',3800)},first?16000:11000);
 G.resDirty=true}
/* 🤝 문장 돌: 둘이(혼자면 루루와) 낱말을 반씩 들고 문장을 완성해요 */
function pairStart(pid){const P=alive().filter(o=>!o.down),p=G.players[pid];if(!p||G.ph!=='day'||G.pb||G.pbN>=PAIR_N)return;
 const o=P.find(q=>q.id!==pid);if(o){if(Math.hypot(o.x-TSTONE.x,o.y-TSTONE.y)>260){msgTo(pid,'🤝 친구도 문장 돌 옆으로 와야 해요! 💬 "Over here!"');return}if(o.quiz){msgTo(pid,'친구가 문제를 다 풀면 다시 눌러요');return}}
 const L=CAMPL.PAIRL[CHAP(G.night)].filter(x=>!G.pbU.includes(x[0])),[line,e]=L.length?L[Math.random()*L.length|0]:CAMPL.PAIRL[1][0];G.pbU.push(line);
 const toks=line.split(' '),b=o?o.id:-1,st=Math.random()<.5;const own=toks.map((_,k)=>(k%2===0)===st?pid:b);
 G.pb={line,toks,own,i:0,dn:0,e,mis:0,lt:G.clk+1.4,dt:0,ids:o?[pid,o.id]:[pid]};G.resDirty=true;sayAll(line);sfxAll('pop')}
function pairPut(pid,j){const B=G.pb;if(!B||B.dn||!Number.isInteger(j)||j<B.i||j>=B.toks.length||B.own[B.i]!==pid||B.own[j]!==pid)return;
 if(B.toks[j]!==B.toks[B.i]){B.mis++;G.resDirty=true;msgTo(pid,'다시 들어 봐요 🔊');sfxTo(pid,'hit');return}
 if(j!==B.i){const t=B.own[j];B.own[j]=B.own[B.i];B.own[B.i]=t}pairStep1()}
function pairStep1(){const B=G.pb;B.i++;B.mis=0;B.lt=G.clk+1.3;G.resDirty=true;sfxAll('pop');
 if(B.i>=B.toks.length){B.dn=1;B.dt=G.clk;G.pbN++;G.pbT++;const R={wood:3,stone:3,berry:2};addAll(R);const w=B.toks.map(t=>t.toLowerCase().replace(/[^a-z]/g,'')).find(t=>CAMPW.known(t)&&!['the','is','on','in','a','can'].includes(t));if(w)B.ids.forEach(id=>addWord(w,id));
  bannerAll('🤝 같이 문장을 만들었어요!',giftS(R)+` · 오늘 ${G.pbN}/${PAIR_N}`,3200);setTimeout(()=>sayAll(B.line),400);sfxAll('up')}}
function pairTick(){const B=G.pb;if(!B)return;if(B.dn){if(G.clk-B.dt>5){G.pb=null;G.resDirty=true}return}
 if(G.ph!=='day'){G.pb=null;G.resDirty=true;return}
 if(B.own[B.i]===-1&&G.clk>=B.lt){sayAll(B.toks[B.i].replace(/[.,!?]/g,''));pairStep1()}}
/* 📮 부탁 쪽지: 한 명은 영어 부탁을 보고 말해 주고, 친구가 그림을 골라요(혼자면 루루가 말해 줘요) */
function mailAct(pid){const p=G.players[pid];if(!p||G.ph!=='day'||G.igq||G.igN>=IG_N)return;const P=alive().filter(o=>!o.down),o=P.find(q=>q.id!==pid);
 if(o&&o.quiz){msgTo(pid,'친구가 문제를 다 풀면 다시 눌러요');return}
 const L=CAMPL.IGREQ[CHAP(G.night)],[line,ans,ds]=L[Math.random()*L.length|0],w=CAMPL.igWord(line);
 const opts=shuf([{e:ans,ok:1},...ds.map(e=>({e}))]);
 if(!o){G.igq={d:quiz(pid,{k:'igd'},'📮 루루의 부탁',{type:'igdo',opts,line,w,solo:1}),t:0,ids:[pid]};return}
 G.igR++;const T=G.igR%2?p:o,Dp=T===p?o:p;
 const tq=quiz(T.id,{k:'igt'},'📮 부탁 쪽지',{type:'igtell',line,e:ans}),dq=quiz(Dp.id,{k:'igd'},'📮 친구 부탁 들어주기',{type:'igdo',opts,line,w});G.igq={t:tq,d:dq,ids:[T.id,Dp.id],w}}
function mailDone(qid,k,ok,pid){const Q0=G.igq;if(!Q0)return;
 if(k==='igt'){if(Q0.t===qid){G.igq=null;closeQuiz(Q0.d,'친구가 쪽지를 닫았어요')}return}
 if(Q0.d!==qid)return;G.igq=null;if(Q0.t)closeQuiz(Q0.t,ok?'📮 친구가 맞혔어요! 🎉':'친구가 그만했어요');if(!ok)return;
 G.igN++;G.igT++;const R={wood:2,berry:2,ammo:3};addAll(R);bannerAll('📮 부탁을 들어줬어요!',giftS(R)+` · 오늘 ${G.igN}/${IG_N}`,3000);sayAll('Thank you!');sfxAll('up');G.resDirty=true}
/* 🙈 숨바꼭질: "I'm behind the pot!" 를 듣고 그 자리(뒤·옆·앞)에 서서 찾아요 */
function hideNew(){const last=G.hk?G.hk.s:-1;let s0;do{s0=Math.random()*HSPOT.length|0}while(s0===last&&HSPOT.length>1);
 const fr=G.saved.map(k=>FR(k)[1]),pool=[...HIDERS,...fr];G.hk={s:s0,p:Math.random()*3|0,k:pool[Math.random()*pool.length|0],t:G.clk,f:0,n:G.hkD+1};G.resDirty=true;
 const line=CAMPL.hideLine(HSPOT[s0][0],G.hk.p);bannerAll(`🙈 숨바꼭질! ${G.hk.k} 가 숨었어요`,'영어를 잘 듣고 그 자리에 가서 찾기! 위의 🙈 를 누르면 다시 들어요',3600);setTimeout(()=>{if(G&&G.hk&&!G.hk.f)sayAll(line)},900)}
function hideTick(){if(G.hk&&!G.hk.f&&!G.hk.hint&&G.clk-G.hk.t>40){G.hk.hint=1;G.resDirty=true}
 if(G.ph!=='day'){if(G.hk&&!G.hk.f){G.hk=null;G.resDirty=true}return}
 if(G.hk&&G.hk.f&&G.clk-G.hk.f>4){G.hk=null;G.resDirty=true}
 if(!G.hk&&G.hkT&&G.clk>=G.hkT&&G.hkD<HIDE_N&&G.t>12)hideNew();
 seekTick(alive())}
/* 숨은 자리(뒤·옆·앞)에 서면 찾아요. 같은 물건의 다른 쪽에 서면 한 번 알려 줘요 */
function seekTick(P){const h=G.hk;if(!h||h.f)return;const hp=hidePos(h),o=HSPOT[h.s][1](),line=CAMPL.hideLine(HSPOT[h.s][0],h.p);
 for(const p of P){if(p.down||p.quiz)continue;
  if(Math.hypot(p.x-hp.x,p.y-hp.y)<56){h.f=G.clk;G.hkD++;G.hkN++;G.hkT=G.clk+7;const R={wood:2,berry:2};addAll(R);G.resDirty=true;fxAll({k:'pop',x:hp.x,y:hp.y-80,s:h.k+' 찾았다! '+giftS(R)});sayAll('I found you!');sfxAll('up');
   if(G.hkD>=HIDE_N)setTimeout(()=>{if(G)bannerAll('🙈 오늘 숨바꼭질 끝!','내일 또 숨어요',2600)},1500);return}
  const wi=CAMPL.PREPS.findIndex((P0,i)=>i!==h.p&&Math.hypot(o.x+P0[1]-p.x,o.y+P0[2]-p.y)<50);
  if(wi>=0&&!(p.hkW>G.clk)){p.hkW=G.clk+5;const P0=CAMPL.PREPS[h.p];msgTo(p.id,`🙈 거의 다 왔어요! "${P0[0]}" 는 ${P0[3]} 쪽이에요`);sayTo(p.id,line)}}}
/* 😊 인사·춤: 둘이 같은 동작을 3초 안에 하면 💗 같이! (하루 한 번 선물) */
function emoAct(pid,k){const p=G.players[pid],E=CAMPL.EMOS.find(e=>e[0]===k);if(!p||!E||p.down||p.quiz||G.clk-(p.emAt||-9)<1)return;p.em=k;p.emT=G.clk+EMO_T;p.emAt=G.clk;sayAll(E[2]);
 const o=alive().find(q=>q.id!==pid&&q.em===k&&G.clk-(q.emAt||-9)<3);
 if(o){fxAll({k:'pop',x:(p.x+o.x)/2,y:Math.min(p.y,o.y)-140,s:'💗 같이! '+E[1]});sfxAll('up');setTimeout(()=>sayAll('Together!'),900);if(G.emoD!==G.night){G.emoD=G.night;G.emo2=(G.emo2|0)+1;const R={berry:2,ammo:2};addAll(R);bannerAll('💗 둘이 같이 했어요!',giftS(R),2400)}}
 else if(alive().length<2){const pt=G.pets[0];if(pt)setTimeout(()=>{if(G)fxAll({k:'pop',x:pt.x,y:pt.y-60,s:'🐾 '+E[1]})},700)}}
/* 🧱 블록: 빈터 가까이에서, 낮에만. 지우면 재료를 돌려받아요 */
function blockPut(pid,m){const p=G.players[pid],i=m.i|0,v=String(m.v||'');if(!p||i<0||i>=CAMPL.BW*CAMPL.BH||(v!=='.'&&!CAMPL.BLK[v]))return;
 if(G.ph!=='day'){msgTo(pid,'🧱 블록은 낮에 쌓아요');return}if(!inLot(p,220)){msgTo(pid,'🧱 빈터 가까이에서 쌓아요');return}
 const a=G.bb.split(''),c=a[i];if(c===v)return;
 if(v!=='.'){const nd=CAMPL.BLK[v][2],lack=Object.keys(nd).filter(k=>(G.inv[k]|0)<nd[k]);if(lack.length){msgTo(pid,'재료가 모자라요: '+lack.map(k=>INV.find(x=>x[0]===k)[2]).join(', '));return}Object.keys(nd).forEach(k=>add(k,-nd[k]))}
 if(CAMPL.BLK[c]){const od=CAMPL.BLK[c][2];Object.keys(od).forEach(k=>add(k,od[k]))}
 a[i]=v;G.bb=a.join('');LS.set(BLKEY,G.bb);G.resDirty=true;sfxTo(pid,v==='.'?'pop':'build')}
/* 🎤 마법 주문: 밤에 25초마다 한 번 */
function spellQ(pid){const p=G.players[pid];if(!p||p.down||p.quiz||G.ph!=='night'||G.night<2)return;if((p.spT||0)>G.clk){msgTo(pid,`🎤 ${Math.ceil(p.spT-G.clk)}초 뒤에 또 걸 수 있어요`);return}
 quiz(pid,{k:'spell'},'🎤 마법 주문',{type:'spell'})}
function spellCast(pid,k){const p=G.players[pid];if(!p||G.ph!=='night')return;const x=p.x,y=p.y;G.spN=(G.spN|0)+1;p.spT=G.clk+SPELL_CD;
 if(k==='fire'){fxAll({k:'star',x,y:y-30});for(const m of G.mons)if(!m.dead&&Math.hypot(m.x-x,m.y-y)<340)hurtMon(m,6,{w:'spell',x,y,pid})}
 else if(k==='ice'){fxAll({k:'star',x,y:y-30});for(const m of G.mons)if(!m.dead&&!MON[m.k].shade&&Math.hypot(m.x-x,m.y-y)<440)m.frz=Math.max(m.frz||0,BOSS[m.k]?1:3)}
 else if(k==='light'){fxAll({k:'star',x,y:y-30});for(const m of G.mons){if(m.dead||Math.hypot(m.x-x,m.y-y)>480)continue;if(MON[m.k].shade)scare(m);else{m.rv=G.clk+6;m.stk=Math.max(m.stk||0,3)}}}
 else{const ms=G.mons.filter(m=>!m.dead&&!MON[m.k].shade&&Math.hypot(m.x-x,m.y-y)<650).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,6);ms.forEach(m=>{fxAll({k:'pop',x:Math.round(m.x),y:Math.round(m.y-60),s:'⭐'});hurtMon(m,5,{w:'spell',x,y,pid})})}
 const S=CAMPW.SPELLS.find(q=>q[0]===k);bannerAll(`🎤 ${S?S[1]+' '+S[2]:'마법!'}`,'마법이 나갔어요!',1800);sfxAll('up')}
/* 📖 그림책 고르기(먼저 고른 쪽으로) */
function bookPick(pid,m){const ch=m.ch|0,c=m.c;if(!CAMPL.STORIES[ch]||ch>CHAP(G.night)||G.bk[ch]||(c!=='a'&&c!=='b'))return;G.bk[ch]=c;G.resDirty=true;const C=CAMPL.STORIES[ch].c[c==='b'?1:0];
 bannerAll(`📖 ${C[0]} ${C[1]}`,C[3],4200);sayAll(C[2]);sfxAll('up');writeSave()}
/* 새 몬스터 움직임. true 를 돌려주면 보통 움직임은 건너뛰어요 */
function lightAt(x,y,beams){if(Math.hypot(CX-x,CY-y)<fireR(G.fireLv,has('owl'),G.zl,bkIs(3,'a')))return true;if(!G.fxp.br&&G.ph==='night'&&Math.hypot(FIXP.x-x,FIXP.y-y)<FIXR)return true;
 if(G.torches.some(t=>!t.out&&Math.hypot(t.x-x,t.y-y)<(t.l?230:torR(t.lv,U('torch')))))return true;if(G.lh.lv&&lhIn(x,y))return true;return beams.some(b=>inBeam(b,x,y-20))}
function newMonStep(m,d,dt,tg,slow,beams){
 if(d.ghost){m.gt=(m.gt||0)+dt;m.fd=(m.gt%3.4)>2.3&&!(m.rv>G.clk)&&!lightAt(m.x,m.y,beams)?1:0;return false}
 if(d.mole&&m.ug){const tx=tg?tg.x:CX,ty=tg?tg.y:CY,dd=Math.hypot(tx-m.x,ty-m.y);if(dd<150){m.ug=0;m.st=1;fxAll({k:'pop',x:Math.round(m.x),y:Math.round(m.y-60),s:'🐹 뿅!'});sfxAll('pop');return true}
  const a=Math.atan2(ty-m.y,tx-m.x),sp=d.sp*1.15*(m.sp||1)*Math.max(.6,slow);m.x+=Math.cos(a)*sp*dt;m.y+=Math.sin(a)*sp*dt;m.f=Math.cos(a)<0?-1:1;return true}
 if(m.st>0){m.st-=dt;return true}
 if(d.heal){m.hlT=(m.hlT||3)-dt;if(m.hlT<=0){m.hlT=3;let n=0;for(const o of G.mons)if(o!==m&&!o.dead&&!BOSS[o.k]&&!MON[o.k].shade&&o.hp<o.mhp&&Math.hypot(o.x-m.x,o.y-m.y)<210){o.hp=Math.min(o.mhp,o.hp+2);n++}if(n){m.hl=G.clk;fxAll({k:'pop',x:Math.round(m.x),y:Math.round(m.y-80),s:'💚 +2'})}}
  const dd=Math.hypot(CX-m.x,CY-m.y);if(dd<360){const a=Math.atan2(m.y-CY,m.x-CX)+.9*dt,r=Math.max(330,dd-10);m.x=CX+Math.cos(a)*r;m.y=CY+Math.sin(a)*r;m.f=-Math.sin(a)<0?-1:1;return true}return false}
 if(d.goo){m.gT=(m.gT||0)-dt;if(m.gT<=0){m.gT=.9;G.goo.push({x:Math.round(m.x),y:Math.round(m.y),t:7});if(G.goo.length>36)G.goo.shift()}return false}
 if(d.hop){if(m.air>0){m.air-=dt;const k=Math.min(1,dt/Math.max(.01,m.air+dt));m.x+=(m.hx-m.x)*k;m.y+=(m.hy-m.y)*k;if(m.air<=0){m.air=0;m.x=m.hx;m.y=m.hy;m.hc=1.3;
   for(const f of G.fences)if(Math.hypot(f.x-m.x,f.y-m.y)<56){f.hp-=18;if(f.hp<=0){G.fences=G.fences.filter(o=>o!==f);fxAll({k:'poof',x:f.x,y:f.y})}}fwHurtNear(m.x,m.y,60,18);fxAll({k:'pop',x:Math.round(m.x),y:Math.round(m.y-50),s:'💥'})}return true}
  m.hc=(m.hc||1)-dt*Math.max(.4,slow);if(m.hc<=0){const tx=tg?tg.x:CX,ty=tg?tg.y:CY,dd=Math.hypot(tx-m.x,ty-m.y),j=Math.min(175,Math.max(0,dd-d.r-14));if(j>8){const a=Math.atan2(ty-m.y,tx-m.x);m.air=.55;m.hx=m.x+Math.cos(a)*j;m.hy=m.y+Math.sin(a)*j;m.f=Math.cos(a)<0?-1:1;return true}m.hc=.5}return false}
 return false}
function gooStep(dt,P){if(!G.goo.length)return;G.goo.forEach(g=>g.t-=dt);G.goo=G.goo.filter(g=>g.t>0);for(const p of P){if(p.down)continue;if(G.goo.some(g=>Math.hypot(g.x-p.x,g.y-p.y)<34)){if(!(p.slowT>0)&&!(p.gooT>G.clk)){p.gooT=G.clk+4;msgTo(p.id,'🐌 끈끈해요! 잠깐 느려져요')}p.slowT=Math.max(p.slowT||0,.35)}}}
function eightTick(dt,P){pairTick();hideTick();
 P.forEach(p=>{if(p.em&&p.emT<G.clk)p.em=''});
 if(G.bk[2]==='b'&&G.ph!=='fail')for(const p of P){if(p.down||p.hp>=p.mhp||Math.hypot(p.x-SNOWP.x,p.y-SNOWP.y)>110){p.sh=0;continue}p.sh=(p.sh||0)+dt;if(p.sh>=6){p.sh=0;p.hp=Math.min(p.mhp,p.hp+1);fxAll({k:'pop',x:p.x,y:p.y-90,s:'🛖 💗+1'})}}}
function sixInit(save){G.raft=save&&save.raft?1:0;const il=save&&Array.isArray(save.isl)?save.isl:[];G.isl=[0,1,2].map(i=>Math.max(0,Math.min(7,il[i]|0)));
 G.tqN=Math.max(0,save&&save.tqN|0);G.tq=null;G.rides=0;G.stk=stkLoad();G.stkT=1}
function stkLoad(){const a=LS.get(STKKEY,[]);return Array.isArray(a)?a.filter(k=>STK.some(s=>s[0]===k)):[]}
function stkAdd(ids,show){const cur=stkLoad();const nw=ids.filter(k=>!cur.includes(k)&&STK.some(s=>s[0]===k));if(!nw.length)return;LS.set(STKKEY,[...cur,...nw]);
 if(show)nw.forEach(k=>{const S0=STK.find(x=>x[0]===k);toast(`🏅 새 스티커! ${S0[1]} ${S0[2]}`)})}
function stkCheck(){if(!G||!G.stk)return;const nw=STK.filter(S0=>S0[3]&&!G.stk.includes(S0[0])&&S0[3](G)).map(S0=>S0[0]);if(!nw.length)return;G.stk.push(...nw);G.resDirty=true;stkAdd(nw,false);
 if(nw.length>2)bannerAll(`🏅 새 스티커 ${nw.length}장!`,'🏅 스티커북에서 봐요',2800);else nw.forEach(k=>{const S0=STK.find(x=>x[0]===k);bannerAll(`🏅 새 스티커! ${S0[1]}`,S0[2],2800)});sfxAll('up')}
function rideHold(pt){if(pt.rider==null)return false;const r=G.players[pt.rider];if(!r||!r.on||r.down||r.ride!==pt.id){pt.rider=null;if(r&&r.ride===pt.id)r.ride=null;return false}
 pt.x=r.x;pt.y=r.y+3;pt.f=r.face;return true}
function rideToggle(pid){const p=G.players[pid];if(!p||p.down||p.quiz)return;
 if(p.ride!=null){const pt=G.pets.find(o=>o.id===p.ride);if(pt){pt.rider=null;pt.x=p.x+40;pt.y=p.y+10}p.ride=null;sayTo(pid,'Stop!');sfxTo(pid,'pop');return}
 const pt=near(G.pets.filter(o=>o.stage>=2&&o.rider==null),p.x,p.y,300);if(!pt){msgTo(pid,'다 자란 동물 친구 가까이에서 눌러요');return}
 pt.rider=pid;p.ride=pt.id;G.rides=(G.rides|0)+1;sayTo(pid,"Let's go!");fxAll({k:'pop',x:p.x,y:p.y-110,s:PETK[pt.k][2]+' 출발!'});sfxTo(pid,'up')}
function rideE(p){const pt=p.ride!=null&&G.pets.find(o=>o.id===p.ride);return pt?PETK[pt.k][2]:''}
function sail(pid,to){const p=G.players[pid];if(!p)return;if(to){p.isl=1;p.x=ISLAND.land.x;p.y=ISLAND.land.y}else{p.isl=0;p.x=DOCK.x+40;p.y=DOCK.y+40}p.vx=p.vy=0;p.tp++;
 fxAll({k:'pop',x:p.x,y:p.y-100,s:to?'🛶 섬에 왔어요!':'🛶 캠프 쪽으로!'});sayTo(pid,to?'Hello, island!':'Back to camp!');sfxTo(pid,'pop')}
function raftAct(pid){if(G.raft)return;const lack=Object.keys(RAFT_NEED).filter(k=>G.inv[k]<RAFT_NEED[k]);
 if(lack.length){msgTo(pid,'🛶 뗏목 재료: '+Object.keys(RAFT_NEED).map(k=>{const it=INV.find(i=>i[0]===k);return it[1]+' '+RAFT_NEED[k]}).join(' ')+' · 🟫 판자는 🔨 만들기에서');return}
 quiz(pid,{k:'raftb'},'🛶 뗏목 짓기',{pool:['boat','ship','wood']})}
function tqNew(r){const ix=LM.map((_,i)=>i);for(let i=ix.length-1;i>0;i--){const j=r()*(i+1)|0;[ix[i],ix[j]]=[ix[j],ix[i]]}return {s:ix.slice(0,3),i:0,done:false}}
function tqAct(pid){const t=G.tq;if(!t||t.done)return;if(t.i<2){t.i++;G.resDirty=true;const k=LM[t.s[t.i]];fxAll({k:'pop',x:G.players[pid].x,y:G.players[pid].y-100,s:'📜 다음 쪽지! '+k[1]});sayAll(tqLine(t.s,t.i));sfxAll('pop');return}
 quiz(pid,{k:'tqd'},'🗺️ 보물 상자',{word:LM[t.s[2]][0]})}
function needFor(R,p){if(R.id==='zone')return zoneNeed(zlNow());if(R.id==='bag')return bagNeed(bagNow());return R.id==='juice'&&p&&p.role==='cook'?{berry:1}:R.need}
function craft(pid,rid){const p=G.players[pid];const R=RECIPES.find(r=>r.id===rid);if(!p||!R||p.quiz||p.down)return;
 if(R.lv&&G.fireLv<R.lv){msgTo(pid,`모닥불 ${R.lv}단계가 되면 만들 수 있어요`);return}
 if(R.tow){const T=TOWERS[R.tow];if(!has(T.fr)){msgTo(pid,`${FR(T.fr)[1]} ${T.fr} 를 구하면 열려요`);return}if(G.tow.length>=towMax(G.night)){msgTo(pid,`탑은 지금 ${towMax(G.night)}개까지 세워요(장마다 1개 더)`);return}}
 const need=needFor(R,p);const lack=Object.keys(need).filter(k=>G.inv[k]<need[k]);
 if(lack.length){msgTo(pid,'재료가 모자라요: '+lack.map(k=>INV.find(i=>i[0]===k)[2]).join(', '));return}
 const nT=G.torches.filter(t=>!t.l).length,nL=G.torches.filter(t=>t.l).length;
 if(R.id==='zone'&&(G.zl|0)>=ZONE_MAX){msgTo(pid,'🏕️ 캠프는 다 넓혔어요');return}
 if(R.id==='bag'&&(G.bag|0)>=BAG_MAX){msgTo(pid,'🎒 가방은 다 키웠어요(99개)');return}
 if(R.dec){if(G.dec.length>=decMax(G.zl)){msgTo(pid,`꾸미기는 지금 ${decMax(G.zl)}개까지 놓아요`+((G.zl|0)<ZONE_MAX?' · 🏕️ 캠프를 넓히면 늘어요':''));return}
  const fx=p.x+p.face*46,fy=p.y+6;if(Math.hypot(fx-CX,fy-CY)>fireR(G.fireLv,has('owl'),G.zl,bkIs(3,'a'))){msgTo(pid,'🔥 모닥불 빛 안(캠프)에 놓아요');return}if(Math.hypot(fx-CX,fy-CY)<90){msgTo(pid,'모닥불에서 조금 떨어져서 놓아요');return}}
 if(R.id==='torch'&&nT>=R.max+2*(G.zl|0)||R.id==='lamp'&&nL>=R.max||(R.id==='fence'||R.id==='bigfence'||R.id==='sfence')&&G.fences.length>=FENCE_MAX||R.trap&&G.traps.length>=TRAP_MAX){msgTo(pid,`${R.n}는 더 세울 수 없어요`);return}
 /* 8탄 놀이 중 배열: 세 번에 한 번은 "Make a torch." 같은 문장을 조각으로 만들어야 만들어져요 */
 const ln=crLine(R);G.crN=(G.crN|0)+1;
 quiz(pid,{k:'craft',r:rid},`${R.e} ${R.n} 만들기`,ln&&G.crN%3===0?{line:ln,w:(R.pool||['wood','camp']).find(w=>CAMPW.known(w))||'wood',e:R.e,lead:'문장을 만들면 만들어져요!'}:R.trap?{pool:TRAPS[R.trap].pool}:R.tow?{pool:[TOWERS[R.tow].fr]}:R.pool?{pool:R.pool}:undefined)}
function quiz(pid,ctx,title,opt){const p=G.players[pid];if(!p||p.quiz)return;opt={...(opt||{}),st:CHAP(G.night)};const qid=nid();p.quiz=true;G.quizzes[qid]={pid,ctx};
 if(pid===myId){$('craft').hidden=true;CAMPD.close();CAMPL.closeAll();CAMPW.ask(ME.level,title,opt).then(r=>quizDone(qid,r.ok,r.word,r.cancel,r.again))}else send({t:'quiz',qid,title,opt});return qid}
function quizDone(qid,ok,word,cancel,again){const q=G.quizzes[qid];if(!q)return;delete G.quizzes[qid];const p=G.players[q.pid];if(p)p.quiz=false;
 /* 금색 단어 카드: 같은 단어를 3번 맞히면 (addWord) */
 if(ok){addWord(word,q.pid);if(p)p.star=Math.min(3,(p.star|0)+1)}
 /* 틀렸거나, 철자를 도움 받아 썼으면 내일 📦 복습 상자에 */
 if((!ok&&!cancel||ok&&again)&&typeof word==='string'&&CAMPW.known(word)&&!G.missed.includes(word)){G.missed.push(word);G.missed=G.missed.slice(-6)}
 const c=q.ctx;
 if(c.k==='mb'||c.k==='mbn'){mbDone(qid,c.k,ok,q.pid);return}
 if(c.k==='hwp'||c.k==='hwt'){hwDone(qid,c.k,ok,q.pid);return}
 if(c.k==='igt'||c.k==='igd'){mailDone(qid,c.k,ok,q.pid);return}
 /* ✖ 그만하기: 보상도 벌도 없이 닫기. 같은 곳에서 다시 누르면 또 할 수 있어요 */
 if(cancel){msgTo(q.pid,'괜찮아요! 다시 하고 싶으면 또 눌러요');return}
 if(c.k==='fish'){if(ok){catchCrit(c.c,q.pid);if(c.c==='fish'){add('fish',1);msgTo(q.pid,'🐟 물고기 +1 · 식당에서 써요')}else{add('ammo',3);msgTo(q.pid,'🏹 +3')}chalBump('fish')}return}
 if(c.k==='hws'){if(ok&&G.hw&&!G.hw.done)hwWin();else if(!ok)msgTo(q.pid,'아쉬워요! 다시 해 봐요');return}
 if(c.k==='review'){reviewDone(ok,q.pid);if(!ok)msgTo(q.pid,'괜찮아요! 내일 또 나와요');return}
 if(c.k==='isle'){if(!ok){msgTo(q.pid,'아쉬워요! 다시 해 봐요');return}if(!G.br||G.br.got)return;G.br.got=true;const R={wood:5,stone:4,berry:3,ammo:8};addAll(R);fxAll({k:'pop',x:ISLE.x,y:ISLE.y-70,s:'💎 '+giftS(R)});bannerAll('💎 섬 보물!',giftS(R),3000);sfxAll('up');return}
 if(!ok){msgTo(q.pid,c.k==='fireq'?'아쉬워요! 모닥불 옆에서 다시 풀어요':c.k==='weather'?'괜찮아요! 다음에 맞혀요':'아쉬워요! 다시 해 봐요');return}
 if(nineDone(c,q.pid))return;
 if(c.k==='open'){const ch=G.chests.find(o=>o.id===c.id);if(!ch){msgTo(q.pid,'상자가 사라졌어요');return}G.chests=G.chests.filter(o=>o!==ch);G.resDirty=true;
  let R=[{wood:4},{stone:3},{berry:3},{ammo:6},{wood:2,stone:2}][Math.random()*5|0];
  if(ch.g)R={wood:3,stone:2,berry:2};else if(G.rainbow){const R2={};Object.keys(R).forEach(k=>R2[k]=R[k]*2);R=R2}
  addAll(R);
  fxAll({k:'pop',x:ch.x,y:ch.y-40,s:Object.keys(R).map(k=>'+'+R[k]+' '+INV.find(i=>i[0]===k)[1]).join(' ')});sfxAll('build');chalBump('box');
  const room=G.pets.length+G.eggs.length<3;
  if(ch.g){LS.set(DAILYKEY,today());G.daily=false;
   if(room){G.eggs.push({id:nid(),n:2});writePets();bannerAll('🥚 알을 받았어요!','2밤 지나면 동물 친구가 태어나요',3200)}
   else{const left=DECO.filter(d=>!G.deco.includes(d[0]));const d=left.length?left[Math.random()*left.length|0]:DECO[0];G.deco=[...G.deco.filter(x=>x!==d[0]),d[0]].slice(-5);LS.set(DECOKEY,G.deco);G.resDirty=true;bannerAll(`🎨 ${d[0]} 장식을 받았어요!`,'캠프가 예뻐졌어요',3200)}}
  else if(room&&Math.random()<.3){G.eggs.push({id:nid(),n:2});writePets();bannerAll('🥚 알을 찾았어요!','2밤 지나면 동물 친구가 태어나요',3200)}}
 else if(c.k==='tpw'){const Z=ZONES.find(z=>z.k===c.z);if(Z&&!G.tps.includes(Z.k)){G.tps.push(Z.k);G.resDirty=true;bannerAll(`✨ ${Z.e} ${Z.n} 돌이 깨어났어요!`,'캠프의 같은 돌에서 바로 올 수 있어요',3000);sfxAll('up');writeSave()}}
 else if(c.k==='wq'){const m=G.mons.find(o=>o.id===c.id),w=m&&m.w;let n=0;G.mons.forEach(o=>{if(o.k==='wslime'&&!o.dead&&(o===m||w&&o.w===w)){hurtMon(o,999,{w:'word'});n++}});msgTo(q.pid,n?`🔤 한 방! ${w||''}`:'단어 슬라임이 벌써 사라졌어요')}
 else if(c.k==='revive'){const o=G.players[c.id];if(o&&o.down){if(c.id!==q.pid)rec(q.pid,'r');o.down=false;o.hp=2;o.hurt=1.5;fxAll({k:'pop',x:o.x,y:o.y-80,s:'💖 일어났다!'});sfxAll('day')}}
 else if(c.k==='statq'){if(G.su.rd)statUp(q.pid)}
 else if(c.k==='gate'){if(G.gk===1){G.gk=2;G.resDirty=true;bannerAll('🌸 꽃 정원이 열렸어요!','음악 돌·밀기 상자·점프 패드가 있어요',3800);sayAll('The garden is open!');sfxAll('up');writeSave()}}
 else if(c.k==='lhq'){if(G.lh.rd)lhUp(q.pid)}
 else if(c.k==='spell')spellCast(q.pid,word);
 else if(c.k==='wire'){if(G.fxp.br){G.fxp.br=0;G.fxN++;addAll({ammo:4,stone:2});G.resDirty=true;bannerAll('💡 가로등이 켜졌어요!','밤에 둘레 몬스터가 느려지고 👻 유령이 또렷해져요 · 🏹+4 🪨+2',3600);sayAll('The light is on!');sfxAll('up')}}
 else if(c.k==='raftb'){if(G.raft)return;if(Object.keys(RAFT_NEED).some(k=>G.inv[k]<RAFT_NEED[k])){msgTo(q.pid,'그 사이에 재료가 모자라졌어요');return}Object.keys(RAFT_NEED).forEach(k=>G.inv[k]-=RAFT_NEED[k]);G.raft=1;G.resDirty=true;
  bannerAll('🛶 뗏목을 지었어요!','나루터에서 비밀 섬으로 가요',3400);sayAll('We made a boat!');sfxAll('up');writeSave()}
 else if(c.k==='shell'){const ci=chIdx(G.night);if(G.isl[ci]>>c.i&1)return;G.isl[ci]|=1<<c.i;G.resDirty=true;const S1=ISLAND.shells[c.i];fxAll({k:'pop',x:S1.x,y:S1.y-60,s:'🐚 '+ISLW[ci][c.i]+'!'});sfxAll('pop');
  if(G.isl[ci]===7){const R={wood:6,stone:4,berry:4,plank:1};addAll(R);const F=ISLF[ci];bannerAll(`🏝️ ${F[1]} ${F[0]} 친구를 만났어요!`,'선물 '+giftS(R),3800);sayAll(`Hello, ${F[0]}!`);sfxAll('up');writeSave()}}
 else if(c.k==='tqd'){const t=G.tq;if(!t||t.done)return;t.done=true;G.tqN=(G.tqN|0)+1;G.resDirty=true;const R={wood:5,stone:5,berry:3,ammo:6};addAll(R);bannerAll('🗺️ 보물 지도 끝까지 왔어요!','보물 '+giftS(R),3400);sayAll('Treasure!');sfxAll('up')}
 else if(c.k==='fireq'){if(G.fireReady&&!G.fireDone.includes(q.pid)){G.fireDone.push(q.pid);if(alive().length>1&&!alive().every(o=>G.fireDone.includes(o.id)))msgTo(q.pid,'🔥 좋아요! 친구도 맞히면 불이 커져요')}fireCheck()}
 else if(c.k==='weather'){if(c.w==='rain'){G.fire=Math.min(100,G.fire+15);msgTo(q.pid,'🌧️ 맞았어요! 모닥불 +15')}else if(c.w==='snow'){add('ammo',3);msgTo(q.pid,'❄️ 맞았어요! 화살 +3')}else{add('berry',2);msgTo(q.pid,'🌈 맞았어요! 딸기 +2')}}
 else if(c.k==='rescue'){if(!G.lost)return;const f=FR(G.lost.k);fxAll({k:'poof',x:G.lost.x,y:G.lost.y});G.saved.push(f[0]);G.lost=null;
  if(f[0]==='rabbit')G.players.forEach(o=>{if(o){o.mhp=4;if(!o.down)o.hp=Math.min(4,o.hp+1)}});
  const t=TENTS[G.saved.length-1];fxAll({k:'pop',x:t[0],y:t[1]-80,s:f[1]+' 고마워요!'});G.orders.push(newOrder(f[1]));G.resDirty=true;bannerAll(`${f[1]} ${f[0]} 를 구했어요!`,`텐트가 생겼어요 · ${f[2]}`,3600);sfxAll('up');writeSave()}
 else if(c.k==='care'){const pt=G.pets.find(o=>o.id===c.id);if(!pt||!pt.need)return;pt.need=null;pt.needT=35+Math.random()*20;pt.grow++;chalBump('pet');
  const st=pt.grow>=7?2:pt.grow>=3?1:0;if(st>pt.stage){pt.stage=st;bannerAll(`${PETK[pt.k][st]} ${pt.k} 가 자랐어요!`,st===2?'다 컸어요! 밤에 빛을 내고 열매를 주워 와요':'조금 더 돌봐 주면 다 커요',3200);sfxAll('up')}
  else{fxAll({k:'pop',x:pt.x,y:pt.y-60,s:'💗'});sfxTo(q.pid,'pop')}writePets()}
 else if(c.k==='stones'){if(G.stoneDone)return;G.stoneDone=true;const R={wood:4,stone:3,berry:2,ammo:5};addAll(R);
  fxAll({k:'pop',x:STONE.x,y:STONE.y-80,s:'💎 보물! +4🪵 +3🪨 +2🍓 +5🏹'});bannerAll('💎 징검다리 보물!','내일 또 건너요',2600);sfxAll('up')}
 else if(c.k==='up'){const obj=c.ty==='torch'?near(G.torches.filter(o=>!o.l),c.x,c.y,3):near(G.fences,c.x,c.y,3);if(!obj||obj.lv>=3)return;
  const need=UPC[c.ty];if(Object.keys(need).some(k=>G.inv[k]<need[k])){msgTo(q.pid,'그 사이에 재료가 모자라졌어요');return}
  Object.keys(need).forEach(k=>G.inv[k]-=need[k]);obj.lv++;if(c.ty==='fence')obj.hp=FENCE_HP[obj.lv];
  fxAll({k:'pop',x:obj.x,y:obj.y-70,s:`⬆️ ${obj.lv}단계!`});sfxAll('build')}
 else if(c.k==='twup'){const t=G.tow.find(o=>o.id===c.id);if(!t||t.lv>=2)return;if(Object.keys(TW_UPC).some(k=>G.inv[k]<TW_UPC[k])){msgTo(q.pid,'그 사이에 재료가 모자라졌어요');return}
  Object.keys(TW_UPC).forEach(k=>G.inv[k]-=TW_UPC[k]);t.lv=2;t.br=c.b;const T=TOWERS[t.k];fxAll({k:'pop',x:t.x,y:t.y-110,s:`${T[c.b][1]} ${T[c.b][0]}!`});sfxAll('build');G.resDirty=true}
 else if(c.k==='craft'){const R=RECIPES.find(r=>r.id===c.r);const need=needFor(R,p);if(Object.keys(need).some(k=>G.inv[k]<need[k])){msgTo(q.pid,'그 사이에 재료가 모자라졌어요');return}
  Object.keys(need).forEach(k=>G.inv[k]-=need[k]);
  const fx=p?p.x+p.face*46:CX,fy=p?p.y+6:CY;
  if(R.id==='torch')G.torches.push({x:fx,y:fy,lv:1,l:0});
  else if(R.id==='lamp')G.torches.push({x:fx,y:fy,lv:1,l:1});
  else if(R.tow){G.tow.push({id:nid(),k:R.tow,x:fx,y:fy,lv:1,br:'',cd:0});G.resDirty=true}
  else if(R.id==='fence')G.fences.push({id:nid(),x:fx,y:fy,hp:FENCE_HP[1],lv:1});
  else if(R.id==='bigfence')G.fences.push({id:nid(),x:fx,y:fy,hp:FENCE_HP[3],lv:3});
  else if(R.id==='sfence')G.fences.push({id:nid(),x:fx,y:fy,hp:FENCE_HP[4],lv:4});
  else if(R.dec){G.dec.push({id:nid(),k:R.dec,x:fx,y:fy,bt:0});G.resDirty=true}
  else if(R.trap){G.traps.push({id:nid(),k:R.trap,x:fx,y:fy,u:R.trap==='pop'&&U('pop')?2:TRAPS[R.trap].u,hp:BELL_HP,pid:q.pid});rec(q.pid,'t');roleDone(q.pid,'plant')}
  if(R.id==='fence'||R.id==='bigfence'||R.id==='sfence'){rec(q.pid,'f');roleDone(q.pid,'fix')}
  else if(R.id==='plank'||R.id==='brick')add(R.id,1);
  else if(R.id==='zone'){G.zl=Math.min(ZONE_MAX,(G.zl|0)+1);G.resDirty=true;bannerAll(`🏕️ 캠프가 넓어졌어요! (${G.zl}/${ZONE_MAX})`,'모닥불 빛이 넓어지고, 횃불·꾸미기를 2개씩 더 놓아요',3400);sfxAll('up');sayAll('Our camp is big!')}
  else if(R.id==='bag'){G.bag=Math.min(BAG_MAX,(G.bag|0)+1);G.resDirty=true;bannerAll(`🎒 가방이 커졌어요! (${BAGC[G.bag]}개까지)`,'나무·돌·딸기를 더 많이 들 수 있어요',3200);sfxAll('up');sayAll('My bag is big!')}
  else if(R.id==='ammo')add('ammo',5);
  else if(R.id==='log')G.fire=Math.min(100,G.fire+25);
  else if(R.id==='juice')G.players.forEach(o=>{if(o&&!o.down)o.hp=o.mhp});
  fxAll({k:'pop',x:fx,y:fy-50,s:R.e+' '+R.n+'!'});sfxAll('build');if(R.id==='torch')chalBump('torch');if(R.id==='fence'||R.id==='bigfence'||R.id==='sfence')chalBump('fence')}}
/* 몬스터 다치기. o.w=무엇으로(sword·hammer·arrow·boom·water·star·pop·torch·word), o.x·o.y=어디에서
   왕 슬라임은 칼 3배·화살 2배로 줄어요(3탄: 공격해도 안 줄어 보이던 것 고침). 몬스터마다 약한 무기가 있어요 */
const BOSSK={sword:3,hammer:2,arrow:2,boom:2,water:2,star:1.5,combo:2};
function hurtMon(m,d,o){o=o||{};const w=o.w||'';
 /* 🌑 그림자는 무기가 안 통해요. 빛으로만! */
 if(MON[m.k].shade){if(w&&w!=='torch'&&!(m.hintT>0)){m.hintT=2;fxAll({k:'pop',x:m.x,y:m.y-MON[m.k].r*2.4,s:'🔦 빛으로 비춰요!'})}return}
 /* 8탄: 👻 흐려진 유령은 빛·마법만, 🐹 땅속 두더지는 🏏 뿅방망이만(콩! 하고 나와요), 🐸 뛰는 중인 개구리는 칼·방망이가 안 닿아요 */
 const hint=t=>{if(w&&w!=='torch'&&!(m.ht>(G.clk||0))){m.ht=(G.clk||0)+2;fxAll({k:'pop',x:Math.round(m.x),y:Math.round(m.y-MON[m.k].r*2.6),s:t})}};
 if(m.k==='ghost'&&m.fd&&w!=='torch'&&w!=='spell'&&w!=='super'&&w!=='star'&&w!=='word'){hint('👻 빛 안에서 또렷해져요!');return}
 if(m.k==='mole'&&m.ug){if(w==='hammer'){m.ug=0;m.st=1;d*=2;fxAll({k:'pop',x:Math.round(m.x),y:Math.round(m.y-60),s:'🏏 콩! 뿅!'})}else if(w!=='spell'&&w!=='super'){hint('🐹 땅속이에요! 🏏 로 콩!');return}}
 if(m.k==='hopper'&&m.air>0&&(w==='sword'||w==='hammer'))return;
 if(BOSS[m.k]){d*=BOSSK[w]||1;if(BOSS[m.k].weak&&w&&w!=='torch')d*=m.weak>0?3:.6}
 if(m.k==='spike'&&w==='pop'||m.k==='shroom'&&w==='boom')d*=2;
 if(m.k==='snowkid'&&w==='torch')d*=3;
 if(m.k==='turtle'&&o.x!=null&&w!=='pop'&&w!=='star'&&w!=='word'&&w!=='super'){const c=Math.cos(Math.atan2(o.y-m.y,o.x-m.x)-(m.ang||0));
  if(c>.35){d*=.25;if(w!=='torch'&&!(m.shT>0)){m.shT=.8;fxAll({k:'pop',x:m.x,y:m.y-80,s:'🛡️ 뒤에서 쳐요!'})}}else if(c<-.35){d*=3;/* 🐢 앞뒤 협공: 친구가 앞에 있으면 더 세게 */const fr=alive().find(q=>q.id!==o.pid&&!q.down&&Math.hypot(q.x-m.x,q.y-m.y)<160&&Math.cos(Math.atan2(q.y-m.y,q.x-m.x)-(m.ang||0))>.3);if(fr&&o.pid!=null){d*=1.5;if(!(m.shT>0)){m.shT=.8;fxAll({k:'pop',x:m.x,y:m.y-80,s:'🤝 협공!'})}}}}
 if(m.k==='ram'&&m.cs===3)d*=2;
 if(o.pid!=null){const pp=G.players[o.pid];if(pp){if(pp.pw==='dmg'&&w!=='super')d*=2;const g=SGW[w];if(g&&!((pp.sg|0)>=100)){pp.sg=Math.min(100,(pp.sg||0)+g);if(pp.sg>=100){msgTo(o.pid,'⚡ 필살기가 찼어요! ⚡ 버튼을 눌러요');sfxTo(o.pid,'up')}}}}
 m.hp-=d;m.flash=.15;
 if(w&&w!=='torch'&&w!=='word'&&!((m.dmT|0)>G.clk*10-2)){m.dmT=G.clk*10;const n=d>=1?Math.round(d):Math.round(d*10)/10;fxAll({k:'dmg',x:Math.round(m.x+(Math.random()-.5)*24),y:Math.round(m.y-MON[m.k].r*2-10),s:'-'+n,b:BOSS[m.k]?1:0})}
 if(m.hp<=0&&!m.dead){m.dead=true;fxAll({k:'poof',x:m.x,y:m.y});if(o.pid!=null)rec(o.pid,'k');if(BOSS[m.k]){if(G.night===LAST&&!G.en)setTimeout(win,900);else{bannerAll(`${BOSS[m.k].n} 을 물리쳤어요! 🎉`,'곧 아침이 와요',2600);sfxAll('up');setTimeout(()=>{if(G&&G.ph==='night')dawn()},1600)}}
  if(m.k==='shroom')for(let i=0;i<2;i++)spawn('mini',m.x+(i?26:-26),m.y+12);
  if(MON[m.k].shiny){add('spark',1);G.resDirty=true;bannerAll('✨ 별조각을 얻었어요!',`등대 4·5층에 써요 · 지금 ✨ ${G.inv.spark}개`,3200);sfxAll('up');sayAll('You got a star!')}
  if(m.el){if(G.ph==='night'&&Math.random()<.5)G.drops.push({id:nid(),x:m.x,y:m.y});const k=Math.random()<.5?'plank':'brick';add(k,1);add('ammo',3);fxAll({k:'pop',x:m.x,y:m.y-80,s:'👑 '+INV.find(i=>i[0]===k)[1]+'+1 🏹+3'})}}}

/* 동물 친구: 플레이어를 따라다니고, 가끔 원하는 게 생겨요. 다 크면 열매를 주워 오고 밤에 빛을 내요 */
function stepPets(dt,P){const n=P.length;
 for(let i=0;i<G.pets.length;i++){const pt=G.pets[i];if(rideHold(pt))continue;const o=n?P[i%n]:null;
  const tx=o?o.x+(i%2?-1:1)*(46+i*10):NESTS[i%3][0],ty=o?o.y+18+i*6:NESTS[i%3][1];const dx=tx-pt.x,dy=ty-pt.y,d=Math.hypot(dx,dy);
  if(d>500){pt.x=tx;pt.y=ty}else if(d>26){const sp=Math.min(230,d*2.6)*dt;pt.x+=dx/d*sp;pt.y+=dy/d*sp;if(Math.abs(dx)>4)pt.f=dx<0?-1:1}
  if(G.ph==='day'||G.ph==='night'){if(!pt.need){pt.needT-=dt;if(pt.needT<=0){const l=NEEDK.filter(k=>k!==pt.ln);pt.need=pt.ln=l[Math.random()*l.length|0]}}
   if(pt.stage>=2&&G.ph==='day'){pt.helpT-=dt;if(pt.helpT<=0){pt.helpT=30;const g=Math.random()<.5?'berry':'wood';add(g,1);fxAll({k:'pop',x:pt.x,y:pt.y-50,s:'+1 '+INV.find(x=>x[0]===g)[1]})}}}}}

/* 함정: 밤에 몬스터가 밟으면(날아다니는 몬스터는 안 밟아요) */
function stepTraps(dt){for(const t of G.traps){t.rt=Math.max(0,(t.rt||0)-dt);
  if(t.k==='bell')continue;
  if(t.k==='wind'){t.cd=(t.cd||0)-dt;if(t.cd>0)continue;let any=false;
   for(const m of G.mons){if(m.dead||BOSS[m.k]||MON[m.k].fly)continue;const dd=Math.hypot(m.x-t.x,m.y-t.y);if(dd<125&&dd>0){const kb=m.k==='golem'||m.k==='turtle'?30:75;m.x+=(m.x-t.x)/dd*kb;m.y+=(m.y-t.y)/dd*kb;any=true}}
   if(any){t.cd=1.6;fxAll({k:'pop',x:t.x,y:t.y-70,s:'🌀 휘잉!'})}else t.cd=.2;continue}
  for(const m of G.mons){if(t.u===0)break;if(m.dead||MON[m.k].fly||Math.hypot(m.x-t.x,m.y-t.y)>MON[m.k].r+22)continue;
   if(t.k==='pop'){t.u=0;fxAll({k:'poof',x:t.x,y:t.y});fxAll({k:'pop',x:t.x,y:t.y-60,s:'🌼 펑!'});sfxAll('hit');for(const o of G.mons)if(!o.dead&&!MON[o.k].fly&&Math.hypot(o.x-t.x,o.y-t.y)<115)hurtMon(o,4,{w:'pop',x:t.x,y:t.y,pid:t.pid})}
   else if(t.k==='honey'&&!(m.stk>0)){m.stk=3;t.u--;fxAll({k:'pop',x:m.x,y:m.y-60,s:'🍯 끈끈!'})}
   else if(t.k==='ice'&&!(m.frz>0)&&!BOSS[m.k]){m.frz=m.k==='raccoon'?4:2;t.u--;fxAll({k:'pop',x:m.x,y:m.y-60,s:'🧊 꽁꽁!'})}}}}
/* 🪃 부메랑: 날아갔다가 던진 사람에게 돌아와요. 가고 올 때 한 번씩 맞혀요 */
function stepBooms(dt){for(const b of G.booms){b.t+=dt;const o=G.players[b.pid];
  if(b.t>.42&&o){if(!b.back){b.back=1;b.hit=[]}const a=Math.atan2(o.y-30-b.y,o.x-b.x);b.vx=Math.cos(a)*720;b.vy=Math.sin(a)*720;if(Math.hypot(o.x-b.x,o.y-30-b.y)<40)b.t=9}
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  for(const m of G.mons)if(!m.dead&&!b.hit.includes(m.id)&&Math.hypot(m.x-b.x,m.y-b.y)<MON[m.k].r+18){b.hit.push(m.id);hurtMon(m,2,{w:'boom',x:b.x-b.vx*.1,y:b.y-b.vy*.1,pid:b.pid})}}
 G.booms=G.booms.filter(b=>b.t<2.2)}
function step(dt){
 const P=G.players.filter(p=>p&&p.on);
 P.forEach(p=>{p.cd=Math.max(0,p.cd-dt);p.roll=Math.max(0,(p.roll||0)-dt);p.hurt=Math.max(0,p.hurt-dt);p.anim=Math.max(0,p.anim-dt);p.slowT=Math.max(0,(p.slowT||0)-dt)});
 G.clk=(G.clk||0)+dt;if(G.lh.lv)G.lha=angN((G.lha||0)+lhSp(G.lh.lv)*dt);flStep(P,dt);stepPets(dt,P);for(const q of P){seaClamp(q,q.isl);gardenClamp(q,G.gk>=2);if(!q.mv&&!q.up)fwClamp(q,G.fw,G.wt)}gardenStep(P);G.stkT=(G.stkT||0)-dt;if(G.stkT<=0){G.stkT=2;stkCheck()}fireCheck();stepBugs(dt);stepBridge(P);stepLog(dt);eightTick(dt,P);nineTick(dt,P);
 G.sig.forEach(s=>{s.t-=dt;if(s.ok||(s.k!=='help'&&s.k!=='over'))return;const me=G.players[s.pid],o=P.find(q=>q.id!==s.pid&&!q.down);if(me&&o&&Math.hypot(o.x-me.x,o.y-me.y)<170)sigOk(s,o)});G.sig=G.sig.filter(s=>s.t>0);
 if(G.ph==='day'){if(!G.uc)G.t-=dt;if(G.t<=25&&!G.warned){G.warned=true;bannerAll('⚠️ 몬스터가 올 쪽이 보여요','그쪽에 울타리·횃불을 세워요',3000)}if(G.t<=15&&!G.prep){G.prep=true;bannerAll('🛡️ 준비 시간!','점선 길에 🌼 함정을 심어요',3000)}if(G.t<=0)startNight()}
 else if(G.ph==='dawn'||G.ph==='fail'){G.phT-=dt;if(G.phT<=0){if(G.ph==='dawn')startDay();else retryNight()}}
 else if(G.ph==='night'){
  if(!bossOf(G.night,G.en)){G.t-=dt;if(G.t<=0){dawn();return}}
  if(G.weather==='rain')G.fire-=.45*dt;
  G.spawnT-=dt;if(G.shinyT>0){G.shinyT-=dt;if(G.shinyT<=0)shinySpawn()}if(G.wv)waveStep(dt);cartStep(dt);dropStep(G.players.filter(p=>p&&p.on));
  if(G.spawnLeft>0&&G.spawnT<=0){const n=G.night,k=pickMon(n);const pack=n>=3&&Math.random()<.25?Math.min(G.spawnLeft,2+(Math.random()*2|0)):1;const a=spawn(k);G.spawnLeft--;for(let i=1;i<pack;i++){spawn(i%2?k:'slime',a.x+(Math.random()-.5)*90,a.y+(Math.random()-.5)*90);G.spawnLeft--}G.spawnT=G.spawnGap*pack}
  if((G.shLeft>0||G.shBig)&&(G.shT-=dt)<=0){G.shT=11;if(G.shBig&&(G.shLeft<=1||Math.random()<.4)){G.shBig=0;spawn('bigshadow');bannerAll('🌑 큰 그림자가 와요!','🔦 빛 두 개를 같이 비춰요',2600)}else if(G.shLeft>0){G.shLeft--;spawn('shadow')}}
  if(bossOf(G.night,G.en)){G.bossT-=dt;const b=G.mons.find(m=>BOSS[m.k]);if(b){
   /* ✨ 약점: 11초마다 4초 동안 반짝여요(그때 3배) */
   if(BOSS[b.k].weak){if(b.weak>0)b.weak-=dt;else{b.wkT=(b.wkT||0)-dt;if(b.wkT<=0){b.weak=4;b.wkT=11;fxAll({k:'pop',x:b.x,y:b.y-170,s:'✨ 약점! 지금 쳐요!'});sfxAll('up')}}}
   if(G.bossT<=0){G.bossT=7;const half=b.hp<b.mhp/2,third=b.hp<b.mhp/3;
    if(b.k==='shroomboss'){spawn('mini',b.x+50,b.y+20);spawn(half?'shroom':'mini',b.x-50,b.y+20)}
    else if(b.k==='moonboss'){spawn(half?'cloud':'balloon',b.x+60,b.y+20);spawn(half?'wolf':'bat',b.x-60,b.y+20);if(third&&Math.random()<.5)spawn('turtle',b.x,b.y+70)}
    else{spawn(half?'wolf':'slime',b.x+50,b.y+20);spawn(half?'bat':'slime',b.x-50,b.y+20);if(third&&Math.random()<.5)spawn('golem',b.x,b.y+60)}}}}
  const fr=fireR(G.fireLv,has('owl'),G.zl,bkIs(3,'a'))*.85,fs=fireSlow(G.fireLv),snow=G.weather==='snow'?.75:1;
  stepTraps(dt);stepBooms(dt);ncStep(dt,P);benchStep(dt,P);gooStep(dt,P);
  const lit=G.torches.filter(t=>!t.l&&!t.out),bells=G.traps.filter(t=>t.k==='bell'&&t.hp>0);
  const beams=P.filter(p=>p.fl&&!p.down&&!p.quiz).map(p=>({pid:p.id,x:p.x,y:p.y-30,a:p.ba||0,lh:p.role==='light'}));towStep(dt,P,beams);
  for(const m of G.mons){if(m.dead)continue;const d=MON[m.k];m.cd=Math.max(0,m.cd-dt);m.flash=Math.max(0,(m.flash||0)-dt);m.shT=Math.max(0,(m.shT||0)-dt);
   if(d.shade){shadeStep(m,d,dt,beams,P,fr);continue}
   if(d.shiny){shinyStep(m,d,dt,P);continue}
   let slow=snow,tor=1;
   for(const t of G.torches){if(t.out)continue;const dd=Math.hypot(t.x-m.x,t.y-m.y);if(t.l){if(dd<200&&tor>.6)tor=.6}else if(dd<torR(t.lv,U('torch'))){if(tor>.55)tor=.55;hurtMon(m,TORCH_D[t.lv||1]*dt,{w:'torch'})}}
   if(m.dead)continue;
   /* 🧊 얼음 덫: 잠깐 멈춤 · 🍯 끈끈 꿀: 아주 느림 */
   if(m.frz>0){m.frz-=dt;continue}
   if(m.stk>0){m.stk-=dt;slow*=.35}
   slow*=tor;if(Math.hypot(CX-m.x,CY-m.y)<fr)slow*=fs;
   for(const p of P)if(p.role==='light'&&!p.down&&Math.hypot(p.x-m.x,p.y-m.y)<170){slow*=.75;break}
   for(const o of G.dec)if(o.k==='fount'&&Math.hypot(o.x-m.x,o.y-m.y)<FOUNT_R){slow*=.7;break}
   if(!G.fxp.br&&Math.hypot(FIXP.x-m.x,FIXP.y-m.y)<FIXR)slow*=.7;if(G.bk[2]==='a'&&Math.hypot(SNOWP.x-m.x,SNOWP.y-m.y)<220)slow*=.75;
   if(G.lh.lv&&G.ph==='night'&&lhIn(m.x,m.y)){slow*=.5;if(G.lh.lv>=3){hurtMon(m,.9*dt,{w:'torch'});if(m.dead)continue}}
   for(const pt of G.pets)if(pt.stage>=2&&Math.hypot(pt.x-m.x,pt.y-m.y)<110){slow*=U('pet')?.55:.75;break}
   if(G.bl.length&&bLv('bell')>=3){const dd=fwD(m.x,m.y);if(dd>0&&dd<170)slow*=.8}
   /* 노리는 곳: 가까운 친구 > (🦝 너구리는 켜진 횃불) > (🔔 종이 있으면 종) > 모닥불 */
   let tg=null,td=320,obj=null,goal='fire',tx=CX,ty=CY,gr=d.r+42;
   if(!(m.k==='raccoon'&&lit.length)){for(const p of P){if(p.down||p.quiz||p.up)continue;const dd=Math.hypot(p.x-m.x,p.y-m.y);if(dd<td){td=dd;tg=p}}}
   if(d.ram&&ramStep(m,d,dt,tg,slow))continue;
   if((d.ghost||d.mole||d.heal||d.goo||d.hop||m.st>0)&&newMonStep(m,d,dt,tg,slow,beams))continue;
   if(tg){goal='p';tx=tg.x;ty=tg.y}
   else if(m.k==='raccoon'&&lit.length&&(obj=near(lit,m.x,m.y,1e9))){goal='torch';tx=obj.x;ty=obj.y;gr=d.r+16}
   else if(!BOSS[m.k]&&(obj=ncTarget(m.x,m.y))){goal='nc';tx=obj.x;ty=obj.y;gr=d.r+26}
   else if(!BOSS[m.k]&&(obj=near(bells,m.x,m.y,650))){goal='bell';tx=obj.x;ty=obj.y;gr=d.r+30}
   if((d.boar||d.beaver)&&!(tg&&td<(d.boar?120:60))){const gi=fwTarget(m,d);if(gi>=0){const q=fwPos(gi,1);goal='wall';tx=q.x;ty=q.y;tg=null}}
   const a=Math.atan2(ty-m.y,tx-m.x);m.ang=a;const sp=d.sp*(m.sp||1)*slow;let nx=m.x+Math.cos(a)*sp*dt,ny=m.y+Math.sin(a)*sp*dt;
   if(d.bee){const z=Math.sin(G.clk*7+m.id)*95*dt;nx+=Math.cos(a+1.57)*z;ny+=Math.sin(a+1.57)*z}
   const f=d.fly||d.ghost?null:G.fences.find(f=>Math.hypot(f.x-nx,f.y-ny)<d.r+(f.lv>=3?30:24));const gd=Math.hypot(tx-m.x,ty-m.y);
   const wi=d.fly||d.ghost?-1:fwBlk(m,nx,ny,d.r);
   if(wi>=0)fwMonHit(m,d,wi,dt);
   else if(f){f.hp-=d.fence*dt*(U('fence')?.7:1);if(f.hp<=0){G.fences=G.fences.filter(o=>o!==f);fxAll({k:'poof',x:f.x,y:f.y})}}
   else if(goal==='p'&&gd<d.r+20){if(m.cd<=0&&tg.hurt<=0&&!(tg.roll>0)){m.cd=d.cd;tg.hp--;tg.hurt=1;if(m.k==='snowkid'){tg.slowT=2.5;msgTo(tg.id,'⛄ 앗 차가워! 잠깐 느려져요')}sfxTo(tg.id,'hurt');if(tg.hp<=0){tg.down=true;tg.hp=0;fxAll({k:'pop',x:tg.x,y:tg.y-80,s:'도와줘! 💫'})}}}
   else if(goal==='fire'&&gd<gr){G.fire-=d.fire*dt*(1-.2*U('fire'))*stFire(G.su.lv)*(m.el?1.4:1)*(1-.05*((G.cl|0||1)-1))}
   else if(goal==='torch'&&gd<gr){obj.out=1;lit.splice(lit.indexOf(obj),1);fxAll({k:'pop',x:obj.x,y:obj.y-70,s:'🦝 후~ 꺼졌어요'})}
   else if(goal==='nc'&&gd<gr){obj.hp-=d.fire*dt;if(!(obj.rt>0)){obj.rt=1.3;fxAll({k:'pop',x:obj.x,y:obj.y-70,s:obj.k?'🐾 앗! 지켜 줘요':'🪺 앗! 둥지가 흔들려요'})}if(obj.hp<=0)ncHurt(obj)}
   else if(goal==='bell'&&gd<gr){obj.hp-=d.fire*dt;if(!(obj.rt>0)){obj.rt=1.4;fxAll({k:'pop',x:obj.x,y:obj.y-80,s:'🔔 딸랑!'})}if(obj.hp<=0){fxAll({k:'poof',x:obj.x,y:obj.y});bells.splice(bells.indexOf(obj),1)}}
   else{m.x=nx;m.y=ny}
   m.f=Math.cos(a)<0?-1:1}
  // 몬스터끼리 살짝 밀어내기
  for(let i=0;i<G.mons.length;i++)for(let j=i+1;j<G.mons.length;j++){const a=G.mons[i],b=G.mons[j],rr=MON[a.k].r+MON[b.k].r-6,dx=b.x-a.x,dy=b.y-a.y,dd=Math.hypot(dx,dy);if(dd>0&&dd<rr){const push=(rr-dd)/2;if(!BOSS[a.k]){a.x-=dx/dd*push;a.y-=dy/dd*push}if(!BOSS[b.k]){b.x+=dx/dd*push;b.y+=dy/dd*push}}}
  for(const ar of G.arrows){ar.x+=ar.vx*dt;ar.y+=ar.vy*dt;ar.life-=dt;const m=G.mons.find(m=>!m.dead&&Math.hypot(m.x-ar.x,m.y-ar.y)<MON[m.k].r+8);if(m){hurtMon(m,ar.d!=null?ar.d:ar.w?1:2,{w:ar.w?'water':'arrow',x:ar.x-ar.vx*.2,y:ar.y-ar.vy*.2,pid:ar.pid});if(ar.sl)(ar.sl===2?G.mons.filter(o=>!o.dead&&Math.hypot(o.x-m.x,o.y-m.y)<85):[m]).forEach(o=>{if(!BOSS[o.k])o.stk=Math.max(o.stk||0,2)});if(ar.fz&&!BOSS[m.k])m.frz=Math.max(m.frz||0,.8);ar.life=0}}
  G.arrows=G.arrows.filter(a=>a.life>0);G.mons=G.mons.filter(m=>!m.dead);G.traps=G.traps.filter(t=>t.u!==0&&!(t.k==='bell'&&t.hp<=0));
  if(G.fire<=0){G.fire=0;failNight('앗! 모닥불이 꺼졌어요');return}
  if(P.length>1&&P.every(p=>p.down))failNight('둘 다 쓰러졌어요')
 }
}


/* ================= 9탄: 🏰 요새 (docs/CAMP.md 32장) =================
   성벽 고리·성문 · 일하는 건물 6채 · 📐 영어 설계도 · 🏯 캠프 등급 · 🗼 망루 · 🐗 멧돼지·🦫 비버와 🔨 고치기.
   성벽은 모닥불 둘레 타원(가로 700·세로 560) 16칸, 0·4·8·12번 칸은 성문(친구만 지나가요), 2·6·10·14번 칸은 망루 자리. */
const FW_N=16,FW_RX=700,FW_RY=560,FW_T=22,FWHP=[0,90,180,300],FW_GATE=[0,4,8,12],FW_TOWI=[2,6,10,14],FW_COST=[null,{wood:2},{stone:3},{brick:1,stone:1}];
const FW_MAT=['','나무','돌','벽돌'],FW_EM=['','🪵','🪨','🧱'],FW_H=[0,24,32,40];
const fwA=i=>i*2*Math.PI/FW_N,fwPos=(i,e)=>({x:CX+FW_RX*(e||1)*Math.cos(fwA(i)),y:CY+FW_RY*(e||1)*Math.sin(fwA(i))});
const fwT=(x,y)=>Math.atan2((y-CY)/FW_RY,(x-CX)/FW_RX),fwE=(x,y)=>Math.hypot((x-CX)/FW_RX,(y-CY)/FW_RY);
const fwIdx=(x,y)=>((Math.round(fwT(x,y)/(2*Math.PI/FW_N))%FW_N)+FW_N)%FW_N;
const fwRl=(x,y)=>{const t=fwT(x,y);return Math.hypot(FW_RX*Math.cos(t),FW_RY*Math.sin(t))};
const fwD=(x,y)=>(fwE(x,y)-1)*fwRl(x,y);
const isGate=i=>FW_GATE.includes(i),towAt=(wt,i)=>{const t=FW_TOWI.indexOf(i);return t>=0&&!!(wt&&wt[t])};
const fwSolid=(fw,wt,i,pl)=>towAt(wt,i)||!!(fw&&fw[i]&&fw[i].lv>0&&fw[i].hp>0&&!(pl&&isGate(i)));
function fwHitAt(fw,wt,x,y,r,pl){if(Math.abs(fwD(x,y))>FW_T/2+r)return -1;const i=fwIdx(x,y);return fwSolid(fw,wt,i,pl)?i:-1}
/* 벽 쪽으로 가거나 넘으려 하면 막혀요(벽을 지을 때 그 자리에 있던 것은 벽에서 멀어지는 쪽으로 빠져나갈 수 있어요) */
function fwBlk(m,nx,ny,r){if(!G.fw)return -1;const i=fwHitAt(G.fw,G.wt,nx,ny,r,false);if(i<0)return -1;const a=fwD(m.x,m.y),b=fwD(nx,ny);return a*b<=0||Math.abs(b)<Math.abs(a)?i:-1}
function fwClamp(o,fw,wt){if(!fw||!fw.length)return;const d=fwD(o.x,o.y),m=FW_T/2+16;if(Math.abs(d)>=m)return;const i=fwIdx(o.x,o.y);if(!fwSolid(fw,wt,i,true))return;
 const e=fwE(o.x,o.y);if(e<1e-3)return;const ne=1+(d>=0?m:-m)/fwRl(o.x,o.y);o.x=CX+(o.x-CX)*ne/e;o.y=CY+(o.y-CY)*ne/e}
const PL9=[[-300,-130],[-340,190],[300,-130],[340,190],[-260,390],[260,390],[-600,-110],[-180,-430]].map(([x,y])=>({x:CX+x,y:CY+y}));
const HQ={x:CX-470,y:CY+125};
const plotsFor=cl=>[0,2,4,6,8,8][cl]|0,capFor=cl=>Math.max(1,Math.min(3,cl|0)),towsFor=cl=>cl>=4?4:cl>=3?3:cl>=2?2:0;
const BLDS={saw:['🪚','목공소','the wood shop','아침마다 🟫 판자를 만들어요'],rock:['⛏️','채석장','the rock shop','아침마다 🧱 벽돌을 만들어요'],kitchen:['🍳','부엌','the kitchen','밤에 둘레 친구 하트가 차요'],
 bed:['🛏️','쉼터','the bed','성벽 안에서 쓰러지면 저절로 일어나요'],bell:['🔔','알림 종','the bell','밤에 몬스터가 오는 쪽을 화살표로 알려요'],book:['📚','공부방','the book room','새 기술이 열려요']};
const BLDK=Object.keys(BLDS),BLD_COST=[null,{wood:6,stone:4},{wood:6,stone:6,plank:2},{stone:6,plank:3,brick:3}];
const BOOKSK=['','🔧 밤에 벽·울타리가 두 배 빨리 저절로 고쳐져요','🏹 망루 화살이 두 배로 세고 더 멀리 가요','🛡️ 벽이 덜 다쳐요'];
const BELLSK=['','몬스터가 오는 쪽 화살표','더 먼 몬스터도 화살표','벽 앞 몬스터가 느려져요'];
const CL_NEED=[null,null,{w:[1,6],b:1,t:0,c:{wood:10,stone:6}},{w:[1,16],b:2,t:1,c:{wood:10,stone:10,plank:2}},{w:[2,8],b:4,t:2,c:{stone:10,plank:3,brick:3}},{w:[3,8],b:6,t:3,c:{brick:6,plank:4,spark:1}}];
const CL_LINE=['','','Our camp is a fort.','We have a strong wall.','Our fort is very big.','We live in a castle!'];
const CL_EM=['','🚩','🛖','🏘️','🏯','🏰'],CL_N=['','작은 캠프','통나무 캠프','작은 요새','돌 요새','캠프 성'];
const TOW9_COST={wood:8,stone:6,plank:1},TOW9_R=560;
const needS=o=>Object.keys(o).map(k=>(INV.find(i=>i[0]===k)||[k,k])[1]+o[k]).join(' ');
const kw9=a=>{const o=a.filter(w=>CAMPW.known(w));return o.length?{pool:o}:{}};
const nb9=(a,b)=>a!==b&&Math.hypot(PL9[a].x-PL9[b].x,PL9[a].y-PL9[b].y)<380;
const relOk=(bp,j,bl)=>bp.rel==='behind'?PL9[j].y<CY-40:bp.rel==='front'?PL9[j].y>CY+40:bp.rel==='next'?(bl||[]).some(b=>(b.k||b[0])===bp.ref&&nb9(b.p!=null?b.p:b[2],j)):false;
const bpLine=bp=>`Put ${BLDS[bp.b][2]} ${bp.rel==='next'?'next to '+BLDS[bp.ref][2]:bp.rel==='behind'?'behind the fire':'in front of the fire'}.`;
const bpHint=bp=>bp.rel==='behind'?'behind = 모닥불 뒤(위쪽)':bp.rel==='front'?'in front of = 모닥불 앞(아래쪽)':`next to = ${BLDS[bp.ref][0]} ${BLDS[bp.ref][1]} 바로 옆`;
const bLv=k=>{const b=G&&G.bl&&G.bl.find(o=>o.k===k);return b?b.lv:0};
const vLv=(X,k)=>{const b=(X.BL9||[]).find(o=>o[0]===k);return b?b[1]|0:0};
const canPay=c=>Object.keys(c).every(k=>(G.inv[k]|0)>=c[k]),pay=c=>{Object.keys(c).forEach(k=>G.inv[k]-=c[k]);G.resDirty=true};
function payOk(pid,c,what){if(canPay(c))return true;msgTo(pid,`${what}: ${needS(c)} 이 필요해요`);return false}
function nineInit(save){const f=save&&Array.isArray(save.fw)?save.fw:[];
 G.fw=Array.from({length:FW_N},(_,i)=>{const a=f[i],lv=Array.isArray(a)?Math.max(0,Math.min(3,a[0]|0)):0;return {lv,hp:lv?Math.max(0,Math.min(FWHP[lv],a[1]==null?FWHP[lv]:+a[1]||0)):0}});
 G.wt=[0,1,2,3].map(i=>save&&Array.isArray(save.wt)&&save.wt[i]?1:0);G.cl=Math.max(1,Math.min(5,save&&save.cl|0||1));
 G.bl=[];(save&&Array.isArray(save.bl)?save.bl:[]).forEach(a=>{if(!Array.isArray(a)||!BLDS[a[0]])return;const j=a[2]|0;if(j<0||j>=PL9.length||G.bl.some(o=>o.k===a[0]||o.p===j))return;G.bl.push({k:a[0],lv:Math.max(1,Math.min(3,a[1]|0)),p:j})});
 G.b9=null;G.bpN=save&&save.bpN|0||0;G.fwAll=G.fw.every(w=>w.lv>0)?1:0;G.wfN=0;G.kT=0;G.fwSeen=[];G.tupN=0}
function fwFix(a){return a.map(w=>[w.lv,Math.round(w.hp)])}
function nineDay(first){const n=G.night;G.b9=null;
 if(!first){const R={};const s=bLv('saw'),r=bLv('rock');if(s)R.plank=s;if(r)R.brick=r;
  Object.keys(R).forEach(k=>add(k,R[k]));G.bl.forEach(b=>{if(b.k==='saw'||b.k==='rock'){const q=PL9[b.p];setTimeout(()=>fxAll({k:'pop',x:q.x,y:q.y-70,s:`${BLDS[b.k][0]} ${b.k==='saw'?'🟫':'🧱'}+${b.lv}`}),1500)}});
  /* 🔧 아침마다 캠프 친구들이 울타리·벽(부서진 벽도)을 모두 고쳐 놔요 */
  let k=0;G.fences.forEach(f=>{const mx=FENCE_HP[f.lv]||40;if(f.hp<mx){f.hp=mx;k++}});G.fw.forEach(w=>{if(w.lv&&w.hp<FWHP[w.lv]){w.hp=FWHP[w.lv];k++}});
  if(k)setTimeout(()=>{if(G&&G.ph==='day')msgAll(`🔧 밤새 다친 울타리·벽 ${k}곳을 캠프 친구들이 다 고쳐 놨어요`)},2600)}
 if(n>=2&&TUT&&!TUT.fw){TUT.fw=1;tutSave();setTimeout(()=>{if(G&&G.ph==='day')bannerAll('🏰 요새를 지어요!','모닥불 둘레 점선 자리에서 🪵 벽을 지어요 · 🚩 깃발에서 📐 설계도도 받아요',4400)},first?20000:14000)}
 G.resDirty=true}
function msgAll(s){G.players.forEach(p=>{if(p&&p.on)msgTo(p.id,s)})}
/* 밤: 🍳 부엌 하트 · 🛏️ 쉼터 저절로 일어나기 · 🗼 망루 위 자리 지키기 */
function nineTick(dt,P){const night=G.ph==='night';autoFix(dt,night);
 const kb=G.bl.find(b=>b.k==='kitchen');if(kb&&night){G.kT=(G.kT||0)+dt;if(G.kT>=24-6*kb.lv){G.kT=0;const q=PL9[kb.p];P.forEach(p=>{if(!p.down&&p.hp<p.mhp&&Math.hypot(p.x-q.x,p.y-q.y)<380){p.hp++;fxAll({k:'pop',x:p.x,y:p.y-80,s:'🍳 💖+1'});sfxTo(p.id,'pop')}})}}
 const bd=G.bl.find(b=>b.k==='bed');
 for(const p of P){if(p.down&&bd&&night&&fwE(p.x,p.y)<1){p.dnT=(p.dnT||0)+dt;if(p.dnT>=16-4*bd.lv){p.down=false;p.hp=2;p.hurt=1.5;p.dnT=0;fxAll({k:'pop',x:p.x,y:p.y-80,s:'🛏️ 쉼터 덕분에 일어났다!'});sfxAll('day')}}else p.dnT=0;
  if(p.up){if(!G.wt[p.up-1]){p.up=0;continue}const q=fwPos(FW_TOWI[p.up-1],1);p.x=q.x;p.y=q.y}}}
/* 🔧 밤: 4초 동안 안 맞은 울타리·벽은 조금씩 저절로 고쳐져요(부서진 벽은 아침에, 급하면 🔨) */
const AFIX=4,AFIXT=4;
function autoFix(dt,night){const r=AFIX*(bLv('book')>=1?2:1)*dt,t=G.clk;
 for(const f of G.fences){if(f.ph!=null&&f.hp<f.ph)f.ht=t;if(night&&t-(f.ht||0)>AFIXT){const mx=FENCE_HP[f.lv]||40;if(f.hp<mx)f.hp=Math.min(mx,f.hp+r)}f.ph=f.hp}
 for(const w of G.fw){if(!w.lv)continue;if(w.ph!=null&&w.hp<w.ph)w.ht=t;if(night&&w.hp>0&&t-(w.ht||0)>AFIXT&&w.hp<FWHP[w.lv])w.hp=Math.min(FWHP[w.lv],w.hp+r);w.ph=w.hp}}
function fwHurt(i,a){if(!G.fw||towAt(G.wt,i))return;const w=G.fw[i];if(!w||!w.lv||w.hp<=0)return;w.hp-=a*(bLv('book')>=3?.75:1);
 if(w.hp<=0){w.hp=0;const q=fwPos(i);fxAll({k:'poof',x:q.x,y:q.y});fxAll({k:'pop',x:Math.round(q.x),y:Math.round(q.y-60),s:'💥 벽이 부서졌어요! 🔨'});sfxAll('hurt')}}
function fwHurtNear(x,y,r,a){if(!G.fw||Math.abs(fwD(x,y))>r)return;fwHurt(fwIdx(x,y),a)}
/* 🐗 멧돼지는 성문을, 🦫 비버는 가까운 벽을 노려요(친구가 아주 가까우면 친구) */
function fwTarget(m,d){if(!G.fw||fwE(m.x,m.y)<1)return -1;let best=-1,bd=1e9;for(let pass=0;pass<2&&best<0;pass++)for(let i=0;i<FW_N;i++){if(!fwSolid(G.fw,G.wt,i,false)||towAt(G.wt,i))continue;if(d.boar&&pass===0&&!isGate(i))continue;const q=fwPos(i),dd=Math.hypot(q.x-m.x,q.y-m.y);if(dd<bd){bd=dd;best=i}}return best}
function fwMonHit(m,d,i,dt){if(d.boar){m.bc=(m.bc||0)-dt;if(m.bc<=0){m.bc=1.5;fwHurt(i,30);const q=fwPos(i);fxAll({k:'pop',x:Math.round(q.x),y:Math.round(q.y-50),s:'🐗 쿵!'})}return}
 fwHurt(i,d.fence*dt*(U('fence')?.7:1)*(d.beaver?1.4:1));if(d.beaver&&!(m.chT>G.clk)){m.chT=G.clk+2;const q=fwPos(i);fxAll({k:'pop',x:Math.round(q.x),y:Math.round(q.y-50),s:'🦫 갉갉'})}}
function fwSeen(k){if(G.fwSeen.includes(k))return;G.fwSeen.push(k);bannerAll(k==='boar'?'🐗 멧돼지가 왔어요!':'🦫 비버가 왔어요!',k==='boar'?'성문을 들이받아요! 부서지면 옆에서 🔨 고쳐요':'벽을 갉아 먹어요! 다친 벽 옆에서 🔨 고쳐요',3600)}
/* 상황 버튼: 성벽·망루·건물 자리·깃발 */
const nearOwn=(V,p)=>(V.tow||[]).some(o=>Math.hypot(o.x-p.x,o.y-p.y)<85)||(V.torches||[]).some(o=>Math.hypot(o.x-p.x,o.y-p.y)<75)||(V.fences||[]).some(o=>Math.hypot(o.x-p.x,o.y-p.y)<75);
function fwNear(V,p){const fw=V.fw||[];if(!fw.length||Math.abs(fwD(p.x,p.y))>90)return -1;const i=fwIdx(p.x,p.y),q=fwPos(i);return Math.hypot(q.x-p.x,q.y-p.y)<125?i:-1}
function fwCtx(V,p,night){const i=fwNear(V,p);if(i<0)return null;const X=V.x||{},w=V.fw[i];if(towAt(X.WT,i))return null;
 if(w.lv>0&&w.hp<FWHP[w.lv]-1)return {k:'fwfix',l:w.hp>0?'벽 고치기':'부서진 벽 고치기',e:'🔨',o:i};
 if(night)return null;const cap=capFor(X.CL9),g=isGate(i)?'성문':'벽';
 if(w.lv<cap)return {k:'fwb',l:w.lv?`${g} → ${FW_MAT[w.lv+1]}`:`${g} 짓기`,e:FW_EM[w.lv+1],o:i};
 if(w.lv<3)return {k:'info',l:g,e:'🏯',m:`🏯 캠프 등급을 올리면 ${FW_MAT[w.lv+1]} ${g}을 지을 수 있어요`};return null}
function clStat(V,cl){const N=CL_NEED[cl+1];if(!N)return null;const X=V.x||{},fw=V.fw||[],inv=V.inv||{};const w=fw.filter(o=>o.lv>=N.w[0]).length,b=(X.BL9||[]).length,t=(X.WT||[]).filter(Boolean).length;
 const miss=Object.keys(N.c).filter(k=>(inv[k]|0)<N.c[k]);return {N,w,b,t,miss,ok:w>=N.w[1]&&b>=N.b&&t>=N.t&&!miss.length}}
function clText(V,cl){const s=clStat(V,cl);if(!s)return `${CL_EM[cl]} ${CL_N[cl]}! 가장 높은 캠프 등급이에요`;const N=s.N;
 return `${CL_EM[cl]} ${CL_N[cl]} → ${CL_EM[cl+1]} ${CL_N[cl+1]}: ${FW_EM[N.w[0]]} 벽 ${Math.min(s.w,N.w[1])}/${N.w[1]} · 🏗️ 건물 ${Math.min(s.b,N.b)}/${N.b}`+(N.t?` · 🗼 망루 ${Math.min(s.t,N.t)}/${N.t}`:'')+` · 재료 ${needS(N.c)}`}
function upCtx(V,p){if(V.ph==='night'){const r=TOW9_R+(vLv(V.x||{},'book')>=2?60:0);const m=near(V.mons.filter(o=>!MON[o.k].shade),p.x,p.y,r);if(m)return {k:'tshot',l:'망루 쏘기',o:m,e:'🏹'}}return {k:'tdown',l:'내려가기',e:'⬇️'}}
function nineCtx(V,p){const X=V.x||{},cl=X.CL9|0||1,BL=X.BL9||[];
 if(Math.hypot(HQ.x-p.x,HQ.y-p.y)<85){const s=clStat(V,cl);if(s&&s.ok)return {k:'clup',l:'캠프 등급 올리기',e:'🏯'};const bp=X.BP9;if(bp)return {k:'say',l:'설계도',e:'📐',s:bp[4],m:'📐 '+bp[4]};
  if(BL.length<BLDK.length&&BL.length<plotsFor(cl))return {k:'bpnew',l:'설계도 받기',e:'📐'};return {k:'info',l:'캠프 등급',e:CL_EM[cl],m:clText(V,cl)}}
 for(let t=0;t<4;t++){const b=fwPos(FW_TOWI[t],.7);if(Math.hypot(b.x-p.x,b.y-p.y)>70)continue;const wt=X.WT||[];
  if(wt[t])return {k:'tup',l:'망루 올라가기',e:'🧗',o:t};if(t<towsFor(cl))return {k:'t9b',l:'망루 짓기',e:'🗼',o:t};return {k:'info',l:'망루 자리',e:'🗼',m:`🗼 캠프 등급 ${[2,2,3,4][t]}이 되면 망루를 지을 수 있어요`}}
 for(let j=0;j<PL9.length;j++){const q=PL9[j];if(Math.hypot(q.x-p.x,q.y-p.y)>80)continue;const b=BL.find(o=>o[2]===j);
  if(b){const B=BLDS[b[0]];if(b[1]<capFor(cl))return {k:'bup',l:`${B[0]} 키우기 ${b[1]}→${b[1]+1}`,e:'⬆️',o:j};return {k:'info',l:B[1],e:B[0],m:`${B[0]} ${B[1]} ${b[1]}단계: ${B[3]}`+(b[0]==='book'?' · '+BOOKSK.slice(1,b[1]+1).join(' · '):b[0]==='bell'?' · '+BELLSK[b[1]]:'')}}
  if(j>=plotsFor(cl))return {k:'info',l:'건물 자리',e:'🔒',m:'🔒 캠프 등급을 올리면 열리는 자리예요'};
  if(X.BP9)return {k:'bput',l:'여기에 짓기',e:'🏗️',o:j};return {k:'info',l:'건물 자리',e:'🏗️',m:'📐 깃발 🚩 에서 설계도를 받아 와요'}}
 return fwCtx(V,p,false)}
/* 행동 */
function nineAct(pid,p,c){const k=c.k;
 if(k==='fwb')fwBuild(pid,c.o);
 else if(k==='fwfix')quiz(pid,{k:'fwfix',i:c.o},'🔨 벽 고치기',{x:'count'});
 else if(k==='clup')clUp(pid);
 else if(k==='bpnew')bpNew(pid);
 else if(k==='bput')bPut(pid,c.o);
 else if(k==='bup')bUp(pid,c.o);
 else if(k==='t9b')t9Build(pid,c.o);
 else if(k==='tup')tUp(pid,c.o);
 else if(k==='tdown')tDown(pid);
 else if(k==='tshot'){p.cd=.5;const m=c.o,a=Math.atan2(m.y-(p.y-70),m.x-p.x),dm=bLv('book')>=2?2:1;G.arrows.push({x:p.x,y:p.y-70,vx:Math.cos(a)*760,vy:Math.sin(a)*760,life:.85+(dm>1?.08:0),d:dm,pid});sfxTo(pid,'shoot')}
 else return false;return true}
function fwBuild(pid,i){if(G.ph!=='day')return;const w=G.fw[i];if(!w||towAt(G.wt,i)||w.lv>=capFor(G.cl))return;const c=FW_COST[w.lv+1],g=isGate(i)?'성문':'벽';if(!payOk(pid,c,`${g} ${FW_MAT[w.lv+1]}`))return;
 pay(c);w.lv++;w.hp=FWHP[w.lv];const q=fwPos(i);fxAll({k:'pop',x:Math.round(q.x),y:Math.round(q.y-50),s:`${FW_EM[w.lv]} ${g}!`});sfxAll('build');
 if(!G.fwAll&&G.fw.every(o=>o.lv>0)){G.fwAll=1;bannerAll('🏰 요새 벽이 다 이어졌어요!','친구는 🚪 성문으로 드나들고, 몬스터는 벽을 부숴야 들어와요',4000);sayAll('Our wall is done!');sfxAll('up')}
 G.resDirty=true;writeSave()}
function clUp(pid){if(G.ph!=='day')return;const s=clStat({...G,x:gx()},G.cl);if(!s)return;if(!s.ok){msgTo(pid,clText({...G,x:gx()},G.cl));return}quiz(pid,{k:'clup'},'🏯 캠프 등급 올리기',{line:CL_LINE[G.cl+1]})}
function bpNew(pid){if(G.ph!=='day'||G.b9)return;const n=plotsFor(G.cl),free=[...Array(n).keys()].filter(j=>!G.bl.some(b=>b.p===j)),un=BLDK.filter(k=>!G.bl.some(b=>b.k===k));
 if(!un.length)return;if(!free.length){msgTo(pid,'🏗️ 빈 건물 자리가 없어요. 🏯 캠프 등급을 올리면 자리가 늘어요');return}
 const b=un[Math.random()*un.length|0],nx=G.bl.filter(o=>free.some(j=>nb9(o.p,j))).map(o=>o.k),c=[];if(free.some(j=>PL9[j].y<CY-40))c.push('behind');if(free.some(j=>PL9[j].y>CY+40))c.push('front');
 const bp=nx.length&&(Math.random()<.6||!c.length)?{b,rel:'next',ref:nx[Math.random()*nx.length|0]}:{b,rel:c[Math.random()*c.length|0]};bp.mis=0;bp.hint=0;G.b9=bp;
 const B=BLDS[b];bannerAll(`📐 ${B[0]} ${B[1]} 설계도!`,'영어를 잘 듣고 그 자리에 지어요 · 위의 📐 를 누르면 다시 들어요',3600);setTimeout(()=>{if(G&&G.b9===bp)sayAll(bpLine(bp))},900);sfxAll('pop');G.resDirty=true}
function bPut(pid,j){const bp=G.b9;if(G.ph!=='day'||!bp||j<0||j>=plotsFor(G.cl)||G.bl.some(b=>b.p===j))return;
 if(!relOk(bp,j,G.bl)){bp.mis++;if(bp.mis>=2)bp.hint=1;G.resDirty=true;msgTo(pid,`🔊 다시 들어 봐요! ${bpHint(bp)}`+(bp.hint?' · 맞는 자리가 반짝여요':''));sayAll(bpLine(bp));sfxTo(pid,'hit');return}
 const c=BLD_COST[1];if(!payOk(pid,c,BLDS[bp.b][1]))return;pay(c);G.bl.push({k:bp.b,lv:1,p:j});G.b9=null;G.bpN++;const R=bp.mis?{ammo:2}:{ammo:4,berry:2};addAll(R);
 const B=BLDS[bp.b],q=PL9[j];fxAll({k:'pop',x:q.x,y:q.y-80,s:`${B[0]} ${B[1]}!`});bannerAll(`${B[0]} ${B[1]}을 지었어요!`,B[3]+` · 설계도대로 ${giftS(R)}`,3800);sayAll('We built it!');sfxAll('up');G.resDirty=true;writeSave()}
function bUp(pid,j){if(G.ph!=='day')return;const b=G.bl.find(o=>o.p===j);if(!b||b.lv>=capFor(G.cl))return;const c=BLD_COST[b.lv+1];if(!payOk(pid,c,`${BLDS[b.k][1]} ${b.lv+1}단계`))return;
 quiz(pid,{k:'bup',j},`⬆️ ${BLDS[b.k][0]} ${BLDS[b.k][1]} 키우기`,kw9(['big','house','good','strong']))}
function t9Build(pid,t){if(G.ph!=='day'||G.wt[t]||t>=towsFor(G.cl))return;if(!payOk(pid,TOW9_COST,'망루'))return;quiz(pid,{k:'t9b',t},'🗼 망루 짓기',kw9(['tall','big','up','high']))}
function tUp(pid,t){const p=G.players[pid];if(!p||!G.wt[t]||p.up)return;if(p.ride!=null){msgTo(pid,'동물 친구에서 내린 뒤 올라가요');return}
 if(G.players.some(o=>o&&o!==p&&o.up===t+1)){msgTo(pid,'친구가 이 망루에 있어요! 다른 망루로 가요');return}
 p.up=t+1;const q=fwPos(FW_TOWI[t],1);p.x=q.x;p.y=q.y;p.vx=p.vy=0;p.tp++;G.tupN=(G.tupN|0)+1;sfxTo(pid,'pop');
 if(!p.tupT){p.tupT=1;msgTo(pid,'🗼 망루 위! 밤에는 🏹 화살 없이도 멀리 쏴요 · ⬇️ 로 내려와요')}}
function tDown(pid){const p=G.players[pid];if(!p||!p.up)return;const q=fwPos(FW_TOWI[p.up-1],.7);p.up=0;p.x=q.x;p.y=q.y;p.vx=p.vy=0;p.tp++;sfxTo(pid,'pop')}
/* 문제 끝: 처리했으면 true */
function nineDone(c,pid){const k=c.k;
 if(k==='fwfix'){const w=G.fw[c.i];if(w&&w.lv){w.hp=FWHP[w.lv];G.wfN=(G.wfN|0)+1;const q=fwPos(c.i);fxAll({k:'pop',x:Math.round(q.x),y:Math.round(q.y-50),s:'🔨 뚝딱! 다 고쳤어요'});sfxAll('build');writeSave()}return true}
 if(k==='clup'){const s=clStat({...G,x:gx()},G.cl);if(!s||!s.ok){msgTo(pid,'그 사이에 재료가 모자라졌어요');return true}pay(s.N.c);G.cl++;const cl=G.cl;
  bannerAll(`${CL_EM[cl]} ${CL_N[cl]}이 되었어요!`,`${FW_EM[capFor(cl)]} ${FW_MAT[capFor(cl)]} 벽까지 · 건물 자리 ${plotsFor(cl)}곳`+(towsFor(cl)?` · 🗼 망루 ${towsFor(cl)}개`:'')+(cl>=2?` · 🔥 모닥불이 ${5*(cl-1)}% 덜 다쳐요`:''),4400);sayAll(CL_LINE[cl]);sfxAll('up');G.resDirty=true;writeSave();return true}
 if(k==='bup'){const b=G.bl.find(o=>o.p===c.j);if(!b||b.lv>=capFor(G.cl))return true;const cc=BLD_COST[b.lv+1];if(!canPay(cc)){msgTo(pid,'그 사이에 재료가 모자라졌어요');return true}pay(cc);b.lv++;const B=BLDS[b.k],q=PL9[b.p];
  fxAll({k:'pop',x:q.x,y:q.y-80,s:`${B[0]} ${b.lv}단계!`});bannerAll(`${B[0]} ${B[1]} ${b.lv}단계!`,b.k==='book'?'새 기술: '+BOOKSK[b.lv]:b.k==='bell'?BELLSK[b.lv]:B[3],3200);sfxAll('up');G.resDirty=true;writeSave();return true}
 if(k==='t9b'){if(G.wt[c.t]||!canPay(TOW9_COST)){if(!G.wt[c.t])msgTo(pid,'그 사이에 재료가 모자라졌어요');return true}pay(TOW9_COST);G.wt[c.t]=1;const q=fwPos(FW_TOWI[c.t],1);fxAll({k:'pop',x:q.x,y:q.y-110,s:'🗼 망루!'});
  bannerAll('🗼 망루를 지었어요!','안쪽 아래에서 🧗 올라가면 밤에 멀리 쏘고 멀리 보여요',3600);sayAll('The tower is tall!');sfxAll('up');G.resDirty=true;writeSave();return true}
 return false}

/* ================= 2탄 놀이 요소 (docs/CAMP.md 9장) =================
   영어 신호 · 마법 상자 · 동물 친구 식당 · 축제 · 아침 방송 · 소원 게시판 · 텃밭 · 낚시·곤충·도감 · 발판 다리 · 집 짓기.
   세계는 방을 만든 쪽이 계산하고, 손님은 hostAct 로 가는 작은 메시지만 보내요. 데이터와 작은 창은 camp/play.js(CAMPD). */
const D=CAMPD;
const BOARDKEY='lulu-camp-board',BOOKKEY='lulu-camp-book',HOUSEKEY='lulu-camp-houses';
const POT={x:CX+220,y:CY+30},BOARD={x:CX-220,y:CY+30},BIGTENT={x:CX-170,y:CY-270},TREE={x:CX+175,y:CY-265},SNOWMAN={x:CX-30,y:CY-250};
const PLOTS=[-120,-40,40,120].map(d=>({x:CX+d,y:CY+300}));
const POND={x:330+OX,y:330+OY};
const HSITES=[{x:CX-480,y:CY+10},{x:CX+480,y:CY+10},{x:CX,y:CY-380}];
const PLATES={red:{x:1520+OX,y:440+OY},blue:{x:1520+OX,y:580+OY},yellow:{x:1400+OX,y:510+OY}};
const ISLE={x:1870+OX,y:470+OY,r:118,land:70},SIGN={x:1560+OX,y:330+OY},BOX0={x:1390+OX,y:650+OY};
const TOOLE={seed:'🌱',can:'💧',rod:'🎣',net:'🥅'};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const add=(k,n)=>{const c=G.inv[k]|0;G.inv[k]=Math.max(0,Math.min(99,n>0?Math.max(c,Math.min(capOf(k),c+n)):c+n));return G.inv[k]-c};
const addAll=R=>Object.keys(R).forEach(k=>add(k,R[k]));
const giftS=R=>Object.keys(R).map(k=>'+'+R[k]+' '+INV.find(i=>i[0]===k)[1]).join(' ');
function loadBoard(){const b=LS.get(BOARDKEY,{})||{};const done=Array.isArray(b.done)?b.done.filter(id=>D.BUNDLES.some(x=>x.id===id)):[];const p={};
 D.BUNDLES.forEach(B=>{const a=b.p&&Array.isArray(b.p[B.id])?b.p[B.id]:[];p[B.id]=B.slots.map((s,i)=>Math.max(0,Math.min(s[1],a[i]|0)))});return {p,done}}
function loadBook(){const b=LS.get(BOOKKEY,[]);return Array.isArray(b)?b.filter(k=>D.CR(k)):[]}
function loadHouses(){const h=LS.get(HOUSEKEY,[]);return Array.isArray(h)?h.filter(o=>o&&typeof o.r==='string'&&D.ROOFC[o.roof]).slice(0,3).map(o=>({r:o.r.slice(0,8),roof:o.roof})):[]}
function newBp(){const n=1+(Math.random()*3|0),rc=Object.keys(D.ROOFC);return {w:7-n,n,roof:rc[Math.random()*rc.length|0]}}
/* 도구(텃밭·낚시·곤충): 혼자면 다 있고, 둘이면 밤마다 나눠 가져요 */
function toolsOf(V,pid){const on=V.players.filter(o=>o&&o.on).length;if(on<2)return ['seed','can','rod','net'];return (pid+V.night)%2===0?['seed','rod']:['can','net']}
function extraInit(save){
 G.fest=D.festFor(new Date(),Q.get('fest')||'');
 G.orders=[];G.pot=[];G.board=loadBoard();G.book=loadBook();G.houses=loadHouses();G.stars=save&&save.st|0||0;G.ch=[];G.sig=[];G.bugs=[];G.br=null;G.mb=null;G.mbRole=0;G.mbq=null;G.fe=[];G.festAll=false;
 const gd=save&&Array.isArray(save.gd)?save.gd:[];
 G.garden=[0,1,2,3].map(i=>{const g=gd[i]||{};const v=['carrot','corn','pumpkin'].includes(g.v)?g.v:'';return {s:v&&g.s>=1&&g.s<=3?g.s|0:0,v}});
 G.hs={cells:Array(8).fill(''),roof:'',bp:newBp()}}
/* 주문: 1장은 1~2가지, 2장은 2~3가지, 3장은 3가지(냄비 6칸). 2장부터 반은 '듣기 주문'(글이 숨어 있어요, 👀 로 볼 수 있어요) */
const POTN=6;
function newOrder(e){const veg=['carrot','corn','pumpkin'].filter(k=>G.inv[k]>0||G.garden.some(g=>g.v===k)),ch=CHAP(G.night);
 const nk=ch>=3?3:ch>=2?2+(Math.random()<.5?1:0):1+(Math.random()<.5?1:0);
 const ks=shuf(['berry','fish',...veg]).slice(0,nk);const it={};
 ks.forEach(k=>{it[k]=k==='corn'||k==='pumpkin'?1:1+(Math.random()*(ch>=2?3:ks.length>1?2:3)|0)});
 for(let t=0;Object.values(it).reduce((a,b)=>a+b,0)>POTN&&t<20;t++){const k=ks.find(k=>it[k]>1);if(!k)break;it[k]--}
 return {e,it,d:0,h:ch>=2&&Math.random()<.5?1:0}}
function pickChal(){const ks=['torch','fence','berry','wood','box','fire','fish','bug','plant'];if(G.pets.length)ks.push('pet');if(G.orders.length)ks.push('cook');if(G.fest)ks.push('gift');
 return shuf(ks).slice(0,3).map(k=>{const [a,b]=D.CHAL[k][2];return {k,n:a+(Math.random()*(b-a+1)|0),c:0}})}
function newBug(){const bs=D.CRIT.filter(x=>x[2]==='bug');let x=300,y=1000;
 for(let i=0;i<40;i++){x=150+Math.random()*(W-300);y=150+Math.random()*(H-300);if(Math.hypot(x-CX,y-CY)>320&&!(x>1280+OX&&x<1700+OX&&y<780+OY&&y>250+OY)&&Math.hypot(x-POND.x,y-POND.y)>150)break}
 return {id:nid(),k:bs[Math.random()*bs.length|0][0],x,y,tx:x,ty:y,rt:0}}
/* 아침마다: 마법 상자, 축제 선물, 곤충, 다리, 주문, 오늘의 도전 */
function extraDay(r,place,first){const B=G.board.done;
 if(B.includes('forest'))for(let i=0;i<2;i++){const [x,y]=place(110);G.chests.push({id:nid(),x,y})}
 if(B.includes('color')){add('wood',2);add('berry',2)}
 {const [x,y]=place(120);G.mb={id:nid(),x:Math.round(x),y:Math.round(y),open:false}}G.mbq=null;
 G.fe=[];G.festAll=false;if(G.fest){const its=D.FEST[G.fest].items;for(let i=0;i<5;i++){const [x,y]=place(90);G.fe.push({id:nid(),k:its[r()*its.length|0][0],x:Math.round(x),y:Math.round(y),got:0})}}
 G.bugs=[0,1,2,3].map(newBug);
 const cs=shuf(Object.keys(D.PCOL));G.br={need:[cs[0],cs[1]],box:{...BOX0},open:false,got:false,read:[],pr:[]};
 G.orders=G.saved.map(k=>newOrder(FR(k)[1]));G.ch=pickChal();G.sig=[];
 if(!(G.night===1&&first&&!G.words.length))setTimeout(()=>{if(!G||G.ph!=='day'||!G.ch.length)return;bannerAll('📻 루루 아침 방송','오늘의 도전 3개 · 위의 📻 를 눌러 봐요',3400);sayAll(D.chalLine(G.ch))},2800)}
/* 영어 말하기: 모두 / 한 사람 */
function sayAll(s){try{CAMPW.speak(s)}catch(e){}send({t:'say',s})}
function sayTo(pid,s){if(pid===myId){try{CAMPW.speak(s)}catch(e){}}else send({t:'say',s})}
/* 단어 카드 더하기(문제·요리·축제 등) */
function addWord(w,pid){if(typeof w!=='string'||!CAMPW.known(w))return;const p=G.players[pid];rec(pid,'w');if(!G.words.includes(w))G.words.push(w);G.nightWords++;
 G.wc[w]=(G.wc[w]||0)+1;if(G.wc[w]===3){G.gold++;fxAll({k:'pop',x:p?p.x:CX,y:p?p.y-120:CY,s:`🌟 ${w} 금색 카드!`});msgTo(pid,`🌟 ${w} 카드가 금색이 됐어요!`)}}
/* 오늘의 도전 */
function chalBump(k,n){const c=G.ch&&G.ch.find(o=>o.k===k&&o.c<o.n);if(!c)return;c.c=Math.min(c.n,c.c+(n||1));G.resDirty=true;
 if(c.c>=c.n){G.stars++;const all=G.ch.every(o=>o.c>=o.n);if(all)addAll({wood:3,berry:3});
  bannerAll(all?'🌟 오늘의 도전을 다 했어요!':'⭐ 도전 성공!',D.CHAL[k][1](c.n)+(all?' · 선물 🪵+3 🍓+3':''),2800);sfxAll('up');if(all)sayAll('Great job!')}}
/* 열린 문제 닫기(마법 상자 짝) */
function closeQuiz(qid,m){const q=G.quizzes[qid];if(!q)return;if(q.pid===myId)CAMPW.close(m||'');else send({t:'qx',m:m||''})}
/* 💗 돌보기: 행동 버튼과 따로 */
function careNear(V,p){if(!p||p.down)return null;return near(V.pets.filter(o=>o.need),p.x,p.y,130)}
function careAct(pid){const p=G.players[pid];if(!p||!p.on||p.quiz||p.down||G.ph==='fail'||G.ph==='win')return;const pt=near(G.pets.filter(o=>o.need),p.x,p.y,140);if(!pt)return;
 quiz(pid,{k:'care',id:pt.id},`${PETK[pt.k][pt.stage]} 동물 친구 돌보기`,{type:'need',need:pt.need,pet:PETK[pt.k][pt.stage]})}
/* 💬 영어 신호 */
function signal(pid,k){const p=G.players[pid];if(!p||!D.SIGS.some(s=>s[0]===k))return;const now=performance.now();if(p.sigAt&&now-p.sigAt<1200)return;p.sigAt=now;
 G.sig=G.sig.filter(s=>s.pid!==pid);G.sig.push({id:nid(),pid,k,t:10,ok:0});
 if(alive().length<2){const pt=G.pets[0];setTimeout(()=>{if(G)fxAll({k:'pop',x:pt?pt.x:p.x,y:(pt?pt.y:p.y)-70,s:'💗'})},900)}}
function sigOk(s,o){if(s.ok)return;s.ok=1;const me=G.players[s.pid];fxAll({k:'pop',x:me?me.x:o.x,y:(me?me.y:o.y)-120,s:'💗 💗'});sfxAll('up');msgTo(s.pid,'💗 친구가 신호를 듣고 도와줬어요!');msgTo(o.id,'💗 신호를 듣고 도와줬어요!')}
/* 🔮 마법 상자 */
function mkSeq(n){const all=[];Object.keys(D.MCOL).forEach(c=>Object.keys(D.MSH).forEach(s=>all.push([c,s])));const sh=shuf(all);return {seq:sh.slice(0,n),opts:shuf(sh.slice(0,6))}}
function mbAct(pid){const p=G.players[pid],mb=G.mb;if(!mb||mb.open)return;const ps=alive().filter(o=>!o.down);
 if(ps.length<2){const {seq,opts}=mkSeq(p.level==='hard'?3:2);quiz(pid,{k:'mb'},'🔮 마법 상자',{type:'lock',seq,opts,solo:1});return}
 const o=ps.find(q=>q.id!==pid);if(!o||Math.hypot(o.x-mb.x,o.y-mb.y)>170){msgTo(pid,'🔮 둘이 같이 와야 열려요! 💬 "Over here!" 를 보내 봐요');return}
 if(o.quiz){msgTo(pid,'친구가 문제를 다 풀면 다시 눌러요');return}
 const {seq,opts}=mkSeq(ps.every(q=>q.level==='hard')?3:2);G.mbRole++;const L=G.mbRole%2?pid:o.id,N=L===pid?o.id:pid;
 const lq=quiz(L,{k:'mb'},'🔮 마법 상자 자물쇠',{type:'lock',seq,opts}),nq=quiz(N,{k:'mbn'},'🔮 마법 쪽지',{type:'note',seq});G.mbq={l:lq,n:nq}}
function mbDone(qid,k,ok,pid){const pair=G.mbq;
 if(k==='mbn'){if(pair&&pair.n===qid){G.mbq=null;closeQuiz(pair.l,'친구가 쪽지를 닫았어요')}return}
 if(pair&&pair.l===qid){G.mbq=null;closeQuiz(pair.n,ok?'🔮 열렸어요! 🎉':'친구가 그만했어요')}
 if(!ok)return;const mb=G.mb;if(!mb||mb.open)return;mb.open=true;G.resDirty=true;fxAll({k:'poof',x:mb.x,y:mb.y});sfxAll('up');
 if(G.pets.length+G.eggs.length<3){G.eggs.push({id:nid(),n:2});writePets();bannerAll('🔮 마법 상자에서 🥚 알이!','2밤 지나면 동물 친구가 태어나요',3400);return}
 const left=DECO.filter(d=>!G.deco.includes(d[0]));
 if(left.length){const d=left[Math.random()*left.length|0];G.deco=[...G.deco,d[0]].slice(-5);LS.set(DECOKEY,G.deco);bannerAll(`🔮 ${d[0]} 장식이 나왔어요!`,'캠프가 예뻐졌어요',3400);return}
 addAll({ammo:8,berry:3});bannerAll('🔮 마법 상자 선물!','🏹+8 🍓+3',3000)}
/* 🍲 동물 친구 식당 */
function potMsg(pid,m){
 if(m.a==='in'){const k=m.k;if(!D.FD(k)||G.pot.length>=POTN||!(G.inv[k]>0))return;add(k,-1);G.pot.push(k);G.resDirty=true}
 else if(m.a==='out'){const i=m.i|0,k=G.pot[i];if(!k)return;G.pot.splice(i,1);add(k,1);G.resDirty=true}
 else if(m.a==='cook'){if(!G.pot.length)return;const cnt={};G.pot.forEach(k=>cnt[k]=(cnt[k]||0)+1);const ks=Object.keys(cnt);
  const o=G.orders.find(o=>!o.d&&Object.keys(o.it).length===ks.length&&ks.every(k=>cnt[k]===o.it[k]));
  if(!o){G.pot.forEach(k=>add(k,1));G.pot=[];G.resDirty=true;msgTo(pid,'🤢 이상한 수프! 주문을 다시 읽어 봐요 (재료는 돌려받았어요)');sfxTo(pid,'hurt');return}
  o.d=1;G.pot=[];const x2=G.board.done.includes('shape')?2:1,big=ks.length>=3?1:0;G.fire=Math.min(100,G.fire+20*x2);add('ammo',(4+2*big)*x2);if(big)add('brick',1);G.resDirty=true;
  ks.forEach(k=>addWord(k,pid));chalBump('cook');sayAll('Yummy! Thank you!');
  fxAll({k:'pop',x:POT.x,y:POT.y-70,s:`${o.e} 😋`});sfxAll('up');bannerAll(`${o.e} Yummy! Thank you!`,`요리 선물 🔥+${20*x2} 🏹+${(4+2*big)*x2}`+(big?' 🧱+1':''),2800)}}
/* 📋 소원 게시판 */
function boardMsg(pid,m){const B=D.BUNDLES.find(b=>!G.board.done.includes(b.id));if(!B||m.b!==B.id)return;const s=m.s|0,sl=B.slots[s];if(!sl)return;const k=m.k,got=G.board.p[B.id];
 if(got[s]>=sl[1]||!D.ITEMC[k]||!D.ITEMC[k].includes(sl[0])||!(G.inv[k]>0))return;
 add(k,-1);got[s]++;G.resDirty=true;addWord(sl[0],pid);sfxTo(pid,'pop');
 if(B.slots.every((x,i)=>got[i]>=x[1])){G.board.done.push(B.id);bannerAll(`${B.e} 꾸러미 완성! ${B.gift}`,B.gd,3600);sfxAll('up');sayAll('We did it!')}
 LS.set(BOARDKEY,G.board)}
/* 🌱 텃밭 */
function plotAct(pid,k,i){const g=G.garden[i];if(!g)return;const tl=toolsOf(G,pid),P=PLOTS[i];
 if(k==='plant'&&g.s===0&&tl.includes('seed')){g.s=1;g.v=['carrot','corn','pumpkin'][Math.random()*3|0];sayTo(pid,'Plant!');fxAll({k:'pop',x:P.x,y:P.y-40,s:'🌱'});chalBump('plant')}
 else if(k==='water'&&g.s===1&&tl.includes('can')){g.s=2;sayTo(pid,'Water!');fxAll({k:'pop',x:P.x,y:P.y-40,s:'💧'})}
 else if(k==='harvest'&&g.s===3){const n=g.v==='pumpkin'?1:2,f=D.FD(g.v);add(g.v,n);addWord(g.v,pid);sayTo(pid,'A '+g.v+'!');fxAll({k:'pop',x:P.x,y:P.y-40,s:`+${n} ${f?f[1]:''}`});g.s=0;g.v=''}
 else return;G.resDirty=true;sfxTo(pid,'pop')}
/* 🎣 낚시 · 🥅 곤충 · 📖 도감 */
function catchCrit(k,pid){const c=D.CR(k);if(!c)return;addWord(k,pid);if(!G.book.includes(k)){G.book.push(k);LS.set(BOOKKEY,G.book);bannerAll(`📖 도감에 ${c[1]} ${k}!`,c[3],3000)}G.resDirty=true}
function fishAct(pid){const ws=D.CRIT.filter(x=>x[2]==='water');const c=Math.random()<.5?'fish':ws[1+(Math.random()*(ws.length-1)|0)][0];quiz(pid,{k:'fish',c},'🎣 연못 낚시',{type:'fish',c})}
function bugAct(pid,id){const b=G.bugs.find(o=>o.id===id&&!(o.rt>0));if(!b)return;const c=D.CR(b.k);b.rt=20;catchCrit(b.k,pid);chalBump('bug');sayTo(pid,c[3]);fxAll({k:'pop',x:b.x,y:b.y-40,s:c[1]+' '+b.k+'!'});sfxTo(pid,'pop')}
function stepBugs(dt){if(G.ph!=='day')return;for(const b of G.bugs){if(b.rt>0){b.rt-=dt;if(b.rt<=0){const n=newBug();b.x=n.x;b.y=n.y;b.tx=n.x;b.ty=n.y;b.k=n.k;b.rt=0}continue}
 const dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy);if(d<6){b.tx=Math.max(80,Math.min(W-80,b.x+(Math.random()-.5)*240));b.ty=Math.max(100,Math.min(H-60,b.y+(Math.random()-.5)*240))}else{b.x+=dx/d*34*dt;b.y+=dy/d*34*dt}}}
/* 🌉 발판 다리 · 밀 상자 · 섬 */
function isleClamp(o,open){if(open)return;const dx=o.x-ISLE.x,dy=o.y-ISLE.y,d=Math.hypot(dx,dy),R=ISLE.r+10;if(d<R){if(d<1){o.x=ISLE.x-R;return}o.x=ISLE.x+dx/d*R;o.y=ISLE.y+dy/d*R}}
function stepBridge(P){const br=G.br;if(!br)return;for(const p of P)isleClamp(p,br.open);if(G.ph!=='day')return;
 for(const p of P){if(p.down)continue;const dx=br.box.x-p.x,dy=br.box.y-p.y,d=Math.hypot(dx,dy);if(d<46&&d>0){br.box.x=p.x+dx/d*46;br.box.y=p.y+dy/d*46}}
 br.box.x=Math.max(1300+OX,Math.min(1640+OX,br.box.x));br.box.y=Math.max(360+OY,Math.min(720+OY,br.box.y));
 br.pr=Object.keys(PLATES).filter(c=>{const pl=PLATES[c];return Math.hypot(br.box.x-pl.x,br.box.y-pl.y)<30||P.some(p=>!p.down&&Math.hypot(p.x-pl.x,p.y-pl.y)<34)});
 if(!br.open&&br.need.every(c=>br.pr.includes(c))){br.open=true;bannerAll('🌉 다리가 열렸어요!','오른쪽 섬의 보물 상자로 가요',3000);sayAll('The bridge is open!');sfxAll('up')}
 for(const p of P){if(!br.read.includes(p.id)&&Math.hypot(p.x-SIGN.x,p.y-SIGN.y)<110){br.read.push(p.id);sayTo(p.id,D.plateLine(br.need));msgTo(p.id,'🪧 '+D.plateLine(br.need))}}}
/* 🏗️ 설계도 집 짓기 */
function houseRes(){const used=G.houses.map(h=>h.r);return [...G.saved.map(k=>FR(k)[1]),...G.pets.map(p=>PETK[p.k][p.stage])].find(e=>!used.includes(e))||'🐿️'}
function hsMsg(pid,m){const h=G.hs;if(G.houses.length>=3)return;
 if(m.a==='build'){const c=h.cells,cnt=k=>c.filter(v=>v===k).length,bp=h.bp;let why='';
  if(c.some(v=>!v))why='빈칸이 있어요. 8칸을 다 채워요';
  else if(cnt('wall')!==bp.w)why=`벽(wall)이 ${cnt('wall')}개예요. 설계도는 ${bp.w}개예요`;
  else if(cnt('window')!==bp.n)why=`창문(window)이 ${cnt('window')}개예요. 설계도는 ${bp.n}개예요`;
  else if(cnt('door')!==1)why='문(door)은 1개만 넣어요';
  else if(c.indexOf('door')<4)why='문(door)은 아래 줄에 있어야 들어갈 수 있어요';
  else if(h.roof!==bp.roof)why=`지붕 색을 다시 들어 봐요: ${bp.roof} roof`;
  else if(G.inv.wood<6||G.inv.stone<3)why='재료가 모자라요: 🪵6 🪨3';
  if(why){msgTo(pid,'🏗️ '+why);sfxTo(pid,'hurt');return}
  add('wood',-6);add('stone',-3);const r=houseRes();G.houses.push({r,roof:h.roof});LS.set(HOUSEKEY,G.houses);
  G.hs={cells:Array(8).fill(''),roof:'',bp:newBp()};G.resDirty=true;addWord('house',pid);
  bannerAll(`🏡 ${r} moved in!`,'새 집에 친구가 이사 왔어요',3400);sayAll('I love my new house!');sfxAll('up');
  if(CAMPD.isOpen()==='house')CAMPD.close();send({t:'pc',k:'house'});return}
 if(m.i==='r'){if(!D.ROOFC[m.v])return;h.roof=m.v}else{const j=m.i|0;if(j<0||j>7||!(m.v===''||D.PIECE[m.v]))return;h.cells[j]=m.v}G.resDirty=true}
/* 🎄 축제 선물 찾기 */
function findAct(pid,id){const f=G.fe.find(o=>o.id===id&&!o.got);if(!f)return;f.got=1;G.resDirty=true;const xm=G.fest==='xmas';const line=xm?`A ${f.k}!`:`A ${f.k} egg!`;
 const em=xm?(D.FEST.xmas.items.find(i=>i[0]===f.k)||[0,'🎁'])[1]:'🥚';sayAll(line);fxAll({k:'pop',x:f.x,y:f.y-40,s:em+' '+line});addAll({wood:1,berry:1});addWord(f.k,pid);chalBump('gift');sfxTo(pid,'pop');
 if(G.fe.every(o=>o.got)){G.festAll=true;const R={wood:3,stone:2,berry:3,ammo:5};addAll(R);bannerAll(xm?'🌟 숨은 선물을 다 찾았어요!':'🌟 숨은 달걀을 다 찾았어요!',(xm?'트리에 별이 반짝여요 · ':'')+giftS(R),3400);sfxAll('up')}}
function isleAct(pid){if(!G.br||!G.br.open||G.br.got)return;quiz(pid,{k:'isle'},'💎 섬 보물 상자')}
/* ================= 3탄 셋째 묶음: 둘이 하는 협동 미션 (docs/CAMP.md 14장) =================
   🪵 큰 통나무 · 🗺️ 보물 지도 · 🧩 반쪽 단어 · 🚪 쌍둥이 문 · 🛡️ 밤 역할 · 💫 합체 공격 · 🐢 앞뒤 협공
   아이와 어른이 서로 다른 일을 맡도록 짰어요. 혼자 할 때는 동물 친구·다람쥐·수레가 다른 쪽 일을 대신해요. */
const TWIN={x:2260+MDX,y:250+MDY/2},LEVERS=[{x:TWIN.x-95,y:TWIN.y+50},{x:TWIN.x+95,y:TWIN.y+50}],RVP={x:CX-130,y:CY-165};
const nm=p=>p?(CHARS.find(c=>c[0]===p.char)||[0,'친구'])[1]:'친구';
function rec(pid,k,n){if(pid==null||!G.rec)return;const r=G.rec[pid]||(G.rec[pid]={k:0,t:0,f:0,r:0,w:0,l:0});r[k]=(r[k]|0)+(n||1)}
/* 아침마다 미션 준비 */
function missionDay(r,zone,place){const two=alive().length>1;
 {const [x,y]=zone(0,120);G.lg={x,y,said:0}}
 {const z=r()<.5?2:1;const [x,y]=zone(z,100);const on=G.players.filter(o=>o&&o.on);G.tm={x:Math.round(x),y:Math.round(y),h:two?on[G.night%on.length].id:on[0].id,found:false}}
 {const [x,y]=place(110);G.hw={x:Math.round(x),y:Math.round(y),done:false}}G.hwq=null;
 G.tw={l:[-99,-99],open:false,got:false};
 if(G.missed&&G.missed.length){G.rv={ws:G.missed.slice(-3)};G.missed=[]}else G.rv=null;
 G.tq=G.night>=2?tqNew(r):null;
 G.rec={}}
/* 🛡️ 밤 역할: 한 명은 함정 심기, 한 명은 울타리 세우기·고치기. 둘 다 하면 별 */
function nightRoles(){const on=alive();if(!on.length){G.nr=null;return}
 const a=on[G.night%on.length].id,b=on.length>1?on.find(o=>o.id!==a).id:a;G.nr={plant:a,fix:b,d:[0,0],ok:0};
 if(a===b)msgTo(a,'🛡️ 이번 밤 할 일: 🌼 함정 1개 + 🚧 울타리 1개(세우기나 고치기)');else{msgTo(a,'🛡️ 이번 밤 내 일: 🌼 함정 1개 심기');msgTo(b,'🛡️ 이번 밤 내 일: 🚧 울타리 1개 세우기나 고치기')}}
function roleDone(pid,k){const n=G.nr;if(!n||n.ok||G.ph!=='night')return;const i=k==='plant'?0:1;if((i?n.fix:n.plant)!==pid||n.d[i])return;n.d[i]=1;msgTo(pid,i?'🚧 울타리 일 끝!':'🌼 함정 일 끝!');
 if(n.d[0]&&n.d[1]){n.ok=1;G.stars=(G.stars|0)+1;add('ammo',5);bannerAll('🛡️ 둘 다 해냈어요! ⭐','밤 역할 보너스 🏹+5',2600);sfxAll('up');sayAll('Teamwork!')}}
/* 🪵 큰 통나무: 둘이 양쪽 가까이 있으면 둘 사이로 움직여요. 혼자면 천천히 따라와요(수레). 캠프에 오면 선물 */
function stepLog(dt){const L=G.lg;if(!L||G.ph!=='day')return;const P=alive().filter(o=>!o.down&&!o.quiz);L.att=(L.att||[]).filter(id=>{const o=P.find(q=>q.id===id);return o&&Math.hypot(o.x-L.x,o.y-L.y)<260});
 P.forEach(o=>{if(!L.att.includes(o.id)&&Math.hypot(o.x-L.x,o.y-L.y)<95)L.att.push(o.id)});const A=P.filter(o=>L.att.includes(o.id));let tx=null,ty,sp=170;
 if(P.length>1){if(A.length>1){tx=(A[0].x+A[1].x)/2;ty=(A[0].y+A[1].y)/2+30}else if(A.length===1&&!L.said){L.said=1;msgTo(A[0].id,'🪵 큰 통나무는 둘이 같이 들어야 움직여요! 💬 "Over here!"')}}
 else if(A.length===1){tx=A[0].x;ty=A[0].y+40;sp=110;if(!L.said){L.said=1;msgTo(A[0].id,'🪵 🛒 수레로 끌어요. 캠프까지 가져가요!')}}
 if(tx!=null){const dx=tx-L.x,dy=ty-L.y,d=Math.hypot(dx,dy);if(d>30){const m=Math.min(d-30,sp*dt);L.x+=dx/d*m;L.y+=dy/d*m}}
 if(Math.hypot(L.x-CX,L.y-CY)<230){G.lg=null;addAll({wood:8,stone:2});bannerAll('🪵 Heave-ho! 큰 통나무 도착!','선물 🪵+8 🪨+2',3000);sayAll('Heave-ho!');sfxAll('up')}}
/* 💫 합체 공격: 둘이 가까이서 거의 같이 공격하면 큰 별. 혼자면 다 큰 동물 친구가 가끔 같이 */
function comboCheck(p,pid){if(!(G.clk>=0))return;p.atkT=G.clk;if((G.comboCd||0)>G.clk)return;
 const o=alive().find(q=>q.id!==pid&&!q.down&&Math.hypot(q.x-p.x,q.y-p.y)<150&&G.clk-(q.atkT||-9)<.6);
 if(o){G.comboCd=G.clk+4;const mx=(p.x+o.x)/2,my=(p.y+o.y)/2;fxAll({k:'star',x:mx,y:my-30});bannerAll('💫 합체 공격!','둘이 같이 쳤어요',1600);sfxAll('up');for(const m of G.mons)if(!m.dead&&Math.hypot(m.x-mx,m.y-my)<230)hurtMon(m,5,{w:'combo',x:mx,y:my,pid});return}
 if(alive().length<2){const pt=G.pets.find(q=>q.stage>=1&&Math.hypot(q.x-p.x,q.y-p.y)<130);if(pt&&Math.random()<.2){G.comboCd=G.clk+5;fxAll({k:'star',x:p.x,y:p.y-30});fxAll({k:'pop',x:pt.x,y:pt.y-60,s:'🐾 함께!'});for(const m of G.mons)if(!m.dead&&Math.hypot(m.x-p.x,m.y-p.y)<200)hurtMon(m,4,{w:'combo',x:p.x,y:p.y,pid})}}}
/* 🧩 반쪽 단어 */
function hwAct(pid){const p=G.players[pid],h=G.hw;if(!h||h.done)return;const ps=alive().filter(o=>!o.down);
 if(ps.length<2){quiz(pid,{k:'hws'},'🧩 반쪽 단어',{word:CAMPW.LIST[Math.random()*CAMPW.LIST.length|0]});return}
 const o=ps.find(q=>q.id!==pid);if(!o||Math.hypot(o.x-h.x,o.y-h.y)>170){msgTo(pid,'🧩 둘이 같이 와야 해요! 💬 "Over here!" 를 보내 봐요');return}if(o.quiz){msgTo(pid,'친구가 문제를 다 풀면 다시 눌러요');return}
 const w=CAMPW.LIST[Math.random()*CAMPW.LIST.length|0];const easyP=[p,o].find(q=>q.level==='easy');const P0=easyP||(G.night%2?p:o),T0=P0===p?o:p;
 const pq=quiz(P0.id,{k:'hwp'},'🧩 반쪽 단어: 그림',{type:'half',side:'pic',word:w}),tq=quiz(T0.id,{k:'hwt'},'🧩 반쪽 단어: 글자',{type:'half',side:'tile',word:w});G.hwq={p:pq,t:tq}}
function hwDone(qid,k,ok,pid){const pr=G.hwq;
 if(k==='hwp'){if(pr&&pr.p===qid){G.hwq=null;closeQuiz(pr.t,'친구가 그림 창을 닫았어요')}return}
 if(k==='hwt'&&pr&&pr.t===qid){G.hwq=null;closeQuiz(pr.p,ok?'🧩 맞혔어요! 🎉':'아쉬워요! 다시 해 봐요')}
 if(!ok||!G.hw||G.hw.done)return;hwWin()}
function hwWin(){G.hw.done=true;G.resDirty=true;addAll({ammo:6,berry:3});bannerAll('🧩 반쪽 단어 완성!','선물 🏹+6 🍓+3',2800);sayAll('We did it!');sfxAll('up')}
/* 🚪 쌍둥이 문: 동굴 위쪽 문의 두 손잡이를 3초 안에 같이 당겨요. 혼자면 다람쥐가 반대쪽을 당겨 줘요 */
function leverAct(pid,i){const t=G.tw;if(!t||t.open)return;t.l[i]=G.clk;fxAll({k:'pop',x:LEVERS[i].x,y:LEVERS[i].y-60,s:'💪 영차!'});sfxTo(pid,'pop');
 if(alive().length<2){setTimeout(()=>{if(G&&G.tw===t&&!t.open){t.l[1-i]=G.clk;fxAll({k:'pop',x:LEVERS[1-i].x,y:LEVERS[1-i].y-60,s:'🐿️ 영차!'});twinCheck()}},1000);return}
 if(!twinCheck())msgTo(pid,'🚪 친구도 3초 안에 반대쪽 손잡이를 당겨요!')}
function twinCheck(){const t=G.tw;if(!t.open&&Math.abs(t.l[0]-t.l[1])<3){t.open=true;G.resDirty=true;bannerAll('🚪 쌍둥이 문이 열렸어요!','문 안 보물 상자를 열어요',2800);sayAll('Pull together!');sfxAll('up');return true}return false}
function twinBox(pid){const t=G.tw;if(!t||!t.open||t.got)return;t.got=true;G.resDirty=true;const R={wood:6,stone:6,berry:4,ammo:8};addAll(R);bannerAll('🚪 쌍둥이 문 보물!',giftS(R),3000);sfxAll('up')}
/* 🗺️ 보물 지도: 지도 가진 사람만 X를 봐요. 친구에게 영어로 길을 알려 주면 친구가 파요 */
function digAct(pid){const t=G.tm;if(!t||t.found)return;t.found=true;G.resDirty=true;const R={berry:3,ammo:6,stone:3};addAll(R);fxAll({k:'poof',x:t.x,y:t.y});bannerAll('🗺️ 보물을 찾았어요!',giftS(R),3000);sayAll('We found it!');sfxAll('up');
 if(G.pets.length+G.eggs.length<3){G.eggs.push({id:nid(),n:2});writePets()}}
/* 📦 복습 상자: 어제 틀린 단어 3개. 맞힐 때마다 🏹+2 🍓+1 */
function reviewDone(ok,pid){const v=G.rv;if(!v||!ok)return;v.ws.shift();addAll({ammo:2,berry:1});G.resDirty=true;if(!v.ws.length){G.rv=null;bannerAll('📦 복습 상자를 다 열었어요!','어제 틀린 단어를 다시 맞혔어요 ⭐',2800);sfxAll('up')}else msgTo(pid,`📦 맞았어요! 🏹+2 🍓+1 · 남은 단어 ${v.ws.length}개`)}
/* 🙂 스스로 맞춰지는 난이도: 같은 밤에 두 번 어려웠으면 쉽게 해 볼지 물어봐요(몰래 바꾸지 않아요) */
function easeNight(){if(!G||G.ce!==-1)return;G.easeN=G.night;G.spawnLeft=Math.round(G.spawnLeft*.65);G.shLeft=Math.max(0,(G.shLeft|0)-1);G.mons.forEach(m=>{if(!BOSS[m.k]){m.hp*=.8;m.mhp=Math.round(m.mhp*.8)}});G.mons.filter(m=>BOSS[m.k]).forEach(m=>{m.hp*=.75});pzSet(false,0);bannerAll('🙂 조금 쉽게 했어요','몬스터가 줄었어요. 힘내요!',2600)}
/* ================= 🗼 동물 친구 탑 (docs/CAMP.md 19장) ================= */
function towStep(dt,P,beams){for(const t of G.tow){t.cd=Math.max(0,(t.cd||0)-dt);t.on=0;const R=towR(t);
 if(t.k==='song'){t.hT=(t.hT||0)-dt;if(t.hT<=0){t.hT=t.br==='A'?2:3;P.forEach(p=>{if(!p.down&&p.hp<p.mhp&&Math.hypot(p.x-t.x,p.y-t.y)<R){p.hp++;t.on=1;fxAll({k:'pop',x:p.x,y:p.y-80,s:'🎵 💖+1'})}})}continue}
 if(t.k==='light'){let best=null,bd=R;for(const m of G.mons){const d=MON[m.k];if(!d.shade||m.dead)continue;const dd=Math.hypot(m.x-t.x,m.y-d.r-(t.y-60));if(dd<bd){bd=dd;best=m}}
  if(best){t.on=1;t.a=Math.atan2(best.y-MON[best.k].r-(t.y-60),best.x-t.x);beams.push({pid:'t'+t.id,x:t.x,y:t.y-60,a:t.a,r:R});if(t.br==='A')beams.push({pid:'t'+t.id+'b',x:t.x,y:t.y-60,a:t.a,r:R})}continue}
 if(t.cd>0)continue;const m=near(G.mons.filter(o=>!o.dead&&!MON[o.k].shade),t.x,t.y,R);if(!m)continue;
 const a=Math.atan2(m.y-20-(t.y-60),m.x-t.x);t.a=a;t.on=1;
 if(t.k==='arrow'){t.cd=t.br==='B'?.5:1.1;G.arrows.push({x:t.x,y:t.y-60,vx:Math.cos(a)*700,vy:Math.sin(a)*700,life:.75,d:1})}
 else{t.cd=1.4;G.arrows.push({x:t.x,y:t.y-60,vx:Math.cos(a)*520,vy:Math.sin(a)*520,life:.75,w:1,d:.5,sl:t.br==='A'?2:1,fz:t.br==='B'?1:0})}}}
function towUp(pid,m){const p=G.players[pid],t=G.tow.find(o=>o.id===(m.id|0));if(!p||!t||t.lv>=2||G.ph!=='day'||(m.b!=='A'&&m.b!=='B'))return;
 const lack=Object.keys(TW_UPC).filter(k=>G.inv[k]<TW_UPC[k]);if(lack.length){msgTo(pid,'재료가 모자라요: '+lack.map(k=>INV.find(i=>i[0]===k)[2]).join(', '));return}
 const T=TOWERS[t.k];quiz(pid,{k:'twup',id:t.id,b:m.b},`⬆️ ${T.n} · ${T[m.b][1]} ${T[m.b][0]}`,{pool:[T.fr]})}
/* ================= 🃏 아침 강화 카드 (docs/CAMP.md 18장) ================= */
function upOffer(){const two=alive().length>1;const ks=Object.keys(UPS).filter(k=>U(k)<UPS[k].m&&(!UPS[k].n||G.night>=UPS[k].n));if(!ks.length)return;
 const o=[];const pool=[...ks];while(o.length<3&&pool.length)o.push(pool.splice(Math.random()*pool.length|0,1)[0]);
 const pid=two?(G.night%2===0?0:1):alive()[0].id;G.uc={o,pid}}
function upPick(pid,k){const c=G.uc;if(!c||!c.o.includes(k))return;const pk=G.players[c.pid];if(pid!==c.pid&&pk&&pk.on)return;
 G.up[k]=Math.min(UPS[k].m,U(k)+1);G.uc=null;const C0=UPS[k];
 if(k==='heart')G.players.forEach(p=>{if(p){p.mhp++;p.hp=Math.min(p.mhp,p.hp+1)}});
 bannerAll(`🃏 ${C0.e} ${C0.en}`,C0.ko+(UPS[k].m>1?` (${U(k)}/${UPS[k].m}단계)`:''),2800);sfxAll('up');writeSave()}
/* ================= 🌙 오늘 밤 카드 (docs/CAMP.md 17장) ================= */
function pickNc(n){if(n<2||bossOf(n,G.en))return '';const f=Q.get('nc');if(f&&NCARDS[f])return f;
 const ks=Object.keys(NCARDS).filter(k=>NCARDS[k].ch<=CHAP(n)&&k!==G.lastNc);return ks[Math.random()*ks.length|0]||''}
function ncNight(n,two){G.nest=null;G.ff=[];G.ffN=0;G.ffLeft=0;G.gb=[];G.gbN=0;G.gbLeft=0;G.pa=[];G.ncT=3;
 const c=G.nc;if(!c||bossOf(n,G.en))return;
 if(c==='windy')G.spawnLeft=Math.round(G.spawnLeft*.9);
 else if(c==='slow')G.spawnLeft=Math.min(60,Math.round(G.spawnLeft*1.8));
 else if(c==='egg'){const a=Math.random()*6.283;G.nest={x:CX+Math.cos(a)*400,y:CY+Math.sin(a)*300,hp:60,mhp:60}}
 else if(c==='firefly')G.ffLeft=12;
 else if(c==='gift'){G.gbLeft=4;G.ncT=8}
 else if(c==='parade'){const a=G.sides[0],b=[1,0,3,2][a],P0=SIDEP[a],P1=SIDEP[b],len=nightLen(n)*.8,dist=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]);
  G.paLine={x0:P0[0],y0:P0[1],x1:P1[0],y1:P1[1],sp:dist/len};G.pa=PARADE_E.map((e,i)=>({id:nid(),k:e,d:-i*60,x:P0[0],y:P0[1],hp:15,mhp:15,st:0}));
  bannerAll('🐾 퍼레이드가 시작돼요!','아기 동물들을 몬스터에게서 지켜 줘요',2600)}}
/* 몬스터가 노리는 둥지·퍼레이드 동물(가까이 있을 때만) */
function ncTarget(x,y){let best=null,bd=320;
 if(G.nest&&G.nest.hp>0){const d=Math.hypot(G.nest.x-x,G.nest.y-y);if(d<bd){bd=d;best=G.nest}}
 for(const a of G.pa||[]){if(a.st!==0||a.d<0)continue;const d=Math.hypot(a.x-x,a.y-y);if(d<bd){bd=d;best=a}}return best}
function ncHurt(o){if(o.k){o.st=2;fxAll({k:'poof',x:o.x,y:o.y});fxAll({k:'pop',x:o.x,y:o.y-60,s:o.k+' 무서워서 집으로 갔어요'})}else{fxAll({k:'poof',x:o.x,y:o.y});fxAll({k:'pop',x:o.x,y:o.y-70,s:'🪺 둥지가 쓰러졌어요'})}}
function ncStep(dt,P){const c=G.nc;if(!c)return;G.ncT-=dt;
 if(G.nest)G.nest.rt=Math.max(0,(G.nest.rt||0)-dt);
 /* ✨ 반딧불: 4초마다 하나씩(12마리까지), 천천히 떠다녀요. 친구가 닿으면 잡혀요 */
 if(c==='firefly'){if(G.ffLeft>0&&G.ncT<=0){G.ncT=4;G.ffLeft--;const a=Math.random()*6.283,r=260+Math.random()*560;G.ff.push({id:nid(),x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r*.75,a:Math.random()*6.283})}
  for(const f of G.ff){f.a+=(Math.random()-.5)*dt*3;f.x=Math.max(80,Math.min(W-80,f.x+Math.cos(f.a)*30*dt));f.y=Math.max(100,Math.min(H-60,f.y+Math.sin(f.a)*30*dt));
   const p=P.find(p=>!p.down&&Math.hypot(p.x-f.x,p.y-30-f.y)<50);if(p){f.got=1;G.ffN++;G.fire=Math.min(100,G.fire+3);fxAll({k:'pop',x:f.x,y:f.y-30,s:`✨ ${G.ffN} · 🔥+3`});sfxTo(p.id,'pop')}}
  G.ff=G.ff.filter(f=>!f.got)}
 /* 🎁 선물: 14초마다 하나(4개까지). 2초 동안 그림자가 커지다가 떨어지고, 닿으면 주워요 */
 if(c==='gift'){if(G.gbLeft>0&&G.ncT<=0){G.ncT=14;G.gbLeft--;const a=Math.random()*6.283,r=200+Math.random()*450;G.gb.push({id:nid(),x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r*.75,t:2})}
  for(const g of G.gb){if(g.t>0){g.t-=dt;if(g.t<=0){fxAll({k:'pop',x:g.x,y:g.y-50,s:'🎁 쿵!'});sfxAll('build')}continue}
   const p=P.find(p=>!p.down&&Math.hypot(p.x-g.x,p.y-g.y)<55);if(p){g.got=1;G.gbN++;const R=[{wood:3},{stone:3},{berry:3},{ammo:5}][Math.random()*4|0];addAll(R);G.resDirty=true;fxAll({k:'pop',x:g.x,y:g.y-50,s:'🎁 '+giftS(R)});sfxTo(p.id,'up')}}
  G.gb=G.gb.filter(g=>!g.got)}
 /* 🐾 퍼레이드: 한쪽 끝에서 캠프를 지나 반대쪽 끝까지 줄지어 걸어요 */
 if(c==='parade'&&G.paLine){const L=G.paLine,tot=Math.hypot(L.x1-L.x0,L.y1-L.y0);
  for(const a of G.pa){if(a.st!==0)continue;a.rt=Math.max(0,(a.rt||0)-dt);a.d+=L.sp*dt;const t=Math.max(0,Math.min(1,a.d/tot));
   /* 가운데(캠프)는 모닥불을 비켜 살짝 아래로 돌아가요 */
   const bend=Math.sin(t*Math.PI)*180;a.x=L.x0+(L.x1-L.x0)*t+(L.y0===L.y1?0:bend);a.y=L.y0+(L.y1-L.y0)*t+(L.y0===L.y1?bend:0);
   if(a.d>=tot){a.st=1;fxAll({k:'pop',x:a.x,y:a.y-60,s:a.k+' 도착! 고마워요'});sfxAll('up')}}}}
function ncDawn(){const c=G.nc;if(!c)return '';let m='';
 if(c==='egg'){if(G.nest&&G.nest.hp>0){if(G.pets.length+G.eggs.length<3){G.eggs.push({id:nid(),n:2});writePets();m='🪺 둥지를 지켜서 🥚 알을 받았어요'}else{addAll({berry:4,ammo:6});m='🪺 둥지를 지켰어요 🍓+4 🏹+6'}}else m='🪺 다음 둥지 밤에 다시 해 봐요'}
 else if(c==='firefly'){m=`✨ 반딧불 ${G.ffN}마리`;if(G.ffN>=8){addAll({ammo:6});m+=' 🏹+6'}}
 else if(c==='gift')m=`🎁 선물 ${G.gbN}개`;
 else if(c==='parade'){const n=(G.pa||[]).filter(a=>a.st!==2).length;if(n){addAll({berry:2*n,wood:2*n});m=`🐾 ${n}마리 지킴 🍓+${2*n} 🪵+${2*n}`}else m='🐾 다음 퍼레이드에 다시 해 봐요';if(n===3)G.fire=Math.min(100,G.fire+15)}
 else{addAll({stone:3});m=`${NCARDS[c].e} ${NCARDS[c].en} 버팀 🪨+3`}
 G.resDirty=true;G.nest=null;G.ff=[];G.gb=[];G.pa=[];G.paLine=null;return m}
/* ================= 🔦 손전등 · 🌑 몽실 그림자 (docs/CAMP.md 15장) ================= */
const angN=a=>Math.atan2(Math.sin(a),Math.cos(a));
function flToggle(pid){const p=G.players[pid];if(!p||p.down||p.quiz)return;
 if(!FL_ON(G.night)){msgTo(pid,'🔦 손전등은 2번째 밤부터 생겨요');return}
 if(G.ph!=='night'&&G.ph!=='fail'&&!p.fl){msgTo(pid,'🔦 손전등은 밤에 켜요');return}
 if(!p.fl&&p.bat<8){msgTo(pid,'🔋 배터리가 없어요. 🔥 모닥불 옆에서 충전해요');return}
 p.fl=p.fl?0:1;sfxTo(pid,'pop')}
/* 비추는 쪽 정하기 + 배터리. 가만히 서 있으면 앞쪽(70도 안)의 가까운 그림자로 살짝 돌아가요(어린 손 도우미) */
function flStep(P,dt){const night=G.ph==='night'||G.ph==='fail',fr=fireR(G.fireLv,has('owl'),G.zl,bkIs(3,'a'));
 for(const p of P){if(p.fl&&(!night||p.down))p.fl=0;
  let want=p.la||0;p.as=0;
  if(p.fl){let best=null,bd=BEAM_R+60;for(const m of G.mons){const d=MON[m.k];if(!d.shade||m.dead)continue;const ex=m.x-p.x,ey=m.y-d.r-(p.y-30),dd=Math.hypot(ex,ey);if(dd<bd&&Math.abs(angN(Math.atan2(ey,ex)-want))<1.2){bd=dd;best=Math.atan2(ey,ex)}}if(best!=null){want=best;p.as=1}}
  p.ba=angN((p.ba||0)+angN(want-(p.ba||0))*Math.min(1,dt*(p.as?6:14)));
  const nearFire=Math.hypot(p.x-CX,p.y-CY)<fr,nearLamp=G.torches.some(t=>t.l&&!t.out&&Math.hypot(t.x-p.x,t.y-p.y)<200);
  if(!night||nearFire)p.bat=Math.min(100,(p.bat||0)+25*dt);else if(p.fl)p.bat-=(p.role==='light'?5:7)*(U('bat')?.6:1)*(bkIs(3,'b')?.7:1)*dt;else p.bat=Math.min(100,(p.bat||0)+(nearLamp?12:3)*dt);
  if(p.fl&&p.bat<=0){p.bat=0;p.fl=0;msgTo(p.id,'🔋 배터리가 다 됐어요! 🔥 모닥불 옆에서 빨리 차요')}}}
function inBeam(b,x,y){const dd=Math.hypot(x-b.x,y-b.y);if(dd>(b.r||BEAM_R))return false;if(dd<60)return true;return Math.abs(angN(Math.atan2(y-b.y,x-b.x)-b.a))<BEAM_A+18/dd}
/* 그림자: 빛을 받으면 얼음! 그대로 비추면 반딧불이 돼요. 둘이 같이 비추면 3배(🤝 빛 합체). 큰 그림자는 빛 두 개(친구 손전등, 또는 혼자면 등불·횃불·모닥불 빛 안에서)가 필요해요.
   빛이 없으면 가장 가까운 친구를 따라가지만 모닥불 빛 안으로는 못 들어와요(모닥불 옆은 안전) */
function shadeStep(m,d,dt,beams,P,fr){m.hintT=Math.max(0,(m.hintT||0)-dt);if(m.stk>0)m.stk-=dt;
 const hit=beams.filter(b=>inBeam(b,m.x,m.y-d.r)),pids=[...new Set(hit.map(b=>b.pid))];
 let other=0;if(d.shade===2&&(Math.hypot(CX-m.x,CY-m.y)<fr+80||G.torches.some(t=>!t.out&&Math.hypot(t.x-m.x,t.y-m.y)<(t.l?230:torR(t.lv,U('torch'))+40))))other=1;
 m.ln=d.shade===2?Math.min(2,pids.length+(pids.length?other:0)):pids.length;m.lt=hit.length?1:0;
 if(hit.length){let rate=0;
  if(d.shade===2){if(m.ln>=2)rate=1;else if(m.hintT<=0){m.hintT=3;fxAll({k:'pop',x:m.x,y:m.y-d.r*2.8,s:'💡 빛이 하나 더 필요해요!'})}}
  else{rate=pids.length>=2?3:1;if(pids.length>=2&&!m.cmb){m.cmb=1;fxAll({k:'pop',x:m.x,y:m.y-d.r*2.8,s:'🤝 빛 합체!'})}}
  if(hit.some(b=>b.lh))rate*=1.3;m.lit=(m.lit||0)+rate*dt;m.by=m.by||{};pids.forEach(id=>m.by[id]=1);
  if(m.lit>=SHADE_NEED[m.k])scare(m);return}
 m.lit=Math.max(0,(m.lit||0)-.3*dt);
 if(m.frz>0){m.frz-=dt;return}
 let tg=null,td=1e9;for(const p of P){if(p.down||p.quiz||p.up)continue;const dd=Math.hypot(p.x-m.x,p.y-m.y);if(dd<td){td=dd;tg=p}}
 if(tg&&td<d.r+20){if(m.cd<=0&&tg.hurt<=0&&!(tg.roll>0)){m.cd=d.cd;tg.hp--;tg.hurt=1;msgTo(tg.id,'🌑 깜짝! 🔦 손전등으로 비춰요');sfxTo(tg.id,'hurt');if(tg.hp<=0){tg.down=true;tg.hp=0;fxAll({k:'pop',x:tg.x,y:tg.y-80,s:'도와줘! 💫'})}}return}
 const tx=tg?tg.x:CX,ty=tg?tg.y:CY,a=Math.atan2(ty-m.y,tx-m.x),sp=d.sp*(m.sp||1)*(G.weather==='snow'?.75:1)*(m.stk>0?.35:1);m.ang=a;m.f=Math.cos(a)<0?-1:1;
 let nx=m.x+Math.cos(a)*sp*dt,ny=m.y+Math.sin(a)*sp*dt;
 if(Math.hypot(nx-CX,ny-CY)<fr){const b=Math.atan2(ny-CY,nx-CX);nx=CX+Math.cos(b)*fr;ny=CY+Math.sin(b)*fr}
 const f=G.fences.find(f=>Math.hypot(f.x-nx,f.y-ny)<d.r+(f.lv>=3?30:24)),wi=fwBlk(m,nx,ny,d.r);
 if(wi>=0)fwHurt(wi,d.fence*dt);else if(f){f.hp-=d.fence*dt*(U('fence')?.7:1);if(f.hp<=0){G.fences=G.fences.filter(o=>o!==f);fxAll({k:'poof',x:f.x,y:f.y})}}else{m.x=nx;m.y=ny}}
function scare(m){m.dead=true;const big=m.k==='bigshadow';fxAll({k:'poof',x:m.x,y:m.y});
 if(big){fxAll({k:'star',x:m.x,y:m.y-40});fxAll({k:'pop',x:m.x,y:m.y-110,s:'🌟 반딧불 무리! 모닥불 +25'})}else fxAll({k:'pop',x:m.x,y:m.y-70,s:'✨ Go away! 반딧불 → 🔥+6'});
 G.fire=Math.min(100,G.fire+(big?25:6));Object.keys(m.by||{}).filter(id=>/^\d+$/.test(id)).forEach(id=>rec(+id,'l'));sfxAll('up')}
/* 방을 만든 쪽이 받는 작은 행동들(자기 것 + 손님 것) */
function hostAct(pid,m){if(!G||G.pz||G.ph==='win')return;const p=G.players[pid];if(!p||!p.on)return;
 if(m.t==='care')careAct(pid);else if(m.t==='ride')rideToggle(pid);else if(m.t==='sig')signal(pid,String(m.k));else if(m.t==='pot')potMsg(pid,m);else if(m.t==='board')boardMsg(pid,m);else if(m.t==='hs')hsMsg(pid,m);else if(m.t==='wp')wpSwitch(pid);else if(m.t==='fl')flToggle(pid);else if(m.t==='up')upPick(pid,String(m.k));else if(m.t==='twup')towUp(pid,m);else if(m.t==='sup')supAct(pid);else if(m.t==='mv'){const k=['jump','sled','cart'].includes(m.k)?m.k:'';p.mv=k;if(k==='jump'){p.roll=PAD_T+.15;G.padN=(G.padN|0)+1}if(k==='cart')G.cartN=(G.cartN|0)+1}else if(m.t==='roll'){if(!p.down&&!(p.rollCd>G.clk)){p.roll=.45;p.rollCd=G.clk+.9;fxAll({k:'pop',x:Math.round(p.x),y:Math.round(p.y-20),s:'💨'})}}
 else if(m.t==='emo')emoAct(pid,String(m.k));else if(m.t==='look')p.look=CAMPL.lookStr(CAMPL.lookParse(m.s));else if(m.t==='spellq')spellQ(pid);else if(m.t==='pb')pairPut(pid,m.j|0);else if(m.t==='bd')blockPut(pid,m);else if(m.t==='book')bookPick(pid,m);else if(m.t==='diary')diaryGift(pid);else if(m.t==='tdn')tDown(pid)}
function diaryGift(pid){const p=G.players[pid];if(!p||p.dyN===G.night)return;p.dyN=G.night;const R={berry:2,ammo:3};addAll(R);msgTo(pid,'📔 일기를 썼어요! '+giftS(R))}
/* 🙂 쉽게 하기(멈춤 판에서 누름, 멈춘 동안에도 받아요) */
function easeMsg(){if(G&&G.ce===-1)easeNight()}
function toHost(m){if(ROLE==='guest'){link&&link.send(m)}else if(G)hostAct(myId,m)}
function gx(){return {OR:G.orders,PO:G.pot,BD:G.board,BK:G.book,CH:G.ch,HS:G.hs,HB:G.houses,GD:G.garden,FE:G.fe,MB:G.mb&&!G.mb.open?[G.mb.x,G.mb.y]:0,FEST:G.fest,FA:G.festAll?1:0,ST:G.stars,TP:G.tps,TM:G.tm?[G.tm.x,G.tm.y,G.tm.h,G.tm.found?1:0]:0,HW:G.hw?[G.hw.x,G.hw.y,G.hw.done?1:0]:0,TW:G.tw?[G.tw.open?1:0,G.tw.got?1:0]:0,RV:G.rv?G.rv.ws:0,SU:[G.su.lv,G.su.pt,G.su.rd,sNeed(G.su.lv)],ZL:G.zl|0,DC:G.dec.map(o=>[o.id,o.k,o.x|0,o.y|0]),SX:[G.raft?1:0,G.isl[chIdx(G.night)],chIdx(G.night)],TQ:G.tq?[...G.tq.s,G.tq.i,G.tq.done?1:0]:0,SK:G.stk,BG:G.bag|0,LH:G.night>=LH_N?[G.lh.lv,G.lh.rd?1:0,G.lh.g,lhNeed(G.lh.lv)]:0,GK:[G.gk,G.gkc],MC:G.mc|0,MS:G.ms?[G.ms.seq,G.ms.i,G.ms.done?1:0]:0,SS:G.sst.map(o=>[o.id,o.x,o.y,o.got?1:0]),HK:G.hk&&G.ph==='day'?[G.hk.s,G.hk.p,G.hk.k,G.hk.f?1:0,G.hk.hint?1:0,G.hk.n]:0,FXP:[G.fxp.br?1:0],PB:G.pb?[G.pb.line,G.pb.toks,G.pb.own,G.pb.i,G.pb.dn,G.pb.e,G.pb.mis]:0,PN:G.pbN|0,MN:G.igN|0,IGB:G.igq?1:0,BB:G.bb,BKS:G.bk,EN:G.en?[1,Math.max(G.best|0,G.night-1)]:0,EC:G.ec||'',WT:G.wt,CL9:G.cl,BL9:G.bl.map(b=>[b.k,b.lv,b.p]),BP9:G.b9?[G.b9.b,G.b9.rel,G.b9.ref||'',G.b9.hint?1:0,bpLine(G.b9)]:0}}

/* ---------- 호스트 → 손님 보내기 ---------- */
function send(o){if(ROLE==='host'&&link)link.send(o)}
function fxAll(e){FX.push({...e,t:0});send({t:'fx',e})}
function sfxAll(k){sfx(k);send({t:'sfx',k})}
function sfxTo(pid,k){if(pid===myId)sfx(k);else send({t:'sfx',k})}
function msgTo(pid,m){if(pid===myId)toast(m);else send({t:'msg',m})}
function bannerAll(m,s,ms){banner(m,s,ms);send({t:'ban',m,s,ms})}
const r1=v=>Math.round(v*10)/10;
function snap(){return {t:'s',FW:G.fw.map(w=>w.lv*1000+Math.max(0,Math.ceil(w.hp))),EN:G.en?1:0,GO:G.ph==='night'?G.goo.map(g=>[g.x,g.y]):[],BX:G.bp?G.bp.b.map(b=>[Math.round(b.x),Math.round(b.y)]):[],BQ:G.bp?[G.bp.done?1:0,...(G.bp.pr||[0,0])]:0,CT:G.carts,BL:G.balls.map(b=>[b.d,Math.round(b.x),Math.round(b.y)]),DR:G.drops.map(d=>[d.id,Math.round(d.x),Math.round(d.y)]),WV:G.wv?[G.wv.st,G.wv.at]:0,LA:Math.round((G.lha||0)*100)/100,TO:G.tow.map(t=>[t.id,t.k,Math.round(t.x),Math.round(t.y),t.lv,t.br||'',Math.round((t.a||0)*100),t.on?1:0]),UP:G.up,UC:G.uc?[G.uc.o,G.uc.pid]:0,NC:G.nc||'',NE:G.nest&&G.ph==='night'?[Math.round(G.nest.x),Math.round(G.nest.y),Math.ceil(G.nest.hp),G.nest.mhp]:0,FF:G.ph==='night'?(G.ff||[]).map(f=>[f.id,Math.round(f.x),Math.round(f.y)]):[],FN:G.ffN|0,GB:G.ph==='night'?(G.gb||[]).map(g=>[g.id,Math.round(g.x),Math.round(g.y),g.t>0?1:0]):[],PA:G.ph==='night'?(G.pa||[]).filter(a=>a.st===0&&a.d>=0).map(a=>[a.id,a.k,Math.round(a.x),Math.round(a.y),Math.ceil(a.hp),a.mhp]):[],ph:G.ph,pz:G.pz|0,ce:G.ce|0,LG:G.lg&&G.ph==='day'?[Math.round(G.lg.x),Math.round(G.lg.y)]:0,LV:G.tw?G.tw.l.map(t=>G.clk-t<3?1:0):0,NR:G.nr?[G.nr.plant,G.nr.fix,G.nr.d[0],G.nr.d[1],G.nr.ok]:0,n:G.night,tm:r1(G.t),fire:Math.round(G.fire),inv:G.inv,wc:G.words.length,wg:G.gold,
 fl:[G.fireLv,G.fireXp,G.fireReady?1:0],fd:G.fireDone,we:G.weather,rb:G.rainbow?1:0,sd:G.stoneDone?1:0,sv:G.saved,si:G.sides,
 L:G.lost?[G.lost.k,Math.round(G.lost.x),Math.round(G.lost.y)]:0,
 PT:G.pets.map(p=>[p.id,p.k,p.stage,Math.round(p.x),Math.round(p.y),p.need||0,p.f,p.rider!=null?1:0]),EG:G.eggs.map(e=>[e.id,e.n]),
 P:G.players.map(p=>p&&[p.id,Math.round(p.x),Math.round(p.y),p.hp,p.down?1:0,p.quiz?1:0,p.face,p.char,p.on?1:0,p.tp,p.anim>0?1:0,p.hurt>0?1:0,p.role,p.mhp,p.wp||'sword',p.star|0,p.slowT>0?1:0,p.fl?1:0,Math.round(p.bat||0),Math.round((p.ba||0)*100),p.as?1:0,p.ride!=null?rideE(p):'',p.isl?1:0,Math.round(p.sg||0),p.roll>0?1:0,p.pw||'',p.mv||'',p.look||'',p.em||'',Math.max(0,Math.ceil((p.spT||0)-G.clk)),p.up|0]),
 M:G.mons.map(m=>[m.id,m.k,Math.round(m.x),Math.round(m.y),Math.ceil(m.hp),m.mhp,m.f||1,m.flash>0?1:0,m.w||0,m.weak>0?3:m.frz>0?1:m.stk>0?2:0,m.lt?1:0,Math.min(9,Math.round((m.lit||0)/(SHADE_NEED[m.k]||1)*9)),m.ln|0,m.el?1:0,m.cs|0,Math.round((m.ca||0)*100),(m.fd?1:0)|(m.ug?2:0)|(m.air>0?4:0)|(m.hl&&G.clk-m.hl<1?8:0)]),
 SG:G.sig.map(s=>[s.id,s.pid,s.k,r1(s.t),s.ok]),BU:G.ph==='day'?G.bugs.filter(b=>!(b.rt>0)).map(b=>[b.id,b.k,Math.round(b.x),Math.round(b.y)]):[],
 BR:G.br?[G.br.need[0],G.br.need[1],Math.round(G.br.box.x),Math.round(G.br.box.y),G.br.open?1:0,G.br.got?1:0,G.br.pr.join(',')]:0,
 A:G.arrows.map(a=>[Math.round(a.x),Math.round(a.y),Math.round(a.vx),Math.round(a.vy),a.w?1:0]),T:G.torches.map(t=>[Math.round(t.x),Math.round(t.y),t.lv||1,t.l?1:0,t.out?1:0]),
 TR:G.traps.map(t=>[t.id,t.k,Math.round(t.x),Math.round(t.y),t.u,Math.round(t.hp||0)]),BO:G.booms.map(b=>[Math.round(b.x),Math.round(b.y),b.id|0]),F:G.fences.map(f=>[f.id,Math.round(f.x),Math.round(f.y),Math.round(f.hp),f.lv||1])}}
function world(){return {t:'w',R:G.res.map(r=>[r.id,r.k,Math.round(r.x),Math.round(r.y),r.a]),C:G.chests.map(c=>[c.id,Math.round(c.x),Math.round(c.y),c.g?1:0]),D:G.deco,X:gx()}}

/* ================= 보기 상태(호스트·손님 공통) ================= */
let V=null;           // 화면에 그릴 상태
let W0={R:[],C:[],D:[],X:{}},wver=0;   // 재료·상자·장식
const disp={};        // 손님 쪽 부드럽게 보이기
const local={x:CX,y:CY+90,face:1,tp:0}; // 손님 내 위치
let FX=[];
function toView(s){return {fw:Array.isArray(s.FW)?s.FW.map(v=>({lv:Math.min(3,v/1000|0),hp:v%1000})):[],en:!!s.EN,goo:(s.GO||[]).map(a=>({x:a[0],y:a[1]})),bx:Array.isArray(s.BX)?s.BX:[],bq:Array.isArray(s.BQ)?s.BQ:[0,0,0],carts:Array.isArray(s.CT)?s.CT:[1,1,1,1],balls:(s.BL||[]).map(a=>({d:a[0],x:a[1],y:a[2]})),drops:(s.DR||[]).map(a=>({id:a[0],x:a[1],y:a[2]})),wv:Array.isArray(s.WV)?s.WV:0,la:+s.LA||0,tow:(s.TO||[]).filter(a=>TOWERS[a[1]]).map(a=>({id:a[0],k:a[1],x:a[2],y:a[3],lv:a[4]===2?2:1,br:a[5]==='A'||a[5]==='B'?a[5]:'',a:(+a[6]||0)/100,on:!!a[7]})),up:upFix(s.UP),uc:Array.isArray(s.UC)&&Array.isArray(s.UC[0])?{o:s.UC[0].filter(k=>UPS[k]),pid:s.UC[1]|0}:null,nc:NCARDS[s.NC]?s.NC:'',nest:Array.isArray(s.NE)?{x:s.NE[0],y:s.NE[1],hp:s.NE[2],mhp:s.NE[3]}:null,ff:(s.FF||[]).map(a=>({id:a[0],x:a[1],y:a[2]})),ffN:s.FN|0,gb:(s.GB||[]).map(a=>({id:a[0],x:a[1],y:a[2],fall:!!a[3]})),pa:(s.PA||[]).filter(a=>PARADE_E.includes(a[1])).map(a=>({id:a[0],k:a[1],x:a[2],y:a[3],hp:a[4],mhp:a[5]})),ph:s.ph,pz:s.pz|0,ce:s.ce|0,lg:Array.isArray(s.LG)?{x:s.LG[0],y:s.LG[1]}:null,lv:Array.isArray(s.LV)?s.LV:[0,0],nr:Array.isArray(s.NR)?s.NR:null,night:s.n,t:s.tm,fire:s.fire,inv:s.inv,wc:s.wc,gold:s.wg|0,
 fireLv:s.fl?s.fl[0]:1,fireXp:s.fl?s.fl[1]:0,fireReady:!!(s.fl&&s.fl[2]),fireDone:s.fd||[],weather:s.we||'',rainbow:!!s.rb,stoneDone:!!s.sd,saved:s.sv||[],sides:s.si||[0,1],
 lost:s.L?{k:s.L[0],x:s.L[1],y:s.L[2]}:null,pets:(s.PT||[]).map(a=>({id:a[0],k:a[1],stage:a[2],x:a[3],y:a[4],need:a[5]||null,f:a[6],rd:!!a[7]})),eggs:(s.EG||[]).map(a=>({id:a[0],n:a[1]})),
 players:s.P.map(a=>a&&{id:a[0],x:a[1],y:a[2],hp:a[3],down:!!a[4],quiz:!!a[5],face:a[6],char:a[7],on:!!a[8],tp:a[9],anim:!!a[10],hurt:!!a[11],role:a[12],mhp:a[13]||3,wp:WEAP.some(w=>w[0]===a[14])?a[14]:'sword',star:a[15]|0,slow:!!a[16],fl:!!a[17],bat:a[18]==null?100:a[18]|0,ba:(+a[19]||0)/100,as:!!a[20],rideE:typeof a[21]==='string'?a[21].slice(0,4):'',isl:!!a[22],sg:a[23]|0,roll:!!a[24],pw:PWS[a[25]]?a[25]:'',mv:['jump','sled','cart'].includes(a[26])?a[26]:'',look:CAMPL.lookParse(a[27]),em:typeof a[28]==='string'&&CAMPL.EMOS.some(e=>e[0]===a[28])?a[28]:'',spc:a[29]|0,up:a[30]|0}),
 mons:s.M.filter(a=>MON[a[1]]).map(a=>({id:a[0],k:a[1],x:a[2],y:a[3],hp:a[4],mhp:a[5],f:a[6],flash:!!a[7],w:typeof a[8]==='string'?a[8].slice(0,12):'',fx:a[9]|0,lt:!!a[10],lit:a[11]|0,ln:a[12]|0,el:a[13]?1:0,cs:a[14]|0,ca:(+a[15]||0)/100,bits:a[16]|0})),arrows:s.A.map(a=>({x:a[0],y:a[1],vx:a[2],vy:a[3],w:!!a[4]})),
 traps:(s.TR||[]).filter(a=>TRAPS[a[1]]).map(a=>({id:a[0],k:a[1],x:a[2],y:a[3],u:a[4],hp:a[5]})),booms:(s.BO||[]).map(a=>({x:a[0],y:a[1],id:a[2]|0})),
 torches:s.T.map(a=>({x:a[0],y:a[1],lv:a[2]||1,l:a[3]||0,out:a[4]||0})),fences:s.F.map(a=>({id:a[0],x:a[1],y:a[2],hp:a[3],lv:a[4]||1})),res:W0.R,chests:W0.C,deco:W0.D,
 sig:(s.SG||[]).map(a=>({id:a[0],pid:a[1],k:a[2],t:a[3],ok:a[4]})),bugs:(s.BU||[]).map(a=>({id:a[0],k:a[1],x:a[2],y:a[3]})),
 br:s.BR?{need:[s.BR[0],s.BR[1]],box:{x:s.BR[2],y:s.BR[3]},open:!!s.BR[4],got:!!s.BR[5],pr:s.BR[6]?String(s.BR[6]).split(','):[]}:null,x:W0.X}}
function setWorld(w){W0={R:w.R.map(a=>({id:a[0],k:a[1],x:a[2],y:a[3],a:a[4]})),C:w.C.map(a=>({id:a[0],x:a[1],y:a[2],g:a[3]||0})),D:Array.isArray(w.D)?w.D.filter(l=>DECO.some(x=>x[0]===l)):[],X:w.X&&typeof w.X==='object'?w.X:{}};decoCache=null;wver++;
 if(ROLE==='guest'&&Array.isArray(W0.X.SK))stkAdd(W0.X.SK,false);
 if(ROLE==='guest'&&Array.isArray(W0.X.BK)){const b=LS.get(BOOKKEY,[]);const m=Array.isArray(b)?b.filter(k=>D.CR(k)):[];W0.X.BK.forEach(k=>{if(D.CR(k)&&!m.includes(k))m.push(k)});LS.set(BOOKKEY,m)}}

/* ================= 입력 ================= */
const inp={mx:0,my:0,keys:new Set(),jid:null,ox:0,oy:0};
function setupInput(){
 const pad=$('pad'),knob=$('knob'),base=$('jbase');
 pad.addEventListener('pointerdown',e=>{if(inp.jid!==null)return;inp.jid=e.pointerId;pad.setPointerCapture(e.pointerId);inp.ox=e.clientX;inp.oy=e.clientY;base.style.left=e.clientX+'px';base.style.top=e.clientY+'px';base.classList.add('on');knob.style.transform='translate(-50%,-50%)';try{ac()}catch(_){}});
 pad.addEventListener('pointermove',e=>{if(e.pointerId!==inp.jid)return;let dx=e.clientX-inp.ox,dy=e.clientY-inp.oy;const d=Math.hypot(dx,dy),R=56;if(d>R){dx*=R/d;dy*=R/d}inp.mx=dx/R;inp.my=dy/R;knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`});
 const end=e=>{if(e.pointerId!==inp.jid)return;inp.jid=null;inp.mx=inp.my=0;base.classList.remove('on')};
 pad.addEventListener('pointerup',end);pad.addEventListener('pointercancel',end);
 addEventListener('keydown',e=>{if($('game').hidden)return;if(e.key==='Escape'&&$('lost').hidden){e.preventDefault();pzToggle();return}if(!$('quiz').hidden||paused())return;const k=e.key.toLowerCase();inp.keys.add(k);if(k===' '||k==='enter'){e.preventDefault();doAct()}if(k==='c')openCraft();if(k==='shift'||k==='r')doRoll();if(k==='z')doSup();if(k==='x')doCare();if(k==='q')doWp();if(k==='f')doFl();if(k==='v')openSig();if(k==='b')openPanel('book');if(k==='e')doEmo();if(k==='m')doSpell();if(k==='l')openLib()});
 addEventListener('keyup',e=>inp.keys.delete(e.key.toLowerCase()));
 $('actB').addEventListener('pointerdown',e=>{e.preventDefault();try{ac()}catch(_){}doAct();clearInterval(holdT);holdT=setInterval(holdTick,30)});
 const stopHold=()=>{clearInterval(holdT)};$('actB').addEventListener('pointerup',stopHold);$('actB').addEventListener('pointerleave',stopHold);$('actB').addEventListener('pointercancel',stopHold);
 $('craftB').addEventListener('click',openCraft);if($('rideB'))$('rideB').addEventListener('click',doRide);if($('rollB'))$('rollB').addEventListener('pointerdown',e=>{e.preventDefault();doRoll()});if($('supB'))$('supB').addEventListener('click',doSup);$('phSave').addEventListener('click',phSave);$('phClr').addEventListener('click',()=>{ph.st=[];phDraw()});$('phX').addEventListener('click',()=>$('photoM').hidden=true);$('stkB').addEventListener('click',openStk);$('stkX').addEventListener('click',()=>$('stkM').hidden=true);$('tqP').addEventListener('click',()=>{const s0=$('tqP').dataset.say;if(s0)CAMPW.speak(s0)});$('careB').addEventListener('click',doCare);$('wpB').addEventListener('click',doWp);$('flB').addEventListener('click',doFl);$('sigB').addEventListener('click',openSig);
 $('bookB').addEventListener('click',()=>openPanel('book'));$('chalP').addEventListener('click',()=>openPanel('chal'));$('craftX').addEventListener('click',()=>$('craft').hidden=true);
 if($('mus')){$('mus').addEventListener('click',musToggle);try{musIcon()}catch(e){}}
 $('hintP').addEventListener('click',()=>{if(hintLine)CAMPW.speak(hintLine)});
 $('towX').addEventListener('click',()=>$('towM').hidden=true);
 $('upP').addEventListener('click',()=>{if(!V)return;const ks=Object.keys(V.up||{});if(!ks.length)return;toast('🃏 '+ks.map(k=>UPS[k].e+' '+UPS[k].ko+(UPS[k].m>1?' '+V.up[k]+'단계':'')).join(' · '))});
 $('ncP').addEventListener('click',()=>{const C0=V&&NCARDS[V.nc];if(!C0)return;CAMPW.speak(C0.en);toast(C0.e+' '+C0.ko+' · '+C0.tip)});
 $('mapP').addEventListener('click',()=>{const s=$('mapP').dataset.say;if(s)CAMPW.speak(s)});
 $('armB').addEventListener('click',openArmory);$('armX').addEventListener('click',()=>$('armory').hidden=true);
 $('pzEase').addEventListener('click',()=>{if(ROLE==='guest'){link&&link.send({t:'ease'})}else easeMsg()});
 /* 소리는 손을 댄 뒤에만 나므로, 게임 화면을 처음 누를 때 음악을 켬 */
 addEventListener('pointerdown',()=>{if(HAS_MUS&&mus.on&&!mus.timer&&!$('game').hidden&&!paused())musGo()});
 document.addEventListener('visibilitychange',()=>{if(!HAS_MUS)return;if(document.hidden)mStop();else if(!$('game').hidden&&!paused())musGo()});
 $('skipB').addEventListener('click',()=>{if(paused())return;if(ROLE==='guest')link&&link.send({t:'skip'});else if(G&&G.ph==='day')G.t=Math.min(G.t,3)});
 fsInit();
 $('libB').addEventListener('click',openLib);$('dyP').addEventListener('click',()=>openDiaryM());$('emoB').addEventListener('click',doEmo);$('spellB').addEventListener('click',doSpell);$('hkP').addEventListener('click',()=>{const s0=$('hkP').dataset.say;if(s0)CAMPW.speak(s0)});
$('bpP').addEventListener('click',()=>{const s0=$('bpP').dataset.say;if(s0){CAMPW.speak(s0);toast('📐 '+s0)}});
$('clP').addEventListener('click',()=>{if(V)toast(clText(V,(V.x||{}).CL9|0||1))});
$('tdB').addEventListener('click',()=>toHost({t:'tdn'}));
 $('enB').addEventListener('click',()=>{const s0=loadEnd();if(!s0||ROLE==='guest')return;$('enB').hidden=true;startHost(s0)});
 $('pauseB').addEventListener('click',pzToggle);$('pzGo').addEventListener('click',()=>pzAsk(false));$('pzQuit').addEventListener('click',pzQuitAsk);
 $('pzNo').addEventListener('click',()=>pzView(false));$('pzYes').addEventListener('click',quitGame);
 $('coachN').addEventListener('click',()=>tutNext(true));$('coachX').addEventListener('click',tutSkip);
}
/* 전체화면: 주소창·상태 표시줄 없이 게임만 보이게. 다시 누르면 풀림. 지원하지 않는 기기(아이패드 사파리 등)에서는 버튼을 숨김 */
function fsEl(){return document.fullscreenElement||document.webkitFullscreenElement||null}
function fsIcon(){const b=$('fsB');if(!b)return;const on=!!fsEl();b.classList.toggle('on',on);b.textContent=on?'✕':'⛶';b.setAttribute('aria-label',on?'전체화면 끄기':'전체화면')}
function fsToggle(){const d=document,e=d.documentElement;try{
 if(fsEl()){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}
 else{const r=(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>toast('이 기기에서는 전체화면이 안 돼요'))}
}catch(_){toast('이 기기에서는 전체화면이 안 돼요')}}
function fsInit(){const b=$('fsB'),e=document.documentElement;if(!b)return;
 if(!(e.requestFullscreen||e.webkitRequestFullscreen)||document.fullscreenEnabled===false)return;
 b.hidden=false;b.addEventListener('click',fsToggle);
 document.addEventListener('fullscreenchange',()=>{fsIcon();setTimeout(resize,60)});document.addEventListener('webkitfullscreenchange',()=>{fsIcon();setTimeout(resize,60)});fsIcon()}
let holdT=null,curCtx=null;
function moveVec(){let mx=inp.mx,my=inp.my;const k=inp.keys;if(k.has('arrowleft')||k.has('a'))mx-=1;if(k.has('arrowright')||k.has('d'))mx+=1;if(k.has('arrowup')||k.has('w'))my-=1;if(k.has('arrowdown')||k.has('s'))my+=1;const d=Math.hypot(mx,my);if(d>1){mx/=d;my/=d}return [mx,my]}
/* 식당·게시판·집 짓기는 내 화면에 창을 열고, 표지판은 읽어 주고, 안내는 알림만 */
const LOCALK={pot:1,board:1,house:1,sign:1,info:1,twup:1,photo:1,say:1,sled:1,cart:1,lot:1,pairo:1};
/* 꾹 누르고 있으면 무기·행동마다 쉬는 시간에 맞춰 다시 눌러요(예전엔 0.3초마다라 물총 0.18초·화살 0.45초와 안 맞아 툭툭 끊겼어요) */
let lastAct=0;
function actCd(c){if(c.k==='shoot')return .45;if(c.k==='tshot')return .5;if(c.k==='gather')return .28;if(c.k==='feed')return .3;const me=V&&V.players[myId],wp=me&&me.wp||'sword';
 return wp==='water'?.18:wp==='hammer'?.8:wp==='boom'?.75:wp==='star'?.6:.35}
function holdTick(){const c=curCtx;if(!c||!(c.k==='gather'||c.k==='hit'||c.k==='shoot'||c.k==='tshot'||c.k==='feed'))return;if(performance.now()-lastAct>=actCd(c)*1000+25)doAct()}
function doAct(){if(!$('quiz').hidden||paused())return;const c=curCtx;lastAct=performance.now();
 if(c&&LOCALK[c.k]){if(c.k==='twup'){openTowUp(c.o);return}if(c.k==='lot'){openLotM();return}if(c.k==='pairo'){CAMPL.pairReopen();return}if(c.k==='photo'){openPhoto();return}if(c.k==='sign'){if(V&&V.br)CAMPW.speak(D.plateLine(V.br.need))}else if(c.k==='info')toast(c.m);else if(c.k==='say'){toast(c.m);if(c.seq)c.seq.forEach((w,i)=>setTimeout(()=>CAMPW.speak(w),i*800));else CAMPW.speak(c.s)}else if(c.k==='sled'||c.k==='cart'){const o=ROLE==='guest'?local:G&&G.players[myId];if(o&&!myMove){if(c.k==='sled'){o.x=SLED.x;o.y=SLOPE.y0;startMove({k:'sled'})}else{const pth=mcPath(c.d,c.back);o.x=pth[0].x;o.y=pth[0].y;startMove({k:'cart',p:pth,i:0,s:0});CAMPW.speak(c.back?'Camp!':MCE[c.d].w+'!')}}}else openPanel(c.k);return}
 if(ROLE==='guest'){link&&link.send({t:'act'})}else if(G)act(myId)}
/* 🗡️ 무기 도감: 만든·열린 무기와 함정을 그림과 영어 이름으로. 누르면 읽어 줘요(돈·뽑기 없음) */
const ARME={w_arrow:'arrow tower',w_water:'water tower',w_song:'song tower',w_light:'light tower',flashlight:'flashlight',sword:'sword',boom:'boomerang',hammer:'bat',water:'water gun',star:'magic wand',pop:'flower',honey:'honey',ice:'ice',wind:'pinwheel',bell:'bell'};
function openArmory(){if(!V||!$('quiz').hidden||paused())return;const open=wpOpen(V);
 const row=(k,e,n,ok,why)=>`<button type="button" class="arm${ok?'':' no'}" data-en="${esc(ARME[k])}"><span class="ae">${ok?e:'🔒'}</span><b>${n}</b><span class="en">${esc(ARME[k])}</span><small>${ok?'✓':esc(why)}</small></button>`;
 $('armList').innerHTML='<h3>들고 쓰는 무기</h3><div class="arms">'+WEAP.map(w=>row(w[0],w[1],w[2],open.includes(w[0]),w[3])).join('')+'</div><h3>동물 친구 탑 (🔨 만들기)</h3><div class="arms">'+Object.keys(TOWERS).map(k=>row('w_'+k,TOWERS[k].e,TOWERS[k].n,V.saved.includes(TOWERS[k].fr),FR(TOWERS[k].fr)[1]+' 구하기')).join('')+'</div><h3>빛</h3><div class="arms">'+row('flashlight','🔦','손전등',FL_ON(V.night),'2번째 밤')+'</div><h3>함정 (🔨 만들기)</h3><div class="arms">'+Object.keys(TRAPS).map(k=>row(k,TRAPS[k].e,TRAPS[k].n,true,'')).join('')+'</div>';
 $('armList').querySelectorAll('.arm').forEach(b=>b.onclick=()=>{if(!b.classList.contains('no'))CAMPW.speak(b.dataset.en)});$('armory').hidden=false}
/* 🃏 아침 강화 카드 창: 고르는 사람만 누를 수 있고, 친구는 같은 카드를 보며 기다려요. 누르면 영어로 읽어 줘요 */
let upKey='';
function upSync(me){const c=V.uc,el=$('upM');const show=!!c&&c.o.length&&!V.pz&&V.ph==='day';if(!show){if(!el.hidden){el.hidden=true;upKey=''}return}
 const mine=c.pid===myId||!V.players[c.pid]||!V.players[c.pid].on;const key=c.o.join(',')+'|'+c.pid+'|'+mine;if(key===upKey&&!el.hidden)return;upKey=key;
 const who=V.players[c.pid];$('upW').textContent=mine?'하나를 골라요! 이번 판 동안 계속 가요':`${who?(CHARS.find(c=>c[0]===who.char)||[0,'친구'])[1]:'친구'}가 골라요. 같이 보고 말해 줘요`;
 $('upList').innerHTML=c.o.map(k=>{const C0=UPS[k],lv=(V.up[k]|0)+1;return `<button type="button" class="arm upc${mine?'':' no'}" data-k="${k}"><span class="ae">${C0.e}</span><b>${esc(C0.ko)}</b><span class="en">${esc(C0.en)}</span><small>${C0.m>1?lv+'/'+C0.m+'단계':''}</small></button>`}).join('');
 $('upList').querySelectorAll('.upc').forEach(b=>b.onclick=()=>{const k=b.dataset.k;try{CAMPW.speak(UPS[k].en)}catch(e){}if(!mine)return;b.classList.add('picked');toHost({t:'up',k})});
 el.hidden=false;setTimeout(()=>{try{CAMPW.speak(mine?'Pick one!':'Wait for your friend.')}catch(e){}},300)}
function upPillText(){const ks=Object.keys((V&&V.up)||{});return ks.map(k=>UPS[k].e+(V.up[k]>1?V.up[k]:'')).join('')}
/* 🗼 탑 키우기 창: 두 갈래 중 하나(영어 문제 1개, 🪵3 🪨3) */
function openTowUp(t){if(!V||paused())return;const T=TOWERS[t.k];$('towT').textContent=`${T.e} ${T.n} 키우기 (🪵3 🪨3)`;
 $('towList').innerHTML=['A','B'].map(b=>`<button type="button" class="arm upc" data-b="${b}"><span class="ae">${T[b][1]}</span><b>${esc(T[b][0])}</b><small>둘 중 하나만 골라요</small></button>`).join('');
 $('towList').querySelectorAll('.upc').forEach(b=>b.onclick=()=>{$('towM').hidden=true;toHost({t:'twup',id:t.id,b:b.dataset.b})});$('towM').hidden=false;try{CAMPW.speak(T.en)}catch(e){}}
/* 🦘🛷🚃 내 화면에서 움직여요(손님도 바로), 방장에는 mv 로 알려요(그리기·점프 중 안 다침) */
function startMove(m){myMove={...m,t:0};toHost({t:'mv',k:m.k})}
function endMove(){myMove=null;toHost({t:'mv',k:''})}
function padCheck(o){if(padCd>0||myMove)return;const P0=PADS.find(q=>Math.hypot(q.x-o.x,q.y-o.y)<34);if(!P0)return;padCd=1.2;
 startMove({k:'jump',x0:o.x,y0:o.y,x1:Math.max(40,Math.min(W-40,P0.x+Math.cos(P0.a)*PAD_D)),y1:Math.max(70,Math.min(H-30,P0.y+Math.sin(P0.a)*PAD_D))});try{sfx('up')}catch(e){}}
function moveStep(o,dt,mx){const M=myMove;M.t+=dt;o.vx=o.vy=0;
 if(M.k==='jump'){const f=Math.min(1,M.t/PAD_T);o.x=M.x0+(M.x1-M.x0)*f;o.y=M.y0+(M.y1-M.y0)*f;if(M.x1!==M.x0)o.face=M.x1<M.x0?-1:1;if(f>=1)endMove()}
 else if(M.k==='sled'){o.y+=380*dt;o.x=Math.max(SLOPE.x0+20,Math.min(SLOPE.x1-20,o.x+mx*280*dt));if(mx)o.face=mx<0?-1:1;if(o.y>=SLOPE.y1){o.y=SLOPE.y1+40;endMove()}}
 else if(M.k==='cart'){let st=480*dt;while(st>0&&M.i<M.p.length-1){const a=M.p[M.i],b=M.p[M.i+1],r=Math.hypot(b.x-a.x,b.y-a.y)-M.s;if(st<r){M.s+=st;st=0}else{st-=r;M.i++;M.s=0}}
  if(M.i>=M.p.length-1){const e=M.p[M.p.length-1];o.x=e.x;o.y=e.y+60;endMove();return}const a=M.p[M.i],b=M.p[M.i+1],L=Math.hypot(b.x-a.x,b.y-a.y)||1;o.x=a.x+(b.x-a.x)*M.s/L;o.y=a.y+(b.y-a.y)*M.s/L;o.face=b.x<a.x?-1:1}}
function doRoll(){if(!$('quiz').hidden||paused()||myRoll.cd>0||!V)return;const me=V.players[myId];if(!me||me.down||me.quiz||V.ph==='win')return;
 const o=ROLE==='guest'?local:G&&G.players[myId];if(!o)return;const sp=Math.hypot(o.vx||0,o.vy||0);myRoll.a=sp>25?Math.atan2(o.vy,o.vx):(me.face<0?Math.PI:0);myRoll.t=ROLL_T;myRoll.cd=ROLL_CD;toHost({t:'roll'});try{sfx('pop')}catch(e){}}
function doSup(){if(!$('quiz').hidden||paused()||$('supB').hidden)return;toHost({t:'sup'})}
function doRide(){if(!$('quiz').hidden||paused()||$('rideB').hidden)return;toHost({t:'ride'})}
/* 📸 사진관: 내 화면에서만 그리고 저장(친구 화면은 그대로) */
let ph={st:[],cap:0};
function rrPath(x,X0,Y0,w,h,r){x.beginPath();x.moveTo(X0+r,Y0);x.arcTo(X0+w,Y0,X0+w,Y0+h,r);x.arcTo(X0+w,Y0+h,X0,Y0+h,r);x.arcTo(X0,Y0+h,X0,Y0,r);x.arcTo(X0,Y0,X0+w,Y0,r);x.closePath()}
function phDraw(){const c=$('phC');const x=c&&c.getContext&&c.getContext('2d');if(!x)return;const w=640,h=400;const night=!!V&&V.ph!=='day';
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,night?'#2b3a78':'#9fdcff');g.addColorStop(.6,night?'#4a5aa8':'#e6f7ff');g.addColorStop(.61,'#8fd16f');g.addColorStop(1,'#6fb85a');x.fillStyle=g;x.fillRect(0,0,w,h);
 const E=(e,X0,Y0,sz)=>{x.font=`${sz|0}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(e,X0,Y0)};
 E(night?'🌙':'☀️',570,56,52);E('🌲',62,206,92);E('🌲',590,214,80);E('⛺',150,250,70);E('🔥',492,300,56);
 const ps=(V&&V.players||[]).filter(p=>p&&p.on);const n=Math.max(1,ps.length);
 ps.forEach((p,i)=>{const img=SPR[p.char],X0=w/2+(i-(n-1)/2)*180,hh=230,ww=hh*160/190;if(p.rideE)E(p.rideE,X0+54,h-60,64);if(img)x.drawImage(img,X0-ww/2,h-36-hh,ww,hh);const LK=p.look||{};if(LK.back)E(CAMPL.lookItem('back',LK.back)[1],X0-ww*.42,h-36-hh*.5,56);if(LK.hat)E(CAMPL.lookItem('hat',LK.hat)[1],X0,h-36-hh+14,LK.hat==='flower'||LK.hat==='bow'?50:70)});
 ph.st.forEach(o=>E(o.e,o.x,o.y,o.s));
 const t=PH_CAP[ph.cap]||PH_CAP[0];x.font='bold 34px "Baloo 2",Jua,sans-serif';const tw=x.measureText(t).width||300;x.fillStyle='rgba(255,255,255,.92)';rrPath(x,w/2-tw/2-22,h-72,tw+44,54,18);x.fill();
 x.fillStyle='#1f2a5a';x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h-45);
 x.font='16px Jua,sans-serif';x.fillStyle='rgba(31,42,90,.75)';x.textAlign='right';x.fillText(`루루 캠프 · ${V?V.night:1}번째 밤`,w-14,22)}
function openPhoto(){if(!V||!$('quiz').hidden||paused())return;ph={st:[],cap:0};
 $('phSt').innerHTML=PH_ST.map(e=>`<button type="button" data-e="${e}">${e}</button>`).join('');
 $('phCap').innerHTML=PH_CAP.map((t,i)=>`<button type="button" class="cap en${i?'':' on'}" data-i="${i}">${esc(t)}</button>`).join('');
 $('phSt').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(ph.st.length>=8)ph.st.shift();ph.st.push({e:b.dataset.e,x:50+Math.random()*540,y:40+Math.random()*230,s:34+Math.random()*22});phDraw()});
 $('phCap').querySelectorAll('button').forEach(b=>b.onclick=()=>{ph.cap=+b.dataset.i;$('phCap').querySelectorAll('button').forEach(o=>o.classList.toggle('on',o===b));try{CAMPW.speak(PH_CAP[ph.cap])}catch(e){}phDraw()});
 phDraw();$('photoM').hidden=false;try{CAMPW.speak('Say cheese!')}catch(e){}}
function phSave(){const c=$('phC');phDraw();const done=()=>{stkAdd(['photo'],true);try{CAMPW.speak('Cheese!')}catch(e){}};
 try{c.toBlob(b=>{if(!b){toast('사진을 저장하지 못했어요');return}const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='lulu-camp-'+new Date().toISOString().slice(0,10)+'-'+Date.now()%100000+'.png';document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},2000);toast('📸 사진을 저장했어요! (다운로드 폴더)');done()},'image/png')}catch(e){toast('이 기기에서는 사진 저장이 안 돼요');done()}}
/* 🏅 스티커북 */
function openStk(){if(!$('quiz').hidden)return;const have=new Set(stkLoad());
 $('stkList').innerHTML=STK.map(S0=>have.has(S0[0])?`<div class="stk on"><span>${S0[1]}</span><b>${S0[2]}</b></div>`:`<div class="stk"><span>❔</span><b>${S0[2]}</b></div>`).join('');
 $('stkT').textContent=`🏅 스티커북 ${have.size}/${STK.length}`;$('stkM').hidden=false}
function doFl(){if(!$('quiz').hidden||paused()||$('flB').hidden)return;const me=V&&V.players[myId];try{CAMPW.speak(me&&me.fl?'light off':'light on')}catch(e){}toHost({t:'fl'})}
function doWp(){if(!$('quiz').hidden||paused()||$('wpB').hidden)return;toHost({t:'wp'})}
function doCare(){if(!$('quiz').hidden||paused()||$('careB').hidden)return;toHost({t:'care'})}
/* ---------- 8탄 내 화면 창: 📚 책장 · 📖 그림책 · 📔 일기 · 👕 옷장 · 🧱 블록 · 😊 인사·춤 · 🎤 마법 ---------- */
let nightSeen=new Set(),seenPrev=[];
function dyGet(){const o=LS.get(DYKEY,{});return o&&typeof o==='object'?o:{}}
function canDiary(){if(!V||V.ph!=='day'||V.night<2)return false;const o=dyGet();return !(o.d===today()&&o.n===V.night)}
function shot(){try{const c=document.createElement('canvas');c.width=240;c.height=Math.max(100,Math.round(240*VH/Math.max(1,VW)));const x=c.getContext('2d');x.drawImage(cv,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.6)}catch(e){return ''}}
const busy=()=>!V||!$('quiz').hidden||paused();
function libCtx(){return {ch:CHAP(V.night),canDiary:canDiary(),openStory:ch=>openStoryM(ch),openDiary:()=>openDiaryM(),openLook:()=>openLookM()}}
function openLib(){if(busy())return;$('craft').hidden=true;CAMPD.close();CAMPL.openLib(libCtx())}
function openStoryM(ch){if(busy())return;CAMPL.openStory({ch,choice:((V.x||{}).BKS||{})[ch]||'',pick:c=>toHost({t:'book',ch,c}),done:()=>stkAdd(['book'],true)})}
function openDiaryM(){if(busy())return;CAMPL.openDiary({seen:seenPrev,night:V.night-1,canWrite:canDiary(),shot,saved:()=>{LS.set(DYKEY,{d:today(),n:V.night});stkAdd(['diary'],true);toHost({t:'diary'})}})}
function openLookM(){if(busy())return;CAMPL.openLook({stk:stkLoad().length,set:L=>{ME.look=CAMPL.lookStr(L);toHost({t:'look',s:ME.look})}})}
function openLotM(){if(busy())return;CAMPL.openLot({bb:()=>((V&&V.x)||{}).BB||'',inv:()=>V&&V.inv,put:(i,v)=>toHost({t:'bd',i,v})})}
function doEmo(){if(busy()||$('emoB').hidden)return;CAMPL.emoMenu(k=>toHost({t:'emo',k}))}
function doSpell(){if(busy()||$('spellB').hidden)return;const me=V.players[myId];if(me&&me.spc>0){toast(`🎤 ${me.spc}초 뒤에 또 걸 수 있어요`);return}toHost({t:'spellq'})}
let bksSeen='';
function nineHud(me){const X=V.x||{},ph=V.ph,cl=X.CL9|0||1;
 {const el=$('clP');if(el){const h=`${CL_EM[cl]} ${cl}`;if(el.dataset.h!==h){el.dataset.h=h;el.textContent=h}el.hidden=ph==='win'||!(V.night>=2||(V.fw||[]).some(w=>w.lv))}}
 {const el=$('bpP'),bp=X.BP9;if(el){if(bp&&ph==='day'){const h=ME.level==='easy'?`📐 <span class="en">${esc(bp[4])}</span>`:'📐 🔊 듣기';if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}el.dataset.say=bp[4];el.hidden=false}else{el.hidden=true;el.dataset.say=''}}}
 {const b=$('tdB');if(b)b.hidden=!(me&&me.up&&ph!=='win')}}
function eightHud(me,p){const X=V.x||{},ph=V.ph;nineHud(me);
 if(ph==='night'||ph==='fail')V.mons.forEach(m=>nightSeen.add(m.k));else if(nightSeen.size){seenPrev=[...nightSeen];nightSeen.clear()}
 {const b=$('emoB');if(b)b.hidden=!(me&&!me.down&&ph!=='win')}
 {const b=$('spellB');if(b){const show=!!me&&ph==='night'&&V.night>=2&&!me.down;b.hidden=!show;if(show){const c=me.spc|0,t=c>0?c+'초':'마법';if(b.dataset.t!==t){b.dataset.t=t;b.querySelector('b').textContent=t}b.classList.toggle('cd',c>0)}}}
 {const el=$('hkP'),HK=X.HK;if(el){if(HK&&!HK[3]&&ph==='day'&&HSPOT[HK[0]]){const line=CAMPL.hideLine(HSPOT[HK[0]][0],HK[1]);const h=ME.level==='easy'?`🙈 ${HK[2]} <span class="en">${esc(line)}</span>`:`🙈 ${HK[2]} 🔊 듣기`;if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h;el.dataset.say=line}el.hidden=false}else{el.hidden=true;el.dataset.say=''}}}
 {const el=$('dyP');if(el)el.hidden=!canDiary()}
 {const k=JSON.stringify(X.BKS||{});if(k!==bksSeen){bksSeen=k;const B=X.BKS||{};[1,2,3].forEach(ch=>{if(B[ch])CAMPL.storySync(ch,B[ch])})}}
 CAMPL.lotSync();CAMPL.pairSync(V,myId,toHost)}
function loadEnd(){const s=LS.get(ENDKEY,null);return s&&s.v===1&&s.en&&Number.isInteger(s.night)?mapMig(s):null}
function openPanel(k){if(!V||!$('quiz').hidden||paused())return;$('craft').hidden=true;$('sigM').hidden=true;CAMPD.open(k,{...V,x:W0.X||{}},toHost)}
function openSig(){if(!V||!$('quiz').hidden||paused())return;CAMPD.sigMenu(k=>toHost({t:'sig',k}))}
/* 만들기 창 묶음: [이름, 그림, 고르는 규칙]. 어디에도 안 맞는 것은 캠프 줄로 */
const CRG=[['지키기','🛡️',r=>['torch','lamp','fence','bigfence','sfence','ammo'].includes(r.id)],['함정','🪤',r=>!!r.trap],['동물 탑','🗼',r=>!!r.tow],
 ['캠프','🏕️',r=>r.id==='zone'||!!r.dec||r.id==='log'||r.id==='juice'],['재료','⚒️',r=>r.id==='plank'||r.id==='brick'||r.id==='bag']];
function openCraft(){if(!$('quiz').hidden||!V||paused())return;const inv=V.inv,me=V.players[myId];
 const card=r=>{const tl=r.tow&&!V.saved.includes(TOWERS[r.tow].fr);const locked=r.lv&&V.fireLv<r.lv||tl;const need=needFor(r,me);const ok=!locked&&Object.keys(need).every(k=>inv[k]>=need[k]);return `<button type="button" class="rc${ok?'':' no'}" data-r="${r.id}"><span class="re">${locked?'🔒':r.e}</span><b>${r.n}</b><small>${tl?`${FR(TOWERS[r.tow].fr)[1]} 를 구하면 열려요`:locked?`모닥불 ${r.lv}단계에 열려요`:craftD(r)}</small><span class="need">${Object.keys(need).map(k=>{const it=INV.find(i=>i[0]===k);return `<i class="${inv[k]>=need[k]?'':'lack'}">${it[1]} ${need[k]}</i>`}).join('')}</span></button>`};
 const seen=new Set(),rows=CRG.map(([n,e,f])=>{const rs=RECIPES.filter(r=>!seen.has(r.id)&&f(r));rs.forEach(r=>seen.add(r.id));return [n,e,rs]});
 const rest=RECIPES.filter(r=>!seen.has(r.id));if(rest.length)rows[3][2].push(...rest);
 $('craftList').innerHTML=rows.filter(g=>g[2].length).map(([n,e,rs])=>`<div class="crg"><div class="crh"><span>${e}</span>${n}</div><div class="rcs">${rs.map(card).join('')}</div></div>`).join('');
 $('craftList').querySelectorAll('.rc').forEach(b=>b.onclick=()=>{$('craft').hidden=true;if(ROLE==='guest')link&&link.send({t:'craft',r:b.dataset.r});else craft(myId,b.dataset.r)});
 $('craft').hidden=false}

/* ================= 그리기 ================= */
const cv=$('cv');const cx=cv.getContext('2d');let S=1,DPR=1,VW=0,VH=0;const dark=document.createElement('canvas');const dx=dark.getContext('2d');
let ground=null;const EC={};let ECn=0;
function resize(){DPR=Math.min(2,devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=VW*DPR|0;cv.height=VH*DPR|0;cv.style.width=VW+'px';cv.style.height=VH+'px';S=Math.min(VW/900,VH/560);dark.width=Math.ceil(VW/2);dark.height=Math.ceil(VH/2);for(const k in EC)delete EC[k];ECn=0}
addEventListener('resize',resize);
function makeGround(){const g=document.createElement('canvas');g.width=W/2;g.height=H/2;const c=g.getContext('2d');c.scale(.5,.5);
 c.fillStyle='#8fd16f';c.fillRect(0,0,W,H);const r=rng(5);
 /* 네 구역 바닥 색(숲·동굴·바닷가·눈밭) */
 ZONES.forEach(Z=>{const [x0,y0,x1,y1]=Z.r;c.fillStyle=Z.c;c.beginPath();c.ellipse((x0+x1)/2,(y0+y1)/2,(x1-x0)*.62,(y1-y0)*.62,0,0,7);c.fill()});
 for(let i=0;i<1100;i++){const bx=r()*W,by=r()*H,z=ZONES.find(Z=>{const [x0,y0,x1,y1]=Z.r;return ((bx-(x0+x1)/2)/((x1-x0)*.62))**2+((by-(y0+y1)/2)/((y1-y0)*.62))**2<1});c.fillStyle=z?(z.k==='forest'?(r()<.5?'#5fa94c':'#78bf63'):z.k==='cave'?'#a8987a':z.k==='beach'?'#e8cf8e':'#dde9f7'):r()<.5?'#86c866':'#9ad979';c.beginPath();c.ellipse(bx,by,20+r()*50,12+r()*24,0,0,7);c.fill()}
 for(let i=0;i<340;i++){c.fillStyle=['#fff','#ffd6e4','#fff2a8','#cfe3ff'][r()*4|0];const x=r()*W,y=r()*H;for(let k=0;k<5;k++){c.beginPath();c.arc(x+Math.cos(k*1.26)*4,y+Math.sin(k*1.26)*4,3,0,7);c.fill()}c.fillStyle='#ffc23a';c.beginPath();c.arc(x,y,2.4,0,7);c.fill()}
 c.fillStyle='#e9d29c';c.beginPath();c.ellipse(CX,CY,210,150,0,0,7);c.fill();c.fillStyle='#f2dfae';c.beginPath();c.ellipse(CX,CY,170,118,0,0,7);c.fill();
 /* 냇가와 징검다리 */
 c.lineCap='round';c.strokeStyle='#5fb7e8';c.lineWidth=74;c.beginPath();c.moveTo(CREEK.x-20,CREEK.y0);c.bezierCurveTo(CREEK.x+40,CREEK.y0+180,CREEK.x-40,CREEK.y1-180,CREEK.x+20,CREEK.y1);c.stroke();
 c.strokeStyle='#8fd3f5';c.lineWidth=40;c.stroke();
 c.fillStyle='#b9b0a0';for(let i=-2;i<=2;i++){c.beginPath();c.ellipse(STONE.x+i*26,STONE.y+(i%2)*6,13,9,0,0,7);c.fill()}
 /* 연못(낚시)과 섬(발판 다리) */
 c.fillStyle='#4fa6d8';c.beginPath();c.ellipse(POND.x,POND.y,100,66,0,0,7);c.fill();c.fillStyle='#8fd3f5';c.beginPath();c.ellipse(POND.x,POND.y,84,52,0,0,7);c.fill();
 c.fillStyle='#5fb7e8';c.beginPath();c.arc(ISLE.x,ISLE.y,ISLE.r,0,7);c.fill();c.fillStyle='#8fd3f5';c.beginPath();c.arc(ISLE.x,ISLE.y,ISLE.r-14,0,7);c.fill();
 c.fillStyle='#e9d29c';c.beginPath();c.arc(ISLE.x,ISLE.y,ISLE.land,0,7);c.fill();c.fillStyle='#9ad979';c.beginPath();c.arc(ISLE.x,ISLE.y,ISLE.land-12,0,7);c.fill();
 /* 🛶 비밀 섬 바다 */
 c.fillStyle='#4fa6d8';c.beginPath();c.arc(ISL2.x,ISL2.y,SEA_R,0,7);c.fill();c.fillStyle='#7cc6ee';c.beginPath();c.arc(ISL2.x,ISL2.y,SEA_R-18,0,7);c.fill();
 for(let i=0;i<26;i++){const a=r()*6.28,d=ISL2.r+20+r()*(SEA_R-ISL2.r-40);c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=3;c.beginPath();c.arc(ISL2.x+Math.cos(a)*d,ISL2.y+Math.sin(a)*d,10,3.6,5.8);c.stroke()}
 c.fillStyle='#e9d29c';c.beginPath();c.arc(ISL2.x,ISL2.y,ISL2.r,0,7);c.fill();c.fillStyle='#9ad979';c.beginPath();c.arc(ISL2.x,ISL2.y,ISL2.r-26,0,7);c.fill();
 /* 7탄 셋째 묶음: 꽃 정원 바닥·울타리, 썰매 언덕, 수레 철길 */
 c.fillStyle='#d7f0c2';c.fillRect(GDN.x0,GDN.y0,GDN.x1-GDN.x0,GDN.y1-GDN.y0);for(let i=0;i<70;i++){c.fillStyle=['#ff9ec0','#fff2a8','#cdb4ff','#ffffff'][r()*4|0];const fx=GDN.x0+20+r()*(GDN.x1-GDN.x0-40),fy=GDN.y0+20+r()*(GDN.y1-GDN.y0-40);for(let k=0;k<5;k++){c.beginPath();c.arc(fx+Math.cos(k*1.26)*5,fy+Math.sin(k*1.26)*5,4,0,7);c.fill()}}
 c.strokeStyle='#3f8f3a';c.lineWidth=26;c.lineJoin='round';c.beginPath();c.moveTo(GATE.x-75,GDN.y0);c.lineTo(GDN.x0,GDN.y0);c.lineTo(GDN.x0,GDN.y1);c.lineTo(GDN.x1,GDN.y1);c.lineTo(GDN.x1,GDN.y0);c.lineTo(GATE.x+75,GDN.y0);c.stroke();
 c.fillStyle='#f7fbff';c.fillRect(SLOPE.x0,SLOPE.y0,SLOPE.x1-SLOPE.x0,SLOPE.y1-SLOPE.y0);c.strokeStyle='#cfe2f7';c.lineWidth=6;for(let y=SLOPE.y0+40;y<SLOPE.y1;y+=80){c.beginPath();c.moveTo(SLOPE.x0+30,y);c.lineTo((SLOPE.x0+SLOPE.x1)/2,y+30);c.lineTo(SLOPE.x1-30,y);c.stroke()}
 [0,1].forEach(d=>{const pth=mcPath(d);c.strokeStyle='#8a6a48';c.lineWidth=8;for(const off of [-12,12]){c.beginPath();pth.forEach((q,i)=>{const n=pth[Math.min(i+1,pth.length-1)],m=pth[Math.max(0,i-1)],a=Math.atan2(n.y-m.y,n.x-m.x)+Math.PI/2;const px=q.x+Math.cos(a)*off,py=q.y+Math.sin(a)*off;i?c.lineTo(px,py):c.moveTo(px,py)});c.stroke()}
  c.strokeStyle='#b08a5e';c.lineWidth=6;for(let i=0;i<pth.length-1;i++){const a=pth[i],b=pth[i+1],L=Math.hypot(b.x-a.x,b.y-a.y),an=Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2;for(let t=0;t<L;t+=40){const x=a.x+(b.x-a.x)*t/L,y=a.y+(b.y-a.y)*t/L;c.beginPath();c.moveTo(x+Math.cos(an)*20,y+Math.sin(an)*20);c.lineTo(x-Math.cos(an)*20,y-Math.sin(an)*20);c.stroke()}}});
 /* 8탄 🧱 블록 빈터: 흙 바닥과 옅은 칸 */
 c.fillStyle='#d9bf8a';c.fillRect(BLOT.x0-10,BLOT.y0-10,BLOTW+20,BLOTH+20);c.fillStyle='#e8d3a4';c.fillRect(BLOT.x0,BLOT.y0,BLOTW,BLOTH);c.strokeStyle='rgba(138,106,72,.25)';c.lineWidth=2;
 for(let i=0;i<=CAMPL.BW;i++){c.beginPath();c.moveTo(BLOT.x0+i*CAMPL.BC,BLOT.y0);c.lineTo(BLOT.x0+i*CAMPL.BC,BLOT.y0+BLOTH);c.stroke()}for(let j=0;j<=CAMPL.BH;j++){c.beginPath();c.moveTo(BLOT.x0,BLOT.y0+j*CAMPL.BC);c.lineTo(BLOT.x0+BLOTW,BLOT.y0+j*CAMPL.BC);c.stroke()}
 c.strokeStyle='#5c9c48';c.lineWidth=10;c.strokeRect(5,5,W-10,H-10);ground=g}

function emo(e,size){const k=e+size;if(EC[k])return EC[k];if(++ECn>300){for(const q in EC)delete EC[q];ECn=1}const px=Math.ceil(size*S*DPR*1.3)+4;const c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d');x.font=`${Math.round(size*S*DPR)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(e,px/2,px/2+size*S*DPR*.06);return EC[k]=c}
/* 크기가 조금씩 바뀌는 그림(불꽃 깜빡임 등)도 4px 단위로만 새로 만들고 늘려 그린다: 매 프레임 새 캔버스가 쌓여 느려지던 문제 */
function dEmo(e,x,y,size){const q=Math.max(8,Math.round(size/4)*4);const c=emo(e,q);const w=c.width/(S*DPR)*size/q;cx.drawImage(c,x-w/2,y-w/2,w,w)}
/* 날씨 알갱이: 한 번만 만들어 두고 계속 다시 씀 */
const WP=new Float32Array(240);for(let i=0;i<240;i++)WP[i]=Math.random();
let decoCache=null;
function decoInfo(){if(decoCache)return decoCache;const d=(V&&V.deco)||[];const it=d.map(l=>DECO.find(x=>x[0]===l)).filter(Boolean);
 decoCache={flags:it.filter(x=>x[2]==='flag'),flower:it.filter(x=>x[2]==='flower').map(x=>x[3]),lights:it.filter(x=>x[2]==='lights').map(x=>x[3]),tent:(it.filter(x=>x[2]==='tent').pop()||[0,0,0,'#ff9a5a'])[3]};return decoCache}
let camX=CX,camY=CY,clock=0;
function render(dt){clock+=dt;if(!V)return;
 const me=V.players[myId]||V.players.find(Boolean);const mx=ROLE==='guest'?local.x:me.x,my=ROLE==='guest'?local.y:me.y;
 camX+=(mx-camX)*Math.min(1,dt*8);camY+=(my-40-camY)*Math.min(1,dt*8);
 const hw=VW/2/S,hh=VH/2/S;camX=Math.max(hw-40,Math.min(W-hw+40,camX));camY=Math.max(hh-40,Math.min(H-hh+40,camY));
 cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#5c9c48';cx.fillRect(0,0,cv.width,cv.height);
 cx.setTransform(S*DPR,0,0,S*DPR,(VW/2-camX*S)*DPR,(VH/2-camY*S)*DPR);
 cx.drawImage(ground,0,0,W,H);
 const L=camX-hw-100,R=camX+hw+100,T=camY-hh-100,B=camY+hh+140;const vis=o=>o.x>L&&o.x<R&&o.y>T&&o.y<B;
 const dec=decoInfo();
 if(dec.flower.length)for(let i=0;i<12;i++){const a=i/12*6.283;dEmo(dec.flower[i%dec.flower.length],CX+Math.cos(a)*235,CY+Math.sin(a)*168,22)}
 drawFlat();
 (V.goo||[]).forEach(g=>{if(vis(g)){cx.fillStyle='rgba(150,220,110,.42)';cx.beginPath();cx.ellipse(g.x,g.y,30,11,0,0,7);cx.fill()}});
 (V.traps||[]).forEach(t=>{if(vis(t)&&(t.k==='pop'||t.k==='honey'||t.k==='ice'))drawTrap(t)});
 const items=[];drawExtras(items,vis);drawEight(items,vis);drawNine(items,vis);
 (V.traps||[]).forEach(t=>{if(vis(t)&&(t.k==='wind'||t.k==='bell'))items.push([t.y,()=>drawTrap(t)])});
 drawMissions(items,vis);
 drawNc(items,vis);
 (V.tow||[]).forEach(t=>vis(t)&&items.push([t.y,()=>drawTower(t)]));
 {const tp=(V.x&&V.x.TP)||[];ZONES.forEach((Z,i)=>{const on=tp.includes(Z.k),a=TPS[i],b=TPC[i];if(vis(a))items.push([a.y,()=>drawTp(a,Z,on,true)]);if(vis(b))items.push([b.y,()=>drawTp(b,Z,on,false)])})}
 V.res.forEach(r=>vis(r)&&items.push([r.y,()=>drawRes(r)]));
 V.chests.forEach(c=>vis(c)&&items.push([c.y,()=>drawChest(c)]));
 V.torches.forEach(t=>vis(t)&&items.push([t.y,()=>drawTorch(t)]));
 V.fences.forEach(f=>vis(f)&&items.push([f.y,()=>drawFence(f)]));
 V.saved.forEach((k,i)=>{const t=TENTS[i];if(t)items.push([t[1],()=>drawTent(t[0],t[1],dec.tent,FR(k)[1],i)])});
 dec.flags.forEach((f,i)=>{const fx=CX+(i-(dec.flags.length-1)/2)*120,fy=CY-175;items.push([fy,()=>drawFlag(fx,fy,f[3])])});
 V.eggs.forEach((e,i)=>{const n=NESTS[(V.pets.length+i)%3];items.push([n[1],()=>drawEgg(n,e,i)])});
 if(V.lost&&vis(V.lost))items.push([V.lost.y,()=>{const l=V.lost,b=Math.abs(Math.sin(clock*5))*5;dEmo(FR(l.k)[1],l.x,l.y-22-b,38);dEmo('❗',l.x+18,l.y-62-b,22)}]);
 if(V.ph==='day'&&!V.stoneDone)items.push([STONE.y,()=>dEmo('💎',STONE.x+92,STONE.y-24+Math.sin(clock*4)*3,30)]);
 items.push([CY,drawFire]);
 V.pets.forEach(pt=>{if(pt.rd)return;const q=ROLE==='guest'?smooth('pt'+pt.id,pt):pt;vis(q)&&items.push([q.y,()=>drawPet(q)])});
 V.players.forEach((p,i)=>{if(!p||!p.on)return;let q=p;if(i===myId){if(ROLE==='guest')q={...p,x:local.x,y:local.y,face:local.face}}else q=smooth('p'+i,p);q=walkAnim('p'+i,q,dt);BPOS[i]={x:q.x,y:q.y,a:beamA(p,i)};const qy=q.y;if(p.up)q={...q,y:q.y-44};items.push([qy+1,()=>{drawPlayer(q,i===myId);drawSig(q);if(p.fl){const a=BPOS[i].a;dEmo('🔦',q.x+Math.cos(a)*26,q.y-34+Math.sin(a)*18,22)}}])});
 V.mons.forEach(m=>{const q=ROLE==='guest'?smooth('m'+m.id,m):m;vis(q)&&items.push([q.y,()=>{if(q.k==='ram'&&q.cs===1){cx.save();cx.globalAlpha=.3+.2*Math.sin(clock*20);cx.strokeStyle='#ff3b5c';cx.lineWidth=40;cx.lineCap='round';cx.beginPath();cx.moveTo(q.x,q.y-10);cx.lineTo(q.x+Math.cos(q.ca)*RAM_D,q.y-10+Math.sin(q.ca)*RAM_D);cx.stroke();cx.restore()}
  drawMon(q);if(q.el){const d=MON[q.k];dEmo('👑',q.x,q.y-d.r*2.6-(d.fly?34:0)+Math.sin(clock*5+q.id)*2,Math.max(22,d.r*1.15))}
  if(q.k==='ram'){if(q.cs===1)dEmo('❗',q.x,q.y-MON.ram.r*2.9+Math.sin(clock*18)*3,34);else if(q.cs===3)dEmo('💫',q.x+Math.sin(clock*6)*8,q.y-MON.ram.r*2.6,26)}}])});
 items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
 if(dec.lights.length){for(let i=0;i<15;i++){const t=i/14,x=CX-230+t*460,y=CY-205+Math.sin(t*3.1416)*40;cx.globalAlpha=.6+.4*Math.sin(clock*4+i);cx.fillStyle=dec.lights[i%dec.lights.length];cx.beginPath();cx.arc(x,y,6,0,7);cx.fill()}cx.globalAlpha=1}
 /* 몬스터가 올 쪽 표시(낮 끝 무렵) */
 if(V.ph==='day'&&V.t<25)V.sides.forEach(s=>{const p=SIDEP[s];if(p){
  /* 3탄 준비 시간: 몬스터가 올 길을 점선으로(여기에 함정을 심어요) */
  cx.save();cx.setLineDash([14,14]);cx.lineDashOffset=-clock*40;cx.strokeStyle='rgba(255,79,123,.75)';cx.lineWidth=6;cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(CX+(p[0]-CX)*.2,CY+(p[1]-CY)*.2);cx.stroke();cx.restore();
  const b=Math.sin(clock*6)*4;dEmo('⚠️',p[0],p[1]-20+b,40);dEmo('🐾',p[0],p[1]+22,26)}});
 drawOver(hw,hh);drawMate(hw,hh);
 /* 화살·물총: 손님 화면은 받은 뒤 지난 시간만큼 날아간 자리에 그려요(1초에 12번만 받아서 툭툭 끊겨 보이던 것). 한 번에 모아 그려요 */
 {const ag=ROLE==='guest'&&V._t0?Math.min(.15,(performance.now()-V._t0)/1000):0;
  cx.strokeStyle='#8a5a2b';cx.lineWidth=4;cx.lineCap='round';cx.beginPath();let n=0;for(const a of V.arrows){if(a.w)continue;const x=a.x+a.vx*ag,y=a.y+a.vy*ag,d=Math.hypot(a.vx,a.vy)||1;cx.moveTo(x-a.vx/d*18,y-a.vy/d*18);cx.lineTo(x,y);n++}if(n)cx.stroke();
  cx.fillStyle='#5ab0f0';cx.beginPath();n=0;for(const a of V.arrows){if(!a.w)continue;const x=a.x+a.vx*ag,y=a.y+a.vy*ag;cx.moveTo(x+7,y);cx.arc(x,y,7,0,7);n++}if(n)cx.fill()}
 (V.booms||[]).forEach(b=>{const q=ROLE==='guest'&&b.id?smooth('bo'+b.id,b):b;cx.save();cx.translate(q.x,q.y);cx.rotate(clock*18);dEmo('🪃',0,0,34);cx.restore()});
 // 밤 어둡게
 let night=0;if(V.ph==='night'||V.ph==='fail')night=V.nc==='fog'?.92:.74;else if(V.ph==='day'&&V.t<15)night=.74*(1-V.t/15)*.8;else if(V.ph==='dawn')night=.3;
 if(night>0){dx.setTransform(1,0,0,1,0,0);dx.globalCompositeOperation='source-over';dx.clearRect(0,0,dark.width,dark.height);dx.fillStyle=`rgba(14,20,60,${night})`;dx.fillRect(0,0,dark.width,dark.height);
  dx.globalCompositeOperation='destination-out';const sx=x=>(x-camX)*S/2+dark.width/2,sy=y=>(y-camY)*S/2+dark.height/2;
  const hole=(x,y,r)=>{const g=dx.createRadialGradient(sx(x),sy(y),0,sx(x),sy(y),r*S/2);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.6,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');dx.fillStyle=g;dx.beginPath();dx.arc(sx(x),sy(y),r*S/2,0,7);dx.fill()};
  hole(CX,CY-10,fireR(V.fireLv,V.saved.includes('owl'),(V.x||{}).ZL,((V.x||{}).BKS||{})[3]==='a')+Math.sin(clock*9)*6);V.torches.forEach(t=>{if(!t.out)hole(t.x,t.y-30,(t.l?230:torR(t.lv,V.up&&V.up.torch)+40)+Math.sin(clock*11+t.x)*5)});
  V.mons.forEach(m=>{if(MON[m.k]&&MON[m.k].shiny)hole(m.x,m.y-20,150)});(V.drops||[]).forEach(d=>hole(d.x,d.y-20,95));(V.balls||[]).forEach(b=>hole(b.x,b.y-30,110));
  {const L=(V.x||{}).LH;if(L&&L[0]>0){const lv=L[0],R0=lhR(lv)*S/2,X0=sx(LHO.x),Y0=sy(LHO.y);hole(LH.x,LH.y-60,130);lhAngs(lhA(lv),lv).forEach(a=>{const g=dx.createRadialGradient(X0,Y0,0,X0,Y0,R0);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.8,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');dx.fillStyle=g;dx.beginPath();dx.moveTo(X0,Y0);dx.arc(X0,Y0,R0,a-LH_A,a+LH_A);dx.closePath();dx.fill()})}}
  {const X=V.x||{};if(X.FXP&&!X.FXP[0])hole(FIXP.x,FIXP.y-60,FIXR);const bb=String(X.BB||'');for(let i=0;i<bb.length;i++)if(bb[i]==='l')hole(BLOT.x0+(i%CAMPL.BW)*CAMPL.BC+15,BLOT.y0+(i/CAMPL.BW|0)*CAMPL.BC,90)}
  V.players.forEach(p=>p&&p.on&&hole(p.x,p.y-30,(p.up?340:p.role==='light'?180:120)*(V.nc==='fog'?.75:1)));{const wt=(V.x||{}).WT||[];wt.forEach((o,t)=>{if(o){const q=fwPos(FW_TOWI[t],1);hole(q.x,q.y-90,150)}})}
  (V.tow||[]).forEach(t=>{hole(t.x,t.y-70,110);if(t.k==='light'&&t.on){const X0=sx(t.x),Y0=sy(t.y-60),R0=towR(t)*S/2,g=dx.createRadialGradient(X0,Y0,0,X0,Y0,R0);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');dx.fillStyle=g;dx.beginPath();dx.moveTo(X0,Y0);dx.arc(X0,Y0,R0,t.a-BEAM_A,t.a+BEAM_A);dx.closePath();dx.fill()}});
  V.players.forEach((p,i)=>{const b=BPOS[i];if(!p||!p.on||!p.fl||!b)return;const X0=sx(b.x),Y0=sy(b.y-30),R0=BEAM_R*S/2,g=dx.createRadialGradient(X0,Y0,0,X0,Y0,R0);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.75,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');dx.fillStyle=g;dx.beginPath();dx.moveTo(X0,Y0);dx.arc(X0,Y0,R0,b.a-BEAM_A,b.a+BEAM_A);dx.closePath();dx.fill()});V.pets.forEach(pt=>pt.stage>=2&&hole(pt.x,pt.y-20,110));
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(dark,0,0,cv.width,cv.height);cx.setTransform(S*DPR,0,0,S*DPR,(VW/2-camX*S)*DPR,(VH/2-camY*S)*DPR);
  /* 손전등 따뜻한 빛 + 어둠 속에서도 보이는 그림자 눈 */
  {const L=(V.x||{}).LH;if(L&&L[0]>0){const lv=L[0],R0=lhR(lv);lhAngs(lhA(lv),lv).forEach(a=>{const g=cx.createRadialGradient(LHO.x,LHO.y,0,LHO.x,LHO.y,R0);g.addColorStop(0,'rgba(255,240,160,.38)');g.addColorStop(1,'rgba(255,240,160,0)');cx.fillStyle=g;cx.beginPath();cx.moveTo(LHO.x,LHO.y);cx.arc(LHO.x,LHO.y,R0,a-LH_A,a+LH_A);cx.closePath();cx.fill()})}}
  V.players.forEach((p,i)=>{const b=BPOS[i];if(!p||!p.on||!p.fl||!b)return;const g=cx.createRadialGradient(b.x,b.y-30,0,b.x,b.y-30,BEAM_R);g.addColorStop(0,'rgba(255,240,160,.32)');g.addColorStop(1,'rgba(255,240,160,0)');cx.fillStyle=g;cx.beginPath();cx.moveTo(b.x,b.y-30);cx.arc(b.x,b.y-30,BEAM_R,b.a-BEAM_A,b.a+BEAM_A);cx.closePath();cx.fill()});
  SHPOS.forEach(o=>{cx.save();cx.translate(o.x,o.y);cx.globalAlpha=.9;drawShadeFace(o.r,o.lt,true);cx.restore()});cx.globalAlpha=1}
 drawFireflies();
 SHPOS=[];
 // 효과
 FX=FX.filter(f=>(f.t+=dt)<(f.k==='pop'?1.3:f.k==='dmg'?.8:f.k==='star'?.7:f.k==='chest'?1.6:.5));
 FX.forEach(f=>{if(f.k==='pop'){cx.globalAlpha=Math.max(0,1-f.t/1.3);cx.font='bold 22px Jua,sans-serif';cx.textAlign='center';cx.lineWidth=5;cx.strokeStyle='rgba(31,42,90,.85)';cx.strokeText(f.s,f.x,f.y-f.t*40);cx.fillStyle='#fff';cx.fillText(f.s,f.x,f.y-f.t*40);cx.globalAlpha=1}
  else if(f.k==='poof'){cx.globalAlpha=1-f.t/.5;cx.fillStyle='#fff';for(let i=0;i<6;i++){const a=i*1.05;cx.beginPath();cx.arc(f.x+Math.cos(a)*f.t*90,f.y-20+Math.sin(a)*f.t*90,10*(1-f.t),0,7);cx.fill()}cx.globalAlpha=1}
  else if(f.k==='swing'){cx.globalAlpha=1-f.t/.5;cx.strokeStyle=f.b?'#ffe066':'#fff';cx.lineWidth=f.b?10:6;cx.beginPath();cx.arc(f.x,f.y,f.b?92:70,f.f>0?-1.2:2.0,f.f>0?1.2:4.4);cx.stroke();cx.globalAlpha=1}
  else if(f.k==='dmg'){cx.globalAlpha=Math.max(0,1-f.t/.8);label(f.s,f.x,f.y-f.t*50,f.b?26:20,f.b?'#ffe066':'#ffd0dc');cx.globalAlpha=1}
  else if(f.k==='chest'){const sp=f.t<.8,ic=sp?Object.values(PWS)[Math.floor(f.t*14)%4][0]:f.s;cx.globalAlpha=Math.max(0,Math.min(1,(1.6-f.t)/.4));dEmo('🎁',f.x,f.y-30,40);dEmo(ic,f.x,f.y-92-(sp?0:Math.min(18,(f.t-.8)*60)),sp?40:58);cx.globalAlpha=1}
  else if(f.k==='star'){const r=40+f.t*400;cx.globalAlpha=Math.max(0,1-f.t/.7);cx.strokeStyle='#ffe066';cx.lineWidth=12;cx.beginPath();cx.arc(f.x,f.y,r,0,7);cx.stroke();for(let i=0;i<8;i++){const a=i*.785+f.t*3;dEmo('⭐',f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,30)}cx.globalAlpha=1}});
 drawWeather();
}
/* ---------- 2탄 그리기 ---------- */
function rrect(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function label(s,x,y,sz,col){cx.font=`bold ${sz||15}px "Baloo 2",Jua,sans-serif`;cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(31,42,90,.75)';cx.strokeText(s,x,y);cx.fillStyle=col||'#fff';cx.fillText(s,x,y)}
function shadow(x,y,rx){cx.fillStyle='rgba(0,0,0,.14)';cx.beginPath();cx.ellipse(x,y,rx,rx*.3,0,0,7);cx.fill()}
/* 바닥에 붙은 것(발판·다리): 다른 것보다 먼저 */
function drawFlat(){const br=V.br;
 PADS.forEach(o=>{cx.fillStyle='#ff9f43';cx.beginPath();cx.ellipse(o.x,o.y,34,15,0,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=3;cx.stroke();cx.fillStyle='#fff';cx.beginPath();cx.moveTo(o.x+Math.cos(o.a)*26,o.y+Math.sin(o.a)*11);cx.lineTo(o.x+Math.cos(o.a+2.4)*14,o.y+Math.sin(o.a+2.4)*7);cx.lineTo(o.x+Math.cos(o.a-2.4)*14,o.y+Math.sin(o.a-2.4)*7);cx.fill()});
 {const X=V.x||{},gk=X.GK||[0];if(gk[0]>=2){MUS.forEach((o,i)=>{cx.fillStyle='rgba(31,42,90,.25)';cx.beginPath();cx.ellipse(o.x,o.y+4,36,15,0,0,7);cx.fill();cx.fillStyle=o.col;cx.beginPath();cx.ellipse(o.x,o.y,34,14,0,0,7);cx.fill();cx.fillStyle='#fff';cx.font='bold 14px sans-serif';cx.textAlign='center';cx.fillText(['도','레','미','파','솔'][i],o.x,o.y+5)});
  BPP.forEach((q,i)=>{const on=(V.bq||[])[i+1];cx.fillStyle=on?'#69db7c':'#c9cde0';rrect(q.x-28,q.y-12,56,24,8);cx.fill();cx.strokeStyle=on?'#2f9e44':'#8a90a8';cx.lineWidth=3;cx.stroke()})}}
 if(br){for(const c in PLATES){const pl=PLATES[c],on=br.pr.includes(c);cx.fillStyle='rgba(31,42,90,.3)';cx.beginPath();cx.ellipse(pl.x,pl.y+3,32,14,0,0,7);cx.fill();
   cx.fillStyle=D.PCOL[c];cx.globalAlpha=on?1:.8;cx.beginPath();cx.ellipse(pl.x,pl.y-(on?0:5),30,13,0,0,7);cx.fill();cx.globalAlpha=1;if(on){cx.strokeStyle='#fff';cx.lineWidth=3;cx.stroke()}}
  if(br.open){cx.fillStyle='#a8743f';const x0=ISLE.x-ISLE.r-14,x1=ISLE.x-ISLE.land+8;cx.fillRect(x0,ISLE.y-22,x1-x0,44);cx.strokeStyle='#7a5128';cx.lineWidth=3;for(let x=x0;x<x1;x+=14){cx.beginPath();cx.moveTo(x,ISLE.y-22);cx.lineTo(x,ISLE.y+22);cx.stroke()}}}
 const X=V.x||{};
 (X.GD||[]).forEach((g,i)=>{const P=PLOTS[i];cx.fillStyle=g.s>=2?'#6b4a2b':'#9a744a';cx.beginPath();cx.ellipse(P.x,P.y,34,16,0,0,7);cx.fill();cx.strokeStyle='#5a3d22';cx.lineWidth=2;cx.stroke()})}
function drawHouse(h,s){const x=s.x,y=s.y;shadow(x,y,62);cx.fillStyle='#f6e2b3';cx.fillRect(x-48,y-62,96,62);cx.strokeStyle='#8a5a2b';cx.lineWidth=3;cx.strokeRect(x-48,y-62,96,62);
 cx.fillStyle=D.ROOFC[h.roof]||'#e5484d';cx.beginPath();cx.moveTo(x-60,y-60);cx.lineTo(x,y-112);cx.lineTo(x+60,y-60);cx.closePath();cx.fill();
 cx.fillStyle='#8a5a2b';cx.fillRect(x-12,y-34,24,34);cx.fillStyle='#9fd8ff';cx.fillRect(x-38,y-48,18,16);cx.fillRect(x+20,y-48,18,16);
 dEmo(h.r,x+66,y-22-Math.abs(Math.sin(clock*3+x))*5,34)}
function drawPotS(){const x=POT.x,y=POT.y;shadow(x,y,36);cx.fillStyle='#8a8a8a';cx.fillRect(x-30,y-8,60,8);dEmo('🍲',x,y-30,52);
 const X=V.x||{};if((X.OR||[]).some(o=>!o.d))dEmo('📝',x+34,y-70+Math.sin(clock*4)*3,26);label('cook',x,y+18,14)}
function drawBoardS(){const x=BOARD.x,y=BOARD.y;shadow(x,y,40);cx.fillStyle='#8a5a2b';cx.fillRect(x-30,y-60,6,60);cx.fillRect(x+24,y-60,6,60);
 cx.fillStyle='#c8925a';rrect(x-42,y-92,84,52,8);cx.fill();cx.strokeStyle='#8a5a2b';cx.lineWidth=3;cx.stroke();dEmo('📋',x,y-66,32);
 const d=((V.x||{}).BD||{done:[]}).done;D.BUNDLES.forEach((b,i)=>{if(d.includes(b.id))dEmo(b.e,x-26+i*26,y-104,20)})}
function drawExtras(items,vis){const X=V.x||{},day=V.ph==='day';
 items.push([POT.y,drawPotS]);items.push([BOARD.y,drawBoardS]);
 (X.GD||[]).forEach((g,i)=>{const P=PLOTS[i];if(g.s)items.push([P.y,()=>{if(g.s===1)dEmo('🌱',P.x,P.y-10,20);else if(g.s===2){dEmo('🌱',P.x,P.y-12,26);dEmo('💧',P.x+20,P.y-26,14)}else dEmo((D.FD(g.v)||[0,'🌿'])[1],P.x,P.y-18,34+Math.sin(clock*4+i)*2)}])});
 (X.HB||[]).forEach((h,i)=>{const s=HSITES[i];if(s&&vis(s))items.push([s.y,()=>drawHouse(h,s)])});
 const hb=(X.HB||[]).length;if(day&&hb<3&&X.HS){const s=HSITES[hb];items.push([s.y,()=>{shadow(s.x,s.y,50);dEmo('🏗️',s.x,s.y-34,52);label('house',s.x,s.y+18,14)}])}
 if(X.SU&&vis(STATUE))items.push([STATUE.y,()=>drawStatue(X.SU)]);
 if(X.LH&&vis(LH))items.push([LH.y,()=>drawLH(X.LH)]);
 {const gk=X.GK||[0,0];items.push([GATE.y,()=>{if(gk[0]<2){cx.fillStyle='#a8743f';rrect(GATE.x-70,GATE.y-90,140,90,10);cx.fill();cx.strokeStyle='#7a5128';cx.lineWidth=4;cx.stroke();dEmo(gk[0]===1?'🗝️':'🔒',GATE.x,GATE.y-48,40);dEmo('📜',GATE.x+92,GATE.y-30,32)}else{dEmo('🌸',GATE.x-70,GATE.y-60,40);dEmo('🌸',GATE.x+70,GATE.y-60,40)}label(gk[0]<2?'🌸 꽃 정원 (잠겨 있어요)':'🌸 꽃 정원',GATE.x,GATE.y+24,15)}]);
  if(gk[0]===0)KFL.forEach(f=>{if(vis(f[2]))items.push([f[2].y,()=>{shadow(f[2].x,f[2].y,20);dEmo(f[1],f[2].x,f[2].y-26,48)}])});
  if(gk[0]>=2){items.push([MSIGN.y,()=>{dEmo('🪧',MSIGN.x,MSIGN.y-30,44);const M=X.MS;if(M&&!M[2])label('🎵 '+M[1]+'/'+M[0].length,MSIGN.x,MSIGN.y-70,14)}]);items.push([BSIGN.y,()=>dEmo('🪧',BSIGN.x,BSIGN.y-30,44)]);
   (V.bx||[]).forEach((b,i)=>items.push([b[1],()=>{shadow(b[0],b[1],30);dEmo('📦',b[0],b[1]-24,58)}]))}}
 items.push([MCS.y,()=>{dEmo('🚃',MCS.x,MCS.y-26,60);label('🚃 '+MCE[(X.MC|0)].w,MCS.x,MCS.y+26,14)}]);items.push([MCL.y,()=>dEmo('🕹️',MCL.x,MCL.y-22,36)]);
 MCE.forEach(o=>{if(vis(o))items.push([o.y,()=>{dEmo('🚃',o.x,o.y-26,60);label('🚃 Camp',o.x,o.y+26,14)}])});
 if(vis(SLED))items.push([SLED.y,()=>{dEmo('🛷',SLED.x,SLED.y-14,52);label('🛷 썰매',SLED.x,SLED.y+24,14)}]);
 (X.SS||[]).forEach(o=>{if(!o[3]&&vis({x:o[1],y:o[2]}))items.push([o[2],()=>dEmo('⭐',o[1],o[2]-26-Math.sin(clock*4+o[0])*5,34)])});
 if(V.night>=WAVE_N)CARTS.forEach(c=>{if(V.ph==='night'&&(V.carts||[])[c.d])return;if(vis(c))items.push([c.y,()=>{shadow(c.x,c.y,26);dEmo('🛷',c.x,c.y-16,42);dEmo('⛄',c.x,c.y-44,30)}])});
 (V.balls||[]).forEach(b=>{const q=ROLE==='guest'?smooth('bl'+b.d,b):b;items.push([q.y,()=>{shadow(q.x,q.y,36);cx.save();cx.translate(q.x,q.y-36);cx.rotate(clock*14);cx.fillStyle='#fff';cx.strokeStyle='#b8d4f0';cx.lineWidth=5;cx.beginPath();cx.arc(0,0,38,0,7);cx.fill();cx.stroke();cx.beginPath();cx.moveTo(-20,-8);cx.lineTo(14,18);cx.moveTo(10,-22);cx.lineTo(-4,6);cx.stroke();cx.restore()}])});
 (V.drops||[]).forEach(d=>{if(vis(d))items.push([d.y,()=>{const g=cx.createRadialGradient(d.x,d.y-24,0,d.x,d.y-24,60);g.addColorStop(0,'rgba(255,226,110,.7)');g.addColorStop(1,'rgba(255,226,110,0)');cx.fillStyle=g;cx.beginPath();cx.arc(d.x,d.y-24,60,0,7);cx.fill();dEmo('🎁',d.x,d.y-26-Math.abs(Math.sin(clock*4+d.id))*8,42)}])});
 drawSix(items,vis,X,day);
 (X.DC||[]).forEach(a=>{if(!Array.isArray(a)||!DECS[a[1]])return;const o={x:+a[2]||0,y:+a[3]||0};if(vis(o))items.push([o.y,()=>drawDec(a[1],o.x,o.y)])});
 if((X.BD&&X.BD.done||[]).includes('color'))items.push([BIGTENT.y,()=>{shadow(BIGTENT.x,BIGTENT.y,60);dEmo('🎪',BIGTENT.x,BIGTENT.y-50,96)}]);
 if(X.FEST==='xmas'){items.push([TREE.y,()=>{shadow(TREE.x,TREE.y,40);dEmo('🎄',TREE.x,TREE.y-50,104);if(X.FA)dEmo('⭐',TREE.x,TREE.y-116+Math.sin(clock*5)*2,36)}]);items.push([SNOWMAN.y,()=>dEmo('⛄',SNOWMAN.x,SNOWMAN.y-30,58)])}
 else if(X.FEST==='spring')items.push([TREE.y,()=>{dEmo('🌷',TREE.x-30,TREE.y-16,30);dEmo('🧺',TREE.x,TREE.y-24,48);dEmo('🌷',TREE.x+30,TREE.y-16,30);if(X.FA)dEmo('🐣',TREE.x,TREE.y-66,34)}]);
 if(X.FE&&day)X.FE.forEach((f,i)=>{if(f.got||!vis(f))return;items.push([f.y,()=>{if(X.FEST==='xmas')dEmo((D.FEST.xmas.items.find(o=>o[0]===f.k)||[0,'🎁'])[1],f.x,f.y-12,26);
  else{const c=(D.FEST.spring.items.find(o=>o[0]===f.k)||[0,'#fff'])[1];cx.fillStyle=c;cx.beginPath();cx.ellipse(f.x,f.y-14,11,14,0,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.moveTo(f.x-10,f.y-14);cx.lineTo(f.x+10,f.y-14);cx.stroke()}
  cx.fillStyle='rgba(255,255,255,.85)';cx.beginPath();cx.arc(f.x+14,f.y-30,2+Math.abs(Math.sin(clock*5+i))*2.5,0,7);cx.fill()}])});
 if(X.MB&&day){const m={x:X.MB[0],y:X.MB[1]};if(vis(m))items.push([m.y,()=>{const b=Math.sin(clock*3)*4;cx.fillStyle='rgba(166,140,255,.35)';cx.beginPath();cx.arc(m.x,m.y-28,46+Math.sin(clock*4)*4,0,7);cx.fill();
  cx.fillStyle='#7a5fd6';rrect(m.x-28,m.y-40,56,40,8);cx.fill();cx.fillStyle='#ffc23a';cx.fillRect(m.x-28,m.y-26,56,6);dEmo('🔮',m.x,m.y-58+b,34);dEmo('✨',m.x+30,m.y-70+b,18)}])}
 if(day)(V.bugs||[]).forEach(b=>{const q=ROLE==='guest'?smooth('b'+b.id,b):b;if(!(b.rt>0)&&vis(q))items.push([q.y,()=>dEmo((D.CR(b.k)||[0,'🐞'])[1],q.x,q.y-18-Math.abs(Math.sin(clock*6+b.id))*6,26)])});
 const br=V.br;if(br){const bx=ROLE==='guest'?smooth('box',br.box):br.box;
  items.push([bx.y,()=>{shadow(bx.x,bx.y,26);cx.fillStyle='#c8925a';cx.fillRect(bx.x-22,bx.y-40,44,40);cx.strokeStyle='#8a5a2b';cx.lineWidth=3;cx.strokeRect(bx.x-22,bx.y-40,44,40);cx.beginPath();cx.moveTo(bx.x-22,bx.y-40);cx.lineTo(bx.x+22,bx.y);cx.moveTo(bx.x+22,bx.y-40);cx.lineTo(bx.x-22,bx.y);cx.stroke()}]);
  items.push([SIGN.y,()=>{cx.fillStyle='#8a5a2b';cx.fillRect(SIGN.x-3,SIGN.y-44,6,44);cx.fillStyle='#e9c98a';rrect(SIGN.x-58,SIGN.y-78,116,38,8);cx.fill();cx.strokeStyle='#8a5a2b';cx.lineWidth=3;cx.stroke();
   label(br.need[0]+' + '+br.need[1],SIGN.x,SIGN.y-53,15)}]);
  if(!br.got)items.push([ISLE.y,()=>{dEmo('🎁',ISLE.x,ISLE.y-22,48);dEmo('💎',ISLE.x+22,ISLE.y-50+Math.sin(clock*4)*3,22)}])}}
/* 신호 말풍선(보낸 사람 머리 위) */
function drawSig(p){const s=(V.sig||[]).find(o=>o.pid===p.id&&o.t>6);if(!s)return;const S0=D.SIGS.find(o=>o[0]===s.k);if(!S0)return;
 const t=S0[2]+' '+S0[1];cx.font='bold 18px "Baloo 2",Jua,sans-serif';const w=cx.measureText(t).width+24,x=p.x,y=p.y-148;
 cx.fillStyle='#fff';rrect(x-w/2,y-18,w,34,16);cx.fill();cx.beginPath();cx.moveTo(x-8,y+15);cx.lineTo(x,y+28);cx.lineTo(x+8,y+15);cx.fill();cx.fillStyle='#1f2a5a';cx.textAlign='center';cx.fillText(t,x,y+6)}
/* "Over here!": 친구가 화면 밖이면 가장자리에 손 흔들기 */
function drawOver(hw,hh){const s=(V.sig||[]).find(o=>o.k==='over'&&!o.ok&&o.pid!==myId);if(!s)return;const p=V.players[s.pid];if(!p)return;const d=disp['p'+s.pid]||p;
 const L=camX-hw+60,R=camX+hw-60,T=camY-hh+110,B=camY+hh-80;if(d.x>L&&d.x<R&&d.y>T&&d.y<B)return;
 const x=Math.max(L,Math.min(R,d.x)),y=Math.max(T,Math.min(B,d.y)),a=Math.atan2(d.y-y,d.x-x);
 cx.fillStyle='rgba(255,255,255,.9)';cx.beginPath();cx.arc(x,y,30,0,7);cx.fill();dEmo('👋',x,y,30+Math.sin(clock*8)*3);
 cx.fillStyle='#ff6f9f';cx.beginPath();cx.moveTo(x+Math.cos(a)*48,y+Math.sin(a)*48);cx.lineTo(x+Math.cos(a+.5)*32,y+Math.sin(a+.5)*32);cx.lineTo(x+Math.cos(a-.5)*32,y+Math.sin(a-.5)*32);cx.fill()}
/* 친구가 화면 밖이면 가장자리에 분홍 화살표(넓어진 맵에서 친구 찾기) */
function drawMate(hw,hh){if(V.players.filter(o=>o&&o.on).length<2)return;if((V.sig||[]).some(o=>o.k==='over'&&!o.ok&&o.pid!==myId))return;
 const i=myId?0:1,p=V.players[i];if(!p||!p.on)return;const d=disp['p'+i]||p;
 const L=camX-hw+50,R=camX+hw-50,T=camY-hh+100,B=camY+hh-70;if(d.x>L&&d.x<R&&d.y>T&&d.y<B)return;
 const x=Math.max(L,Math.min(R,d.x)),y=Math.max(T,Math.min(B,d.y)),a=Math.atan2(d.y-y,d.x-x);
 cx.fillStyle='rgba(255,111,159,.9)';cx.beginPath();cx.arc(x,y,20,0,7);cx.fill();dEmo('💗',x,y,20);
 cx.beginPath();cx.moveTo(x+Math.cos(a)*36,y+Math.sin(a)*36);cx.lineTo(x+Math.cos(a+.55)*22,y+Math.sin(a+.55)*22);cx.lineTo(x+Math.cos(a-.55)*22,y+Math.sin(a-.55)*22);cx.fill()}
/* 화면 전체 날씨: 비(줄), 눈(동그라미), 무지개 낮(위쪽 무지개) */
function drawWeather(){const w=V.weather;if(!w&&!V.rainbow)return;cx.setTransform(DPR,0,0,DPR,0,0);
 if(w==='rain'){cx.strokeStyle='rgba(200,225,255,.55)';cx.lineWidth=2;cx.beginPath();for(let i=0;i<120;i++){const x=(WP[i]*VW+clock*60)%VW,y=(WP[i+120]*VH+clock*(500+WP[i]*200))%VH;cx.moveTo(x,y);cx.lineTo(x-4,y+16)}cx.stroke()}
 else if(w==='snow'){cx.fillStyle='rgba(255,255,255,.85)';cx.beginPath();for(let i=0;i<90;i++){const x=(WP[i]*VW+Math.sin(clock+i)*20+VW)%VW,y=(WP[i+120]*VH+clock*(40+WP[i]*40))%VH,r=2+WP[i+60]*3;cx.moveTo(x+r,y);cx.arc(x,y,r,0,7)}cx.fill()}
 else if(V.rainbow&&V.ph==='day'){const cols=['#ff6b6b','#ffb14a','#ffe066','#6fdc8c','#5aa8ff','#a68cff'];cx.lineWidth=9;cx.globalAlpha=.35;cols.forEach((c,i)=>{cx.strokeStyle=c;cx.beginPath();cx.arc(VW*.5,VH*.62,VW*.42-i*9,Math.PI*1.08,Math.PI*1.92);cx.stroke()});cx.globalAlpha=1}}
/* 걷는 모습: 그려지는 위치가 움직인 만큼 통통 걷고, 돌아설 때 천천히 뒤집혀요 */
const WALK={};
function walkAnim(k,o,dt){const w=WALK[k]||(WALK[k]={x:o.x,y:o.y,ph:0,amt:0,fs:o.face||1});const sp=dt>0?Math.hypot(o.x-w.x,o.y-w.y)/dt:0;w.x=o.x;w.y=o.y;
 const moving=sp>18&&sp<1500&&!o.down&&!o.quiz;w.amt+=((moving?1:0)-w.amt)*Math.min(1,dt*10);if(moving)w.ph+=dt*Math.min(sp,260)*.055;
 w.fs+=((o.face||1)-w.fs)*Math.min(1,dt*14);return {...o,wph:w.ph,wamt:w.amt,fs:w.fs}}
function smooth(k,o){const d=disp[k]||(disp[k]={x:o.x,y:o.y});const a=Math.min(1,frameDt*14);if(Math.hypot(o.x-d.x,o.y-d.y)>300){d.x=o.x;d.y=o.y}d.x+=(o.x-d.x)*a;d.y+=(o.y-d.y)*a;return {...o,x:d.x,y:d.y}}
/* 8탄 그림: 🧱 블록 · 🤝 문장 돌 · 📮 우체통 · 💡 가로등 · 그림책 친구 · 🙈 찾은 친구 */
function drawBlock(c,x,y){const B=CAMPL.BLK[c];if(!B)return;
 if(B[3]){cx.fillStyle=B[4];cx.fillRect(x-15,y-20,30,20);cx.fillStyle=B[3];cx.fillRect(x-15,y-32,30,12);cx.strokeStyle='rgba(31,42,90,.35)';cx.lineWidth=1.5;cx.strokeRect(x-15,y-32,30,32);
  if(c==='b'){cx.strokeStyle='rgba(255,255,255,.35)';cx.beginPath();cx.moveTo(x-15,y-10);cx.lineTo(x+15,y-10);cx.moveTo(x,y-20);cx.lineTo(x,y-10);cx.stroke()}return}
 if(c==='f'){dEmo('🌷',x,y-14,26);return}
 cx.fillStyle='#6b4a2b';cx.fillRect(x-2,y-30,4,30);dEmo('🏮',x,y-36,24)}
/* 9탄 그리기: 성벽·성문·망루·건물 자리·깃발 */
const FWC=[null,['#8a5a2b','#c98f52'],['#7d8590','#b9c0c9'],['#a0442c','#d9704e']];
function fwArc(i,e,step){const h=Math.PI/FW_N,a0=fwA(i)-h,pts=[];for(let k=0;k<=step;k++){const a=a0+2*h*k/step;pts.push([CX+FW_RX*e*Math.cos(a),CY+FW_RY*e*Math.sin(a)])}return pts}
function drawWall(i,w,day,wt){const q=fwPos(i),gate=isGate(i);
 if(!w.lv){if(!day||towAt(wt,i))return;cx.save();cx.setLineDash([10,12]);cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=4;cx.beginPath();fwArc(i,1,6).forEach((p,k)=>k?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke();cx.restore();if(gate)dEmo('🚪',q.x,q.y-14,26);return}
 const H=w.hp>0?FW_H[w.lv]:6,C=FWC[w.lv],base=fwArc(i,1,8);cx.save();if(w.hp<=0)cx.globalAlpha=.55;
 cx.fillStyle=C[0];cx.beginPath();base.forEach((p,k)=>k?cx.lineTo(p[0],p[1]+FW_T/2):cx.moveTo(p[0],p[1]+FW_T/2));for(let k=base.length-1;k>=0;k--)cx.lineTo(base[k][0],base[k][1]-H);cx.closePath();cx.fill();
 cx.strokeStyle=C[1];cx.lineWidth=FW_T;cx.lineCap='butt';cx.beginPath();base.forEach((p,k)=>k?cx.lineTo(p[0],p[1]-H):cx.moveTo(p[0],p[1]-H));cx.stroke();
 cx.strokeStyle='rgba(0,0,0,.18)';cx.lineWidth=2;for(let k=1;k<base.length-1;k+=w.lv===1?1:2){const p=base[k];cx.beginPath();cx.moveTo(p[0],p[1]+FW_T/2);cx.lineTo(p[0],p[1]-H);cx.stroke()}
 if(w.lv===1){cx.fillStyle=C[1];base.forEach((p,k)=>{if(k%2)return;cx.beginPath();cx.moveTo(p[0]-5,p[1]-H);cx.lineTo(p[0],p[1]-H-10);cx.lineTo(p[0]+5,p[1]-H);cx.fill()})}
 cx.restore();if(gate&&w.hp>0){cx.fillStyle='#5a3a1c';cx.fillRect(q.x-18,q.y-H-2,36,H+12);dEmo('🚪',q.x,q.y-H/2,24)}
 if(w.hp<=0)dEmo('💥',q.x,q.y-18,26);else if(w.hp<FWHP[w.lv]-1){const f=w.hp/FWHP[w.lv];cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(q.x-26,q.y-H-22,52,7);cx.fillStyle=f>.5?'#7ee081':f>.25?'#ffd23a':'#ff5b6e';cx.fillRect(q.x-26,q.y-H-22,52*f,7)}}
function drawTow9(t,on,open,day){const s=FW_TOWI[t],q=fwPos(s,1);
 if(!on){if(!day||!open)return;const b=fwPos(s,.7);cx.save();cx.setLineDash([8,10]);cx.strokeStyle='rgba(255,255,255,.6)';cx.lineWidth=3;cx.beginPath();cx.arc(q.x,q.y,34,0,7);cx.stroke();cx.restore();dEmo('🗼',q.x,q.y-10,34);cx.globalAlpha=.8;dEmo('🏗️',b.x,b.y-6,24);cx.globalAlpha=1;return}
 shadow(q.x,q.y+6,40);cx.fillStyle='#7a4f27';cx.fillRect(q.x-24,q.y-86,8,90);cx.fillRect(q.x+16,q.y-86,8,90);cx.fillStyle='#9c6a38';cx.fillRect(q.x-22,q.y-40,44,6);cx.fillRect(q.x-22,q.y-66,44,6);
 cx.fillStyle='#c98f52';cx.fillRect(q.x-36,q.y-96,72,14);cx.fillStyle='#d9704e';cx.beginPath();cx.moveTo(q.x-40,q.y-118);cx.lineTo(q.x,q.y-150);cx.lineTo(q.x+40,q.y-118);cx.closePath();cx.fill();cx.fillStyle='#8a5a2b';cx.fillRect(q.x-34,q.y-118,6,24);cx.fillRect(q.x+28,q.y-118,6,24);
 if(day){const b=fwPos(s,.7);cx.globalAlpha=.85;dEmo('🧗',b.x,b.y-8,24);cx.globalAlpha=1}}
function drawNine(items,vis){const X=V.x||{},day=V.ph==='day',fw=V.fw||[],wt=X.WT||[],cl=X.CL9|0||1,BL=X.BL9||[],bp=X.BP9;
 fw.forEach((w,i)=>{const q=fwPos(i);if(vis({x:q.x,y:q.y}))items.push([q.y,()=>drawWall(i,w,day,wt)])});
 for(let t=0;t<4;t++){const q=fwPos(FW_TOWI[t],1);if(vis(q))items.push([q.y-1,()=>drawTow9(t,!!wt[t],t<towsFor(cl),day)])}
 PL9.forEach((q,j)=>{if(!vis(q))return;const b=BL.find(o=>o[2]===j);
  if(b){const B=BLDS[b[0]];items.push([q.y,()=>{shadow(q.x,q.y+4,58);cx.fillStyle='#e6c79a';cx.fillRect(q.x-46,q.y-34,92,40);cx.fillStyle='#b5503a';cx.beginPath();cx.moveTo(q.x-56,q.y-34);cx.lineTo(q.x,q.y-74);cx.lineTo(q.x+56,q.y-34);cx.closePath();cx.fill();dEmo(B[0],q.x,q.y-14,40);label('★'.repeat(b[1]),q.x,q.y+20,13)}]);return}
  if(!day)return;const lock=j>=plotsFor(cl),hint=bp&&bp[3]&&!lock&&relOk({b:bp[0],rel:bp[1],ref:bp[2]},j,BL);
  items.push([q.y-40,()=>{cx.save();cx.setLineDash([10,9]);cx.strokeStyle=hint?`rgba(255,226,90,${.6+.4*Math.sin(clock*8)})`:'rgba(255,255,255,.5)';cx.lineWidth=hint?6:3;cx.strokeRect(q.x-46,q.y-40,92,62);cx.restore();cx.globalAlpha=lock?.45:.8;dEmo(lock?'🔒':'🏗️',q.x,q.y-8,28);cx.globalAlpha=1}])});
 if(vis(HQ))items.push([HQ.y,()=>{shadow(HQ.x,HQ.y+4,44);const b=Math.sin(clock*2)*2;dEmo(CL_EM[cl],HQ.x,HQ.y-34-b,cl>=4?72:60);label('🏯 '+cl,HQ.x,HQ.y+16,13);if(day&&bp)dEmo('📐',HQ.x+34,HQ.y-74+Math.sin(clock*5)*3,26)}])}
/* 🔔 알림 종: 화면 밖 몬스터 쪽에 화살표 */
function drawBell(){const X=V.x||{},lv=vLv(X,'bell');if(!lv||V.ph!=='night')return;const hw=VW/2/S,hh=VH/2/S,R=lv>=2?2600:1500,mg=46/S,L=[];
 for(const m of V.mons){const d=MON[m.k];if(d.shade)continue;const dx=m.x-camX,dy=m.y-camY;if(Math.abs(dx)<hw-10&&Math.abs(dy)<hh-10)continue;const dd=Math.hypot(dx,dy);if(dd>R)continue;L.push([dd,m,dx,dy])}
 L.sort((a,b)=>a[0]-b[0]);L.slice(0,8).forEach(([dd,m,dx,dy])=>{const k=Math.min((hw-mg)/Math.max(1,Math.abs(dx)),(hh-mg)/Math.max(1,Math.abs(dy))),x=camX+dx*k,y=camY+dy*k,a=Math.atan2(dy,dx);
  cx.save();cx.translate(x,y);cx.rotate(a);cx.globalAlpha=.75+.25*Math.sin(clock*8);cx.fillStyle='#ff3b5c';cx.beginPath();cx.moveTo(22/S,0);cx.lineTo(-10/S,-14/S);cx.lineTo(-10/S,14/S);cx.closePath();cx.fill();cx.restore();dEmo(MON[m.k].e||'👾',x-Math.cos(a)*24/S,y-Math.sin(a)*24/S,22/S)})}
function drawEight(items,vis){const X=V.x||{},day=V.ph==='day';
 const bb=String(X.BB||'');if(bb&&(vis({x:BLOT.x0,y:BLOT.y0})||vis({x:BLOT.x0+BLOTW,y:BLOT.y0+BLOTH})||vis({x:BLOT.x0+BLOTW/2,y:BLOT.y0+BLOTH/2})))for(let i=0;i<bb.length;i++){const c=bb[i];if(c==='.')continue;const x=BLOT.x0+(i%CAMPL.BW)*CAMPL.BC+15,y=BLOT.y0+(i/CAMPL.BW|0)*CAMPL.BC+CAMPL.BC;items.push([y-1,()=>drawBlock(c,x,y)])}
 if(vis({x:BLOT.x0+BLOTW/2,y:BLOT.y0+BLOTH}))items.push([BLOT.y0+BLOTH+20,()=>label('🧱 build',BLOT.x0+BLOTW/2,BLOT.y0+BLOTH+28,14)]);
 if(vis(TSTONE))items.push([TSTONE.y,()=>{shadow(TSTONE.x,TSTONE.y,40);cx.fillStyle='#b9b0a0';rrect(TSTONE.x-42,TSTONE.y-58,84,58,16);cx.fill();cx.strokeStyle='#8a8170';cx.lineWidth=3;cx.stroke();dEmo('🤝',TSTONE.x,TSTONE.y-32,32);
  if(day&&X.PB&&!X.PB[4])dEmo('✨',TSTONE.x+36,TSTONE.y-66+Math.sin(clock*5)*3,22);label('word stone',TSTONE.x,TSTONE.y+20,13)}]);
 if(vis(MAILB))items.push([MAILB.y,()=>{shadow(MAILB.x,MAILB.y,22);cx.fillStyle='#8a5a2b';cx.fillRect(MAILB.x-3,MAILB.y-40,6,40);dEmo('📮',MAILB.x,MAILB.y-58,46);label('mail',MAILB.x,MAILB.y+18,13);if(day&&(X.MN|0)<IG_N&&!X.IGB)dEmo('✉️',MAILB.x+30,MAILB.y-92+Math.sin(clock*4)*3,22)}]);
 if(vis(FIXP))items.push([FIXP.y,()=>{const br=X.FXP&&X.FXP[0],fl=br&&Math.sin(clock*17)>.55;shadow(FIXP.x,FIXP.y,20);cx.fillStyle='#5a6070';cx.fillRect(FIXP.x-4,FIXP.y-112,8,112);cx.fillRect(FIXP.x-4,FIXP.y-114,32,6);
  if(!br&&!day){const g=cx.createRadialGradient(FIXP.x+26,FIXP.y-98,0,FIXP.x+26,FIXP.y-98,70);g.addColorStop(0,'rgba(255,240,160,.6)');g.addColorStop(1,'rgba(255,240,160,0)');cx.fillStyle=g;cx.beginPath();cx.arc(FIXP.x+26,FIXP.y-98,70,0,7);cx.fill()}
  cx.fillStyle=!br?'#fff3a0':fl?'#ffe680':'#8a8a95';cx.beginPath();cx.arc(FIXP.x+26,FIXP.y-98,12,0,7);cx.fill();if(br){dEmo('⚡',FIXP.x+42,FIXP.y-122+Math.sin(clock*9)*4,20);if(day)dEmo('🔧',FIXP.x-26,FIXP.y-34,24)}label('lamp',FIXP.x,FIXP.y+18,13)}]);
 const BK=X.BKS||{};
 if(BK[1]&&vis(VISP))items.push([VISP.y,()=>dEmo(BK[1]==='a'?'🐶':'🐱',VISP.x+Math.sin(clock*1.5)*20,VISP.y-18-Math.abs(Math.sin(clock*5))*5,34)]);
 if(BK[2]&&vis(SNOWP))items.push([SNOWP.y,()=>{shadow(SNOWP.x,SNOWP.y,34);dEmo(BK[2]==='a'?'⛄':'🛖',SNOWP.x,SNOWP.y-34,64)}]);
 const HK=X.HK;if(HK&&day){const hp=hidePos({s:HK[0],p:HK[1]});if(HK[3])items.push([hp.y,()=>{const b=Math.abs(Math.sin(clock*8))*16;dEmo(HK[2],hp.x,hp.y-26-b,44);dEmo('🎉',hp.x+28,hp.y-70,26)}]);else if(HK[4])items.push([hp.y,()=>dEmo('🍃',hp.x+Math.sin(clock*12)*4,hp.y-18,28)])}}
/* 3탄 협동 미션 그림 */
function drawMissions(items,vis){const X=V.x||{},day=V.ph==='day';
 if(V.lg&&day){const L=V.ph==='day'&&ROLE==='guest'?smooth('lg',V.lg):V.lg;if(vis(L))items.push([L.y,()=>{shadow(L.x,L.y,70);cx.fillStyle='#a8743f';rrect(L.x-70,L.y-30,140,26,13);cx.fill();cx.strokeStyle='#7a5128';cx.lineWidth=3;cx.stroke();
  cx.fillStyle='#e0b67a';for(const e of [-1,1]){cx.beginPath();cx.ellipse(L.x+e*70,L.y-17,8,13,0,0,7);cx.fill();cx.stroke()}label(V.players.filter(o=>o&&o.on).length>1?'🤝 같이 들어요':'🛒 끌어요',L.x,L.y-42,14)}])}
 if(X.TM&&!X.TM[3]&&day&&(X.TM[2]===myId||V.players.filter(o=>o&&o.on).length<2)){const t={x:X.TM[0],y:X.TM[1]};if(vis(t))items.push([t.y,()=>{cx.strokeStyle='#ff4f7b';cx.lineWidth=8;cx.beginPath();cx.moveTo(t.x-20,t.y-20);cx.lineTo(t.x+20,t.y+4);cx.moveTo(t.x+20,t.y-20);cx.lineTo(t.x-20,t.y+4);cx.stroke();dEmo('🗺️',t.x,t.y-46+Math.sin(clock*4)*3,26)}])}
 if(X.HW&&!X.HW[2]&&day){const h={x:X.HW[0],y:X.HW[1]};if(vis(h))items.push([h.y,()=>{shadow(h.x,h.y,36);cx.fillStyle='#9a9a9a';rrect(h.x-30,h.y-50,60,50,14);cx.fill();dEmo('🧩',h.x,h.y-28,34);label('half word',h.x,h.y+18,13)}])}
 if(X.TW&&vis(TWIN))items.push([TWIN.y,()=>{const o=X.TW[0];cx.fillStyle='#7d6b55';rrect(TWIN.x-60,TWIN.y-120,120,120,20);cx.fill();cx.fillStyle=o?'#2c2238':'#a8743f';rrect(TWIN.x-40,TWIN.y-100,80,100,14);cx.fill();
  if(o&&!X.TW[1])dEmo('🎁',TWIN.x,TWIN.y-30,46);else if(!o)dEmo('🔒',TWIN.x,TWIN.y-60,30);
  LEVERS.forEach((l,i)=>{const on=V.lv&&V.lv[i];cx.fillStyle='#6b4a2b';cx.fillRect(l.x-4,l.y-50,8,50);cx.save();cx.translate(l.x,l.y-50);cx.rotate(on||o?.7:-.5);cx.fillStyle='#ffc23a';cx.fillRect(-4,-34,8,34);cx.beginPath();cx.arc(0,-36,9,0,7);cx.fill();cx.restore()});
  label(o?'open!':'pull together',TWIN.x,TWIN.y+22,14)}]);
 if(X.RV&&X.RV.length&&day&&vis(RVP))items.push([RVP.y,()=>{shadow(RVP.x,RVP.y,26);dEmo('📦',RVP.x,RVP.y-24+Math.sin(clock*4)*2,42);label(X.RV.length+' words',RVP.x,RVP.y+16,13)}])}
/* 순간이동 돌: 깨어나면 빛나고 빙글빙글 */
function drawTp(t,Z,on,big){const s=big?1:.7;shadow(t.x,t.y,30*s);cx.fillStyle=on?'#8f7cf0':'#9a9a9a';cx.beginPath();cx.ellipse(t.x,t.y-4,34*s,14*s,0,0,7);cx.fill();
 cx.fillStyle=on?'#b9a8ff':'#bdbdbd';rrect(t.x-16*s,t.y-70*s,32*s,66*s,12*s);cx.fill();dEmo(Z.e,t.x,t.y-40*s,30*s);
 if(on){cx.save();cx.translate(t.x,t.y-86*s);cx.rotate(clock*3);dEmo('🌀',0,0,30*s);cx.restore()}else dEmo('💤',t.x+22*s,t.y-80*s,20*s);
 if(big)label(Z.n,t.x,t.y+22,15)}
/* 3탄 함정 그림 */
function drawTrap(t){const x=t.x,y=t.y;
 if(t.k==='pop'){cx.fillStyle='rgba(31,42,90,.18)';cx.beginPath();cx.ellipse(x,y,22,8,0,0,7);cx.fill();dEmo('🌼',x,y-12+Math.sin(clock*3+x)*1.5,30);return}
 if(t.k==='honey'){cx.fillStyle='rgba(255,180,40,.75)';cx.beginPath();cx.ellipse(x,y,34,13,0,0,7);cx.fill();dEmo('🍯',x,y-14,24);label('●'.repeat(Math.max(0,t.u)),x,y+18,10,'#ffe066');return}
 if(t.k==='ice'){cx.fillStyle='rgba(160,220,255,.8)';cx.beginPath();cx.ellipse(x,y,32,12,0,0,7);cx.fill();dEmo('🧊',x,y-14,26);label('●'.repeat(Math.max(0,t.u)),x,y+18,10,'#cfeaff');return}
 if(t.k==='wind'){shadow(x,y,18);cx.fillStyle='#8a5a2b';cx.fillRect(x-3,y-48,6,48);cx.save();cx.translate(x,y-56);cx.rotate(clock*(V.ph==='night'?9:3));dEmo('🌀',0,0,40);cx.restore();return}
 if(t.k==='bell'){shadow(x,y,20);cx.fillStyle='#8a5a2b';cx.fillRect(x-16,y-62,4,62);cx.fillRect(x+12,y-62,4,62);cx.fillRect(x-16,y-64,32,5);
  cx.save();cx.translate(x,y-52);cx.rotate(Math.sin(clock*(t.rt>0?14:2))*(t.rt>0?.5:.12));dEmo('🔔',0,14,32);cx.restore();
  if(t.hp<BELL_HP){cx.fillStyle='rgba(31,42,90,.5)';cx.fillRect(x-22,y+8,44,5);cx.fillStyle='#ffc23a';cx.fillRect(x-22,y+8,44*Math.max(0,t.hp)/BELL_HP,5)}}}
function drawRes(r){const d=RES[r.k];if(r.a<=0){cx.fillStyle='#a07a4a';cx.beginPath();cx.ellipse(r.x,r.y-4,r.k==='tree'?16:12,7,0,0,7);cx.fill();return}
 cx.fillStyle='rgba(0,0,0,.12)';cx.beginPath();cx.ellipse(r.x,r.y,d.s*.38,d.s*.13,0,0,7);cx.fill();
 if(r.k==='bush'){cx.fillStyle='#4fae4a';cx.beginPath();cx.arc(r.x-12,r.y-16,16,0,7);cx.arc(r.x+12,r.y-16,16,0,7);cx.arc(r.x,r.y-28,17,0,7);cx.fill();for(let i=0;i<r.a;i++)dEmo('🍓',r.x-14+i*14,r.y-20-(i%2)*10,18)}
 else dEmo(d.e,r.x,r.y-d.s*.45,d.s)}
function drawChest(c){const b=Math.sin(clock*4+c.id)*3;if(c.g){cx.fillStyle='rgba(255,226,120,.45)';cx.beginPath();cx.arc(c.x,c.y-24,40+Math.sin(clock*5)*4,0,7);cx.fill()}
 dEmo('🎁',c.x,c.y-24+b,c.g?54:46);cx.fillStyle='rgba(255,255,255,.8)';cx.beginPath();cx.arc(c.x+22,c.y-52+b,4+Math.sin(clock*6)*2,0,7);cx.fill();if(c.g)dEmo('✨',c.x-24,c.y-58+b,22)}
function drawEgg(n,e,i){cx.fillStyle='#a07a4a';cx.beginPath();cx.ellipse(n[0],n[1],24,9,0,0,7);cx.fill();dEmo('🥚',n[0],n[1]-16,32+Math.sin(clock*6+i)*2);
 cx.font='bold 14px Jua,sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(31,42,90,.7)';const s='🌙'.repeat(Math.max(1,Math.min(3,e.n)));cx.strokeText(s,n[0],n[1]+24);cx.fillStyle='#fff';cx.fillText(s,n[0],n[1]+24)}
function lvStars(x,y,lv){if(lv>1){cx.fillStyle='#ffc23a';cx.font='bold 14px sans-serif';cx.textAlign='center';cx.fillText('★'.repeat(lv-1),x,y)}}
function drawTorch(t){if(t.out){cx.fillStyle='#6b4a2b';cx.fillRect(t.x-4,t.y-46,8,46);dEmo('💨',t.x,t.y-60+Math.sin(clock*3)*3,26);lvStars(t.x,t.y+14,t.lv);return}
 if(t.l){cx.fillStyle='#6b4a2b';cx.fillRect(t.x-3,t.y-50,6,50);dEmo('🏮',t.x,t.y-62,34+Math.sin(clock*3+t.x)*1.5);return}
 cx.fillStyle='#8a5a2b';cx.fillRect(t.x-4,t.y-46,8,46);const f=1+Math.sin(clock*12+t.x)*.08;dEmo('🔥',t.x,t.y-60,(26+4*t.lv)*f);lvStars(t.x,t.y+14,t.lv)}
function drawSix(items,vis,X,day){
 if(vis(PHOTO))items.push([PHOTO.y,()=>{shadow(PHOTO.x,PHOTO.y,44);cx.fillStyle='#ff9ec4';rrect(PHOTO.x-46,PHOTO.y-104,92,74,10);cx.fill();cx.fillStyle='#fff7dd';rrect(PHOTO.x-38,PHOTO.y-96,76,58,8);cx.fill();
  cx.strokeStyle='#8a5a2b';cx.lineWidth=5;cx.beginPath();cx.moveTo(PHOTO.x-30,PHOTO.y-30);cx.lineTo(PHOTO.x-36,PHOTO.y);cx.moveTo(PHOTO.x+30,PHOTO.y-30);cx.lineTo(PHOTO.x+36,PHOTO.y);cx.stroke();
  dEmo('📸',PHOTO.x,PHOTO.y-68,40);label('photo',PHOTO.x,PHOTO.y+20,14)}]);
 const SX=X.SX;
 if(vis(DOCK))items.push([DOCK.y,()=>{cx.fillStyle='#a8743f';cx.strokeStyle='#7a5128';cx.lineWidth=3;cx.save();cx.translate(DOCK.x,DOCK.y);cx.rotate(Math.atan2(ISL2.y-DOCK.y,ISL2.x-DOCK.x));
   cx.fillRect(-10,-24,110,48);for(let i=0;i<110;i+=16){cx.beginPath();cx.moveTo(-10+i,-24);cx.lineTo(-10+i,24);cx.stroke()}cx.restore();
   if(SX&&SX[0])dEmo('🛶',DOCK.x-40+Math.sin(clock*2)*3,DOCK.y-6,54);else{dEmo('🏗️',DOCK.x-10,DOCK.y-30,40);label('boat?',DOCK.x,DOCK.y+40,13)}}]);
 if(SX&&vis({x:ISL2.x,y:ISL2.y})){items.push([ISL2.y-40,()=>dEmo('🌴',ISL2.x-30,ISL2.y-70,78)]);
  ISLAND.shells.forEach((o,i)=>{const got=SX[1]>>i&1;items.push([o.y,()=>{if(got){dEmo('🐚',o.x,o.y-10,20);label(ISLW[SX[2]][i],o.x,o.y+14,13)}else{dEmo('🐚',o.x,o.y-14,30);if(Math.floor(clock*2+i)%2)dEmo('✨',o.x+14,o.y-30,14)}}])});
  if(SX[1]===7)items.push([ISL2.y+5,()=>dEmo(ISLF[SX[2]][1],ISL2.x+Math.sin(clock*2)*6,ISL2.y-24,52)]);
  if(SX[0])items.push([ISLAND.land.y,()=>dEmo('🛶',ISLAND.land.x+30,ISLAND.land.y+6,40)])}
 const TQ=X.TQ;if(day&&TQ&&!TQ[4]){const sp=LM[TQ[TQ[3]]][2]();if(vis(sp))items.push([sp.y,()=>{shadow(sp.x,sp.y,22);if(TQ[3]<2)dEmo('📜',sp.x,sp.y-26+Math.sin(clock*4)*4,40);else{dEmo('❌',sp.x,sp.y-14,40);dEmo('🗺️',sp.x+26,sp.y-44+Math.sin(clock*4)*3,24)}}])}}
/* 🗼 등대: 층마다 빨강·하양 줄무늬, 꼭대기 노란 등 */
const lhA=lv=>(V.la||0)+(ROLE==='guest'&&V._t0?Math.min(.25,(performance.now()-V._t0)/1000)*lhSp(lv):0);
function drawLH(L){const lv=L[0]|0,rd=!!L[1],x=LH.x,y=LH.y;shadow(x,y,56);
 cx.fillStyle='#b9b0a0';cx.beginPath();cx.ellipse(x,y-6,52,18,0,0,7);cx.fill();cx.strokeStyle='#8a8170';cx.lineWidth=3;cx.stroke();
 for(let i=0;i<lv;i++){const y0=y-12-i*26,w0=38-i*4,w1=38-(i+1)*4;cx.fillStyle=i%2?'#fff':'#ff6b6b';cx.beginPath();cx.moveTo(x-w0,y0);cx.lineTo(x+w0,y0);cx.lineTo(x+w1,y0-26);cx.lineTo(x-w1,y0-26);cx.closePath();cx.fill();cx.strokeStyle='#7a4a4a';cx.lineWidth=2;cx.stroke()}
 const top=y-12-lv*26;
 if(lv>0){cx.fillStyle='#ffe066';rrect(x-15,top-22,30,22,6);cx.fill();cx.strokeStyle='#c9a227';cx.lineWidth=2;cx.stroke();cx.fillStyle='#5b4b8a';cx.beginPath();cx.moveTo(x-20,top-22);cx.lineTo(x,top-42);cx.lineTo(x+20,top-22);cx.closePath();cx.fill()}
 else dEmo('🚧',x,y-34,38);
 if(rd)dEmo('❓',x+50,top-30,28+Math.sin(clock*6)*3);
 label(lv>=LH_MAX?'🗼 등대 완성!':`🗼 등대 ${lv}/${LH_MAX}층`,x,y+28,15)}
function drawStatue(S){const lv=S[0]|0,pt=S[1]|0,rd=!!S[2],nd=S[3]|0||1,x=STATUE.x,y=STATUE.y,l=Math.min(lv,ST_MAXB);shadow(x,y,46+l*2);
 const ph=14+l*5;cx.fillStyle='#c3c6d2';rrect(x-40-l,y-ph,80+2*l,ph,6);cx.fill();cx.strokeStyle='#7d8091';cx.lineWidth=3;cx.stroke();
 if(lv===0){dEmo('🪨',x-14,y-ph-16,34);dEmo('🪵',x+16,y-ph-14,30)}else dEmo('🗿',x,y-ph-26-l*3,46+l*6);
 if(lv>=ST_MAXB)dEmo('👑',x,y-ph-64-l*9+Math.sin(clock*4)*3,30);
 if(rd)dEmo('❓',x+44+l,y-ph-40,28+Math.sin(clock*6)*3);
 const w=96;cx.fillStyle='rgba(31,42,90,.28)';rrect(x-w/2,y+8,w,10,5);cx.fill();cx.fillStyle=rd?'#ffc23a':'#3cc9a0';rrect(x-w/2,y+8,Math.max(6,w*Math.min(1,pt/nd)),10,5);cx.fill();
 label(lv?'statue '+lv:'statue',x,y+34,14)}
function drawDec(k,x,y){const T=DECS[k];shadow(x,y,k==='fount'?40:30);
 if(k==='fount'){dEmo('⛲',x,y-34,62);const t=clock*3;for(let i=0;i<3;i++)dEmo('💧',x-22+i*22,y-70-Math.abs(Math.sin(t+i))*14,12)}
 else if(k==='bed'){dEmo('🌷',x-18,y-16,28);dEmo('🌼',x+2,y-20,26);dEmo('🌷',x+20,y-14,26)}
 else dEmo(T.e,x,y-28,48)}
function drawFence(f){const big=f.lv>=3,mh=FENCE_HP[f.lv]||40,a=Math.max(.35,f.hp/mh);cx.globalAlpha=a;cx.fillStyle=f.lv>=4?'#b8616a':big?'#b07a44':f.lv===2?'#bf8a50':'#c8925a';cx.strokeStyle='#8a5a2b';cx.lineWidth=3;
 const ps=big?[-27,-9,9,27]:[-18,0,18],hgt=big?48:42;
 for(const o of ps){cx.beginPath();cx.moveTo(f.x+o-6,f.y);cx.lineTo(f.x+o-6,f.y-hgt+8);cx.lineTo(f.x+o,f.y-hgt);cx.lineTo(f.x+o+6,f.y-hgt+8);cx.lineTo(f.x+o+6,f.y);cx.closePath();cx.fill();cx.stroke()}
 const w=big?70:52;cx.fillRect(f.x-w/2,f.y-28,w,7);cx.fillRect(f.x-w/2,f.y-14,w,7);if(big){cx.fillStyle='#8a8a8a';cx.fillRect(f.x-w/2,f.y-40,w,6)}cx.globalAlpha=1;lvStars(f.x,f.y+16,f.lv)}
function drawTent(x,y,col,e,i){cx.fillStyle='rgba(0,0,0,.15)';cx.beginPath();cx.ellipse(x,y,46,12,0,0,7);cx.fill();
 cx.fillStyle=col;cx.beginPath();cx.moveTo(x-44,y);cx.lineTo(x,y-62);cx.lineTo(x+44,y);cx.closePath();cx.fill();cx.fillStyle='rgba(31,42,90,.35)';cx.beginPath();cx.moveTo(x-12,y);cx.lineTo(x,y-34);cx.lineTo(x+12,y);cx.closePath();cx.fill();
 dEmo(e,x+40,y-18-Math.abs(Math.sin(clock*3+i))*6,30)}
function drawFlag(x,y,col){cx.fillStyle='#8a5a2b';cx.fillRect(x-2,y-70,4,70);cx.fillStyle=col;const w=Math.sin(clock*4+x)*4;cx.beginPath();cx.moveTo(x+2,y-70);cx.quadraticCurveTo(x+20,y-64+w,x+36,y-58);cx.lineTo(x+2,y-46);cx.closePath();cx.fill()}
function drawPet(pt){const sz=[26,32,40][pt.stage]||30,b=Math.abs(Math.sin(clock*7+pt.id))*4;
 cx.fillStyle='rgba(0,0,0,.13)';cx.beginPath();cx.ellipse(pt.x,pt.y,sz*.45,sz*.15,0,0,7);cx.fill();
 dEmo(PETK[pt.k][pt.stage],pt.x,pt.y-sz*.5-b,sz);
 if(pt.need){const bx=pt.x+sz*.5,by=pt.y-sz-30;cx.fillStyle='#fff';cx.beginPath();cx.arc(bx,by,17,0,7);cx.moveTo(bx-8,by+12);cx.lineTo(bx-14,by+22);cx.lineTo(bx-1,by+15);cx.fill();dEmo(NEED_E[pt.need]||'💗',bx,by,22)}}
function drawFire(){cx.fillStyle='#8a8a8a';for(let i=0;i<8;i++){const a=i/8*6.28;cx.beginPath();cx.arc(CX+Math.cos(a)*36,CY+Math.sin(a)*16,9,0,7);cx.fill()}
 cx.fillStyle='#8a5a2b';cx.save();cx.translate(CX,CY-6);cx.rotate(.4);cx.fillRect(-30,-6,60,12);cx.rotate(-.8);cx.fillRect(-30,-6,60,12);cx.restore();
 const lv=V.fireLv||1,k=Math.max(.35,V.fire/100)*(1+.12*(lv-1));const f=1+Math.sin(clock*10)*.07;dEmo('🔥',CX,CY-34*k-8,70*k*f);
 if(V.fireReady)dEmo('❓',CX+46,CY-110,30);
 // 체력 고리
 cx.lineWidth=7;cx.strokeStyle='rgba(31,42,90,.35)';cx.beginPath();cx.arc(CX,CY-30,62,Math.PI*.8,Math.PI*2.2);cx.stroke();
 cx.strokeStyle=V.fire>50?'#ffc23a':V.fire>25?'#ff8a3d':'#ff4f7b';cx.beginPath();cx.arc(CX,CY-30,62,Math.PI*.8,Math.PI*.8+Math.PI*1.4*V.fire/100);cx.stroke();
 // 불꽃 게이지(나무 넣은 만큼) + 단계
 if(lv<FIRE_MAX){cx.lineWidth=5;cx.strokeStyle='rgba(255,255,255,.4)';cx.beginPath();cx.arc(CX,CY-30,72,Math.PI*.8,Math.PI*2.2);cx.stroke();cx.strokeStyle='#ff6fd8';cx.beginPath();cx.arc(CX,CY-30,72,Math.PI*.8,Math.PI*.8+Math.PI*1.4*Math.min(1,V.fireXp/fireNeed(lv)));cx.stroke()}
 cx.font='bold 17px Jua,sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(31,42,90,.8)';const s='Lv '+lv;cx.strokeText(s,CX,CY+38);cx.fillStyle='#ffe066';cx.fillText(s,CX,CY+38)}
function drawPlayer(p,mine){const img=SPR[p.char];
 cx.fillStyle='rgba(0,0,0,.15)';cx.beginPath();cx.ellipse(p.x,p.y,24,8,0,0,7);cx.fill();
 if(mine){cx.strokeStyle='rgba(255,255,255,.8)';cx.lineWidth=3;cx.beginPath();cx.ellipse(p.x,p.y,30,11,0,0,7);cx.stroke()}
 if(p.rideE&&!p.down)dEmo(p.rideE,p.x+(p.face<0?-4:4),p.y-20,62);
 const mvk=mine&&myMove?myMove.k:p.mv,jy=mvk==='jump'?(mine&&myMove?Math.sin(Math.PI*Math.min(1,myMove.t/PAD_T))*90:Math.abs(Math.sin(clock*5))*60):0;
 if(mvk==='sled')dEmo('🛷',p.x,p.y-6,58);if(mvk==='cart')dEmo('🚃',p.x,p.y-18,78);
 cx.save();cx.translate(p.x,p.y-(p.rideE&&!p.down?30:0)-jy-(mvk==='cart'?34:0));if(p.down){cx.rotate(1.35*p.face);cx.globalAlpha=.75}else if(p.roll||mine&&myRoll.t>0){cx.translate(0,-30);cx.rotate(clock*22*(p.face||1));cx.translate(0,30)}
 const wa=p.wamt||0,wp=p.wph||0,step=Math.abs(Math.sin(wp));
 if(!p.down&&p.em){if(p.em==='dance')cx.rotate(Math.sin(clock*12)*.28);else if(p.em==='jump')cx.translate(0,-Math.abs(Math.sin(clock*9))*34);else if(p.em==='bow')cx.rotate(.38*(p.face||1))}
 const bob=p.down?0:-step*7*wa+Math.sin(clock*3)*1.2*(1-wa),hh=78,ww=hh*160/190;
 if(!p.down)cx.rotate(Math.sin(wp)*.08*wa);const fs=p.fs==null?(p.face<0?-1:1):(Math.abs(p.fs)<.15?.15*Math.sign(p.fs||1):p.fs);
 cx.scale(fs*(1+.04*step*wa),1-.05*step*wa);
 if(p.hurt&&!p.down&&Math.floor(clock*12)%2)cx.globalAlpha=.45;
 const LK=p.look||{};if(LK.cape){const ci=CAMPL.lookItem('cape',LK.cape);cx.fillStyle=ci[1];cx.beginPath();cx.moveTo(-ww*.26,-hh*.6+bob);cx.lineTo(ww*.14,-hh*.6+bob);cx.lineTo(ww*.24,-hh*.06+bob);cx.lineTo(-ww*.4,-hh*.06+bob);cx.closePath();cx.fill()}
 if(LK.back)dEmo(CAMPL.lookItem('back',LK.back)[1],-ww*.38,-hh*.5+bob,LK.back==='wings'?40:30);
 if(img)cx.drawImage(img,-ww/2,-hh+bob,ww,hh);else{cx.fillStyle='#fff';cx.beginPath();cx.arc(0,-30,26,0,7);cx.fill()}
 if(LK.hat)dEmo(CAMPL.lookItem('hat',LK.hat)[1],0,-hh+6+bob,LK.hat==='flower'||LK.hat==='bow'?26:34);
 cx.restore();cx.globalAlpha=1;
 if(p.em&&!p.down){const E=CAMPL.EMOS.find(e=>e[0]===p.em);if(E){if(p.em==='wave')dEmo('👋',p.x+(p.face||1)*36,p.y-72+Math.sin(clock*14)*6,34);else if(p.em==='clap')dEmo('👏',p.x,p.y-118,30*(1+.15*Math.abs(Math.sin(clock*10))));else if(p.em==='love')dEmo('💖',p.x,p.y-118-((clock*30)%20),30);else if(p.em==='dance')dEmo('🎵',p.x+22,p.y-118-((clock*40)%30),24);label(E[2],p.x,p.y-142,16,'#ffe066')}}
 if(p.quiz){cx.strokeStyle='rgba(120,200,255,.9)';cx.lineWidth=4;cx.beginPath();cx.arc(p.x,p.y-38,50,0,7);cx.stroke();dEmo('❓',p.x,p.y-104,30)}
 else if(p.down){dEmo('💫',p.x,p.y-60,30);cx.font='bold 18px Jua,sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='#fff';cx.strokeText('도와줘!',p.x,p.y-84);cx.fillStyle='#ff4f7b';cx.fillText('도와줘!',p.x,p.y-84)}
 else{const m=p.mhp||3;for(let i=0;i<m;i++)dEmo(i<p.hp?'❤️':'🤍',p.x-(m-1)*10+i*20,p.y-92,16)}
 const ro=ROLES.find(r=>r[0]===p.role);
 cx.font='bold 16px Jua,sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='rgba(31,42,90,.7)';const nm=(ro?ro[2]+' ':'')+(mine?'나':'친구');cx.strokeText(nm,p.x,p.y+22);cx.fillStyle='#fff';cx.fillText(nm,p.x,p.y+22)}
/* 구름 몬스터: 등불·모닥불·친구 가까이에서만 잘 보여요 */
function seen(m){if(Math.hypot(m.x-CX,m.y-CY)<fireR(V.fireLv,V.saved.includes('owl'),(V.x||{}).ZL,((V.x||{}).BKS||{})[3]==='a'))return true;if(V.torches.some(t=>t.l&&!t.out&&Math.hypot(t.x-m.x,t.y-m.y)<230))return true;return V.players.some(p=>p&&p.on&&Math.hypot(p.x-m.x,p.y-m.y)<150)}
/* 보스 머리 위: 왕관, 큰 체력 줄(숫자), 약점 반짝임 */
function drawBossTop(m,y0,r){dEmo(m.k==='moonboss'?'🌙':'👑',m.x,y0-r*1.9,46);
 if(m.fx===3){cx.globalAlpha=.5+.3*Math.sin(clock*12);cx.strokeStyle='#ffe066';cx.lineWidth=8;cx.beginPath();cx.arc(m.x,y0-r*.9,r*1.25,0,7);cx.stroke();cx.globalAlpha=1;dEmo('✨',m.x+r,y0-r*1.6,34)}
 const bw=170,by=y0-r*2.6;cx.fillStyle='rgba(31,42,90,.6)';rrect(m.x-bw/2-3,by-3,bw+6,18,9);cx.fill();cx.fillStyle=m.fx===3?'#ffe066':'#a68cff';rrect(m.x-bw/2,by,Math.max(8,bw*m.hp/m.mhp),12,6);cx.fill();label(Math.ceil(m.hp)+' / '+m.mhp,m.x,by-8,15)}
/* 🗼 탑 그리기: 나무 기둥 + 지붕(탑 색) + 위에 앉은 친구. 키우면 갈래 그림. 낮에 가까이 가면 닿는 거리 점선 */
const TOWC={arrow:'#ff9f43',water:'#5ab0f0',song:'#ff8fc8',light:'#ffd76e'};
function drawTower(t){const T=TOWERS[t.k],me=V.players[myId],mx=ROLE==='guest'?local.x:me&&me.x,my=ROLE==='guest'?local.y:me&&me.y;
 if(V.ph==='day'&&me&&Math.hypot(mx-t.x,my-t.y)<180){cx.save();cx.setLineDash([10,10]);cx.strokeStyle='rgba(255,255,255,.7)';cx.lineWidth=3;cx.beginPath();cx.ellipse(t.x,t.y,towR(t),towR(t)*.75,0,0,7);cx.stroke();cx.restore()}
 shadow(t.x,t.y,26);cx.fillStyle='#a8763e';cx.fillRect(t.x-12,t.y-62,24,62);cx.fillStyle='#8a5a2b';cx.fillRect(t.x-12,t.y-30,24,5);cx.fillRect(t.x-12,t.y-50,24,4);
 cx.fillStyle='#c48a4a';cx.beginPath();cx.ellipse(t.x,t.y-64,30,10,0,0,7);cx.fill();
 const bob=t.on?Math.sin(clock*14)*3:Math.sin(clock*2+t.id)*1.5;dEmo(FR(T.fr)[1],t.x,t.y-84+bob,36);
 cx.fillStyle=TOWC[t.k];cx.beginPath();cx.moveTo(t.x-28,t.y-104);cx.lineTo(t.x,t.y-128);cx.lineTo(t.x+28,t.y-104);cx.closePath();cx.fill();
 dEmo(T.e,t.x,t.y-18,18);if(t.br)dEmo(T[t.br][1],t.x+24,t.y-120,18);
 if(t.k==='song'&&t.on)dEmo('🎵',t.x-26,t.y-120-((clock*40)%30),16)}
/* 🌙 오늘 밤 카드 그리기: 🪺 둥지, ✨ 반딧불, 🎁 선물(떨어지기 전엔 그림자), 🐾 퍼레이드 */
function drawNc(items,vis){
 if(V.nest&&vis(V.nest)){const n=V.nest;items.push([n.y,()=>{shadow(n.x,n.y,30);dEmo('🪺',n.x,n.y-22,48);dEmo('🥚',n.x,n.y-38+Math.sin(clock*3)*2,22);
  const bw=70;cx.fillStyle='rgba(31,42,90,.5)';cx.fillRect(n.x-bw/2,n.y-72,bw,8);cx.fillStyle='#7ee081';cx.fillRect(n.x-bw/2,n.y-72,bw*Math.max(0,n.hp)/n.mhp,8)}])}
 (V.gb||[]).forEach(g=>{if(!vis(g))return;items.push([g.y,()=>{if(g.fall){const k=.5+.5*Math.sin(clock*8);cx.fillStyle=`rgba(31,42,90,${.15+.15*k})`;cx.beginPath();cx.ellipse(g.x,g.y,30,10,0,0,7);cx.fill();dEmo('🎁',g.x,g.y-120-Math.sin(clock*6)*8,30)}else{shadow(g.x,g.y,24);dEmo('🎁',g.x,g.y-22+Math.abs(Math.sin(clock*4))*-4,38)}}])});
 (V.pa||[]).forEach(a=>{const q=ROLE==='guest'?smooth('pa'+a.id,a):a;if(!vis(q))return;items.push([q.y,()=>{shadow(q.x,q.y,18);dEmo(a.k,q.x,q.y-22-Math.abs(Math.sin(clock*8+a.id))*6,36);dEmo('🎈',q.x+14,q.y-62,20);
  if(a.hp<a.mhp){cx.fillStyle='rgba(31,42,90,.5)';cx.fillRect(q.x-20,q.y-80,40,6);cx.fillStyle='#ffd76e';cx.fillRect(q.x-20,q.y-80,40*Math.max(0,a.hp)/a.mhp,6)}}])})}
function drawFireflies(){(V.ff||[]).forEach(f=>{const q=ROLE==='guest'?smooth('ff'+f.id,f):f,a=.6+.4*Math.sin(clock*6+f.id);const g=cx.createRadialGradient(q.x,q.y,0,q.x,q.y,26);g.addColorStop(0,`rgba(255,240,120,${a})`);g.addColorStop(1,'rgba(255,240,120,0)');cx.fillStyle=g;cx.beginPath();cx.arc(q.x,q.y,26,0,7);cx.fill();cx.fillStyle='#fff7b0';cx.beginPath();cx.arc(q.x,q.y,4,0,7);cx.fill()})}
/* 🌑 몽실 그림자 그리기: 보라 털뭉치 + 큰 눈 + 분홍 볼(무섭지 않게). 빛을 받으면 동그란 입으로 깜짝, 점점 밝아지고 작아지며 반짝이가 붙어요 */
let BPOS=[],SHPOS=[],ncSaid='';
function beamA(p,i){if(i===myId&&ROLE==='guest'&&!p.as)return local.la||0;return p.ba||0}
function drawShade(m,d){const big=d.shade===2,k=(m.lit|0)/9,r=d.r*(1-.3*k),bob=Math.sin(clock*3+m.id)*4,y0=m.y-r-6+bob;
 cx.fillStyle='rgba(0,0,0,.18)';cx.beginPath();cx.ellipse(m.x,m.y,r,r*.3,0,0,7);cx.fill();
 const col=`rgb(${Math.round(80+150*k)},${Math.round(62+150*k)},${Math.round(138+100*k)})`;
 cx.save();cx.translate(m.x+(m.lt?Math.sin(clock*40)*2:0),y0);cx.globalAlpha=.94;cx.fillStyle=col;
 for(let i=0;i<7;i++){const a=i/7*6.283+clock*.8;cx.beginPath();cx.arc(Math.cos(a)*r*.55,Math.sin(a)*r*.45,r*(.55+.08*Math.sin(clock*2+i)),0,7);cx.fill()}
 cx.beginPath();cx.arc(0,0,r*.85,0,7);cx.fill();cx.globalAlpha=1;drawShadeFace(r,m.lt,false);cx.restore();
 SHPOS.push({x:m.x,y:y0,r,lt:m.lt});
 for(let i=0;i<Math.ceil(k*6);i++){const a=i*1.05+clock*2;dEmo('✨',m.x+Math.cos(a)*r*1.3,y0+Math.sin(a)*r*1.1,14)}
 if(big){const n=m.ln|0;dEmo(n>=1?'💡':'⚪',m.x-17,y0-r-28,24);dEmo(n>=2?'💡':'⚪',m.x+17,y0-r-28,24)}}
function drawShadeFace(r,surp,eyesOnly){const ex=r*.33,ey=-r*.12,er=r*.2;
 cx.fillStyle='#fff';[-1,1].forEach(s=>{cx.beginPath();cx.ellipse(s*ex,ey,er,er*1.15,0,0,7);cx.fill()});
 cx.fillStyle='#1f2a5a';[-1,1].forEach(s=>{cx.beginPath();cx.arc(s*ex+(surp?0:er*.15),ey+er*.15,er*(surp?.35:.55),0,7);cx.fill()});
 cx.fillStyle='#fff';[-1,1].forEach(s=>{cx.beginPath();cx.arc(s*ex-er*.2,ey-er*.25,er*.22,0,7);cx.fill()});
 if(eyesOnly)return;
 cx.fillStyle='rgba(255,140,180,.6)';[-1,1].forEach(s=>{cx.beginPath();cx.ellipse(s*r*.55,r*.18,r*.13,r*.08,0,0,7);cx.fill()});
 cx.strokeStyle='#1f2a5a';cx.lineWidth=Math.max(2,r*.07);cx.beginPath();if(surp)cx.arc(0,r*.32,r*.1,0,7);else cx.arc(0,r*.16,r*.14,.2,2.94);cx.stroke()}
function drawMon(m){const d=MON[m.k],r=d.r;
 if(d.shiny){const g=cx.createRadialGradient(m.x,m.y-r,0,m.x,m.y-r,r*3.2);g.addColorStop(0,'rgba(255,226,110,.8)');g.addColorStop(1,'rgba(255,226,110,0)');cx.fillStyle=g;cx.beginPath();cx.arc(m.x,m.y-r,r*3.2,0,7);cx.fill();dEmo('✨',m.x+Math.cos(clock*3+m.id)*r*1.6,m.y-r*1.2+Math.sin(clock*4)*r,16)}
 if(d.shade){drawShade(m,d);return}
 if(d.mole&&m.bits&2){shadow(m.x,m.y,r);cx.fillStyle='#8a6a48';cx.beginPath();cx.ellipse(m.x,m.y-4,r*1.1,r*.55,0,Math.PI,0);cx.fill();cx.fillStyle='#a8845c';for(let i=0;i<3;i++){cx.beginPath();cx.arc(m.x-r*.6+i*r*.6,m.y-6-Math.abs(Math.sin(clock*9+i+m.id))*8,4,0,7);cx.fill()}return}
 if(d.e){const fly=d.fly,y0=(fly?m.y-34-Math.sin(clock*4+m.id)*6:m.y)-(m.bits&4?46:0),b=Math.abs(Math.sin(clock*(m.k==='spike'?14:7)+m.id))*(fly?0:4),sz=r*2.5;
  cx.fillStyle='rgba(0,0,0,.15)';cx.beginPath();cx.ellipse(m.x,m.y,r,r*.3,0,0,7);cx.fill();
  if(d.hide&&!seen(m))cx.globalAlpha=.16;if(d.ghost)cx.globalAlpha=m.bits&1?.2:.88;
  if(d.heal&&m.bits&8){cx.strokeStyle='rgba(90,220,120,.8)';cx.lineWidth=5;cx.beginPath();cx.arc(m.x,y0-r*.9,r*2.2,0,7);cx.stroke()}
  if(fly){cx.strokeStyle='rgba(255,255,255,.8)';cx.lineWidth=2;cx.beginPath();cx.moveTo(m.x,y0+r*.2);cx.lineTo(m.x+Math.sin(clock*5+m.id)*6,m.y-6);cx.stroke()}
  cx.save();cx.translate(m.x,y0-r*.9-b);if(m.k==='ghost')cx.translate(Math.sin(clock*3+m.id)*5,Math.sin(clock*2+m.id)*6);if(m.k!=='spike'&&m.k!=='cloud'&&m.k!=='snowkid'&&m.k!=='ghost')cx.scale(-(m.f||1),1);else if(m.k==='spike')cx.rotate(clock*(m.f||1)*9);dEmo(d.e,0,0,sz);cx.restore();
  if(m.flash){cx.globalAlpha=.55;cx.fillStyle='#fff';cx.beginPath();cx.arc(m.x,y0-r*.9,r*1.05,0,7);cx.fill()}
  cx.globalAlpha=1;
  if(m.fx===1)dEmo('🧊',m.x+r*.8,y0-r*2,20);else if(m.fx===2)dEmo('🍯',m.x+r*.8,y0-r*2,18);
  if(BOSS[m.k]){drawBossTop(m,y0,r);return}
  if(m.hp<m.mhp&&!(d.hide&&!seen(m))&&!(d.ghost&&m.bits&1)){cx.fillStyle='rgba(31,42,90,.5)';cx.fillRect(m.x-r,y0-r*2.3-8,r*2,6);cx.fillStyle='#ff4f7b';cx.fillRect(m.x-r,y0-r*2.3-8,r*2*m.hp/m.mhp,6)}
  return}
 const sq=1+Math.sin(clock*7+m.id)*.08;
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
 if(BOSS[m.k])drawBossTop(m,y0,r);
 if(m.k==='wslime')label(m.w||'',m.x,y0-r*2-22,20,'#ffe066');
 if(m.fx===1)dEmo('🧊',m.x+r*.8,y0-r*1.9,20);else if(m.fx===2)dEmo('🍯',m.x+r*.8,y0-r*1.9,18);
 if(m.hp<m.mhp&&!BOSS[m.k]){cx.fillStyle='rgba(31,42,90,.5)';cx.fillRect(m.x-r,y0-r*2-8,r*2,6);cx.fillStyle='#ff4f7b';cx.fillRect(m.x-r,y0-r*2-8,r*2*m.hp/m.mhp,6)}}

/* ---------- 위쪽 정보 ---------- */
let hudT=0,hintLine='',pKey='';const sigSeen=new Set();
/* 길 잃은 친구 길 안내: 내 자리에서 본 방향을 영어로 */
function hintFor(x,y,l){const dx=l.x-x,dy=l.y-y;if(Math.hypot(dx,dy)<280)return ['Near the big tree!','🌳'];if(Math.abs(dx)>Math.abs(dy))return dx<0?['Go left!','⬅️']:['Go right!','➡️'];return dy<0?['Go up!','⬆️']:['Go down!','⬇️']}
/* 3탄 미니맵: 나(흰색)·친구(분홍)·몬스터(빨강)·몬스터 오는 쪽(⚠️)·길 잃은 친구(노랑) */
const MINI={w:168,h:118};
function drawMini(me){const c=$('mini');if(!c||!V)return;const top=document.querySelector('#game .top');const t=(top?top.getBoundingClientRect().bottom:50)+6;if(c.dataset.t!==String(t|0)){c.dataset.t=String(t|0);c.style.top=(t|0)+'px'}
 const d=Math.min(2,devicePixelRatio||1);if(c.width!==MINI.w*d){c.width=MINI.w*d;c.height=MINI.h*d}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);
 const sx=MINI.w/W,sy=MINI.h/H,X=v=>v*sx,Y=v=>v*sy;
 x.clearRect(0,0,MINI.w,MINI.h);x.fillStyle=V.ph==='night'||V.ph==='fail'?'rgba(40,60,110,.82)':'rgba(110,180,90,.85)';x.fillRect(0,0,MINI.w,MINI.h);
 ZONES.forEach((Z,i)=>{const [x0,y0,x1,y1]=Z.r;x.globalAlpha=V.ph==='night'||V.ph==='fail'?.35:.85;x.fillStyle=Z.c;x.beginPath();x.ellipse(X((x0+x1)/2),Y((y0+y1)/2),X((x1-x0)*.55),Y((y1-y0)*.55),0,0,7);x.fill();x.globalAlpha=1;
  const on=((V.x&&V.x.TP)||[]).includes(Z.k);x.fillStyle=on?'#8f7cf0':'#888';x.fillRect(X(TPS[i].x)-2.5,Y(TPS[i].y)-2.5,5,5)});
 x.fillStyle='#5fb7e8';x.beginPath();x.ellipse(X(ISL2.x),Y(ISL2.y),X(SEA_R),Y(SEA_R),0,0,7);x.fill();x.fillStyle='#e9d29c';x.beginPath();x.ellipse(X(ISL2.x),Y(ISL2.y),X(ISL2.r),Y(ISL2.r),0,0,7);x.fill();
 x.fillStyle='#5fb7e8';x.fillRect(X(CREEK.x-30),Y(CREEK.y0),X(60),Y(CREEK.y1-CREEK.y0));x.beginPath();x.ellipse(X(POND.x),Y(POND.y),X(100),Y(66),0,0,7);x.fill();x.beginPath();x.arc(X(ISLE.x),Y(ISLE.y),X(ISLE.r),0,7);x.fill();
 x.fillStyle=(((V.x||{}).GK)||[0])[0]>=2?'#ffb3d1':'#9bbf8a';x.fillRect(X(GDN.x0),Y(GDN.y0),X(GDN.x1-GDN.x0),Y(GDN.y1-GDN.y0));x.fillStyle='#f7fbff';x.fillRect(X(SLOPE.x0),Y(SLOPE.y0),X(SLOPE.x1-SLOPE.x0),Y(SLOPE.y1-SLOPE.y0));x.fillStyle='#c8a46a';x.fillRect(X(BLOT.x0),Y(BLOT.y0),X(BLOTW),Y(BLOTH));x.fillStyle='#f2dfae';x.beginPath();x.ellipse(X(CX),Y(CY),X(170),Y(118),0,0,7);x.fill();x.fillStyle='#ff8a3d';x.beginPath();x.arc(X(CX),Y(CY),4,0,7);x.fill();
 {const fw=V.fw||[];if(fw.some(w=>w.lv)){x.lineWidth=2.2;fw.forEach((w,i)=>{if(!w.lv)return;x.strokeStyle=w.hp<=0?'#ff5b6e':isGate(i)?'#ffe28a':['','#a06a3a','#c9ced6','#e0704e'][w.lv];x.beginPath();x.ellipse(X(CX),Y(CY),X(FW_RX),Y(FW_RY),0,fwA(i)-Math.PI/FW_N,fwA(i)+Math.PI/FW_N);x.stroke()})}}
 x.fillStyle='#ffc23a';V.torches.forEach(o=>{if(!o.out){x.fillRect(X(o.x)-1.5,Y(o.y)-1.5,3,3)}});
 if(V.ph==='day'&&V.t<25||V.ph==='night')V.sides.forEach(s=>{const p=SIDEP[s];if(!p)return;x.font='13px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('⚠️',Math.max(8,Math.min(MINI.w-8,X(p[0]))),Math.max(8,Math.min(MINI.h-8,Y(p[1]))))});
 x.fillStyle='#fff';(V.tow||[]).forEach(t=>x.fillRect(X(t.x)-3,Y(t.y)-3,6,6));if(V.nest){x.fillStyle='#7ee081';x.beginPath();x.arc(X(V.nest.x),Y(V.nest.y),4,0,7);x.fill()}x.fillStyle='#ff9ec0';(V.gb||[]).forEach(g=>{x.fillRect(X(g.x)-2.5,Y(g.y)-2.5,5,5)});x.fillStyle='#ffd76e';(V.pa||[]).forEach(a=>{x.beginPath();x.arc(X(a.x),Y(a.y),3,0,7);x.fill()});
 V.mons.forEach(m=>{x.fillStyle=MON[m.k].shiny?'#ffd23a':MON[m.k].shade?'#b48cff':'#ff3b5c';x.beginPath();x.arc(X(m.x),Y(m.y),BOSS[m.k]||m.k==='bigshadow'||MON[m.k].shiny?5:2.4,0,7);x.fill()});
 if(V.lost){x.fillStyle='#ffe066';x.beginPath();x.arc(X(V.lost.x),Y(V.lost.y),3.5,0,7);x.fill()}
 V.players.forEach((o,i)=>{if(!o||!o.on)return;const q=i===myId&&me?me:o;x.fillStyle=i===myId?'#fff':'#ff6f9f';x.strokeStyle='#1f2a5a';x.lineWidth=1.5;x.beginPath();x.arc(X(q.x),Y(q.y),4.2,0,7);x.fill();x.stroke()});
 x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2;x.strokeRect(1,1,MINI.w-2,MINI.h-2)}
function hud(dt){hudT-=dt;if(hudT>0||!V)return;hudT=.2;
 const ph=V.ph,me=V.players[myId];
 {const E=(V.x||{}).EN;$('nightN').textContent=V.en||E?`🌌 ${V.night}${E&&E[1]?' · 최고 '+E[1]:''}`:`${V.night>LAST?LAST:V.night}/${LAST}`}
 const len=ph==='night'?nightLen(V.night):DAY_LEN;
 const boss=V.mons.find(m=>BOSS[m.k]);const wi=V.weather==='rain'?' 🌧️':V.weather==='snow'?' ❄️':V.rainbow&&ph==='day'?' 🌈':'';
 if(boss){$('phase').textContent=BOSS[boss.k].n;$('tbar').style.width=(100*boss.hp/boss.mhp)+'%';$('tbar').className='bar boss'}
 else{$('phase').textContent=(ph==='day'?`☀️ 낮 ${Math.ceil(V.t)}초`:ph==='night'?`🌙 밤 ${Math.ceil(V.t)}초`+(V.wv?V.wv[0]===0?` · 🌊 ${Math.max(0,Math.ceil(V.t-V.wv[1]))}초 뒤`:V.wv[0]<3?' · 🌊 큰 물결!':'':''):ph==='dawn'?'🌅 아침':ph==='fail'?'💫':'')+wi;$('tbar').style.width=(ph==='day'||ph==='night'?100*Math.max(0,V.t)/len:100)+'%';$('tbar').className='bar '+(ph==='night'?'night':'day')}
 $('fireV').textContent=V.fire;$('fireL').textContent=V.fireLv;$('fireBar').style.width=V.fire+'%';
 const X=V.x||{},on2=V.players.filter(o=>o&&o.on).length>1;
 $('inv').innerHTML=INV.filter(([k],i)=>i<4||(V.inv[k]|0)>0).map(([k,e])=>`<span class="iv">${e}${BAGK.includes(k)&&(V.inv[k]|0)>=capOf(k)?`<b class="full">${V.inv[k]|0}/${capOf(k)}</b>`:`<b>${V.inv[k]|0}</b>`}</span>`).join('')+(me&&me.pw&&PWS[me.pw]?`<span class="iv">${PWS[me.pw][0]} ${PWS[me.pw][1]}</span>`:'')+(ph==='day'&&on2?`<span class="iv">🧰 ${toolsOf(V,myId).map(t=>TOOLE[t]).join('')}</span>`:'')+`<span class="iv">🃏<b>${V.wc}</b>${V.gold?` 🌟<b>${V.gold}</b>`:''}</span>`+(V.saved.length?`<span class="iv">${V.saved.map(k=>FR(k)[1]).join('')}</span>`:'');
 const mate=V.players.find((p,i)=>p&&p.on&&i!==myId);
 $('mate').textContent=ROLE==='solo'?'혼자 하기':mate?(mate.down?'친구: 도와줘! 💫':mate.quiz?'친구: 문제 푸는 중 ❓':'친구: '+'❤️'.repeat(mate.hp)):'친구 기다리는 중…';
 $('skipB').hidden=ph!=='day'||V.t<5;
 const p=me&&{...me,x:ROLE==='guest'?local.x:me.x,y:ROLE==='guest'?local.y:me.y};
 if(V.lost&&p&&ph!=='win'){const [s,e]=hintFor(p.x,p.y,V.lost);hintLine=s;$('hintP').hidden=false;$('hintP').innerHTML=`🧭 ${FR(V.lost.k)[1]} <span class="en">${esc(s)}</span> ${e}`}else{hintLine='';$('hintP').hidden=true}
 curCtx=context(V,p,V.players.filter(Boolean).map(o=>o.id===myId?p:o));
 const ab=$('actB');ab.innerHTML=curCtx?`<span class="ai">${curCtx.e||({open:'🎁',revive:'💖',self:'💖',hit:'💥',shoot:'🏹',wait:'💫'}[curCtx.k]||'')}</span>${curCtx.l}`:'<span class="ai">✋</span>행동';ab.classList.toggle('dim',!curCtx||curCtx.k==='wait'||curCtx.k==='info');
 $('careB').hidden=!careNear(V,p)||ph==='win';
 {const b=$('supB');if(b){const show=!!me&&ph==='night'&&!me.down;b.hidden=!show;if(show){const sg=me.sg|0,full=sg>=100,team=full&&V.players.some(q=>q&&q.id!==me.id&&q.on&&(q.sg|0)>=100);b.style.setProperty('--p',sg);b.classList.toggle('full',full);const t=team?'합동!':full?'필살기!':sg+'%';if(b.dataset.t!==t){b.dataset.t=t;b.querySelector('b').textContent=t}}}}
 {const b=$('rollB');if(b){b.hidden=!(me&&!me.down&&(ph==='night'||ph==='day'));b.classList.toggle('cd',myRoll.cd>0)}}
 {const b=$('rideB');if(b){const can=!!me&&!me.down&&ph!=='win'&&(!!me.rideE||V.pets.some(o=>o.stage>=2&&!o.rd));b.hidden=!can;if(can){const t=me.rideE?'내리기':'타기';if(b.dataset.t!==t){b.dataset.t=t;b.innerHTML=`<span>${me.rideE||'🐴'}</span>${t}`}}}}
 {const TQ=X.TQ,el=$('tqP');if(el){if(TQ&&!TQ[4]&&ph==='day'){const line=tqLine(TQ,TQ[3]),k=LM[TQ[TQ[3]]];const easy=ME.level==='easy';const h=`📜 <span class="en">${esc(line)}</span>${easy?' '+k[1]:''}`;if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h;el.dataset.say=line}el.hidden=false}else{el.hidden=true;el.dataset.say=''}}}
 {const n=stkLoad().length,el=$('stkB');if(el&&el.dataset.n!==String(n)){el.dataset.n=String(n);el.textContent='🏅 '+n}}
 /* 🔁 무기: 열린 무기가 둘 이상이면 보여요 */
 {const b=$('flB'),show=!!me&&FL_ON(V.night)&&(V.ph==='night'||V.ph==='fail');b.hidden=!show;if(show){b.classList.toggle('on',!!me.fl);b.querySelector('.fbt').textContent=me.fl?'끄기':'켜기';const bi=b.querySelector('.bat>i');bi.style.width=Math.max(0,Math.min(100,me.bat))+'%';bi.style.background=me.bat<25?'#ff4f7b':'#7ee081'}}
 {const wo=wpOpen(V),b=$('wpB');b.hidden=wo.length<2||ph==='win';if(!b.hidden&&me){const W=WEAP.find(w=>w[0]===me.wp)||WEAP[0];const k=W[0]+(me.star|0);if(b.dataset.k!==k){b.dataset.k=k;b.innerHTML=`<span>${W[1]}</span>${W[2]}${W[0]==='star'?`<small>${'⭐'.repeat(me.star|0)}${'☆'.repeat(3-(me.star|0))}</small>`:''}`}}}
 drawMini(p);eightHud(me,p);
 /* 🛡️ 밤 역할 · 🗺️ 보물 지도 안내 */
 upSync(me);
 {const el=$('upP'),t=upPillText();el.hidden=!t||ph==='win';if(el.textContent!=='🃏'+t)el.textContent='🃏'+t}
 {const el=$('ncP'),C0=NCARDS[V.nc];el.hidden=!C0||ph==='win';if(C0){const t=C0.e+' '+C0.en+(V.nc==='firefly'&&ph==='night'?' · '+V.ffN:'');if(el.textContent!==t)el.textContent=t;if(ncSaid!==V.nc+V.night&&ph==='day'){ncSaid=V.nc+V.night;setTimeout(()=>{try{CAMPW.speak(C0.en)}catch(e){}},1800)}}}
 {const nr=V.nr,el=$('roleP');if(nr&&ph==='night'&&!nr[4]){const mine=[];if(nr[0]===myId)mine.push('🌼 함정 1개'+(nr[2]?' ✓':''));if(nr[1]===myId)mine.push('🚧 울타리 1개'+(nr[3]?' ✓':''));el.hidden=!mine.length;el.textContent='🛡️ 내 일: '+mine.join(' · ')}else el.hidden=true}
 {const tm=X.TM,el=$('mapP');if(tm&&!tm[3]&&ph==='day'&&p){const two=V.players.filter(o=>o&&o.on).length>1;let txt='',say='';
   if(!two){[say]=hintFor(p.x,p.y,{x:tm[0],y:tm[1]});txt=`🗺️ 보물 X: <span class="en">${esc(say)}</span>`}
   else if(tm[2]===myId){const o=V.players.find((q,i)=>q&&q.on&&i!==myId);const d=o&&(disp['p'+o.id]||o);if(d){[say]=hintFor(d.x,d.y,{x:tm[0],y:tm[1]});txt=`🗺️ 친구에게 말해요: <span class="en">${esc(say)}</span>`}}
   else txt='🗺️ 친구가 보물 길을 알려 줘요';
   el.hidden=!txt;el.innerHTML=txt;el.dataset.say=say}else{el.hidden=true;el.dataset.say=''}}
 const CH=X.CH||[];$('chalP').hidden=!CH.length;if(CH.length)$('chalP').textContent=`📻 ⭐${CH.filter(c=>c.c>=c.n).length}/${CH.length}`;
 (V.sig||[]).forEach(s=>{if(!sigSeen.has(s.id)){sigSeen.add(s.id);const S0=D.SIGS.find(o=>o[0]===s.k);if(S0)CAMPW.speak(S0[1])}});
 if(CAMPD.isOpen()){const key=JSON.stringify(V.inv)+wver;if(key!==pKey){pKey=key;CAMPD.redraw({...V,x:W0.X||{}},toHost)}}else pKey='';
 tutTick(p);
}

/* ================= 튜토리얼(기기마다 한 번) ================= */
/* 첫 판 처음에 그림+짧은 말로 하나씩 알려 주고, 해 보면 다음으로 넘어가요. 새 요소는 처음 볼 때 한 번씩 알려 줘요. */
let TUT=LS.get(TUTKEY,{});if(typeof TUT!=='object'||!TUT)TUT={};
const tut={on:false,i:0,st:null,tip:null,tipT:0};
const TSTEPS=[
 {e:'🏕️',t:'루루 캠프에 온 걸 환영해요!',s:`같이 ${LAST}밤을 버텨요`,auto:3.5},
 {e:'👆',t:'왼쪽 화면을 누르고 밀어요',s:'캐릭터가 움직여요 (키보드는 화살표)',ok:s=>s.moved>90},
 {e:'🌳 ✋',t:'나무 옆에서 오른쪽 큰 버튼!',s:'나무 🪵 를 모아요',ok:s=>V.inv.wood>s.wood0},
 {e:'🔥 🪵',t:'모닥불 옆에서 🪵 불 키우기',s:'불이 커지면 밤이 더 밝아요',ok:s=>V.fireXp>s.fx0||V.fireLv>s.fl0},
 {e:'🎁',t:'🎁 상자를 열어요',s:'영어 문제를 맞히면 선물!',ok:s=>V.wc>s.wc0},
 {e:'🔨',t:'🔨 만들기',s:'횃불·울타리를 세워요',ok:s=>V.torches.length+V.fences.length>s.b0},
 {e:'🌙',t:'밤이 오면 몬스터가 와요',s:'모닥불을 지켜요',wait:()=>V.ph==='night',auto:4},
 {e:'💥',t:'💥 버튼으로 물리쳐요',s:'🏹 화살이 있으면 멀리 쏴요',auto:5},
 {e:'💖',t:()=>ROLE==='solo'?'쓰러지면 문제를 풀고 일어나요':'친구가 쓰러지면 옆에서 💖 살리기',s:'영어 문제 1개',auto:5},
 {e:'🎉',t:'잘했어요!',s:`이제 ${LAST}밤을 버텨요`,auto:3}];
/* 새 요소: 처음 볼 때 한 번만 */
const TIPS=[
 ['lost',()=>V.lost&&V.ph==='day','🧭','길 잃은 친구가 있어요!','위의 영어 길 안내를 따라가요'],
 ['egg',()=>V.eggs.length,'🥚','알이 있어요!','밤을 지나면 동물 친구가 태어나요'],
 ['need',()=>V.pets.some(p=>p.need),'🐣💬','동물 친구가 원하는 게 있어요','옆에 가면 생기는 💗 돌보기 버튼을 눌러요'],
 ['chal',()=>V.x&&V.x.CH&&V.x.CH.length&&V.ph==='day'&&V.t<DAY_LEN-8,'📻','오늘의 도전 3개','위의 📻 를 누르면 다시 들어요'],
 ['fest',()=>V.x&&V.x.FEST&&V.ph==='day','🎄🎁','축제 날이에요!','숲에 숨은 선물 5개를 찾아요'],
 ['mb',()=>V.x&&V.x.MB&&V.ph==='day'&&V.night>=2,'🔮','마법 상자가 있어요!','둘이 같이 가요. 한 명은 쪽지를 읽어 줘요'],
 ['sig',()=>ROLE!=='solo'&&V.ph==='day','💬','영어 신호 버튼','친구에게 영어로 불러요'],
 ['pot',()=>V.x&&V.x.OR&&V.x.OR.some(o=>!o.d)&&V.ph==='day','🍲','동물 친구 식당','친구 주문을 읽고 냄비에 넣어 요리해요'],
 ['garden',()=>V.ph==='day'&&V.night>=2,'🌱💧','캠프 아래 텃밭','씨를 심고 물을 주면 다음 날 자라요'],
 ['bridge',()=>V.br&&V.ph==='day'&&V.night>=3,'🪧🌉','오른쪽 위 표지판','색 발판을 밟으면 섬으로 가는 다리가 생겨요'],
 ['house',()=>V.ph==='day'&&V.night>=3,'🏗️','집 짓기','설계도를 듣고 친구의 집을 지어요'],
 ['fort9',()=>V.ph==='day'&&V.night>=2&&!(V.fw||[]).some(w=>w.lv),'🪵','요새 벽 짓기','모닥불 둘레 점선 자리에서 벽을 지어요'],
 ['plan9',()=>V.ph==='day'&&V.night>=2&&!((V.x||{}).BL9||[]).length,'📐','설계도 받기','🚩 깃발에서 설계도를 듣고 그 자리에 건물을 지어요'],
 ['wfix9',()=>(V.fw||[]).some(w=>w.lv&&w.hp<FWHP[w.lv]*.5),'🔨','다친 벽 고치기','벽 옆에서 🔨 를 누르고 숫자를 세요'],
 ['tow9',()=>V.ph==='night'&&((V.x||{}).WT||[]).some(Boolean),'🧗','망루에 올라가요','밤에 멀리 쏘고 멀리 보여요'],
 ['clup9',()=>{if(V.ph!=='day')return false;const s=clStat(V,(V.x||{}).CL9|0||1);return !!(s&&s.ok)},'🏯','캠프 등급을 올릴 수 있어요!','🚩 깃발에서 눌러요'],
 ['raft',()=>V.ph==='day'&&V.night>=3&&V.x&&V.x.SX&&!V.x.SX[0],'🛶','바닷가 왼쪽 아래 나루터','🟫 판자 3개와 🪵 나무 6개로 뗏목을 지어 비밀 섬에 가요'],
 ['ride',()=>V.pets.some(o=>o.stage>=2),'🐴','다 자란 동물 친구를 탈 수 있어요','🐴 타기 버튼을 누르면 빨리 달려요'],
 ['photo',()=>V.ph==='day'&&V.night>=2,'📸','캠프 왼쪽 위 사진관','같이 사진을 찍고 스티커를 붙여요'],
 ['tq',()=>V.ph==='day'&&V.x&&V.x.TQ&&!V.x.TQ[4]&&V.t<DAY_LEN-15,'📜','보물 지도 쪽지','위쪽 📜 영어를 읽고 그곳에 가요'],
 ['statue',()=>V.ph==='day'&&V.night>=2&&(V.inv.wood|0)+(V.inv.stone|0)>=12,'🗿','캠프 오른쪽 위에 큰 동상','남는 나무·돌을 넣어 쌓아요. 커질수록 모닥불이 세져요'],
 ['work',()=>V.ph==='day'&&V.night>=3&&((V.inv.wood|0)>=10||(V.inv.stone|0)>=10),'⚒️','나무·돌이 많이 남았어요','🔨 만들기에서 판자·벽돌로 바꾸고, 캠프 꾸미기·넓히기도 해 봐요'],
 ['fireq',()=>V.fireReady,'🔥❓','불꽃 문제!','둘 다 맞히면 불이 커져요'],
 ['daily',()=>V.chests.some(c=>c.g),'✨🎁','오늘의 깜짝 상자!','오늘의 단어를 맞혀 열어요'],
 ['stones',()=>V.ph==='day'&&!V.stoneDone&&V.night>=2,'🪨','오른쪽 냇가에 징검다리','글자 돌을 밟아 건너면 보물!'],
 ['weather',()=>V.weather||V.rainbow,'🌦️','날씨가 바뀌었어요','날씨 문제를 맞히면 선물!'],
 ['up',()=>V.ph==='day'&&V.night>=2&&V.torches.length+V.fences.length>0,'⬆️','횃불·울타리 옆에서 강화!','더 튼튼하고 세져요'],
 ['sides',()=>V.ph==='day'&&V.t<25,'⚠️','⚠️ 쪽에서 몬스터가 와요','그쪽을 지켜요'],
 ['trap',()=>V.ph==='day'&&V.night>=2&&V.t<DAY_LEN-20,'🌼🧊','함정을 만들 수 있어요!','🔨 만들기에서 골라 점선 길에 심어요'],
 ['mini',()=>V.ph==='day'&&V.t<DAY_LEN-30,'🗺️','오른쪽 위 작은 지도','흰 점이 나, 분홍 점이 친구예요'],
 ['wp',()=>wpOpen(V).length>1,'🔁','새 무기가 생겼어요!','🔁 버튼(키보드 Q)으로 무기를 바꿔요'],
 ['turtle',()=>V.mons.some(m=>m.k==='turtle'),'🐢','단단 거북','앞은 단단해요. 한 명이 앞에서 끌고, 뒤에서 쳐요!'],
 ['balloon',()=>V.mons.some(m=>m.k==='balloon'),'🎈','풍선 박쥐는 높이 떠요','칼이 안 닿아요. 🏹 화살이나 💦 물총으로!'],
 ['wslime',()=>V.mons.some(m=>m.k==='wslime'),'🔤','단어 슬라임!','옆에서 버튼을 누르고 단어를 맞히면 한 방!'],
 ['raccoon',()=>V.mons.some(m=>m.k==='raccoon')||V.torches.some(t=>t.out),'🦝','장난 너구리가 횃불을 꺼요','꺼진 횃불 옆에서 🔥 다시 켜요'],
 ['shroom',()=>V.mons.some(m=>m.k==='shroom'),'🍄','나눔 버섯','쓰러지면 작은 버섯 둘로 나뉘어요. 🪃 부메랑이 좋아요'],
 ['snowkid',()=>V.mons.some(m=>m.k==='snowkid'),'⛄','눈 꼬마','닿으면 잠깐 느려져요. 🔥 횃불에 약해요'],
 ['log',()=>V.lg&&V.ph==='day'&&V.t<DAY_LEN-15,'🪵🤝','숲에 큰 통나무!','둘이 양쪽에 서면 같이 들어요. 캠프로 가져와요'],
 ['map',()=>V.x&&V.x.TM&&!V.x.TM[3]&&V.ph==='day'&&V.t<DAY_LEN-25,'🗺️','보물 지도!','지도 가진 사람이 영어로 길을 알려 주고, 친구가 파요'],
 ['hw',()=>V.x&&V.x.HW&&!V.x.HW[2]&&V.ph==='day'&&V.night>=2,'🧩','반쪽 단어 돌','한 명은 그림, 한 명은 글자! 말로 맞춰요'],
 ['twin',()=>V.ph==='day'&&V.night>=2&&V.t<DAY_LEN-35,'🚪','동굴 위 쌍둥이 문','두 손잡이를 3초 안에 같이 당겨요'],
 ['role',()=>V.nr&&V.ph==='night','🛡️','밤 역할','위에 내 일이 보여요. 둘 다 하면 ⭐'],
 ['rv',()=>V.x&&V.x.RV&&V.x.RV.length&&V.ph==='day','📦','복습 상자','어제 틀린 단어를 다시 맞히면 선물'],
 ['combo',()=>V.ph==='night'&&V.players.filter(o=>o&&o.on).length>1,'💫','합체 공격','둘이 가까이서 같이 치면 큰 별!'],
 ['fl',()=>V.ph==='night'&&FL_ON(V.night),'🔦','손전등이 생겼어요!','🔦 버튼(키보드 F)으로 켜요. 걷는 쪽을 비춰요'],
 ['shadow',()=>V.mons.some(m=>m.k==='shadow'),'🌑','몽실 그림자','칼은 안 통해요. 🔦 빛을 비추면 반딧불이 돼요. 모닥불 옆은 안전!'],
 ['bigshadow',()=>V.mons.some(m=>m.k==='bigshadow'),'🌑💡💡','큰 그림자','빛 두 개가 필요해요! 친구와 같이, 혼자면 🏮 등불·🔥 횃불 옆에서 비춰요'],
 ['flc',()=>V.mons.some(m=>m.k==='shadow')&&V.players.filter(o=>o&&o.on).length>1,'🤝🔦','빛 합체','둘이 같이 비추면 세 배 빨리 사라져요'],
 ['tow',()=>V.ph==='day'&&V.saved.length&&!(V.tow||[]).length&&V.night>=2,'🗼','동물 친구 탑을 세울 수 있어요','🔨 만들기에서 구해 준 친구의 탑을 골라요'],
 ['twup',()=>V.ph==='day'&&(V.tow||[]).some(t=>t.lv<2),'⬆️🗼','탑을 키울 수 있어요','탑 옆에서 행동 버튼 → 두 갈래 중 하나'],
 ['up',()=>V.up&&Object.keys(V.up).length&&V.ph==='day','🃏','강화 카드를 골랐어요!','위의 🃏 를 누르면 고른 카드를 다시 봐요'],
 ['nc',()=>V.nc&&V.ph==='day','🌙','오늘 밤 카드가 나왔어요!','위의 카드를 누르면 다시 들어요. 낮에 미리 준비해요'],
 ['nest',()=>V.nest,'🪺','둥지를 지켜요','몬스터가 둥지 쪽으로 가요. 아침까지 지키면 알!'],
 ['parade',()=>V.pa&&V.pa.length,'🐾','퍼레이드!','아기 동물 곁의 몬스터를 막아 줘요'],
 ['bat',()=>{const me=V.players[myId];return me&&me.fl&&me.bat<30},'🔋','배터리가 얼마 안 남았어요','🔥 모닥불 옆에 가면 빨리 차요'],
 /* 8탄 */
 ['ghost',()=>V.mons.some(m=>m.k==='ghost'),'👻','장난 유령','울타리를 지나가고 가끔 흐려져요. 빛 안에서는 또렷해서 칠 수 있어요'],
 ['bee',()=>V.mons.some(m=>m.k==='bee'),'🐝','벌떼','넷이 같이 지그재그로 와요. 칼을 크게 휘둘러요!'],
 ['mole',()=>V.mons.some(m=>m.k==='mole'),'🐹','땅속 두더지','땅속으로 와서 뿅! 하고 나와요. 🏏 뿅방망이로 땅을 콩!'],
 ['moth',()=>V.mons.some(m=>m.k==='moth'),'🦋','치료 나비','둘레 몬스터를 낫게 해요. 🏹·💦·🪃 로 먼저 잡아요'],
 ['snail',()=>V.mons.some(m=>m.k==='snail'),'🐌','끈끈 달팽이','지나간 길이 끈끈해서 밟으면 느려져요'],
 ['hopper',()=>V.mons.some(m=>m.k==='hopper'),'🐸','폴짝 개구리','울타리를 뛰어넘어요. 뛰는 중엔 칼이 안 닿아요'],
 ['lib',()=>V.ph==='day'&&V.night>=2,'📚','위의 📚 책장','그림책·일기·옷장이 들어 있어요'],
 ['emo',()=>V.ph==='day'&&V.night>=2&&V.t<DAY_LEN-10,'😊','😊 버튼','인사하고 춤춰요. 둘이 같은 동작을 하면 💗'],
 ['hide',()=>V.x&&V.x.HK&&!V.x.HK[3]&&V.ph==='day','🙈','숨바꼭질','영어를 듣고 그 자리에 서면 찾아요 · behind 뒤(위쪽) · next to 옆 · in front of 앞(아래쪽)'],
 ['wire',()=>V.x&&V.x.FXP&&V.x.FXP[0]&&V.ph==='day'&&V.t<DAY_LEN-20,'💡','고장 난 가로등','캠프 오른쪽 위 · 전선을 같은 색 영어 이름에 이어요'],
 ['pair',()=>V.ph==='day'&&V.night>=2&&V.t<DAY_LEN-30,'🤝','캠프 왼쪽 아래 문장 돌','둘이 낱말을 반씩 들고 같이 문장을 만들어요'],
 ['mail',()=>V.ph==='day'&&V.night>=2&&V.t<DAY_LEN-40,'📮','캠프 오른쪽 우체통','한 명이 영어 부탁을 말해 주면 친구가 골라요'],
 ['lot',()=>V.ph==='day'&&V.night>=3&&V.t<DAY_LEN-30,'🧱','캠프 왼쪽 빈터','블록을 마음대로 쌓아요. 다음 판에도 남아요'],
 ['spell',()=>V.ph==='night'&&V.night>=2,'🎤','🎤 마법 주문','영어로 말하거나 낱말 조각으로 마법을 걸어요 (25초마다)'],
 ['diary',()=>canDiary()&&V.t<DAY_LEN-15,'📔','캠프 일기','위의 📔 를 눌러 어젯밤 일을 영어 일기로 써요']];
function tutSave(){LS.set(TUTKEY,TUT)}
function tutStart(){if(tut.on||TUT.main)return;tut.on=true;tut.i=0;tut.st=null}
function tutShow(e,t,s,tip){const c=$('coach');c.hidden=false;c.querySelector('.ce').textContent=e;c.querySelector('.ct').textContent=typeof t==='function'?t():t;c.querySelector('.cs').textContent=s||'';
 $('coachN').textContent=tip?'알았어요 ✓':'다음 ▶';$('coachX').hidden=!!tip;c.classList.toggle('tip',!!tip)}
function tutNext(btn){if(tut.tip){tut.tip=null;$('coach').hidden=true;return}
 if(!tut.on)return;tut.i++;tut.st=null;if(!btn)try{chime(false)}catch(e){}if(tut.i>=TSTEPS.length)tutSkip()}
function tutSkip(){tut.on=false;tut.tip=null;TUT.main=1;tutSave();$('coach').hidden=true}
function tutTick(p){if(!V||$('game').hidden||V.pz)return;
 if(V.ph==='win'){$('coach').hidden=true;return}
 if(tut.on){const st=TSTEPS[tut.i];if(!st){tutSkip();return}
  if(!tut.st)tut.st={moved:0,lx:p?p.x:0,ly:p?p.y:0,wood0:V.inv.wood,fx0:V.fireXp,fl0:V.fireLv,wc0:V.wc,b0:V.torches.length+V.fences.length,t:0};
  const s=tut.st;if(p){s.moved+=Math.hypot(p.x-s.lx,p.y-s.ly);s.lx=p.x;s.ly=p.y}
  if(st.wait&&!st.wait()){$('coach').hidden=true;return}
  tutShow(st.e,st.t,st.s);s.t+=.2;
  if(st.ok&&st.ok(s)||st.auto&&s.t>=st.auto)tutNext(false);return}
 /* 팁: 본 적 없는 것만, 하나씩 */
 if(tut.tip){tut.tipT-=.2;if(tut.tipT<=0){tut.tip=null;$('coach').hidden=true}return}
 if(!TUT.main)return;TUT.tips=TUT.tips||{};
 for(const [k,cond,e,t,s] of TIPS){if(!TUT.tips[k]&&cond()){TUT.tips[k]=1;tutSave();tut.tip=k;tut.tipT=6;tutShow(e,t,s,true);return}}}

/* ================= 반복 ================= */
let last=0,frameDt=0,sendT=0,inT=0;
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.1,(ts-last)/1000||0);last=ts;frameDt=dt;if($('game').hidden)return;campSong();
 const [mx,my]=moveVec();
 padCd=Math.max(0,padCd-dt);if(myMove&&ROLE!=='guest'&&G){const p=G.players[myId];if(!p||p.down||p.quiz)endMove()}
 myRoll.t=Math.max(0,myRoll.t-dt);myRoll.cd=Math.max(0,myRoll.cd-dt);const rx=Math.cos(myRoll.a)*ROLL_K,ry=Math.sin(myRoll.a)*ROLL_K;
 if(ROLE!=='guest'&&G){const p=G.players[myId];if(p&&!p.down&&!p.quiz&&!p.up&&G.ph!=='fail'&&!G.pz){const k=(p.slowT>0?.55:1)*(U('feet')?1.15:1)*(p.ride!=null?RIDE_K:1)*(p.pw==='fast'?1.3:1);if(myMove)moveStep(p,dt,mx);else{if(myRoll.t>0)moveBody(p,rx,ry,dt);else moveBody(p,mx*k,my*k,dt);padCheck(p)}if(Math.hypot(p.vx,p.vy)>25)p.la=Math.atan2(p.vy,p.vx)}else if(p){p.vx=p.vy=0}
  if(G.ph!=='win'&&!G.pz)step(dt);
  if(G.resDirty){G.resDirty=false;setWorld(world());send(world())}
  const s=snap();V=toView(s);sendT-=dt;if(sendT<=0){sendT=1/12;send(s)}}
 else if(ROLE==='guest'&&V){const me=V.players[myId];
  if(me&&me.tp!==local.tp){local.tp=me.tp;local.x=me.x;local.y=me.y;local.vx=local.vy=0}
  if(me&&(me.down||me.quiz||me.up)){local.x=me.x;local.y=me.y;local.vx=local.vy=0;if(myMove)endMove()}
  else if(myMove&&V.ph!=='fail'&&!V.pz)moveStep(local,dt,mx)
  else if(V.ph!=='fail'&&!V.pz){const k=(me&&me.slow?.55:1)*(V.up&&V.up.feet?1.15:1)*(me&&me.rideE?RIDE_K:1)*(me&&me.pw==='fast'?1.3:1);if(myRoll.t>0)moveBody(local,rx,ry,dt);else moveBody(local,mx*k,my*k,dt);padCheck(local);isleClamp(local,V.br&&V.br.open);seaClamp(local,!!(me&&me.isl));gardenClamp(local,(((V.x||{}).GK)||[0])[0]>=2);fwClamp(local,V.fw,(V.x||{}).WT);if(Math.hypot(local.vx,local.vy)>25)local.la=Math.atan2(local.vy,local.vx)}else{local.vx=local.vy=0}
  inT-=dt;if(inT<=0){inT=1/15;link&&link.send({t:'in',x:Math.round(local.x),y:Math.round(local.y),f:local.face,tp:local.tp,a:Math.round((local.la||0)*100)})}}
 render(dt);hud(dt);pzSync()}


/* ================= 잠깐 멈춤 · 그만하기 =================
   세상은 방을 만든 쪽(혼자 하기 포함)만 움직이므로 멈춤도 그쪽이 정한다.
   G.pz: 0=움직임, 1=방 만든 쪽이 멈춤, 2=손님이 멈춤. 둘 중 누구나 다시 움직일 수 있다. */
let guestBye=false,byeGot=false,pzHold=0,pzReq=false,pzOpen=false;
const paused=()=>!!(V&&V.pz)||pzOpen;
function pzSet(on,by){if(!G||G.ph==='win')return;G.pz=on?by+1:0;if(!on)G.ce=0;
 if(on)G.players.forEach(p=>{if(p){p.vx=p.vy=0}});
 const s=snap();V=toView(s);send(s)}
function pzAsk(on){pzHold=performance.now()+1500;pzReq=on;if(ROLE==='guest'){if(!link)return;link.send({t:'pz',on:on?1:0});if(V)V.pz=on?2:0}else pzSet(on,0);pzSync()}
function pzToggle(){if($('game').hidden||!V||V.ph==='win')return;pzAsk(!(V.pz||pzOpen))}
function pzView(q){$('pzA').hidden=q;$('pzQ').hidden=!q}
function pzQuitAsk(){
 $('pzQt').innerHTML=ROLE==='guest'?'친구는 계속 놀 수 있어요.<br>다시 하려면 같은 방 번호를 넣어요.'
  :`지금까지 한 것은 저장돼요.<br>다음에 <b>${V.night>LAST?LAST:V.night}번째 밤부터 이어하기</b>를 누르면 돼요.`+(ROLE==='host'&&link?'<br>친구 게임도 같이 끝나요.':'');
 pzView(true)}
/* 화면을 멈춤 상태에 맞춤(매 프레임, 바뀔 때만 DOM을 건드림) */
function pzSync(){/* 손님은 방금 누른 것을 잠깐 믿음(호스트 답이 오기 전 옛 화면이 와도 깜빡이지 않게) */
 const want=(ROLE==='guest'&&performance.now()<pzHold?pzReq:!!(V&&V.pz))&&$('end').hidden&&$('lost').hidden;
 if(want===pzOpen){if(want)pzWho();return}
 pzOpen=want;$('pauseP').hidden=!want;
 if(want){pzView(false);pzWho();$('craft').hidden=true;$('armory').hidden=true;CAMPD.close();CAMPL.closeAll();$('sigM').hidden=true;inp.keys.clear();inp.mx=inp.my=0;clearInterval(holdT);if(HAS_MUS)try{mStop()}catch(e){}}
 else{pzView(false);musGo()}}
let pzLast=-1;
function pzWho(){const pv=ROLE==='guest'&&performance.now()<pzHold?(pzReq?(V.pz||2):0):V.pz,mine=pv===myId+1,ce=V.ce|0,k=(mine?1:2)+(ROLE==='solo'?10:0)+ce*100;if(k===pzLast)return;pzLast=k;
 $('pzEase').hidden=ce!==-1;$('pzGo').textContent=ce===-1?'그대로 할래요':'▶ 계속하기';
 if(ce===-1){$('pzT').textContent='🤔 이번 밤이 어려웠죠?';$('pzS').textContent='몬스터를 조금 줄여서 다시 해 볼까요? 골라 주세요';return}
 if(ce>0){$('pzT').textContent=`🎉 ${CHAPN[ce]} 끝!`;$('pzS').textContent=`오늘은 여기까지 할까요? 계속하기를 누르면 ${CHAPN[ce+1]||'다음 장'}으로 가요. 그만해도 저장돼요`;return}
 $('pzT').textContent=mine?'⏸ 잠깐 멈췄어요':'⏸ 친구가 잠깐 멈췄어요';
 $('pzS').textContent=ROLE==='solo'?'쉬고 나서 계속하기를 눌러요':mine?'친구 화면도 같이 멈춰요':'둘 중 누구나 계속하기를 누를 수 있어요'}
function quitGame(){$('pzYes').disabled=true;
 if(ROLE==='guest'){byeGot=true;const l=link;link=null;try{l&&l.send({t:'bye'})}catch(e){}setTimeout(()=>{try{l&&l.close()}catch(e){}location.reload()},250);return}
 if(G&&G.ph!=='win'){try{writeSave();writePets()}catch(e){}}
 send({t:'bye'});setTimeout(()=>{link=null;try{room&&room.close()}catch(e){}location.reload()},300)}
function hostBye(){byeGot=true;$('pauseP').hidden=true;pzOpen=false;
 const b=$('lost');b.querySelector('h2').textContent='친구가 게임을 그만했어요';b.querySelector('p').textContent='다음에 또 같이 해요!';$('reB').textContent='처음 화면으로';$('reB').onclick=()=>location.reload();b.hidden=false}

/* ================= 연결 ================= */
function hostMsg(m){if(fsMsg(m))return;if(!G&&m.t!=='hello')return;const p=G&&G.players[1];
 if(m.t==='hello'){guestInfo={char:CHARS.some(c=>c[0]===m.char)?m.char:'bobo',level:m.level==='hard'?'hard':'easy',role:ROLES.some(r=>r[0]===m.role)?m.role:'wood',look:typeof m.look==='string'?m.look.slice(0,40):''};
  if(G){if(!G.players[1]){G.players[1]=newPlayer(1,guestInfo);G.players[1].mhp=G.players[1].hp=has('rabbit')?4:3}else{G.players[1].on=true;G.players[1].char=guestInfo.char;G.players[1].level=guestInfo.level;G.players[1].role=guestInfo.role;G.players[1].look=CAMPL.lookStr(CAMPL.lookParse(guestInfo.look));G.players[1].tp++}link.send({t:'hi',you:1,started:true});link.send(world());toast('친구가 들어왔어요!')}
  else{link.send({t:'hi',you:1,started:false});waitUI()}return}
 if(m.t==='bye'){guestBye=true;return}
 if(m.t==='pz'){pzSet(!!m.on,1);return}
 if(m.t==='ease'){easeMsg();return}
 if(!p)return;
 if(G.pz&&m.t!=='qr')return;
 /* tp: 방장이 옮긴 뒤(순간이동·아침) 손님이 아직 옛 자리를 보내면 무시 */
 if(m.t==='in'){if(!p.down&&!p.quiz&&!p.up&&(m.tp==null||m.tp===p.tp)){p.x=Math.max(30,Math.min(W-30,+m.x||0));p.y=Math.max(60,Math.min(H-20,+m.y||0));p.face=m.f<0?-1:1;if(Number.isFinite(+m.a))p.la=Math.max(-315,Math.min(315,+m.a))/100}}
 else if(m.t==='act')act(1);
 else if(m.t==='craft')craft(1,m.r);
 else if(m.t==='qr')quizDone(m.qid,!!m.ok,m.w,!!m.c,!!m.a);
 else if(m.t==='care'||m.t==='sig'||m.t==='pot'||m.t==='board'||m.t==='hs'||m.t==='wp'||m.t==='fl'||m.t==='up'||m.t==='twup'||m.t==='ride'||m.t==='sup'||m.t==='roll'||m.t==='mv'||m.t==='emo'||m.t==='look'||m.t==='spellq'||m.t==='pb'||m.t==='bd'||m.t==='book'||m.t==='diary'||m.t==='tdn')hostAct(1,m)
 else if(m.t==='skip'){if(G.ph==='day')G.t=Math.min(G.t,3)}}
function onGuestLeave(){link=null;const bye=guestBye;guestBye=false;if(G&&G.players[1]){const p=G.players[1];p.on=false;p.quiz=false;Object.keys(G.quizzes).forEach(k=>{if(G.quizzes[k].pid===1)delete G.quizzes[k]});if(G.pz===2)G.pz=1;toast(bye?'친구가 그만했어요. 같은 방 번호로 다시 들어올 수 있어요':'친구 연결이 끊겼어요. 같은 방 번호로 다시 들어올 수 있어요')}else waitUI()}
async function makeRoom(){ROLE='host';myId=0;show('wait');$('code').textContent='····';$('waitMsg').textContent='방을 만드는 중…';$('startB').hidden=true;$('resumeB').hidden=true;
 try{room=await NET.host(c=>{link=c;c.onmsg=hostMsg},onGuestLeave,hostSig)}catch(e){$('waitMsg').textContent='방을 만들지 못했어요. 인터넷 연결을 확인하고 다시 해 봐요.';return}
 $('code').textContent=room.code;waitUI()}
/* 방 만든 태블릿이 신호 서버와 잠깐 끊겼다 다시 붙음(화면 꺼짐 등). 번호는 그대로 */
function hostSig(st){if(ROLE!=='host'||G||link)return;if(st==='down')$('waitMsg').textContent='인터넷이 잠깐 끊겼어요. 다시 잇는 중… (번호는 그대로예요)';else waitUI()}
function waitUI(){if(ROLE!=='host'||G)return;const s=loadSave();
 $('waitMsg').innerHTML=link&&guestInfo?`<b>친구가 들어왔어요!</b> (${esc(CHARS.find(c=>c[0]===guestInfo.char)[1])} · ${guestInfo.level==='hard'?'철자 문제':'그림·소리 문제'} · ${esc(ROLES.find(r=>r[0]===guestInfo.role)[2])})`:'다른 태블릿에서 <b>방 들어가기</b>를 누르고 이 번호를 넣어요';
 $('startB').hidden=false;$('startB').textContent=s?'처음부터 시작':(link?'같이 시작!':'혼자 먼저 시작');
 $('resumeB').hidden=!s;if(s)$('resumeB').textContent=`${s.night}번째 밤부터 이어하기`}
function startHost(save){if(!link)guestInfo=null;newWorld(save);show('game');resize();send({t:'go'});send(world())}
function startSolo(){ROLE='solo';myId=0;guestInfo=null;show('wait');$('code').textContent='혼자';$('waitMsg').textContent='혼자 해 보기: 쓰러지면 스스로 문제를 풀고 일어나요';$('startB').hidden=false;$('startB').textContent='처음부터 시작';const s=loadSave();$('resumeB').hidden=!s;if(s)$('resumeB').textContent=`${s.night}번째 밤부터 이어하기`}
let joinCode='';
const JOINERR={
 nohost:'그 번호의 방을 찾지 못했어요. 번호가 맞는지, 방을 만든 태블릿 화면이 켜져 있는지 보고 다시 눌러요',
 nosignal:'인터넷에 연결되지 않았어요. 와이파이를 확인하고 다시 해 봐요'};
function joinUI(){joinCode='';show('joinS');drawCode();$('joinMsg').textContent='방을 만든 태블릿의 번호 4자리를 눌러요'}
function drawCode(){$('jcode').innerHTML=[0,1,2,3].map(i=>`<span>${joinCode[i]||''}</span>`).join('')}
async function joinRoom(){ROLE='guest';myId=1;$('joinMsg').textContent='연결하는 중…';
 const slow=setTimeout(()=>{$('joinMsg').textContent='조금 더 걸려요. 다른 길로 찾는 중이에요…'},8000);
 try{link=await NET.join(joinCode,lostHost);clearTimeout(slow);rejoinCode=joinCode}catch(e){clearTimeout(slow);const c=e&&e.code||e;$('joinMsg').innerHTML=esc(JOINERR[c]||JOINERR.nohost)+(e&&e.diag?`<br><small class="diag">${esc(c+' · '+e.diag)}</small>`:'');joinCode='';drawCode();return}
 link.onmsg=guestMsg;link.send({t:'hello',char:ME.char,level:ME.level,role:ME.role,look:ME.look});$('joinMsg').textContent='연결됐어요! 방을 만든 쪽에서 시작을 누르면 시작해요'}
/* 방장과 끊기면 먼저 같은 번호로 조용히 3번 다시 이어 봐요(게임 화면 그대로). 그래도 안 되면 '다시 연결' 창 */
let rejoinCode='',rejoining=false;
function lostHost(){link=null;if(ROLE!=='guest'||byeGot)return;if(rejoinCode&&!rejoining&&!$('game').hidden){autoRejoin();return}$('pauseP').hidden=true;lostBox(false)}
function lostBox(trying){const b=$('lost');b.querySelector('h2').textContent=trying?'다시 잇는 중…':'연결이 끊겼어요';b.querySelector('p').textContent=trying?'잠깐만 기다려요':'방을 만든 태블릿이 켜져 있는지 확인해요';$('reB').hidden=trying;b.hidden=false}
async function autoRejoin(){rejoining=true;lostBox(true);
 for(let i=0;i<3;i++){try{const L=await NET.join(rejoinCode,lostHost);link=L;link.onmsg=guestMsg;link.send({t:'hello',char:ME.char,level:ME.level,role:ME.role,look:ME.look});rejoining=false;$('lost').hidden=true;$('reB').hidden=false;toast('다시 이어졌어요!');return}catch(e){await new Promise(r=>setTimeout(r,1500))}}
 rejoining=false;$('pauseP').hidden=true;lostBox(false)}
function guestMsg(m){
 if(fsMsg(m))return;
 if(m.t==='hi'){if(m.started){show('game');resize()}}
 else if(m.t==='go'){$('end').hidden=true;show('game');resize()}
 else if(m.t==='w')setWorld(m);
 else if(m.t==='s'){V=toView(m);V._t0=performance.now();if($('game').hidden&&m.ph!=='win'&&$('end').hidden){show('game');resize()}}
 else if(m.t==='fx')FX.push({...m.e,t:0});
 else if(m.t==='sfx')sfx(m.k);
 else if(m.t==='msg')toast(m.m);
 else if(m.t==='ban')banner(m.m,m.s,m.ms);
 else if(m.t==='quiz'){$('craft').hidden=true;CAMPL.closeAll();CAMPW.ask(ME.level,m.title,m.opt&&typeof m.opt==='object'?m.opt:{}).then(r=>link&&link.send({t:'qr',qid:m.qid,ok:r.ok,w:r.word,c:r.cancel?1:0,a:r.again?1:0}))}
 else if(m.t==='end')showEnd(m)
 else if(m.t==='qx')CAMPW.close(typeof m.m==='string'?m.m.slice(0,60):'')
 else if(m.t==='say'){try{CAMPW.speak(String(m.s||'').slice(0,200))}catch(e){}}
 else if(m.t==='pc'){if(CAMPD.isOpen()===m.k)CAMPD.close()}
 else if(m.t==='bye')hostBye()}

/* ================= 엔딩: 루루 패션쇼 → 캠프 꾸미기 → 단어 카드 ================= */
let END=null;
const peer=o=>{if(link)link.send(o)};
function showEnd(d){show('end');if(HAS_MUS)try{musSong('campDay')}catch(e){}try{chime(true)}catch(e){}
 $('quiz').hidden=true;$('qX').hidden=true;$('coach').hidden=true;CAMPD.close();$('sigM').hidden=true;
 END={words:Array.isArray(d.words)?d.words.filter(w=>typeof w==='string'):[],gold:Array.isArray(d.gold)?d.gold:[],saved:Array.isArray(d.saved)?d.saved.filter(k=>FRIENDS.some(f=>f[0]===k)):[],
  theme:THEMES[d.theme|0]||THEMES[0],cst:Math.max(0,d.cst|0),dresser:d.dresser|0,solo:!!d.solo||ROLE==='solo',wear:{},done:false,stars:0};
 $('fsS').hidden=false;$('endS').hidden=true;fsDraw();CAMPL.closeAll();{const b=$('enB');if(b)b.hidden=ROLE==='guest'||!loadEnd()}
 setTimeout(()=>CAMPW.speak(END.theme[0]),600)}
const amDresser=()=>END.solo||myId===END.dresser;
function fsLulu(){const it=k=>{const id=END.wear[k];return id?(FS[k].find(i=>i[0]===id)||[])[1]:''};
 return `<svg viewBox="-90 -205 180 225" aria-label="루루">${chr('lulu','happy')}
  ${it('body')?`<text x="0" y="-8" font-size="60" text-anchor="middle">${it('body')}</text>`:''}
  ${it('neck')?`<text x="0" y="${END.wear.neck==='glasses'?-98:-50}" font-size="${END.wear.neck==='glasses'?44:38}" text-anchor="middle">${it('neck')}</text>`:''}
  ${it('hat')?`<text x="0" y="-150" font-size="56" text-anchor="middle">${it('hat')}</text>`:''}
  ${it('feet')?`<text x="-22" y="14" font-size="28" text-anchor="middle">${it('feet')}</text><text x="22" y="14" font-size="28" text-anchor="middle">${it('feet')}</text>`:''}</svg>`}
function fsDraw(){const E=END,dr=amDresser();
 $('fsTheme').innerHTML=`주제: <span class="en">${esc(E.theme[0])}</span> ${E.theme[1]} <button type="button" class="qsay" id="fsSay">🔊</button>`;
 $('fsLulu').innerHTML=fsLulu();
 $('fsItems').innerHTML=FSLOT.map(([k,n])=>`<div class="fsrow"><small>${n}</small>${FS[k].map(i=>`<button type="button" class="fsi${E.wear[k]===i[0]?' on':''}" data-k="${k}" data-i="${i[0]}" ${dr&&!E.done?'':'disabled'}><span>${i[1]}</span><b class="en">${i[0]}</b></button>`).join('')}</div>`).join('');
 $('fsItems').querySelectorAll('.fsi').forEach(b=>b.onclick=()=>{const k=b.dataset.k,i=b.dataset.i;E.wear[k]=E.wear[k]===i?null:i;CAMPW.speak(i);peer({t:'fsP',k,i:E.wear[k]});fsDraw()});
 $('fsSay').onclick=()=>CAMPW.speak(E.theme[0]);
 const judge=E.solo||!dr;
 $('fsMsg').textContent=!E.done?(dr?'루루에게 옷을 입혀요! 다 입으면 "다 입었어요"':'친구가 루루를 꾸미고 있어요…'):E.stars?`${'⭐'.repeat(E.stars)} 멋져요!`:(judge?'별을 눌러 주세요 (1~5개)':'친구가 별을 주는 중…');
 $('fsDone').hidden=!dr||E.done;
 $('fsStars').innerHTML=E.done&&judge&&!E.stars?[1,2,3,4,5].map(n=>`<button type="button" class="star" data-n="${n}">${n} ⭐</button>`).join(''):'';
 $('fsStars').querySelectorAll('.star').forEach(b=>b.onclick=()=>{E.stars=+b.dataset.n;peer({t:'fsS',n:E.stars});fsRated()});
 $('fsNext').hidden=!E.stars}
function fsFinish(){const E=END;if(E.done)return;E.done=true;const pts=FSLOT.filter(([k])=>E.wear[k]).map(([k])=>FS[k].find(i=>i[0]===E.wear[k]));const match=pts.filter(i=>E.theme[2](i)).length;
 const line=match>=2?'Wow! I love it!':match===1?'So cute!':'Thank you!';CAMPW.speak(line);toast('루루: '+line);fsDraw()}
function fsRated(){try{chime(true)}catch(e){}fsDraw()}
function fsMsg(m){if(!END||!m||typeof m.t!=='string'||m.t.slice(0,2)!=='fs')return false;
 if(m.t==='fsP'&&FS[m.k]){END.wear[m.k]=FS[m.k].some(i=>i[0]===m.i)?m.i:null;fsDraw()}
 else if(m.t==='fsD')fsFinish();
 else if(m.t==='fsS'){END.stars=Math.max(1,Math.min(5,m.n|0));fsRated()}
 return true}
function endCards(){const E=END;$('fsS').hidden=true;$('endS').hidden=false;
 $('endFr').textContent=E.saved.length?`구한 친구 ${E.saved.map(k=>FR(k)[1]).join(' ')} (${E.saved.length}/4)`:'';
 $('endN').textContent=E.words.length;$('endG').textContent=(E.gold.length?` · 금색 카드 🌟 ${E.gold.length}장`:'')+(E.cst?` · 도전 별 ⭐ ${E.cst}개`:'');
 $('cards').innerHTML=E.words.length?E.words.map(w=>`<button type="button" class="card${E.gold.includes(w)?' gold':''}" data-w="${esc(w)}"><span class="emo">${CAMPW.pic(w)}</span><b class="en">${esc(w)}</b><small>${esc(CAMPW.ko(w))}</small></button>`).join(''):'<p>이번 판에 모은 카드가 없어요</p>';
 $('cards').querySelectorAll('.card').forEach(b=>b.onclick=()=>CAMPW.speak(b.dataset.w));
 /* 캠프 꾸미기: 모은 카드만큼 장식을 골라요(이 태블릿으로 방을 만들면 다음 판 캠프가 이 모습) */
 const n=1+Math.min(2,Math.floor(E.words.length/10));let picks=[];
 const drawDeco=()=>{$('decoN').textContent=picks.length<n?`${n-picks.length}개 더 고를 수 있어요`:'다음 판 캠프에 놓을게요!';
  $('decos').innerHTML=DECO.map(d=>`<button type="button" class="deco${picks.includes(d[0])?' on':''}" data-d="${esc(d[0])}"><span class="sw" style="background:${d[3].startsWith('#')?d[3]:'#fff'}">${d[1]}</span><b class="en">${esc(d[0])}</b></button>`).join('');
  $('decos').querySelectorAll('.deco').forEach(b=>b.onclick=()=>{const l=b.dataset.d;CAMPW.speak(l);if(picks.includes(l))picks=picks.filter(x=>x!==l);else if(picks.length<n)picks.push(l);else return;
   const cur=loadDeco().filter(x=>!picks.includes(x));LS.set(DECOKEY,[...cur,...picks].slice(-5));drawDeco()})};
 drawDeco()}

/* ---------- 시작 ---------- */
function setup(){
 $('mkB').onclick=makeRoom;$('jnB').onclick=joinUI;$('soloB').onclick=startSolo;
 $('startB').onclick=()=>{if(ROLE==='solo'||ROLE==='host'){try{localStorage.removeItem(SAVEKEY)}catch(e){}startHost(null)}};
 $('resumeB').onclick=()=>startHost(loadSave());
 $('tutB').onclick=()=>{TUT={};tutSave();toast('다음 판을 시작하면 놀이 방법을 다시 알려 줘요')};
 document.querySelectorAll('.back').forEach(b=>b.onclick=()=>location.reload());
 $('keys').innerHTML=[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(k=>`<button type="button" class="k" data-k="${k}">${k}</button>`).join('');
 $('keys').querySelectorAll('.k').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='⌫')joinCode=joinCode.slice(0,-1);else if(k==='✓'){if(joinCode.length===4)joinRoom();return}else if(joinCode.length<4)joinCode+=k;drawCode();if(joinCode.length===4)joinRoom()});
 $('reB').onclick=()=>{if(!joinCode&&rejoinCode)joinCode=rejoinCode;$('lost').hidden=true;$('joinMsg').textContent='다시 연결하는 중…';show('joinS');drawCode();joinRoom()};
 $('againB').onclick=()=>location.reload();
 $('fsDone').onclick=()=>{peer({t:'fsD'});fsFinish()};$('fsNext').onclick=endCards;
 setupInput();resize();makeGround();requestAnimationFrame(loop);
 if(Q.has('test'))window.__camp={FW_TOWI,FWHP,PL9,HQ,BLDS,CL_NEED,CL_LINE,fwPos,fwD,fwE,fwIdx,relOk,bpLine,clStat:(c)=>clStat({...G,x:gx()},c),fwHurt:(i,a)=>fwHurt(i,a),spawnK:(k,x,y)=>spawn(k,x,y),GDN,GATE,KFL,MUS,BPP,BPA,PADS,SLOPE,SLED,MCS,MCL,MCE,get myMove(){return myMove},CARTS,myRoll,supAct:pid=>supAct(pid),lhIn:(x,y)=>lhIn(x,y),shinySpawn:()=>shinySpawn(),LH,LHO,capOf,newOrder:e=>newOrder(e),get G(){return G},get V(){return V},get END(){return END},act:()=>doAct(),craft:r=>ROLE==='guest'?link.send({t:'craft',r}):craft(myId,r),local,inp,startNight:()=>G&&startNight(),setNight:n=>{if(G)G.night=n},win:()=>G&&win(),dawn:()=>G&&dawn(),tut,TUT:()=>TUT,EC:()=>ECn,toHost,hostAct:(pid,m)=>hostAct(pid,m),get W0(){return W0},ctx:()=>curCtx,doCare,toolsOf,PLATES,ISLE,POT,BOARD,PLOTS,POND,HSITES,SIGN,MON,spawn:(k,x,y)=>spawn(k,x,y),hurtMon:(m,d,o)=>hurtMon(m,d,o),wpOpen,seen:m=>seen(m),doWp,TPS,TPC,ZONES,CX,CY,W,H,LAST,BOSSN,nightLen,pzSet:(a,b)=>pzSet(a,b),TWIN,LEVERS,RVP,failNight:w=>failNight(w),retryNight:()=>retryNight(),doFl,BEAM_R,fireR,NCARDS,UPS,TOWERS,towR,upOffer:()=>upOffer(),upPick:(p,k)=>upPick(p,k),STATUE,DECS,ISL2,DOCK,ISLAND,PHOTO,LM,SEA_R,startDay:()=>startDay(false),ncDawn:()=>ncDawn(),TSTONE,MAILB,FIXP,BLOT,HSPOT,hidePos,NEWM,ENDKEY,BESTKEY,SNOWP,loadEnd:()=>loadEnd(),canDiary:()=>canDiary(),seenPrev:()=>seenPrev,openDiary:()=>openDiaryM(),openLib:()=>openLib(),openLot:()=>openLotM(),openLook:()=>openLookM(),doEmo:()=>doEmo(),doSpell:()=>doSpell(),hideNew:()=>G&&hideNew(),spellCast:(p,k)=>spellCast(p,k),bossOf};
}
/* 처음 화면은 바로 보여 주고(그림 준비를 기다리지 않음), 캐릭터 그림은 뒤에서 만든다 */
const LOG=(a,b)=>{try{window.campLog&&campLog(a,b)}catch(e){}};
try{lobby();LOG('처음 화면')}catch(e){LOG('오류','lobby '+e.message);show('lobby')}
try{setup();LOG('준비 끝')}catch(e){LOG('오류','setup '+e.message)}
Promise.race([makeSprites(),new Promise(r=>setTimeout(r,4000))]).then(()=>LOG('그림 준비',Object.keys(SPR).length+'개'),e=>LOG('오류','그림 '+e));
})();
