/* 냥냥 기지 대작전 — 규칙 (docs/RTS.md, 화면과 상관없는 순수 계산)
   혼자 하기와 방을 만든 태블릿만 이 규칙을 돌리고, 들어온 태블릿은 view() 로 만든 모습만 받아 그린다.
   두 기지: dad(왼쪽 아래)·kid(오른쪽 아래). 사람이 없는 쪽 기지는 ai() 가 대신 맡는다.
   자원: f 생선 · w 장작 · g 반짝돌. 일꾼이 더미에서 캐서 본부나 창고로 나른다. 더미는 시간이 지나면 다시 자라고,
   금빛 바위는 가져가면 얼마 뒤 다시 생긴다. 물고기 양식장은 생선을 저절로 키운다.
   친구 8종: dad = 강아지·고슴도치(친구의 집), 곰·거북이(큰 굴) / kid = 다람쥐·부엉이(친구의 집), 토끼 간호사·여우(큰 굴).
   큰 굴은 별빛 연구소가 있어야 짓는다. 연구소에서 튼튼하게·세게·많이 나르기를 키운다.
   먼지: 평화 시간 뒤 무리가 번갈아 기지로 온다. 양옆 작은 먼지 웅덩이는 가끔 먼지를 내보내고, 부수면 상과 함께 무리가 작아진다.
   shieldAt 초가 지나면 둥지 방패가 약해지고, 두 기지 친구가 함께 둥지 곁에 있으면 깨지며 회오리 대장이 나온다. 둥지를 부수면 이긴다. */
const RS=(()=>{
const R=Math.round;
const MAPS=typeof RMAPS!=='undefined'?RMAPS:require('./maps.js');
const W=6000,H=4480,CS=40,GW=W/CS,GH=H/CS;
const SIDES=['dad','kid'];
const other=s=>s==='dad'?'kid':'dad';
const UNIT={
 worker:{ko:'꼬마 일꾼',en:'kitten',hp:24,sp:125,r:16,cost:{f:10},t:6},
 dog:{ko:'강아지 방패대',en:'dog',hp:72,sp:100,r:22,dmg:7,rng:34,cd:.8,cost:{f:20},side:'dad',from:'house'},
 hog:{ko:'고슴도치',en:'hedgehog',hp:52,sp:92,r:20,dmg:5,rng:40,cd:1.0,aoe:62,push:30,cost:{f:30,w:10},side:'dad',from:'house'},
 bear:{ko:'곰 장군',en:'bear',hp:170,sp:78,r:30,dmg:16,rng:42,cd:1.3,siege:2,cost:{f:50,g:20},side:'dad',from:'den'},
 turtle:{ko:'거북이 방패벽',en:'turtle',hp:240,sp:64,r:28,dmg:4,rng:36,cd:1.0,taunt:170,cost:{f:40,w:20},side:'dad',from:'den'},
 sq:{ko:'다람쥐',en:'squirrel',hp:32,sp:110,r:20,dmg:6,rng:170,cd:.9,air:1,cost:{f:20,w:10},side:'kid',from:'house',shot:'acorn'},
 owl:{ko:'부엉이 정찰병',en:'owl',hp:36,sp:140,r:20,dmg:4,rng:125,cd:.9,fly:1,air:1,see:320,cost:{f:30},side:'kid',from:'house',shot:'feather'},
 rabbit:{ko:'토끼 간호사',en:'rabbit',hp:44,sp:115,r:20,heal:7,rng:160,cd:1.0,cost:{f:40,g:10},side:'kid',from:'den'},
 fox:{ko:'여우 마법사',en:'fox',hp:42,sp:105,r:22,dmg:10,rng:200,cd:1.4,aoe:55,air:1,cost:{f:40,w:10,g:20},side:'kid',from:'den',shot:'spark'},
 goat:{ko:'산양 돌격대',en:'goat',hp:64,sp:140,r:22,dmg:8,rng:34,cd:.8,charge:3,cost:{f:25,w:10},side:'dad',from:'house'},
 beaver:{ko:'비버 목수',en:'beaver',hp:84,sp:100,r:22,dmg:6,rng:34,cd:1,fixer:6,cost:{f:25,w:15},side:'dad',from:'house'},
 boar:{ko:'멧돼지 돌진대',en:'boar',hp:185,sp:92,r:30,dmg:13,rng:40,cd:1.2,aoe:55,push:40,siege:2,cost:{f:45,w:20,g:15},side:'dad',from:'den'},
 bee:{ko:'꿀벌 편대',en:'bee',hp:26,sp:165,r:18,dmg:3,rng:50,cd:.45,fly:1,air:1,cost:{f:20},side:'kid',from:'house'},
 frog:{ko:'개구리 독침',en:'frog',hp:38,sp:105,r:20,dmg:5,rng:190,cd:1,slowHit:2,air:1,cost:{f:25,w:10},side:'kid',from:'house',shot:'dart'},
 eagle:{ko:'독수리 비행대',en:'eagle',hp:95,sp:150,r:26,dmg:11,rng:60,cd:.9,fly:1,air:1,cost:{f:40,w:10,g:20},side:'kid',from:'den'},
 penguin:{ko:'펭귄 눈덩이',en:'penguin',hp:60,sp:90,r:22,dmg:8,rng:210,cd:1.5,aoe:60,slowHit:2.5,cost:{f:40,w:15,g:15},side:'kid',from:'den',shot:'snow'},
 lion:{ko:'사자 용사',en:'lion',hp:280,sp:105,r:28,dmg:18,rng:42,cd:1,aoe:45,cost:{f:60,w:40,g:30},side:'both',from:'hq',hqlv:3},
 knight:{ko:'고양이 기사',en:'knight',hp:130,sp:100,r:24,dmg:10,rng:38,cd:.9,cost:{f:40,w:20,g:10},side:'both',from:'hq',hqlv:2},
 hero_dad:{ko:'대장 고양이',en:'cat',hp:260,sp:110,r:24,dmg:12,rng:40,cd:.9,side:'dad',hero:1,cost:{}},
 hero_kid:{ko:'대장 고양이',en:'cat',hp:170,sp:115,r:22,dmg:8,rng:160,cd:.9,air:1,side:'kid',hero:1,shot:'spark',cost:{}}};
const XPN=[0,0,25,70,140,240],HERO_BACK=25,SKILL_CD=40;
const HQUP={2:{w:60,g:30},3:{w:100,g:60}};
const DEALS=[{a:3,from:'f',b:2,to:'w'},{a:3,from:'w',b:2,to:'f'},{a:4,from:'f',b:1,to:'g'},{a:4,from:'w',b:1,to:'g'},{a:1,from:'g',b:2,to:'f'},{a:1,from:'g',b:2,to:'w'}];
const FRIENDS=['dog','hog','bear','turtle','sq','owl','rabbit','fox','goat','beaver','boar','bee','frog','eagle','penguin'];
const BLD={hq:{ko:'냥냥 본부',hp:500,r:80},
 house:{ko:'친구의 집',hp:240,r:60,cost:{w:30},t:10,max:2,d:'강아지·고슴도치 / 다람쥐·부엉이를 만들어요'},
 lab:{ko:'별빛 연구소',hp:200,r:50,cost:{w:40,g:20},t:14,max:1,d:'친구를 더 튼튼하게, 더 세게 키워요'},
 den:{ko:'큰 굴',hp:300,r:70,cost:{w:50,g:30},t:16,max:1,req:'lab',d:'곰·거북이 / 토끼·여우를 만들어요'},
 tower:{ko:'도토리 망루',hp:160,r:42,cost:{w:20,g:10},t:8,max:4,dmg:6,rng:220,cd:1.0,d:'가까이 온 먼지에게 도토리를 쏴요'},
 store:{ko:'창고',hp:180,r:55,cost:{w:30},t:8,max:2,d:'일꾼이 멀리 안 가고 여기에 자원을 내려놔요'},
 farm:{ko:'물고기 양식장',hp:120,r:55,cost:{w:25},t:8,max:3,grow:2.5,d:'생선이 저절로 자라요 (2.5초에 1마리)'},
 market:{ko:'고양이 시장',hp:180,r:55,cost:{f:20,w:30},t:10,max:1,d:'자원을 다른 자원으로 바꿔요. 셈을 맞히면 덤을 줘요'}};
const BUILDABLE=['house','lab','den','tower','store','farm','market'];
const UPG={hp:{ko:'튼튼하게',d:'친구 체력 +20%',cost:[{w:30,g:20},{w:60,g:40}]},atk:{ko:'세게',d:'친구 힘 +20%',cost:[{w:40,g:20},{w:70,g:40}]},carry:{ko:'많이 나르기',d:'일꾼이 2개씩 더 날라요',cost:[{f:30,w:30},{f:60,w:60}]}};
const UP_T_FAST=3,UP_T_SLOW=20;
const MON={soot:{ko:'먼지뭉치',hp:30,sp:64,dmg:5,cd:1,r:22,rng:30},bunny:{ko:'깡총 먼지',hp:18,sp:128,dmg:3,cd:.8,r:18,rng:26,worker:1},
 split:{ko:'뭉게뭉게 먼지',hp:56,sp:56,dmg:6,cd:1.1,r:28,rng:32,split:1},mini:{ko:'꼬마 먼지',hp:12,sp:100,dmg:2,cd:.8,r:14,rng:24},
 shade:{ko:'그림자 먼지',hp:26,sp:80,dmg:4,cd:.9,r:20,rng:28,shade:1},bat:{ko:'풍선 박쥐',hp:30,sp:90,dmg:4,cd:1,r:22,rng:30,fly:1},
 rock:{ko:'돌멩이 먼지',hp:90,sp:44,dmg:8,cd:1.2,r:26,rng:32,armor:.5},spit:{ko:'침 뱉는 먼지',hp:24,sp:70,dmg:4,cd:1.3,r:20,rng:150,shot:1},
 mender:{ko:'솜사탕 먼지',hp:34,sp:60,dmg:2,cd:1,r:22,rng:28,heal:6},mole:{ko:'두더지 먼지',hp:44,sp:86,dmg:10,cd:1,r:22,rng:30,digger:1},
 wind:{ko:'회오리 대장',hp:700,sp:50,dmg:14,cd:1.2,r:46,rng:50,boss:1}};
const CFG={1:{peace:200,every:120,shieldAt:780,nestHp:1400,denHp:320,cycle:['dad','kid','dad'],bat:3},
           2:{peace:180,every:110,shieldAt:840,nestHp:2000,denHp:420,cycle:['kid','dad','dad'],bat:1},
           3:{peace:175,every:105,shieldAt:880,nestHp:2400,denHp:480,cycle:['dad','kid','kid'],bat:1},
           4:{peace:170,every:100,shieldAt:920,nestHp:2800,denHp:540,cycle:['kid','dad','kid'],bat:1}};
const NODE_MAX={fish:300,wood:300,gem:200,gold:1};
const REGROW={fish:2,wood:2.5,gem:5};   // 몇 초마다 1개씩 다시 자라나
const GOLD_BACK=150;
const RK={fish:'f',wood:'w',gem:'g'};
const CARRY=5,CAP_F=26,CAP_W=10,MET_T=18,MET_DMG=40,BUILD_R=760,GOLD={f:20,w:20,g:10},GIFT=10,DEN_PRIZE={f:40,w:40,g:20};
const T_FAST=1,T_SLOW=10,T_MAKE=6;const PXN=[0,0,20,55,110,190],PET_MAX=3,PET_BACK=40,BONUS_CD=15;
const FIX_HP=10,FIX_PER=10; // 일꾼 한 마리가 1초에 체력 10 고침, 10 고칠 때마다 장작 1

/* ---------- 칸 지도·길 찾기 ---------- */
function grid(M){const g=new Uint8Array(GW*GH);const lakes=(M.lake?[M.lake]:[]).concat(M.ponds||[]);
 for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++){const x=cx*CS+CS/2,y=cy*CS+CS/2;let b=0;
  for(const [tx,ty,tr] of M.trees)if(Math.hypot(x-tx,y-ty)<tr*0.78){b=1;break}
  if(!b)for(const [lx,ly,rx,ry] of lakes)if(((x-lx)/(rx*0.97))**2+((y-ly)/(ry*0.97))**2<1){b=1;break}
  g[cy*GW+cx]=b}
 return g}
const cellOf=(x,y)=>Math.max(0,Math.min(GH-1,Math.floor(y/CS)))*GW+Math.max(0,Math.min(GW-1,Math.floor(x/CS)));
const blockedAt=(G,x,y)=>x<10||y<10||x>W-10||y>H-10||G.grid[cellOf(x,y)]===1;
function nearFree(G,x,y){if(!blockedAt(G,x,y))return{x,y};for(let r=CS;r<500;r+=CS)for(let a=0;a<6.28;a+=.4){const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(!blockedAt(G,px,py))return{x:px,y:py}}return{x,y}}
const DIRS=[[1,0,10],[-1,0,10],[0,1,10],[0,-1,10],[1,1,14],[1,-1,14],[-1,1,14],[-1,-1,14]];
function field(G,tx,ty){const tc=cellOf(tx,ty);let f=G.fields.get(tc);if(f)return f;
 if(G.fields.size>60)G.fields.clear();
 f=new Int32Array(GW*GH).fill(1e9);const q=new Int32Array(GW*GH*4);let qh=0,qt=0;q[qt++]=tc;f[tc]=0;
 while(qh<qt){const c=q[qh++];const cx=c%GW,cy=(c/GW)|0;const d=f[c];
  for(const [dx,dy,w] of DIRS){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const n=ny*GW+nx;if(G.grid[n]&&n!==tc)continue;
   if(dx&&dy&&(G.grid[cy*GW+nx]||G.grid[ny*GW+cx]))continue;
   if(d+w<f[n]){f[n]=d+w;if(qt<q.length)q[qt++]=n}}}
 G.fields.set(tc,f);return f}
function los(G,ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay);const n=Math.ceil(d/18);for(let i=1;i<n;i++){const t=i/n;if(G.grid[cellOf(ax+(bx-ax)*t,ay+(by-ay)*t)])return false}return true}
function stepTo(G,e,tx,ty,sp,dt,fly){let gx=tx,gy=ty;
 if(!fly){e.lt=(e.lt||0)-dt;
  if(e.lt<=0){e.lt=.4;e.direct=Math.hypot(tx-e.x,ty-e.y)<800&&los(G,e.x,e.y,tx,ty)}
  if(!e.direct){const f=field(G,tx,ty);let c=cellOf(e.x,e.y);
   for(let s=0;s<2;s++){const cx=c%GW,cy=(c/GW)|0;let best=c,bd=f[c];
    for(const [dx,dy] of DIRS){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const n=ny*GW+nx;if(f[n]<bd){bd=f[n];best=n}}
    if(best===c)break;c=best}
   if(c!==cellOf(tx,ty)){gx=(c%GW)*CS+CS/2;gy=((c/GW)|0)*CS+CS/2}}}
 const dx=gx-e.x,dy=gy-e.y,d=Math.hypot(dx,dy);if(d<1)return Math.hypot(tx-e.x,ty-e.y);
 const s=Math.min(d,sp*dt*(e.slow>0?.5:1));const nx=e.x+dx/d*s,ny=e.y+dy/d*s;
 if(fly||!blockedAt(G,nx,ny)){e.x=nx;e.y=ny}else if(!blockedAt(G,nx,e.y))e.x=nx;else if(!blockedAt(G,e.x,ny))e.y=ny;
 if(Math.abs(dx)>2)e.face=dx<0?1:0;
 return Math.hypot(tx-e.x,ty-e.y)}

