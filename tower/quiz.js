/* 냥냥 별사탕 지키기 — 문제 창 (docs/TOWER.md 3장)
   쉬움(아이): 듣고 그림 고르기 · 그림 보고 단어 고르기 · 첫 글자 고르기 · 구구단
   어려움(어른): 글자 타일로 철자 · 그림 보고 단어 고르기 · 두 자리 × 한 자리 곱셈
   타워 키우기: 타워 이름(CAT·SUN·FAN) 철자. 틀린 글자는 흔들리기만 하고 다시 고를 수 있다.
   단어·그림은 shared/content.js 의 WD, 음성은 shared/voice.js 의 say(). ask() 는 Promise {ok, word, cancel} */
const TQ=(()=>{
const LIST=('cat dog pig fox hen duck cow bee ant bat fish bird bug owl lion sheep goat frog crab whale '+
 'apple banana egg milk cake bread nut corn lemon pie hat cap bag box sock bed pen cup map bus van car sun moon star tree ball kite book bell key ring drum boat hand nose eye ear')
 .split(' ').filter(w=>typeof WD!=='undefined'&&WD[w]);
const miss={};
const pic=w=>WD[w]?WD[w][1]:'❓';
const ko=w=>WD[w]?(WD[w][2]||''):'';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const rint=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function pickWord(){const ws=LIST.map(w=>1+(miss[w]||0)*3);let r=Math.random()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<LIST.length;i++){r-=ws[i];if(r<=0)return LIST[i]}return LIST[0]}
const others=(ans,n)=>mix(LIST.filter(w=>w!==ans&&pic(w)!==pic(ans))).slice(0,n);
const speak=w=>{try{hush();say(w,'lulu',.85)}catch(e){}};
const SPK='<svg viewBox="0 0 24 24" width="30" height="30"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';

let box=null;
function ui(){if(box)return box;box=document.createElement('div');box.className='qz';box.hidden=true;box.innerHTML='<div class="qbox"><button class="qx" aria-label="닫기">✕</button><div class="qt"></div><div class="qa"></div><div class="qc"></div><div class="qf"></div></div>';document.body.appendChild(box);return box}

/* 문제 종류 고르기 */
function kindFor(o){
 if(o.tower)return 'tower';
 const lvl=o.lvl==='hard'?'hard':'easy';let subj=o.subj||'mix';
 if(subj==='mix')subj=Math.random()<.5?'en':'math';
 if(subj==='math')return lvl==='hard'?'mul2':'times';
 const r=Math.random();
 if(lvl==='hard')return r<.65?'spell':'pic';
 return r<.4?'listen':r<.7?'pic':'first'}

function numChoices(ans){const s=new Set([ans]);const d=[1,2,3,10,-1,-2,-10,5,-5,ans%10===0?7:9];for(const x of mix(d)){if(s.size>=4)break;const v=ans+x;if(v>0)s.add(v)}return mix([...s])}

let chain=Promise.resolve();
function ask(o){const p=chain.then(()=>run(o||{}));chain=p.catch(()=>{});return p}

function run(o){return new Promise(res=>{
 const B=ui(),T=B.querySelector('.qt'),A=B.querySelector('.qa'),C=B.querySelector('.qc'),F=B.querySelector('.qf'),X=B.querySelector('.qx');
 const kind=kindFor(o);let word=o.word&&WD[o.word]?o.word:pickWord();let done=false;
 const title=o.title?`<div class="qtt">${esc(o.title)}</div>`:'';
 F.textContent='';F.className='qf';C.innerHTML='';A.innerHTML='';B.hidden=false;B.dataset.kind=kind;
 X.hidden=!o.canClose;
 const finish=(ok,shown)=>{if(done)return;done=true;
  if(ok){F.textContent=o.okText||'딩동! 맞았어요';F.className='qf ok';try{chime(true)}catch(e){}if(kind!=='times'&&kind!=='mul2'&&kind!=='tower')speak(word)}
  else{F.innerHTML='정답은 <b class="en">'+esc(shown)+'</b> 이에요';F.className='qf no';if(kind!=='times'&&kind!=='mul2'){miss[word]=(miss[word]||0)+1;speak(word)}}
  C.querySelectorAll('button').forEach(b=>b.disabled=true);
  setTimeout(()=>{B.hidden=true;res({ok,word:kind==='times'||kind==='mul2'?'':word})},ok?1100:2300)};
 X.onclick=()=>{if(done)return;done=true;B.hidden=true;try{hush()}catch(e){}res({ok:false,cancel:true})};
 const choice=(items,render,isOk,shownAns)=>{C.className='qc ch'+items.length;C.innerHTML='';items.forEach(v=>{const b=document.createElement('button');b.className='qo';b.innerHTML=render(v);b.onclick=()=>{if(done)return;const ok=isOk(v);b.classList.add(ok?'good':'bad');finish(ok,shownAns)};C.appendChild(b)})};

 if(kind==='listen'){
  T.innerHTML=title+'잘 듣고 맞는 그림을 골라요';
  A.innerHTML=`<button class="spk">${SPK} 다시 듣기</button>`;A.querySelector('.spk').onclick=()=>speak(word);
  choice(mix([word,...others(word,2)]),w=>`<span class="em">${pic(w)}</span>`,w=>w===word,word);setTimeout(()=>speak(word),250)}
 else if(kind==='pic'){
  T.innerHTML=title+'그림에 맞는 영어 단어를 골라요';
  A.innerHTML=`<div class="big">${pic(word)}</div><div class="ko">${esc(ko(word))}</div>`;
  choice(mix([word,...others(word,2)]),w=>`<span class="en">${esc(w)}</span>`,w=>w===word,word)}
 else if(kind==='first'){
  T.innerHTML=title+'첫 글자는 무엇일까요?';
  A.innerHTML=`<div class="big">${pic(word)}</div><button class="spk">${SPK} 듣기</button>`;A.querySelector('.spk').onclick=()=>speak(word);
  const f=word[0];const pool=mix('abcdefghijklmnoprstuw'.split('').filter(c=>c!==f)).slice(0,2);
  choice(mix([f,...pool]),c=>`<span class="en letter">${c}</span>`,c=>c===f,f+' ('+word+')');setTimeout(()=>speak(word),250)}
 else if(kind==='times'||kind==='mul2'){
  const a=kind==='times'?rint(2,9):rint(12,49),b=kind==='times'?rint(2,9):rint(3,9),ans=a*b;
  T.innerHTML=title+(kind==='times'?'구구단 문제!':'곱셈 문제!');
  A.innerHTML=`<div class="math en">${a} × ${b} = ?</div>`;
  choice(numChoices(ans),v=>`<span class="en">${v}</span>`,v=>v===ans,a+' × '+b+' = '+ans)}
 else{ /* spell · tower: 글자 타일 */
  if(kind==='tower')word=o.tower;
  const W=word.toLowerCase(),forgiving=kind==='tower';
  T.innerHTML=title+(kind==='tower'?`<b class="en">${esc(W.toUpperCase())}</b> 글자를 차례로 눌러요`:'글자를 눌러 단어를 만들어요');
  A.innerHTML=`<div class="big">${kind==='tower'?(o.icon||''):pic(W)}</div>${kind==='tower'?'':`<div class="ko">${esc(ko(W))}</div>`}<button class="spk">${SPK} 듣기</button><div class="slots">${W.split('').map(()=>'<span></span>').join('')}</div>`;
  A.querySelector('.spk').onclick=()=>speak(W);
  const extra=mix('abcdefghiklmnoprstuw'.split('').filter(c=>!W.includes(c))).slice(0,forgiving?1:2);
  const tiles=mix([...W.split(''),...extra]);const slots=[...A.querySelectorAll('.slots span')];let i=0,typed='',bad=0;
  C.className='qc tiles';C.innerHTML='';
  tiles.forEach(ch=>{const b=document.createElement('button');b.className='tile en';b.textContent=forgiving?ch.toUpperCase():ch;b.onclick=()=>{if(done||b.disabled)return;
   if(forgiving&&ch!==W[i]){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');bad++;return}
   b.disabled=true;slots[i].textContent=forgiving?ch.toUpperCase():ch;typed+=ch;i++;
   if(i>=W.length)finish(forgiving||typed===W,W)};C.appendChild(b)});
  if(!forgiving){const del=document.createElement('button');del.className='tile del';del.textContent='⌫';del.onclick=()=>{if(done||!i)return;i--;const last=typed[i];typed=typed.slice(0,i);slots[i].textContent='';const t=[...C.querySelectorAll('.tile:disabled')].reverse().find(b=>b.textContent===last);if(t)t.disabled=false};C.appendChild(del)}
  if(kind!=='tower')setTimeout(()=>speak(W),250)}
})}
const busy=()=>!!(box&&!box.hidden);
return {ask,busy,LIST,pic};
})();
