/* 루루 캠프 — 두 기기 연결 (docs/CAMP.md 4장)
   WebRTC 데이터 채널(브라우저 내장). 서로 찾는 신호만 PeerJS 공개 신호 서버를 웹소켓으로 쓴다(라이브러리 없이 같은 규칙으로 메시지 주고받기).
   같은 와이파이여도 공유기가 기기끼리 바로 못 잇게 막는 일이 많아서(2.4G·5G 묶음, 기기 격리, mDNS 막힘)
   무료 공개 TURN 중계 서버를 함께 넣는다. 바로 이어지면 바로, 안 되면 중계로 이어진다.
   ?local=1 : 같은 브라우저 두 탭을 BroadcastChannel 로 연결(시험용)
   ?signal=host:port : 다른 PeerJS 서버(시험용, http/ws)
   ?relay=1 : 중계 서버로만 잇기(시험용) */
const NET=(()=>{
const Q=new URLSearchParams(location.search);
const LOCAL=Q.has('local');
const SIG=Q.get('signal');
const PREFIX='lulucamp-v1-';
const ICE={iceServers:[
 {urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},
 {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'},
 {urls:['turn:freestun.net:3478'],username:'free',credential:'free'}
],iceCandidatePoolSize:2};
if(Q.has('relay'))ICE.iceTransportPolicy='relay';
const rnd=n=>Math.random().toString(36).slice(2,2+n);
const err=(code,diag)=>({code,diag:diag||''});

/* 신호 서버 연결: OPEN 을 받으면 준비 완료.
   keep:true 면 끊겨도(화면 꺼짐·와이파이 바뀜) 같은 이름으로 다시 붙는다 → 방 번호가 그대로 살아 있음 */
function signal(id,onMsg,opt){opt=opt||{};
 const url=()=>SIG?`ws://${SIG}/peerjs?key=peerjs&id=${id}&token=${rnd(10)}&version=1.5.4`:`wss://0.peerjs.com:443/peerjs?key=peerjs&id=${id}&token=${rnd(10)}&version=1.5.4`;
 let ws=null,closed=false,retry=0,rt=null;
 const state=s=>{try{opt.onState&&opt.onState(s)}catch(e){}};
 const connect=()=>new Promise((res,rej)=>{
  let s;try{s=new WebSocket(url())}catch(e){rej('nosignal');return}
  ws=s;let opened=false;
  const to=setTimeout(()=>{if(!opened){rej('nosignal');try{s.close()}catch(e){}}},12000);
  s.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
   if(m.type==='OPEN'){opened=true;clearTimeout(to);retry=0;res();return}
   if(m.type==='ID-TAKEN'){clearTimeout(to);rej('taken');try{s.close()}catch(_){}return}
   if(m.type==='ERROR'){clearTimeout(to);rej('error');return}
   if(m.type==='HEARTBEAT')return;
   onMsg(m)};
  s.onerror=()=>{if(!opened){clearTimeout(to);rej('nosignal')}};
  s.onclose=()=>{if(ws!==s||closed)return;if(opened){state('down');if(opt.keep)later()}};
 });
 const again=()=>connect().then(()=>state('up'),()=>later());
 function later(){if(closed||rt)return;rt=setTimeout(()=>{rt=null;if(!closed)again()},Math.min(8000,1000*(1+retry++)))}
 const vis=()=>{if(document.visibilityState==='visible'&&!closed&&!(ws&&ws.readyState<=1)){clearTimeout(rt);rt=null;again()}};
 if(opt.keep&&typeof document!=='undefined')document.addEventListener('visibilitychange',vis);
 const hb=setInterval(()=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({type:'HEARTBEAT'}))},5000);
 return {ready:connect(),
  send(type,dst,payload){if(ws&&ws.readyState===1)ws.send(JSON.stringify({type,dst,payload}))},
  close(){closed=true;clearInterval(hb);clearTimeout(rt);if(opt.keep&&typeof document!=='undefined')document.removeEventListener('visibilitychange',vis);try{ws&&ws.close()}catch(e){}}}}

