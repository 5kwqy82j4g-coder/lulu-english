/* 냥냥 수비대 — 규칙 계산 (화면과 상관없는 순수 계산)
   세로 판 720×1280. 아래쪽 고양이 대장이 좌우로만 움직이고, 고양이들이 털뭉치를 저절로 던진다.
   위에서 먼지와 숫자 문(+ − ×)이 함께 내려온다. 문을 지나면 고양이 수가 바뀐다.
   SB.create(stage, opt) → 판 상태 / SB.step(S, dt) → S.ev 에 일어난 일(그리기·소리·문제용)
   opt: {seed, startN, pow, spd, hearts, help(두 번 진 뒤 조금 쉽게), coop}
   S.ev 종류: eq{text,x,y} · pop{x,y,c} · leak{n} · eat{x,y,n} · box{} · shield{word} · shieldOk · shieldNo · boss{} · win · lose · zap{pts} · boom{x,y} */
const SB=(()=>{
const W=720,H=1280,L=70,R=650,SQY=1040,FENCE=1150;
const rng=seed=>{let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}};
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const MAXN=150;
/* 먼지: hp(배수), 반지름, 속도, 성문 피해, 고양이 먹는 수, 별사탕 */
const MON={
 soot:{hp:3,r:30,v:88,leak:1,eat:2,candy:1},
 split:{hp:11,r:42,v:68,leak:2,eat:5,candy:2},
 shield:{hp:8,sh:7,r:36,v:74,leak:1,eat:3,candy:2},
 boss1:{hp:3500,r:92,v:70,candy:15},
 boss2:{hp:4500,r:118,v:60,candy:30}};
const PIC=[['apple','🍎'],['banana','🍌'],['cat','🐱'],['dog','🐶'],['fish','🐟'],['bird','🐦'],['sun','☀️'],['moon','🌙'],['star','⭐'],['car','🚗'],['bus','🚌'],['ball','⚽'],['cake','🍰'],['tree','🌳'],['frog','🐸'],['pig','🐷'],['egg','🥚'],['milk','🥛'],['hat','👒'],['book','📖']];
const isBig=s=>s%5===0;

function plan(S){/* 파도 3번의 일정표를 미리 만든다 (같은 seed 면 두 태블릿이 같은 판을 받음) */
 const r=S.r,st=S.stage,ev=[];
 for(let w=0;w<3;w++){const t0=w*34+2;
  ev.push({at:t0-0.5,k:'wave',w});
  for(const g of (w===0?[0,7,13,20,27]:[3,10,17,24]))ev.push({at:t0+g,k:'gate'});
  if(w<2||st>=4)ev.push({at:t0+15.5,k:'box'});
  const gap=Math.max(1.0,1.75-0.07*st);
  for(let t=t0+(w===0?6:1);t<t0+31;t+=gap*(0.8+r()*0.4)){
   const p=r();
   if(st>=2&&p<0.10+0.02*st)ev.push({at:t,k:'mon',m:'shield',x:ri(r,L+50,R-50)});
   else if(p<0.25+0.03*st)ev.push({at:t,k:'mon',m:'split',x:ri(r,L+60,R-60)});
   else{const n=ri(r,st<3&&w===0?1:2,(st<3?2:3)+Math.floor(st/3)),cx=ri(r,L+90,R-90),sp=Math.min(70,(R-L-120)/n);
    for(let i=0;i<n;i++)ev.push({at:t+i*0.05,k:'mon',m:'soot',x:clamp(cx+(i-(n-1)/2)*sp+ri(r,-10,10),L+30,R-30)})}}}
 ev.push({at:3*34+3,k:'boss'});
 ev.sort((a,b)=>a.at-b.at);return ev}

function create(stage,o){o=o||{};
 const S={stage,seed:o.seed||((Math.random()*1e9)|0),t:0,phase:'play',wave:0,n:o.startN||1,x:W/2,tx:W/2,
  hearts:o.hearts||5,maxHearts:o.hearts||5,pow:o.pow||1,spd:o.spd||1,kills:0,candy:0,
  k:(1+0.5*(stage-1))*(o.help?0.85:1)*(o.coop?1.25:1),vmul:o.help?0.85:1,coop:!!o.coop,
  ents:[],shots:[],ev:[],fire:0,vol:0,spec:{},boltT:0,boss:null,id:1,boxes:0,eqs:0};
 S.r=rng(S.seed);S.plan=plan(S);S.pi=0;return S}

const squadR=n=>Math.min(150,24+7*Math.sqrt(n));
function addMon(S,m,x,y){const M=MON[m];const kk=S.k*(1+0.55*S.wave);const e={id:S.id++,type:'mon',m,x,y:y==null?-60:y,r:M.r,hp:M.hp*kk,max:M.hp*kk,vy:M.v*S.vmul,slow:0,ph:S.r()*6};
 if(M.sh)e.sh=M.sh*kk;S.ents.push(e);return e}
function gateVal(S,kind){const st=S.stage,r=S.r,n=S.n;
 if(kind==='add')return ri(r,3,6+st*2);
 if(kind==='sub')return ri(r,2,4+st);
 return n<=9?ri(r,2,Math.min(5,2+st)):2}
function addGate(S){const r=S.r;
 const pairs=[['add','mul'],['add','sub'],['mul','sub'],['add','add'],['mul','add'],['sub','add']];
 let p=pairs[Math.floor(r()*pairs.length)];if(S.n>30)p=p.map(k=>k==='mul'?'add':k);if(r()<0.5)p=[p[1],p[0]];
 const pid=S.id++;const half=(R-L)/2;
 p.forEach((kind,i)=>{const v=gateVal(S,kind);S.ents.push({id:S.id++,type:'gate',pid,kind,v,v0:v,acc:0,x:L+half*i+half/2,w:half-10,y:-80,h:84,vy:150})})}
function addPicGate(S,word){const r=S.r;const good=PIC.find(p=>p[0]===word);let bad;do{bad=PIC[Math.floor(r()*PIC.length)]}while(bad[0]===word);
 const pid=S.id++,half=(R-L)/2,sides=r()<0.5?[good,bad]:[bad,good];
 sides.forEach((p,i)=>S.ents.push({id:S.id++,type:'gate',pid,kind:'pic',word:p[0],em:p[1],ok:p[0]===word,x:L+half*i+half/2,w:half-10,y:S.boss?S.boss.y+60:200,h:110,vy:170}))}
function addBox(S){S.boxes++;S.ents.push({id:S.id++,type:'box',x:ri(S.r,L+120,R-120),y:-70,r:46,hp:16*S.k,max:16*S.k,vy:150,stop:430+ri(S.r,-40,40),ph:0})}
const bossMax=(stage,coop)=>MON[isBig(stage)?'boss2':'boss1'].hp*(1+0.25*(stage-1))*(coop?1.8:1);
function addBoss(S){const big=isBig(S.stage),m=big?'boss2':'boss1',M=MON[m];
 const bh=M.hp*(1+0.25*(S.stage-1))*(S.coop?1.8:1)*(S.vmul<1?0.85:1);const b={id:S.id++,type:'boss',m,x:W/2,y:-140,r:M.r,hp:bh,max:bh,vy:M.v,spawnT:3,shT:8,shield:null,stun:0,ph:0};
 S.boss=b;S.ents.push(b);S.phase='boss';S.ev.push({k:'boss',big})}

function applyGate(S,g){const n=S.n;let res,text;
 if(g.kind==='pic'){S.ents=S.ents.filter(e=>!(e.type==='gate'&&e.pid===g.pid));
  const b=S.boss;if(!b||!b.shield)return;
  if(g.ok){b.shield=null;b.stun=3.5;b.shT=13;S.ev.push({k:'shieldOk',word:g.word,x:g.x,y:SQY-120})}
  else{b.picT=2.5;S.ev.push({k:'shieldNo',word:g.word,x:g.x,y:SQY-120})}return}
 if(g.kind==='add'){res=n+g.v;text=`${n} + ${g.v} = ${res}`}
 else if(g.kind==='sub'){if(g.v>0){res=n-g.v;text=`${n} − ${g.v} = ${Math.max(res,0)}`}else{res=n-g.v;text=`${n} + ${-g.v} = ${res}`}}
 else{res=n*g.v;text=`${n} × ${g.v} = ${res}`}
 S.n=clamp(res,1,MAXN);S.eqs++;
 S.ev.push({k:'eq',text,x:g.x,y:SQY-140,good:S.n>=n,low:res<1,cap:res>MAXN});
 S.ents=S.ents.filter(e=>!(e.type==='gate'&&e.pid===g.pid))}
/* 털뭉치가 + − 문을 맞히면 숫자가 오름 (최대 처음 값 +10). × 문은 그대로 */
function hitGate(S,g,d){if(g.kind==='mul'||g.kind==='pic')return false;
 const lim=g.v0+6;   // sub 은 v 가 빼는 수: v0 → … → 1 → (덧셈) −1(= +1) … 최대 +6
 g.acc+=d;const need=5*S.k;let up=0;
 while(g.acc>=need){g.acc-=need;
  if(g.kind==='add'){if(g.v<lim){g.v++;up++}}
  else{if(g.v>1){g.v--;up++}else if(g.v===1){g.v=-1;up++}else if(-g.v<6){g.v--;up++}}}
 if(up)S.ev.push({k:'gup',id:g.id,n:up,x:g.x,y:g.y});
 return true}

function dmg(S,e,d,how){
 if(e.type==='boss'){if(e.shield)return;if(e.stun>0)d*=1.5;e.hp-=d;if(S.coop)S.bossDmg=(S.bossDmg||0)+d;
  if(e.hp<=0&&!S.coop)bossDown(S);return}
 if(e.type==='box'){e.hp-=d;if(e.hp<=0&&!e.dead){e.dead=1;S.ev.push({k:'box',x:e.x,y:e.y})}return}
 if(e.sh>0&&how!=='bolt'&&how!=='fire'){const a=Math.min(e.sh,d*0.7);e.sh-=a;d-=a}
 e.hp-=d;if(how==='ice')e.slow=1.6;
 if(e.hp<=0&&!e.dead){e.dead=1;S.kills++;S.candy+=MON[e.m].candy;S.ev.push({k:'pop',x:e.x,y:e.y,m:e.m});
  if(e.m==='split')for(const dx of [-26,26]){const c=addMon(S,'soot',clamp(e.x+dx,L+30,R-30),e.y);c.hp=c.max=MON.soot.hp*S.k*0.8}}}
function bossDown(S){const b=S.boss;if(!b||S.phase!=='boss')return;S.kills++;S.candy+=MON[b.m].candy;
 S.ev.push({k:'pop',x:b.x,y:b.y,m:b.m,big:1});S.ents=S.ents.filter(e=>e.type==='box');S.phase='win';S.ev.push({k:'win'})}

function step(S,dt){if(S.phase!=='play'&&S.phase!=='boss')return;
 S.t+=dt;
 /* 일정표 */
 while(S.pi<S.plan.length&&S.plan[S.pi].at<=S.t){const p=S.plan[S.pi++];
  if(p.k==='wave'){S.wave=p.w}else if(p.k==='gate')addGate(S);else if(p.k==='box')addBox(S);else if(p.k==='mon')addMon(S,p.m,p.x);else if(p.k==='boss')addBoss(S)}
 /* 대장 이동 (손가락 따라 부드럽게) */
 S.tx=clamp(S.tx,L+20,R-20);S.x+=(S.tx-S.x)*Math.min(1,dt*14);
 const sr=squadR(S.n);
 /* 던지기 */
 S.fire-=dt;const ivl=0.34/S.spd;
 if(S.fire<=0){S.fire+=ivl;S.vol++;
  const k=Math.min(S.n,12),tot=S.n*S.pow,spread=Math.min(sr*1.1,150);
  for(let i=0;i<k;i++){const ox=k===1?0:(i/(k-1)-0.5)*2*spread;S.shots.push({x:S.x+ox,y:SQY-34-(i%2)*14,d:tot/k,vx:ox*1.6,vy:-1250,c:S.spec.ice?'ice':'yarn'})}
  if(S.spec.fire&&S.vol%4===0)S.shots.push({x:S.x,y:SQY-50,d:tot*1.4,vy:-900,c:'fire',splash:110})}
 if(S.spec.bolt){S.boltT-=dt;if(S.boltT<=0){S.boltT=2.4;const tg=S.ents.filter(e=>(e.type==='mon'||(e.type==='boss'&&!e.shield))&&e.y>0).sort((a,b)=>b.y-a.y).slice(0,3);
  if(tg.length){tg.forEach(e=>dmg(S,e,S.n*S.pow*0.9,'bolt'));S.ev.push({k:'zap',pts:[[S.x,SQY-40],...tg.map(e=>[e.x,e.y])]})}}}
 /* 털뭉치 */
 const targets=S.ents;
 for(const s of S.shots){s.y+=s.vy*dt;if(s.vx)s.x+=s.vx*dt;if(s.y<-40||s.x<L-20||s.x>R+20){s.gone=1;continue}
  for(const e of targets){if(e.dead)continue;
   if(e.type==='gate'){if(Math.abs(s.x-e.x)<e.w/2&&Math.abs(s.y-e.y)<e.h/2){if(hitGate(S,e,s.d)){s.gone=1;break}}continue}
   const dx=s.x-e.x,dy=s.y-e.y;if(dx*dx+dy*dy<(e.r+8)*(e.r+8)){
    if(e.type==='boss'&&e.shield){s.gone=1;break}
    if(s.splash){S.ev.push({k:'boom',x:s.x,y:s.y});for(const o of S.ents)if((o.type==='mon'||o.type==='boss')&&!o.dead&&Math.hypot(o.x-s.x,o.y-s.y)<s.splash+o.r)dmg(S,o,s.d,'fire')}
    else dmg(S,e,s.d,s.c==='ice'?'ice':'');s.gone=1;break}}}
 S.shots=S.shots.filter(s=>!s.gone);
 /* 먼지·문·상자·대장 움직임 */
 for(const e of S.ents){
  if(e.type==='mon'){if(e.dead)continue;e.slow=Math.max(0,e.slow-dt);e.ph+=dt;
   e.y+=e.vy*(e.slow>0?0.5:1)*dt;
   const pull=e.y>250?42:14;e.x+=Math.sign(S.x-e.x)*Math.min(Math.abs(S.x-e.x),pull*dt)+Math.sin(e.ph*2)*12*dt;e.x=clamp(e.x,L+e.r*0.6,R-e.r*0.6);
   if(Math.abs(e.y-SQY)<34+e.r*0.4&&Math.abs(e.x-S.x)<sr+e.r*0.5){const c=MON[e.m].eat;const before=S.n;S.n=Math.max(1,S.n-c);e.dead=1;
    S.ev.push({k:'eat',x:e.x,y:e.y,n:before-S.n})}
   else if(e.y>FENCE){e.dead=1;S.hearts=Math.max(0,S.hearts-MON[e.m].leak);S.ev.push({k:'leak',n:MON[e.m].leak,x:e.x})}}
  else if(e.type==='gate'){e.y+=e.vy*dt;if(e.y+e.h/2>=SQY-40&&!e.used){const mine=S.ents.filter(g=>g.type==='gate'&&g.pid===e.pid);
    const g=mine.find(g=>Math.abs(S.x-g.x)<=g.w/2+5)||mine.sort((a,b)=>Math.abs(S.x-a.x)-Math.abs(S.x-b.x))[0];mine.forEach(m=>m.used=1);applyGate(S,g)}}
  else if(e.type==='box'){e.ph+=dt;if(e.y<e.stop)e.y+=e.vy*dt;else e.x+=Math.sin(e.ph*1.3)*40*dt}
  else if(e.type==='boss'){e.ph+=dt;
   if(e.y<(e.m==='boss2'?320:300))e.y+=e.vy*dt;else{e.x=W/2+Math.sin(e.ph*0.55)*170}
   e.stun=Math.max(0,e.stun-dt);
   e.spawnT-=dt;if(e.spawnT<=0&&e.stun<=0){e.spawnT=e.m==='boss2'?4.2:4.6;for(const dx of [-60,60])addMon(S,'soot',clamp(e.x+dx,L+30,R-30),e.y+40)}
   if(e.m==='boss2'){
    if(!e.shield){e.shT-=dt;if(e.shT<=0&&e.stun<=0){const w=PIC[Math.floor(S.r()*PIC.length)][0];e.shield=w;e.picT=1.2;S.ev.push({k:'shield',word:w})}}
    else if(e.picT!=null){e.picT-=dt;if(e.picT<=0&&!S.ents.some(g=>g.type==='gate'&&g.kind==='pic')){e.picT=null;addPicGate(S,e.shield)}}
    if(e.shield&&e.picT==null&&!S.ents.some(g=>g.type==='gate'&&g.kind==='pic'))e.picT=2.5}}}
 S.ents=S.ents.filter(e=>!e.dead&&!(e.type==='gate'&&(e.used||e.y>H+100)));
 if(S.hearts<=0){S.phase='lose';S.ev.push({k:'lose'})}}

/* 문제 보상: 맞히면 특별 친구(불꽃→얼음→번개 차례) + 고양이 5, 틀려도 고양이 3 */
function reward(S,ok){if(ok){const order=['fire','ice','bolt'];const nx=order.find(k=>!S.spec[k]);let got=null;
  if(nx){S.spec[nx]=1;got=nx}S.n=clamp(S.n+5,1,MAXN);return {got,add:5}}
 S.n=clamp(S.n+3,1,MAXN);return {got:null,add:3}}
function stars(S){if(S.phase!=='win')return 0;const r=S.hearts/S.maxHearts;return r>=1?3:r>=0.5?2:1}
function candyTotal(S){return S.candy+(S.phase==='win'?20+5*S.stage+stars(S)*5:0)}

return {W,H,L,R,SQY,FENCE,MON,PIC,bossMax,create,step,reward,stars,candyTotal,bossDown,squadR,isBig,MAXN}})();
if(typeof module!=='undefined')module.exports=SB;
