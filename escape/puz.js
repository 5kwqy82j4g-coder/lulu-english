/* 냥냥 콤비: 별빛 시계탑의 비밀 — 방·퍼즐 만들기와 정답 확인 (docs/ESCAPE.md)
   화면과 상관없는 순수 계산이라 node 로 시험할 수 있다(tools/escape-test.js).
   판마다 퍼즐 종류, 숫자·단어·동물, 단서가 숨은 곳이 새로 뽑힌다. 정답을 외워서 풀 수 없게.
   퍼즐 하나 = {id,type,by,hot,found,solved,tries,hint,d}
     by: 정답을 넣는 쪽 'momo'(탐험가·아이) | 'coco'(안내자·어른) | 'both'(함께 누르기)
     hot: 숨은 곳(방의 물건 번호). -1 이면 숨지 않음(문·레버) */
const EP=(()=>{
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const int=(r,lo,hi)=>lo+Math.floor(r()*(hi-lo+1));
function shuffle(r,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a}
const sample=(r,a,n)=>shuffle(r,a).slice(0,n);

/* ---------- 내용 ---------- */
const COLORS=[{k:'red',ko:'빨강',hex:'#ff5a5a'},{k:'blue',ko:'파랑',hex:'#4f8dff'},{k:'yellow',ko:'노랑',hex:'#ffd23a'},{k:'green',ko:'초록',hex:'#3cc96a'},{k:'pink',ko:'분홍',hex:'#ff8fc4'},{k:'purple',ko:'보라',hex:'#a873ff'},{k:'orange',ko:'주황',hex:'#ff9a3a'}];
const NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const FOOD=[{k:'apple',pl:'apples',em:'🍎',ko:'사과'},{k:'banana',pl:'bananas',em:'🍌',ko:'바나나'},{k:'egg',pl:'eggs',em:'🥚',ko:'달걀'},{k:'carrot',pl:'carrots',em:'🥕',ko:'당근'},{k:'grape',pl:'grapes',em:'🍇',ko:'포도'},{k:'lemon',pl:'lemons',em:'🍋',ko:'레몬'},{k:'tomato',pl:'tomatoes',em:'🍅',ko:'토마토'},{k:'strawberry',pl:'strawberries',em:'🍓',ko:'딸기'},{k:'cookie',pl:'cookies',em:'🍪',ko:'쿠키'}];
const ANIMALS=[
 {k:'spider',em:'🕷️',ko:'거미'},{k:'octopus',em:'🐙',ko:'문어'},{k:'butterfly',em:'🦋',ko:'나비'},{k:'bee',em:'🐝',ko:'벌'},
 {k:'bat',em:'🦇',ko:'박쥐'},{k:'chicken',em:'🐔',ko:'닭'},{k:'penguin',em:'🐧',ko:'펭귄'},{k:'duck',em:'🦆',ko:'오리'},
 {k:'fish',em:'🐟',ko:'물고기'},{k:'whale',em:'🐳',ko:'고래'},{k:'snail',em:'🐌',ko:'달팽이'},{k:'turtle',em:'🐢',ko:'거북'},
 {k:'dog',em:'🐶',ko:'강아지'},{k:'cat',em:'🐱',ko:'고양이'},{k:'rabbit',em:'🐰',ko:'토끼'},{k:'frog',em:'🐸',ko:'개구리'},
 {k:'pig',em:'🐷',ko:'돼지'},{k:'lion',em:'🦁',ko:'사자'}];
const AN=k=>ANIMALS.find(a=>a.k===k);
/* 상식 수수께끼: yes 맞는 동물, amb 헷갈릴 수 있어 그 판에는 책장에 안 놓는 동물 */
const CLUES=[
 {id:'legs8',ko:'다리가 8개예요',yes:['spider','octopus'],amb:[],why:'거미와 문어는 다리가 8개예요. 거미는 곤충이 아니에요!'},
 {id:'wings',ko:'날개가 있지만 새는 아니에요',yes:['butterfly','bee','bat'],amb:[],why:'나비와 벌은 곤충, 박쥐는 새가 아니라 젖을 먹여 키우는 동물이에요.'},
 {id:'shell',ko:'등에 딱딱한 집(껍데기)을 지고 다녀요',yes:['snail','turtle'],amb:[],why:'달팽이와 거북은 등껍데기가 집이에요.'},
 {id:'water',ko:'물속에서만 살아요',yes:['fish','whale','octopus'],amb:['duck','penguin','frog','turtle'],why:'물고기·고래·문어는 물 밖에서는 못 살아요. 고래는 물고기가 아니에요!'},
 {id:'nofly',ko:'새인데 하늘을 날지 못해요',yes:['penguin'],amb:['chicken'],why:'펭귄은 새지만 날지 못하고 대신 헤엄을 잘 쳐요.'},
 {id:'insect',ko:'곤충이에요(다리가 6개)',yes:['butterfly','bee'],amb:[],hard:1,why:'나비와 벌은 다리가 6개인 곤충이에요. 거미는 다리가 8개라 곤충이 아니에요.'}];
const SHAPES=[{k:'circle',pl:'circles',ko:'동그라미',ch:'●'},{k:'triangle',pl:'triangles',ko:'세모',ch:'▲'},{k:'square',pl:'squares',ko:'네모',ch:'■'},{k:'star',pl:'stars',ko:'별',ch:'★'},{k:'heart',pl:'hearts',ko:'하트',ch:'♥'}];
const SH=k=>SHAPES.find(s=>s.k===k);
const enCount=(n,one,pl)=>NUM[n]+' '+(n===1?one:pl);
/* 우리말 조사: 받침이 있으면 '이에요·이', 없으면 '예요·가'. 숫자는 끝자리 읽는 소리로(영·일·삼·육·칠·팔·십은 받침) */
const jong=w=>{w=String(w);const c=w.charCodeAt(w.length-1);if(c>=48&&c<=57)return [1,1,0,1,0,0,1,1,1,0][c-48]===1;return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28>0};
const iy=w=>w+(jong(w)?'이에요':'예요'),ga=w=>w+(jong(w)?'이':'가');

/* ---------- 방 ---------- */
const ROOMS=[
 {k:'hall',ko:'현관',em:'🚪',bg:['#ffe9c7','#ffd6a8'],hots:[['🪴','plant'],['☂️','umbrella'],['👢','boots'],['🧺','basket'],['🖼️','picture'],['🪑','chair']],
  pool:['pots','mats'],pickN:1,tail:'door'},
 {k:'kitchen',ko:'부엌',em:'🍳',bg:['#e7f7e2','#c9ecc0'],hots:[['🫖','teapot'],['🍳','pan'],['🥣','bowl'],['🫙','jar'],['🧺','basket'],['🕰️','clock']],
  pool:['recipe','oven','plates'],pickN:2},
 {k:'library',ko:'도서관',em:'📚',bg:['#efe6ff','#dacbff'],hots:[['📚','books'],['🕯️','candle'],['🌍','globe'],['🪑','chair'],['🧸','teddy bear'],['🔭','telescope']],
  pool:['animals','words','key'],pickN:2},
 {k:'top',ko:'꼭대기',em:'⭐',bg:['#26326b','#4a3f8f'],dark:1,hots:[['🔭','telescope'],['🌙','moon'],['🔔','bell'],['🪜','ladder'],['🎈','balloon'],['🧭','compass']],
  pool:['stars'],pickN:1,tail:'lever'}];

/* ---------- 퍼즐 만들기 ----------
   각 함수는 {by,d,hints:[3],why} 를 돌려준다. d 안의 ans 가 정답. lvl: 'easy'|'hard' */
const MAKE={
 /* 현관: 색깔 화분. 모모 화면엔 화분(색)과 발자국 수, 코코 쪽지엔 영어로 색 순서. 모모가 자물쇠에 숫자를 넣음 */
 pots(r,lvl){const n=lvl==='hard'?4:3,used=sample(r,COLORS,n),max=lvl==='hard'?9:5;
  const pots=used.map(c=>({c:c.k,n:int(r,1,max)}));const order=sample(r,pots,3);const ans=order.map(p=>p.n).join('');
  return {by:'momo',d:{pots,order:order.map(p=>p.c),ans,len:3},
   hints:[`쪽지의 첫 색은 ${iy(ko(order[0].c))}. ${ko(order[0].c)} 화분의 발자국을 세어 봐요.`,`첫 번째 숫자는 ${iy(order[0].n)}.`,`정답은 ${iy(ans)}.`],
   why:`${order.map(p=>p.c).join(', ')} 순서로 발자국을 읽으면 ${ans}!`}},
 /* 현관: 발자국 매트. 코코가 영어 숫자를 말하면 모모가 그 수만큼 발자국이 있는 매트를 고름 */
 mats(r,lvl){const k=lvl==='hard'?2:1,nums=sample(r,[1,2,3,4,5,6,7,8,9,10].filter(x=>lvl==='hard'||x<=7),4);const want=nums.slice(0,k);
  return {by:'momo',d:{mats:shuffle(r,nums),want,ans:want.join(',')},
   hints:[`영어 숫자 ${NUM[want[0]]}: 우리말로 ${iy(want[0])}.`,`발자국이 ${want[0]}개인 매트${k>1?'부터 누르고, 다음은 '+want[1]+'개':''}예요.`,`정답: ${want.join(' → ')}개 매트`],
   why:want.map(n=>`${NUM[n]} = ${n}`).join(', ')}},
 /* 부엌: 장보기 듣기. 코코 레시피(영어) → 모모가 냉장고에서 골라 바구니에 */
 recipe(r,lvl){const kinds=lvl==='hard'?3:2,foods=sample(r,FOOD,6),need=foods.slice(0,kinds).map(f=>({k:f.k,n:int(r,1,lvl==='hard'?5:3)}));
  return {by:'momo',d:{fridge:shuffle(r,foods.map(f=>f.k)),need,ans:need.map(x=>x.k+':'+x.n).sort().join(',')},
   hints:[`${F(need[0].k).pl}: 우리말로 ${iy(F(need[0].k).ko)}. 냉장고에서 찾아봐요.`,`${need.map(x=>F(x.k).ko+' '+x.n+'개').slice(0,1).join(', ')}부터 담아요.`,`정답: ${need.map(x=>F(x.k).ko+' '+x.n+'개').join(', ')}`],
   why:need.map(x=>enCount(x.n,x.k,F(x.k).pl)).join(', ')}},
 /* 부엌: 오븐 다이얼. 모모 식탁에 재료 더미, 코코 쪽지엔 영어로 더할 재료 → 합을 다이얼에 */
 oven(r,lvl){const foods=sample(r,FOOD,3),max=lvl==='hard'?9:5,pile=foods.map(f=>({k:f.k,n:int(r,1,max)}));
  const add=lvl==='hard'?pile:sample(r,pile,2),ans=String(add.reduce((s,x)=>s+x.n,0));
  return {by:'momo',d:{pile,add:add.map(x=>x.k),ans,len:ans.length},
   hints:[`쪽지에 나온 재료는 ${iy(add.map(x=>F(x.k).ko).join(', '))}. 식탁에서 세어 봐요.`,`${add.map(x=>F(x.k).ko+' '+x.n+'개').join(' + ')}`,`정답은 ${iy(ans)}.`],
   why:`${add.map(x=>x.n).join(' + ')} = ${ans}`}},
 /* 부엌: 쿠키 접시. 코코 주문서 "3 × 4 접시" → 모모가 쿠키 묶음을 보고 그 접시를 고름 */
 plates(r,lvl){const G=lvl==='hard'?[2,3,4]:[2,3],Nn=lvl==='hard'?[3,4,5,6]:[2,3,4,5];const seen=new Set(),plates=[];
  for(let i=0;plates.length<4&&i<200;i++){const g=pick(r,G),n=pick(r,Nn);if(seen.has(g*n))continue;seen.add(g*n);plates.push({g,n})}
  const w=pick(r,plates);
  return {by:'momo',d:{plates,want:{g:w.g,n:w.n},ans:String(w.g*w.n)},
   hints:[`${w.g} × ${w.n} 접시: 쿠키가 ${w.n}개씩 ${w.g}줄 있어요.`,`쿠키가 모두 ${w.g*w.n}개인 접시를 찾아요.`,`정답: ${w.n}개씩 ${w.g}줄, ${w.g*w.n}개 접시`],
   why:`${w.g} × ${w.n} = ${w.g*w.n}`}},
 /* 도서관: 동물 책장(상식). 코코 수수께끼 → 모모가 맞는 동물 책을 모두 골라 냄 */
 animals(r,lvl){let clues=CLUES.filter(c=>lvl==='hard'||!c.hard);
  for(let t=0;t<50;t++){const cs=sample(r,clues,lvl==='hard'?2:1),yes=new Set(),amb=new Set();
   cs.forEach(c=>{c.yes.forEach(x=>yes.add(x));c.amb.forEach(x=>amb.add(x))});
   const ys=sample(r,[...yes],Math.min(yes.size,lvl==='hard'?4:2));
   const rest=ANIMALS.filter(a=>!yes.has(a.k)&&!amb.has(a.k)).map(a=>a.k);
   const books=shuffle(r,ys.concat(sample(r,rest,8-ys.length)));
   const ans=books.filter(b=>yes.has(b)).sort();if(!ans.length)continue;
   return {by:'momo',d:{books,clues:cs.map(c=>c.id),ans:ans.join(',')},
    hints:[`수수께끼에 맞는 책이 모두 ${ans.length}권이에요.`,`${AN(ans[0]).ko} 책은 정답이에요.`,`정답: ${ans.map(x=>AN(x).ko).join(', ')}`],
    why:cs.map(c=>c.why).join(' ')}}},
 /* 도서관: 영어 동물 이름. 코코 쪽지에 영어 단어 → 모모가 그림 책을 순서대로 */
 words(r,lvl){const n=lvl==='hard'?3:2,books=sample(r,ANIMALS,6).map(a=>a.k),want=books.slice(0,n);
  return {by:'momo',d:{books:shuffle(r,books),want,ans:want.join(',')},
   hints:[`${want[0]}: 우리말로 ${iy(AN(want[0]).ko)}.`,`${want.map(w=>AN(w).ko).slice(0,2).join(' → ')} 순서예요.`,`정답: ${want.map(w=>AN(w).ko).join(' → ')}`],
   why:want.map(w=>`${w} = ${AN(w).ko}`).join(', ')}},
 /* 도서관: 열쇠 모양(영어 도형). 모모 화면에만 열쇠 그림, 코코가 열쇠 4개 중에서 고름(말이 거꾸로 흐름) */
 key(r,lvl){const kinds=lvl==='hard'?3:2,max=lvl==='hard'?4:3,sh=sample(r,SHAPES,kinds).map(s=>s.k);
  const mk=()=>sh.map(s=>({s,n:int(r,1,max)}));const sig=k=>k.map(x=>x.s+x.n).join('|');
  const real=mk(),keys=[real],seen=new Set([sig(real)]);
  for(let i=0;keys.length<4&&i<300;i++){let k;if(r()<.6){k=real.map(x=>({...x}));const j=int(r,0,k.length-1);k[j].n=int(r,1,max)}else{const other=pick(r,SHAPES.filter(s=>!sh.includes(s.k)));k=real.map(x=>({...x}));k[int(r,0,k.length-1)].s=other.k}
   if(seen.has(sig(k)))continue;seen.add(sig(k));keys.push(k)}
  const all=shuffle(r,keys),ans=String(all.findIndex(k=>sig(k)===sig(real)));
  return {by:'coco',d:{real,keys:all,ans},
   hints:[`모모에게 열쇠에 어떤 모양이 몇 개 있는지 영어로 물어봐요. (circle, triangle, square, star, heart)`,`진짜 열쇠에는 ${ga(SH(real[0].s).ko+'('+real[0].s+')').replace(/\)(이|가)$/,')')+(jong(SH(real[0].s).ko)?'이':'가')} ${real[0].n}개 있어요.`,`정답: ${real.map(x=>SH(x.s).ko+' '+x.n+'개').join(', ')}인 열쇠`],
   why:real.map(x=>enCount(x.n,x.s,SH(x.s).pl)).join(', ')}},
 /* 꼭대기: 별 시계(구구단). 코코 시계판에 색 칸마다 곱셈, 모모는 숫자 별 조각을 색 칸에 끼움 */
 stars(r,lvl){const tabs=lvl==='hard'?[2,3,4,5,6,7,8,9]:[2,3,5],cols=sample(r,COLORS.slice(0,6),4).map(c=>c.k),seen=new Set(),slots=[];
  for(let i=0;slots.length<4&&i<300;i++){const a=pick(r,tabs),b=int(r,2,lvl==='hard'?9:5);if(seen.has(a*b))continue;seen.add(a*b);slots.push({c:cols[slots.length],a,b})}
  return {by:'momo',d:{slots,pieces:shuffle(r,slots.map(s=>s.a*s.b)),ans:slots.map(s=>s.c+':'+s.a*s.b).sort().join(',')},
   hints:[`코코가 색 칸 하나씩 곱셈을 읽어 주고, 모모가 답이 적힌 별 조각을 끼워요.`,`${ko(slots[0].c)} 칸은 ${slots[0].a} × ${slots[0].b} = ${iy(slots[0].a*slots[0].b)}.`,`정답: ${slots.map(s=>ko(s.c)+' '+s.a*s.b).join(', ')}`],
   why:slots.map(s=>`${s.a} × ${s.b} = ${s.a*s.b}`).join(', ')}},
 door(){return {by:'both',d:{},hints:['두 사람이 하나, 둘, 셋! 하고 동시에 발바닥 손잡이를 눌러요.','3초 안에 둘 다 눌러야 열려요.','"하나, 둘, 셋!" 하고 같이 눌러요.'],why:'둘이 힘을 합쳤어요!'}},
 lever(){return {by:'both',d:{},hints:['둘이 동시에 레버를 당겨요.','3초 안에 둘 다 눌러야 해요.','"하나, 둘, 셋!" 하고 같이 눌러요.'],why:'별 시계가 다시 돌아가요!'}}};
function ko(c){const x=COLORS.find(o=>o.k===c);return x?x.ko:c}
function F(k){return FOOD.find(f=>f.k===k)}

/* 한 방 만들기: 퍼즐 종류를 뽑고, 숨은 곳을 섞어서 놓는다 */
function makeRoom(ri,lvl,r){const R=ROOMS[ri],kinds=sample(r,R.pool,R.pickN),hots=shuffle(r,R.hots.map((_,i)=>i));
 const puz=kinds.map((t,i)=>{const m=MAKE[t](r,lvl);return {id:ri+'-'+i,type:t,by:m.by,hot:hots[i],found:false,solved:false,tries:0,hint:0,d:m.d,hints:m.hints,why:m.why}});
 if(R.tail){const m=MAKE[R.tail](r,lvl);puz.push({id:ri+'-'+puz.length,type:R.tail,by:'both',hot:-1,found:false,solved:false,tries:0,hint:0,d:m.d,hints:m.hints,why:m.why})}
 return {k:R.k,puz,star:false,searched:[]}}

/* 새 판 */
function newGame(lvl,seed){lvl=lvl==='hard'?'hard':'easy';seed=(seed>>>0)||((Date.now()^Math.floor(Math.random()*1e9))>>>0);const r=rng(seed);
 return {v:1,lvl,seed,room:0,phase:'intro',ready:{momo:false,coco:false},rooms:ROOMS.map((_,i)=>makeRoom(i,lvl,r)),stamps:0,hints:0,press:{momo:0,coco:0,pid:''},ev:{n:0},t0:Date.now()}}

/* 정답 확인. val 은 화면에서 보내는 문자열 */
function check(p,val){if(p.by==='both')return false;const a=String(val==null?'':val).trim();
 if(p.type==='recipe'||p.type==='animals'||p.type==='stars')return a.split(',').filter(Boolean).sort().join(',')===p.d.ans;
 return a===p.d.ans}

/* 지금 방에서 보여 줄 퍼즐: 숨은 퍼즐을 모두 풀면 문·레버가 나타남 */
const hidden=room=>room.puz.filter(p=>p.hot>=0);
function tailReady(room){return hidden(room).every(p=>p.solved)}
const roomDone=room=>room.puz.every(p=>p.solved);

/* 행동 적용(방을 만든 태블릿에서만). role: 'momo'|'coco'. 돌려주는 값: 바뀌었는지 */
function apply(G,role,a,now){now=now||Date.now();if(!G||!a)return false;const room=G.rooms[G.room];const ev=(k,x)=>{G.ev=Object.assign({n:(G.ev&&G.ev.n||0)+1,k,role},x||{})};
 if(a.a==='ready'){if(G.phase!=='intro')return false;G.ready[role]=true;if(G.ready.momo&&G.ready.coco){G.phase='room';ev('room')}else ev('ready');return true}
 if(G.phase!=='room'||!room)return false;
 const P=id=>room.puz.find(p=>p.id===id);
 if(a.a==='search'){if(role!=='momo')return false;const h=a.hot|0;if(!room.searched.includes(h))room.searched.push(h);
  const p=room.puz.find(x=>x.hot===h);if(p&&!p.found){p.found=true;ev('found',{pid:p.id,hot:h})}else ev(p?'again':'empty',{hot:h,pid:p&&p.id});return true}
 if(a.a==='answer'){const p=P(a.pid);if(!p||p.solved||!p.found||p.by!==role)return false;
  if(check(p,a.val)){p.solved=true;G.stamps+=p.hint?1:2;ev('ok',{pid:p.id});afterSolve(G,room,ev)}
  else{p.tries++;if(p.tries>=3&&p.hint<1){p.hint=1;G.hints++}ev('no',{pid:p.id,hint:p.hint})}return true}
 if(a.a==='hint'){const p=P(a.pid);if(!p||p.solved||!p.found||role!=='coco'||p.hint>=3)return false;p.hint++;G.hints++;ev('hint',{pid:p.id,hint:p.hint});return true}
 if(a.a==='press'){const p=P(a.pid);if(!p||p.solved||p.by!=='both'||!tailReady(room))return false;
  if(G.press.pid!==p.id)G.press={momo:0,coco:0,pid:p.id};G.press[role]=now;
  const other=role==='momo'?'coco':'momo';
  if(G.press[other]&&Math.abs(now-G.press[other])<=3000){p.found=true;p.solved=true;G.stamps+=2;G.press={momo:0,coco:0,pid:''};ev('ok',{pid:p.id});afterSolve(G,room,ev)}
  else ev('press',{pid:p.id});return true}
 if(a.a==='next'){if(!room.star)return false;if(G.room<G.rooms.length-1){G.room++;ev('room')}else{G.phase='end';ev('end')}return true}
 return false}
function afterSolve(G,room,ev){if(roomDone(room)&&!room.star){room.star=true;G.ev.star=1}else if(room.puz.some(p=>p.by==='both')&&tailReady(room)){const t=room.puz.find(p=>p.by==='both');if(t&&!t.found){t.found=true;G.ev.tail=t.id}}}

return {jong,iy,ga,rng,COLORS,NUM,FOOD,ANIMALS,CLUES,SHAPES,ROOMS,MAKE,newGame,makeRoom,check,apply,tailReady,roomDone,F,AN,SH,ko,enCount};
})();
if(typeof module!=='undefined')module.exports=EP;
