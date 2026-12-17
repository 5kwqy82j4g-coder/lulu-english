/* 냥냥 별사탕 지키기 — 게임 규칙 (docs/TOWER.md). 화면과 상관없는 순수 계산. 방을 만든 기기(혼자 하기 포함)만 돌린다.
   낮에 짓고 밤에 막는 흐름: 낮에는 두 친구가 마당을 걸어 다니며 선물 상자(문제)를 열어 별사탕을 모으고, 정해진 자리에 타워·울타리·집을 짓거나 키운다.
   밤에는 먼지 구름이 마당 끝 길을 따라 가운데 별사탕 병으로 오고, 타워와 친구들이 함께 막는다(친구는 가까운 먼지를 저절로 콩콩).
   하룻밤 버티면 아침에 선물을 하나 고르고, 두 밤마다 마당이 넓어진다. 6번째 밤에 회오리 대장. 좌표는 마당 픽셀(W×H). */
const TS=(()=>{
const W=2000,H=1440,CX=1000,CY=720,YS=.72;   // 마당 크기와 가운데(별사탕 병). 둥근 것은 위아래로 YS 만큼 납작하게
const RING=[0,300,500,700];                    // 마당 단계별 반지름(1~3단계)
const NIGHTS=6;
const DIRS=[0,1,2,3,4,5,6,7].map(i=>i*Math.PI/4);  // 동·남동·남·남서·서·북서·북·북동 (화면은 아래가 +y)
const at=(a,r)=>({x:Math.round(CX+Math.cos(a)*r),y:Math.round(CY+Math.sin(a)*r*YS)});
const inYard=(x,y,ring)=>Math.hypot(x-CX,(y-CY)/YS)<=RING[ring];

/* 지을 자리: tw 타워 자리 · wall 울타리 자리(길 위) · house 별사탕 집 자리. ring 단계가 열려야 쓸 수 있다 */
const SPOTS=[];
function spot(kind,ring,a,r,dir){const p=at(a,r);SPOTS.push({id:SPOTS.length,kind,ring,x:p.x,y:p.y,dir:dir==null?-1:dir})}
[0,2,4,6].forEach(i=>{const a=DIRS[i];spot('wall',1,a,275,i);spot('tw',1,a-.45,215);spot('tw',1,a+.45,215)});
[.78,2.36,3.93,5.5].forEach(a=>spot('house',1,a,110));
[1,3,5,7].forEach(i=>{const a=DIRS[i];spot('wall',2,a,450,i);spot('tw',2,a-.3,410);spot('tw',2,a+.36,440)});
[0,2,4,6].forEach(i=>spot('tw',2,DIRS[i]-.22,415));
DIRS.forEach((a,i)=>{spot('wall',3,a,650,i);spot('tw',3,a+.39,600)});
[.3,3.44].forEach(a=>spot('house',2,a,360));

/* 먼지가 오는 길: 방향 i 의 마당 밖에서 시작해, 열린 단계의 울타리 자리를 차례로 지나 병까지.
   대각선 길은 2단계 울타리를 지난 뒤 옆 큰길(시계 방향)의 1단계 울타리로 합쳐진다 */
const MERGE=i=>i%2?(i+1)%8:i;
function pathFor(i,ring){const a=DIRS[i],pts=[at(a,RING[ring]+280)];
 for(let k=ring;k>=1;k--){const d=k===1?MERGE(i):i;const s=SPOTS.find(o=>o.kind==='wall'&&o.ring===k&&o.dir===d);if(s)pts.push({x:s.x,y:s.y})}
 pts.push({x:CX,y:CY});const seg=[];let len=0;
 for(let j=1;j<pts.length;j++){const p=pts[j-1],q=pts[j],l=Math.hypot(q.x-p.x,q.y-p.y);seg.push({x1:p.x,y1:p.y,x2:q.x,y2:q.y,l,s:len});len+=l}
 return {pts,seg,len}}
function posOn(P,d){d=Math.max(0,Math.min(P.len,d));for(const s of P.seg)if(d<=s.s+s.l){const t=s.l?(d-s.s)/s.l:0;return {x:s.x1+(s.x2-s.x1)*t,y:s.y1+(s.y2-s.y1)*t,f:s.x2<s.x1?-1:1}}return {x:CX,y:CY,f:1}}
/* 밤마다 열린 방향(1단계는 동서남북, 2단계부터 8방향) */
const openDirs=ring=>ring>=2?[0,1,2,3,4,5,6,7]:[0,2,4,6];

/* 건물: 이름은 영어 단어(키울 때 철자 문제). 울타리·집은 공격하지 않는다 */
const BD={
 cat:{name:'CAT',ko:'고양이 타워',e:'🐱',spot:'tw',cost:10,up:[8,12],range:[190,215,240],dmg:[1,1.6,2.3],rate:[.8,.7,.6],kind:'one',d:'먼지를 하나씩 털실로 콕'},
 sun:{name:'SUN',ko:'해님 꽃',e:'🌻',spot:'tw',cost:15,up:[10,14],range:[130,145,160],dmg:[.7,1.1,1.6],rate:[1.6,1.4,1.2],kind:'area',lock:'b_sun',d:'둘레 먼지를 한꺼번에 따끈'},
 fan:{name:'FAN',ko:'바람개비',e:'🌀',spot:'tw',cost:12,up:[8,12],range:[150,165,180],dmg:[.3,.5,.7],push:[55,70,85],rate:[2.4,2.1,1.8],kind:'push',lock:'b_fan',d:'먼지를 뒤로 휙'},
 wall:{name:'WALL',ko:'울타리',e:'🪵',spot:'wall',cost:6,up:[6,9],hp:[30,55,85],d:'먼지가 길을 못 지나가요'},
 house:{name:'HOME',ko:'별사탕 집',e:'🏠',spot:'house',cost:12,up:[10,14],give:[4,6,8],d:'아침마다 별사탕을 줘요'}};
/* 먼지 친구들(hp 체력, sp 빠르기 px/초, harm 병에 주는 피해, bite 울타리를 긁는 힘/초, r 크기) */
const EN={
 dust:{ko:'먼지뭉치',hp:4,sp:46,harm:1,bite:4,r:22},
 hop:{ko:'깡총 먼지',hp:2.5,sp:78,harm:1,bite:3,r:17},
 puff:{ko:'뭉게 먼지',hp:16,sp:30,harm:2,bite:8,r:32},
 boss:{ko:'회오리 대장',hp:120,sp:22,harm:5,bite:20,r:46}};
/* 밤마다 오는 먼지: [종류, 수, 간격(초)], sides 오는 방향 수 */
const NIGHT=[
 {sides:1,list:[['dust',6,1.6]]},
 {sides:1,list:[['dust',8,1.3],['hop',3,1]]},
 {sides:2,list:[['dust',10,1.1],['hop',5,.9]]},
 {sides:2,list:[['dust',10,1],['puff',2,3],['hop',6,.8]]},
 {sides:3,list:[['dust',14,.9],['puff',3,2.5],['hop',8,.7]]},
 {sides:3,list:[['dust',10,.9],['boss',1,1],['hop',8,.7],['puff',2,3]]}];
/* 친구 무기(둘이 같이 씀) */
const WP={
 paw:{ko:'냥냥 펀치',e:'🐾',range:70,dmg:1,rate:.55},
 hammer:{ko:'뿅망치',e:'🔨',range:80,dmg:2,rate:.7},
 yarn:{ko:'털실 새총',e:'🧶',range:210,dmg:.8,rate:.6,shot:1},
 bubble:{ko:'비눗방울',e:'🫧',range:150,dmg:.5,rate:.5,shot:1,slow:2}};
/* 아침 선물(하나 고름) */
const PERK={
 b_sun:{e:'🌻',ko:'해님 꽃',d:'새 건물: 둘레 먼지를 한꺼번에 따끈',once:1},
 b_fan:{e:'🌀',ko:'바람개비',d:'새 건물: 먼지를 뒤로 휙 밀어요',once:1},
 w_hammer:{e:'🔨',ko:'뿅망치',d:'새 무기: 펀치가 두 배로 세져요',wp:'hammer'},
 w_yarn:{e:'🧶',ko:'털실 새총',d:'새 무기: 멀리 있는 먼지도 콩',wp:'yarn'},
 w_bubble:{e:'🫧',ko:'비눗방울',d:'새 무기: 먼지를 느리게 해요',wp:'bubble'},
 heart:{e:'💗',ko:'하트 하나 더',d:'친구 하트가 4개가 돼요',once:1},
 jar:{e:'🫙',ko:'튼튼한 병',d:'별사탕 병 칸 +3',once:1},
 candy:{e:'🍬',ko:'별사탕 한 봉지',d:'별사탕 +15'}};
const JARMAX=10,START_CANDY=16,BOX_CANDY=8,CHARGE=6,DOWN_T=5;

const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const say=(G,text)=>{G.msg.push(text)};
const home=side=>at(side==='L'?Math.PI*.82:Math.PI*.18,95);
function newPl(side,ch){const p=home(side);return {x:p.x,y:p.y,f:side==='L'?1:-1,w:0,hp:3,mhp:3,down:0,dt:0,rev:0,cd:0,ch:ch||'lulu',on:1}}
/* 새 판. two: 둘이 하기, slow: 느리게(기본), chL·chR: 캐릭터 */
function newGame(o){o=o||{};const G={v:2,two:!!o.two,solo:!o.two,slow:o.slow!==false,ph:'day',t:0,n:0,ring:1,candy:START_CANDY,jar:JARMAX,jmax:JARMAX,
 bd:{},bx:[],en:[],q:[],qt:0,sides:[],paths:{},perks:{},wp:'paw',mhp:3,pick:null,grew:false,
 pl:{L:newPl('L',o.chL),R:newPl('R',o.chR)},charge:0,spell:null,slowT:0,nid:1,fx:[],pz:0,snap:null,words:0,retries:0,seed:(o.seed|0)||(Date.now()%100000+7),msg:[]};
 if(!G.two)G.pl.R.on=0;planNight(G);boxes(G);return G}
/* 오늘 밤 먼지가 올 방향을 미리 정해 둠(낮에 ⚠️ 로 보임) */
function planNight(G){const r=rng(G.seed+G.n*31),d=openDirs(G.ring),cnt=Math.min(d.length,(NIGHT[G.n]||NIGHT[NIGHT.length-1]).sides),out=[];
 while(out.length<cnt){const x=d[Math.floor(r()*d.length)];if(!out.includes(x))out.push(x)}G.sides=out;G.paths={};out.forEach(i=>G.paths[i]=pathFor(i,G.ring))}
/* 선물 상자: 열린 마당 안, 자리에서 떨어진 곳 */
function boxes(G){const r=rng(G.seed+G.n*97+5),n=4+Math.floor(G.n/2)+(G.two?2:0),R=RING[G.ring]-40;G.bx=[];let tries=0;
 while(G.bx.length<n&&tries++<400){const a=r()*6.283,d=110+r()*(R-110),x=Math.round(CX+Math.cos(a)*d),y=Math.round(CY+Math.sin(a)*d*YS);
  if(SPOTS.some(s=>Math.hypot(s.x-x,s.y-y)<70)||G.bx.some(b=>Math.hypot(b.x-x,b.y-y)<120))continue;G.bx.push({id:G.nid++,x,y})}}
const spotOpen=(G,s)=>!!s&&s.ring<=G.ring;
function canUse(G,k){const B=BD[k];return !!B&&(!B.lock||!!G.perks[B.lock])}
function build(G,sid,k){const s=SPOTS[sid],B=BD[k];if(G.ph!=='day')return 'night';if(!spotOpen(G,s)||!B||B.spot!==s.kind||G.bd[sid])return 'no';if(!canUse(G,k))return 'lock';
 if(G.candy<B.cost)return 'candy';G.candy-=B.cost;G.bd[sid]={k,lv:0,hp:B.hp?B.hp[0]:0,cd:.3};G.fx.push({k:'pop',x:s.x,y:s.y-30,s:B.e});return 'ok'}
const upCost=b=>b.lv<2?BD[b.k].up[b.lv]:0;
function upgrade(G,sid){const b=G.bd[sid];if(G.ph!=='day')return 'night';if(!b)return 'no';if(b.lv>=2)return 'max';const c=upCost(b);if(G.candy<c)return 'candy';
 G.candy-=c;b.lv++;if(BD[b.k].hp)b.hp=BD[b.k].hp[b.lv];const s=SPOTS[sid];G.fx.push({k:'pop',x:s.x,y:s.y-40,s:'⬆'});return 'ok'}
function openBox(G,id,ok){const i=G.bx.findIndex(b=>b.id===id);if(i<0)return 'gone';if(!ok)return 'miss';const b=G.bx[i];G.bx.splice(i,1);G.candy+=BOX_CANDY;G.words++;if(G.charge<CHARGE)G.charge++;
 G.fx.push({k:'pop',x:b.x,y:b.y-40,s:'🍬+'+BOX_CANDY});return 'ok'}

/* 밤 시작: 지금 모습을 저장해 두고(실패하면 여기로) 먼지 줄을 만든다 */
function startNight(G){if(G.ph!=='day'||G.n>=NIGHTS)return;
 G.snap=JSON.stringify({bd:G.bd,candy:G.candy,charge:G.charge});
 const N=NIGHT[G.n],hpK=1+.14*G.n,cnt=G.two?1.4:1;let t=0;G.q=[];
 N.list.forEach(([k,n,gap])=>{const m=k==='boss'?n:Math.round(n*cnt);for(let i=0;i<m;i++){G.q.push({k,at:t,hp:EN[k].hp*hpK*(k==='boss'&&G.two?1.3:1),dir:G.sides[G.q.length%G.sides.length]});t+=gap*(G.two&&k!=='boss'?.8:1)}t+=2});
 G.qt=-2;G.en=[];G.ph='night';G.t=0;G.bx=[];G.grew=false;G.fx.push({k:'dusk'});say(G,'🌙 밤이 됐어요! 먼지 구름이 와요')}
/* 다시 하기: 해 질 녘 모습으로 돌아가고, 병은 가득·응원 별사탕 +8·선물 상자도 새로 놓아 더 준비할 수 있게 */
function retry(G){if(G.ph!=='lost'||!G.snap)return;const s=JSON.parse(G.snap);Object.assign(G,{bd:s.bd,candy:s.candy+8,jar:G.jmax,charge:s.charge});
 G.en=[];G.q=[];G.ph='day';G.t=0;G.spell=null;G.slowT=0;G.retries++;boxes(G);for(const k in G.pl){const p=G.pl[k];p.hp=p.mhp;p.down=0}}

/* 둘이 함께 마법: 문제를 맞힌 사람 수(1 또는 2)만큼 센 효과 */
function spellStart(G){if(G.charge<CHARGE||G.spell||G.ph!=='night')return false;G.charge=0;G.spell={need:G.two?2:1,got:{},t:30};return true}
function spellAns(G,side,ok){const S=G.spell;if(!S||side in S.got)return;S.got[side]=!!ok;if(Object.keys(S.got).length>=S.need)spellEnd(G)}
function spellEnd(G){const S=G.spell;if(!S)return;G.spell=null;const n=Object.values(S.got).filter(Boolean).length;
 if(n>=S.need){G.en.forEach(e=>{if(e.k==='boss')e.hp-=e.mhp*.35;else e.hp=0});say(G,'✨ 반짝! 먼지가 모두 사라졌어요!');G.fx.push({k:'flash'})}
 else if(n>0){G.slowT=6;G.en.forEach(e=>{if(e.k==='boss')e.hp-=e.mhp*.15});say(G,'✨ 반쪽 마법! 먼지가 느려졌어요')}
 else say(G,'마법이 실패했어요. 다음에 또 해 봐요!');sweep(G)}

function sweep(G){const left=[];for(const e of G.en){if(e.hp<=0){G.fx.push({k:'poof',x:e.x,y:e.y});if(e.k==='boss'){say(G,'회오리 대장을 물리쳤어요!');G.candy+=10}}else left.push(e)}G.en=left}
/* 아침: 울타리 고치고, 하트 채우고, 집에서 별사탕. 두 밤마다 마당이 넓어진다. 다음은 선물 고르기 */
function dawn(G){G.n++;G.spell=null;G.slowT=0;for(const sid in G.bd){const b=G.bd[sid];if(BD[b.k].hp)b.hp=BD[b.k].hp[b.lv]}
 for(const k in G.pl){const p=G.pl[k];p.hp=p.mhp;p.down=0}G.jar=Math.min(G.jmax,G.jar+2);
 let give=6;for(const sid in G.bd){const b=G.bd[sid];if(b.k==='house')give+=BD.house.give[b.lv]}G.candy+=give;
 if(G.n>=NIGHTS){G.ph='won';say(G,'별사탕 병을 지켜 냈어요!');return}
 let grew=false;if(G.n%2===0&&G.ring<3){G.ring++;grew=true}
 G.ph='pick';G.pick=pickList(G);G.t=0;G.grew=grew;say(G,`☀️ 아침이에요! 별사탕 +${give}`+(grew?' · 마당이 넓어졌어요!':''))}
function pickList(G){const r=rng(G.seed+G.n*13),all=Object.keys(PERK).filter(k=>k!=='candy'&&!(PERK[k].once&&G.perks[k])&&!(PERK[k].wp&&PERK[k].wp===G.wp)),out=[];
 if(G.n===1&&!G.perks.b_sun){out.push('b_sun');all.splice(all.indexOf('b_sun'),1)}
 while(out.length<2&&all.length)out.push(all.splice(Math.floor(r()*all.length),1)[0]);out.push('candy');return out}
function choose(G,k){if(G.ph!=='pick'||!G.pick||!G.pick.includes(k))return false;const P=PERK[k];G.perks[k]=1;
 if(P.wp)G.wp=P.wp;if(k==='heart'){G.mhp=4;for(const s in G.pl){G.pl[s].mhp=4;G.pl[s].hp=4}}if(k==='jar'){G.jmax+=3;G.jar+=3}if(k==='candy')G.candy+=15;
 G.pick=null;G.ph='day';G.t=0;planNight(G);boxes(G);say(G,`${P.e} ${P.ko}!`);return true}
/* 친구 위치(각 기기에서 움직인 것)를 규칙에 알려 줌 */
function setPl(G,side,x,y,f,w){const p=G.pl[side];if(!p||p.down)return;p.x=Math.max(40,Math.min(W-40,x));p.y=Math.max(40,Math.min(H-40,y));p.f=f<0?-1:1;p.w=w?1:0}
function plJoin(G,side,on,ch){const p=G.pl[side];p.on=on?1:0;if(ch)p.ch=ch;if(on){p.hp=p.mhp=G.mhp;p.down=0}}

function step(G,dt){
 if(G.pz||G.ph==='won'||G.ph==='lost')return;
 G.t+=dt;if(G.spell){G.spell.t-=dt;if(G.spell.t<=0)spellEnd(G)}
 for(const k in G.pl){const p=G.pl[k];if(p.down){p.dt-=dt;if(p.dt<=0){p.down=0;p.hp=p.mhp;p.rev++;const a=home(k);p.x=a.x;p.y=a.y}}}
 if(G.ph!=='night')return;
 G.qt+=dt;while(G.q.length&&G.q[0].at<=G.qt){const s=G.q.shift();const p=posOn(G.paths[s.dir],0);G.en.push({id:G.nid++,k:s.k,dir:s.dir,d:0,hp:s.hp,mhp:s.hp,x:p.x,y:p.y,f:p.f,cd:0,slow:0,st:0})}
 if(G.slowT>0)G.slowT-=dt;
 const spK=(G.slow?.8:1)*(G.slowT>0?.5:1);
 const pls=Object.keys(G.pl).map(k=>G.pl[k]).filter(p=>p.on&&!p.down);
 for(const e of G.en){const E=EN[e.k],P=G.paths[e.dir];e.cd-=dt;if(e.slow>0)e.slow-=dt;e.st=0;
  /* 막는 것: 앞의 울타리, 바로 옆의 친구 */
  const wall=wallAhead(G,e,P);const pl=pls.find(p=>Math.hypot(p.x-e.x,p.y-e.y)<E.r+26);
  if(wall){e.st=1;if(e.cd<=0){e.cd=.5;wall.hp-=E.bite*.5;G.fx.push({k:'bite',x:e.x,y:e.y});if(wall.hp<=0){const s=SPOTS[wall.sid];delete G.bd[wall.sid];G.fx.push({k:'poof',x:s.x,y:s.y});say(G,'울타리가 부서졌어요!')}}}
  else if(pl){e.st=2;if(e.cd<=0){e.cd=1.4;pl.hp--;G.fx.push({k:'ouch',x:pl.x,y:pl.y});if(pl.hp<=0){pl.hp=0;pl.down=1;pl.dt=DOWN_T}}}
  else{e.d+=E.sp*spK*(e.slow>0?.5:1)*dt;const p=posOn(P,e.d);e.x=p.x;e.y=p.y;e.f=p.f;if(e.d>=P.len){e.hp=-1e9;e.hit=1}}}
 const hit=G.en.filter(e=>e.hit);if(hit.length){hit.forEach(e=>{G.jar-=EN[e.k].harm});G.en=G.en.filter(e=>!e.hit);G.fx.push({k:'jar'});
  if(G.jar<=0){G.jar=0;G.ph='lost';G.en=[];G.q=[];G.spell=null;return}}
 /* 타워 */
 for(const sid in G.bd){const b=G.bd[sid],B=BD[b.k];if(!B.rate)continue;b.cd-=dt;if(b.cd>0)continue;const s=SPOTS[sid],R=B.range[b.lv];
  const near=G.en.filter(e=>Math.hypot(e.x-s.x,(e.y-s.y)/YS)<=R);if(!near.length){b.cd=.1;continue}b.cd=B.rate[b.lv];
  if(B.kind==='one'){const e=near.reduce((a,c)=>c.d>a.d?c:a);e.hp-=B.dmg[b.lv];G.fx.push({k:'shot',e:'🧶',x1:s.x,y1:s.y-70,x2:e.x,y2:e.y-20})}
  else if(B.kind==='area'){near.forEach(e=>e.hp-=B.dmg[b.lv]);G.fx.push({k:'sun',x:s.x,y:s.y,r:R})}
  else{near.forEach(e=>{e.hp-=B.dmg[b.lv];e.d=Math.max(0,e.d-B.push[b.lv]*(e.k==='boss'?.25:1));const p=posOn(G.paths[e.dir],e.d);e.x=p.x;e.y=p.y});G.fx.push({k:'wind',x:s.x,y:s.y,r:R})}}
 /* 친구들: 가까운 먼지를 저절로 콩 */
 const Wp=WP[G.wp]||WP.paw;
 for(const p of pls){p.cd-=dt;if(p.cd>0)continue;let best=null,bd=1e9;for(const e of G.en){const d=Math.hypot(e.x-p.x,e.y-p.y)-EN[e.k].r;if(d<Wp.range&&d<bd){bd=d;best=e}}
  if(!best){p.cd=.1;continue}p.cd=Wp.rate;best.hp-=Wp.dmg;if(Wp.slow)best.slow=Wp.slow;
  G.fx.push(Wp.shot?{k:'shot',e:Wp.e,x1:p.x,y1:p.y-40,x2:best.x,y2:best.y-20}:{k:'hit',x:best.x,y:best.y-20,e:Wp.e})}
 sweep(G);
 if(!G.q.length&&!G.en.length&&G.qt>0)dawn(G)}
/* 이 먼지의 길 바로 앞에 서 있는 울타리 */
function wallAhead(G,e,P){for(const sid in G.bd){const b=G.bd[sid];if(b.k!=='wall'||b.hp<=0)continue;const s=SPOTS[sid];
 const k=P.pts.findIndex(q=>q.x===s.x&&q.y===s.y);if(k<1)continue;const dk=P.seg[k-1].s+P.seg[k-1].l;if(e.d<=dk&&dk-e.d<EN[e.k].r+22){b.sid=sid;return b}}return null}
const stars=G=>G.retries===0&&G.jar>=G.jmax*.6?3:G.retries<=1?2:1;

/* 화면에 보낼 모습(손님 기기에도 이대로 보냄). 숫자는 반올림해서 작게 */
const R0=v=>Math.round(v);
function view(G){const pl={};for(const k in G.pl){const p=G.pl[k];pl[k]=[R0(p.x),R0(p.y),p.f,p.w,p.hp,p.mhp,p.down?Math.ceil(p.dt):0,p.rev,p.ch,p.on]}
 return {ph:G.ph,n:G.n,N:NIGHTS,ring:G.ring,candy:G.candy,jar:G.jar,jmax:G.jmax,ch:G.charge,CH:CHARGE,two:G.two,pz:G.pz,sp:!!G.spell,sl:G.slowT>0,wp:G.wp,
  bd:Object.keys(G.bd).map(sid=>{const b=G.bd[sid];return [+sid,b.k,b.lv,R0(b.hp)]}),bx:G.bx.map(b=>[b.id,b.x,b.y]),
  en:G.en.map(e=>[e.id,e.k,R0(e.x),R0(e.y),Math.max(0,Math.round(e.hp/e.mhp*100)),e.f,e.st]),
  pl,sides:G.sides,left:G.q.length+G.en.length,pick:G.pick,perks:Object.keys(G.perks),grew:!!G.grew,
  st:G.ph==='won'?stars(G):0,wd:G.words,rt:G.retries}}

return {W,H,CX,CY,YS,RING,NIGHTS,DIRS,SPOTS,BD,EN,WP,PERK,NIGHT,JARMAX,START_CANDY,BOX_CANDY,CHARGE,
 at,inYard,pathFor,posOn,openDirs,canUse,newGame,build,upCost,upgrade,openBox,startNight,retry,spellStart,spellAns,spellEnd,
 dawn,choose,setPl,plJoin,step,stars,view};
})();
if(typeof module!=='undefined')module.exports=TS;