/* ---------- 새 판 ---------- */
function newGame(o){o=o||{};const map=MAPS.find(m=>m.id===(o.map|0))||MAPS[0];const C=CFG[map.id];
 const G={map:map.id,M:map,C,t:0,ph:'play',pz:0,nid:1,fx:[],grid:grid(map),fields:new Map(),
  res:{dad:{f:150,w:120,g:40},kid:{f:150,w:120,g:40}},human:{dad:!!(o.human&&o.human.dad),kid:!!(o.human&&o.human.kid)},
  up:{dad:{hp:0,atk:0,carry:0},kid:{hp:0,atk:0,carry:0}},
  blds:[],nodes:[],ents:[],dens:[],flags:[],camps:[],hqlv:{dad:1,kid:1},rally:{dad:null,kid:null},
  hero:{dad:{lv:1,xp:0,cd:0,back:0},kid:{lv:1,xp:0,cd:0,back:0}},petBack:[],boost:{dad:0,kid:0},bonusT:{dad:-99,kid:-99},wave:0,met:null,sh:0,nest:{x:map.nest[0],y:map.nest[1],hp:C.nestHp,mhp:C.nestHp,hitT:-99,gT:0},goldBack:[],denKilled:0,raidT:null,raidN:0,
  ai:{dad:{t:0,ping:null,gift:0,up:0},kid:{t:0,ping:null,gift:0,up:0}},rnd:o.rnd||Math.random,stars:0,retries:o.retries|0,lost:null};
 if(!G.human.dad&&!G.human.kid)G.human.kid=true;
 const b=o.bonus||{};for(const s of SIDES){const x=b[s]||0;G.res[s].f+=x;G.res[s].w+=x;G.res[s].g+=Math.floor(x/2)}
 for(const s of SIDES){const [hx,hy]=map.hq[s],[ux,uy]=map.house[s];addB(G,'hq',s,hx,hy,1);addB(G,'house',s,ux,uy,1)}
 for(const [k,x,y] of map.nodes)G.nodes.push({id:G.nid++,k,x,y,amt:NODE_MAX[k],gr:0});
 for(const [x,y] of map.dens)G.dens.push({id:G.nid++,den:1,x,y,hp:C.denHp,mhp:C.denHp,t:60+G.rnd()*30,hitT:-99});
 for(const s of SIDES)for(let i=0;i<6;i++){const h=hq(G,s);const u=addU(G,'worker',s,h.x+(s==='dad'?70:-70)+(i%4)*22,h.y+80+(i>>2)*26);autoGather(G,u,i)}
 for(const s of SIDES)spawnHero(G,s);
 const fl=spots(G,2,1000,750,[]);for(const [x,y] of fl)G.flags.push({id:G.nid++,x,y,own:'',cap:'',p:0,gt:0,n:0});
 const cp=spots(G,3,700,600,fl);for(const [x,y] of cp)G.camps.push({id:G.nid++,x,y,t:0,w:{k:FRIENDS[Math.floor(G.rnd()*FRIENDS.length)],miss:0}});
 return G}
