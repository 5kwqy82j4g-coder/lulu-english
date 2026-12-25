/* 냥냥 모닥불 지키기 — 초등 3학년 문제 만들기 (docs/CAMPFIRE.md 3장, 화면과 상관없는 순수 함수)
   Q3.make({subj:'math'|'en'|'know'|'mix'}, rnd) → {kind, subj, title, text, say, big, choices:[{v,label,em}], answer, explain}
   - 수학: 세 자리 덧셈·뺄셈(받아올림·받아내림 포함), 두 자리×한 자리, 나눗셈(구구 범위, 3-2 나머지),
           분수 읽기, 단위(cm·mm, km·m, L·mL, kg·g), 시간 더하기, 모닥불 이야기 문장제
   - 영어: 단어 듣고 그림 고르기, 짧은 문장 듣고 그림 고르기, 그림 보고 문장 고르기 (철자 입력 없음)
   - 상식: 3학년 과학·생활 상식 은행
   선택지는 늘 3개. 같은 판 안에서 같은 문제가 바로 다시 나오지 않게 recent 로 거른다. WD(shared/content.js)가 있으면 그림을 쓴다. */
const Q3=(()=>{
const R=rnd=>rnd||Math.random;
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const mix=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const em=w=>typeof WD!=='undefined'&&WD[w]?WD[w][1]:(EM[w]||'❓');
const EM={cat:'🐱',dog:'🐶',apple:'🍎',banana:'🍌',sun:'☀️',rain:'🌧️',snow:'❄️',fish:'🐟',bird:'🐦',book:'📖',ball:'⚽',car:'🚗'};
const num3=(r,ans)=>{const s=new Set([ans]);const d=mix(r,[1,-1,10,-10,100,-100,2,-2,9,-9,11,-11]);for(const x of d){if(s.size>=3)break;const v=ans+x;if(v>=0)s.add(v)}return mix(r,[...s]).map(v=>({v,label:String(v)}))};
const opts=(r,ans,wrong)=>mix(r,[ans,...mix(r,[...new Set(wrong.filter(w=>String(w)!==String(ans)&&!(typeof w==='number'&&w<=0)))]).slice(0,2)]).map(v=>({v,label:String(v)}));

/* ---------- 수학 ---------- */
const MATH={
 add(r){const a=ri(r,128,689),b=ri(r,105,309);const ans=a+b;return{title:'세 자리 덧셈',text:`${a} + ${b} = ?`,choices:num3(r,ans),answer:ans,explain:`${a} + ${b} = ${ans}`}},
 sub(r){const a=ri(r,402,935),b=ri(r,118,a-60);const ans=a-b;return{title:'세 자리 뺄셈',text:`${a} − ${b} = ?`,choices:num3(r,ans),answer:ans,explain:`${a} − ${b} = ${ans}`}},
 mul(r){const a=ri(r,12,49),b=ri(r,3,9);const ans=a*b;return{title:'곱셈',text:`${a} × ${b} = ?`,choices:num3(r,ans),answer:ans,explain:`${a} × ${b} = ${ans}`}},
 div(r){const b=ri(r,3,9),q=ri(r,3,9);const a=b*q;return{title:'나눗셈',text:`${a} ÷ ${b} = ?`,choices:opts(r,q,[q-1,q+1,q+2,b]),answer:q,explain:`${b} × ${q} = ${a} 이니까 ${a} ÷ ${b} = ${q}`}},
 divr(r){const b=ri(r,3,7),q=ri(r,3,9),m=ri(r,1,b-1);const a=b*q+m;const ans=`몫 ${q}, 나머지 ${m}`;
  const w=[`몫 ${q}, 나머지 ${m+1>=b?m-1||b-1:m+1}`,`몫 ${q+1}, 나머지 ${m}`,`몫 ${q-1}, 나머지 ${m}`];
  return{title:'나머지가 있는 나눗셈',text:`${a} ÷ ${b} = ?`,choices:opts(r,ans,w),answer:ans,explain:`${b} × ${q} = ${b*q}, 남는 수는 ${m}`}},
 frac(r){const n=pick(r,[2,3,4,5,6,8]),m=ri(r,1,n-1);const pie='🟧'.repeat(m)+'⬜'.repeat(n-m);const ans=`${m}/${n}`;
  return{title:'분수',text:`색칠한 부분은 전체의 얼마일까요?`,big:pie,choices:opts(r,ans,[`${n-m}/${n}`,`${m}/${n+1}`,`${n}/${m}`].filter(x=>x!==ans)),answer:ans,explain:`똑같이 ${n}칸 중 ${m}칸 → ${m}/${n}`}},
 unit(r){const t=pick(r,[
   ()=>{const c=ri(r,2,9),mm=ri(r,1,9);return[`${c}cm ${mm}mm 는 몇 mm일까요?`,c*10+mm,[c*100+mm,c+mm,c*10+mm+10],'1cm = 10mm']},
   ()=>{const k=ri(r,1,4),m=ri(r,1,9)*100;return[`${k}km ${m}m 는 몇 m일까요?`,k*1000+m,[k*100+m,k*1000+m*10,k*1000+m+100],'1km = 1000m']},
   ()=>{const l=ri(r,1,5),ml=ri(r,1,9)*100;return[`${l}L ${ml}mL 는 몇 mL일까요?`,l*1000+ml,[l*100+ml,l*1000+ml*10,l+ml],'1L = 1000mL']},
   ()=>{const k=ri(r,1,5),g=ri(r,1,9)*100;return[`${k}kg ${g}g 은 몇 g일까요?`,k*1000+g,[k*100+g,k*1000+g+1000,k+g],'1kg = 1000g']}])();
  return{title:'단위 바꾸기',text:t[0],choices:opts(r,t[1],t[2]),answer:t[1],explain:t[3]}},
 time(r){const h=ri(r,1,9),m=pick(r,[10,15,20,25,30,40]),add=pick(r,[20,35,40,45,50]);let tm=h*60+m+add;const ans=`${Math.floor(tm/60)}시 ${tm%60}분`;
  const w=[`${Math.floor((tm+10)/60)}시 ${(tm+10)%60}분`,`${Math.floor((tm-10)/60)}시 ${(tm-10)%60}분`,`${h}시 ${(m+add)%60}분`];
  return{title:'시간 계산',text:`${h}시 ${m}분에서 ${add}분이 지나면 몇 시 몇 분일까요?`,big:'🕰️',choices:opts(r,ans,w),answer:ans,explain:`${h}시 ${m}분 + ${add}분 = ${ans}`}},
 story(r){const t=pick(r,[
   ()=>{const a=ri(r,135,480),b=ri(r,120,390);return[`장작이 ${a}개 있었는데 아빠 고양이가 ${b}개를 더 가져왔어요. 장작은 모두 몇 개일까요?`,a+b,'🪵',`${a} + ${b} = ${a+b}`]},
   ()=>{const a=ri(r,420,900),b=ri(r,130,a-80);return[`별사탕이 ${a}개 있었는데 등불 탑을 짓느라 ${b}개를 썼어요. 남은 별사탕은 몇 개일까요?`,a-b,'🍬',`${a} − ${b} = ${a-b}`]},
   ()=>{const a=ri(r,12,38),b=ri(r,3,8);return[`도토리 망루 한 개에 도토리가 ${a}개씩 들어가요. 망루 ${b}개에는 도토리가 모두 몇 개 필요할까요?`,a*b,'🌰',`${a} × ${b} = ${a*b}`]},
   ()=>{const b=ri(r,3,8),q=ri(r,3,9);return[`털실 뭉치 ${b*q}개를 투석기 ${b}대에 똑같이 나누어 담으면 한 대에 몇 개씩일까요?`,q,'🧶',`${b*q} ÷ ${b} = ${q}`]}])();
  return{title:'모닥불 이야기 문제',text:t[0],big:t[2],choices:num3(r,t[1]),answer:t[1],explain:t[3]}},
};

/* ---------- 영어 ---------- */
const WORDS='cat dog pig fox hen duck cow goat sheep horse rabbit tiger lion monkey zebra panda penguin whale shark octopus frog bee bird owl apple banana grapes strawberry peach pear lemon carrot potato tomato corn bread milk juice cake cookie pizza egg book bag pen cup chair door clock key ball kite bike bus car train boat plane rocket sun moon star rain snow cloud tree flower leaf hat shoe sock dress gloves umbrella'.split(' ');
const SENT=[ // [듣는 문장, 정답 그림 단어, 한국어 뜻]
 ['It is a cat.','cat','고양이예요'],['It is a dog.','dog','개예요'],['I like apples.','apple','사과를 좋아해요'],['I like bananas.','banana','바나나를 좋아해요'],
 ['It is sunny.','sun','맑아요'],['It is raining.','rain','비가 와요'],['It is snowing.','snow','눈이 와요'],['I can swim.','swim','수영할 수 있어요'],
 ['I can dance.','dance','춤출 수 있어요'],['I can sing.','sing','노래할 수 있어요'],['I am happy.','happy','기뻐요'],['I am sad.','sad','슬퍼요'],
 ['I am sleepy.','sleepy','졸려요'],['This is my book.','book','내 책이에요'],['This is my bag.','bag','내 가방이에요'],['I have a ball.','ball','공이 있어요'],
 ['Look at the bird.','bird','새를 봐요'],['Look at the moon.','moon','달을 봐요'],['Sit down, please.','chair','앉아 주세요'],['Open the door.','door','문을 열어요'],
 ['I want some milk.','milk','우유가 먹고 싶어요'],['I want pizza.','pizza','피자가 먹고 싶어요'],['Let\'s play soccer.','ball','축구 하자'],['Good night.','night','잘 자요'],
];
const COLORS=[['red','빨강','🟥'],['blue','파랑','🟦'],['yellow','노랑','🟨'],['green','초록','🟩'],['purple','보라','🟪'],['orange','주황','🟧'],['brown','갈색','🟫'],['black','검정','⬛']];
const NUMS=['one','two','three','four','five','six','seven','eight','nine','ten'];
const EN={
 word(r){const w=pick(r,WORDS);const wr=mix(r,WORDS.filter(x=>x!==w&&em(x)!==em(w))).slice(0,2);
  return{title:'잘 듣고 그림 고르기',text:'잘 듣고 맞는 그림을 골라요',say:w,choices:mix(r,[w,...wr]).map(v=>({v,em:em(v)})),answer:w,explain:w}},
 sentence(r){const s=pick(r,SENT);const others=[...new Set(mix(r,SENT.filter(x=>x[1]!==s[1]&&em(x[1])!==em(s[1]))).map(x=>x[1]))].slice(0,2);
  return{title:'문장 듣고 그림 고르기',text:'문장을 잘 듣고 맞는 그림을 골라요',say:s[0],choices:mix(r,[s[1],...others]).map(v=>({v,em:em(v)})),answer:s[1],explain:`${s[0]} (${s[2]})`}},
 picsent(r){const s=pick(r,SENT);const others=mix(r,SENT.filter(x=>x[1]!==s[1])).slice(0,2).map(x=>x[0]);
  return{title:'그림에 맞는 문장 고르기',text:'그림에 맞는 문장을 골라요',big:em(s[1]),choices:mix(r,[s[0],...others]).map(v=>({v,label:v,say:v})),answer:s[0],explain:`${s[0]} (${s[2]})`}},
 color(r){const c=pick(r,COLORS);const o=mix(r,COLORS.filter(x=>x!==c)).slice(0,2);
  return{title:'색깔 듣기',text:`"What color is it?" 잘 듣고 맞는 색을 골라요`,say:`It is ${c[0]}.`,choices:mix(r,[c,...o]).map(x=>({v:x[0],em:x[2]})),answer:c[0],explain:`${c[0]} = ${c[1]}`}},
 count(r){const n=ri(r,3,10),w=pick(r,['apple','star','fish','cat','ball']);const ws=[n,n===10?8:n+1,n===3?5:n-1];
  return{title:'몇 개일까요?',text:'"How many?" 세어 보고 맞는 영어를 골라요',big:em(w).repeat(n),choices:mix(r,ws).map(v=>({v,label:NUMS[v-1],say:NUMS[v-1]})),answer:n,explain:`${NUMS[n-1]} (${n})`}},
};

/* ---------- 상식 ---------- */
const KNOW=[ // [문제, 정답, 오답1, 오답2, 그림, 풀이]
 ['자석에 붙는 것은 무엇일까요?','클립','지우개','나무젓가락','🧲','철로 된 클립이 자석에 붙어요'],
 ['자석의 두 극 이름은?','N극과 S극','A극과 B극','큰극과 작은극','🧲','자석에는 N극과 S극이 있어요'],
 ['나비의 한살이 순서로 맞는 것은?','알→애벌레→번데기→나비','알→번데기→애벌레→나비','애벌레→알→나비→번데기','🦋','나비는 번데기를 거쳐요'],
 ['올챙이가 자라면 무엇이 될까요?','개구리','물고기','도마뱀','🐸','올챙이는 개구리의 어릴 때 모습이에요'],
 ['달이 스스로 빛을 낼까요?','아니요, 햇빛을 받아 빛나요','네, 스스로 빛나요','밤에만 스스로 빛나요','🌙','달은 햇빛을 반사해요'],
 ['지구에서 가장 넓은 것은?','바다','땅','호수','🌍','지구 겉은 바다가 더 넓어요'],
 ['물이 얼면 무엇이 될까요?','얼음','수증기','모래','🧊','물이 얼면 얼음이 돼요'],
 ['물을 끓이면 나오는 김은 무엇이 된 걸까요?','수증기','얼음','흙','♨️','물이 끓으면 수증기가 돼요'],
 ['해가 뜨는 방향은?','동쪽','서쪽','북쪽','🌅','해는 동쪽에서 떠요'],
 ['우리나라의 사계절 중 가장 더운 계절은?','여름','겨울','가을','☀️','여름이 가장 더워요'],
 ['일주일은 며칠일까요?','7일','5일','10일','📅','일주일은 7일이에요'],
 ['1년은 몇 달일까요?','12달','10달','6달','🗓️','1년은 12달이에요'],
 ['1시간은 몇 분일까요?','60분','100분','30분','⏰','1시간 = 60분'],
 ['1분은 몇 초일까요?','60초','100초','10초','⏱️','1분 = 60초'],
 ['곤충의 다리는 몇 개일까요?','6개','8개','4개','🐜','곤충은 다리가 6개예요'],
 ['거미의 다리는 몇 개일까요?','8개','6개','10개','🕷️','거미는 다리가 8개라 곤충이 아니에요'],
 ['식물이 자라는 데 꼭 필요한 것은?','물과 햇빛','사탕','어둠만','🌱','식물은 물과 햇빛이 필요해요'],
 ['불이 났을 때 하면 안 되는 것은?','엘리베이터 타기','낮은 자세로 나가기','119에 신고하기','🚒','불이 나면 계단으로 나가요'],
 ['모닥불을 끄려면 무엇을 덮으면 좋을까요?','흙이나 물','마른 나뭇잎','종이','🔥','흙이나 물로 덮어 꺼요'],
 ['우리나라의 수도는?','서울','부산','제주','🏙️','우리나라 수도는 서울이에요'],
 ['겨울잠을 자는 동물은?','곰','닭','강아지','🐻','곰은 겨울잠을 자요'],
 ['알을 낳는 동물은?','닭','고양이','소','🐔','닭은 알을 낳아요'],
 ['그림자는 빛이 무엇에 막혀서 생길까요?','물체','바람','소리','🌗','빛이 물체에 막히면 그림자가 생겨요'],
 ['소리는 무엇이 떨려서 날까요?','물체','그림자','색깔','🔔','물체가 떨리면 소리가 나요'],
 ['무지개 색은 모두 몇 가지일까요?','7가지','5가지','3가지','🌈','빨주노초파남보 7가지'],
 ['신호등에서 건너도 되는 색은?','초록불','빨간불','노란불','🚦','초록불에 손 들고 건너요'],
];
const KN={know(r){const k=pick(r,KNOW);return{title:'상식 문제',text:k[0],big:k[4],choices:mix(r,[k[1],k[2],k[3]]).map(v=>({v,label:v})),answer:k[1],explain:k[5]}}};

const POOL={math:Object.keys(MATH),en:Object.keys(EN),know:['know']};
const FN=Object.assign({},MATH,EN,KN);
const recent=[];
function make(o,rnd){const r=R(rnd);o=o||{};let subj=o.subj||'mix';
 if(subj==='mix'){const x=r();subj=x<.45?'math':x<.8?'en':'know'}
 let q,kind,tries=0;
 do{kind=o.kind||pick(r,POOL[subj]);q=FN[kind](r);tries++}while(tries<8&&recent.includes(q.text+'|'+(q.say||'')+'|'+(q.big||'')));
 recent.push(q.text+'|'+(q.say||'')+'|'+(q.big||''));if(recent.length>20)recent.shift();
 q.kind=kind;q.subj=subj;return q}
const check=(q,v)=>String(v)===String(q.answer);
return{make,check,KINDS:POOL,KNOW_COUNT:KNOW.length,SENT_COUNT:SENT.length};
})();
if(typeof module!=='undefined')module.exports=Q3;