/* 한 쪽 WebRTC 연결. st: 어떤 길(h 집 안·s 공유기 밖·r 중계)을 찾았는지 세어 둔다(오류 때 보여 줌) */
const ctype=c=>{const m=/ typ (\w+)/.exec(c&&c.candidate||'');return m?m[1][0]:'?'};
function peer(sig,remote,offerer,cb){
 const pc=new RTCPeerConnection(ICE);let dc=null,pend=[],haveRemote=false;
 const st={me:{},you:{},state:'new'};const cnt=(o,k)=>{o[k]=(o[k]||0)+1};
 pc.onicecandidate=e=>{if(e.candidate){cnt(st.me,ctype(e.candidate));sig.send('CANDIDATE',remote,{c:e.candidate.toJSON?e.candidate.toJSON():e.candidate})}};
 pc.onconnectionstatechange=()=>{const s=pc.connectionState;st.state=s;if(s==='failed'||s==='closed')cb.close()};
 pc.oniceconnectionstatechange=()=>{if(pc.iceConnectionState==='failed'){st.state='failed';cb.close()}};
 const hook=ch=>{dc=ch;ch.onopen=()=>cb.open(ch);ch.onclose=()=>cb.close();ch.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}cb.msg(m)}};
 if(offerer){hook(pc.createDataChannel('camp',{ordered:true}));
  pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>sig.send('OFFER',remote,{sdp:pc.localDescription.toJSON?pc.localDescription.toJSON():{type:pc.localDescription.type,sdp:pc.localDescription.sdp}}))}
 else pc.ondatachannel=e=>hook(e.channel);
 const flush=()=>{haveRemote=true;pend.forEach(c=>pc.addIceCandidate(c).catch(()=>{}));pend=[]};
 const desc=d=>d.toJSON?d.toJSON():{type:d.type,sdp:d.sdp};
 return {pc,st,
  diag(){const f=o=>['h','s','r'].map(k=>k+(o[k]||0)).join('');return `내 ${f(st.me)} · 상대 ${f(st.you)} · ${st.state}`},
  async onSignal(m){const p=m.payload||{};
   if(m.type==='OFFER'){await pc.setRemoteDescription(p.sdp);flush();const a=await pc.createAnswer();await pc.setLocalDescription(a);sig.send('ANSWER',remote,{sdp:desc(pc.localDescription)})}
   else if(m.type==='ANSWER'){await pc.setRemoteDescription(p.sdp);flush()}
   else if(m.type==='CANDIDATE'&&p.c){cnt(st.you,ctype(p.c));if(haveRemote)pc.addIceCandidate(p.c).catch(()=>{});else pend.push(p.c)}},
  close(){try{dc&&dc.close()}catch(e){}try{pc.close()}catch(e){}}}}

/* 방 만들기: 손님이 들어오면 onJoin(conn). 같은 손님이 다시 들어오면 새 연결로 바꿈.
   onState('down'|'up'): 신호 서버와 끊겼다/다시 붙었다 */
async function host(onJoin,onLeave,onState){
 if(LOCAL)return localHost(onJoin,onLeave);
 let last='nosignal';
 for(let tries=0;tries<5;tries++){
  const code=String(1000+Math.floor(Math.random()*9000));
  let cur=null,curId=null;
  const sig=signal(PREFIX+code,m=>{
   if(m.type==='OFFER'){if(cur){cur.p.close();cur=null}
    curId=m.src;const me={};const p=peer(sig,m.src,false,{
     open:ch=>{me.ch=ch;onJoin(conn(ch,()=>p.close()))},
     close:()=>{if(cur===me){cur=null;onLeave()}},msg:x=>me.onmsg&&me.onmsg(x)});
    me.p=p;cur=me;p.onSignal(m).catch(()=>{})}
   else if(cur&&m.src===curId)cur.p.onSignal(m).catch(()=>{})},{keep:true,onState});
  try{await sig.ready;return {code,close:()=>{sig.close();cur&&cur.p.close()}}}
  catch(e){sig.close();last=e;if(e!=='taken')break}
 }
 throw err(last)}
