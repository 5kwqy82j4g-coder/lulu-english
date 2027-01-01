/* 냥냥 수비대 — 보너스 상자 문제 (화면과 상관없는 순수 함수)
   QZ.make({grade:1|2|3, subj:{math,en,non,know}}, rnd) → {subj,title,text,say,big,show,choices:[{v,label,em}],answer,explain}
   - 수학: 1학년 20까지 덧셈·뺄셈 / 2학년 두 자리 덧셈·뺄셈, 구구단 / 3학년 세 자리 덧셈·뺄셈, 두 자리×한 자리. 나눗셈은 내지 않음.
   - 영어: 듣고 그림 고르기, 그림 보고 단어 고르기, 색깔, 숫자 세기 (철자 입력 없음)
   - 넌센스 퀴즈, 초등 저학년 상식
   선택지는 늘 3개. 같은 판 안에서 같은 문제가 바로 다시 나오지 않게 recent 로 거른다. */
const QZ=(()=>{
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const mix=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const nums=(r,ans,lo)=>{const s=new Set([ans]);for(const d of mix(r,[1,-1,2,-2,10,-10,3,-3])){if(s.size>=3)break;const v=ans+d;if(v>=(lo||0))s.add(v)}return mix(r,[...s]).map(v=>({v,label:String(v)}))};
const three=(r,ans,wr)=>mix(r,[ans,...mix(r,wr).slice(0,2)]).map(v=>({v,label:String(v)}));

const MATH={
 1:[r=>{const a=ri(r,2,9),b=ri(r,2,9);return[`${a} + ${b} = ?`,a+b,'']},
    r=>{const a=ri(r,10,18),b=ri(r,2,9);return[`${a} − ${b} = ?`,a-b,'']},
    r=>{const a=ri(r,3,9),b=ri(r,1,a-1);return[`고양이 ${a}마리 중 ${b}마리가 낮잠을 자요. 깨어 있는 고양이는 몇 마리일까요?`,a-b,'🐱']}],
 2:[r=>{const a=ri(r,15,68),b=ri(r,12,29);return[`${a} + ${b} = ?`,a+b,'']},
    r=>{const a=ri(r,42,95),b=ri(r,13,a-12);return[`${a} − ${b} = ?`,a-b,'']},
    r=>{const a=ri(r,2,9),b=ri(r,2,9);return[`${a} × ${b} = ?`,a*b,'']},
    r=>{const a=ri(r,2,9),b=ri(r,3,6);return[`고양이 한 마리가 털뭉치를 ${a}개씩 가지고 있어요. ${b}마리는 털뭉치를 모두 몇 개 가지고 있을까요?`,a*b,'🧶']},
    r=>{const a=ri(r,24,60),b=ri(r,11,a-10);return[`먼지가 ${a}마리 있었는데 ${b}마리를 물리쳤어요. 남은 먼지는 몇 마리일까요?`,a-b,'💨']},
    r=>{const a=ri(r,18,49),b=ri(r,12,39);return[`별사탕이 ${a}개 있었는데 ${b}개를 더 모았어요. 별사탕은 모두 몇 개일까요?`,a+b,'⭐']}],
 3:[r=>{const a=ri(r,128,589),b=ri(r,105,309);return[`${a} + ${b} = ?`,a+b,'']},
    r=>{const a=ri(r,402,935),b=ri(r,118,a-60);return[`${a} − ${b} = ?`,a-b,'']},
    r=>{const a=ri(r,12,39),b=ri(r,3,9);return[`${a} × ${b} = ?`,a*b,'']}]};
function math(r,g){const f=pick(r,MATH[g]||MATH[2]);const [text,ans,big]=f(r);
 return{title:'수학 문제',text,big,choices:nums(r,ans,0),answer:ans,explain:text.includes('?')&&!/마리|개/.test(text)?text.replace('?',ans):`답은 ${ans}`}}

const WORDS=[['cat','🐱'],['dog','🐶'],['pig','🐷'],['cow','🐮'],['duck','🦆'],['fish','🐟'],['bird','🐦'],['frog','🐸'],['bee','🐝'],['lion','🦁'],['tiger','🐯'],['rabbit','🐰'],['monkey','🐵'],['bear','🐻'],
 ['apple','🍎'],['banana','🍌'],['grapes','🍇'],['strawberry','🍓'],['carrot','🥕'],['egg','🥚'],['milk','🥛'],['cake','🍰'],['pizza','🍕'],['bread','🍞'],
 ['book','📖'],['bag','🎒'],['pencil','✏️'],['cup','🥤'],['chair','🪑'],['ball','⚽'],['car','🚗'],['bus','🚌'],['train','🚆'],['boat','⛵'],
 ['sun','☀️'],['moon','🌙'],['star','⭐'],['tree','🌳'],['flower','🌸'],['rain','🌧️'],['snow','❄️'],['hat','👒'],['shoe','👟']];
const COLORS=[['red','빨강','🔴'],['blue','파랑','🔵'],['yellow','노랑','🟡'],['green','초록','🟢'],['purple','보라','🟣'],['orange','주황','🟠'],['brown','갈색','🟤'],['black','검정','⚫'],['white','하양','⚪']];
const NUM=['one','two','three','four','five','six','seven','eight','nine','ten'];
const KO={cat:'고양이',dog:'개',pig:'돼지',cow:'소',duck:'오리',fish:'물고기',bird:'새',frog:'개구리',bee:'벌',lion:'사자',tiger:'호랑이',rabbit:'토끼',monkey:'원숭이',bear:'곰',apple:'사과',banana:'바나나',grapes:'포도',strawberry:'딸기',carrot:'당근',egg:'달걀',milk:'우유',cake:'케이크',pizza:'피자',bread:'빵',book:'책',bag:'가방',pencil:'연필',cup:'컵',chair:'의자',ball:'공',car:'자동차',bus:'버스',train:'기차',boat:'배',sun:'해',moon:'달',star:'별',tree:'나무',flower:'꽃',rain:'비',snow:'눈',hat:'모자',shoe:'신발'};
const EN={
 listen(r){const w=pick(r,WORDS);const wr=mix(r,WORDS.filter(x=>x!==w)).slice(0,2);
  return{title:'잘 듣고 그림 고르기',text:'잘 듣고 맞는 그림을 골라요',say:w[0],show:w[0],choices:mix(r,[w,...wr]).map(x=>({v:x[0],em:x[1]})),answer:w[0],explain:`${w[0]} = ${KO[w[0]]}`}},
 read(r){const w=pick(r,WORDS);const wr=mix(r,WORDS.filter(x=>x!==w)).slice(0,2);
  return{title:'그림에 맞는 단어 고르기',text:'그림에 맞는 영어 단어를 골라요',big:w[1],choices:mix(r,[w,...wr]).map(x=>({v:x[0],label:x[0],say:x[0]})),answer:w[0],explain:`${w[0]} = ${KO[w[0]]}`}},
 color(r){const c=pick(r,COLORS);const o=mix(r,COLORS.filter(x=>x!==c)).slice(0,2);
  return{title:'색깔 영어',text:'잘 듣고 맞는 색을 골라요',say:c[0],show:c[0],choices:mix(r,[c,...o]).map(x=>({v:x[0],em:x[2]})),answer:c[0],explain:`${c[0]} = ${c[1]}`}},
 count(r){const n=ri(r,2,9),w=pick(r,WORDS.slice(0,24));const o=mix(r,NUM.filter((x,i)=>i!==n-1&&Math.abs(i-(n-1))<=3)).slice(0,2);
  return{title:'몇 개일까요?',text:'몇 개인지 영어로 골라요',big:w[1].repeat(n),choices:mix(r,[NUM[n-1],...o]).map(x=>({v:x,label:x,say:x})),answer:NUM[n-1],explain:`${NUM[n-1]} = ${n}`}}};
function en(r){return pick(r,[EN.listen,EN.listen,EN.read,EN.color,EN.count])(r)}

/* 넌센스: [문제, 정답, 오답, 오답, 풀이] */
const NON=[
 ['세상에서 가장 빠른 닭은?','후다닭','꼬꼬닭','느림닭','후다닥 달려서 후다닭!'],
 ['오리가 얼면?','언덕','얼음오리','오리발','언 덕(duck) → 언덕'],
 ['자동차를 톡 치면?','카톡','빵빵','붕붕','카(car) + 톡 = 카톡'],
 ['물고기의 반대말은?','불고기','물새','돌고기','물 ↔ 불, 그래서 불고기'],
 ['발이 두 개 달린 소는?','이발소','젖소','황소','이(2)발 소 → 이발소'],
 ['개가 사람을 가르치면?','개인지도','강아지학교','멍멍선생','개가 하는 개인 지도!'],
 ['세상에서 가장 차가운 바다는?','썰렁해','따뜻해','푸른해','썰렁~ 해'],
 ['반성문을 영어로 하면?','글로벌','쏘리','레터','글로 벌을 받아서 글로벌'],
 ['세 사람만 탈 수 있는 차는?','인삼차','버스','택시','인(사람) 삼(3) 차'],
 ['가장 지루한 중학교는?','로딩중','졸업중','방학중','로딩 중… 기다리기 지루해요'],
 ['딸기가 회사에서 잘리면?','딸기시럽','딸기잼','딸기우유','실업 → 시럽'],
 ['사과가 웃으면?','풋사과','청사과','사과잼','풋! 하고 웃는 풋사과'],
 ['미소의 반대말은?','당기소','웃음','찡그림','밀(미)소 ↔ 당기소'],
 ['세상에서 가장 착한 사자는?','자원봉사자','아기사자','숫사자','봉사하는 자원봉사자'],
 ['할아버지가 좋아하는 돈은?','할머니','동전','용돈','할 머니(money)'],
 ['왕이 넘어지면?','킹콩','왕콩','쿵왕','킹(왕)이 콩!'],
 ['바나나가 웃으면?','바나나킥','바나나우유','바나나빵','킥킥 웃어서 바나나킥'],
 ['소가 웃으면?','우하하','음메롱','소소소','우~ 하하'],
 ['눈이 녹으면 무엇이 될까요?','봄','얼음','구름','눈이 녹으면 봄이 와요'],
];
/* 상식: [문제, 정답, 오답, 오답, 그림] */
const KNOW=[
 ['거미의 다리는 몇 개일까요?','8개','6개','10개','🕷️'],
 ['곤충(개미·나비)의 다리는 몇 개일까요?','6개','4개','8개','🐜'],
 ['물이 꽁꽁 얼면 무엇이 될까요?','얼음','구름','모래','🧊'],
 ['해는 어느 쪽에서 떠오를까요?','동쪽','서쪽','북쪽','🌅'],
 ['일주일은 며칠일까요?','7일','5일','10일','📅'],
 ['1년은 몇 달일까요?','12달','10달','6달','🗓️'],
 ['우리나라 국기의 이름은?','태극기','무궁화','한복','🇰🇷'],
 ['개구리의 아기는?','올챙이','병아리','송아지','🐸'],
 ['나비가 되기 전 모습은?','애벌레','올챙이','병아리','🦋'],
 ['봄 다음에 오는 계절은?','여름','겨울','가을','🌷'],
 ['무지개는 몇 가지 색일까요?','7가지','3가지','10가지','🌈'],
 ['펭귄은 하늘을 날 수 있을까요?','못 날아요','높이 날아요','밤에만 날아요','🐧'],
 ['불이 나면 몇 번에 전화할까요?','119','112','114','🚒'],
 ['하루는 몇 시간일까요?','24시간','12시간','10시간','⏰'],
 ['식물이 자라려면 무엇이 필요할까요?','햇빛과 물','사탕과 과자','텔레비전','🌱'],
 ['우리나라의 수도는?','서울','부산','제주','🏙️'],
 ['한글을 만든 임금님은?','세종대왕','이순신','단군','📜'],
 ['겨울잠을 자는 동물은?','곰','닭','고양이','🐻'],
 ['병아리가 크면 무엇이 될까요?','닭','오리','참새','🐣'],
 ['초록불일 때 횡단보도에서는?','손 들고 건너요','뛰어서 놀아요','그냥 서 있어요','🚦'],
 ['꿀벌이 꽃에서 모으는 것은?','꽃꿀','모래','물고기','🐝'],
 ['지구는 어떤 모양일까요?','둥근 공 모양','네모 모양','세모 모양','🌏'],
 ['소가 주는 음식은?','우유','달걀','꿀','🐄'],
 ['두 손의 손가락은 모두 몇 개일까요?','10개','8개','5개','🖐️'],
];
function non(r){const q=pick(r,NON);return{title:'넌센스 퀴즈',text:q[0],big:'🤔',choices:three(r,q[1],[q[2],q[3]]),answer:q[1],explain:q[4]}}
function know(r){const q=pick(r,KNOW);return{title:'상식 퀴즈',text:q[0],big:q[4],choices:three(r,q[1],[q[2],q[3]]),answer:q[1],explain:`답은 ${q[1]}`}}

const recent=[];
function make(o,rnd){const r=rnd||Math.random;o=o||{};const g=o.grade||2;
 const on=['math','en','non','know'].filter(k=>!o.subj||o.subj[k]!==0);const subs=on.length?on:['math'];
 for(let t=0;t<12;t++){const s=pick(r,subs);const q=s==='math'?math(r,g):s==='en'?en(r):s==='non'?non(r):know(r);
  const key=q.text+'|'+(q.say||'')+'|'+(q.big||'');if(recent.includes(key)&&t<11)continue;recent.push(key);if(recent.length>14)recent.shift();q.subj=s;return q}}
return {make,WORDS,KO}})();
if(typeof module!=='undefined')module.exports=QZ;