/* 거점 깃발·야생 친구 자리: 왼쪽 절반에서 고르고 오른쪽에 거울처럼 놓아요 (지도가 좌우 대칭) */
function spots(G,n,dHq,dNest,avoid){const M=G.M;const [hx,hy]=M.hq.dad;const f=field(G,hx,hy);const C=[];
 for(let y=300;y<H-200;y+=100)for(let x=200;x<W/2-200;x+=100){if(f[cellOf(x,y)]>=1e9)continue;let ok=true;for(let dx=-80;dx<=80&&ok;dx+=40)for(let dy=-80;dy<=40&&ok;dy+=40)if(blockedAt(G,x+dx,y+dy))ok=false;if(!ok)continue;
  if(blockedAt(G,W-x,y)||f[cellOf(W-x,y)]>=1e9)continue;
  if(Math.hypot(x-hx,y-hy)<dHq||Math.hypot(x-M.nest[0],y-M.nest[1])<dNest)continue;
  if(G.nodes.some(q=>Math.hypot(q.x-x,q.y-y)<160)||G.dens.some(d=>Math.hypot(d.x-x,d.y-y)<320)||avoid.some(([ax,ay])=>Math.hypot(ax-x,ay-y)<500||Math.hypot(W-ax-x,ay-y)<500))continue;C.push([x,y])}
 const out=[];const ref=[[hx,hy],[M.nest[0],M.nest[1]],...avoid];
 for(let i=0;i<n&&C.length;i++){let best=null,bv=-1;for(const c of C){const ds=[...ref,...out].map(([a,b])=>Math.hypot(a-c[0],b-c[1]));const v=Math.min(...ds)-.15*Math.hypot(c[0]-hx,c[1]-hy);if(v>bv){bv=v;best=c}}out.push(best)}
 return out.concat(out.map(([x,y])=>[W-x,y]))}
function spawnHero(G,s){const h=hq(G,s);if(!h)return;const u=addU(G,'hero_'+s,s,h.x+(s==='dad'?140:-140),h.y-60);u.face=s==='kid'?1:0;return u}
const heroOf=(G,s)=>G.ents.find(e=>e.side===s&&e.k==='hero_'+s&&e.hp>0);
function addB(G,k,side,x,y,done){const B=BLD[k];const b={id:G.nid++,k,side,x,y,hp:done?B.hp:B.hp*.15,mhp:B.hp,prog:done?1:0,q:[],cd:0,gt:0};G.blds.push(b);return b}
function addU(G,k,side,x,y){const U=UNIT[k];const p=nearFree(G,x,y);const hm=k==='worker'?1:(1+.2*G.up[side].hp)*(U.hero?1+.15*(G.hero[side].lv-1):1);
 const u={id:G.nid++,k,side,x:p.x,y:p.y,hp:Math.round(U.hp*hm),mhp:Math.round(U.hp*hm),cd:0,face:side==='kid'?1:0,o:null,home:{x:p.x,y:p.y},carry:null,gt:0,atk:0};G.ents.push(u);return u}
function addM(G,k,x,y,tgt,w){const Mo=MON[k];const sc=(G.human.dad&&G.human.kid?1.2:1)*(Mo.boss?1:1+.08*G.wave);const p=Mo.fly?{x,y}:nearFree(G,x,y);
 const m={id:G.nid++,k,side:'m',x:p.x,y:p.y,hp:Math.round(Mo.hp*sc),mhp:Math.round(Mo.hp*sc),cd:0,face:0,tgt,w,atk:0,vis:!Mo.shade};G.ents.push(m);return m}
const hq=(G,s)=>G.blds.find(b=>b.k==='hq'&&b.side===s);
const friends=(G,s)=>G.ents.filter(e=>e.side===s&&e.k!=='worker');
const cntF=(G,s)=>G.ents.filter(e=>e.side===s&&e.k!=='worker'&&!UNIT[e.k].hero&&!e.pet).length;
const petsOf=(G,s)=>G.ents.filter(e=>e.side===s&&e.pet&&e.hp>0).length+G.petBack.filter(p=>p.s===s).length;
const capF=(G,s)=>CAP_F+4*(G.hqlv[s]-1),capW=(G,s)=>CAP_W+2*(G.hqlv[s]-1),buildR=(G,s)=>BUILD_R+200*(G.hqlv[s]-1);
const workers=(G,s)=>G.ents.filter(e=>e.side===s&&e.k==='worker');
const canPay=(r,c)=>r.f>=(c.f|0)&&r.w>=(c.w|0)&&r.g>=(c.g|0);
const pay=(r,c)=>{r.f-=c.f|0;r.w-=c.w|0;r.g-=c.g|0};
const queued=(G,s)=>G.blds.filter(b=>b.side===s).reduce((n,b)=>n+b.q.filter(q=>UNIT[q.k]&&q.k!=='worker').length,0);
const hasB=(G,s,k)=>G.blds.some(b=>b.side===s&&b.k===k&&b.prog>=1);
const dmgOf=(G,u,U)=>U.dmg*(1+.2*G.up[u.side].atk)*(U.hero?1+.15*(G.hero[u.side].lv-1):1)*(u.pet?1+.2*(u.lv-1):1)*(u.duo?1.2:1)*(u.buf>G.t?1.3:1);

/* ---------- 행동 ---------- */
function makeUnit(G,side,k,fast){const U=UNIT[k];if(!U||k==='worker'||U.hero)return'no';if(U.side!==side&&U.side!=='both')return'role';
 if(U.hqlv&&G.hqlv[side]<U.hqlv)return'hqlv';
 if(cntF(G,side)+queued(G,side)>=capF(G,side))return'cap';
 const hs=G.blds.filter(b=>b.side===side&&b.k===U.from&&b.prog>=1);if(!hs.length)return U.from==='den'?'noden':'nohouse';
 if(!canPay(G.res[side],U.cost))return'res';pay(G.res[side],U.cost);
 hs.sort((a,b)=>a.q.length-b.q.length);const t=fast===2?T_FAST:T_MAKE*(U.from==='den'?1.5:U.from==='hq'?1.3:1);hs[0].q.push({k,t,tot:t});return'ok'}
function makeWorker(G,side){const h=hq(G,side);if(!h)return'no';if(workers(G,side).length+h.q.filter(q=>q.k==='worker').length>=capW(G,side))return'cap';if(h.q.length>=3)return'busy';
 if(!canPay(G.res[side],UNIT.worker.cost))return'res';pay(G.res[side],UNIT.worker.cost);h.q.push({k:'worker',t:UNIT.worker.t,tot:UNIT.worker.t});return'ok'}
function research(G,side,k,fast){const U=UPG[k];if(!U)return'no';const lab=G.blds.find(b=>b.side===side&&b.k==='lab'&&b.prog>=1);if(!lab)return'nolab';
 const lv=G.up[side][k]+lab.q.filter(q=>q.k==='up:'+k).length;if(lv>=U.cost.length)return'max';if(lab.q.length)return'busy';
 if(!canPay(G.res[side],U.cost[lv]))return'res';pay(G.res[side],U.cost[lv]);const t=fast===2?UP_T_FAST:12;lab.q.push({k:'up:'+k,t,tot:t});return'ok'}
function buildOk(G,side,k,x,y){const B=BLD[k];if(!B||!B.cost)return'no';const h=hq(G,side);if(!h)return'no';
 if(G.blds.filter(b=>b.side===side&&b.k===k).length>=B.max)return'max';
 if(B.req&&!hasB(G,side,B.req))return'req';
 const near=G.blds.some(b=>b.side===side&&(b.k==='hq'||b.k==='store')&&b.prog>=1&&Math.hypot(x-b.x,y-b.y)<=(b.k==='hq'?buildR(G,side):420));
 if(!near)return'far';
 if(blockedAt(G,x,y)||blockedAt(G,x-30,y)||blockedAt(G,x+30,y)||blockedAt(G,x,y-30))return'spot';
 if(G.blds.some(b=>Math.hypot(b.x-x,b.y-y)<130)||G.nodes.some(n=>Math.hypot(n.x-x,n.y-y)<110)||G.dens.some(d=>Math.hypot(d.x-x,d.y-y)<300)||Math.hypot(G.nest.x-x,G.nest.y-y)<500||G.flags.some(f=>Math.hypot(f.x-x,f.y-y)<200)||G.camps.some(c=>Math.hypot(c.x-x,c.y-y)<200))return'spot';
 if(!canPay(G.res[side],B.cost))return'res';return'ok'}
function build(G,side,k,x,y){x=+x||0;y=+y||0;const r=buildOk(G,side,k,x,y);if(r!=='ok')return r;pay(G.res[side],BLD[k].cost);addB(G,k,side,x,y,0);G.fx.push({k:'build',x,y});return'ok'}
function gold(G,side,id){const n=G.nodes.find(n=>n.id===id&&n.k==='gold');if(!n)return'gone';G.nodes=G.nodes.filter(x=>x!==n);G.goldBack.push({x:n.x,y:n.y,t:G.t+GOLD_BACK});
 const r=G.res[side];r.f+=GOLD.f;r.w+=GOLD.w;r.g+=GOLD.g;G.fx.push({k:'gold',x:n.x,y:n.y,s:side});return'ok'}
function gift(G,side,rk){if(!['f','w','g'].includes(rk))return'no';if(G.res[side][rk]<GIFT)return'res';G.res[side][rk]-=GIFT;G.res[other(side)][rk]+=GIFT;G.fx.push({k:'gift',s:side,r:rk});return'ok'}
function ping(G,side,x,y,help){x=Math.max(0,Math.min(W,+x||0));y=Math.max(0,Math.min(H,+y||0));G.fx.push({k:'ping',x,y,s:side,help:help?1:0});
 const o=other(side);if(!G.human[o])G.ai[o].ping={x,y,t:G.t};return'ok'}
