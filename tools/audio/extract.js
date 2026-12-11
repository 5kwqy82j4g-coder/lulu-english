const fs=require('fs'),path=require('path');
/* 사용: node tools/audio/extract.js index.html lines.json
   앱이 말하는 문장은 모두 shared/content.js 의 데이터에서 뽑는다(index.html 경로는 저장소 위치를 찾는 데만 씀). */
const root=path.dirname(path.resolve(process.argv[2]));
const content=fs.readFileSync(path.join(root,'shared/content.js'),'utf8');
const out=new Function(content+`;
const L=[];const add=(who,text)=>{if(!text)return;who=(who==='all'||who==='nar')?'lulu':who;L.push([who,text])};
for(const w of Object.keys(WD)){add('lulu',w);add('pip',w+'!');add('pip','Yes! '+w+'!');add('bobo',w+'?');add('bobo','Oh! '+w+'!');if(WD[w][0])add('pip',WD[w][0])}
for(let i=0;i<LS.length;i++){const l=mkLesson(i);for(const s of l.story)add(s.who,s.text);for(const sp of l.speak)add(sp[0],sp[1])}
["One more time! Faster!","Yay! Great singing!","Excellent!","Good job!","Great warm-up!","Let's start!","Welcome to my room!","Let's get some stars!","Great job! You did it!","Let's draw!","Yes!","No!"].forEach(t=>add('lulu',t));
Object.keys(WALLS).concat(Object.keys(FLOORS)).forEach(c=>add('lulu',c+'!'));
Object.values(ITSAY).forEach(t=>add('lulu',t));
["Yay! I'm right! Thank you!","Thank you, teacher!","You are a great Lulu!","Try again!"].forEach(t=>add('bobo',t));
ROOM.map(r=>r[0]).concat(['mic','stage','note']).forEach(k=>add('pip',k+'!'));add('bobo','Hmm...');
for(const A of ACTS){add('lulu',"I'm "+A[2]+'!');add('bobo','Lulu is '+A[2]+'.');add('pip','Lulu, '+A[0]+'!')}
const walk=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o.l))o.l.forEach(t=>add('lulu',t));if(o.n)add('bobo',o.n);for(const v of Object.values(o))if(v&&typeof v==='object'&&!Array.isArray(v))walk(v)};Object.values(ITACT).forEach(walk);
Object.values(BODY).forEach(b=>{add('lulu',b[0]);add('lulu',b[1])});RFIX.forEach(r=>add(r[0],r[1]));
for(const A of ACTS){add('me',"I'm "+A[2]+'!');add('bobo','She is '+A[2]+'.')}
const walkMe=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o.l))o.l.forEach(t=>add('me',t));if(o.n)add('bobo',o.n.replace(/^Lulu /,'She '));for(const v of Object.values(o))if(v&&typeof v==='object'&&!Array.isArray(v))walkMe(v)};Object.values(ITACT).forEach(walkMe);
Object.values(BODYME).forEach(b=>{add('me',b[0]);add('me',b[1])});TOG.forEach(t=>t[3].forEach(l=>add(l[0],l[1])));
['pink','purple','blue','red','white','yellow'].forEach(c=>add('me',c+'!'));add('me','I like my hair!');
for(const T of [LOUT,LHAT])for(const k of Object.keys(T)){if(!T[k][0])continue;add('lulu',"I'm wearing "+T[k][0]+'!');add('bobo','Lulu is wearing '+T[k][0]+'.')}add('lulu',LNONE);
for(const w of ['lulu','me']){PLANTL.done[0].forEach(t=>add(w,t));PLANTL.grow.forEach(g=>add(w,g[0]))}add('pip','plant!');
MROOM.forEach(r=>add('pip',r[1]+'!'));Object.values(MSAY).forEach(t=>add('me',t));
for(const G of Object.values(ROOMGO)){add(G.go[0],G.go[1]);G.hi.forEach(h=>add(h[0],h[1]))}
/* 포토 스튜디오: 그림책 문장 전체 조합, 제목, 말풍선, 꾸미기·액자 이름, 루루 안내 */
for(const tp of BOOKT){const sl=bookSlots(tp);if(!sl.length)add('lulu',bookLine(tp.id).t);else sl.forEach(x=>add('lulu',bookLine(tp.id,x).t))}
BOOKTITLE.forEach(t=>add('lulu',t[0]));bubblesUpTo(LS.length-1).forEach(b=>add(b[0],b[1]));
DECO.concat(FRAMES).forEach(d=>add('lulu',d[1]));PHOTOLINES.forEach(l=>add('lulu',l[0]));
/* 포토 스튜디오 2차: 사진 미션(미션·성공 문장 전체), 그림일기 문장 전체, 안내 */
MISSIONIDS.forEach(id=>{const m=missionOf(id);add('lulu',m.t);add('lulu',m.done)});
DIARYT.forEach(tp=>tp.slots.forEach(s=>add('lulu',diaryLine(tp.id,s[0]).t)));PHOTOLINES2.forEach(l=>add('lulu',l[0]));
/* 무한 계단: 루루 안내·보스, 의상 이름, 스티커팩 이름 (단어는 위의 pip|w!, lulu|w, pip|Yes! w! 재사용, 보스 문장은 이야기 음성 재사용) */
/* 루루의 교실: 선생님(owl)은 모든 단어도 말함(듣고 찾기·첫 글자 문제) */
Object.entries(CLS.hello).forEach(([w,l])=>add(w,l[0]));CLS.morning.forEach(l=>add(l[0],l[1]));CLS.roll.forEach(l=>add(l[0],l[1]));add('me','Here!');
Object.values(CLS.t).forEach(l=>add('owl',l[0]));CLS.hands.forEach(h=>add(h[0],h[1]));Object.values(CLS.bobo).forEach(l=>add('bobo',l[0]));CLS.stuff.forEach(x=>add('pip',x[1]+'!'));
Object.keys(WD).forEach(w=>add('owl',w));
/* 루루의 놀이터: 놀이기구 대사는 루루·나 둘 다, 설명은 보보(Lulu→She), 단어·명령은 핍 */
for(const [k,o] of Object.entries(PGSAY)){if(Array.isArray(o)){add('lulu',o[0]);add('me',o[0]);continue}for(const [kk,v] of Object.entries(o)){if(kk==='n'){add('bobo',v[0]);add('bobo',v[0].replace(/^Lulu /,'She '))}else{add('lulu',v[0]);add('me',v[0])}}if(o.l){add('lulu',o.l[0]);add('me',o.l[0])}}
PGWORDS.forEach(w=>add('pip',w[1]+'!'));PGCMD.forEach(c=>add('pip',c[0]));["Great job!","Good job!"].forEach(t=>add('pip',t));add('bobo','Try again!');
GAMESAY.forEach(l=>add('lulu',l[0]));OUTFIT.forEach(o=>add('lulu',o[2]));Object.values(STKSAY).forEach(t=>add('lulu',t));
return L;`)();
const seen=new Set();const uniq=out.filter(([w,t])=>{const k=w+'|'+t;if(seen.has(k))return false;seen.add(k);return true});
fs.writeFileSync(process.argv[3],JSON.stringify(uniq));console.log('lines',uniq.length,'by',['lulu','bobo','pip'].map(w=>w+':'+uniq.filter(x=>x[0]===w).length).join(' '));
