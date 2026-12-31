/* 냥냥 기지 대작전 — 배경 음악 (코드로 직접 만든 짧은 반복 곡, 음악 파일 없음)
   voice.js 의 ac()·AC 를 씀. 곡: 평화(숲 산책), 싸움(먼지가 올 때), 대장(방패가 깨진 뒤). 켜고 끄기는 localStorage 'lulu-rts-music' */
const BGM_SONGS={
 calm:{bpm:92,vol:.055,lead:'triangle',
  mel:[72,0,76,0,79,0,76,0, 74,0,77,0,81,0,0,0, 79,0,76,0,72,0,74,0, 76,0,0,0,0,0,0,0,
       72,0,74,0,76,0,79,0, 81,0,79,0,76,0,74,0, 77,0,76,0,74,0,71,0, 72,0,0,0,0,0,0,0],
  roots:[48,53,55,48,45,53,55,48],pad:1},
 fight:{bpm:124,vol:.05,lead:'square',drums:1,
  mel:[69,0,72,0,76,0,72,0, 74,0,72,71,69,0,0,0, 67,0,71,0,74,0,71,0, 72,0,71,0,69,0,0,0,
       69,0,72,0,76,0,79,0, 77,0,76,0,74,0,72,0, 71,0,72,0,74,0,71,0, 69,0,0,0,69,0,0,0],
  roots:[45,45,43,43,41,41,40,40]},
 boss:{bpm:138,vol:.05,lead:'sawtooth',drums:2,
  mel:[64,0,64,67,0,69,0,0, 64,0,64,71,0,69,0,67, 64,0,64,67,0,69,0,72, 71,0,69,0,67,0,0,0,
       76,0,74,0,72,0,71,0, 72,0,71,0,69,0,67,0, 69,0,71,0,72,0,74,0, 76,0,0,0,76,0,0,0],
  roots:[40,40,36,36,38,38,35,35]}};
const bgm={on:true,song:'calm',step:0,next:0,timer:null,g:null,noise:null};
try{bgm.on=localStorage.getItem('lulu-rts-music')!=='0'}catch(e){}
const bmf=m=>440*2**((m-69)/12);
function bTone(f,t,d,type,v){const c=AC,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bgm.g);o.start(t);o.stop(t+d+.05)}
function bNoise(t,d,v,hp){const c=AC;if(!bgm.noise){const b=c.createBuffer(1,c.sampleRate*.3,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;bgm.noise=b}
 const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=bgm.noise;f.type=hp?'highpass':'bandpass';f.frequency.value=hp?7000:1600;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(f).connect(g).connect(bgm.g);n.start(t);n.stop(t+d+.02)}
function bKick(t){const c=AC,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);g.gain.setValueAtTime(.8,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g).connect(bgm.g);o.start(t);o.stop(t+.22)}
function bStep(S,i,t,dt){const r=S.roots[Math.floor(i/8)%S.roots.length];const m=S.mel[i%S.mel.length];
 if(m){bTone(bmf(m),t,dt*(S.drums?1.4:2.4),S.lead,S.drums?.16:.32);bTone(bmf(m+12),t,dt*1.1,'sine',.06)}
 if(S.pad){if(i%8===0){bTone(bmf(r),t,dt*7,'sine',.35);bTone(bmf(r+7),t,dt*7,'sine',.18);bTone(bmf(r+16),t,dt*6,'sine',.1)}if(i%4===2)bTone(bmf(r+12),t,dt*1.5,'triangle',.12)}
 if(S.drums){if(i%4===0)bKick(t);if(i%8===4)bNoise(t,.12,.4);if(i%2===1)bNoise(t,.035,.1,1);if(i%2===0)bTone(bmf(r+(i%4?12:0)),t,dt*.9,'triangle',.45);
  if(S.drums>1&&i%4===2)bKick(t);if(S.drums>1&&i%16===14)bNoise(t,.2,.3)}}
function bSched(){if(!AC||AC.state!=='running')return;const S=BGM_SONGS[bgm.song],dt=60/S.bpm/2;if(bgm.next<AC.currentTime)bgm.next=AC.currentTime+.05;
 while(bgm.next<AC.currentTime+.15){bStep(S,bgm.step,bgm.next,dt);bgm.next+=dt;bgm.step++}}
function bgmStart(){if(!bgm.on)return;try{const c=ac();if(c.state!=='running')c.resume().catch(()=>{});if(!bgm.g){bgm.g=c.createGain();bgm.g.gain.value=.0001;bgm.g.connect(c.destination)}
 bgm.g.gain.cancelScheduledValues(c.currentTime);bgm.g.gain.setTargetAtTime(BGM_SONGS[bgm.song].vol,c.currentTime,.5);if(!bgm.timer){bgm.next=c.currentTime+.08;bgm.step=0;bgm.timer=setInterval(bSched,25)}}catch(e){}musIcon()}
function bgmStop(){if(bgm.timer){clearInterval(bgm.timer);bgm.timer=null}if(bgm.g&&AC)bgm.g.gain.setTargetAtTime(.0001,AC.currentTime,.15);musIcon()}
function bgmSong(n){if(!BGM_SONGS[n]||bgm.song===n)return;bgm.song=n;bgm.step=0;if(bgm.timer&&bgm.g&&AC){bgm.g.gain.setTargetAtTime(BGM_SONGS[n].vol,AC.currentTime,.4)}}
function bgmToggle(){bgm.on=!bgm.on;try{localStorage.setItem('lulu-rts-music',bgm.on?'1':'0')}catch(e){}if(bgm.on)bgmStart();else bgmStop()}
/* voice.js 가 소리 상태가 바뀔 때 부르는 이름 */
function musIcon(){const p=bgm.on&&bgm.timer&&AC&&AC.state==='running';for(const id of ['musB','musH']){const b=document.getElementById(id);if(!b)continue;b.textContent=id==='musH'?(bgm.on?'🎵 음악 켜짐':'🔇 음악 꺼짐'):(bgm.on?'🎵':'🔇');b.setAttribute('aria-pressed',bgm.on?'true':'false');b.classList.toggle('off',!bgm.on)}return p}