/* 명령: ids 의 내 친구·일꾼에게. tk: 'node'|'mon'|'nest'|'den'|'' */
function order(G,side,ids,x,y,tk,tid){if(!Array.isArray(ids))return'no';x=Math.max(20,Math.min(W-20,+x||0));y=Math.max(20,Math.min(H-20,+y||0));
 const us=G.ents.filter(e=>e.side===side&&ids.includes(e.id));if(!us.length)return'no';
 const node=tk==='node'?G.nodes.find(n=>n.id===tid&&n.k!=='gold'):null;
 const fr=us.filter(u=>u.k!=='worker'),wk=us.filter(u=>u.k==='worker');
 fr.forEach((u,i)=>{const a=i*2.4,r=i?30*Math.sqrt(i):0;const p={x:x+Math.cos(a)*r,y:y+Math.sin(a)*r};
  if(tk==='mon'||tk==='nest'||tk==='den')u.o={t:'atk',id:tk==='nest'?-1:tid,den:tk==='den',x,y};else u.o={t:'go',x:p.x,y:p.y}});
 const fb=tk==='bld'?G.blds.find(b=>b.id===tid&&b.side===side&&b.prog>=1):null;
 wk.forEach((u,i)=>{if(fb){u.o={t:'fix',bid:fb.id,back:u.o&&u.o.t==='gath'?u.o.nid:0}}else if(node){u.o={t:'gath',nid:node.id};u.carry=u.carry&&u.carry.k===RK[node.k]?u.carry:null}else u.o={t:'go',x:x+(i%3)*26-26,y:y+((i/3)|0)*26}});
 return'ok'}
function hqUp(G,side,n){const h=hq(G,side);if(!h)return'no';const lv=G.hqlv[side]+(h.q.some(q=>q.k.startsWith('hq:'))?1:0);if(lv>=3)return'max';if(h.q.some(q=>q.k.startsWith('hq:')))return'busy';
 const c=HQUP[lv+1];if(!canPay(G.res[side],c))return'res';pay(G.res[side],c);const t=lv+1===2?15:20;h.q.push({k:'hq:'+(lv+1),t,tot:t});return'ok'}
function trade(G,side,i,n,good){const D=DEALS[i|0];if(!D)return'no';if(!hasB(G,side,'market'))return'nomarket';n=Math.max(1,Math.min(5,n|0));const r=G.res[side];
 if(r[D.from]<D.a*n)return'res';r[D.from]-=D.a*n;const got=D.b*n+(good?n:0);r[D.to]+=got;G.fx.push({k:'trade',s:side,r:D.to,n:got});return'ok'}
function tame(G,side,id,good){const c=G.camps.find(c=>c.id===id&&c.w);if(!c)return'gone';if(G.t<c.w.miss)return'wait';
 if(!G.ents.some(e=>e.side===side&&e.hp>0&&Math.hypot(e.x-c.x,e.y-c.y)<380))return'tfar';
 if(!good){c.w.miss=G.t+8;G.fx.push({k:'tamemiss',x:c.x,y:c.y,s:side});return'miss'}
 if(petsOf(G,side)>=PET_MAX)return'petmax';
 const u=addPet(G,side,c.w.k,c.x,c.y+50,1,0);c.w=null;c.t=G.t+90;G.fx.push({k:'tame',x:c.x,y:c.y,u:u.k,s:side});return'ok'}
function addPet(G,side,k,x,y,lv,xp){const u=addU(G,k,side,x,y);u.pet=1;u.lv=lv;u.xp=xp;const m=Math.round(u.mhp*(1+.2*(lv-1)));u.hp=m;u.mhp=m;return u}
function bonus(G,side,kind){if(G.t-G.bonusT[side]<BONUS_CD)return'cd';G.bonusT[side]=G.t;const r=G.res[side];
 if(kind==='rush'){let n=0;for(const b of G.blds)if(b.side===side&&b.q.length){b.q[0].t=0;n++}if(!n)kind='res'}
 if(kind==='heal'){for(const e of G.ents)if(e.side===side&&e.k!=='worker'&&e.hp>0){e.hp=e.mhp;e.buf=G.t+10}}
 if(kind==='hero'){const H=G.hero[side];H.cd=0;if(H.back)H.back=G.t}
 if(kind==='boost')G.boost[side]=G.t+45;
 if(kind==='res'){const a=30+5*G.wave;r.f+=a;r.w+=a;r.g+=Math.round(a/2)}
 G.fx.push({k:'bonus',s:side,r:kind,n:30+5*G.wave});return'ok'}
function skill(G,side,good){const h=heroOf(G,side);if(!h)return'nohero';const H=G.hero[side];if(G.t<H.cd)return'cd';H.cd=G.t+SKILL_CD;
 if(side==='dad'){for(const e of G.ents){if(e.side==='m'||e.k==='worker'||e.hp<=0||Math.hypot(e.x-h.x,e.y-h.y)>320)continue;e.hp=Math.min(e.mhp,e.hp+e.mhp*(good?.35:.18));e.buf=G.t+(good?10:5)}G.fx.push({k:'cheer',x:R(h.x),y:R(h.y),s:side})}
 else{for(const m of G.ents){if(m.side!=='m'||m.hp<=0||Math.hypot(m.x-h.x,m.y-h.y)>280)continue;hurt(G,m,good?45:22)}G.fx.push({k:'starfall',x:R(h.x),y:R(h.y),s:side})}
 return'ok'}
function fix(G,side,id){const b=G.blds.find(b=>b.id===id&&b.side===side&&b.prog>=1);if(!b)return'no';if(b.hp>=b.mhp)return'full';
 const ws=workers(G,side).filter(w=>!(w.o&&w.o.t==='fix')).sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y)).slice(0,2);
 const already=workers(G,side).filter(w=>w.o&&w.o.t==='fix'&&w.o.bid===id).length;if(!ws.length&&!already)return'nowk';
 for(const w of ws)w.o={t:'fix',bid:b.id,back:w.o&&w.o.t==='gath'?w.o.nid:0};return'ok'}
function rally(G,side,x,y){if(x===null||x===undefined){G.rally[side]=null;return'ok'}G.rally[side]={x:Math.max(40,Math.min(W-40,+x||0)),y:Math.max(40,Math.min(H-40,+y||0))};return'ok'}
function meteor(G,side){const m=G.met;if(!m||m.done||G.t>m.until)return'late';m.ok[side]=true;
 if(SIDES.every(s=>m.ok[s]||!G.human[s])){m.done=1;let n=0;for(const e of G.ents)if(e.side==='m'&&e.w===m.w&&e.hp>0){hurt(G,e,MET_DMG);n++;G.fx.push({k:'meteor',x:e.x,y:e.y})}G.fx.push({k:'metgo',n});return'go'}
 return'wait'}

/* ---------- 일꾼 ---------- */
function autoGather(G,u,i){const order=['fish','wood','fish','wood','gem'];const h=hq(G,u.side);
 const n=i==null?workers(G,u.side).length-1:i;let want=order[n%order.length];
 const r=G.res[u.side];if(i==null){if(r.f<r.w)want='fish';else if(r.w<r.f-10)want='wood';if(n>=4&&r.g<30)want='gem'}
 const nd=nearestNode(G,want,h.x,h.y)||nearestNode(G,null,h.x,h.y);if(nd)u.o={t:'gath',nid:nd.id}}
function nearestNode(G,k,x,y,minAmt){let best=null,bd=1e9;for(const n of G.nodes){if(n.k==='gold'||n.amt<(minAmt||CARRY)||(k&&n.k!==k))continue;const d=Math.hypot(n.x-x,n.y-y)+(n.busy||0)*60;if(d<bd){bd=d;best=n}}return best}
function dropAt(G,u){let best=null,bd=1e9;for(const b of G.blds){if(b.side!==u.side||b.prog<1||(b.k!=='hq'&&b.k!=='store'))continue;const d=Math.hypot(b.x-u.x,b.y-u.y);if(d<bd){bd=d;best=b}}return best}
function workerStep(G,u,dt){const o=u.o;const U=G.boost[u.side]>G.t?{...UNIT.worker,sp:UNIT.worker.sp*1.3}:UNIT.worker;
 if(o&&o.t==='go'){if(stepTo(G,u,o.x,o.y,U.sp,dt)<6)u.o=null;return}
 if(o&&o.t==='fix'){const b=G.blds.find(b=>b.id===o.bid&&b.side===u.side&&b.hp>0);if(!b||b.prog<1||b.hp>=b.mhp){u.o=o.back?{t:'gath',nid:o.back}:null;return}
  const d=stepTo(G,u,b.x+((u.id%3)-1)*40,b.y+40,U.sp,dt);if(d>BLD[b.k].r+50)return;
  const r=G.res[u.side];o.acc=(o.acc||0)+FIX_HP*dt;if(o.acc>=FIX_PER){if(r.w<1){if(!o.warn){o.warn=1;G.fx.push({k:'fixnow',s:u.side})}return}r.w--;o.acc-=FIX_PER}
  b.hp=Math.min(b.mhp,b.hp+FIX_HP*dt);u.atk=.2;if(G.rnd()<dt*1.5)G.fx.push({k:'fixfx',x:R(b.x),y:R(b.y-40)});if(b.hp>=b.mhp)G.fx.push({k:'fixed',s:u.side,b:b.k,x:R(b.x),y:R(b.y)});return}
 if(!o||o.t!=='gath')return;
 if(u.carry&&u.carry.n>0&&u.gt<=0){const h=dropAt(G,u);if(!h)return;if(stepTo(G,u,h.x,h.y+20,U.sp,dt)<BLD[h.k].r+30){G.res[u.side][u.carry.k]+=u.carry.n;G.fx.push({k:'dep',x:h.x,y:h.y-60,r:u.carry.k,n:u.carry.n,s:u.side});u.carry=null}return}
 let n=G.nodes.find(n=>n.id===o.nid);
 if(!n||n.amt<CARRY&&u.gt<=0){const kk=n?n.k:null;const nn=nearestNode(G,kk,u.x,u.y)||nearestNode(G,null,u.x,u.y);if(!nn){if(n){stepTo(G,u,n.x+30,n.y+50,U.sp,dt)}return}n=nn;o.nid=n.id}
 const d=stepTo(G,u,n.x,n.y+10,U.sp,dt);
 if(d<60){u.gt+=dt;const need=(n.k==='gem'?2.4:1.6)*(G.boost[u.side]>G.t?.5:1);if(u.gt>=need){u.gt=0;const take=Math.min(CARRY+2*G.up[u.side].carry,n.amt);n.amt-=take;u.carry={k:RK[n.k],n:take}}}
 else u.gt=0}

