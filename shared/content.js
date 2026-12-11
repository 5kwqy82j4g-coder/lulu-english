/* Lulu와 영어 놀이 — 콘텐츠: 단어·레슨·그림·방 데이터와 순수 함수 (공용 파일: index.html·photo.html·game.html 이 함께 씀. 모듈 아님, 전역) */
const MISSIONS=[
 {id:'review',t:'어제 복습',s:'Warm-up · 먼저 해요!',ic:'<path d="M4 12a8 8 0 1 0 3-6.2" stroke="#ff6f9f" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M3 3v5h5" stroke="#ff6f9f" stroke-width="2.4" fill="none" stroke-linecap="round"/>'},
 {id:'words',t:'오늘의 단어 10개',s:'Words · 카드 보기',ic:'<rect x="4" y="4" width="16" height="16" rx="3" fill="#ffc23a"/><path d="M8 15l2.5-7 2.5 7M9 12.5h3" stroke="#fff" stroke-width="1.8" fill="none"/><circle cx="16" cy="14" r="1.8" fill="#ff6f9f"/>'},
 {id:'watch',t:'루루 영상 보기',s:'Watch · 3분',ic:'<path d="M8 5v14l11-7z" fill="#ff6f9f"/>'},
 {id:'sing',t:'Pip 소리 노래',s:'Sing · 따라 부르기',ic:'<path d="M9 18V5l11-2v13" stroke="#ff6f9f" stroke-width="2.4" fill="none"/><circle cx="6.5" cy="18" r="3" fill="#ff6f9f"/><circle cx="17.5" cy="16" r="3" fill="#ff6f9f"/>'},
 {id:'cards',t:'단어 카드 게임',s:'Play · 듣고 고르기',ic:'<rect x="3" y="6" width="11" height="14" rx="2" fill="#ffc23a"/><rect x="10" y="3" width="11" height="14" rx="2" fill="#ff6f9f"/>'},
 {id:'speak',t:'말하기 놀이',s:'Speak · 보보 가르치기 + 역할극',ic:'<rect x="9" y="3" width="6" height="11" rx="3" fill="#ff6f9f"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" stroke="#ff6f9f" stroke-width="2.2" fill="none"/>'},
 {id:'draw',t:'오늘 단어 그리기',s:'Draw · 그림 일기',ic:'<path d="M4 20l3-1 11-11-2-2L5 17z" fill="#ffc23a"/><path d="M15 5l2-2 2 2-2 2z" fill="#ff6f9f"/>'}
];
const ROOM=[['bed','침대','#ff9ec0'],['lamp','램프','#ffc23a'],['rug','러그','#a68cff'],['book','책','#5aa8ff'],['teddy','곰인형','#c8925a'],['piano','피아노','#1f2a5a'],['clock','시계','#ff8a3d'],['star','별','#ffc23a'],['rocket','로켓','#ff6f9f'],['castle','성','#a68cff'],['crown','왕관','#ffc23a']];
const IT={
bed:'<rect x="-44" y="-50" width="8" height="50" rx="3" fill="#a8743f"/><rect x="36" y="-34" width="8" height="34" rx="3" fill="#a8743f"/><rect x="-40" y="-30" width="80" height="18" rx="5" fill="#fff"/><rect x="-14" y="-34" width="56" height="22" rx="6" fill="#ff9ec0"/><rect x="-36" y="-42" width="22" height="13" rx="6" fill="#fff" stroke="#e5d9e0"/><rect x="-40" y="-12" width="80" height="6" fill="#c8925a"/>',
lamp:'<ellipse cx="0" cy="-3" rx="14" ry="4" fill="#5b6796"/><rect x="-2" y="-58" width="4" height="56" fill="#5b6796"/><ellipse cx="0" cy="-52" rx="24" ry="9" fill="#ffe58a" opacity=".55"/><path d="M-18 -56 L18 -56 L10 -80 L-10 -80Z" fill="#ffc23a"/>',
plant:'<path d="M0 -24 q-20 -10 -18 -36 q14 8 18 36z M0 -24 q20 -12 16 -40 q-14 10 -16 40z M0 -24 q-2 -26 4 -46 q8 22 -4 46z" fill="#3cc9a0"/><path d="M-14 -24 H14 L10 0 H-10Z" fill="#e07b4f"/>',
rug:'<ellipse cx="0" cy="-8" rx="46" ry="12" fill="#a68cff"/><ellipse cx="0" cy="-8" rx="34" ry="8" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>',
book:'<rect x="-20" y="-12" width="40" height="12" rx="2" fill="#5aa8ff"/><rect x="-16" y="-24" width="34" height="12" rx="2" fill="#ff6f9f"/><rect x="-18" y="-36" width="36" height="12" rx="2" fill="#ffc23a"/><path d="M-14 -30h28M-12 -18h26M-16 -6h32" stroke="#fff" stroke-width="1.5" opacity=".7"/>',
teddy:'<circle cx="-12" cy="-46" r="7" fill="#c8925a"/><circle cx="12" cy="-46" r="7" fill="#c8925a"/><ellipse cx="0" cy="-14" rx="16" ry="14" fill="#c8925a"/><circle cx="0" cy="-36" r="14" fill="#c8925a"/><ellipse cx="0" cy="-32" rx="6" ry="4.5" fill="#f0d5b0"/><circle cx="-5" cy="-39" r="2" fill="#1f2a5a"/><circle cx="5" cy="-39" r="2" fill="#1f2a5a"/><circle cx="0" cy="-33" r="1.8" fill="#1f2a5a"/><circle cx="-15" cy="-5" r="6" fill="#b07a46"/><circle cx="15" cy="-5" r="6" fill="#b07a46"/>',
piano:'<rect x="-36" y="-56" width="72" height="44" rx="4" fill="#1f2a5a"/><rect x="-32" y="-30" width="64" height="12" fill="#fff"/>'+[-26,-18,-6,2,10,22].map(x=>`<rect x="${x}" y="-30" width="4" height="7" fill="#1f2a5a"/>`).join('')+'<rect x="-32" y="-12" width="6" height="12" fill="#1f2a5a"/><rect x="26" y="-12" width="6" height="12" fill="#1f2a5a"/><circle cx="0" cy="-44" r="5" fill="#ffc23a"/>',
clock:'<circle cx="0" cy="-26" r="24" fill="#ff8a3d"/><circle cx="0" cy="-26" r="19" fill="#fff"/><path d="M0 -26V-40M0 -26h9" stroke="#1f2a5a" stroke-width="3" stroke-linecap="round"/>',
star:'<path d="M0 -62 l9 18 20 3 -15 14 4 20 -18 -10 -18 10 4 -20 -15 -14 20 -3z" fill="#ffc23a" stroke="#e8a300" stroke-width="2"/>',
rocket:'<path d="M-14 -28 l-10 16 h10z M14 -28 l10 16 h-10z" fill="#ff6f9f"/><path d="M0 -80 q16 18 14 52 H-14 q-2 -34 14 -52z" fill="#fff" stroke="#d5e6f5" stroke-width="2"/><circle cx="0" cy="-50" r="6" fill="#5aa8ff"/><path d="M-7 -28 q7 22 14 0" fill="#ffc23a"/>',
castle:'<rect x="-34" y="-44" width="68" height="44" fill="#d9ccff"/><rect x="-40" y="-64" width="18" height="64" fill="#c4b2ff"/><rect x="22" y="-64" width="18" height="64" fill="#c4b2ff"/><path d="M-42 -64 l11 -16 11 16z M20 -64 l11 -16 11 16z" fill="#ff6f9f"/><path d="M-10 0 v-18 a10 10 0 0 1 20 0 v18z" fill="#a68cff"/>',
mic:'<rect x="-2" y="-60" width="4" height="58" fill="#5b6796"/><ellipse cx="0" cy="-2" rx="14" ry="4" fill="#5b6796"/><rect x="-8" y="-82" width="16" height="24" rx="8" fill="#1f2a5a"/><path d="M-8 -74h16M-8 -67h16" stroke="#8a93b8" stroke-width="1.5"/>',
stage:'<path d="M-48 -10 v6 a48 12 0 0 0 96 0 v-6" fill="#d94d7d"/><ellipse cx="0" cy="-10" rx="48" ry="12" fill="#ff6f9f"/><ellipse cx="0" cy="-10" rx="40" ry="8" fill="none" stroke="#ffc23a" stroke-width="2" stroke-dasharray="3 5"/>',
note:'<path d="M-6 -20V-62l26-6v34" stroke="#a68cff" stroke-width="6" fill="none"/><circle cx="-12" cy="-18" r="9" fill="#a68cff"/><circle cx="14" cy="-26" r="9" fill="#a68cff"/>',
crown:'<path d="M-30 -12 L-34 -50 L-16 -32 L0 -56 L16 -32 L34 -50 L30 -12Z" fill="#ffc23a" stroke="#e8a300" stroke-width="2"/><circle cx="0" cy="-30" r="5" fill="#ff6f9f"/><circle cx="-18" cy="-22" r="3.5" fill="#5aa8ff"/><circle cx="18" cy="-22" r="3.5" fill="#3cc9a0"/>'};
const DEFPOS={bed:[318,232],lamp:[372,200],plant:[40,212],rug:[200,248],book:[112,238],teddy:[262,210],piano:[150,190],clock:[330,92],star:[236,66],rocket:[78,252],castle:[372,256],crown:[200,140]};
const ITSAY={bed:'I like my bed!',lamp:'My lamp is on!',plant:'My plant is green!',rug:'A soft rug!',book:'I love books!',teddy:'My teddy bear!',piano:'Play the piano!',clock:'Tick, tock! A clock!',star:'Twinkle, twinkle! A star!',rocket:'My rocket goes up!',castle:'A big castle!',crown:'I am a princess!'};
const WALLS={pink:'#ffd6e6',blue:'#cfe6ff',yellow:'#fff1b8',green:'#d4f5e3',purple:'#e6dcff',white:'#ffffff'};
const FLOORS={brown:'#c8925a',orange:'#f2b880',gray:'#b9c0d4',white:'#efe8dc'};
const VROOM=[['mic','마이크',10],['stage','무대',25],['note','음표',45]];
Object.assign(DEFPOS,{mic:[132,246],stage:[200,254],note:[300,44]});Object.assign(ITSAY,{mic:'Sing into the mic!',stage:'I am a star on the stage!',note:'La, la, la! Music!'});
const VBADGE=[[0,'목소리 아기'],[10,'수다쟁이 새싹'],[30,'수다쟁이'],[60,'영어 수다왕'],[100,'영어 가수']];
/*ROOMFUN*/
const ACTS=[['jump','점프','jumping','점프하고 있어','⬆️','a-jump'],['dance','춤추기','dancing','춤추고 있어','💃','a-dance'],['wave','손 흔들기','waving','손 흔들고 있어','👋','a-wave'],['sit','앉기','sitting','앉아 있어','🪑','a-sit'],['spin','빙글 돌기','spinning','빙글빙글 돌고 있어','🌀','a-spin'],['laugh','웃기','laughing','웃고 있어','😆','a-laugh'],['cry','울기','crying','울고 있어','😭','a-cry'],['eat','먹기','eating','먹고 있어','🍎','a-eat']];
const ITACT={bed:{l:["I'm sleepy.","Good night!"],ko:'졸려요. 잘 자요!',n:'Lulu is sleeping.',nko:'루루가 자고 있어요.',fx:'sleep'},
lamp:{off:{l:['Lights off!',"It's dark."],ko:'불 꺼! 깜깜해요.',n:'The room is dark.',nko:'방이 깜깜해요.'},on:{l:['Lights on!','I can see!'],ko:'불 켜! 잘 보여요!',n:'The room is bright.',nko:'방이 밝아요.'},fx:'lamp'},
plant:{l:['I water my plant.','Grow, grow!'],ko:'화분에 물을 줘요. 쑥쑥 자라라!',n:'Lulu is watering the plant.',nko:'루루가 화분에 물을 주고 있어요.',fx:'water'},
rug:{l:["Let's dance on the rug!"],ko:'러그 위에서 춤추자!',n:'Lulu is dancing.',nko:'루루가 춤추고 있어요.',fx:'dance'},
book:{l:["I'm reading a book.",'Once upon a time...'],ko:'책을 읽고 있어요. 옛날 옛적에…',n:'Lulu is reading.',nko:'루루가 책을 읽고 있어요.',fx:'read'},
teddy:{l:['I love my teddy bear!','Big hug!'],ko:'내 곰인형 정말 좋아! 꼭 안아 줄게!',n:'Lulu is hugging her teddy bear.',nko:'루루가 곰인형을 안고 있어요.',fx:'hug'},
piano:{l:['I can play the piano!'],ko:'나 피아노 칠 수 있어!',n:'Lulu is playing the piano.',nko:'루루가 피아노를 치고 있어요.',fx:'piano'},
clock:{l:['Tick, tock!',"What time is it? It's play time!"],ko:'째깍째깍! 몇 시지? 놀 시간이야!',n:'Lulu is looking at the clock.',nko:'루루가 시계를 보고 있어요.',fx:'look'},
star:{l:['Twinkle, twinkle, little star!'],ko:'반짝반짝 작은 별!',n:'Lulu is singing.',nko:'루루가 노래하고 있어요.',fx:'sparkle'},
rocket:{l:['Three, two, one!','Blast off!'],ko:'셋, 둘, 하나! 발사!',n:'The rocket is flying.',nko:'로켓이 날아가요.',fx:'rocket'},
castle:{l:['I live in a big castle!'],ko:'나는 커다란 성에 살아요!',n:'Lulu is in the castle.',nko:'루루가 성에 있어요.',fx:'sparkle'},
crown:{l:["I'm a princess!"],ko:'나는 공주예요!',n:'Lulu is wearing a crown.',nko:'루루가 왕관을 쓰고 있어요.',fx:'crown'},
mic:{l:['La, la, la! I can sing!'],ko:'랄라라! 나 노래할 수 있어!',n:'Lulu is singing.',nko:'루루가 노래하고 있어요.',fx:'sing'},
stage:{l:["I'm dancing on the stage!"],ko:'무대에서 춤추고 있어요!',n:'Lulu is dancing.',nko:'루루가 춤추고 있어요.',fx:'dance'},
note:{l:['Music, music! La, la, la!'],ko:'음악, 음악! 랄라라!',n:'Lulu is singing.',nko:'루루가 노래하고 있어요.',fx:'sing'}};
const BODY={ears:['These are my ears.','I can hear you!','내 귀예요. 네 말이 들려!'],eyes:['These are my eyes.','I can see you!','내 눈이에요. 네가 보여!'],nose:['This is my nose.','Sniff, sniff!','내 코예요. 킁킁!'],tummy:['This is my tummy.','Hee hee! That tickles!','내 배예요. 히히, 간지러워!'],tail:['This is my tail.',"It's fluffy!",'내 꼬리예요. 복슬복슬해!'],feet:['These are my feet.','Hop, hop!','내 발이에요. 깡충깡충!'],arms:['These are my arms.','I can give you a hug!','내 팔이에요. 안아 줄 수 있어!']};
const TOG=[['hello','인사','👋',[['me','Hi, Lulu!','안녕, 루루!'],['lulu',"Hi! Let's play!",'안녕! 같이 놀자!']]],
['high5','하이파이브','✋',[['me','High five!','하이파이브!'],['lulu','Yay! High five!','야호! 하이파이브!']]],
['dance','같이 춤','💃',[['me',"Let's dance together!",'같이 춤추자!'],['lulu','We are dancing!','우리는 춤추고 있어!'],['bobo','They are dancing.','둘이 춤추고 있어요.']]],
['catch','공놀이','⚽',[['me','Catch!','받아!'],['lulu','I got it!','받았다!'],['lulu','Your turn! Catch!','이번엔 네 차례! 받아!'],['me','I got it!','받았다!']]],
['hide','숨바꼭질','🙈',[['lulu',"Let's play hide and seek!",'숨바꼭질 하자!'],['lulu','Find me!','나를 찾아 봐!']]],
['eat','같이 먹기','🍰',[['me',"Yummy! Let's eat together.",'냠냠! 같이 먹자.'],['bobo','They are eating.','둘이 먹고 있어요.']]],
['read','같이 책','📖',[['lulu',"Let's read a book together.",'같이 책 읽자.'],['bobo','They are reading.','둘이 책을 읽고 있어요.']]],
['sleep','같이 자기','😴',[['me',"I'm sleepy.",'졸려.'],['lulu','Good night!','잘 자!'],['bobo','They are sleeping.','둘이 자고 있어요.']]],
['hug','꼭 안기','🤗',[['lulu','I love you!','사랑해!'],['me','I love you, too!','나도 사랑해!']]]];
const BODYME={hair:['This is my hair.','I like my hair!','내 머리예요. 내 머리가 좋아!'],glasses:['These are my glasses.','I can see you!','내 안경이에요. 네가 잘 보여!'],nose:['This is my nose.','Sniff, sniff!','내 코예요. 킁킁!'],mouth:['This is my mouth.','I can talk!','내 입이에요. 나는 말할 수 있어!'],tummy:['This is my tummy.','Hee hee! That tickles!','내 배예요. 히히, 간지러워!'],hands:['These are my hands.','I can wave!','내 손이에요. 손을 흔들 수 있어!'],feet:['These are my shoes.','They are pink!','내 신발이에요. 분홍색이야!']};
const RFIX=[['lulu','Not here!','여기 없어!'],['me','I found you!','찾았다!'],['lulu','You found me!','들켰다!'],['me','I like it!','마음에 들어!'],['me','Hi! I am here!','안녕! 나 여기 있어!'],['lulu','Whee! Here I am!','슝! 나 여기 있어!'],['lulu',"Hop, hop! I'm walking.",'깡충깡충! 걷고 있어.'],['bobo','Listen and tap!','잘 듣고 눌러요!'],['lulu','Now you tell me!','이제 네가 말해 줘!'],['lulu','OK!','좋아!'],['lulu','That was fun! Thank you!','재미있었어! 고마워!']];
const LOUT={none:['','안 입기','#ffffff',"옷 안 입을래! 나는 토끼니까!"],dress:['a pink dress','분홍 원피스','#ff9ec0','분홍 원피스를 입었어요'],tshirt:['a red T-shirt','빨간 티셔츠','#ff6b6b','빨간 티셔츠를 입었어요'],overalls:['blue overalls','파란 멜빵바지','#5aa8ff','파란 멜빵바지를 입었어요'],sweater:['a green sweater','초록 스웨터','#5fd39a','초록 스웨터를 입었어요'],raincoat:['a yellow raincoat','노란 비옷','#ffd84a','노란 비옷을 입었어요'],pajamas:['purple pajamas','보라 잠옷','#b99cff','보라 잠옷을 입었어요']};
const LHAT={bow:['a bow','리본','#ffc23a','리본을 달았어요'],cap:['a red cap','빨간 모자','#ff6b6b','빨간 모자를 썼어요'],beanie:['a blue hat','파란 털모자','#5aa8ff','파란 털모자를 썼어요'],party:['a party hat','고깔모자','#ff9ec0','고깔모자를 썼어요'],flowers:['a flower crown','꽃 화관','#ff8fb3','꽃 화관을 썼어요']};
const LNONE="No clothes! I'm a bunny!";
const PLANTL={done:[['My plant is happy!','See you tomorrow!'],'오늘은 물을 줬어요. 내일 또 줘요!'],grow:[['Look! A sprout!','새싹이 났어요!'],['Look! More leaves!','잎이 많아졌어요!'],['Look! A bud!','꽃봉오리가 생겼어요!'],['Wow! A flower!','꽃이 피었어요!'],['Wow! Another flower!','꽃이 또 피었어요!']]};
/* 내 방(아이 방): [키, 영어, 한글, 처음부터 있음] — 처음부터 있는 4개 외에는 루루 방처럼 별 7개마다 하나씩 */
const MROOM=[['desk','desk','책상',1],['chair','chair','의자',1],['closet','closet','옷장',1],['bookshelf','bookshelf','책장',1],['backpack','backpack','책가방',0],['computer','computer','컴퓨터',0],['mirror','mirror','거울',0],['toybox','toy box','장난감 상자',0],['doll','doll','인형',0],['ball','ball','공',0],['globe','globe','지구본',0],['picture','picture','가족 사진',0]];
const MIT={
desk:'<rect x="-36" y="-46" width="72" height="7" rx="2" fill="#c8925a"/><rect x="-32" y="-39" width="6" height="39" fill="#a8743f"/><rect x="26" y="-39" width="6" height="39" fill="#a8743f"/><rect x="2" y="-39" width="24" height="16" rx="2" fill="#b98149"/><circle cx="14" cy="-31" r="2" fill="#ffc23a"/><rect x="-26" y="-58" width="9" height="12" rx="2" fill="#5aa8ff"/><path d="M-24 -58 l-2 -9 M-21 -58 v-11 M-18 -58 l2 -8" stroke="#ff6f9f" stroke-width="2.5" stroke-linecap="round"/><rect x="-8" y="-52" width="20" height="6" rx="1" fill="#fff" stroke="#e6d9d2"/>',
chair:'<rect x="-16" y="-72" width="32" height="34" rx="7" fill="#ff9ec0"/><rect x="-19" y="-40" width="38" height="8" rx="3" fill="#ff7fab"/><path d="M-14 -32 V0 M14 -32 V0" stroke="#d9668f" stroke-width="5" stroke-linecap="round"/><path d="M-6 -60 q6 8 12 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
closet:'<rect x="-30" y="-94" width="60" height="90" rx="5" fill="#b99cff"/><path d="M0 -92 V-6" stroke="#8f72e6" stroke-width="2.5"/><circle cx="-6" cy="-50" r="2.8" fill="#ffc23a"/><circle cx="6" cy="-50" r="2.8" fill="#ffc23a"/><path d="M-22 -84 h14 M8 -84 h14" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/><rect x="-28" y="-6" width="8" height="6" fill="#8f72e6"/><rect x="20" y="-6" width="8" height="6" fill="#8f72e6"/>',
bookshelf:'<rect x="-28" y="-82" width="56" height="82" rx="3" fill="#c8925a"/><rect x="-23" y="-77" width="46" height="72" fill="#a8743f"/><path d="M-23 -53 h46 M-23 -29 h46" stroke="#c8925a" stroke-width="4"/><rect x="-20" y="-75" width="7" height="20" fill="#ff6b6b"/><rect x="-12" y="-73" width="6" height="18" fill="#5aa8ff"/><rect x="-5" y="-75" width="8" height="20" fill="#ffc23a"/><rect x="8" y="-70" width="6" height="15" fill="#3cc9a0" transform="rotate(12 11 -62)"/><rect x="-20" y="-50" width="6" height="19" fill="#b99cff"/><rect x="-13" y="-48" width="8" height="17" fill="#ff9ec0"/><circle cx="12" cy="-38" r="7" fill="#ff8a3d"/><rect x="-18" y="-26" width="9" height="19" fill="#3cc9a0"/><rect x="-8" y="-24" width="7" height="17" fill="#ff6b6b"/><rect x="6" y="-25" width="12" height="18" rx="2" fill="#fff"/>',
backpack:'<rect x="-18" y="-46" width="36" height="44" rx="11" fill="#ff6b6b"/><path d="M-9 -46 q9 -13 18 0" stroke="#d94d4d" stroke-width="4" fill="none"/><rect x="-12" y="-26" width="24" height="18" rx="5" fill="#ff8f8f"/><path d="M-12 -21 h24" stroke="#ffc23a" stroke-width="3"/><circle cx="0" cy="-36" r="3" fill="#fff"/>',
computer:'<rect x="-26" y="-60" width="52" height="36" rx="4" fill="#3a4466"/><rect x="-22" y="-56" width="44" height="28" rx="2" fill="#9fd8ff"/><circle cx="-10" cy="-48" r="4" fill="#ffc23a"/><path d="M-20 -30 l10 -9 8 6 8 -10 13 13z" fill="#3cc9a0"/><rect x="-4" y="-24" width="8" height="10" fill="#3a4466"/><rect x="-16" y="-15" width="32" height="5" rx="2" fill="#3a4466"/><rect x="-26" y="-7" width="52" height="7" rx="2" fill="#c8cee0"/><path d="M-22 -4 h44" stroke="#a3abc4" stroke-width="2" stroke-dasharray="3 2"/>',
mirror:'<path d="M-12 0 L0 -26 L12 0" stroke="#e0a940" stroke-width="4" fill="none" stroke-linejoin="round"/><ellipse cx="0" cy="-54" rx="21" ry="29" fill="#ffd27a"/><ellipse cx="0" cy="-54" rx="16" ry="24" fill="#d6f1ff"/><path d="M-7 -67 l8 -8 M-9 -57 l13 -13" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
toybox:'<rect x="-31" y="-36" width="62" height="36" rx="4" fill="#ffc23a"/><path d="M-12 -46 a7 7 0 1 1 1 0z" fill="#c8925a"/><circle cx="-14" cy="-50" r="4" fill="#c8925a"/><rect x="6" y="-48" width="12" height="10" rx="2" fill="#5aa8ff"/><rect x="-33" y="-42" width="66" height="9" rx="3" fill="#ff9f43"/><circle cx="-14" cy="-18" r="7" fill="#ff6f9f"/><path d="M4 -24 l6 11 h-12z" fill="#5aa8ff"/><rect x="16" y="-25" width="9" height="9" fill="#3cc9a0"/>',
doll:'<path d="M-15 0 L0 -30 L15 0Z" fill="#b99cff"/><path d="M-15 0 h30" stroke="#fff" stroke-width="3" stroke-dasharray="2 4"/><circle cx="0" cy="-38" r="11" fill="#ffe0c8"/><path d="M-12 -38 q0 -16 12 -15 q12 -1 12 15 v14 h-4 v-14 q-8 -7 -16 0 v14 h-4z" fill="#c98a5a"/><circle cx="-4" cy="-37" r="1.7" fill="#1f2a5a"/><circle cx="4" cy="-37" r="1.7" fill="#1f2a5a"/><path d="M-3 -32 q3 2 6 0" stroke="#ff6f9f" stroke-width="1.6" fill="none"/><circle cx="9" cy="-49" r="4" fill="#ff6f9f"/>',
ball:'<circle cx="0" cy="-16" r="16" fill="#fff" stroke="#e6d9d2" stroke-width="1.5"/><path d="M0 -16 m-16 0 a16 16 0 0 1 16 -16 v16z" fill="#ff6b6b"/><path d="M0 -16 m16 0 a16 16 0 0 1 -16 16 v-16z" fill="#5aa8ff"/><path d="M0 -32 a16 16 0 0 1 16 16 h-16z" fill="#ffc23a"/><circle cx="-6" cy="-24" r="3" fill="#fff" opacity=".8"/>',
globe:'<path d="M-12 0 h24 l-4 -7 h-16z" fill="#c9a043"/><path d="M0 -7 V-24" stroke="#c9a043" stroke-width="4"/><path d="M-22 -60 a24 24 0 0 0 30 36" stroke="#c9a043" stroke-width="3" fill="none"/><circle cx="0" cy="-46" r="20" fill="#5aa8ff"/><path d="M-12 -58 q9 1 7 10 q-9 5 -13 -3z M3 -42 q11 -4 13 5 q-4 9 -13 4z M-4 -32 q4 -3 6 1z" fill="#3cc9a0"/>',
picture:'<rect x="-26" y="-44" width="52" height="40" rx="3" fill="#ff8a3d"/><rect x="-21" y="-39" width="42" height="30" fill="#fff8e8"/><circle cx="-11" cy="-28" r="4.5" fill="#ffe0c8"/><circle cx="4" cy="-29" r="5" fill="#ffe0c8"/><circle cx="13" cy="-23" r="3.2" fill="#ffe0c8"/><path d="M-16 -10 q5 -12 10 0 M-2 -10 q6 -14 12 0 M9 -10 q4 -8 8 0" fill="#ff9ec0"/><path d="M-4 -46 L0 -54 L4 -46" stroke="#a8743f" stroke-width="2" fill="none"/>'};
const MDEFPOS={desk:[318,228],chair:[272,236],closet:[36,214],bookshelf:[92,206],backpack:[374,208],computer:[318,181],mirror:[140,234],toybox:[62,254],doll:[112,254],ball:[372,254],globe:[92,124],picture:[200,96]};
const MSAY={desk:'This is my desk.',chair:'This is my chair.',closet:'This is my closet.',bookshelf:'This is my bookshelf.',backpack:'This is my backpack.',computer:'This is my computer.',mirror:'This is my mirror.',toybox:'This is my toy box.',doll:'This is my doll.',ball:'This is my ball.',globe:'This is my globe.',picture:'This is my family picture.'};
Object.assign(ITACT,{desk:{l:['I study at my desk.','A, B, C!'],ko:'책상에서 공부해요. 에이, 비, 씨!',n:'Lulu is studying.',nko:'루루가 공부하고 있어요.',fx:'gen',e:'✏️'},
chair:{l:['I sit on my chair.'],ko:'의자에 앉아요.',n:'Lulu is sitting.',nko:'루루가 앉아 있어요.',fx:'gen',e:'✨',an:'a-sit'},
closet:{l:['I open my closet.','So many clothes!'],ko:'옷장을 열어요. 옷이 정말 많아!',n:'Lulu is looking at the clothes.',nko:'루루가 옷을 보고 있어요.',fx:'closet',e:'👗'},
bookshelf:{l:['I pick a book.','I like this one!'],ko:'책을 골라요. 이게 좋아!',n:'Lulu is reading.',nko:'루루가 책을 읽고 있어요.',fx:'gen',e:'📚'},
backpack:{l:['I pack my backpack.','Time for school!'],ko:'가방을 싸요. 학교 갈 시간!',n:'Lulu is packing her backpack.',nko:'루루가 가방을 싸고 있어요.',fx:'gen',e:'🎒',an:'a-jump'},
computer:{l:['I use my computer.','Click, click!'],ko:'컴퓨터를 해요. 딸깍딸깍!',n:'Lulu is using the computer.',nko:'루루가 컴퓨터를 하고 있어요.',fx:'gen',e:'💻'},
mirror:{l:['I look in the mirror.','I look happy!'],ko:'거울을 봐요. 나 기분 좋아 보여!',n:'Lulu is looking in the mirror.',nko:'루루가 거울을 보고 있어요.',fx:'gen',e:'✨',an:'a-laugh'},
toybox:{l:['I open my toy box.','So many toys!'],ko:'장난감 상자를 열어요. 장난감이 정말 많아!',n:'Lulu is playing with toys.',nko:'루루가 장난감을 가지고 놀아요.',fx:'gen',e:'🧸',an:'a-jump'},
doll:{l:['I play with my doll.','Hello, dolly!'],ko:'인형이랑 놀아요. 안녕, 인형아!',n:'Lulu is playing with a doll.',nko:'루루가 인형이랑 놀아요.',fx:'gen',e:'💕',an:'a-sit'},
ball:{l:['I kick the ball!','Goal!'],ko:'공을 뻥 차요! 골인!',n:'Lulu is kicking the ball.',nko:'루루가 공을 차고 있어요.',fx:'gen',e:'⚽',an:'a-jump'},
globe:{l:['I spin the globe.','The world is big!'],ko:'지구본을 돌려요. 세상은 넓어!',n:'Lulu is spinning the globe.',nko:'루루가 지구본을 돌리고 있어요.',fx:'gen',e:'🌍'},
picture:{l:['This is my family.','I love my family!'],ko:'우리 가족이에요. 우리 가족 사랑해!',n:'Lulu is looking at the picture.',nko:'루루가 사진을 보고 있어요.',fx:'gen',e:'❤️'}});
/* 방 이동: 떠날 때 말하는 사람·말, 도착해서 하는 말 */
const ROOMGO={me:{go:['me',"Let's go to my room!",'내 방에 가자!'],hi:[['me','This is my room!','여기는 내 방이야!'],['lulu','Wow! I like your room!','와! 네 방 정말 좋다!']]},lulu:{go:['lulu',"Let's go to my room!",'내 방에 가자!'],hi:[['lulu','Welcome to my room!','내 방에 온 걸 환영해!']]}};
/*/ROOMFUN*/
const MROOMKEYS=new Set(MROOM.map(r=>r[0]));const ROOMKEYS=new Set(ROOM.map(r=>r[0]).concat(VROOM.map(v=>v[0]),['plant']));const has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);

