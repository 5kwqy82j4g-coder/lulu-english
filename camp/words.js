/* 루루 캠프 — 영어 문제 (docs/CAMP.md 2장)
   쉬움(easy): 듣고 그림 고르기 / 그림 보고 단어 고르기
   어려움(hard): 글자 타일로 철자 완성(그림+뜻 또는 소리만)
   단어·그림은 shared/content.js 의 WD, 음성은 shared/voice.js 의 say() */
const CAMPW=(()=>{
const LIST=('cat dog pig fox frog hen duck cow bee ant bat fish bird bug owl lion sheep goat horse snake whale crab tiger zebra monkey rabbit '+
 'apple banana egg milk cake bread nut corn lemon pie juice red blue green black white yellow '+
 'one two three four five six seven eight nine ten hat cap bag box sock bed pen cup map bus van car sun moon star tree rock ball kite book bell key ring drum boat ship hand nose eye ear lips tent log')
 .split(' ').filter(w=>WD[w]);
const miss={};const TESTQ=new URLSearchParams(location.search).has('test');
const pic=w=>WD[w][1];
const ko=w=>WD[w][2]||'';
function pickWord(){const ws=LIST.map(w=>1+(miss[w]||0)*3);let r=Math.random()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<LIST.length;i++){r-=ws[i];if(r<=0)return LIST[i]}return LIST[0]}
function others(ans,n){return shuffle(LIST.filter(w=>w!==ans&&pic(w)!==pic(ans))).slice(0,n)}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SPK='<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
const speak=w=>{try{hush();say(w,'lulu',.85)}catch(e){}};

/* 문제 하나: Promise<{ok,word}> */
function ask(level,title){
 return new Promise(res=>{
  const box=document.getElementById('quiz');const w=pickWord();let done=false;if(TESTQ)window.__qw=w;
  const finish=ok=>{if(done)return;done=true;
   if(ok){try{chime(false)}catch(e){}if(miss[w]){miss[w]--}}else{miss[w]=(miss[w]||0)+1}
   speak(w);
   box.querySelector('.qres').innerHTML=ok?`<b class="good">맞았어요! ⭐</b>`:`<b class="bad">정답은 <span class="en">${esc(w)}</span> ${pic(w)}</b>`;
   box.classList.add(ok?'ok':'no');
   setTimeout(()=>{box.hidden=true;box.className='quiz';res({ok,word:w})},ok?900:1900)};
  box.className='quiz';box.hidden=false;
  const head=`<div class="qt">${esc(title)}</div>`;
  if(level==='easy'){
   const listen=Math.random()<.7;const opts=shuffle([w,...others(w,2)]);
   if(listen){
    box.innerHTML=head+`<div class="qq">잘 듣고 그림을 골라요</div><button class="qsay" type="button">${SPK} 다시 듣기</button>
     <div class="qopts">${opts.map(o=>`<button type="button" class="qo pic" data-w="${esc(o)}"><span class="emo">${pic(o)}</span></button>`).join('')}</div><div class="qres"></div>`;
    setTimeout(()=>speak(w),250)}
   else{
    box.innerHTML=head+`<div class="qq">이 그림은 영어로?</div><div class="qbig">${pic(w)}</div>
     <div class="qopts">${opts.map(o=>`<button type="button" class="qo word en" data-w="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="qres"></div>`}
   box.querySelectorAll('.qo').forEach(b=>b.addEventListener('click',()=>{if(done)return;const ok=b.dataset.w===w;b.classList.add(ok?'right':'wrong');if(!ok){const r=box.querySelector(`.qo[data-w="${CSS.escape(w)}"]`);if(r)r.classList.add('right')};finish(ok)}));
  }else{
   const audioOnly=Math.random()<.4;
   const ab='abcdefghijklmnopqrstuvwxyz'.split('').filter(c=>!w.includes(c));
   const tiles=shuffle([...w.split(''),...shuffle(ab).slice(0,2)]);
   let typed=[];
   box.innerHTML=head+(audioOnly?`<div class="qq">잘 듣고 철자를 써요</div><button class="qsay" type="button">${SPK} 다시 듣기</button>`
     :`<div class="qq">철자를 완성해요 <span class="ko">(${esc(ko(w))})</span></div><div class="qbig sm">${pic(w)}</div>`)+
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
  const sb=box.querySelector('.qsay');if(sb)sb.addEventListener('click',()=>speak(w));
 })}
return {ask,LIST,pic,ko,speak};
})();