/* ---------- 싸움 ---------- */
function hurt(G,e,d){if(e.hp<=0)return;e.hp-=d;e.hitT=G.t;if(e===G.nest)return;
 if(e.hp<=0){G.fx.push({k:'poof',x:e.x,y:e.y,big:e.k==='split'||e.k==='hq'||e.k==='wind'||e.den});
  if(e.side==='m')for(const s of SIDES){const h=heroOf(G,s);if(!h||Math.hypot(h.x-e.x,h.y-e.y)>500)continue;const H=G.hero[s];H.xp+=Math.ceil(e.mhp/8);
   while(H.lv<5&&H.xp>=XPN[H.lv+1]){H.lv++;const U=UNIT[h.k];const m=Math.round(U.hp*(1+.2*G.up[s].hp)*(1+.15*(H.lv-1)));h.hp+=m-h.mhp;h.mhp=m;G.fx.push({k:'lvup',s,lv:H.lv,x:R(h.x),y:R(h.y)})}}
  if(e.side==='m')for(const p of G.ents){if(!p.pet||p.hp<=0||Math.hypot(p.x-e.x,p.y-e.y)>420)continue;p.xp+=Math.ceil(e.mhp/8);
   while(p.lv<5&&p.xp>=PXN[p.lv+1]){p.lv++;const U=UNIT[p.k];const m=Math.round(U.hp*(1+.2*G.up[p.side].hp)*(1+.2*(p.lv-1)));p.hp+=m-p.mhp;p.mhp=m;G.fx.push({k:'petlv',s:p.side,u:p.k,lv:p.lv,x:R(p.x),y:R(p.y)})}}
  if(e.pet){G.petBack.push({s:e.side,k:e.k,lv:e.lv,xp:e.xp,t:G.t+PET_BACK});G.fx.push({k:'petdown',s:e.side,u:e.k})}
  if(UNIT[e.k]&&UNIT[e.k].hero){G.hero[e.side].back=G.t+HERO_BACK;G.fx.push({k:'herodown',s:e.side})}
  if(e.side==='m'&&MON[e.k].split)for(let i=0;i<2;i++)addM(G,'mini',e.x+(i?18:-18),e.y,e.tgt,e.w);
  if(e.side==='m'&&MON[e.k].boss){for(const s of SIDES){G.res[s].f+=30;G.res[s].g+=15}G.fx.push({k:'boss'})}}}
const canHit=(U,m)=>!MON[m.k]||!MON[m.k].fly||U.air||U.fly;
function nearestEnemyOf(G,e,rad,U){let best=null,bd=rad;for(const m of G.ents){if(m.side!=='m'||m.hp<=0||!m.vis||(U&&!canHit(U,m)))continue;const d=Math.hypot(m.x-e.x,m.y-e.y);if(d<bd){bd=d;best=m}}return best}
function nestTarget(G){return G.sh===2&&G.nest.hp>0?G.nest:null}
function strike(G,e,t,U){e.cd=U.cd;e.atk=.25;e.face=t.x<e.x?1:0;let chg=1;if(U.charge){if(G.t-(e.lastHit==null?-99:e.lastHit)>4){chg=U.charge;G.fx.push({k:'charge',x:Math.round(t.x),y:Math.round(t.y)})}e.lastHit=G.t}
 const dmg=chg*dmgOf(G,e,U)*((t===G.nest||t.den)&&U.siege?U.siege:1)*(t.side==='m'&&MON[t.k]&&MON[t.k].armor&&!U.siege&&!U.aoe?MON[t.k].armor:1);
 if(U.shot)G.fx.push({k:'shot',a:[Math.round(e.x),Math.round(e.y-20)],b:[Math.round(t.x),Math.round(t.y-20)],s:U.shot});
 if(U.aoe){for(const m of G.ents){if(m.side!=='m'||m.hp<=0||!canHit(U,m))continue;const d=Math.hypot(m.x-t.x,m.y-t.y);if(d<=U.aoe){hurt(G,m,dmg);if(U.slowHit)m.slow=Math.max(m.slow||0,U.slowHit);if(U.push){const k=U.push/(d||1);const nx=m.x+(m.x-e.x)*k*.5,ny=m.y+(m.y-e.y)*k*.5;if(!blockedAt(G,nx,ny)){m.x=nx;m.y=ny}}}}
  if(t===G.nest||t.den)hurt(G,t,dmg);G.fx.push({k:U.push?'spike':'boom',x:Math.round(t.x),y:Math.round(t.y)})}
 else{hurt(G,t,dmg);if(U.slowHit&&t.side==='m')t.slow=Math.max(t.slow||0,U.slowHit)}}
function healStep(G,u,U,dt){u.cd-=dt;u.atk=Math.max(0,u.atk-dt);let best=null,bl=0;
 for(const e of G.ents){if(e.side==='m'||e.hp<=0||e.hp>=e.mhp||e===u)continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d>U.rng+200)continue;const l=(e.mhp-e.hp)/e.mhp;if(l>bl){bl=l;best=e}}
 if(best){const d=Math.hypot(best.x-u.x,best.y-u.y);if(d>U.rng)stepTo(G,u,best.x,best.y,U.sp,dt);else if(u.cd<=0){u.cd=U.cd;u.atk=.25;best.hp=Math.min(best.mhp,best.hp+U.heal*(1+.2*G.up[u.side].atk));G.fx.push({k:'heal',x:Math.round(best.x),y:Math.round(best.y)})}return true}
 return false}
function denTarget(G,id){return G.dens.find(d=>d.id===id&&d.hp>0)}
function friendStep(G,u,dt){const U=UNIT[u.k];u.cd-=dt;u.atk=Math.max(0,u.atk-dt);const o=u.o;
 if(U.heal){if(o&&o.t==='go'){if(stepTo(G,u,o.x,o.y,U.sp,dt,U.fly)<8){u.o=null;u.home={x:u.x,y:u.y}}if(u.cd<=0)healStep(G,u,{...U,rng:U.rng-100},0);return}
  if(o&&o.t==='atk'){if(healStep(G,u,U,dt))return;if(stepTo(G,u,o.x,o.y+120,U.sp,dt)<60){u.o=null;u.home={x:u.x,y:u.y}}return}
  if(healStep(G,u,U,dt))return;if(Math.hypot(u.home.x-u.x,u.home.y-u.y)>10)stepTo(G,u,u.home.x,u.home.y,U.sp,dt);return}
 const aggro=U.rng+(U.rng>100?60:150);
 if(U.fixer&&!nearestEnemyOf(G,u,220,U)){let fb=null;for(const b of G.blds)if(b.side===u.side&&b.prog>=1&&b.hp>0&&b.hp<b.mhp&&Math.hypot(b.x-u.x,b.y-u.y)<BLD[b.k].r+260){fb=b;break}
  if(fb){const d=Math.hypot(fb.x-u.x,fb.y-u.y);if(d>BLD[fb.k].r+30)stepTo(G,u,fb.x,fb.y,U.sp,dt);else{fb.hp=Math.min(fb.mhp,fb.hp+U.fixer*dt);u.atk=.2;u.ft=(u.ft||0)-dt;if(u.ft<=0){u.ft=1.2;G.fx.push({k:'fixfx',x:Math.round(fb.x),y:Math.round(fb.y-30)})}}return}}
 let tgt=null;
 if(o&&o.t==='atk'){
  if(o.den){tgt=denTarget(G,o.id);if(!tgt){u.o={t:'go',x:o.x,y:o.y+100};return}}
  else if(o.id===-1){tgt=nestTarget(G);if(!tgt){const d=stepTo(G,u,o.x,o.y+120,U.sp,dt,U.fly);tgt=nearestEnemyOf(G,u,aggro,U);if(!tgt){if(d<50)u.home={x:u.x,y:u.y};return}}}
  else{tgt=G.ents.find(m=>m.id===o.id&&m.hp>0&&m.vis&&canHit(U,m));if(!tgt){u.o={t:'go',x:o.x,y:o.y};return}}
  const near=nearestEnemyOf(G,u,Math.min(aggro,160),U);if(near&&(tgt===G.nest||tgt.den))tgt=near}
 if(!tgt)tgt=nearestEnemyOf(G,u,aggro,U);
 if(!tgt&&nestTarget(G)&&Math.hypot(G.nest.x-u.x,G.nest.y-u.y)<aggro+110)tgt=G.nest;
 if(!tgt){for(const d of G.dens)if(d.hp>0&&Math.hypot(d.x-u.x,d.y-u.y)<aggro+80){tgt=d;break}}
 if(!tgt&&!o&&Math.hypot(u.home.x-u.x,u.home.y-u.y)<330)tgt=nearestEnemyOf(G,u,240,U);
 if(tgt){const rr=(tgt===G.nest?80:tgt.den?60:MON[tgt.k].r)+U.rng;const d=Math.hypot(tgt.x-u.x,tgt.y-u.y);
  if(d>rr)stepTo(G,u,tgt.x,tgt.y,U.sp,dt,U.fly);else if(u.cd<=0)strike(G,u,tgt,U);return}
 if(o&&o.t==='go'){if(stepTo(G,u,o.x,o.y,U.sp,dt,U.fly)<8){u.o=null;u.home={x:u.x,y:u.y}}return}
 if(!o&&Math.hypot(u.home.x-u.x,u.home.y-u.y)>10)stepTo(G,u,u.home.x,u.home.y,U.sp,dt,U.fly)}
