/* 루루 캠프 — 영어 문제 (docs/CAMP.md 2장)
   쉬움(easy): 듣고 그림 고르기 / 그림 보고 단어 고르기
   어려움(hard): 글자 타일로 철자 완성(그림+뜻 또는 소리만)
   특별 문제(opt.type): need(동물 친구가 원하는 것), weather(날씨 문장), stones(징검다리 글자 밟기)
   단어·그림은 shared/content.js 의 WD(+ 캠프 전용 EXTRA), 음성은 shared/voice.js 의 say() */
const CAMPW=(()=>{
const LIST=('cat dog pig fox frog hen duck cow bee ant bat fish bird bug owl lion sheep goat horse snake whale crab tiger zebra monkey rabbit '+
 'apple banana egg milk cake bread nut corn lemon pie juice red blue green black white yellow '+
 'one two three four five six seven eight nine ten hat cap bag box sock bed pen cup map bus van car sun moon star tree rock ball kite book bell key ring drum boat ship hand nose eye ear lips tent log '+
 /* 6탄: 2학년이 아는 쉬운 단어 더(6글자까지, 그림 있는 것만) */
 'chair flag flower snow train bike bone plane home rain coat seed farm girl boy baby shirt spider mouse snail rice water dress cookie candy leaf door turtle pizza cloud carrot potato tomato shark panda crown castle robot ghost cheese chick shoe truck clock grapes')
 .split(' ').filter(w=>WD[w]);
/* WD 에 없는 캠프 단어: [그림, 뜻] */
const EXTRA={fire:['🔥','불'],wood:['🪵','나무(땔감)'],light:['💡','빛'],hungry:['😋','배고픈'],thirsty:['🥤','목마른'],
 left:['⬅️','왼쪽'],right:['➡️','오른쪽'],up:['⬆️','위'],down:['⬇️','아래'],near:['📍','가까이'],berry:['🍓','딸기'],lamp:['🏮','등불'],cold:['🥶','추운'],
 pink:['🩷','분홍색'],gray:['🩶','회색'],bunny:['🐰','토끼'],wall:['🧱','벽'],window:['🪟','창문'],roof:['🏠','지붕'],house:['🏡','집'],plant:['🌱','심다'],grow:['🌿','자라다'],nest:['🪺','둥지'],
 /* 3탄: 함정 단어 */
 honey:['🍯','꿀'],slow:['🐌','느린'],ice:['🧊','얼음'],stop:['🛑','멈춰'],wind:['🌬️','바람'],bell:['🔔','종'],
 /* 3탄: 반대말·위치·기분·숫자 */
 big:['🐘','큰'],small:['🐜','작은'],fast:['🐇','빠른'],happy:['😊','행복한'],sad:['😢','슬픈'],day:['☀️','낮'],night:['🌙','밤'],
 in:['📥','안에'],on:['🔝','위에'],under:['⬇️','아래에'],jump:['🤸','뛰어오르다'],door:['🚪','문'],hand:['✋','손'],
 /* 5탄: 동상·꾸미기·작업대 */
 stone:['🪨','돌'],pond:['🏞️','연못'],statue:['🗿','동상'],camp:['🏕️','캠프'],tall:['🦒','키가 큰'],bench:['🪑','긴 의자'],sit:['🪑','앉다'],
 one:['1️⃣','하나'],two:['2️⃣','둘'],four:['4️⃣','넷'],seven:['7️⃣','일곱'],eight:['8️⃣','여덟'],nine:['9️⃣','아홉']};
const known=w=>!!(WD[w]||EXTRA[w]);
const miss={};const QS=new URLSearchParams(location.search),TESTQ=QS.has('test'),XQ=QS.has('xq')?1:0;
const pic=w=>WD[w]?WD[w][1]:EXTRA[w]?EXTRA[w][0]:'❓';
const ko=w=>WD[w]?(WD[w][2]||''):EXTRA[w]?EXTRA[w][1]:'';
function pickFrom(list){const ws=list.map(w=>1+(miss[w]||0)*3);let r=Math.random()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<list.length;i++){r-=ws[i];if(r<=0)return list[i]}return list[0]}
function others(ans,n){return shuffle(LIST.filter(w=>w!==ans&&pic(w)!==pic(ans))).slice(0,n)}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SPK='<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
/* 'nar'(설명 목소리): 녹음 파일은 루루 목소리 그대로, 녹음이 없을 때 기기 목소리는 높이를 너무 올리지 않아 또렷하게 */
const speak=w=>{try{hush();say(w,'nar',.85)}catch(e){}};
/* 동물 친구가 원하는 것 → 줄 수 있는 것(여러 개, 겹치지 않게) */
const NEEDS={hungry:['berry','apple','banana','fish','bread','corn','egg','cake'],thirsty:['water','milk','juice'],sleepy:['bed','moon','book'],
 sad:['ball','kite','drum','bell'],cold:['hat','sock','sun','fire']};
const NEEDKO={hungry:'배고파요',thirsty:'목말라요',sleepy:'졸려요',sad:'심심하고 슬퍼요',cold:'추워요'};
const MASS=['milk','water','juice','bread','corn','cake','fire'];
const aWord=w=>MASS.includes(w)?w:(/^[aeiou]/.test(w)?'an ':'a ')+w;
/* 돌보기 문제: 같은 문제가 이어서 나오지 않게, 문제 모양과 물건을 돌아가며 고른다 */
let lastCare='',lastMode='';
const avoid=(list,last)=>{const l=list.filter(x=>x!==last);return l.length?l:list};
function careQ(level,need){
 const items=NEEDS[need].filter(known);
 const modes=level==='easy'?['give','want','feel']:['spellNeed','spellItem','listenItem'];
 const mode=avoid(modes,lastMode)[Math.random()*avoid(modes,lastMode).length|0];
 let item=pickFrom(avoid(items,lastCare));
 lastMode=mode;lastCare=mode==='feel'||mode==='spellNeed'?need:item;
 /* 다른 필요에서 하나씩 가져온 헷갈리는 보기 */
 const other=n=>shuffle(Object.keys(NEEDS).filter(k=>k!==need)).slice(0,n);
 const distract=n=>other(n).map(k=>{const l=NEEDS[k].filter(known);return l[Math.random()*l.length|0]});
 return {mode,item,need,distract,other}}
const WEATHER={rain:["It's rainy!",'🌧️'],snow:["It's snowy!",'❄️'],rainbow:['Look, a rainbow!','🌈'],sun:["It's sunny!",'☀️']};

/* 어떤 단어를 낼지: opt.word(정해진 단어) > opt.pool(이 중에서) > opt.len(글자 수) > 전체 */
function chooseWord(opt){
 if(opt.word&&known(opt.word))return opt.word;
 if(opt.pool){const l=opt.pool.filter(known);if(l.length)return pickFrom(l)}
 if(opt.len){const l=LIST.filter(w=>w.length>=opt.len[0]&&w.length<=opt.len[1]);if(l.length)return pickFrom(l)}
 return pickFrom(LIST)}

/* ===== 3탄 새 문제 8가지 (docs/CAMP.md 12장): 보통 문제(정해진 단어가 없을 때) 중 일부로 섞여 나와요 =====
   sentence 문장 · first 첫소리 · rhyme 운 맞추기 · opposite 반대말 · count 세기 · place 위치 말 · blank 빈 글자 · memory 짝 맞추기
   모두 고르기(또는 뒤집기)라서 시간 제한도, 실패 벌칙도 없어요. 맞히면 그 문제의 단어가 단어 카드가 돼요. */
const XTYPES=['sentence','first','rhyme','opposite','count','place','blank','memory','build','frame'];
/* ===== 8탄 (docs/CAMP.md 31장): 장마다 문장 틀 · 도움 줄이기 =====
   틀마다 [문장, 넣을 낱말, 처음 나오는 장]. 맞힌 횟수(lulu-camp-frame)에 따라 ① 낱말 바꾸기 → ② 소리·그림 보고 배열 → ③ 소리만 듣고 배열 → ④ 그림만 보고 배열 */
const FRAMES=[['I see a {w}.',['cat','dog','fox','duck','bee','frog','owl','star','moon','tree'],1],['I have a {w}.',['ball','hat','bag','book','kite','cup','pen','box'],1],['I like the {w}.',['cake','pig','fish','bird','sun','boat','bus','car'],1],
 ['Can you see the {w}?',['moon','ship','tent','bell','crab','snake','kite'],2],['The {w} is big.',['lion','whale','cake','tree','ship','horse'],2],['Where is the {w}?',['key','cat','duck','ball','sock','map'],2],
 ['There is a {w} by the tent.',['fox','frog','duck','bug','dog'],3],["Let's find the {w}!",['key','star','map','egg','ring'],3],['The {w} is under the bed.',['cat','ball','sock','book','box'],3]];
const FRKEY='lulu-camp-frame',FRSN=['① 낱말 바꾸기','② 소리·그림 보고 배열','③ 소리만 듣고 배열','④ 그림만 보고 배열'];
function frLoad(){try{const o=JSON.parse(localStorage.getItem(FRKEY)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return {}}}
const frStage=i=>{const n=frLoad()[i]|0;return n<2?0:n<4?1:n<6?2:3};
function frBump(i){const o=frLoad();o[i]=(o[i]|0)+1;try{localStorage.setItem(FRKEY,JSON.stringify(o))}catch(e){}}
/* 7탄(docs/CAMP.md 28장): 장이 올라가면(opt.st 2·3) 보기가 늘고 문장이 길어져요. build(문장 만들기)는 2장부터 */
let ST=1;
const BUILD=[['I see a cat.','cat'],['I see a dog.','dog'],['I like the fox.','fox'],['I have a ball.','ball'],['I have a hat.','hat'],['Look at the moon!','moon'],
 ['Look at the star!','star'],['Where is the duck?','duck'],['Where is my bag?','bag'],['The cat is big.','cat'],['The fish is small.','fish'],['The sun is hot.','sun'],
 ['I can see a tree.','tree'],['I like red apples.','apple'],['The bee is yellow.','bee'],['I can run fast.','fast'],['It is a big bear.','bear'],['This is my book.','book'],
 ['This is my bed.','bed'],['The frog can jump.','frog'],['The bird can fly.','bird'],['I want a cake.','cake'],['I want some milk.','milk'],['The pig is pink.','pig'],
 ['Can you see the boat?','boat'],['The snow is cold.','snow'],['My hat is blue.','hat'],['I have two eggs.','egg'],['Put the box on the bed.','box'],['The ball is under the chair.','ball'],
 ['The cat is in the box.','cat'],['I love my mom.','mom'],['Let\'s go to the camp!','camp'],['The fire is hot.','fire'],['We need more wood.','wood'],['Good night, moon!','moon']];
const SENT=['I see {a}.','I like the {w}.','Look at the {w}!','Where is the {w}?'],SENT2=['I can see {a}.','This is my {w}.','Can you find the {w}?','I have {a} in my bag.','The {w} is next to me.'];
const RHYME=[['cat','hat','bat','rat'],['dog','frog','log'],['hen','ten','pen'],['sock','rock','clock','lock'],['bug','hug'],['box','fox'],['boat','coat'],['car','star'],['cake','snake'],['bee','tree'],['ship','zip'],['pig','dig'],['rain','train'],['sun','run']];
const OPP=[['big','small'],['hot','cold'],['up','down'],['happy','sad'],['left','right'],['fast','slow'],['day','night']];
const NUMW=['','one','two','three','four','five','six','seven','eight','nine','ten'];
const COUNTI=['apple','banana','cake','fish','star','egg','duck','bee'];
const PLACE={in:'in',on:'on',under:'under'};
const firstL=w=>w[0];
const NOTNOUN='red blue green black white yellow pink gray one two three four five six seven eight nine ten hot run swim hug dig look smile huge cute what'.split(' ');
const aOrAn=w=>(/^[aeiou]/.test(w)?'an ':'a ')+w;
let lastX='';
/* 8탄: 문장 틀(frame)은 사이 문제의 3분의 1쯤으로 더 자주 */
function pickX(){if(lastX!=='frame'&&Math.random()<.33){lastX='frame';return 'frame'}const l=XTYPES.filter(t=>t!==lastX&&t!=='frame'&&(t!=='build'||ST>=2));const t=l[Math.random()*l.length|0];lastX=t;return t}
/* 문제 하나를 만들어요: {w 카드 단어, answer 고를 값, say 읽어 줄 말, show 정답 보이기, lead 문제 글, opts 보기} */
function makeX(t,level){const easy=level==='easy';
 const pickW=f=>{const l=LIST.filter(f||(()=>true));return pickFrom(l.length?l:LIST)};
 if(t==='sentence'){const w=pickW(x=>WD[x]&&x.length<=5&&!NOTNOUN.includes(x)),TL=ST>=2?SENT2:SENT,tp=TL[Math.random()*TL.length|0],fill=(t,x)=>t.replace('{a}',aOrAn(x)).replace('{w}',x),line=fill(tp,w),nO=ST>=2?3:2;
  if(easy){const o=shuffle([w,...others(w,6).filter(x=>!NOTNOUN.includes(x)).slice(0,nO)]);return {w,answer:w,say:line,show:`<span class="en">${esc(line)}</span> ${pic(w)}`,lead:`<div class="qq">문장을 듣고 그림을 골라요</div>`,opts:o.map(x=>({w:x,e:pic(x)})),listen:1}}
  /* 2장부터는 보기마다 문장 모양도 달라서 끝까지 읽어야 해요 */
  const o=shuffle([w,...others(w,6).filter(x=>!NOTNOUN.includes(x)).slice(0,nO)]),ln=x=>x===w?line:fill(ST>=2?TL[(TL.indexOf(tp)+1+(Math.random()*(TL.length-1)|0))%TL.length]:tp,x);
  return {w,answer:line,say:line,show:`<span class="en">${esc(line)}</span>`,lead:`<div class="qq">그림에 맞는 문장을 골라요</div><div class="qbig sm">${pic(w)}</div>`,opts:o.map(x=>({w:ln(x),e:'',label:1}))}}
 if(t==='first'){const w=pickW(x=>WD[x]&&/^[a-z]/.test(x));const L=firstL(w);
  if(easy){const o=[w];for(const x of shuffle(LIST))if(o.length<(ST>=2?4:3)&&firstL(x)!==L&&!o.some(y=>firstL(y)===firstL(x))&&pic(x)!==pic(w))o.push(x);
   return {w,answer:w,say:PHON[L]||L,show:`<span class="en">${esc(L)}</span> → <span class="en">${esc(w)}</span> ${pic(w)}`,lead:`<div class="qq"><span class="en">${esc(L.toUpperCase())} ${esc(L)}</span> 소리로 시작하는 것은?</div>`,opts:shuffle(o).map(x=>({w:x,e:pic(x)})),listen:1,sayFirst:1}}
  const ab='abcdefghijklmnoprstuvwy'.split('').filter(c=>c!==L);const o=shuffle([L,...shuffle(ab).slice(0,ST>=2?3:2)]);
  return {w,answer:L,say:w,show:`<span class="en">${esc(w)}</span> ${pic(w)}`,lead:`<div class="qq">첫 글자는 무엇일까요?</div><div class="qbig sm">${pic(w)}</div>`,opts:o.map(x=>({w:x,e:'',label:1})),listen:1}}
 if(t==='rhyme'){const fam=shuffle(RHYME.map(f=>f.filter(x=>WD[x])).filter(f=>f.length>=2))[0];const [a,b]=shuffle(fam);
  const o=[b];for(const f of shuffle(RHYME.filter(f=>f!==fam&&!f.includes(a)))){const x=f.find(y=>WD[y]);if(x&&o.length<(ST>=2?4:3)&&pic(x)!==pic(b))o.push(x)}
  return {w:b,answer:b,say:a+'... '+b,show:`<span class="en">${esc(a)} · ${esc(b)}</span> ${pic(b)}`,
   lead:`<div class="qq"><span class="en">${esc(a)}</span> ${pic(a)} 와 소리가 비슷한 것은?</div>`,opts:shuffle(o).map(x=>({w:x,e:easy?pic(x):'',label:!easy||0})),sayA:a}}
 if(t==='opposite'){const pr=shuffle(OPP)[0],[a,b]=Math.random()<.5?pr:[pr[1],pr[0]];
  const o=[b];for(const p of shuffle(OPP.filter(p=>p!==pr)))if(o.length<(ST>=2?4:3))o.push(p[Math.random()*2|0]);
  return {w:b,answer:b,say:a+', '+b,show:`<span class="en">${esc(a)} ↔ ${esc(b)}</span> ${pic(b)}`,lead:`<div class="qq"><span class="en">${esc(a)}</span> ${pic(a)} 의 반대는?</div>`,opts:shuffle(o).map(x=>({w:x,e:easy?pic(x):'',label:1})),sayA:a}}
 if(t==='count'){const n=2+(Math.random()*(easy&&ST<2?4:8)|0),it=COUNTI.filter(known)[Math.random()*COUNTI.filter(known).length|0];const w=NUMW[n];
  const o=[n];while(o.length<(ST>=2?4:3)){const k=Math.max(1,Math.min(10,n+(Math.random()<.5?-1:1)*(1+(Math.random()*2|0))));if(!o.includes(k))o.push(k)}
  const q=`How many ${it}s?`;return {w,answer:w,say:q,show:`<span class="en">${esc(w)}</span> (${n})`,
   lead:`<div class="qq"><span class="en">${esc(q)}</span></div><div class="qcount">${Array(n).fill(pic(it)).join(' ')}</div>`,opts:shuffle(o).map(k=>({w:NUMW[k],e:easy&&ST<3?String(k):'',label:1})),listen:1}}
 if(t==='place'){const pl=Object.keys(PLACE)[Math.random()*3|0],an=pickW(x=>['cat','dog','pig','fox','duck','hen','frog','bug','crab'].includes(x));
  const line=`The ${an} is ${pl} the box.`,sc=k=>`<span class="pscene p-${k}"><span class="pa">${pic(an)}</span><span class="pb">📦</span></span>`;
  if(easy)return {w:pl,answer:pl,say:line,show:`<span class="en">${esc(line)}</span>`,lead:`<div class="qq">문장을 듣고 그림을 골라요</div>`,opts:shuffle(Object.keys(PLACE)).map(k=>({w:k,e:sc(k),raw:1})),listen:1};
  return {w:pl,answer:pl,say:line,show:`<span class="en">${esc(line)}</span>`,lead:`<div class="qq"><span class="en">The ${esc(an)} is ___ the box.</span></div><div class="qbig sm">${sc(pl)}</div>`,opts:shuffle(Object.keys(PLACE)).map(k=>({w:k,e:'',label:1}))}}
 if(t==='blank'){const w=pickW(x=>WD[x]&&x.length>=3&&x.length<=5),i=1+(Math.random()*(w.length-1)|0),L=w[i];
  const ab='abcdefghijklmnoprstuvwy'.split('').filter(c=>!w.includes(c));const o=shuffle([L,...shuffle(ab).slice(0,(easy?1:2)+(ST>=2?1:0))]);
  const shown=w.split('').map((c,k)=>k===i?'_':c).join(' ');
  return {w,answer:L,say:w,show:`<span class="en">${esc(w)}</span> ${pic(w)}`,lead:`<div class="qq">빈 글자를 채워요</div><div class="qbig sm">${pic(w)}</div><div class="qq en" style="font-size:34px;letter-spacing:4px">${esc(shown)}</div>`,opts:o.map(x=>({w:x,e:'',label:1})),listen:1}}
 return null}
/* 🧩 낱말 조각 판(7탄 문장 만들기, 8탄에서 여러 곳이 같이 써요): 문장을 듣고 낱말 조각을 차례로 눌러요. 틀린 조각은 흔들리고 다시 고르면 돼요(실패 없음).
   두 번 틀리면 다음 조각이 반짝여요. cfg: line 문장, e 그림(없으면 안 보여요), audio 'auto'(바로 읽어 줌)·'btn'(버튼만)·'hint'(누르면 도움 받은 걸로)·'none', lead 위 글, tail 아래 글 */
function buildUI(el,cfg,done){const toks=String(cfg.line).split(' ');let i=0,miss=0,tot=0,help=false,fin=false;const chips=shuffle(toks.map((t,k)=>({t,k})));
 const draw=()=>{el.innerHTML=(cfg.lead||'')+(cfg.e?`<div class="qbig sm">${cfg.e}</div>`:'')+(cfg.audio==='none'?'':`<button class="qsay" type="button">${cfg.audio==='hint'?'💡 들어 보기':SPK+' 다시 듣기'}</button>`)+
  `<div class="bline en">${toks.map((t,k)=>`<span class="bw${k<i?' on':''}">${k<i?esc(t):'＿'}</span>`).join(' ')}</div>
  <div class="qopts bchips">${chips.map((c,j)=>c.k<i?'':`<button type="button" class="qo word en bchip${miss>=2&&toks[c.k]===toks[i]?' bhint':''}" data-j="${j}">${esc(c.t)}</button>`).join('')}</div>`+(cfg.tail||'');
  const sb=el.querySelector('.qsay');if(sb)sb.addEventListener('click',()=>{if(cfg.audio==='hint')help=true;speak(cfg.line)});
  el.querySelectorAll('.bchip').forEach(b=>b.addEventListener('click',()=>{if(fin)return;const c=chips[+b.dataset.j];
   if(toks[c.k]===toks[i]){if(c.k!==i){const o=chips.find(x=>x.k===i);o.k=c.k;c.k=i}i++;miss=0;try{sfxHop()}catch(e){}
    if(i>=toks.length){fin=true;draw();done(true,{help,miss:tot})}else draw()}
   else{miss++;tot++;if(miss>=2)help=true;b.classList.add('wrong');setTimeout(()=>{if(!fin)draw()},420)}}))};
 draw();if(cfg.audio==='auto')setTimeout(()=>speak(cfg.line),250);
 if(TESTQ)window.__build=()=>toks[i];
 return {stop(){fin=true}}}
function build(box,head,level,finish){const easy=level==='easy';
 const L=BUILD.filter(([s,w])=>known(w)&&s.split(' ').length<=(easy?(ST>=3?5:4):7));const [line,w]=L[Math.random()*L.length|0];
 buildUI(box,{line,e:pic(w),audio:'auto',lead:head+'<div class="qq">잘 듣고 문장을 만들어요</div>',tail:'<div class="qres"></div>'},()=>finish(true,{word:w}));
 if(TESTQ)window.__qw=w;
 return {w,line}}
/* 📝 문장 틀(8탄): 처음엔 빈칸 낱말 하나만 고르고, 익숙해지면 문장 전체를 배열해요. 소리·그림 도움이 단계마다 줄어요 */
function frameQ(box,head,level,finish){const pool=FRAMES.map((f,i)=>[f,i]).filter(([f])=>f[2]<=ST&&f[1].some(known));
 const low=pool.filter(([,i])=>frStage(i)<3),src=low.length&&Math.random()<.7?low:pool,[F,fi]=src[Math.random()*src.length|0];
 const ws=F[1].filter(known),w=pickFrom(ws),line=F[0].replace('{w}',w),st=frStage(fi);
 const tag=`<div class="frst">⭐ ${FRSN[st]}</div>`;
 if(TESTQ){window.__qw=w;window.__qa=w;window.__frame={fi,st,line}}
 if(st===0){const o=shuffle([w,...shuffle(ws.filter(x=>x!==w&&pic(x)!==pic(w))).slice(0,ST>=2?3:2)]);
  box.innerHTML=head+tag+`<div class="qq">문장을 듣고 빈칸 낱말을 골라요</div><div class="qq en frline">${esc(F[0].replace('{w}','＿＿'))}</div><button class="qsay" type="button">${SPK} 다시 듣기</button><div class="qopts">${o.map(x=>`<button type="button" class="qo pic" data-w="${esc(x)}"><span class="emo">${pic(x)}</span><span class="en qlab">${esc(x)}</span></button>`).join('')}</div><div class="qres"></div>`;
  box.querySelector('.qsay').addEventListener('click',()=>speak(line));setTimeout(()=>speak(line),250);let wr=0;
  box.querySelectorAll('.qo').forEach(b=>b.addEventListener('click',()=>{const ok=b.dataset.w===w;if(ok){b.classList.add('right');if(!wr)frBump(fi);finish(true,{word:w})}else{wr++;b.classList.add('wrong');b.disabled=true;speak(line)}}));
  return {w,line}}
 buildUI(box,{line,e:st===2?'':pic(w),audio:st===3?'hint':'auto',lead:head+tag+`<div class="qq">${st===2?'잘 듣고 문장을 만들어요':st===3?'그림을 보고 문장을 만들어요':'잘 듣고 그림을 보며 문장을 만들어요'}</div>`,tail:'<div class="qres"></div>'},(ok,o)=>{if(!o.help)frBump(fi);finish(true,{word:w})});
 return {w,line}}
/* 짝 맞추기: 그림 카드와 단어 카드를 뒤집어 짝을 찾아요. 다 찾으면 끝(틀려도 다시 뒤집으면 돼요) */
function memory(box,head,level,finish){const n=(level==='easy'?3:5)+(ST>=2?1:0);const ws=shuffle(LIST.filter(w=>WD[w])).filter((w,i,a)=>a.findIndex(x=>pic(x)===pic(w))===i).slice(0,n);
 const cards=shuffle(ws.flatMap(w=>[{k:w,t:'p'},{k:w,t:'w'}]));let open=[],got=[],busy=false,fin=false;
 box.innerHTML=head+`<div class="qq">그림과 단어 짝을 찾아요</div><div class="mgrid">${cards.map((c,i)=>`<button type="button" class="mcard" data-i="${i}" data-k="${esc(c.k)}"><span class="mf">?</span></button>`).join('')}</div><div class="qres"></div>`;
 const btns=[...box.querySelectorAll('.mcard')];
 const face=(i,on)=>{const c=cards[i],b=btns[i];b.classList.toggle('up',on);b.innerHTML=on?(c.t==='p'?`<span class="emo">${pic(c.k)}</span>`:`<span class="en">${esc(c.k)}</span>`):'<span class="mf">?</span>'};
 btns.forEach((b,i)=>b.addEventListener('click',()=>{if(fin||busy||got.includes(i)||open.includes(i))return;face(i,true);open.push(i);if(cards[i].t==='w')speak(cards[i].k);
  if(open.length<2)return;const [a,c]=open;
  if(cards[a].k===cards[c].k&&cards[a].t!==cards[c].t){got.push(a,c);btns[a].classList.add('right');btns[c].classList.add('right');open=[];try{sfxHop()}catch(e){}
   if(got.length===cards.length){fin=true;finish(true,{silent:true,ms:1200,word:cards[a].k});const r=box.querySelector('.qres');if(r)r.innerHTML='<b class="good">다 찾았어요! ⭐</b>';try{chime(false)}catch(e){}}}
  else{busy=true;setTimeout(()=>{face(a,false);face(c,false);open=[];busy=false},800)}}));
 if(TESTQ)window.__mem=()=>cards.map(c=>c.k);
 return ws}

/* 문제 하나: Promise<{ok,word}> */
function ask(level,title,opt){
 opt=opt||{};
 return new Promise(res=>{
  const box=document.getElementById('quiz');let done=false;
  const ty=opt.type;ST=Math.max(1,Math.min(3,opt.st|0||1));
  const cq=ty==='need'?careQ(level,NEEDS[opt.need]?opt.need:'hungry'):null;
  let w=cq?(cq.mode==='feel'||cq.mode==='spellNeed'?cq.need:cq.item):ty==='lock'?opt.seq[0][0]:ty==='note'?'':ty==='fish'?String(opt.c||'fish'):ty==='weather'?(WEATHER[opt.w]?opt.w:'rain'):ty==='stones'?chooseWord({len:level==='easy'?[3,3]:[4,5]}):chooseWord(opt);
  if(TESTQ)window.__qw=w;
  const pickNeed=false,answer=w;if(TESTQ){window.__qa=answer;window.__qm=cq&&cq.mode}
  const sayLine=ty==='weather'&&level==='easy'?WEATHER[w][0]:cq?(cq.mode==='give'||cq.mode==='feel'||cq.mode==='spellNeed'?`I'm ${cq.need}!`:`I want ${aWord(cq.item)}!`):w;
  /* o.silent: 맞힌/틀린 글을 따로 안 씀, o.ms: 닫히기까지 시간 */
  /* ✖ 그만하기: 어느 문제든 보상 없이 닫고, 다시 눌러서 또 할 수 있어요 */
  const qx=document.getElementById('qX');let xAns=null,xSay=null,xShow=null;
  const finish=(ok,o)=>{if(done)return;done=true;closeFn=null;o=o||{};if(qx)qx.hidden=true;
   if(!o.silent){if(ok){try{chime(false)}catch(e){}if(miss[w]){miss[w]--}}else{miss[w]=(miss[w]||0)+1}
    speak(xSay||(cq&&cq.mode==='give'?answer:sayLine));
    const r=box.querySelector('.qres');if(r)r.innerHTML=ok?`<b class="good">맞았어요! ⭐</b>${xShow&&ok?' '+xShow:''}${o.extra||''}`:xShow?`<b class="bad">정답은 ${xShow}</b>`:`<b class="bad">정답은 <span class="en">${esc(answer)}</span> ${pic(answer)}</b>`}
   setTimeout(()=>{box.hidden=true;box.className='quiz';box.innerHTML='';res({ok,word:w,cancel:!!o.cancel,again:!!o.again})},o.ms!=null?o.ms:ok?900:1900)};
  closeFn=m=>{if(done)return;if(m){const r=box.querySelector('.qres');if(r)r.innerHTML=`<b class="good">${esc(m)}</b>`}finish(false,{silent:true,ms:m?1400:0})};
  box.className='quiz';box.hidden=false;
  if(qx){qx.hidden=false;qx.onclick=e=>{e.stopPropagation();if(!done)finish(false,{silent:true,ms:0,cancel:true})}}
  const head=`<div class="qt">${esc(title)}</div>`;
  const pickBtns=(opts,label)=>`<div class="qopts">${opts.map(o=>`<button type="button" class="qo pic" data-w="${esc(o.w)}"><span class="emo">${o.e}</span>${label?`<span class="en qlab">${esc(o.w)}</span>`:''}</button>`).join('')}</div><div class="qres"></div>`;
  const wirePick=()=>box.querySelectorAll('.qo').forEach(b=>b.addEventListener('click',()=>{if(done)return;const ok=b.dataset.w===answer;b.classList.add(ok?'right':'wrong');if(!ok){const r=box.querySelector(`.qo[data-w="${CSS.escape(answer)}"]`);if(r)r.classList.add('right')}finish(ok)}));
  const sayBtn=`<button class="qsay" type="button">${SPK} 다시 듣기</button>`;
  /* 3탄 새 문제: 정해진 단어가 없는 보통 문제의 약 40% */
  const xt=!ty&&!opt.word&&!opt.pool&&!opt.len&&!opt.line&&!cq?(opt.x||(Math.random()<(TESTQ?XQ:.4)?pickX():'')):'';
  if(xt==='frame'){const B=frameQ(box,head,level,(ok,o)=>finish(ok,{...o}));w=B.w;xSay=B.line;xShow=`<span class="en">${esc(B.line)}</span>`;if(TESTQ)window.__qx='frame';return}
  if(xt==='build'){const B=build(box,head,level,(ok,o)=>finish(ok,{...o,silent:false}));w=B.w;xSay=B.line;xShow=`<span class="en">${esc(B.line)}</span>`;if(TESTQ)window.__qx='build';return}
  if(xt==='memory'){const ws=memory(box,head,level,(ok,o)=>{w=o&&o.word||ws[0];finish(ok,o)});w=ws[0];if(TESTQ){window.__qw=w;window.__qx='memory'}return}
  const X=xt?makeX(xt,level):null;
  if(X){w=X.w;xAns=X.answer;xSay=X.say;xShow=X.show;if(TESTQ){window.__qw=w;window.__qa=X.answer;window.__qx=xt}
   box.innerHTML=head+X.lead+(X.listen||X.sayA?sayBtn:'')+`<div class="qopts">${X.opts.map(o=>`<button type="button" class="qo${o.label&&!o.e?' word en':' pic'}" data-w="${esc(o.w)}">${o.raw?o.e:o.e?`<span class="emo">${o.e}</span>`:''}${o.label&&o.e?`<span class="en qlab">${esc(o.w)}</span>`:o.label?esc(o.w):''}</button>`).join('')}</div><div class="qres"></div>`;
   box.querySelectorAll('.qo').forEach(b=>b.addEventListener('click',()=>{if(done)return;const ok=b.dataset.w===X.answer;b.classList.add(ok?'right':'wrong');if(!ok){const r=box.querySelector(`.qo[data-w="${CSS.escape(X.answer)}"]`);if(r)r.classList.add('right')}finish(ok)}));
   const sb=box.querySelector('.qsay');if(sb)sb.addEventListener('click',()=>speak(X.sayA&&!X.listen?X.sayA:X.say));
   if(X.listen)setTimeout(()=>speak(X.say),250);else if(X.sayA)setTimeout(()=>speak(X.sayA),250);
   return}
  /* 8탄: 놀이 중 배열(만들기·마법) · 💡 전선 잇기 · 🎤 마법 주문 · 📮 부탁 쪽지 */
  if(opt.line&&!ty){w=known(opt.w)?opt.w:w;xSay=String(opt.line);xShow=`<span class="en">${esc(xSay)}</span>`;if(TESTQ){window.__qx='line';window.__qw=w}
   buildUI(box,{line:xSay,e:opt.e?esc(opt.e):pic(w),audio:'auto',lead:head+`<div class="qq">${esc(opt.lead||'문장을 만들면 이루어져요!')}</div>`,tail:'<div class="qres"></div>'},()=>finish(true,{word:w}));return}
  if(ty==='wire'){wire(box,head,opt,level,(ok,o)=>{w=o&&o.word||w;finish(ok,o)});return}
  if(ty==='spell'){spell(box,head,opt,level,(ok,o)=>{const S=SP(o&&o.word);w=S[0];xSay=o&&o.line||S[2];xShow=`<span class="en">${esc(xSay)}</span> ${S[1]}`;finish(ok,o)},()=>done);return}
  if(ty==='igtell'){igTell(box,head,opt,level);return}
  if(ty==='igdo'){igDo(box,head,opt,level,(ok,o)=>{w=o&&o.word||w;xSay=String(opt.line||'');xShow=`<span class="en">${esc(xSay)}</span>`;finish(ok,o)});return}
  if(ty==='half'){half(box,head,w,opt,level,finish);return}
  if(ty==='stones'){stones(box,head,w,level,finish);return}
  if(ty==='lock'){lock(box,head,opt,level,finish);return}
  if(ty==='note'){note(box,head,opt,level,finish);return}
  if(ty==='fish'){fish(box,head,opt,finish);return}
  const pet=esc(opt.pet||'🐣');
  if(cq&&cq.mode==='give'){
   /* "I'm hungry!" 를 듣고 맞는 것을 골라 줘요(물건은 매번 달라요) */
   box.innerHTML=head+`<div class="qq">${pet} <span class="en">${esc(sayLine)}</span> ${pic(cq.need)}<br><span class="ko">무엇을 줄까요?</span></div>`+sayBtn+
    pickBtns(shuffle([w,...cq.distract(3)]).map(o=>({w:o,e:pic(o)})),true);
   wirePick();setTimeout(()=>speak(sayLine),250)}
  else if(cq&&cq.mode==='want'){
   /* "I want an apple!" 을 듣고 그림을 골라요 */
   box.innerHTML=head+`<div class="qq">${pet} 무엇을 달라고 할까요? 잘 듣고 골라요</div>`+sayBtn+
    pickBtns(shuffle([w,...cq.distract(3)]).map(o=>({w:o,e:pic(o)})),false);
   wirePick();setTimeout(()=>speak(sayLine),250)}
  else if(cq&&cq.mode==='feel'){
   /* 얼굴을 보고 기분 단어를 골라요 */
   box.innerHTML=head+`<div class="qq">${pet} <span class="en">I'm ___!</span><br><span class="ko">${esc(NEEDKO[cq.need])} 영어로 뭘까요?</span></div><div class="qbig sm">${pic(cq.need)}</div>`+
    pickBtns(shuffle([w,...cq.other(2)]).map(o=>({w:o,e:''})),true);
   wirePick()}
  else if(ty==='weather'&&level==='easy'){
   box.innerHTML=head+`<div class="qq"><span class="en">${esc(sayLine)}</span><br><span class="ko">맞는 날씨 그림을 골라요</span></div>`+sayBtn+
    pickBtns(shuffle(Object.keys(WEATHER).map(k=>({w:k,e:WEATHER[k][1]}))),false);
   wirePick();setTimeout(()=>speak(sayLine),250)}
  else if(level==='easy'){
   const listen=Math.random()<.7;const opts=shuffle([w,...others(w,ST>=2?3:2)]);
   if(listen){
    box.innerHTML=head+`<div class="qq">잘 듣고 그림을 골라요</div>`+sayBtn+pickBtns(opts.map(o=>({w:o,e:pic(o)})),false);
    setTimeout(()=>speak(w),250)}
   else{
    box.innerHTML=head+`<div class="qq">이 그림은 영어로?</div><div class="qbig">${pic(w)}</div>
     <div class="qopts">${opts.map(o=>`<button type="button" class="qo word en" data-w="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="qres"></div>`}
   wirePick();
  }else{
   /* 철자 문제(3탄 이후 쉽게): 처음 보는 단어는 먼저 보여 주고, 글자를 하나씩 바로 확인해요. 틀려도 실패 없이 다시! 익숙해질수록 도움이 줄어요(spell 기록) */
   const mst=spellM(w);
   const audioOnly=mst>=2&&(!ty&&Math.random()<.4||cq&&cq.mode==='listenItem');
   const lead=cq&&cq.mode==='spellNeed'?`<div class="qq">${pet} <span class="en">I'm ___!</span> <span class="ko">(${esc(ko(w))})</span></div><div class="qbig sm">${pic(w)}</div>`
    :cq&&cq.mode==='spellItem'?`<div class="qq">${pet} <span class="en">I'm ${esc(cq.need)}! Give me ___</span> <span class="ko">(${esc(ko(w))})</span></div><div class="qbig sm">${pic(w)}</div>`
    :cq?`<div class="qq">${pet} 무엇을 달라고 할까요? 잘 듣고 철자를 써요</div>`+sayBtn
    :ty==='weather'?`<div class="qq">날씨 단어 <span class="ko">(${esc(ko(w))})</span></div><div class="qbig sm">${pic(w)}</div>`
    :audioOnly?`<div class="qq">잘 듣고 철자를 써요</div>`+sayBtn
    :`<div class="qq">철자를 완성해요 <span class="ko">(${esc(ko(w))})</span></div><div class="qbig sm">${pic(w)}</div>`;
   box.innerHTML=head+lead+'<div class="spad"></div><div class="qres"></div>';
   if(audioOnly)setTimeout(()=>speak(w),250);
   spellPad(box.querySelector('.spad'),w,{stage:mst,isDone:()=>done,onDone:(help)=>{
    let big=box.querySelector('.qbig');if(!big){box.querySelector('.spad').insertAdjacentHTML('beforebegin',`<div class="qbig sm">${pic(w)}</div>`);big=box.querySelector('.qbig')}
    big.classList.add('wiggle');const nz=NOISE[w];finish(true,{extra:(help?' <span class="ko">다음에 또 나와요 🔁</span>':'')+(nz?` <span class="en">${esc(nz)}</span>`:''),ms:nz?1900:1300,again:help});if(help)miss[w]=(miss[w]||0)+1;if(nz)setTimeout(()=>speak(nz),900)}});
  }
  const sb=box.querySelector('.qsay');if(sb)sb.addEventListener('click',()=>speak(sayLine));
 })}

/* ✏️ 철자 판(spellPad): 처음 보는 단어(기록 0)는 👀 먼저 글자를 하나씩 보여 주고 첫 글자를 넣어 줘요. 기록 1은 짧게 보여 주기만, 2부터는 혼자.
   글자를 누르면 바로 확인: 맞으면 칸에 들어가고 글자 소리, 틀리면 타일이 흔들리고 돌아와요. 같은 칸에서 두 번 틀리면 맞는 타일이 반짝여요.
   👀 잠깐 보기(2번까지)로 언제든 단어를 다시 볼 수 있어요. 도움을 받았으면(틀림 2번 이상·잠깐 보기) 바로 '한 번 더!'(도움 없이) 쓰고 끝나요.
   기록(lulu-camp-spell): 도움 없이 쓰면 +1, 많이 틀리면 0으로 돌아가 다시 보여 줘요 */
const SPELLKEY='lulu-camp-spell';
function spellLoad(){try{const o=JSON.parse(localStorage.getItem(SPELLKEY)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return {}}}
function spellM(w){return Math.max(0,Math.min(3,spellLoad()[w]|0))}
function spellSet(w,n){try{const o=spellLoad();o[w]=Math.max(0,Math.min(3,n));localStorage.setItem(SPELLKEY,JSON.stringify(o))}catch(e){}}
function spellPad(el,w,o){const st=o.stage|0,L=w.split('');let round=1,help=false,peeks=0,mist=0;
 const run=()=>{const ab='abcdefghijklmnopqrstuvwxyz'.split('').filter(c=>!w.includes(c));
  const give=round===1&&st===0&&!o.noPeek&&w.length>=3?1:0;
  const tiles=shuffle([...L.slice(give),...shuffle(ab).slice(0,st===0&&round===1?1:2)]);let i=give,wrongHere=0,peekT=0;
  el.innerHTML=(round>1?`<div class="qq again">🔁 한 번 더! 이번엔 혼자 써 봐요</div>`:'')+
   `<div class="slots">${L.map((c,k)=>`<span class="sl${k<give?' on given':''}">${k<give?esc(c):''}</span>`).join('')}</div>
   <div class="tiles">${tiles.map((c,k)=>`<button type="button" class="tile en" data-i="${k}">${c}</button>`).join('')}</div>
   <div class="row qtools"><button type="button" class="qb qpeek">👀 잠깐 보기</button></div>`;
  const slots=[...el.querySelectorAll('.sl')],tb=[...el.querySelectorAll('.tile')],pb=el.querySelector('.qpeek');
  const show=(ms,slow)=>{clearTimeout(peekT);slots.forEach((s,k)=>{if(k>=i){s.textContent=L[k];s.classList.add('peek')}});
   if(slow)L.forEach((c,k)=>setTimeout(()=>{if(slots[k]&&slots[k].classList.contains('peek'))slots[k].classList.add('lit')},k*350));
   peekT=setTimeout(hide,ms)};
  const hide=()=>{clearTimeout(peekT);slots.forEach((s,k)=>{s.classList.remove('peek','lit');if(k>=i)s.textContent=''})};
  const glow=()=>{tb.forEach(b=>b.classList.remove('glow'));const b=tb.find(b=>!b.disabled&&b.textContent===L[i]);if(b)b.classList.add('glow')};
  tb.forEach(b=>b.addEventListener('click',()=>{if(o.isDone()||b.disabled||i>=L.length)return;hide();
   if(b.textContent===L[i]){b.disabled=true;b.classList.remove('glow');slots[i].textContent=L[i];slots[i].classList.add('on','right');i++;wrongHere=0;
    if(i<L.length)sound(L[i-1]);else{if(TESTQ)window.__spell={round,help,mist};
     if(round===1&&help){round=2;setTimeout(()=>{if(!o.isDone())run()},900);try{speak(w)}catch(e){}return}
     spellSet(w,mist>=3?0:help||round>1?spellM(w):spellM(w)+1);o.onDone(help||round>1)}}
   else{mist++;wrongHere++;b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');const sl=slots[i];sl.classList.add('wrong');setTimeout(()=>sl.classList.remove('wrong'),400);
    if(wrongHere>=2){if(round===1)help=true;glow()}else if(mist>=2&&round===1)help=true}}));
  pb.addEventListener('click',()=>{if(o.isDone())return;peeks++;if(round===1)help=true;show(1600,false);if(peeks>=2||round>1)pb.disabled=true});
  if(round>1)pb.disabled=true;
  if(round===1&&!o.noPeek&&st<=1){show(st===0?Math.max(1800,L.length*350+900):1500,st===0);if(st===0)setTimeout(()=>{try{speak(w)}catch(e){}},L.length*350+200)}};
 run()}
/* 🧩 반쪽 단어(둘이): 한 명은 그림만, 한 명은 글자만 봐요. 그림 쪽이 영어로 말해 주면 글자 쪽이 완성해요.
   그림 쪽 창은 친구가 끝내면 방을 만든 쪽이 닫아요(close). 혼자 할 때는 보통 철자 문제로 나와요 */
function half(box,head,w,opt,level,finish){
 if(opt.side==='pic'){box.innerHTML=head+`<div class="qq">🧩 이 그림을 친구에게 영어로 말해 줘요</div><div class="qbig">${pic(w)}</div><button class="qsay" type="button">${SPK} 몰래 들어 보기</button><div class="qq"><span class="ko">친구가 글자를 다 맞히면 같이 끝나요</span></div><div class="qres"></div>`;
  box.querySelector('.qsay').addEventListener('click',()=>speak(w));return}
 if(level==='easy'){const o=shuffle([w,...others(w,2)]);
  box.innerHTML=head+`<div class="qq">🧩 친구가 말해 주는 단어를 골라요</div><div class="qopts">${o.map(x=>`<button type="button" class="qo word en" data-w="${esc(x)}">${esc(x)}</button>`).join('')}</div><div class="qres"></div>`;
  box.querySelectorAll('.qo').forEach(b=>b.addEventListener('click',()=>{const ok=b.dataset.w===w;b.classList.add(ok?'right':'wrong');finish(ok)}));return}
 box.innerHTML=head+`<div class="qq">🧩 친구가 말해 주는 단어를 써요 <span class="ko">(그림은 친구만 봐요)</span></div><div class="spad"></div><div class="qres"></div>`;
 let fin=false;spellPad(box.querySelector('.spad'),w,{stage:2,noPeek:1,isDone:()=>fin,onDone:help=>{fin=true;finish(true,{again:help});if(help)miss[w]=(miss[w]||0)+1}})}
/* 징검다리: 단어의 글자를 차례로 밟아 건너요. 틀리면 풍덩! 하고 그 돌(체크포인트)에서 다시. 실패는 없어요 */
function stones(box,head,w,level,finish){
 let i=0;
 const ab='abcdefghijklmnopqrstuvwxyz'.split('');
 const draw=msg=>{
  const row=i<w.length?shuffle([w[i],...shuffle(ab.filter(c=>c!==w[i])).slice(0,level==='easy'?1:2)]):[];
  box.innerHTML=head+(level==='easy'?`<div class="qq">글자 돌을 밟아 <span class="en">${esc(w)}</span> 을 만들어요</div><div class="qbig sm">${pic(w)}</div>`
   :`<div class="qq">잘 듣고 글자 돌을 밟아요</div><button class="qsay" type="button">${SPK} 다시 듣기</button>`)+
   `<div class="river"><div class="sdone en">${w.split('').map((c,k)=>`<span class="st${k<i?' on':''}">${k<i?esc(c):'·'}</span>`).join('')}</div>
    <div class="qopts">${row.map(c=>`<button type="button" class="stone en" data-c="${c}">${c}</button>`).join('')}</div>
    <div class="sme">${msg||'🧒'}</div></div><div class="qres"></div>`;
  const sb=box.querySelector('.qsay');if(sb)sb.addEventListener('click',()=>speak(w));
  box.querySelectorAll('.stone').forEach(b=>b.addEventListener('click',()=>{if(i>=w.length)return;
   if(b.dataset.c===w[i]){i++;try{sfxHop()}catch(e){}if(i>=w.length){draw('🧒 🎉 건넜어요!');finish(true)}else draw('🧒')}
   else{b.classList.add('wrong');b.disabled=true;setTimeout(()=>{if(i<w.length)draw('💦 풍덩! 다시 해 봐요')},450)}}))};
 draw();if(TESTQ)window.__stone=()=>w[i];if(level!=='easy')setTimeout(()=>speak(w),250);
}
/* 글자 소리(파닉스): 글자 이름 대신 소리. 미리 녹음한 소리가 없어서 기기 음성으로 비슷하게 내요 */
const PHON={a:'ah',b:'buh',c:'kuh',d:'duh',e:'eh',f:'fff',g:'guh',h:'huh',i:'ih',j:'juh',k:'kuh',l:'lll',m:'mmm',n:'nnn',o:'aw',p:'puh',q:'kwuh',r:'rrr',s:'sss',t:'tuh',u:'uh',v:'vvv',w:'wuh',x:'ks',y:'yuh',z:'zzz'};
function sound(c){if(TESTQ)window.__snd=(window.__snd||[]).concat(c);try{hush();say(PHON[c]||c,'nar',.9)}catch(e){}}
const NOISE={cat:'Meow!',dog:'Woof!',pig:'Oink!',cow:'Moo!',duck:'Quack!',hen:'Cluck!',sheep:'Baa!',goat:'Maa!',frog:'Ribbit!',bee:'Buzz!',lion:'Roar!',bird:'Tweet!',owl:'Hoot!',horse:'Neigh!',snake:'Hiss!',tiger:'Roar!',monkey:'Ooh ooh!',bus:'Beep beep!',car:'Vroom!',van:'Beep!',bell:'Ding dong!',drum:'Boom boom!',ship:'Toot toot!',boat:'Splash!',fox:'Yip!',whale:'Splash!'};
/* 지금 열린 문제를 닫아요(방을 만든 쪽이 정함: 마법 쪽지 등). m 이 있으면 잠깐 보여 주고 닫아요 */
let closeFn=null;function close(m){if(closeFn)closeFn(m)}
const shape=(c,s)=>`<span class="mshape" style="color:${CAMPD.MCOL[c]}">${CAMPD.MSH[s]}</span>`;
/* 마법 상자 자물쇠: 쪽지대로 색깔 모양을 차례로 눌러요. 틀리면 처음부터, 시간 제한 없음 */
function lock(box,head,opt,level,finish){const seq=opt.seq,line=CAMPD.mbLine(seq);let i=0;
 const draw=msg=>{box.innerHTML=head+(opt.solo?`<div class="qq"><span class="en">${esc(line)}</span></div><button class="qsay" type="button">${SPK} 다시 듣기</button>`
   :`<div class="qq">🔮 친구가 쪽지를 읽어 줘요<br><span class="ko">잘 듣고 차례로 눌러요</span></div>`)+
  `<div class="mprog">${seq.map((_,k)=>k<i?'🔓':'🔒').join(' ')}</div><div class="qopts">${opt.opts.map(([c,s])=>`<button type="button" class="qo mbk" data-c="${c}" data-s="${s}">${shape(c,s)}</button>`).join('')}</div><div class="qres">${msg||''}</div>`;
  const sb=box.querySelector('.qsay');if(sb)sb.addEventListener('click',()=>speak(line));
  box.querySelectorAll('.mbk').forEach(b=>b.addEventListener('click',()=>{if(done())return;const [c,s]=seq[i];speak(b.dataset.c+' '+b.dataset.s);
   if(b.dataset.c===c&&b.dataset.s===s){i++;try{sfxHop()}catch(e){}if(i>=seq.length){draw('<b class="good">🔮 열렸어요! 🎉</b>');finish(true,{silent:true,ms:1300})}else draw('<b class="good">좋아요! 다음 ▶</b>')}
   else{i=0;draw('<b class="bad">다시 처음부터 해 봐요 🔄</b>')}}))};
 let fin=false;const done=()=>fin;const f0=finish;finish=(ok,o)=>{fin=true;f0(ok,o)};
 if(TESTQ)window.__lock=()=>seq[i];draw();if(opt.solo)setTimeout(()=>speak(line),300)}
/* 마법 쪽지: 친구에게 소리 내 읽어 줘요. 쉬움은 그림도 같이 */
function note(box,head,opt,level,finish){const line=CAMPD.mbLine(opt.seq);
 box.innerHTML=head+`<div class="mnote"><div class="en">${esc(line)}</div>${level==='easy'?`<div class="npics">${opt.seq.map(([c,s])=>shape(c,s)).join(' ➜ ')}</div>`:''}</div>
  <button class="qsay" type="button">${SPK} 들어 보기</button><div class="qq">📢 친구에게 소리 내 읽어 줘요!</div><div class="qres"></div>`;
 box.querySelector('.qsay').addEventListener('click',()=>speak(line))}
/* 낚시: 찌가 흔들릴 때 '지금!' */
function fish(box,head,opt,finish){const c=CAMPD.CR(opt.c)||CAMPD.CRIT[0];let bite=false,fin=false,tm=0;
 box.innerHTML=head+`<div class="pond"><span class="bob">🎣</span></div><div class="qq">찌가 흔들리면 <b>지금!</b> 을 눌러요</div><button type="button" class="btn mint qnow">지금!</button><div class="qres"></div>`;
 const f0=finish;finish=(ok,o)=>{fin=true;clearTimeout(tm);f0(ok,o)};
 const bob=box.querySelector('.bob'),r=box.querySelector('.qres');
 const gone=()=>fin||!box.contains(bob);
 const wait=()=>{bite=false;bob.classList.remove('bite');tm=setTimeout(()=>{if(gone())return;bite=true;bob.classList.add('bite');try{sfxHop()}catch(e){}
  tm=setTimeout(()=>{if(gone()||!bite)return;r.textContent='앗, 놓쳤어요! 다시 기다려요';wait()},1400)},1300+Math.random()*2200)};
 box.querySelector('.qnow').addEventListener('click',()=>{if(gone())return;if(!bite){r.textContent='아직이에요! 찌가 흔들릴 때 눌러요';return}
  clearTimeout(tm);box.querySelector('.pond').innerHTML=`<span class="catch">${c[1]}</span>`;box.querySelector('.qnow').remove();box.querySelector('.qq').innerHTML=`<span class="en">${esc(c[0])}!</span>`;
  r.innerHTML=`<b class="good en">${esc(c[3])}</b>`;speak(c[3]);finish(true,{silent:true,ms:2300})});
 if(TESTQ)window.__bite=()=>bite;wait()}
/* ===== 8탄 (docs/CAMP.md 31장) ===== */
/* 💡 전선 잇기: 왼쪽 색 전선을 누르고 오른쪽 영어 색 이름을 눌러 이어요. 다 이으면 불이 들어와요(틀려도 다시) */
const WCOL=[['red','#ff5a5a'],['blue','#4d8bff'],['green','#3cc46a'],['yellow','#ffd23a'],['pink','#ff8fc8'],['gray','#9a9aa8'],['black','#3a3a48'],['white','#f4f4f8']];
function wire(box,head,opt,level,finish){const n=Math.max(2,Math.min(WCOL.length,opt.n|0||3)),cs=shuffle(WCOL.filter(c=>known(c[0]))).slice(0,n),rs=shuffle(cs);let sel=-1,got=[],fin=false;
 const draw=msg=>{box.innerHTML=head+`<div class="qq">💡 전선을 같은 색 영어 이름에 이어요</div><div class="wires"><div class="wl">${cs.map((c,i)=>`<button type="button" class="wplug${got.includes(c[0])?' on':''}${sel===i?' sel':''}" data-i="${i}" style="background:${c[1]}">${got.includes(c[0])?'⚡':'🔌'}</button>`).join('')}</div>
  <div class="wr">${rs.map(c=>`<button type="button" class="qo word en wname${got.includes(c[0])?' right':''}" data-c="${c[0]}"${got.includes(c[0])?` style="border-color:${c[1]}"`:''}>${esc(c[0])}</button>`).join('')}</div></div><div class="qres">${msg||''}</div>`;
  box.querySelectorAll('.wplug').forEach(b=>b.addEventListener('click',()=>{if(fin)return;const i=+b.dataset.i;if(got.includes(cs[i][0]))return;sel=i;draw()}));
  box.querySelectorAll('.wname').forEach(b=>b.addEventListener('click',()=>{if(fin)return;const c=b.dataset.c;speak(c);if(got.includes(c))return;if(sel<0){draw('<b class="bad">왼쪽 🔌 전선을 먼저 눌러요</b>');return}
   if(cs[sel][0]===c){got.push(c);sel=-1;try{sfxHop()}catch(e){}if(got.length===cs.length){fin=true;draw('<b class="good">💡 불이 들어왔어요! ⭐</b>');finish(true,{silent:true,ms:1300,word:c})}else draw()}
   else{b.classList.add('wrong');setTimeout(()=>{if(!fin)draw()},420)}}))};
 draw();if(TESTQ)window.__wire=()=>({cs:cs.map(c=>c[0]),got:[...got],sel})}
/* 🎤 마법 주문: 주문을 고르고 소리 내 말해요(크롬 음성 인식, 목소리가 구글로 가요). 마이크를 안 쓰거나 두 번 안 들리면 낱말 조각으로 주문 문장을 만들어요 */
const SPELLS=[['fire','🔥','Fire!','Fire, go!'],['ice','🧊','Ice!','Ice, freeze!'],['light','💡','Light!','Light, shine!'],['star','⭐','Star!','Stars, fall down!']];
const SP=k=>SPELLS.find(s=>s[0]===k)||SPELLS[0];
const SAYOK={fire:['fire','fires','fired','fair','far','fiar','fine','five','fly','fiery'],ice:['ice','eyes','nice','rice','ace','ise','is','i'],light:['light','lights','lite','night','right','like','white','line','late'],star:['star','stars','start','store','stop','tar','stair','sta','starr']};
const MICKEY='lulu-camp-mic';
function micGet(){try{return localStorage.getItem(MICKEY)}catch(e){return null}}
function micSet(v){try{localStorage.setItem(MICKEY,v)}catch(e){}}
const srOK=()=>!!(window.SpeechRecognition||window.webkitSpeechRecognition);
function heard(alts,k){const ok=SAYOK[k]||[k];return alts.some(a=>String(a).toLowerCase().replace(/[^a-z ]/g,' ').split(/\s+/).some(t=>t&&ok.includes(t)))}
function listen(cb){const R=window.SpeechRecognition||window.webkitSpeechRecognition;let r,end=false;const fin=x=>{if(end)return;end=true;cb(x)};
 try{r=new R()}catch(e){fin({err:'x'});return}r.lang='en-US';r.interimResults=false;r.maxAlternatives=5;r.continuous=false;
 r.onresult=e=>{const a=[];for(const res of e.results)for(let j=0;j<res.length;j++)a.push(String(res[j].transcript||''));fin({alts:a})};
 r.onerror=e=>fin({err:e&&e.error||'x'});r.onend=()=>fin({alts:[]});
 try{r.start()}catch(e){fin({err:'x'});return}setTimeout(()=>{try{r.stop()}catch(e){}},6500)}
function spell(box,head,opt,level,finish,isDone){let k=null,tries=0;
 const pick=()=>{box.innerHTML=head+`<div class="qq">어떤 마법을 걸까요?</div><div class="qopts">${SPELLS.map(s=>`<button type="button" class="qo pic spk" data-k="${s[0]}"><span class="emo">${s[1]}</span><span class="en qlab">${esc(s[2])}</span></button>`).join('')}</div><div class="qres"></div>`;
  box.querySelectorAll('.spk').forEach(b=>b.addEventListener('click',()=>{if(isDone())return;k=b.dataset.k;if(srOK()&&micGet()==='1')mic();else bld('')}))};
 const consent=()=>{box.innerHTML=head+`<div class="qq">🎤 말로 주문 걸기</div><div class="qq ko micq">영어로 소리 내 말하면 마법이 나가요.<br>크롬 음성 인식을 써서 <b>목소리가 구글 서버로 가요.</b><br>어른과 같이 정해요. 📚 책장에서 언제든 바꿔요.</div><div class="row"><button type="button" class="btn mint" id="micY">🎤 말로 할래요</button><button type="button" class="btn alt" id="micN">🧩 낱말로 할래요</button></div><div class="qres"></div>`;
  box.querySelector('#micY').onclick=()=>{micSet('1');pick()};box.querySelector('#micN').onclick=()=>{micSet('0');pick()}};
 const bld=msg=>{const S=SP(k);buildUI(box,{line:S[3],e:S[1],audio:'auto',lead:head+(msg?`<div class="qq ko">${msg}</div>`:'')+'<div class="qq">주문 문장을 만들면 마법이 나가요</div>',tail:'<div class="qres"></div>'},()=>finish(true,{word:k,line:S[3]}))};
 const mic=()=>{const S=SP(k);box.innerHTML=head+`<div class="qbig sm">${S[1]}</div><div class="qq">🎤 크게 말해요: <span class="en mic-w">${esc(S[2])}</span></div><div class="micb">🎤</div><button type="button" class="qb micx">🧩 낱말로 할래요</button><div class="qres"></div>`;
  box.querySelector('.micx').onclick=()=>bld('');speak(S[2]);
  setTimeout(()=>{if(isDone()||!box.querySelector('.micb'))return;const el=box.querySelector('.micb');el.classList.add('live');
   listen(r=>{if(isDone()||!box.contains(el))return;el.classList.remove('live');
    if(r.err==='not-allowed'||r.err==='service-not-allowed'||r.err==='audio-capture'){micSet('0');bld('마이크를 쓸 수 없어서 낱말로 걸어요');return}
    if(heard(r.alts||[],k)){finish(true,{word:k,line:S[2]});return}
    tries++;if(tries>=2){bld('괜찮아요! 이번엔 낱말로 걸어요');return}
    const q=box.querySelector('.qres');if(q)q.innerHTML='<b class="bad">잘 안 들렸어요. 한 번 더 크게!</b>';setTimeout(()=>{if(!isDone()&&box.contains(el))mic()},1100)})},1500)};
 if(TESTQ)window.__sp={pick:x=>{k=x;bld('')},heard:(a,x)=>heard(a,x)};
 if(srOK()&&micGet()==null)consent();else pick()}
/* 📮 부탁 쪽지(둘이 말로 협동): 한 명만 영어 부탁을 봐요. 소리 내 말해 주면 친구가 그림을 골라요. 쪽지 창은 친구가 맞히면 방을 만든 쪽이 닫아요 */
function igTell(box,head,opt,level){const line=String(opt.line||'');
 box.innerHTML=head+`<div class="mnote igcard"><div class="en">${esc(line)}</div>${level==='easy'&&opt.e?`<div class="npics">${esc(opt.e)}</div>`:''}</div><button class="qsay" type="button">${SPK} 들어 보기</button><div class="qq">📢 친구에게 소리 내 말해 줘요! <span class="ko">(친구는 쪽지를 못 봐요)</span></div><div class="qres"></div>`;
 box.querySelector('.qsay').addEventListener('click',()=>speak(line))}
function igDo(box,head,opt,level,finish){const os=Array.isArray(opt.opts)?opt.opts.slice(0,4):[],line=String(opt.line||'');let wr=0,fin=false;
 const draw=msg=>{box.innerHTML=head+(opt.solo?`<div class="qq">🔊 루루 부탁을 잘 듣고 골라요</div><button class="qsay" type="button">${SPK} 다시 듣기</button>${wr>=2?`<div class="qq en">${esc(line)}</div>`:''}`:`<div class="qq">👂 친구가 말하는 부탁을 잘 듣고 골라요</div>`)+
  `<div class="qopts">${os.map((o,i)=>`<button type="button" class="qo pic igo" data-i="${i}"><span class="emo igemo">${esc(o.e)}</span></button>`).join('')}</div><div class="qres">${msg||''}</div>`;
  const sb=box.querySelector('.qsay');if(sb)sb.addEventListener('click',()=>speak(line));
  box.querySelectorAll('.igo').forEach(b=>b.addEventListener('click',()=>{if(fin)return;const o=os[+b.dataset.i];
   if(o&&o.ok){fin=true;b.classList.add('right');try{sfxHop()}catch(e){}finish(true,{word:opt.w,silent:false})}
   else{wr++;b.classList.add('wrong');setTimeout(()=>{if(!fin)draw(opt.solo?(wr>=2?'👀 글로도 보여 줄게요':'다시 들어 봐요'):wr>=2?'<b class="bad">친구에게 한 번 더 말해 달라고 해요 🗣️</b>':'다시 골라 봐요')},450)}}))};
 draw();if(opt.solo)setTimeout(()=>speak(line),300);if(TESTQ)window.__ig=()=>os.findIndex(o=>o.ok)}
function sfxHop(){const a=ac(),t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.setValueAtTime(500,t);o.frequency.exponentialRampToValueAtTime(900,t+.1);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.15,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.16)}
return {ask,close,LIST,pic,ko,speak,known,NEEDS,WEATHER,XTYPES,buildUI,FRAMES,SPELLS,micGet,micSet,srOK,heard,BUILDS:()=>BUILD};
})();