/* ---------- 영어 콘텐츠 (4주 커리큘럼) ---------- */
const ICON={
cat:'<path d="M22 40 L28 14 L44 32Z M78 40 L72 14 L56 32Z" fill="#ff9f43"/><circle cx="50" cy="55" r="32" fill="#ff9f43"/><circle cx="39" cy="50" r="4" fill="#1f2a5a"/><circle cx="61" cy="50" r="4" fill="#1f2a5a"/><path d="M46 60h8l-4 4z" fill="#ff6f9f"/><path d="M18 60h18M18 67h18M64 60h18M64 67h18" stroke="#1f2a5a" stroke-width="2"/>',
hat:'<ellipse cx="50" cy="70" rx="42" ry="10" fill="#5aa8ff"/><path d="M28 70 V34 q22-12 44 0 V70z" fill="#5aa8ff"/><rect x="28" y="56" width="44" height="8" fill="#ff6f9f"/>',
bag:'<path d="M34 36 q0-18 16-18 q16 0 16 18" stroke="#c0392b" stroke-width="6" fill="none"/><rect x="18" y="36" width="64" height="50" rx="10" fill="#ff5a5a"/><rect x="40" y="52" width="20" height="8" rx="3" fill="#ffc23a"/>',
map:'<path d="M12 24 L36 16 L64 26 L88 18 V78 L64 86 L36 76 L12 84Z" fill="#fff2c8" stroke="#c8925a" stroke-width="3"/><path d="M36 16V76M64 26V86" stroke="#e8d29a" stroke-width="3"/><path d="M22 70 q14-20 30-10 t24-26" stroke="#ff6f9f" stroke-width="3" stroke-dasharray="5 5" fill="none"/><path d="M70 28l10 10M80 28l-10 10" stroke="#e8452c" stroke-width="4"/>',
pig:'<path d="M24 34 L30 16 L42 30Z M76 34 L70 16 L58 30Z" fill="#ff9ec0"/><circle cx="50" cy="54" r="34" fill="#ffb3cb"/><ellipse cx="50" cy="62" rx="14" ry="10" fill="#ff8fb3"/><circle cx="45" cy="62" r="3" fill="#c2185b"/><circle cx="55" cy="62" r="3" fill="#c2185b"/><circle cx="38" cy="46" r="4" fill="#1f2a5a"/><circle cx="62" cy="46" r="4" fill="#1f2a5a"/>',
fish:'<path d="M70 50 L92 32 V68Z" fill="#3c8dde"/><ellipse cx="44" cy="50" rx="32" ry="22" fill="#5aa8ff"/><circle cx="30" cy="45" r="4" fill="#1f2a5a"/><path d="M48 36 q8 14 0 28" stroke="#3c8dde" stroke-width="3" fill="none"/>',
six:'<rect x="14" y="14" width="72" height="72" rx="14" fill="#fff" stroke="#a68cff" stroke-width="4"/>'+[[34,32],[34,50],[34,68],[66,32],[66,50],[66,68]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="#a68cff"/>`).join(''),
lips:'<path d="M14 50 q18-22 36-10 q18-12 36 10 q-18 26-36 26 q-18 0-36-26z" fill="#ff4f7b"/><path d="M14 50 q36 8 72 0" stroke="#c2185b" stroke-width="3" fill="none"/>',
dog:'<ellipse cx="22" cy="48" rx="12" ry="24" fill="#8b5a2b"/><ellipse cx="78" cy="48" rx="12" ry="24" fill="#8b5a2b"/><circle cx="50" cy="52" r="30" fill="#c8925a"/><ellipse cx="50" cy="66" rx="14" ry="10" fill="#f0d5b0"/><ellipse cx="50" cy="60" rx="6" ry="4.5" fill="#1f2a5a"/><circle cx="39" cy="46" r="4" fill="#1f2a5a"/><circle cx="61" cy="46" r="4" fill="#1f2a5a"/>',
box:'<path d="M14 36 L50 22 L86 36 L50 50Z" fill="#e0b07a"/><path d="M14 36 V74 L50 88 V50Z" fill="#c8925a"/><path d="M86 36 V74 L50 88 V50Z" fill="#a8743f"/>',
sock:'<path d="M38 12 H64 V56 q0 8 8 12 l10 6 q8 6 2 14 q-6 6-16 2 L36 82 q-10-6-8-18 L38 56Z" fill="#3cc9a0"/><rect x="38" y="12" width="26" height="10" fill="#2a9d7c"/>',
pot:'<path d="M50 6 q-6 8 0 14 M62 8 q-6 8 0 14 M38 8 q-6 8 0 14" stroke="#aeb8e8" stroke-width="3" fill="none"/><rect x="18" y="34" width="64" height="8" rx="4" fill="#5b6796"/><path d="M22 42 H78 V76 q0 10-10 10 H32 q-10 0-10-10Z" fill="#7a86b8"/><rect x="6" y="48" width="14" height="6" rx="3" fill="#5b6796"/><rect x="80" y="48" width="14" height="6" rx="3" fill="#5b6796"/>',
red:'<path d="M50 12 C70 12 74 26 84 30 C94 36 88 52 86 60 C84 74 72 88 54 86 C36 90 18 80 16 62 C12 48 20 40 22 30 C26 18 38 12 50 12Z" fill="#e8452c"/><circle cx="38" cy="38" r="6" fill="#fff" opacity=".5"/>',
bed:'<rect x="10" y="30" width="10" height="56" rx="3" fill="#a8743f"/><rect x="80" y="50" width="10" height="36" rx="3" fill="#a8743f"/><rect x="14" y="54" width="72" height="20" rx="4" fill="#5aa8ff"/><rect x="22" y="44" width="22" height="12" rx="6" fill="#fff" stroke="#d5e6f5"/><rect x="40" y="48" width="46" height="10" rx="4" fill="#ff9ec0"/>',
hen:'<path d="M50 24 q2-10 8-6 q6-6 9 3 q3 6-3 7z" fill="#e8452c"/><ellipse cx="46" cy="62" rx="30" ry="22" fill="#fff" stroke="#e0d6c8" stroke-width="2"/><circle cx="60" cy="38" r="13" fill="#fff" stroke="#e0d6c8" stroke-width="2"/><path d="M72 38 l10 4 -10 4z" fill="#ffc23a"/><circle cx="63" cy="35" r="3" fill="#1f2a5a"/><path d="M30 60 q10 10 22 0" stroke="#e0d6c8" stroke-width="3" fill="none"/><path d="M40 84v8M52 84v8" stroke="#ffc23a" stroke-width="4"/>',
pen:'<g transform="rotate(-40 50 50)"><rect x="40" y="10" width="20" height="62" rx="4" fill="#5aa8ff"/><rect x="40" y="18" width="20" height="8" fill="#3c8dde"/><path d="M40 72 L50 92 L60 72Z" fill="#f0d5b0"/><path d="M47 86 L50 92 L53 86Z" fill="#1f2a5a"/></g>'};
const KO={cat:'고양이',hat:'모자',bag:'가방',map:'지도',pig:'돼지',fish:'물고기',six:'여섯',lips:'입술',dog:'강아지',box:'상자',sock:'양말',pot:'냄비',red:'빨간색',bed:'침대',hen:'암탉',pen:'펜'};
/* ---------- 8주 40레슨 커리큘럼 ---------- */
/* 단어: [끝소리 조각(없으면 단어 그대로 3번), 그림, 뜻] */
const WD={
cat:['at','🐱','고양이'],hat:['at','👒','모자'],map:['ap','🗺️','지도'],bag:['ag','👜','가방'],van:['an','🚐','승합차'],can:['an','🥫','깡통'],
bat:['at','🦇','박쥐'],rat:['at','🐀','쥐'],ant:['','🐜','개미'],pan:['an','🍳','프라이팬'],ham:['am','🍖','햄'],dad:['ad','👨','아빠'],cap:['ap','🧢','캡모자'],nap:['ap','😴','낮잠'],
pig:['ig','🐷','돼지'],fish:['ish','🐟','물고기'],six:['ix','6️⃣','여섯'],gift:['ift','🎁','선물'],kid:['id','🧒','아이'],milk:['ilk','🥛','우유'],pin:['in','📌','핀'],lips:['ips','👄','입술'],zip:['ip','🤐','지퍼'],
hit:['it','⚾','치다'],win:['in','🏆','이기다'],fist:['ist','👊','주먹'],dig:['ig','⛏️','파다'],hill:['ill','⛰️','언덕'],
box:['ox','📦','상자'],fox:['ox','🦊','여우'],sock:['ock','🧦','양말'],dog:['og','🐶','강아지'],frog:['og','🐸','개구리'],log:['og','🪵','통나무'],pot:['ot','🍲','냄비'],hot:['ot','🔥','뜨거운'],rock:['ock','🪨','바위'],
clock:['ock','⏰','시계'],lock:['ock','🔒','자물쇠'],mom:['om','👩','엄마'],ox:['','🐂','황소'],pop:['op','🎈','펑'],
hen:['en','🐔','암탉'],red:['ed','🔴','빨간색'],bed:['ed','🛏️','침대'],egg:['eg','🥚','달걀'],ten:['en','🔟','열'],pen:['en','🖊️','펜'],net:['et','🥅','골대 그물'],
sun:['un','☀️','해'],bus:['us','🚌','버스'],run:['un','🏃','달리다'],bug:['ug','🐛','벌레'],cup:['up','☕','컵'],hug:['ug','🤗','안아주기'],duck:['uck','🦆','오리'],nut:['ut','🥜','땅콩'],truck:['uck','🚚','트럭'],
ship:['ip','🚢','배'],shell:['ell','🐚','조개껍데기'],sheep:['eep','🐑','양'],chick:['ick','🐥','병아리'],cheese:['','🧀','치즈'],chair:['air','🪑','의자'],
three:['ee','3️⃣','셋'],bath:['ath','🛁','목욕'],thumb:['','👍','엄지'],whale:['ale','🐳','고래'],what:['','❓','무엇'],white:['','⚪','하얀색'],chips:['ips','🍟','감자튀김'],shoe:['oo','👟','신발'],
flag:['ag','🚩','깃발'],flower:['ower','🌸','꽃'],star:['ar','⭐','별'],snake:['ake','🐍','뱀'],snow:['','❄️','눈'],train:['ain','🚂','기차'],tree:['ee','🌳','나무'],drum:['um','🥁','북'],
crab:['ab','🦀','게'],swim:['im','🏊','수영하다'],spoon:['oon','🥄','숟가락'],block:['ock','🧱','블록'],blue:['oo','🔵','파란색'],black:['ack','⚫','검은색'],
cake:['ake','🎂','케이크'],game:['','🎮','게임'],plate:['ate','🍽️','접시'],bike:['ike','🚲','자전거'],kite:['','🪁','연'],five:['','5️⃣','다섯'],
bone:['','🦴','뼈다귀'],nose:['','👃','코'],rose:['','🌹','장미'],cube:['','🧊','얼음 조각'],huge:['','🐘','아주 큰'],cute:['','🥰','귀여운'],plane:['','✈️','비행기'],smile:['','😊','미소'],home:['','🏠','집'],
rain:['ain','🌧️','비'],boat:['oat','⛵','배(보트)'],coat:['oat','🧥','코트'],moon:['oon','🌙','달'],book:['ook','📖','책'],look:['ook','👀','보다'],bee:['ee','🐝','벌'],seed:['eed','🌱','씨앗'],feet:['eet','🦶','발'],
car:['ar','🚗','자동차'],corn:['orn','🌽','옥수수'],farm:['arm','🚜','농장'],bird:['','🐦','새'],girl:['','👧','여자아이'],shirt:['','👕','셔츠']};
/* 레슨: [영어 제목, 한국어 제목, 소리 포인트, 단어, 이야기(누가|영어|한국어|그림) — ?는 아이가 대답하는 줄, :sad는 슬픈 표정] */
const LS=[
['Hi, Lulu!','안녕, 루루!','a',['cat','hat','map'],`lulu|Hi! I'm Lulu!|안녕! 나는 루루야!
bobo|Hi! I'm Bobo!|안녕! 나는 보보야!
pip|Meow! I'm Pip. I'm a cat!|야옹! 나는 핍. 나는 고양이야!|cat
lulu|Look! A hat!|봐! 모자야!|hat
bobo|And a map!|그리고 지도도!|map
?lulu|Say, hi!|"Hi!" 하고 인사해 봐!
all|Bye-bye! See you tomorrow!|안녕! 내일 또 만나!`],
['Happy Bobo','행복한 보보','a',['bag','van','can'],`bobo:sad|I'm sad.|나 슬퍼.
lulu:sad|Oh no! Bobo is sad.|이런! 보보가 슬프대.
pip|Look! A bag!|봐! 가방이야!|bag
bobo|A bag? I'm happy!|가방? 나 행복해!|bag
lulu|A can in the van!|승합차 안에 깡통이 있어!|van
?lulu|Are you happy? Say, I'm happy!|너도 행복해? "I'm happy!" 말해 봐!
all|Yay! See you tomorrow!|야호! 내일 또 만나!`],
['Bat and Ant','박쥐와 개미','a',['bat','rat','ant'],`lulu|Look up! A bat!|위를 봐! 박쥐야!|bat
bobo|A bat? Ah! A rat!|박쥐? 앗! 쥐다!|rat
pip|Meow! I like rats!|야옹! 나 쥐 좋아해!|rat
lulu|Look down! An ant!|아래를 봐! 개미야!|ant
bobo|A tiny ant! Hi, ant!|작은 개미! 안녕, 개미야!|ant
?lulu|What is it? Say, an ant!|이게 뭐야? "An ant!" 말해 봐!|ant
all|Bye-bye! See you tomorrow!|안녕! 내일 또 만나!`],
["Dad's Pan",'아빠의 프라이팬','a',['pan','ham','dad'],`lulu|I'm hungry!|나 배고파!
bobo|Look! Dad has a pan!|봐! 아빠가 프라이팬을 들고 있어!|pan
pip|Ham! Ham in the pan!|햄! 프라이팬에 햄!|ham
lulu|Yummy! Thank you, Dad!|맛있다! 고마워요, 아빠!|dad
bobo|Yum, yum, yum!|냠, 냠, 냠!
?lulu|Is it yummy? Say, yummy!|맛있어? "Yummy!" 말해 봐!|ham
all|See you tomorrow!|내일 또 만나!`],
['Where Is My Cap?','내 모자 어디 있지?','a',['cap','nap','bag'],`bobo|Where is my cap?|내 모자 어디 있지?|cap
lulu|Is it in the bag?|가방 안에 있나?|bag
pip|No! Pip has the cap!|아니! 핍이 모자를 갖고 있어!|cap
bobo|Pip! My cap!|핍! 내 모자!
pip|Sorry! I want a nap.|미안! 나 낮잠 자고 싶어.|nap
?lulu|Say, nap time!|"Nap time!" 말해 봐!|nap
all|Good night! See you tomorrow!|잘 자! 내일 또 만나!`],
['I Like Pigs','나는 돼지가 좋아','i',['pig','fish','six'],`lulu|Look! A pig!|봐! 돼지야!|pig
bobo|A big pig! I like pigs!|큰 돼지! 나는 돼지가 좋아!|pig
pip|I like fish!|나는 물고기가 좋아!|fish
lulu|One, two, three, four, five, six! Six fish!|하나, 둘… 여섯! 물고기 여섯 마리!|six
?lulu|What do you like? Say, I like fish!|너는 뭐가 좋아? "I like fish!" 말해 봐!
all|See you tomorrow!|내일 또 만나!`],
['A Gift for Pip','핍의 선물','i',['gift','milk','kid'],`lulu|Pip! A gift for you!|핍! 너한테 주는 선물이야!|gift
pip|A gift? For me?|선물? 나한테?|gift
bobo|Open it, Pip!|열어 봐, 핍!
pip|Milk! I like milk!|우유다! 나 우유 좋아해!|milk
bobo|I am a big kid! I like milk, too!|나는 큰 아이야! 나도 우유 좋아해!|kid
?pip|Say, thank you!|"Thank you!" 말해 봐!
all|See you tomorrow!|내일 또 만나!`],
['Zip It!','입을 닫아!','i',['lips','zip','pin'],`bobo|Ha ha ha! Ho ho ho!|하하하! 호호호!
lulu|Bobo! Shh! Zip your lips!|보보! 쉿! 입을 닫아!|lips
bobo|Zip! Zip! OK!|쭉! 쭉! 알았어!|zip
pip|Look! A pin! A red pin!|봐! 핀이야! 빨간 핀!|pin
bobo|Wow! Ha ha... oops!|우와! 하하… 이런!
?lulu|Say, zip it!|"Zip it!" 말해 봐!|zip
all|See you tomorrow!|내일 또 만나!`],
['Bobo Can Hit!','보보가 공을 쳐요!','i',['hit','win','fist'],`lulu|Let's play ball!|공놀이 하자!
bobo|I can hit! Hit, hit, hit!|나 칠 수 있어! 탁, 탁, 탁!|hit
pip|Wow! Bobo can hit!|우와! 보보가 잘 친다!|hit
lulu|Bobo wins! Yay!|보보가 이겼다! 야호!|win
bobo|Fist bump!|주먹 인사!|fist
?lulu|Say, I can hit!|"I can hit!" 말해 봐!|hit
all|See you tomorrow!|내일 또 만나!`],
['Dig, Dig, Dig!','파자, 파자!','i',['dig','hill','fish'],`bobo|Let's dig! Dig, dig, dig!|파자! 파, 파, 파!|dig
lulu|Up the hill!|언덕 위로!|hill
pip|Look! A fish in the hill?|봐! 언덕에 물고기가?|fish
bobo|Ha ha! It's a fish toy!|하하! 물고기 장난감이야!
lulu|Silly Bobo!|엉뚱한 보보!
?lulu|Say, dig, dig, dig!|"Dig, dig, dig!" 말해 봐!|dig
all|See you tomorrow!|내일 또 만나!`],
['Where Is Pip?','핍은 어디 있지?','o',['box','fox','sock'],`lulu|Where is Pip?|핍이 어디 있지?
bobo|Is Pip in the box?|핍이 상자 안에 있나?|box
lulu|No! It's a fox in the box!|아니! 상자 안에 여우가 있어!|fox
pip|Meow! I'm in the sock!|야옹! 나 양말 안에 있어!|sock
bobo|A cat in a sock! Ha ha!|양말 속 고양이! 하하!|sock
?lulu|Where is Pip? Say, in the sock!|핍은 어디 있어? "In the sock!" 말해 봐!|sock
all|See you tomorrow!|내일 또 만나!`],
['Hop, Hop, Hop!','깡충깡충!','o',['dog','frog','log'],`lulu|Look! A dog!|봐! 강아지야!|dog
bobo|The dog can hop! Hop, hop, hop!|강아지가 깡충깡충 뛰어!|dog
pip|A frog can hop, too!|개구리도 뛸 수 있어!|frog
lulu|The frog is on the log!|개구리가 통나무 위에 있어!|log
bobo|I can hop! Hop... oops!|나도 뛸 수 있어! 깡충… 이런!
?lulu|Can you hop? Say, I can hop!|너도 뛸 수 있어? "I can hop!" 말해 봐!
all|See you tomorrow!|내일 또 만나!`],
['Hot, Hot, Hot!','앗, 뜨거워!','o',['pot','hot','rock'],`lulu|Mom makes soup in a pot.|엄마가 냄비에 수프를 만들어.|pot
bobo|Can I have some? I'm hungry!|나도 먹어도 돼? 배고파!
pip|Stop! It's hot!|멈춰! 뜨거워!|hot
bobo|Hot, hot, hot! Ouch!|뜨거워, 뜨거워! 앗!|hot
lulu|Sit on the rock and wait.|바위에 앉아서 기다려.|rock
?lulu|Is it hot? Say, it's hot!|뜨거워? "It's hot!" 말해 봐!|hot
all|See you tomorrow!|내일 또 만나!`],
['Tick, Tock','째깍째깍','o',['clock','lock','mom'],`lulu|Tick, tock! Look at the clock!|째깍째깍! 시계 좀 봐!|clock
bobo|It's time for bed!|잘 시간이야!|clock
pip|Mom! Lock the door!|엄마! 문 잠가요!|lock
lulu|Good night, Mom!|안녕히 주무세요, 엄마!|mom
bobo|Good night, clock! Ha ha!|잘 자, 시계야! 하하!
?lulu|Say, good night, Mom!|"Good night, Mom!" 말해 봐!|mom
all|See you tomorrow!|내일 또 만나!`],
['Pop!','펑!','o',['ox','pop','fox'],`lulu|Look! A big ox!|봐! 커다란 황소야!|ox
bobo|And a fox on the ox!|그리고 황소 위에 여우!|fox
pip|The fox has a red balloon.|여우가 빨간 풍선을 갖고 있어.|pop
bobo|Pop! Oh no!|펑! 이런!|pop
lulu|Ha ha! It's OK, fox!|하하! 괜찮아, 여우야!
?lulu|Say, pop!|"Pop!" 말해 봐!|pop
all|See you tomorrow!|내일 또 만나!`],
['The Red Hen','빨간 암탉','e',['hen','bed','egg'],`lulu|Look! A red hen!|봐! 빨간 암탉이야!|hen
bobo|The hen is on my bed!|암탉이 내 침대 위에 있어!|bed
pip|Get off the bed, hen!|침대에서 내려와, 암탉아!
lulu|Look! The hen has an egg!|봐! 암탉이 알을 낳았어!|egg
bobo|An egg on my bed? Wow!|내 침대에 알이? 우와!|egg
?lulu|What color is the hen? Say, red!|암탉은 무슨 색이야? "Red!" 말해 봐!|red
all|See you tomorrow!|내일 또 만나!`],
['Ten Pens','펜 열 개','e',['ten','pen','net'],`lulu|I have ten pens!|나 펜이 열 개 있어!|pen
bobo|Ten? Let me count! One, two... ten!|열 개? 세어 볼게! 하나, 둘… 열!|ten
pip|I want a pen, too!|나도 펜 갖고 싶어!|pen
lulu|Here you are, Pip!|여기 있어, 핍!|pen
bobo|Let's play! Kick it in the net!|놀자! 골대에 차 넣어!|net
?lulu|Say, here you are!|"Here you are!" 말해 봐!
all|See you tomorrow!|내일 또 만나!`],
['Run to the Bus!','버스로 뛰어!','u',['sun','bus','run'],`lulu|The sun is up! Good morning!|해가 떴어! 좋은 아침!|sun
bobo|Oh no! The bus! Run, run, run!|이런! 버스다! 뛰어, 뛰어!|run
pip|Wait for me!|나 기다려!
lulu|We are on the bus! Yay!|우리 버스에 탔어! 야호!|bus
bobo|I'm hot. Too much sun!|더워. 햇볕이 너무 세!|sun
?lulu|Say, good morning!|"Good morning!" 말해 봐!|sun
all|See you tomorrow!|내일 또 만나!`],
['A Bug in My Cup','컵 속의 벌레','u',['bug','cup','hug'],`bobo|I want juice in my cup.|내 컵에 주스 마시고 싶어.|cup
pip|Wait! A bug in the cup!|잠깐! 컵 안에 벌레가 있어!|bug
bobo|Eek! A bug! Help!|으악! 벌레다! 도와줘!|bug
lulu|It's a little bug. Bye, bug!|작은 벌레야. 잘 가, 벌레야!
bobo|Thank you, Lulu! Hug!|고마워, 루루! 안아 줄게!|hug
?lulu|Say, I love you!|"I love you!" 말해 봐!|hug
all|See you tomorrow!|내일 또 만나!`],
['Look Out, Duck!','조심해, 오리야!','u',['duck','nut','truck'],`lulu|Look! A duck!|봐! 오리야!|duck
bobo|The duck has a nut.|오리가 땅콩을 갖고 있어.|nut
pip|Quack, quack! Yum!|꽥꽥! 냠!|duck
lulu|Look out! A big truck!|조심해! 큰 트럭이야!|truck
bobo|Run, duck, run!|뛰어, 오리야, 뛰어!
?lulu|Say, look out!|"Look out!" 말해 봐!|truck
all|See you tomorrow!|내일 또 만나!`],
['A Ship at Sea','바다 위의 배','sh',['ship','shell','sheep'],`lulu|Let's go to the sea on a ship!|배 타고 바다에 가자!|ship
bobo|I see a shell on the sand.|모래 위에 조개껍데기가 보여.|shell
pip|Shh! Can you hear the sea?|쉿! 바다 소리 들려?|shell
lulu|Look! A sheep on the ship!|봐! 배 위에 양이 있어!|sheep
bobo|A sheep on a ship? That's silly!|배 위에 양이? 웃기다!|sheep
?lulu|What do you see? Say, I see a ship!|뭐가 보여? "I see a ship!" 말해 봐!|ship
all|See you tomorrow!|내일 또 만나!`],
['Cheese, Please!','치즈 주세요!','ch',['chick','cheese','chair'],`lulu|A little chick is on my chair.|작은 병아리가 내 의자 위에 있어.|chick
pip|Cheep, cheep! The chick is hungry.|삐약삐약! 병아리가 배고프대.|chick
bobo|Does the chick like cheese?|병아리가 치즈를 좋아할까?|cheese
lulu|No, chicks eat seeds, Bobo!|아니, 병아리는 씨앗을 먹어, 보보!|chair
bobo|Then I will eat the cheese! Yum!|그럼 내가 치즈 먹을래! 냠!|cheese
?lulu|Say, cheese, please!|"Cheese, please!" 말해 봐!|cheese
all|See you tomorrow!|내일 또 만나!`],
['Bath Time','목욕 시간','th',['three','bath','thumb'],`lulu|It's bath time!|목욕 시간이야!|bath
bobo|One, two, three! Three friends in the bath!|하나, 둘, 셋! 욕조에 친구 셋!|three
pip:sad|No! I don't like water!|싫어! 나 물 싫어해!
lulu|Come on, Pip. It's warm!|이리 와, 핍. 따뜻해!|bath
pip|Hmm... OK! Thumbs up!|음… 좋아! 최고!|thumb
?lulu|Do you like baths? Say, thumbs up!|목욕 좋아해? "Thumbs up!" 말해 봐!|thumb
all|See you tomorrow!|내일 또 만나!`],
['What Is That?','저건 뭐야?','wh',['what','whale','white'],`lulu|What is that in the sea?|바다에 있는 저건 뭐야?|what
bobo|It's a big whale!|커다란 고래야!|whale
pip|What color is the whale?|고래는 무슨 색이야?|whale
lulu|It's blue and white!|파란색이랑 하얀색이야!|white
bobo|Hello, whale! Can we swim with you?|안녕, 고래야! 같이 수영해도 돼?|whale
?lulu|Say, what is that?|"What is that?" 말해 봐!|what
all|See you tomorrow!|내일 또 만나!`],
['Fish and Chips','피시 앤 칩스','sh · ch',['chips','fish','shoe'],`bobo|I'm so hungry! Let's eat!|너무 배고파! 먹자!
lulu|I want fish and chips!|피시 앤 칩스 먹고 싶어!|chips
pip|Fish? I want fish, too!|생선? 나도 생선 먹을래!|fish
bobo|Oops! I have chips on my shoe!|이런! 신발에 감자튀김이 묻었어!|shoe
lulu|Ha ha! Silly Bobo!|하하! 엉뚱한 보보!
?lulu|What do you want? Say, I want chips!|뭐 먹고 싶어? "I want chips!" 말해 봐!|chips
all|See you tomorrow!|내일 또 만나!`],
['The Frog on the Flag','깃발 위의 개구리','fl · fr',['flag','flower','frog'],`lulu|Look at the flowers in the park!|공원에 있는 꽃들 좀 봐!|flower
bobo|I see a frog on a flag!|깃발 위에 개구리가 보여!|flag
pip|The frog can jump so high!|개구리가 정말 높이 뛸 수 있어!|frog
lulu|Jump, frog, jump!|뛰어, 개구리야, 뛰어!|frog
bobo|Now the frog is on a flower!|이제 개구리가 꽃 위에 있어!|flower
?lulu|Where is the frog? Say, on a flower!|개구리는 어디 있어? "On a flower!" 말해 봐!|flower
all|See you tomorrow!|내일 또 만나!`],
['Snow and Stars','눈과 별','st · sn',['star','snow','snake'],`lulu|It's night. I can see a star.|밤이야. 별이 보여.|star
bobo|Look! It's snowing! Snow, snow!|봐! 눈이 와! 눈, 눈!|snow
pip|Brr! It's so cold!|으으! 너무 추워!|snow
bobo|Eek! Is that a snake?|으악! 저거 뱀이야?|snake
lulu|No, Bobo. It's your scarf!|아니야, 보보. 네 목도리야!
?lulu|Say, I can see a star!|"I can see a star!" 말해 봐!|star
all|See you tomorrow!|내일 또 만나!`],
['Train Trip','기차 여행','tr · dr',['train','tree','drum'],`lulu|Let's go on a train trip!|기차 여행 가자!|train
bobo|Choo, choo! The train is fast!|칙칙폭폭! 기차가 빨라!|train
pip|I can see big trees!|큰 나무들이 보여!|tree
bobo|Let's play the drum! Boom, boom!|북 치자! 둥, 둥!|drum
lulu|Bobo, shh! Be quiet on the train!|보보, 쉿! 기차에서는 조용히 해야 해!|train
?lulu|Say, choo, choo!|"Choo, choo!" 말해 봐!|train
all|See you tomorrow!|내일 또 만나!`],
['At the Beach','바닷가에서','cr · sw · sp',['crab','swim','spoon'],`lulu|We are at the beach!|우리 바닷가에 왔어!
bobo|Let's swim! Swim, swim, swim!|수영하자! 첨벙첨벙!|swim
pip:sad|Ouch! A crab!|아야! 게다!|crab
lulu|The crab is small. It's OK, Pip.|게는 작아. 괜찮아, 핍.|crab
bobo|I'm hungry. Where is my spoon?|배고파. 내 숟가락 어디 있지?|spoon
?lulu|Can you swim? Say, I can swim!|수영할 수 있어? "I can swim!" 말해 봐!|swim
all|See you tomorrow!|내일 또 만나!`],
['Block Tower','블록 탑','bl',['block','blue','black'],`lulu|Let's play with blocks!|블록 가지고 놀자!|block
bobo|I want the blue blocks.|나는 파란 블록이 좋아.|blue
pip|I want the black blocks.|나는 검은 블록이 좋아.|black
lulu|Let's make a big tower! Up, up, up!|큰 탑을 만들자! 위로, 위로!|block
bobo:sad|Oh no! It fell down!|이런! 무너졌어!
?lulu|What color do you like? Say, I like blue!|무슨 색 좋아해? "I like blue!" 말해 봐!|blue
all|See you tomorrow!|내일 또 만나!`],
['A Cake for Lulu','루루의 생일 케이크','a_e',['cake','plate','game'],`bobo|Today is Lulu's birthday!|오늘은 루루 생일이야!
pip|Let's make a big cake for her.|루루를 위해 큰 케이크를 만들자.|cake
bobo|I will put the cake on a plate.|내가 케이크를 접시에 놓을게.|plate
lulu|Wow! A cake for me? Thank you!|우와! 나를 위한 케이크? 고마워!|cake
pip|Let's play a game after the cake!|케이크 먹고 게임하자!|game
?bobo|Say, happy birthday, Lulu!|"Happy birthday, Lulu!" 말해 봐!|cake
all|See you tomorrow!|내일 또 만나!`],
['Bikes and Kites','자전거와 연','i_e',['bike','kite','five'],`lulu|I like to ride my bike in the park.|나는 공원에서 자전거 타는 게 좋아.|bike
bobo|I have a kite. Let's fly it!|나 연 있어. 날리자!|kite
pip|The kite is up in the sky!|연이 하늘 높이 떴어!|kite
lulu|One, two, three, four, five! Five kites!|하나, 둘… 다섯! 연이 다섯 개!|five
bobo|This is the best day ever!|오늘 최고의 날이야!
?lulu|What do you like? Say, I like my bike!|뭐 좋아해? "I like my bike!" 말해 봐!|bike
all|See you tomorrow!|내일 또 만나!`],
['A Rose for Lulu','루루에게 장미를','o_e',['bone','nose','rose'],`lulu|The dog has a bone.|강아지가 뼈다귀를 갖고 있어.|bone
bobo|Sniff, sniff! The dog has a big nose.|킁킁! 강아지는 코가 커.|nose
pip|Look! The dog found a rose!|봐! 강아지가 장미를 찾았어!|rose
lulu|A rose for me? You are so sweet!|나한테 장미를? 정말 다정하다!|rose
bobo|Achoo! The rose tickles my nose!|에취! 장미가 코를 간지럽혀!|nose
?lulu|Say, you are so sweet!|"You are so sweet!" 말해 봐!|rose
all|See you tomorrow!|내일 또 만나!`],
['A Huge Ice Cube','커다란 얼음','u_e',['cube','huge','cute'],`bobo:sad|It's so hot today!|오늘 너무 더워!
lulu|Here is an ice cube for you.|여기 얼음 하나 줄게.|cube
pip|Look at the huge elephant! It is hot, too.|커다란 코끼리 좀 봐! 코끼리도 더운가 봐.|huge
bobo|Let's give the elephant a huge ice cube!|코끼리한테 커다란 얼음을 주자!|cube
lulu|Aww, the elephant is so cute!|아, 코끼리 너무 귀엽다!|cute
?lulu|Say, so cute!|"So cute!" 말해 봐!|cute
all|See you tomorrow!|내일 또 만나!`],
['Going Home','집으로 가는 길','a_e · i_e · o_e',['plane','smile','home'],`lulu|We are going home on a plane!|우리 비행기 타고 집에 가!|plane
bobo|The plane is so fast! Whoosh!|비행기가 정말 빨라! 슝!|plane
pip:sad|I am a little scared.|나 조금 무서워.
lulu|It's OK, Pip. Look at me and smile.|괜찮아, 핍. 나를 보고 웃어 봐.|smile
pip|OK! I can smile now. We are home!|좋아! 이제 웃을 수 있어. 집에 왔다!|home
?lulu|Say, it's OK!|"It's OK!" 말해 봐!|smile
all|See you tomorrow!|내일 또 만나!`],
['A Rainy Day','비 오는 날','ai · oa',['rain','coat','boat'],`lulu|Oh no, it's raining today.|이런, 오늘 비가 와.|rain
bobo|Put on your coat, Pip!|핍, 코트 입어!|coat
pip|Let's make a paper boat!|종이배 만들자!|boat
lulu|Our boat can float on the water!|우리 배가 물 위에 떠!|boat
bobo|I love rainy days!|나는 비 오는 날이 좋아!|rain
?lulu|How is the weather? Say, it's raining!|날씨 어때? "It's raining!" 말해 봐!|rain
all|See you tomorrow!|내일 또 만나!`],
['Good Night, Moon','잘 자, 달님','oo',['moon','book','look'],`lulu|Look! The moon is so big tonight.|봐! 오늘 밤 달이 정말 커.|moon
bobo|Let's read a book about the moon.|달에 관한 책을 읽자.|book
pip|Can we go to the moon?|우리 달에 갈 수 있어?|moon
lulu|Maybe one day! Look at the stars, too.|언젠가는! 별들도 봐.|look
bobo|Good night, moon. Good night, book.|잘 자, 달님. 잘 자, 책아.|book
?lulu|Say, good night, moon!|"Good night, moon!" 말해 봐!|moon
all|See you tomorrow!|내일 또 만나!`],
['Grow, Seed, Grow!','자라라, 씨앗아!','ee',['bee','seed','feet'],`lulu|I see a bee on the tree.|나무 위에 벌이 보여.|bee
bobo|Buzz, buzz! Will the bee sting me?|윙윙! 벌이 나를 쏠까?|bee
lulu|No, the bee wants flowers. Let's plant a seed.|아니, 벌은 꽃을 좋아해. 씨앗을 심자.|seed
pip|I can dig with my feet!|나는 발로 땅을 팔 수 있어!|feet
bobo|Grow, seed, grow!|자라라, 씨앗아, 자라라!|seed
?lulu|Say, grow, seed, grow!|"Grow, seed, grow!" 말해 봐!|seed
all|See you tomorrow!|내일 또 만나!`],
['Off to the Farm','농장에 가요','ar · or',['car','farm','corn'],`lulu|We are going to the farm by car.|우리 차 타고 농장에 가.|car
bobo|I see cows and pigs at the farm!|농장에 소랑 돼지가 보여!|farm
pip|Look at all the corn! It's so tall.|옥수수 좀 봐! 정말 키가 커.|corn
lulu|Let's pick some corn for dinner.|저녁으로 먹을 옥수수를 따자.|corn
bobo|I will carry it to the car. It's heavy!|내가 차까지 들고 갈게. 무거워!|car
?lulu|Where are we going? Say, to the farm!|우리 어디 가? "To the farm!" 말해 봐!|farm
all|See you tomorrow!|내일 또 만나!`],
["The Bird's Birthday",'아기 새의 생일','ir',['bird','shirt','girl'],`lulu|Today is a little bird's birthday!|오늘은 아기 새의 생일이야!|bird
bobo|What can we give to the bird?|새한테 뭘 줄 수 있을까?
pip|A little shirt! A pink shirt!|작은 셔츠! 분홍 셔츠!|shirt
lulu|The girl next door made a cake, too.|옆집 여자아이도 케이크를 만들었어.|girl
bobo|Happy birthday, little bird! Tweet, tweet!|생일 축하해, 아기 새야! 짹짹!|bird
?lulu|You learned so much! Say, I can do it!|정말 많이 배웠어! "I can do it!" 말해 봐!
all|Hooray! You did it!|만세! 해냈어!`]];

/* 레슨별 주제 단어 7개 (단어:그림:뜻) — 소리 단어 3개와 합쳐 하루 10단어 */
const PK=[
'baby:👶:아기|boy:👦:남자아이|grandma:👵:할머니|grandpa:👴:할아버지|family:👪:가족|hand:✋:손|wave:👋:손 흔들기',
'happy:😀:행복한|sad:😢:슬픈|angry:😠:화난|sleepy:😪:졸린|scared:😱:무서운|silly:🤪:웃기는|love:❤️:사랑',
'night:🌃:밤|owl:🦉:부엉이|spider:🕷️:거미|mouse:🐭:생쥐|ladybug:🐞:무당벌레|snail:🐌:달팽이|butterfly:🦋:나비',
'bread:🍞:빵|rice:🍚:밥|noodles:🍜:국수|apple:🍎:사과|banana:🍌:바나나|juice:🧃:주스|water:💧:물',
'dress:👗:원피스|pants:👖:바지|glasses:👓:안경|scarf:🧣:목도리|gloves:🧤:장갑|boots:👢:부츠|ring:💍:반지',
'cow:🐮:소|horse:🐴:말|goat:🐐:염소|rooster:🐓:수탉|rabbit:🐰:토끼|turkey:🦃:칠면조|llama:🦙:라마',
'party:🎉:파티|candle:🕯️:초|ribbon:🎀:리본|cookie:🍪:쿠키|candy:🍬:사탕|ice cream:🍦:아이스크림|letter:💌:편지',
'eye:👁️:눈|ear:👂:귀|tooth:🦷:이|hair:💇:머리카락|leg:🦵:다리|arm:💪:팔|finger:☝️:손가락',
'ball:⚽:공|basketball:🏀:농구|tennis:🎾:테니스|jump:🤸:점프|skate:⛸️:스케이트|medal:🏅:메달|bowling:🎳:볼링',
'island:🏝️:섬|mountain:🏔️:산|river:🏞️:강|leaf:🍃:나뭇잎|cactus:🌵:선인장|mushroom:🍄:버섯|volcano:🌋:화산',
'door:🚪:문|sofa:🛋️:소파|toilet:🚽:변기|key:🔑:열쇠|bell:🔔:종|picture:🖼️:그림|umbrella:☂️:우산',
'turtle:🐢:거북이|swan:🦢:백조|lizard:🦎:도마뱀|kangaroo:🦘:캥거루|monkey:🐒:원숭이|tiger:🐯:호랑이|lion:🦁:사자',
'fork:🍴:포크|knife:🔪:칼|bowl:🥣:그릇|salt:🧂:소금|pizza:🍕:피자|burger:🍔:햄버거|hot dog:🌭:핫도그',
'dream:💭:꿈|morning:🌅:아침|evening:🌆:저녁|watch:⌚:손목시계|calendar:📅:달력|tired:🥱:피곤한|rainbow:🌈:무지개',
'robot:🤖:로봇|puzzle:🧩:퍼즐|yo-yo:🪀:요요|clown:🤡:광대|guitar:🎸:기타|piano:🎹:피아노|trumpet:🎺:트럼펫',
'green:🟢:초록색|yellow:🟡:노란색|orange:🟠:주황색|purple:🟣:보라색|brown:🟤:갈색|gold:🥇:금|silver:🥈:은',
'one:1️⃣:하나|two:2️⃣:둘|four:4️⃣:넷|seven:7️⃣:일곱|eight:8️⃣:여덟|nine:9️⃣:아홉|hundred:💯:백',
'taxi:🚕:택시|police car:🚓:경찰차|fire truck:🚒:소방차|ambulance:🚑:구급차|subway:🚇:지하철|helicopter:🚁:헬리콥터|rocket:🚀:로켓',
'tea:🍵:차|honey:🍯:꿀|pancake:🥞:팬케이크|butter:🧈:버터|sandwich:🥪:샌드위치|bacon:🥓:베이컨|donut:🍩:도넛',
'penguin:🐧:펭귄|eagle:🦅:독수리|parrot:🦜:앵무새|peacock:🦚:공작|flamingo:🦩:홍학|dove:🕊️:비둘기|zebra:🦓:얼룩말',
'octopus:🐙:문어|shark:🦈:상어|dolphin:🐬:돌고래|squid:🦑:오징어|shrimp:🦐:새우|lobster:🦞:바닷가재|ocean:🌊:바다',
'carrot:🥕:당근|potato:🥔:감자|tomato:🍅:토마토|onion:🧅:양파|broccoli:🥦:브로콜리|cucumber:🥒:오이|pepper:🌶️:고추',
'soap:🧼:비누|shower:🚿:샤워|sponge:🧽:스펀지|basket:🧺:바구니|mirror:🪞:거울|lotion:🧴:로션|toilet paper:🧻:휴지',
'cloud:☁️:구름|wind:🌬️:바람|storm:⛈️:폭풍|lightning:⚡:번개|snowman:⛄:눈사람|sky:🌌:하늘|fog:🌫️:안개',
'salad:🥗:샐러드|spaghetti:🍝:스파게티|taco:🌮:타코|sushi:🍣:초밥|dumpling:🥟:만두|popcorn:🍿:팝콘|pie:🥧:파이',
'tulip:🌷:튤립|sunflower:🌻:해바라기|palm tree:🌴:야자나무|pine tree:🌲:소나무|clover:🍀:클로버|grapes:🍇:포도|strawberry:🍓:딸기',
'planet:🪐:행성|earth:🌍:지구|comet:☄️:혜성|alien:👽:외계인|ufo:🛸:비행접시|telescope:🔭:망원경|space:🌠:우주',
'school:🏫:학교|hospital:🏥:병원|bank:🏦:은행|hotel:🏨:호텔|castle:🏰:성|tent:⛺:텐트|station:🚉:역',
'beach:🏖️:해변|sunglasses:🕶️:선글라스|surfing:🏄:서핑|swimsuit:👙:수영복|sunny:🌞:화창한|coconut:🥥:코코넛|watermelon:🍉:수박',
'circle:⭕:동그라미|square:🟥:네모|triangle:🔺:세모|heart:💗:하트|diamond:🔷:다이아몬드|arrow:➡️:화살표|cross:❌:엑스',
'chocolate:🍫:초콜릿|cupcake:🧁:컵케이크|pudding:🍮:푸딩|lollipop:🍭:막대사탕|cherry:🍒:체리|peach:🍑:복숭아|lemon:🍋:레몬',
'walk:🚶:걷다|dance:💃:춤추다|sing:🎶:노래하다|write:✍️:쓰다|draw:🖍️:그리다|climb:🧗:오르다|paint:🎨:색칠하다',
'doctor:👩‍⚕️:의사|teacher:👩‍🏫:선생님|chef:👩‍🍳:요리사|farmer:👨‍🌾:농부|police:👮:경찰관|king:🤴:왕|queen:👸:여왕',
'giraffe:🦒:기린|hippo:🦛:하마|rhino:🦏:코뿔소|gorilla:🦍:고릴라|camel:🐫:낙타|panda:🐼:판다|koala:🐨:코알라',
'suitcase:🧳:여행가방|ticket:🎫:표|camera:📷:카메라|phone:📱:전화기|money:💰:돈|bridge:🌉:다리(건너는)|city:🏙️:도시',
'violin:🎻:바이올린|saxophone:🎷:색소폰|microphone:🎤:마이크|headphones:🎧:헤드폰|radio:📻:라디오|music:🎵:음악|banjo:🪕:밴조',
'ghost:👻:유령|firework:🎆:불꽃놀이|crown:👑:왕관|wizard:🧙:마법사|fairy:🧚:요정|unicorn:🦄:유니콘|dragon:🐉:용',
'tangerine:🍊:귤|melon:🍈:멜론|pear:🍐:배(과일)|pineapple:🍍:파인애플|kiwi:🥝:키위|avocado:🥑:아보카도|mango:🥭:망고',
'pumpkin:🎃:호박|wheat:🌾:밀|chestnut:🌰:밤|garlic:🧄:마늘|eggplant:🍆:가지|sweet potato:🍠:고구마|lettuce:🥬:상추',
'thank you:🙏:고마워요|sorry:😔:미안해요|please:🥺:부탁해요|clap:👏:박수|hooray:🙌:만세|kiss:😘:뽀뽀|good:👌:좋아요'];
PK.forEach(p=>p.split('|').forEach(x=>{const [w,e,k]=x.split(':');if(!WD[w])WD[w]=['',e,k]}));

const RATE=[.8,.85,.9,.95];
function pickSpeak(story,lv){const lim=[4,6,8,99][lv],n=lv<2?3:4;const out=story.filter(l=>!l.ask&&l.who!=='all'&&l.text.split(/\s+/).length<=lim).slice(0,n).map(l=>[l.who,l.text,l.ko]);
 const a=story.find(l=>l.ask);if(a){const m=a.text.match(/Say,\s*(.+)$/);if(m)out.push([a.who,m[1].charAt(0).toUpperCase()+m[1].slice(1),'오늘의 표현이에요'])}return out}
function mkLesson(i){const [title,ko,focus,words,st]=LS[i];const lv=Math.min(3,Math.floor(i/10));
 const story=st.split('\n').map(l=>{let [who,text,k,prop]=l.split('|');const ask=who[0]==='?';if(ask)who=who.slice(1);const [w2,mood]=who.split(':');return {who:w2,mood,text,ko:k,prop:prop||null,ask}});
 const pack=PK[i].split('|').map(x=>x.split(':')[0]);const all=[...new Set(words.concat(pack))];
 return {i,title,ko,letter:focus,phon:words,words:all,lv,story,speak:pickSpeak(story,lv),rime:Object.fromEntries(all.map(x=>[x,WD[x][0]]))}}
function seeded(arr,seed){let x=seed*7919+13;const r=()=>(x=(x*9301+49297)%233280)/233280;return arr.map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1])}
function mkReview(wk,second){const ls=[0,1,2,3,4].map(d=>mkLesson(wk*5+d));const lv=ls[4].lv;const all=[...new Set(ls.flatMap(l=>l.words))];
 return {review:true,second,i:ls[4].i,title:second?'Weekly Challenge':'Weekly Review',ko:second?'주간 도전':'주간 복습',letter:[...new Set(ls.flatMap(l=>l.letter.split(' · ')))].join(' · '),phon:[...new Set(ls.flatMap(l=>l.phon))],all,words:seeded(all,wk*2+(second?1:0)).slice(0,12),lv:second?Math.min(3,lv+1):lv,lessons:ls,story:null,rime:Object.assign({},...ls.map(l=>l.rime)),speak:second?ls.map(l=>l.speak[0]):seeded(ls.slice(0,4).map(l=>l.speak[l.speak.length-1]),wk),
 /* 역할극 이야기: 금요일(레슨 5) 이야기는 빼고, 주간 복습과 주간 도전이 서로 다른 레슨을 쓰도록 */
 role:(seeded([0,1,2,3],wk)[0]+(second?2:0))%4}}
const _lc={};function lessonForDay(n){if(n<0)return null;if(_lc[n])return _lc[n];const c=Math.floor(n/7)%8,d=n%7;return _lc[n]=d<5?mkLesson(c*5+d):mkReview(c,d===6)}
function learned(w){return [...new Set(LS.slice(0,w.i+1).flatMap(x=>x[3]))]}
const icon=(w,cls='')=>ICON[w]?`<svg viewBox="0 0 100 100" class="${cls}" aria-hidden="true">${ICON[w]}</svg>`:`<svg viewBox="0 0 100 100" class="${cls}" aria-hidden="true"><text x="50" y="56" font-size="64" text-anchor="middle" dominant-baseline="middle">${WD[w]?WD[w][1]:''}</text></svg>`;
const SPK='<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---------- 포토 스튜디오 (photo.html) ---------- */
/* 오늘까지(레슨 i까지) 배운 단어 전체: 소리 단어 + 주제 단어 */
function wordsUpTo(i){const s=new Set();for(let j=0;j<=Math.min(i,LS.length-1);j++)mkLesson(j).words.forEach(w=>s.add(w));return [...s]}
/* 받침 있으면 a, 없으면 b (한국어 자막 조사) */
function josa(w,a,b){const c=w.charCodeAt(w.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?a:b}
/* 그림책 문장 틀. slots: [영어, 한국어] 또는 단어 목록(w), last: 마지막 장 고정 */
const BOOKT=[
 {id:'me',t:'This is me.',ko:'이게 나예요.'},
 {id:'feel',t:"I'm ___.",ko:'나는 ___.',slots:[['happy','행복해요'],['sad','슬퍼요'],['sleepy','졸려요'],['silly','장난꾸러기예요'],['scared','무서워요'],['angry','화났어요']]},
 {id:'like',t:'I like ___.',ko:'나는 ___ 좋아해요.',slots:[['cats','고양이를'],['dogs','강아지를'],['fish','물고기를'],['pizza','피자를'],['ice cream','아이스크림을'],['apples','사과를'],['bananas','바나나를'],['cookies','쿠키를'],['cake','케이크를'],['books','책을'],['music','음악을'],['flowers','꽃을']]},
 {id:'can',t:'I can ___!',ko:'나는 ___ 수 있어요!',slots:[['dance','춤출'],['sing','노래할'],['jump','점프할'],['swim','수영할'],['run','달릴'],['read','책 읽을'],['draw','그림 그릴']]},
 {id:'my',t:'This is my ___.',ko:'이건 내 ___',w:'family mom dad grandma grandpa baby bag hat cap map book dog cat fish bed pen cup sock shoe coat dress ball bike kite robot puzzle piano guitar phone camera umbrella chair'.split(' ')},
 {id:'look',t:'Look! A ___!',ko:'봐! ___!',w:'cat hat map bag van bat rat ant pig fish dog fox frog box sock hen egg bed bus bug duck cup sun ship shell sheep chick star snake tree crab cake bike kite bone rose moon book bee car bird owl spider mouse ladybug snail butterfly apple banana cookie ball robot flower whale cow horse rabbit turtle tiger lion monkey penguin dolphin octopus rainbow rocket unicorn dragon'.split(' ')},
 {id:'end',t:'The end. Bye-bye!',ko:'끝. 안녕!',last:true}];
const BOOKTITLE=[['My Book','나의 책'],['My Happy Book','나의 행복한 책'],['My Fun Book','나의 신나는 책'],['My Photo Book','나의 사진 책'],['My Best Day','나의 최고의 날']];
/* 빈칸에 들어갈 수 있는 단어(배운 단어로 거르기, 사물·명사 목록) */
function bookSlots(tp,known){if(tp.slots)return tp.slots.map(s=>s[0]);if(tp.w)return tp.w.filter(w=>WD[w]&&(!known||known.has(w)));return []}
/* 문장 만들기: {t: 영어, ko: 한국어} */
function bookLine(id,slot){const tp=BOOKT.find(b=>b.id===id);if(!tp)return null;if(!tp.t.includes('___'))return {t:tp.t,ko:tp.ko};
 let t=tp.t,ko;if(tp.slots){const s=tp.slots.find(x=>x[0]===slot);if(!s)return null;ko=tp.ko.replace('___',s[1])}
 else{if(!WD[slot])return null;const k=WD[slot][2].replace(/\(.*\)/,'').trim();ko=tp.id==='my'?tp.ko.replace('___',k+josa(k,'이에요.','예요.')):tp.ko.replace('___',k+josa(k,'이다','다'))}
 if(tp.id==='look'&&/^[aeiou]/.test(slot)&&!/^(u[nfs])/.test(slot))t=t.replace('A ___','An ___');
 return {t:t.replace('___',slot),ko}}
/* 말풍선 스티커: 레슨 말하기 문장(짧은 것) + 아래 사진용 문장 [누가, 영어, 한국어] */
const PHOTOSAY=[['lulu','Hello!','안녕!'],['lulu','Cheese!','치즈!'],['lulu','I love you!','사랑해!'],['lulu','So cute!','너무 귀여워!'],['lulu','Wow!','우와!'],['lulu','Yummy!','맛있다!'],['lulu','Best friends!','단짝 친구!'],['lulu','Good morning!','좋은 아침!'],['lulu','Good night!','잘 자!'],['lulu','Happy birthday!','생일 축하해!'],['lulu','I did it!','해냈다!'],['lulu',"Let's play!",'같이 놀자!']];
function bubblesUpTo(i){const out=PHOTOSAY.slice();const seen=new Set(out.map(x=>x[1]));
 for(let j=0;j<=Math.min(i,LS.length-1);j++)for(const sp of mkLesson(j).speak){if(seen.has(sp[1])||sp[1].split(/\s+/).length>5||sp[0]==='all')continue;seen.add(sp[1]);out.push([sp[0],sp[1],sp[2]])}
 return out}
/* 꾸미기 스티커 이름(루루가 읽음)과 액자 */
const DECO=[['ears','Bunny ears!','루루 귀 머리띠'],['glasses','Pink glasses!','분홍 안경'],['crown','A crown!','왕관'],['catears','Cat ears!','핍 고양이 귀'],['blush','Rosy cheeks!','볼터치'],['sparkle','Sparkle, sparkle!','반짝이'],['heart','A heart!','하트'],['bow','A pink bow!','분홍 리본']];
const FRAMES=[['hearts','Hearts!','하트 액자'],['stars','Stars!','별 액자'],['rainbow','Rainbow!','무지개 액자'],['flowers','Flowers!','꽃 액자'],['dots','Polka dots!','물방울 액자'],['gold','Gold!','금빛 액자']];
/* 특별 스티커팩: 게임 상점(state.game.owned)에서 사면 열림 — 단어 스티커 묶음 */
const STKPACK=[['stk_sea','바다 친구들','whale dolphin octopus crab shark shell'],['stk_space','우주','rocket planet alien ufo moon star'],['stk_party','파티','cake cupcake candy ribbon party balloon'],['stk_magic','마법','unicorn dragon fairy wizard crown rainbow']].map(p=>[p[0],p[1],p[2].split(' ').filter(w=>WD[w])]);
/* 포토 스튜디오에서 루루가 하는 말 */
const PHOTOLINES=[["Let's take a picture!",'사진 찍자!'],['Great picture!','멋진 사진이야!'],["Let's make a book!",'책을 만들자!'],['Read with me!','같이 읽자!'],['Your turn! Read it!','네 차례! 읽어 봐!'],['Wow! Great reading!','우와! 정말 잘 읽었어!'],['Pick a picture!','사진을 골라 봐!']];

/* ---------- 루루의 무한 계단 (game.html, docs/GAME.md) ---------- */
/* 의상: [id, 자리(head 머리·eyes 눈·back 등), 영어 이름(루루가 읽음), 한국어 이름, 코인] — 그림은 shared/chars.js 의 wearSvg */
const OUTFIT=[['hat_bow','head','Ribbon!','리본',30],['hat_straw','head','Straw hat!','밀짚모자',50],['hat_wizard','head','Wizard hat!','마법사 모자',90],
 ['gl_star','eyes','Star glasses!','별 안경',60],['gl_heart','eyes','Heart glasses!','하트 안경',60],
 ['cape_red','back','Red cape!','빨간 망토',100],['wings_butterfly','back','Butterfly wings!','나비 날개',140],['wings_angel','back','Angel wings!','천사 날개',160],
 ['crown_gold','head','Gold crown!','금 왕관',120],['crown_pink','head','Pink crown!','분홍 왕관',150],['crown_blue','head','Blue crown!','파란 왕관',200]];
const OUTSLOT={head:'머리',eyes:'안경',back:'등'};
/* 상점의 특별 스티커팩(포토 스튜디오에서 열림): 값과 루루가 읽는 이름 */
const STKPRICE=80;const STKSAY={stk_sea:'Sea friends!',stk_space:'Space stickers!',stk_party:'Party time!',stk_magic:'Magic stickers!'};
/* 게임에서 루루가 하는 말 [영어, 한국어 자막] */
const GAMESAY=[['Ready? Go!','준비됐니? 출발!'],['Watch out!','조심해!'],['Level up!','레벨 업!'],['Great job!','잘했어!'],['Oh no!','앗!'],['One more chance!','한 번 더 기회!'],['New record!','새 기록!'],
 ['Choose the right way!','맞는 길을 골라!'],['Spell it!','철자를 맞혀 봐!'],['Which one?','어떤 거야?'],['Listen and tap in order!','잘 듣고 순서대로 눌러!'],['Put the words in order!','단어를 순서대로 놓아 봐!']];
const GSAY=Object.fromEntries(GAMESAY);
/* 보스 계단 Lv.3~4: 오늘까지 배운 이야기 문장 중 3~6단어짜리 [누가, 문장] */
function bossLines(i){const out=[],seen=new Set();for(let j=0;j<=Math.min(i,LS.length-1);j++)for(const s of mkLesson(j).story){if(s.ask||!['lulu','bobo','pip'].includes(s.who))continue;
 const ws=s.text.replace(/[^A-Za-z' ]/g,' ').trim().split(/\s+/);if(ws.length<3||ws.length>6||seen.has(s.text)||new Set(ws.map(w=>w.toLowerCase())).size<ws.length)continue;seen.add(s.text);out.push([s.who,s.text,ws])}
 return out}

/* ---------- 포토 스튜디오 2차: 사진 미션 · 오늘의 한 장 (photo.html, docs/PHOTO.md 3·4장) ---------- */
/* 미션 단어: 색깔·모양은 늘, 물건은 그날(없으면 지금까지) 배운 단어 중 집에서 찾을 수 있는 것 */
const MCOLOR=['red','blue','yellow','green','purple','orange','white','black','brown'].filter(w=>WD[w]);
const MSHAPE=['circle','square','triangle','star','heart'].filter(w=>WD[w]);
const MHOME='cup ball book sock shoe bag hat cap pen spoon fork bowl plate apple banana orange lemon pear tangerine tomato carrot potato onion cucumber egg cookie candy clock watch calendar chair box bed key door sofa bell umbrella mirror sponge basket phone camera glasses scarf gloves boots dress pants shirt coat ring ribbon candle robot puzzle guitar piano kite flower leaf'.split(' ').filter(w=>WD[w]);
const MPLURAL=new Set(['glasses','gloves','boots','pants']);
const MBASIC=['cup','ball','book','sock','shoe','bag','hat','spoon','chair','clock'];
const aWord=w=>MPLURAL.has(w)?w:(/^[aeiou]/.test(w)?'an ':'a ')+w;
const koWord=w=>WD[w][2].replace(/\(.*\)/,'').trim();
/* 미션 id: c:색깔 · s:모양 · o:물건 → {id, kind, w, t, ko, done, doneKo} */
function missionOf(id){if(typeof id!=='string'||id[1]!==':')return null;const k=id[0],w=id.slice(2);
 if(k==='c'&&MCOLOR.includes(w)){const ko=koWord(w);return {id,kind:k,w,t:`Find something ${w}!`,ko:`${ko} 물건을 찾아서 찍어 봐요!`,done:`Great job! You found something ${w}!`,doneKo:`잘했어요! ${ko} 물건을 찾았어요!`}}
 if(k==='s'&&MSHAPE.includes(w)){const ko=koWord(w)+' 모양';return {id,kind:k,w,t:`Find a ${w}!`,ko:`${ko}을 찾아서 찍어 봐요!`,done:`Great job! You found a ${w}!`,doneKo:`잘했어요! ${ko}을 찾았어요!`}}
 if(k==='o'&&MHOME.includes(w)){const ko=koWord(w),j=josa(ko,'을','를');return {id,kind:k,w,t:`Take a picture of ${aWord(w)}!`,ko:`${ko}${j} 찍어 봐요!`,done:`Great job! You found ${aWord(w)}!`,doneKo:`잘했어요! ${ko}${j} 찾았어요!`}}
 return null}
const MISSIONIDS=MCOLOR.map(w=>'c:'+w).concat(MSHAPE.map(w=>'s:'+w),MHOME.map(w=>'o:'+w));
/* 그날의 미션 3개(색깔 1 · 모양 1 · 물건 1). 날짜로 정해져서 하루 동안 같음. li = 그날 레슨 번호 */
function dailyMissions(date,li){const n=Math.round(Date.parse(date+'T00:00Z')/864e5);
 const today=mkLesson(li).words.filter(w=>MHOME.includes(w));const known=wordsUpTo(li).filter(w=>MHOME.includes(w));
 const pool=today.length?today:known.length>=3?known:MBASIC.filter(w=>WD[w]);
 return ['c:'+seeded(MCOLOR,n)[0],'s:'+seeded(MSHAPE,n+3)[0],'o:'+seeded(pool,n+7)[0]]}
/* 그림일기 문장 틀 */
const DIARYT=[
 {id:'feel',t:"Today I'm ___.",ko:'오늘 나는 ___.',slots:[['happy','행복해요'],['sad','슬퍼요'],['sleepy','졸려요'],['tired','피곤해요'],['silly','장난꾸러기예요'],['excited','신나요'],['angry','화났어요'],['scared','무서웠어요']]},
 {id:'did',t:'Today I ___.',ko:'오늘 나는 ___.',slots:[['played with my friend','친구랑 놀았어요'],['went to school','학교에 갔어요'],['read a book','책을 읽었어요'],['drew a picture','그림을 그렸어요'],['sang a song','노래를 불렀어요'],['danced','춤을 췄어요'],['ate ice cream','아이스크림을 먹었어요'],['ate pizza','피자를 먹었어요'],['rode my bike','자전거를 탔어요'],['went to the park','공원에 갔어요'],['helped my mom','엄마를 도와드렸어요'],['helped my dad','아빠를 도와드렸어요'],['played a game','게임을 했어요'],['took a bath','목욕을 했어요'],['had fun','재미있게 놀았어요']]}];
function diaryLine(tpl,slot){const tp=DIARYT.find(d=>d.id===tpl);if(!tp)return null;const s=tp.slots.find(x=>x[0]===slot);if(!s)return null;return {t:tp.t.replace('___',slot),ko:tp.ko.replace('___',s[1])}}
/* 미션·일기에서 루루가 하는 말 */
const PHOTOLINES2=[["Let's go on a photo hunt!",'사진 보물찾기 하자!'],['Mission complete!','오늘 미션 다 했어!'],['One more?','하나 더 해 볼까?'],['My picture diary!','나의 그림일기!'],['How do you feel today?','오늘 기분이 어때?'],['What did you do today?','오늘 뭐 했어?'],['Pick a picture!','사진을 골라 봐!']];

/* ---------- 루루의 놀이터 (playground.html) ----------
   [영어, 한글]. 놀이기구를 탄 친구(루루 또는 나)의 목소리로 말하고, 보보가 'Lulu is …' / 'She is …' 로 설명 */
const PGSAY={
 slide:{climb:["I climb up the ladder.",'사다리를 올라가요.'],top:["Ready, set, go!",'준비, 시작!'],down:["Wheee!",'슝~!'],end:["That was fun!",'재미있었어!'],n:["Lulu is going down the slide.",'루루가 미끄럼틀을 타요.']},
 swing:{sit:["I sit on the swing.",'그네에 앉아요.'],push:["Push me, please!",'밀어 줘!'],pusher:["Okay! One, two, three!",'좋아! 하나, 둘, 셋!'],high:["Higher! Higher!",'더 높이! 더 높이!'],fly:["I'm flying!",'나 하늘을 나는 것 같아!'],slow:["Slow down, please.",'이제 천천히 해 줘.'],thanks:["Thank you!",'고마워!'],n:["Lulu is on the swing.",'루루가 그네를 타요.']},
 seesaw:{start:["Let's ride the seesaw!",'시소 타자!'],come:["I'm coming!",'갈게!'],up:["I'm up!",'나 올라갔어!'],down:["I'm down!",'나 내려왔어!'],end:["Up and down! Up and down!",'올라가고, 내려가고!'],n:["They are on the seesaw.",'둘이 시소를 타요.']},
 sandbox:{play:["I play in the sand.",'모래에서 놀아요.'],make:["I make a sandcastle!",'모래성을 만들었어!'],n:["Lulu is making a sandcastle.",'루루가 모래성을 만들어요.']},
 turns:{a:["My turn!",'내 차례야!'],b:["Your turn!",'네 차례야!'],go:["Go, go!",'가자, 가자!'],again:["Let's do it again!",'또 하자!']},
 twoswing:{start:["Let's swing together!",'같이 그네 타자!'],bf:["Back and forth!",'앞으로, 뒤로!'],n:["They are on the swings.",'둘이 그네를 타요.']},
 run:{l:["I can run fast!",'나 빨리 달릴 수 있어!'],n:["Lulu is running.",'루루가 달려요.']},
 jump:{l:["I can jump high!",'나 높이 뛸 수 있어!'],n:["Lulu is jumping.",'루루가 점프해요.']},
 hi:["Let's go to the playground!",'놀이터에 가자!'],busy:["Wait, please!",'잠깐만 기다려 줘!']};
/* 단어 보기: [키, 영어, 한글, x, y] — 그림 위에 이름표, 누르면 핍이 말해요 */
const PGWORDS=[['slide','slide','미끄럼틀',150,236],['ladder','ladder','사다리',52,206],['swing','swing','그네',515,322],['seesaw','seesaw','시소',330,322],['sandbox','sandbox','모래놀이터',72,322],['tree','tree','나무',570,152],['bird','bird','새',250,40],['sun','sun','해',62,40],['cloud','cloud','구름',412,46],['flower','flower','꽃',226,312]];
/* 명령 놀이: 핍이 말하면 맞는 곳을 눌러요. [영어, 한글, 정답(놀이기구 또는 run/jump)] */
const PGCMD=[["Go down the slide!",'미끄럼틀을 타!','slide'],["Swing on the swing!",'그네를 타!','swing'],["Ride the seesaw!",'시소를 타!','seesaw'],["Play in the sand!",'모래에서 놀아!','sandbox'],["Run!",'달려!','run'],["Jump!",'점프!','jump']];

/* ---------- 루루의 교실 (classroom.html) ----------
   부엉이 선생님(owl)과 반 친구들(보보·핍·코코·모모·루루·나). 선생님이 영어 퀴즈를 내요. [영어, 한글] */
const CLS={
 names:{owl:['Ms. Owl','부엉이 선생님'],bobo:['Bobo','보보'],pip:['Pip','핍'],coco:['Coco','코코'],momo:['Momo','모모'],lulu:['Lulu','루루']},
 hello:{owl:["Good morning, class!",'안녕하세요, 여러분!'],bobo:["Hi! I'm Bobo! I like honey!",'안녕! 나는 보보야. 나는 꿀을 좋아해!'],pip:["Hi! I'm Pip! I can sing!",'안녕! 나는 핍이야. 나는 노래할 수 있어!'],coco:["Hi! I'm Coco! I like balls!",'안녕! 나는 코코야. 나는 공을 좋아해!'],momo:["Hi! I'm Momo! I like books!",'안녕! 나는 모모야. 나는 책을 좋아해!'],lulu:["We are in the same class!",'우리는 같은 반이야!'],me:["I love my class!",'나는 우리 반이 정말 좋아!']},
 morning:[['owl',"Good morning, class!",'안녕하세요, 여러분!'],['all',"Good morning, Ms. Owl!",'안녕하세요, 부엉이 선생님!']],
 roll:[['owl','Bobo?'],['bobo','Here!'],['owl','Pip?'],['pip','Here!'],['owl','Coco?'],['coco','Here!'],['owl','Momo?'],['momo','Here!'],['owl','Lulu?'],['lulu','Here!'],['owl','And you?']],
 t:{start:["Let's start the quiz!",'퀴즈를 시작해요!'],what:["What is this?",'이게 뭐예요?'],find:["Listen and find it!",'잘 듣고 그림을 찾아요!'],letter:["What is the first letter?",'첫 글자는 뭘까요?'],who:["Who knows?",'아는 사람?'],bobo:["Is Bobo right?",'보보 말이 맞을까요?'],help:["Let's help Bobo!",'보보를 도와줘요! 맞는 단어를 골라요'],right:["That's right!",'맞았어요!'],good:["Good job!",'잘했어요!'],great:["Great!",'훌륭해요!'],again:["Try again!",'다시 해 봐요!'],end:["Well done, class! See you tomorrow!",'모두 잘했어요! 내일 또 만나요!'],stamp:["Here is a stamp for you!",'칭찬 도장을 줄게요!'],here:["Thank you! Now, let's start!",'고마워요! 이제 시작해요!']},
 hands:[['coco',"I know!",'저요!'],['momo',"Me! Me!",'저요, 저요!'],['pip',"I know!",'저요!']],
 bobo:{yay:["Yay! I'm right! Thank you!",'야호! 내가 맞았어! 고마워!'],oops:["Oops!",'앗!'],thanks:["Thank you!",'고마워!']},
 /* 교실 물건: 누르면 핍이 단어를 말해요 [키, 영어, 한글] */
 stuff:[['board','board','칠판'],['clock','clock','시계'],['window','window','창문'],['desk','desk','책상'],['globe','globe','지구본'],['book','book','책']]};