function monStep(G,m,dt){const Mo=MON[m.k];m.cd-=dt;m.atk=Math.max(0,m.atk-dt);m.rt=(m.rt||0)-dt;if(m.slow>0)m.slow-=dt;
 if(Mo.heal){m.ht=(m.ht||0)-dt;if(m.ht<=0){m.ht=1;let n=0;for(const o of G.ents){if(o.side!=='m'||o===m||o.hp<=0||o.hp>=o.mhp||Math.hypot(o.x-m.x,o.y-m.y)>130)continue;o.hp=Math.min(o.mhp,o.hp+Mo.heal);n++}if(n&&G.rnd()<.5)G.fx.push({k:'mheal',x:R(m.x),y:R(m.y)})}}
 if(m.rt<=0||(m.foe&&m.foe.hp<=0)){m.rt=.35;m.foe=null;let bd=Mo.worker?230:Mo.boss?260:160;
  if(Mo.digger){bd=700;for(const b of G.blds){if(b.hp<=0)continue;const d=Math.hypot(b.x-m.x,b.y-m.y)-BLD[b.k].r;if(d<bd){bd=d;m.foe=b}}if(m.foe)bd=0}
  for(const e of G.ents){if(e.side==='m'||e.hp<=0)continue;let d=Math.hypot(e.x-m.x,e.y-m.y);if(Mo.worker&&e.k==='worker')d*=.5;const tu=UNIT[e.k].taunt;if(tu&&d<tu)d*=.3;if(d<bd){bd=d;m.foe=e}}
  for(const b of G.blds){const d=Math.hypot(b.x-m.x,b.y-m.y)-BLD[b.k].r;if(d<bd){bd=d;m.foe=b}}
  if(m.guard&&!m.foe){let bd2=Mo.boss?600:440;for(const e of G.ents){if(e.side==='m')continue;const d=Math.hypot(e.x-m.home.x,e.y-m.home.y);if(d<bd2){bd2=d;m.foe=e}}}}
 const f=m.foe;
 if(f&&f.hp>0){const rr=(f.prog!==undefined?BLD[f.k].r:UNIT[f.k].r)+Mo.rng;const d=Math.hypot(f.x-m.x,f.y-m.y);
  if(d>rr)stepTo(G,m,f.x,f.y,Mo.sp,dt,Mo.fly);else if(m.cd<=0){m.cd=Mo.cd;m.atk=.25;m.face=f.x<m.x?1:0;if(Mo.shot)G.fx.push({k:'shot',a:[R(m.x),R(m.y-20)],b:[R(f.x),R(f.y-20)],s:'goo'});hurt(G,f,Mo.dmg*(Mo.digger&&f.prog!==undefined?1.6:1));
   if(Mo.boss)for(const e of G.ents)if(e.side!=='m'&&e!==f&&Math.hypot(e.x-f.x,e.y-f.y)<70)hurt(G,e,Mo.dmg*.5)}return}
 if(m.guard){const hm=m.home;if(Math.hypot(hm.x-m.x,hm.y-m.y)>40)stepTo(G,m,hm.x,hm.y,Mo.sp,dt,Mo.fly);return}
 const h=hq(G,m.tgt)||hq(G,other(m.tgt));if(h)stepTo(G,m,h.x,h.y,Mo.sp,dt,Mo.fly)}
function towerStep(G,b,dt){const B=BLD.tower;b.cd-=dt;if(b.prog<1||b.cd>0)return;const t=nearestEnemyOf(G,b,B.rng,{air:1});if(!t)return;b.cd=B.cd;
 G.fx.push({k:'shot',a:[Math.round(b.x),Math.round(b.y-70)],b:[Math.round(t.x),Math.round(t.y-20)],s:'acorn'});hurt(G,t,B.dmg*(1+.2*G.up[b.side].atk))}
function separate(G){const es=G.ents;for(let i=0;i<es.length;i++){const a=es[i];if(a.hp<=0)continue;const fa=a.side==='m'?!!MON[a.k].fly:!!UNIT[a.k].fly;const ra=(a.side==='m'?MON[a.k].r:UNIT[a.k].r)*.8;
  for(let j=i+1;j<es.length;j++){const b=es[j];if(b.hp<=0)continue;const fb=b.side==='m'?!!MON[b.k].fly:!!UNIT[b.k].fly;if(fa!==fb)continue;
   const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>90||Math.abs(dy)>90)continue;
   const rb=(b.side==='m'?MON[b.k].r:UNIT[b.k].r)*.8;const d=Math.hypot(dx,dy)||.01,ov=ra+rb-d;
   if(ov>0){const px=dx/d*ov*.5,py=dy/d*ov*.5;if(fa||!blockedAt(G,a.x-px,a.y-py)){a.x-=px;a.y-=py}if(fb||!blockedAt(G,b.x+px,b.y+py)){b.x+=px;b.y+=py}}}}}
function reveal(G){const owls=G.ents.filter(e=>e.k==='owl'&&e.hp>0);const mine=G.ents.filter(e=>e.side!=='m'&&e.hp>0);
 for(const m of G.ents){if(m.side!=='m'||!MON[m.k].shade)continue;
  m.vis=owls.some(o=>Math.hypot(o.x-m.x,o.y-m.y)<UNIT.owl.see)||mine.some(e=>Math.hypot(e.x-m.x,e.y-m.y)<120)||G.blds.some(b=>Math.hypot(b.x-m.x,b.y-m.y)<170)}}

function flagStep(G,dt){for(const f of G.flags){const RR=170,cnt={dad:0,kid:0};let mon=0;
  for(const e of G.ents){if(e.hp<=0||Math.abs(e.x-f.x)>RR||Math.abs(e.y-f.y)>RR||Math.hypot(e.x-f.x,e.y-f.y)>RR)continue;if(e.side==='m'){if(!MON[e.k].fly)mon++}else if(e.k!=='worker')cnt[e.side]++}
  const who=cnt.dad>cnt.kid?'dad':cnt.kid>0?'kid':'';
  if(mon&&!who){if(f.own){f.p-=dt/8;if(f.p<=0){f.p=0;G.fx.push({k:'flaglost',x:f.x,y:f.y,s:f.own});f.own=''}}else if(f.cap){f.p=Math.max(0,f.p-dt/4);if(!f.p)f.cap=''}}
  else if(who&&!mon){if(f.own)f.p=Math.min(1,f.p+dt/8);else if(f.cap&&f.cap!==who){f.p-=dt/6;if(f.p<=0){f.p=0;f.cap=who}}else{f.cap=who;f.p+=dt/6;if(f.p>=1){f.p=1;f.own=who;f.cap='';G.fx.push({k:'flag',x:f.x,y:f.y,s:who})}}}
  if(f.own){f.gt+=dt;if(f.gt>=4){f.gt-=4;const r=G.res[f.own];r.f+=2;r.w+=2;f.n++;if(f.n%3===0)r.g+=1}}}}

/* ---------- 먼지 무리 ---------- */
const waveAt=(G,k)=>G.C.peace+k*G.C.every;
function waveList(G,n){const two=G.human.dad&&G.human.kid;const L=[];const c=x=>Math.max(0,Math.round(x*1.35*(two?1.3:1)*(1+.15*(G.map-1))*(1-.2*G.denKilled)));
 for(let i=0;i<c(4+n*2);i++)L.push('soot');
 if(n>=1)for(let i=0;i<c(1+n*.8);i++)L.push('bunny');
 if(n>=1)for(let i=0;i<c((n+1)/2);i++)L.push('split');
 if(n>=2)for(let i=0;i<c(n/2);i++)L.push('shade');
 if(n>=G.C.bat)for(let i=0;i<c(1+(n-G.C.bat)*.7);i++)L.push('bat');
 const m2=G.map>=2?1:0,m3=G.map>=3?1:0;
 if(n>=2-m2)for(let i=0;i<c(1+(n-2)*.6);i++)L.push('spit');
 if(n>=3-m2)for(let i=0;i<c(n/2.5);i++)L.push('rock');
 if(n>=3-m2)for(let i=0;i<c(1+(n-3)*.4);i++)L.push('mole');
 if(n>=4-m2-m3)for(let i=0;i<c(Math.max(1,(n-3)*.5));i++)L.push('mender');
 if(m3&&n>=1)for(let i=0;i<c(1+n*.5);i++)L.push('rock');
 return L}
