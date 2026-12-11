/* 루루 캠프 — 두 기기 연결 (docs/CAMP.md 4장)
   WebRTC 데이터 채널(브라우저 내장). 서로 찾는 신호만 PeerJS 공개 신호 서버를 웹소켓으로 쓴다(라이브러리 없이 같은 규칙으로 메시지 주고받기).
   ?local=1 : 같은 브라우저 두 탭을 BroadcastChannel 로 연결(시험용)
   ?signal=host:port : 다른 PeerJS 서버(시험용, http/ws) */
const NET=(()=>{
const Q=new URLSearchParams(location.search);
const LOCAL=Q.has('local');
const SIG=Q.get('signal');
const PREFIX='lulucamp-v1-';
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]};
const rnd=n=>Math.random().toString(36).slice(2,2+n);

/* 신호 서버 연결: OPEN 을 받으면 준비 완료 */
function signal(id,onMsg,onState){
 const url=SIG?`ws://${SIG}/peerjs?key=peerjs&id=${id}&token=${rnd(10)}&version=1.5.4`:`wss://0.peerjs.com:443/peerjs?key=peerjs&id=${id}&token=${rnd(10)}&version=1.5.4`;
 let ws,hb,closed=false;
 const api={send(type,dst,payload){if(ws&&ws.readyState===1)ws.send(JSON.stringify({type,dst,payload}))},close(){closed=true;clearInterval(hb);try{ws.close()}catch(e){}}};
 api.ready=new Promise((res,rej)=>{
  try{ws=new WebSocket(url)}catch(e){rej('nosignal');return}
  const to=setTimeout(()=>rej('timeout'),12000);
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
   if(m.type==='OPEN'){clearTimeout(to);res();return}
   if(m.type==='ID-TAKEN'){clearTimeout(to);rej('taken');return}
   if(m.type==='ERROR'){clearTimeout(to);rej('error');return}
   if(m.type==='HEARTBEAT')return;
   onMsg(m)};
  ws.onerror=()=>{clearTimeout(to);rej('nosignal')};
  ws.onclose=()=>{clearInterval(hb);if(!closed)onState&&onState('signal-closed')};
  hb=setInterval(()=>{if(ws.readyState===1)ws.send(JSON.stringify({type:'HEARTBEAT'}))},5000);
 });
 return api}

/* 한 쪽 WebRTC 연결 */
function peer(sig,remote,offerer,cb){
 const pc=new RTCPeerConnection(ICE);let dc=null,pend=[],haveRemote=false;
 pc.onicecandidate=e=>{if(e.candidate)sig.send('CANDIDATE',remote,{c:e.candidate.toJSON()})};
 pc.onconnectionstatechange=()=>{const s=pc.connectionState;if(s==='failed'||s==='closed')cb.close()};
 const hook=ch=>{dc=ch;ch.onopen=()=>cb.open(ch);ch.onclose=()=>cb.close();ch.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}cb.msg(m)}};
 if(offerer){hook(pc.createDataChannel('camp',{ordered:true}));
  pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>sig.send('OFFER',remote,{sdp:pc.localDescription.toJSON()}))}
 else pc.ondatachannel=e=>hook(e.channel);
 const flush=()=>{haveRemote=true;pend.forEach(c=>pc.addIceCandidate(c).catch(()=>{}));pend=[]};
 return {pc,
  async onSignal(m){const p=m.payload||{};
   if(m.type==='OFFER'){await pc.setRemoteDescription(p.sdp);flush();const a=await pc.createAnswer();await pc.setLocalDescription(a);sig.send('ANSWER',remote,{sdp:pc.localDescription.toJSON()})}
   else if(m.type==='ANSWER'){await pc.setRemoteDescription(p.sdp);flush()}
   else if(m.type==='CANDIDATE'&&p.c){if(haveRemote)pc.addIceCandidate(p.c).catch(()=>{});else pend.push(p.c)}},
  close(){try{dc&&dc.close()}catch(e){}try{pc.close()}catch(e){}}}}

/* 방 만들기: 손님이 들어오면 onJoin(conn). 같은 손님이 다시 들어오면 새 연결로 바꿈 */
async function host(onJoin,onLeave){
 if(LOCAL)return localHost(onJoin,onLeave);
 for(let tries=0;tries<5;tries++){
  const code=String(1000+Math.floor(Math.random()*9000));
  let cur=null,curId=null;
  const sig=signal(PREFIX+code,m=>{
   if(m.type==='OFFER'){if(cur){cur.p.close();cur=null}
    curId=m.src;const me={};const p=peer(sig,m.src,false,{
     open:ch=>{me.ch=ch;onJoin(conn(ch,()=>p.close()))},
     close:()=>{if(cur===me){cur=null;onLeave()}},msg:x=>me.onmsg&&me.onmsg(x)});
    me.p=p;cur=me;p.onSignal(m)}
   else if(cur&&m.src===curId)cur.p.onSignal(m)},null);
  try{await sig.ready;return {code,close:()=>{sig.close();cur&&cur.p.close()}}}
  catch(e){sig.close();if(e!=='taken')throw e}
 }
 throw 'taken'}
/* conn: send(obj), onmsg 를 바꿔 끼울 수 있는 연결 */
function conn(ch,close){const c={send(o){if(ch.readyState==='open')ch.send(JSON.stringify(o))},close,set onmsg(f){ch.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}f(m)}}};return c}

/* 방 들어가기 */
function join(code,onClose){
 if(LOCAL)return localJoin(code,onClose);
 return new Promise((res,rej)=>{
  const sig=signal(PREFIX+'g-'+rnd(8),m=>{if(m.type==='EXPIRE'){done||rej('nohost');return}if(m.type==='LEAVE'&&!done){rej('nohost');return}p&&p.onSignal(m)},null);
  let p=null,done=false;
  const to=setTimeout(()=>{if(!done){rej('timeout');sig.close();p&&p.close()}},20000);
  sig.ready.then(()=>{p=peer(sig,PREFIX+code,true,{
   open:ch=>{done=true;clearTimeout(to);res(conn(ch,()=>{p.close();sig.close()}))},
   close:()=>{if(done)onClose();else{clearTimeout(to);rej('failed')}},msg:()=>{}})}).catch(e=>{clearTimeout(to);rej(e)});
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
 bc.postMessage({hello:1});setTimeout(()=>{if(!ok){bc.close();rej('nohost')}},3000);
 t=setInterval(()=>{bc.postMessage({o:{t:'ping'}});if(ok&&Date.now()-last>4000){clearInterval(t);onClose()}},1000)})}

return {host,join,LOCAL};
})();
