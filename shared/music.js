/* Lulu와 영어 놀이 — 배경 음악 엔진 (공용 파일: index.html·game.html 이 함께 씀. 모듈 아님, 전역. voice.js 의 ac()·AC 를 씀) */
/* 배경 음악 (직접 작곡한 짧은 반복 곡) */
const HOME_MEL=[76,0,79,0,84,0,79,0,81,0,79,0,76,0,0,0,74,0,77,0,81,0,77,0,79,0,77,0,74,0,0,0,72,76,79,76,81,79,76,74,72,0,74,0,76,0,79,0,77,76,74,72,74,0,76,0,72,0,0,0,0,0,0,0];
const SONGS={home:{bpm:100,steps:64,vol:.07,mel:HOME_MEL,roots:[48,48,43,43,48,45,43,48]},
 sing:{bpm:104,steps:32,vol:.1,drums:1,roots:[48,48,53,55]},
 /* 무한 계단(game.html): 통통 튀는 멜로디 + 드럼 */
 game:{bpm:120,steps:64,vol:.06,drums:1,mel:[72,0,76,0,79,0,76,0,77,0,81,0,79,0,0,0,72,0,76,0,79,0,84,0,83,0,79,0,81,0,0,0,77,0,81,0,84,0,81,0,79,0,76,0,72,0,0,0,74,0,77,0,79,0,74,0,72,0,0,0,0,0,0,0],roots:[48,48,53,55,48,48,53,43]}};
const mus={on:true,song:'home',step:0,next:0,timer:null,g:null,noise:null};
try{mus.on=localStorage.getItem('lulu-music')!=='0'}catch(e){}
const mf=m=>440*2**((m-69)/12);
function tone(f,t,d,type,v){const c=AC,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(mus.g);o.start(t);o.stop(t+d+.05)}
function noiseHit(t,d,v,hp){const c=AC;if(!mus.noise){const b=c.createBuffer(1,c.sampleRate*.3,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;mus.noise=b}const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=mus.noise;f.type=hp?'highpass':'bandpass';f.frequency.value=hp?7000:1800;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(f).connect(g).connect(mus.g);n.start(t);n.stop(t+d+.02)}
function kick(t){const c=AC,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g).connect(mus.g);o.start(t);o.stop(t+.2)}
function playStep(S,i,t,dt){const r=S.roots[Math.floor(i/8)%S.roots.length];
 if(S.mel){const m=S.mel[i];if(m){tone(mf(m),t,dt*2.2,'sine',.5);tone(mf(m+12),t,dt*1.2,'triangle',.08)}if(i%8===0)tone(mf(r),t,dt*3,'triangle',.45);if(i%8===4)tone(mf(r+7),t,dt*3,'triangle',.35)}
 if(S.beat){if(i%4===0)kick(t);if(i%8===4)noiseHit(t,.09,.22);if(S.beat>1&&i%2===1)noiseHit(t,.03,.08,1)}
 if(S.drums){if(i%4===0)kick(t);if(i%8===4)noiseHit(t,.13,.45);if(i%2===1)noiseHit(t,.04,.12,1);if(i%2===0)tone(mf(r+(i%4?12:0)),t,dt*.9,'triangle',.5);if(i%8===0)[12,16,19].forEach(x=>tone(mf(r+x),t,dt*1.5,'square',.05));if(i%8===6)[12,16,19].forEach(x=>tone(mf(r+x),t,dt*.8,'square',.04))}}
function sched(){if(!AC||AC.state!=='running')return;const S=SONGS[mus.song],dt=60/S.bpm/2;if(mus.next<AC.currentTime)mus.next=AC.currentTime+.05;while(mus.next<AC.currentTime+.12){playStep(S,mus.step%S.steps,mus.next,dt);mus.next+=dt;mus.step++}}
function mStart(){try{const c=ac();if(!mus.g){mus.g=c.createGain();mus.g.gain.value=.0001;mus.g.connect(c.destination)}mus.g.gain.cancelScheduledValues(c.currentTime);mus.g.gain.setTargetAtTime(SONGS[mus.song].vol,c.currentTime,.4);if(!mus.timer){mus.next=c.currentTime+.08;mus.step=0;mus.timer=setInterval(sched,25)}musIcon()}catch(e){}}
function mStop(){if(mus.timer){clearInterval(mus.timer);mus.timer=null}if(mus.g)mus.g.gain.setTargetAtTime(.0001,AC.currentTime,.1);musIcon()}
function musSong(n){if(mus.song===n)return;mus.song=n;if(mus.timer){mus.step=0;mus.g.gain.setTargetAtTime(SONGS[n].vol,AC.currentTime,.3)}}
function duck(on){if(!mus.g||!mus.timer)return;mus.g.gain.setTargetAtTime(SONGS[mus.song].vol*(on?.3:1),AC.currentTime,.12)}
function musIcon(){const b=document.getElementById('mus');if(!b)return;const p=mus.on&&mus.timer&&AC&&AC.state==='running';b.innerHTML=`<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" stroke="${p?'#ff6f9f':'#8a93b8'}" stroke-width="2.4" fill="none"/><circle cx="6.5" cy="18" r="3" fill="${p?'#ff6f9f':'#8a93b8'}"/><circle cx="17.5" cy="16" r="3" fill="${p?'#ff6f9f':'#8a93b8'}"/>${p?'':'<path d="M3 3l18 18" stroke="#8a93b8" stroke-width="2.4" stroke-linecap="round"/>'}</svg>`;b.setAttribute('aria-pressed',p?'true':'false')}