function spawnWave(G){const n=G.wave;const tgt=G.C.cycle[n%G.C.cycle.length];const L=waveList(G,n);
 L.forEach((k,i)=>addM(G,k,G.nest.x+((i%7)-3)*34,G.nest.y+130+((i/7)|0)*30,tgt,n));
 G.met={w:n,until:G.t+MET_T,ok:{dad:false,kid:false},done:0};G.fx.push({k:'wave',n,tgt});G.wave++}
/* 큰 무리 사이에 오는 작은 먼지 떼 */
function raidStep(G,dt){if(G.wave<1||G.sh===2)return;G.raidT=(G.raidT==null?50:G.raidT)-dt;if(G.raidT>0)return;G.raidT=Math.max(32,50-G.map*3-G.wave);
 const tgt=G.raidN++%2?'kid':'dad';const n=Math.round((3+G.wave*.8)*(1+.1*(G.map-1))*(G.human.dad&&G.human.kid?1.25:1));const ks=['soot','soot','bunny','spit'].concat(G.wave>=3?['rock','mole']:[]);
 for(let i=0;i<n;i++)addM(G,ks[Math.floor(G.rnd()*ks.length)],G.nest.x+((i%5)-2)*34,G.nest.y+140+((i/5)|0)*30,tgt,G.wave);G.fx.push({k:'raid',tgt})}
function denStep(G,d,dt){if(d.hp<=0)return;d.t-=dt;if(d.t>0)return;d.t=55;const tgt=d.x<W/2?'dad':'kid';
 for(let i=0;i<3+Math.floor(G.t/330);i++)addM(G,G.rnd()<.3?'bunny':G.t>420&&G.rnd()<.3?'spit':'soot',d.x+(i-1)*30,d.y+90,tgt,-2)}

/* ---------- 사람이 없는 기지 (혼자 하기의 다른 고양이) ---------- */
function aiSpot(G,s,k){const h=hq(G,s);const sg=s==='dad'?1:-1;const tries=[[260,-200],[380,-40],[200,-380],[460,-260],[-260,-160],[120,160],[520,120],[-120,-360],[620,-120]];
 for(const [dx,dy] of tries){const x=h.x+dx*sg,y=h.y+dy;if(buildOk(G,s,k,x,y)==='ok')return{x,y}}return null}
function ai(G,s,dt){const A=G.ai[s];A.t-=dt;if(A.t>0)return;A.t=1;const r=G.res[s];const h=hq(G,s);if(!h)return;
 if(workers(G,s).length+h.q.length<8&&!h.q.length)makeWorker(G,s);
 const fs=friends(G,s),nb=k=>G.blds.filter(b=>b.side===s&&b.k===k).length;
 const plan=[['farm',1],['tower',1],['lab',1],['den',1],['house',2],['farm',2],['tower',2],['store',1]];
 for(const [k,n] of plan){if(nb(k)<n){if(canPay(r,BLD[k].cost)&&r.f>=20){const p=aiSpot(G,s,k);if(p)build(G,s,k,p.x,p.y)}break}}
 if(G.t-A.up>40){const ks=['hp','atk','carry'];const k=ks[(G.up[s].hp+G.up[s].atk+G.up[s].carry)%3];if(research(G,s,k,false)==='ok')A.up=G.t}
 if(G.hqlv[s]<3&&r.w>=HQUP[G.hqlv[s]+1].w+40&&r.g>=HQUP[G.hqlv[s]+1].g+20)hqUp(G,s,G.rnd()<.5?3:1);
 {const h2=heroOf(G,s);if(h2&&G.t>=G.hero[s].cd&&G.ents.filter(m=>m.side==='m'&&m.hp>0&&Math.hypot(m.x-h2.x,m.y-h2.y)<260).length>=3)skill(G,s,G.rnd()<.6)}
 for(const c of G.camps)if(c.w&&G.t>=c.w.miss&&G.rnd()<.3&&G.ents.some(e=>e.side===s&&e.hp>0&&Math.hypot(e.x-c.x,e.y-c.y)<380))tame(G,s,c.id,G.rnd()<.6);
 const units=FRIENDS.filter(k=>UNIT[k].side===s).concat(G.hqlv[s]>=2?['knight']:[],G.hqlv[s]>=3?['lion']:[]);
 if(cntF(G,s)+queued(G,s)<capF(G,s)-4&&queued(G,s)<2){const avail=units.filter(k=>hasB(G,s,UNIT[k].from));const k=avail[(fs.length+queued(G,s))%avail.length];if(k&&canPay(r,UNIT[k].cost)&&r.f>=UNIT[k].cost.f+10)makeUnit(G,s,k,false)}
 const o=other(s),ho=hq(G,o);
 if(G.human[o]&&G.res[o].f<10&&r.f>=40&&G.t-A.gift>40){A.gift=G.t;gift(G,s,'f')}
 let goal=null;
 for(const base of [h,ho]){if(!base)continue;let near=null,nd=900;for(const m of G.ents){if(m.side!=='m'||m.hp<=0||m.guard)continue;const d=Math.hypot(m.x-base.x,m.y-base.y);if(d<nd){nd=d;near=m}}if(near){goal={x:near.x,y:near.y};break}}
 if(!goal&&A.ping&&G.t-A.ping.t<30)goal={x:A.ping.x,y:A.ping.y};
 if(!goal&&G.t>=G.C.shieldAt){const hf=friends(G,o).filter(e=>Math.hypot(e.x-G.nest.x,e.y-G.nest.y)<800).length;if(hf>=3||G.sh===2||!G.human[o])goal={nest:1}}
 if(!goal&&fs.length>=10){const d=G.dens.find(d=>d.hp>0&&(d.x<W/2)===(s==='dad'));if(d)goal={den:d}}
 const gp={x:h.x+(s==='dad'?320:-320),y:h.y-380};
 for(const u of fs){if(goal&&goal.nest)u.o={t:'atk',id:-1,x:G.nest.x,y:G.nest.y};
  else if(goal&&goal.den){if(!u.o||u.o.t!=='atk')u.o={t:'atk',id:goal.den.id,den:1,x:goal.den.x,y:goal.den.y}}
  else if(goal){if(!u.o||u.o.t!=='go'||Math.hypot(u.o.x-goal.x,u.o.y-goal.y)>140)u.o={t:'go',x:goal.x+(u.id%5-2)*30,y:goal.y+(u.id%3-1)*30}}
  else if(!u.o&&Math.hypot(u.home.x-gp.x,u.home.y-gp.y)>220)u.o={t:'go',x:gp.x+(u.id%5-2)*34,y:gp.y+(u.id%3-1)*34}}
 if(A.fixT===undefined)A.fixT=0;if(G.t-A.fixT>8){A.fixT=G.t;const db=G.blds.find(b=>b.side===s&&b.prog>=1&&b.hp<b.mhp*.7&&!G.ents.some(m=>m.side==='m'&&m.hp>0&&Math.hypot(m.x-b.x,m.y-b.y)<350));if(db&&!workers(G,s).some(w=>w.o&&w.o.t==='fix'))fix(G,s,db.id)}
 for(const w of workers(G,s))if(!w.o)autoGather(G,w,null)}

