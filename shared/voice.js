/* Lulu와 영어 놀이 — 목소리: 미리 녹음한 음성 → 기기 음성, 효과음 (공용 파일: index.html·photo.html·game.html 이 함께 씀. 모듈 아님, 전역) */
/* 배경 음악이 있는 화면은 duckHook 에 함수를 넣으면 말할 때 음악 소리를 줄여 줌 */
let duckHook=null;
/* 목소리: Claude 음성 → 기기 영어 음성 순서로 */
let T=null;const VOICE={lulu:'airy',bobo:'rounded',pip:'glassy',all:'buttery',nar:'buttery'};let runId=0;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* 기기 목소리 목록은 늦게 채워져요(안드로이드 크롬). 비어 있으면 잠깐 기다려 영어 목소리를 골라야 한국어 목소리로 읽지 않아요 */
let VREADY=null;function voicesReady(){const ss=window.speechSynthesis;if(!ss)return Promise.resolve();try{if(ss.getVoices().length)return Promise.resolve()}catch(e){}
 if(!VREADY)VREADY=new Promise(r=>{const t=setTimeout(r,1200);try{ss.addEventListener('voiceschanged',()=>{clearTimeout(t);r()},{once:true})}catch(e){clearTimeout(t);r()}});return VREADY}
try{window.speechSynthesis&&speechSynthesis.getVoices()}catch(e){}
const pickVoice=vs=>vs.find(v=>/^en[-_]US/i.test(v.lang)&&/google|samantha|natural|enhanced/i.test(v.name))||vs.find(v=>/^en[-_]US/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang));
function web(text,who,rate){return voicesReady().then(()=>web0(text,who,rate))}
function web0(text,who,rate){return new Promise(res=>{const fb=setTimeout(res,4000+text.length*140);try{const ss=window.speechSynthesis;if(!ss){clearTimeout(fb);setTimeout(res,900+text.length*60);return}const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=rate*.95;u.pitch={lulu:1.5,bobo:.8,pip:1.8,me:1.35,owl:1.05,coco:1.4,momo:1.6}[who]||1.1;const vs=ss.getVoices();const v=pickVoice(vs);if(v)u.voice=v;u.onend=u.onerror=()=>{clearTimeout(fb);res()};window.__u=u;ss.speak(u)}catch(e){}})}
/* 미리 녹음한 자연스러운 음성(audio/) 우선, 없으면 기기 음성 */
let CLIPS=null;fetch('audio/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{CLIPS=j}).catch(()=>{});
let curAudio=null,curResolve=null;
function stopClip(){if(curAudio){try{curAudio.pause()}catch(e){}curAudio=null}const r=curResolve;curResolve=null;if(r)r()}
const clipRate=r=>r>=1?1.15:r>=.95?1.1:r>=.9?1.05:1;
function playClip(file,rate){stopClip();return new Promise(res=>{const a=new Audio('audio/'+file);curAudio=a;let fin=false;
 const done=v=>{if(fin)return;fin=true;clearTimeout(fb);if(curAudio===a)curAudio=null;if(curResolve===done)curResolve=null;res(v)};curResolve=done;
 const fb=setTimeout(()=>done(),20000);a.playbackRate=rate;try{a.preservesPitch=true}catch(e){}
 a.onended=()=>done();a.onerror=()=>done('fail');a.play().catch(()=>done('fail'))})}
function say(text,who='nar',rate=.9){const my=runId;duckHook&&duckHook(true);const w=(who==='all'||who==='nar')?'lulu':who;const f=CLIPS&&CLIPS[w+'|'+text];
 const p=f?playClip(f,clipRate(rate)).then(r=>r==='fail'&&my===runId?web(text,who,rate):null):T?T.speak(text,{voice:VOICE[who]||'buttery',language:'en',rate}).catch(()=>my===runId?web(text,who,rate):null):web(text,who,rate);
 return Promise.resolve(p).finally(()=>{if(my===runId)duckHook&&duckHook(false)})}
async function sayMany(list,rate){const my=runId;for(const [t,w] of list){if(my!==runId)return;await say(t,w,rate)}}
function hush(){runId++;stopClip();try{T&&T.stop()}catch(e){}try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
function quiet(){stopClip();try{T&&T.stop()}catch(e){}try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
let AC=null;function ac(){if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();AC.onstatechange=()=>{try{musIcon()}catch(e){}}}if(AC.state==='suspended')AC.resume();return AC}
function chime(big){try{const actx=ac();const notes=big?[523,659,784,1047]:[659,988];notes.forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,actx.currentTime+i*.12);g.gain.exponentialRampToValueAtTime(.25,actx.currentTime+i*.12+.02);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+i*.12+.35);o.connect(g).connect(actx.destination);o.start(actx.currentTime+i*.12);o.stop(actx.currentTime+i*.12+.4)})}catch(e){}}