/* conn: send(obj), onmsg 를 바꿔 끼울 수 있는 연결 */
function conn(ch,close){const c={send(o){if(ch.readyState==='open')ch.send(JSON.stringify(o))},close,set onmsg(f){ch.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}f(m)}}};return c}

/* 방 들어가기. 실패하면 {code,diag}:
   nosignal 인터넷/신호 서버 안 됨 · nohost 그 번호 방 없음 · noanswer 방 쪽이 대답 없음 · ice 서로 잇는 길을 못 찾음 */
function join(code,onClose){
 if(LOCAL)return localJoin(code,onClose);
 return new Promise((res,rej)=>{
  let p=null,done=false,answered=false,over=false;
  const fail=c=>{if(over||done)return;over=true;clearTimeout(to);clearTimeout(ato);const d=p?p.diag():'';try{p&&p.close()}catch(e){}sig.close();rej(err(c,d))};
  const sig=signal(PREFIX+'g-'+rnd(8),m=>{
   if(m.type==='EXPIRE'||m.type==='LEAVE'){if(!done)fail('nohost');return}
   if(m.type==='ANSWER'){answered=true;clearTimeout(ato)}
   p&&p.onSignal(m).catch(()=>{})});
  const to=setTimeout(()=>fail(answered?'ice':'noanswer'),35000);
  let ato=null;
  sig.ready.then(()=>{if(over)return;
   ato=setTimeout(()=>{if(!answered)fail('noanswer')},15000);
   p=peer(sig,PREFIX+code,true,{
   open:ch=>{if(over)return;done=true;clearTimeout(to);clearTimeout(ato);res(conn(ch,()=>{p.close();sig.close()}))},
   close:()=>{if(done)onClose();else fail('ice')},msg:()=>{}})}).catch(e=>fail(e==='taken'?'nosignal':e));
 })}

/* ---- 시험용: 같은 브라우저 두 탭 ---- */
function localHost(onJoin,onLeave){
 const code=String(1000+Math.floor(Math.random()*9000));const bc=new BroadcastChannel(PREFIX+code);let handler=null,alive=0,timer=null;
 const c={send:o=>bc.postMessage({h:1,o}),close:()=>bc.close(),set onmsg(f){handler=f}};
 bc.onmessage=e=>{const d=e.data;if(d.h)return;if(d.hello){if(alive)onLeave();alive=Date.now();bc.postMessage({h:1,welcome:1});onJoin(c);return}alive=Date.now();if(d.o&&handler)handler(d.o)};
 timer=setInterval(()=>{if(alive){bc.postMessage({h:1,o:{t:'ping'}});if(Date.now()-alive>4000){alive=0;onLeave()}}},1000);
 return Promise.resolve({code,close(){clearInterval(timer);bc.close()}})}
function localJoin(code,onClose){return new Promise((res,rej)=>{const bc=new BroadcastChannel(PREFIX+code);let handler=null,ok=false,last=Date.now(),t;
 const c={send:o=>bc.postMessage({o}),close:()=>{clearInterval(t);bc.close()},set onmsg(f){handler=f}};
 bc.onmessage=e=>{const d=e.data;if(!d.h)return;last=Date.now();if(d.welcome&&!ok){ok=true;res(c);return}if(d.o&&handler)handler(d.o)};
 bc.postMessage({hello:1});setTimeout(()=>{if(!ok){clearInterval(t);bc.close();rej(err('nohost'))}},3000);
 t=setInterval(()=>{bc.postMessage({o:{t:'ping'}});if(ok&&Date.now()-last>4000){clearInterval(t);onClose()}},1000)})}

return {host,join,LOCAL};
})();
