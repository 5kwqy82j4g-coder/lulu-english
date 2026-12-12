/* 루루 캠프 — 영어 문제 (docs/CAMP.md 2장)
   쉬움(easy): 듣고 그림 고르기 / 그림 보고 단어 고르기
   어려움(hard): 글자 타일로 철자 완성(그림+뜻 또는 소리만)
   특별 문제(opt.type): need(동물 친구가 원하는 것), weather(날씨 문장), stones(징검다리 글자 밟기)
   단어·그림은 shared/content.js 의 WD(+ 캠프 전용 EXTRA), 음성은 shared/voice.js 의 say() */
const CAMPW=(()=>{
const LIST=('cat dog pig fox frog hen duck cow bee ant bat fish bird bug owl lion sheep goat horse snake whale crab tiger zebra monkey rabbit '+
 'apple banana egg milk cake bread nut corn lemon pie juice red blue green black white yellow '+
 'one two three four five six seven eight nine ten hat cap bag box sock bed pen cup map bus van car sun moon star tree rock ball kite book bell key ring drum boat ship hand nose eye ear lips tent log')
 .split(' ').filter(w=>WD[w]);
/* WD 에 없는 캠프 단어: [그림, 뜻] */
const EXTRA={fire:['🔥','불'],wood:['🪵','나무(땔감)'],light:['💡','빛'],hungry:['😋','배고픈'],thirsty:['🥤','목마른'],
 left:['⬅️','왼쪽'],right:['➡️','오른쪽'],up:['⬆️','위'],down:['⬇️','아래'],near:['📍','가까이'],berry:['🍓','딸기'],lamp:['🏮','등불']};
const known=w=>!!(WD[w]||EXTRA[w]);
const miss={};const TESTQ=new URLSearchParams(location.search).has('test');
const pic=w=>WD[w]?WD[w][1]:EXTRA[w]?EXTRA[w][0]:'❓';
const ko=w=>WD[w]?(WD[w][2]||''):EXTRA[w]?EXTRA[w][1]:'';
function pickFrom(list){const ws=list.map(w=>1+(miss[w]||0)*3);let r=Math.random()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<list.length;i++){r-=ws[i];if(r<=0)return list[i]}return list[0]}
function others(ans,n){return shuffle(LIST.filter(w=>w!==ans&&pic(w)!==pic(ans))).slice(0,n)}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SPK='<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
const speak=w=>{try{hush();say(w,'lulu',.85)}catch(e){}};
/* 동물 친구가 원하는 것 → 줄 것 */
const NEEDS={hungry:['berry','🍓'],sleepy:['bed','🛏️'],thirsty:['water','💧'],sad:['ball','⚽']};
const WEATHER={rain:["It's rainy!",'🌧️'],snow:["It's snowy!",'❄️'],rainbow:['Look, a rainbow!','🌈'],sun:["It's sunny!",'☀️']};

/* 어떤 단어를 낼지: opt.word(정해진 단어) > opt.pool(이 중에서) > opt.len(글자 수) > 전체 */
function chooseWord(opt){
 if(opt.word&&known(opt.word))return opt.word;
 if(opt.pool){const l=opt.pool.filter(known);if(l.length)return pickFrom(l)}
 if(opt.len){const l=LIST.filter(w=>w.length>=opt.len[0]&&w.length<=opt.len[1]);if(l.length)return pickFrom(l)}
 return pickFrom(LIST)}

/* 문제 하나: Promise<{ok,word}> */
function ask(level,title,opt){
 opt=opt||{};
 return new Promise(res=>{
  const box=document.getElementById('quiz');let done=false;
  const ty=opt.type;
  let w=ty==='need'?(NEEDS[opt.need]?opt.need:'hungry'):ty==='weather'?(WEATHER[opt.w]?opt.w:'rain'):ty==='stones'?chooseWord({len:level==='easy'?[3,3]:[4,5]}):chooseWord(opt);
  if(TESTQ)window.__qw=w;
  const pickNeed=ty==='need'&&level==='easy';
  const answer=pickNeed?NEEDS[w][0]:w;if(TESTQ)window.__qa=answer;
  const sayLine=ty==='weather'&&level==='easy'?WEATHER[w][0]:pickNeed?`I'm ${w}!`:w;
  const finish=ok=>{if(done)return;done=true;
   if(ok){try{chime(false)}catch(e){}if(miss[w]){miss[w]--}}else{miss[w]=(miss[w]||0)+1}
   speak(pickNeed?answer:sayLine);
   const r=box.querySelector('.qres');if(r)r.innerHTML=ok?`<b class="good">맞았어요! ⭐</b>`:`<b class="bad">정답은 <span class="en">${esc(answer)}</span> ${pickNeed?NEEDS[w][1]:pic(w)}</b>`;
   setTimeout(()=>{box.hidden=true;box.className='quiz';box.innerHTML='';res({ok,word:w})},ok?900:1900)};
  box.className='quiz';box.hidden=false;
  const head=`<div class="qt">${esc(title)}</div>`;
  const pickBtns=(opts,label)=>`<div class="qopts">${opts.map(o=>`<button type="button" class="qo pic" data-w="${esc(o.w)}"><span class="emo">${o.e}</span>${label?`<span class="en qlab">${esc(o.w)}</span>`:''}</button>`).join('')}</div><div class="qres"></div>`;
  const wirePick=()=>box.querySelectorAll('.qo').forEach(b=>b.addEventListener('click',()=>{if(done)return;const ok=b.dataset.w===answer;b.classList.add(ok?'right':'wrong');if(!ok){const r=box.querySelector(`.qo[data-w="${CSS.escape(answer)}"]`);if(r)r.classList.add('right')}finish(ok)}));
  const sayBtn=`<button class="qsay" type="button">${SPK} 다시 듣기</button>`;
  if(ty==='stones'){stones(box,head,w,level,finish);return}
  if(pickNeed){
   /* "I'm hungry!" 를 듣고 맞는 것을 골라 줘요 */
   box.innerHTML=head+`<div class="qq">${esc(opt.pet||'🐣')} <span class="en">${esc(sayLine)}</span> ${pic(w)}<br><span class="ko">무엇을 줄까요?</span></div>`+sayBtn+
    pickBtns(shuffle(Object.keys(NEEDS).map(k=>({w:NEEDS[k][0],e:NEEDS[k][1]}))),true);
   wirePick();setTimeout(()=>speak(sayLine),250)}
  else if(ty==='weather'&&level==='easy'){
   box.innerHTML=head+`<div class="qq"><span class="en">${esc(sayLine)}</span><br><span class="ko">맞는 날씨 그림을 골라요</span></div>`+sayBtn+
    pickBtns(shuffle(Object.keys(WEATHER).map(k=>({w:k,e:WEATHER[k][1]}))),false);
   wirePick();setTimeout(()=>speak(sayLine),250)}
  else if(level==='easy'){
   const listen=Math.random()<.7;const opts=shuffle([w,...others(w,2)]);
   if(listen){
    box.innerHTML=head+`<div class="qq">잘 듣고 그림을 골라요</div>`+sayBtn+pickBtns(opts.map(o=>({w:o,e:pic(o)})),false);
    setTimeout(()=>speak(w),250)}
   else{
    box.innerHTML=head+`<div class="qq">이 그림은 영어로?</div><div class="qbig">${pic(w)}</div>
     <div class="qopts">${opts.map(o=>`<button type="button" class="qo word en" data-w="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="qres"></div>`}
   wirePick();
  }else{
   const audioOnly=!ty&&Math.random()<.4;
   const ab='abcdefghijklmnopqrstuvwxyz'.split('').filter(c=>!w.includes(c));
   const tiles=shuffle([...w.split(''),...shuffle(ab).slice(0,2)]);
   let typed=[];
   const lead=ty==='need'?`<div class="qq">${esc(opt.pet||'🐣')} <span class="en">I'm ___!</span> <span class="ko">(${esc(ko(w))})</span></div><div class="qbig sm">${pic(w)}</div>`
    :ty==='weather'?`<div class="qq">날씨 단어 <span class="ko">(${esc(ko(w))})</span></div><div class="qbig sm">${pic(w)}</div>`
    :audioOnly?`<div class="qq">잘 듣고 철자를 써요</div>`+sayBtn
    :`<div class="qq">철자를 완성해요 <span class="ko">(${esc(ko(w))})</span></div><div class="qbig sm">${pic(w)}</div>`;
   box.innerHTML=head+lead+
    `<div class="slots">${w.split('').map(()=>'<span class="sl"></span>').join('')}</div>
     <div class="tiles">${tiles.map((c,i)=>`<button type="button" class="tile en" data-i="${i}">${c}</button>`).join('')}</div>
     <div class="row qtools"><button type="button" class="qb qback">⌫ 지우기</button><button type="button" class="qb qhint">💡 힌트</button></div><div class="qres"></div>`;
   if(audioOnly)setTimeout(()=>speak(w),250);
   const slots=[...box.querySelectorAll('.sl')];
   const draw=()=>slots.forEach((s,i)=>{s.textContent=typed[i]?typed[i].c:'';s.classList.toggle('on',!!typed[i])});
   const tileBtns=[...box.querySelectorAll('.tile')];
   tileBtns.forEach(b=>b.addEventListener('click',()=>{if(done||b.disabled||typed.length>=w.length)return;typed.push({c:b.textContent,b});b.disabled=true;draw();
    if(typed.length===w.length){const s=typed.map(t=>t.c).join('');slots.forEach((sl,i)=>sl.classList.add(s===w?'right':(sl.textContent===w[i]?'right':'wrong')));if(s!==w)slots.forEach((sl,i)=>sl.textContent=w[i]);finish(s===w)}}));
   box.querySelector('.qback').addEventListener('click',()=>{if(done)return;const t=typed.pop();if(t){t.b.disabled=false;draw()}});
   box.querySelector('.qhint').addEventListener('click',e=>{if(done)return;e.currentTarget.disabled=true;
    if(!typed.length){const b=tileBtns.find(b=>!b.disabled&&b.textContent===w[0]);if(b)b.click()}else slots[0].classList.add('hinted');
    const h=box.querySelector('.qq');h.insertAdjacentHTML('beforeend',` <span class="en hintc">${esc(w[0])}…</span>`)});
  }
  const sb=box.querySelector('.qsay');if(sb)sb.addEventListener('click',()=>speak(sayLine));
 })}

/* 징검다리: 단어의 글자를 차례로 밟아 건너요. 틀리면 풍덩! 하고 그 돌(체크포인트)에서 다시. 실패는 없어요 */
function stones(box,head,w,level,finish){
 let i=0;
 const ab='abcdefghijklmnopqrstuvwxyz'.split('');
 const draw=msg=>{
  const row=shuffle([w[i],...shuffle(ab.filter(c=>c!==w[i])).slice(0,level==='easy'?1:2)]);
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
function sfxHop(){const a=ac(),t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.setValueAtTime(500,t);o.frequency.exponentialRampToValueAtTime(900,t+.1);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.15,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.16)}
return {ask,LIST,pic,ko,speak,known,NEEDS,WEATHER};
})();