/* ---------- 한 번 돌리기 ---------- */
const DT=.05;
function step(G,dt){if(G.ph!=='play'||G.pz)return;G.t+=dt;
 if(G.t>=waveAt(G,G.wave))spawnWave(G);
 for(const n of G.nodes){if(n.k==='gold'||n.amt>=NODE_MAX[n.k])continue;n.gr+=dt;const rt=REGROW[n.k];while(n.gr>=rt){n.gr-=rt;n.amt=Math.min(NODE_MAX[n.k],n.amt+1)}}
 for(const g of G.goldBack)if(G.t>=g.t){G.nodes.push({id:G.nid++,k:'gold',x:g.x,y:g.y,amt:1,gr:0});G.fx.push({k:'goldback',x:g.x,y:g.y})}
 G.goldBack=G.goldBack.filter(g=>G.t<g.t);
 for(const n of G.nodes)n.busy=0;for(const e of G.ents)if(e.k==='worker'&&e.o&&e.o.t==='gath'){const n=G.nodes.find(n=>n.id===e.o.nid);if(n)n.busy++}
 for(const b of G.blds){if(b.prog<1){b.prog=Math.min(1,b.prog+dt/BLD[b.k].t);b.hp=Math.min(b.mhp,b.hp+b.mhp*.85*dt/BLD[b.k].t);continue}
  if(b.k==='farm'){b.gt+=dt;if(b.gt>=BLD.farm.grow){b.gt-=BLD.farm.grow;G.res[b.side].f++;if(G.rnd()<.2)G.fx.push({k:'dep',x:b.x,y:b.y-70,r:'f',n:1,s:b.side})}}
  if(b.q.length){const q=b.q[0];q.t-=dt;if(q.t<=0){b.q.shift();const s=b.side;const h=hq(G,s);
   if(q.k.startsWith('hq:')){const lv=+q.k.slice(3);G.hqlv[s]=lv;b.mhp+=250;b.hp+=250;G.fx.push({k:'hqup',s,lv})}
   else if(q.k.startsWith('up:')){const k=q.k.slice(3);G.up[s][k]++;if(k==='hp')for(const e of friends(G,s)){const U=UNIT[e.k];const m=Math.round(U.hp*(1+.2*G.up[s].hp));e.hp+=m-e.mhp;e.mhp=m}G.fx.push({k:'up',s,u:k,lv:G.up[s][k]})}
   else{const u=addU(G,q.k,s,b.x+(s==='dad'?60:-60),b.y+80);G.fx.push({k:'born',x:u.x,y:u.y,u:q.k,s});
    if(q.k==='worker')autoGather(G,u,null);else if(G.rally[s]){const r=G.rally[s];u.o={t:'go',x:r.x+(u.id%5-2)*34,y:r.y+(u.id%3-1)*34}}else if(h){const gx=h.x+(s==='dad'?320:-320),gy=h.y-380;u.o={t:'go',x:gx+(u.id%5-2)*36,y:gy+(u.id%3-1)*36}}}}}
  if(b.k==='tower')towerStep(G,b,dt)}
 for(const d of G.dens)denStep(G,d,dt);raidStep(G,dt);
 for(const c of G.camps)if(!c.w&&G.t>=c.t)c.w={k:FRIENDS[Math.floor(G.rnd()*FRIENDS.length)],miss:0};
 flagStep(G,dt);
 for(const s of SIDES){const H=G.hero[s];if(H.back&&G.t>=H.back&&!heroOf(G,s)){H.back=0;const u=spawnHero(G,s);if(u)G.fx.push({k:'heroback',s,x:R(u.x),y:R(u.y)})}}
 for(const p of G.petBack)if(G.t>=p.t){const h=hq(G,p.s);if(h){const u=addPet(G,p.s,p.k,h.x+(p.s==='dad'?100:-100),h.y-80,p.lv,p.xp);G.fx.push({k:'petback',s:p.s,u:p.k,x:R(u.x),y:R(u.y)})}p.done=1}
 G.petBack=G.petBack.filter(p=>!p.done);
 for(const s of SIDES){const h=heroOf(G,s);if(!h)continue;let i=0;for(const p of G.ents){if(p.side!==s||!p.pet||p.hp<=0)continue;i++;if(p.o)continue;const a=i*2.1;const hx=h.x+Math.cos(a)*90,hy=h.y+Math.sin(a)*60;if(Math.hypot(p.home.x-hx,p.home.y-hy)>60)p.home={x:hx,y:hy}}}
 const fr=G.ents.filter(e=>e.side!=='m'&&e.k!=='worker'&&e.hp>0);
 for(const e of fr){e.duo=0;for(const f of fr){if(f.side!==e.side&&Math.abs(f.x-e.x)<150&&Math.abs(f.y-e.y)<150&&Math.hypot(f.x-e.x,f.y-e.y)<150){e.duo=1;break}}if(e.duo&&e.hp<e.mhp)e.hp=Math.min(e.mhp,e.hp+1.5*dt)}
 reveal(G);
 for(const e of G.ents){if(e.hp<=0)continue;if(e.side==='m')monStep(G,e,dt);else if(e.k==='worker')workerStep(G,e,dt);else friendStep(G,e,dt)}
 separate(G);
 G.ents=G.ents.filter(e=>e.hp>0);
 const dead=G.blds.filter(b=>b.hp<=0);if(dead.length){G.blds=G.blds.filter(b=>b.hp>0);for(const b of dead){G.fx.push({k:'poof',x:b.x,y:b.y,big:1});if(b.k==='hq'){G.ph='lost';G.lost=b.side}}}
 for(const d of G.dens)if(d.hp<=0&&!d.gone){d.gone=1;G.denKilled++;for(const s of SIDES){const r=G.res[s];r.f+=DEN_PRIZE.f;r.w+=DEN_PRIZE.w;r.g+=DEN_PRIZE.g}G.fx.push({k:'denfall',x:d.x,y:d.y})}
 if(G.sh===0&&G.t>=G.C.shieldAt){G.sh=1;G.fx.push({k:'shield1'})}
 if(G.sh===1){const near=s=>friends(G,s).some(e=>Math.hypot(e.x-G.nest.x,e.y-G.nest.y)<360);if(near('dad')&&near('kid')){G.sh=2;G.fx.push({k:'shield2'});const b=addM(G,'wind',G.nest.x,G.nest.y+160,'dad',-1);b.guard=1;b.home={x:G.nest.x,y:G.nest.y+160}}}
 if(G.sh===2){const N=G.nest;N.gT-=dt;if(G.t-N.hitT<6&&N.gT<=0&&G.ents.filter(e=>e.guard).length<9){N.gT=4;const m=addM(G,'soot',N.x+(G.rnd()-.5)*90,N.y+110,'dad',-1);m.guard=1;m.home={x:N.x+(m.id%5-2)*30,y:N.y+100}}
  if(N.hp<=0){G.ph='won';const pct=Math.min(...SIDES.map(s=>{const h=hq(G,s);return h?h.hp/h.mhp:0}));G.stars=pct>.6?3:pct>.25?2:1;G.fx.push({k:'won'})}}
 for(const s of SIDES)if(!G.human[s])ai(G,s,dt)}
function setHuman(G,s,on){G.human[s]=!!on}
function retry(G,o){return newGame({map:G.map,human:G.human,bonus:{dad:20,kid:20},retries:G.retries+1,rnd:G.rnd,...(o||{})})}

/* ---------- 모습 ---------- */
function view(G){const nx=waveAt(G,G.wave);
 return{map:G.map,t:R(G.t*10)/10,ph:G.ph,pz:G.pz,hum:G.human,res:G.res,up:G.up,stars:G.stars,lost:G.lost,retries:G.retries,
  wave:{n:G.wave,next:R(nx-G.t),tgt:G.C.cycle[G.wave%G.C.cycle.length]},sh:G.sh,shAt:R(G.C.shieldAt-G.t),
  nest:[G.nest.x,G.nest.y,R(G.nest.hp),G.nest.mhp,G.t-G.nest.hitT<.3?1:0],
  dens:G.dens.map(d=>[d.id,d.x,d.y,R(Math.max(0,d.hp)),d.mhp,G.t-d.hitT<.3?1:0]),
  met:G.met&&!G.met.done&&G.t<=G.met.until?{w:G.met.w,left:R(G.met.until-G.t),ok:G.met.ok}:null,
  b:G.blds.map(b=>[b.id,b.k,b.side,R(b.x),R(b.y),R(b.hp),b.mhp,R(b.prog*100),b.q.length,b.q[0]?b.q[0].k:'',b.q[0]?R(100-b.q[0].t/b.q[0].tot*100):0,G.t-(b.hitT||-9)<.3?1:0]),
  n:G.nodes.map(n=>[n.id,n.k,n.x,n.y,n.amt]),
  e:G.ents.map(e=>[e.id,e.k,e.side,R(e.x),R(e.y),R(e.hp),e.mhp,e.carry?e.carry.k:'',e.face|0,e.atk>0?1:0,e.side==='m'?(e.vis?1:0):(e.o?1:0),G.t-(e.hitT||-9)<.25?1:0,(e.duo?1:0)|(e.buf>G.t?2:0)|(e.slow>0?4:0),e.pet?e.lv:0]),
  cnt:{dad:{f:cntF(G,'dad')+queued(G,'dad'),w:workers(G,'dad').length+(hq(G,'dad')?hq(G,'dad').q.filter(q=>q.k==='worker').length:0)},kid:{f:cntF(G,'kid')+queued(G,'kid'),w:workers(G,'kid').length+(hq(G,'kid')?hq(G,'kid').q.filter(q=>q.k==='worker').length:0)}},
  cap:{dad:capF(G,'dad'),kid:capF(G,'kid')},capW:{dad:capW(G,'dad'),kid:capW(G,'kid')},hqlv:G.hqlv,buildR:{dad:buildR(G,'dad'),kid:buildR(G,'kid')},
  rally:{dad:G.rally.dad?[R(G.rally.dad.x),R(G.rally.dad.y)]:null,kid:G.rally.kid?[R(G.rally.kid.x),R(G.rally.kid.y)]:null},
  hero:Object.fromEntries(SIDES.map(s=>{const H=G.hero[s];return[s,{lv:H.lv,xp:H.xp,nx:H.lv<5?XPN[H.lv+1]:0,cd:Math.max(0,R(H.cd-G.t)),back:H.back?Math.max(0,R(H.back-G.t)):0}]})),
  boost:{dad:Math.max(0,R(G.boost.dad-G.t)),kid:Math.max(0,R(G.boost.kid-G.t))},pets:{dad:petsOf(G,'dad'),kid:petsOf(G,'kid')},petMax:PET_MAX,
  flags:G.flags.map(f=>[f.id,f.x,f.y,f.own,f.cap,R(f.p*100)]),camps:G.camps.map(c=>[c.id,c.x,c.y,c.w?c.w.k:'',c.w?Math.max(0,R(c.w.miss-G.t)):0])}}
function takeFx(G){const f=G.fx;G.fx=[];return f}

return{W,H,CS,GW,GH,MAPS,CFG,UNIT,BLD,BUILDABLE,UPG,MON,FRIENDS,SIDES,CAP_F,CAP_W,BUILD_R,GOLD,GIFT,MET_DMG,T_SLOW,NODE_MAX,other,DEALS,HQUP,XPN,SKILL_CD,
 hqUp,trade,tame,skill,rally,fix,bonus,PXN,PET_MAX,FIX_HP,FIX_PER,newGame,step,DT,view,takeFx,makeUnit,makeWorker,research,build,buildOk,gold,gift,ping,order,meteor,setHuman,retry,grid,blockedAt,cellOf,canPay,waveAt}})();
if(typeof module!=='undefined')module.exports=RS;
