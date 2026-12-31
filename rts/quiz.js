/* 냥냥 기지 대작전 — 문제 만들기 (모닥불 게임의 문제에서 나눗셈을 뺀 것. 초등 2학년이라 나눗셈은 내지 않음) (docs/CAMPFIRE.md 3장, 화면과 상관없는 순수 함수)
   Q3.make({subj:'math'|'en'|'know'|'mix'}, rnd) → {kind, subj, title, text, say, big, choices:[{v,label,em}], answer, explain}
   - 수학: 세 자리 덧셈·뺄셈(받아올림·받아내림 포함), 두 자리×한 자리, 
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
 gugu(r){const a=ri(r,2,9),b=ri(r,2,9);const ans=a*b;return{title:'구구단',text:`${a} × ${b} = ?`,choices:opts(r,ans,[ans+a,ans-a,ans+b,ans-1].filter(x=>x>0)),answer:ans,explain:`${a}단: ${a} × ${b} = ${ans}`}},
 add2(r){const a=ri(r,15,68),b=ri(r,16,29);const ans=a+b;return{title:'두 자리 덧셈',text:`${a} + ${b} = ?`,choices:opts(r,ans,[ans+10,ans-10,ans+1,ans-1]),answer:ans,explain:`${a} + ${b} = ${ans}`}},
 sub2(r){const a=ri(r,41,95),b=ri(r,12,a-15);const ans=a-b;return{title:'두 자리 뺄셈',text:`${a} − ${b} = ?`,choices:opts(r,ans,[ans+10,ans-10,ans+1,ans-1].filter(x=>x>0)),answer:ans,explain:`${a} − ${b} = ${ans}`}},
 money(r){const h=ri(r,1,7),t=ri(r,1,9);const ans=h*100+t*10;return{title:'돈 세기',text:`100원짜리 ${h}개와 10원짜리 ${t}개는 모두 얼마일까요?`,big:'🪙',choices:opts(r,`${ans}원`,[`${ans+100}원`,`${ans-10}원`,`${h+t}0원`,`${h*10+t}원`]),answer:`${ans}원`,explain:`${h*100}원 + ${t*10}원 = ${ans}원`}},
 pattern(r){const st=pick(r,[2,3,5,10]),a=ri(r,1,9)*(st===10?10:1),seq=[0,1,2,3].map(i=>a+st*i);const ans=a+st*4;return{title:'규칙 찾기',text:`${seq.join(', ')}, □ 에 들어갈 수는?`,choices:opts(r,ans,[ans+st,ans-1,ans+1,ans+2]),answer:ans,explain:`${st}씩 커져요: ${seq[3]} + ${st} = ${ans}`}},
 big(r){const ns=new Set();while(ns.size<3)ns.add(ri(r,105,989));const a=[...ns];const ans=Math.max(...a);return{title:'수의 크기',text:'가장 큰 수는 무엇일까요?',choices:mix(r,a).map(v=>({v,label:String(v)})),answer:ans,explain:`백의 자리부터 비교해요: 가장 큰 수는 ${ans}`}},
 clock(r){const h=ri(r,1,11),m=pick(r,[0,30]);const ans=m?`${h}시 30분`:`${h}시`;const w=m?[`${h+1}시 30분`,`${h}시`,`6시 ${h}분`]:[`${h}시 30분`,`12시 ${h}분`,`${h+1}시`];
  return{title:'시계 읽기',text:m?`짧은바늘이 ${h}과 ${h+1} 사이, 긴바늘이 6을 가리켜요. 몇 시일까요?`:`짧은바늘이 ${h}, 긴바늘이 12를 가리켜요. 몇 시일까요?`,big:'🕰️',choices:opts(r,ans,w),answer:ans,explain:m?'긴바늘이 6이면 30분이에요':'긴바늘이 12면 "정각"이에요'}},
 story(r){const t=pick(r,[
   ()=>{const a=ri(r,135,480),b=ri(r,120,390);return[`장작이 ${a}개 있었는데 아빠 고양이가 ${b}개를 더 가져왔어요. 장작은 모두 몇 개일까요?`,a+b,'🪵',`${a} + ${b} = ${a+b}`]},
   ()=>{const a=ri(r,420,900),b=ri(r,130,a-80);return[`별사탕이 ${a}개 있었는데 등불 탑을 짓느라 ${b}개를 썼어요. 남은 별사탕은 몇 개일까요?`,a-b,'🍬',`${a} − ${b} = ${a-b}`]},
   ()=>{const a=ri(r,12,38),b=ri(r,3,8);return[`도토리 망루 한 개에 도토리가 ${a}개씩 들어가요. 망루 ${b}개에는 도토리가 모두 몇 개 필요할까요?`,a*b,'🌰',`${a} × ${b} = ${a*b}`]}])();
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
 opp(r){const P=[['big','small','크다','작다'],['hot','cold','뜨겁다','차갑다'],['up','down','위','아래'],['happy','sad','기쁘다','슬프다'],['fast','slow','빠르다','느리다'],['open','close','열다','닫다'],['tall','short','키 크다','키 작다'],['day','night','낮','밤'],['old','new','오래된','새로운'],['in','out','안','밖']];
  const p=pick(r,P);const flip=r()<.5;const [a,b,ka,kb]=flip?[p[1],p[0],p[3],p[2]]:p;const o=mix(r,P.filter(x=>x!==p)).slice(0,2).map(x=>x[r()<.5?0:1]);
  return{title:'반대말 영어',text:`"${a}"(${ka})의 반대말은 무엇일까요?`,say:a,choices:mix(r,[b,...o]).map(v=>({v,label:v,say:v})),answer:b,explain:`${a} ↔ ${b} (${kb})`}},
 greet(r){const G=[['아침에 친구를 만나면?','Good morning!'],['선물을 받았을 때?','Thank you!'],['친구 발을 밟았을 때?','I\'m sorry.'],['집에 갈 때 인사는?','Goodbye!'],['밤에 자러 갈 때?','Good night!'],['처음 만난 친구에게?','Nice to meet you.'],['친구 생일에?','Happy birthday!'],['친구가 고맙다고 할 때?','You\'re welcome.']];
  const g=pick(r,G);const o=mix(r,G.filter(x=>x!==g)).slice(0,2).map(x=>x[1]);return{title:'이럴 땐 영어로?',text:g[0],choices:mix(r,[g[1],...o]).map(v=>({v,label:v,say:v})),answer:g[1],explain:g[1]}},
 first(r){const W=[['cat','C'],['dog','D'],['apple','A'],['ball','B'],['fish','F'],['sun','S'],['moon','M'],['egg','E'],['pig','P'],['tiger','T'],['lion','L'],['rabbit','R'],['bird','B'],['milk','M'],['nose','N'],['hat','H']];
  const w=pick(r,W);const ls=mix(r,'ABCDEFHLMNPRST'.split('').filter(x=>x!==w[1])).slice(0,2);return{title:'첫 글자 찾기',text:'잘 듣고 첫 글자를 골라요',say:w[0],big:em(w[0]),choices:mix(r,[w[1],...ls]).map(v=>({v,label:v})),answer:w[1],explain:`${w[0]} → ${w[1]}`}},
 day(r){const D=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],K=['월','화','수','목','금','토','일'];const i=ri(r,0,5);const ans=D[i+1];const o=mix(r,D.filter((_,j)=>j!==i+1&&j!==i)).slice(0,2);
  return{title:'요일 영어',text:`${D[i]}(${K[i]}요일) 다음 날은?`,say:D[i],choices:mix(r,[ans,...o]).map(v=>({v,label:v,say:v})),answer:ans,explain:`${D[i]} 다음은 ${ans} (${K[i+1]}요일)`}},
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
 ['피를 온몸으로 보내는 곳은?','심장','위','폐','❤️','심장이 뛰면서 피를 보내요'],
 ['숨을 쉬게 해 주는 곳은?','폐(허파)','심장','위','🫁','폐로 숨을 쉬어요'],
 ['먹은 음식을 소화하는 곳은?','위','폐','뼈','🍚','위에서 음식이 잘게 녹아요'],
 ['우리나라 국기의 이름은?','태극기','무궁화기','별빛기','🇰🇷','우리나라 국기는 태극기예요'],
 ['우리나라를 대표하는 꽃은?','무궁화','장미','해바라기','🌺','무궁화는 우리나라 꽃이에요'],
 ['한글을 만든 왕은?','세종대왕','이순신','단군','📜','세종대왕이 훈민정음을 만들었어요'],
 ['거북선을 만든 장군은?','이순신','세종대왕','을지문덕','🐢','이순신 장군이 거북선으로 나라를 지켰어요'],
 ['우리나라에서 가장 큰 섬은?','제주도','울릉도','독도','🏝️','제주도가 가장 커요'],
 ['우리나라 가장 동쪽 끝에 있는 섬은?','독도','제주도','강화도','🗾','독도는 우리 땅 가장 동쪽 섬이에요'],
 ['얼음, 물, 수증기 중 고체는?','얼음','물','수증기','🧊','모양이 그대로인 얼음이 고체예요'],
 ['물처럼 담는 그릇에 따라 모양이 바뀌는 것은?','액체','고체','돌멩이','🥛','액체는 그릇 모양을 따라가요'],
 ['자석의 같은 극끼리 가까이 하면?','서로 밀어내요','서로 끌어당겨요','아무 일도 없어요','🧲','N극과 N극은 밀어내요'],
 ['지구의 모양은?','공 모양','네모 모양','납작한 판','🌏','지구는 둥근 공 모양이에요'],
 ['달에는 공기가 있을까요?','거의 없어요','아주 많아요','바람이 세게 불어요','🌕','달에는 공기가 거의 없어요'],
 ['식물의 뿌리가 하는 일은?','물을 빨아들여요','꽃을 피워요','소리를 내요','🌿','뿌리는 물을 빨아올리고 식물을 붙잡아요'],
 ['꿀벌이 꽃에서 모으는 것은?','꽃꿀과 꽃가루','우유','모래','🐝','꿀벌은 꽃꿀로 꿀을 만들어요'],
 ['고래는 무엇으로 숨을 쉴까요?','폐(허파)','아가미','지느러미','🐋','고래는 물고기가 아니라 폐로 숨을 쉬어요'],
 ['병아리가 자라면 무엇이 될까요?','닭','오리','거위','🐥','병아리는 자라서 닭이 돼요'],
 ['봄 다음에 오는 계절은?','여름','겨울','가을','🌸','봄 → 여름 → 가을 → 겨울'],
 ['보통 지도에서 위쪽은 어느 방향일까요?','북쪽','남쪽','서쪽','🧭','지도는 보통 위쪽이 북쪽이에요'],
 ['불이 났을 때 거는 번호는?','119','112','114','🚒','불이 나거나 다치면 119'],
 ['도둑을 보면 거는 번호는?','112','119','100','🚓','경찰은 112'],
 ['지진이 나면 먼저 할 일은?','책상 아래로 몸을 숨겨요','엘리베이터를 타요','창문 옆에 서요','🏠','머리를 보호하고 책상 아래로'],
 ['만 원짜리 지폐에 있는 인물은?','세종대왕','이순신','신사임당','💵','만 원권에는 세종대왕이 있어요'],
 ['사과·배·감처럼 나무에 열리는 것을 무엇이라 할까요?','열매','뿌리','줄기','🍎','꽃이 지고 열매가 맺혀요'],
 ['박쥐가 어두운 곳에서 길을 찾을 때 쓰는 것은?','소리','손전등','냄새만','🦇','박쥐는 소리가 돌아오는 걸 듣고 길을 찾아요'],
 ['낮과 밤이 생기는 까닭은?','지구가 돌아서','달이 해를 가려서','구름 때문에','🌓','지구가 스스로 돌아서 낮과 밤이 생겨요'],
];
/* ---------- 넌센스 ---------- */
const NONS=[ // [문제, 정답, 오답1, 오답2, 그림, 풀이]
 ['세상에서 가장 뜨거운 바다는?','열바다','동해','얼음바다','🌊','"열"받은 바다라서 열바다!'],
 ['세상에서 가장 큰 코는?','멕시코','코끼리 코','딸기코','👃','나라 이름 멕시"코"!'],
 ['왕이 넘어지면?','킹콩','왕콩','쿵왕','👑','킹(왕)이 콩 넘어져서 킹콩!'],
 ['바나나가 웃으면?','바나나킥','바나나우유','바나나껍질','🍌','웃으면 "킥킥"! 바나나킥'],
 ['소가 웃으면?','우하하','음메','소소소','🐄','소는 우(牛)! 우하하'],
 ['오리가 얼면?','언덕','얼음오리','오리발','🦆','언 오리 → 언덕(언 duck)!'],
 ['아몬드가 죽으면?','다이아몬드','아몬드빵','땅콩','💎','다 이(die) 아몬드!'],
 ['신발이 화나면?','신발끈','운동화','장화','👟','화가 끝까지 나서 "끈"!'],
 ['펭귄이 다니는 중학교는?','냉방중','남극중','얼음중','🐧','시원한 냉방중!'],
 ['세상에서 가장 쉬운 숫자는?','190000','1','0','🔢','십구만 → "쉽구만"!'],
 ['세상에서 가장 착한 사자는?','자원봉사자','아기 사자','흰 사자','🦁','남을 돕는 자원봉"사자"!'],
 ['가장 비싼 새는?','백조','참새','비둘기','🦢','백조(100조) 원만큼 비싸요!'],
 ['자동차를 톡 치면?','카톡','빵빵','부릉','🚗','카(car)를 톡! 카톡'],
 ['고기 먹을 때 따라오는 개는?','이쑤시개','진돗개','강아지','🍖','고기 먹고 이쑤시"개"!'],
 ['할아버지가 가장 좋아하는 돈은?','할머니','동전','지폐','👵','"할머니"는 할아버지가 제일 좋아해요!'],
 ['문제투성이인 것은?','시험지','숙제 공책','동화책','📝','시험지에는 문제가 가득!'],
 ['세상에서 가장 빠른 새는?','눈 깜짝할 새','독수리','제비','👁️','눈 깜짝할 "새"!'],
 ['물고기의 반대말은?','불고기','산고기','새고기','🐟','물 ↔ 불! 불고기'],
 ['세상에서 가장 큰 상은?','밥상','대상','금상','🍽️','밥이 가득한 밥상!'],
 ['개 중에 가장 아름다운 개는?','무지개','진돗개','푸들','🌈','하늘의 무지"개"!'],
 ['먹으면 먹을수록 늘어나는 것은?','나이','밥','물','🎂','나이는 먹을수록 늘어요!'],
 ['깨뜨리면 칭찬받는 것은?','기록','유리컵','접시','🏅','신기록을 깨면 박수!'],
 ['차도가 없는 나라는?','인도','미국','일본','🛣️','길에 "인도"만 있어요!'],
 ['개가 사람을 가르치면?','개인지도','멍멍학교','강아지 교실','🐶','개 + 인지도 = 개인지도!'],
 ['미소의 반대말은?','당기소','울음','찡그림','😊','미소(밀어요) ↔ 당기소!'],
 ['세상에서 가장 빠른 닭은?','후다닥','치킨','병아리','🐓','후다"닥"!'],
 ['아홉 명의 아이를 세 글자로?','아이구','구형제','아홉이','👶','아이 + 구(9) = 아이구!'],
 ['진짜 새의 이름은?','참새','가짜새','새새','🐦','참(진짜)새!'],
];
const NS={nons(r){const k=pick(r,NONS);return{title:'넌센스 퀴즈',text:k[0],big:k[4],choices:mix(r,[k[1],k[2],k[3]]).map(v=>({v,label:v})),answer:k[1],explain:k[5]}}};
const KN={know(r){const k=pick(r,KNOW);return{title:'상식 문제',text:k[0],big:k[4],choices:mix(r,[k[1],k[2],k[3]]).map(v=>({v,label:v})),answer:k[1],explain:k[5]}}};

const POOL={math:Object.keys(MATH),en:Object.keys(EN),know:['know'],nons:['nons']};
const FN=Object.assign({},MATH,EN,KN,NS);
const recent=[];
function make(o,rnd){const r=R(rnd);o=o||{};let subj=o.subj||'mix';
 if(subj==='mix'){const x=r();subj=x<.36?'math':x<.68?'en':x<.84?'know':'nons'}
 let q,kind,tries=0;
 do{kind=o.kind||pick(r,POOL[subj]);q=FN[kind](r);tries++}while(tries<8&&recent.includes(q.text+'|'+(q.say||'')+'|'+(q.big||'')));
 recent.push(q.text+'|'+(q.say||'')+'|'+(q.big||''));if(recent.length>20)recent.shift();
 q.kind=kind;q.subj=subj;return q}
const check=(q,v)=>String(v)===String(q.answer);
return{make,check,KINDS:POOL,KNOW_COUNT:KNOW.length,NONS_COUNT:NONS.length,SENT_COUNT:SENT.length};
})();
if(typeof module!=='undefined')module.exports=Q3;
