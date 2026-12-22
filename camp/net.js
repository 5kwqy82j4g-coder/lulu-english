/* 루루 캠프 — 두 기기 연결 (docs/CAMP.md 4장)
   1) 무료 공개 MQTT 중계(웹소켓)로 바로 잇는다: 방을 만든 쪽과 들어온 쪽이 같은 "방 번호 주제"로 메시지를 주고받음.
      공유기·와이파이 설정과 상관없이 인터넷만 되면 이어진다. (라이브러리 없이 MQTT 3.1.1 최소 규칙만 직접 구현)
   2) 이어진 뒤 뒤에서 WebRTC 직접 연결을 시도한다. 되면 게임 데이터는 기기끼리 바로(빠름), 안 되면 중계로 계속.
   ?local=1 : 같은 브라우저 두 탭을 BroadcastChannel 로 연결(시험용)
   ?mqtt=ws://주소[,ws://주소2] : 다른 중계 서버(시험용)
   ?nodirect=1 : 직접 연결 시도 안 함(시험용) */
const NET=(()=>{
const Q=new URLSearchParams(location.search);
const LOCAL=Q.has('local');
const BROKERS=Q.get('mqtt')?Q.get('mqtt').split(','):['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const DIRECT=!Q.has('nodirect');
const ROOT=(typeof NET_ROOT==='string'&&NET_ROOT)||'lulucamp/v2/';  // 다른 게임(tower.html)은 NET_ROOT 로 자기 방 번호 공간을 씀
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};
const rnd=n=>Math.random().toString(36).slice(2,2+n);
const err=(code,diag)=>({code,diag:diag||''});
const short=u=>String(u).replace(/^wss?:\/\//,'').replace(/[:/].*$/,'');

/* ---------- MQTT 3.1.1 최소 클라이언트 (QoS 0) ---------- */
let te=null,td=null;const enc=s=>(te=te||new TextEncoder()).encode(s),dec=b=>(td=td||new TextDecoder()).decode(b);
const cat=(...a)=>{const n=a.reduce((s,x)=>s+x.length,0),o=new Uint8Array(n);let i=0;a.forEach(x=>{o.set(x,i);i+=x.length});return o};
const u8=a=>Uint8Array.from(a);
const mstr=s=>{const b=enc(s);return cat(u8([b.length>>8,b.length&255]),b)};
const rlen=n=>{const o=[];do{let d=n%128;n=Math.floor(n/128);if(n>0)d|=128;o.push(d)}while(n>0);return u8(o)};
const pkt=(h,body)=>cat(u8([h]),rlen(body.length),body);
const CONNECT=id=>pkt(0x10,cat(mstr('MQTT'),u8([4,2,0,30]),mstr(id)));
const SUB=(id,t)=>pkt(0x82,cat(u8([id>>8,id&255]),mstr(t),u8([0])));
const PUB=(t,s)=>pkt(0x30,cat(mstr(t),enc(s)));

/* mq: 한 중계 서버 연결. keep 이면 끊겨도 다시 붙고 구독도 다시 한다 */
function mq(url,onMsg,opt){opt=opt||{};
 let ws=null,up=false,closed=false,buf=new Uint8Array(0),subs=[],pid=1,ping=null,rt=null,retry=0,onAck=null;
 const state=s=>{try{opt.onState&&opt.onState(s)}catch(e){}};
 const parse=()=>{for(;;){if(buf.length<2)return;let m=1,n=0,i=1,d;do{if(i>=buf.length)return;d=buf[i++];n+=(d&127)*m;m*=128}while(d&128);
  if(buf.length<i+n)return;const h=buf[0],b=buf.subarray(i,i+n);buf=buf.slice(i+n);const t=h>>4;
  if(t===2){onAck&&onAck(b[1])}
  else if(t===3){const tl=b[0]<<8|b[1];const topic=dec(b.subarray(2,2+tl));const off=2+tl+((h>>1)&3?2:0);let o;try{o=JSON.parse(dec(b.subarray(off)))}catch(e){continue}try{onMsg(topic,o)}catch(e){}}}};
 const connect=()=>new Promise((res,rej)=>{
  let s;try{s=new WebSocket(url,['mqtt'])}catch(e){rej('nosignal');return}
  s.binaryType='arraybuffer';ws=s;up=false;buf=new Uint8Array(0);let ok=false;
  const to=setTimeout(()=>{if(!ok){rej('nosignal');try{s.close()}catch(e){}}},8000);
  onAck=rc=>{clearTimeout(to);if(rc!==0){rej('nosignal');try{s.close()}catch(e){}return}ok=true;up=true;retry=0;
   subs.forEach(t=>s.send(SUB(pid++&0xffff||1,t)));clearInterval(ping);ping=setInterval(()=>{try{s.readyState===1&&s.send(u8([0xC0,0]))}catch(e){}},15000);res()};
  s.onopen=()=>{try{s.send(CONNECT('lc'+rnd(10)))}catch(e){}};
  s.onmessage=e=>{if(ws!==s)return;buf=cat(buf,new Uint8Array(e.data));parse()};
  s.onerror=()=>{if(!ok){clearTimeout(to);rej('nosignal')}};
  s.onclose=()=>{if(ws!==s)return;up=false;clearInterval(ping);if(!ok){clearTimeout(to);rej('nosignal');return}if(!closed){state('down');if(opt.keep)later()}};
 });
 const again=()=>connect().then(()=>state('up'),()=>later());
 function later(){if(closed||rt)return;rt=setTimeout(()=>{rt=null;if(!closed)again()},Math.min(8000,1000*(1+retry++)))}
 const vis=()=>{if(document.visibilityState==='visible'&&!closed&&opt.keep&&!(ws&&ws.readyState<=1)){clearTimeout(rt);rt=null;again()}};
 if(opt.keep&&typeof document!=='undefined')document.addEventListener('visibilitychange',vis);
 return {url,ready:connect(),
  get up(){return up},
  sub(t){if(!subs.includes(t))subs.push(t);if(up)ws.send(SUB(pid++&0xffff||1,t))},
  pub(t,o){if(up&&ws.readyState===1)ws.send(PUB(t,JSON.stringify(o)))},
  close(){closed=true;clearInterval(ping);clearTimeout(rt);if(typeof document!=='undefined')document.removeEventListener('visibilitychange',vis);try{up&&ws.send(u8([0xE0,0]))}catch(e){}try{ws&&ws.close()}catch(e){}}}}

/* ---------- 한 쌍의 연결(중계 + 직접) ----------
   tx(obj): 중계로 보내기. 직접(dc)이 열리면 그쪽으로 보냄. 받은 것은 어느 길이든 같은 onmsg 로.
   살아 있음 확인(2초마다 'p'): 중계로는 늘 보내고, 직접 길이 열려 있으면 그쪽으로도 보내요.
   직접 길이 열려 있다고 나오는데 5초 넘게 그 길로 아무것도 안 오면 막힌 것으로 보고 중계로 돌아가요(태블릿에서 직접 길이 조용히 막히던 문제).
   어느 길로도 15초 동안 아무것도 안 오면 끊긴 것으로 봐요 */
function link(tx,offerer,onClose){
 let handler=null,dc=null,pc=null,last=Date.now(),lastD=0,dead=false,pend=[],haveRemote=false;
 const L={via:'relay',
  send(o){const m={k:'d',o};if(dc&&dc.readyState==='open'){try{dc.send(JSON.stringify(m));return}catch(e){}}tx(m)},
  set onmsg(f){handler=f},
  close(){if(dead)return;dead=true;clearInterval(hb);try{tx({k:'bye'})}catch(e){}stopDirect()},
  /* 들어온 메시지(중계/직접 공통) */
  got(m,direct){last=Date.now();if(direct)lastD=last;if(m.k==='d'){handler&&handler(m.o)}else if(m.k==='bye'){gone()}else if(m.k==='s'){sig(m.m)}}};
 const gone=()=>{if(dead)return;dead=true;clearInterval(hb);stopDirect();onClose()};
 const hb=setInterval(()=>{const now=Date.now();if(now-last>15000){gone();return}
  if(dc&&dc.readyState==='open'&&now-lastD>5000)stopDirect();
  const m={k:'p'};if(dc&&dc.readyState==='open'){try{dc.send(JSON.stringify(m))}catch(e){}}try{tx(m)}catch(e){}},2000);
 function stopDirect(){try{dc&&dc.close()}catch(e){}try{pc&&pc.close()}catch(e){}dc=null;pc=null;L.via='relay'}
 function hook(ch){const on=()=>{if(dead)return;dc=ch;L.via='direct';lastD=Date.now()};ch.onopen=on;if(ch.readyState==='open')on();  /* 받는 쪽은 이미 열린 채로 오기도 해요 */
  ch.onclose=()=>{if(dc===ch){dc=null;L.via='relay'}};ch.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}L.got(m,true)}}
 function mkpc(){if(pc||typeof RTCPeerConnection==='undefined')return null;
  try{pc=new RTCPeerConnection(ICE)}catch(e){return null}
  pc.onicecandidate=e=>{if(e.candidate)tx({k:'s',m:{t:'c',c:e.candidate.toJSON?e.candidate.toJSON():e.candidate}})};
  pc.onconnectionstatechange=()=>{if(pc&&(pc.connectionState==='failed'||pc.connectionState==='closed')){if(dc){dc=null}L.via='relay'}};
  pc.ondatachannel=e=>hook(e.channel);
  setTimeout(()=>{if(pc&&!(dc&&dc.readyState==='open'))stopDirect()},20000);return pc}
 const desc=d=>d.toJSON?d.toJSON():{type:d.type,sdp:d.sdp};
 const flush=()=>{haveRemote=true;pend.forEach(c=>pc&&pc.addIceCandidate(c).catch(()=>{}));pend=[]};
 async function sig(m){try{
  if(m.t==='o'){if(pc)stopDirect();if(!mkpc())return;await pc.setRemoteDescription(m.d);flush();const a=await pc.createAnswer();await pc.setLocalDescription(a);tx({k:'s',m:{t:'a',d:desc(pc.localDescription)}})}
  else if(m.t==='a'&&pc){await pc.setRemoteDescription(m.d);flush()}
  else if(m.t==='c'&&pc&&m.c){if(haveRemote)pc.addIceCandidate(m.c).catch(()=>{});else pend.push(m.c)}}catch(e){}}
 L.tryDirect=async()=>{if(!DIRECT||!offerer||!mkpc())return;try{hook(pc.createDataChannel('camp',{ordered:true}));const o=await pc.createOffer();await pc.setLocalDescription(o);tx({k:'s',m:{t:'o',d:desc(pc.localDescription)}})}catch(e){stopDirect()}};
 return L}
const pub=L=>({send:o=>L.send(o),close:()=>L.close(),set onmsg(f){L.onmsg=f},get via(){return L.via}});

/* ---------- 방 만들기 ----------
   onJoin(conn) 손님이 들어옴 · onLeave() 손님이 나감 · onState('down'|'up') 중계와 끊김/다시 붙음 */
async function host(onJoin,onLeave,onState){
 if(LOCAL)return localHost(onJoin,onLeave);
 let c=null,handle=null;
 for(const url of BROKERS){const x=mq(url,(t,m)=>handle&&handle(t,m),{keep:true,onState});try{await x.ready;c=x;break}catch(e){x.close()}}
 if(!c)throw err('nosignal');
 const hid=rnd(8);
 for(let tries=0;tries<5;tries++){
  const code=String(1000+Math.floor(Math.random()*9000)),base=ROOT+code;
  let busy=false,cur=null,curG=null;
  handle=(t,m)=>{if(t!==base+'/h'||!m)return;
   if(m.k==='probe'){if(m.id!==hid)c.pub(base+'/h',{k:'busy',to:m.id});return}
   if(m.k==='busy'){if(m.to===hid)busy=true;return}
   if(!m.g)return;
   if(m.k==='join'){
    if(cur&&curG===m.g){c.pub(base+'/g/'+m.g,{k:'ok'});return}  // 같은 손님이 다시 물어봄
    if(cur){const old=cur;cur=null;old.close()}
    const g=m.g;curG=g;const me=link(o=>c.pub(base+'/g/'+g,o),false,()=>{if(cur===me){cur=null;onLeave()}});cur=me;
    c.pub(base+'/g/'+g,{k:'ok'});onJoin(pub(me));return}
   if(cur&&m.g===curG)cur.got(m)};
  c.sub(base+'/h');c.pub(base+'/h',{k:'probe',id:hid});
  await new Promise(r=>setTimeout(r,900));
  if(!busy)return {code,via:short(c.url),close:()=>{cur&&cur.close();setTimeout(()=>c.close(),200)}};
  handle=null;
 }
 c.close();throw err('taken')}

/* ---------- 방 들어가기 ----------
   실패하면 {code,diag}: nosignal 중계 서버에 못 붙음 · nohost 그 번호 방이 대답 없음 */
async function join(code,onClose){
 if(LOCAL)return localJoin(code,onClose);
 const base=ROOT+code,g=rnd(8);let reached=[];
 for(const url of BROKERS){
  let L=null,ok=false;
  const c=mq(url,(t,m)=>{if(t!==base+'/g/'+g||!m)return;if(m.k==='ok'){ok=true;return}L&&L.got(m)},{keep:true});
  try{await c.ready}catch(e){c.close();continue}
  reached.push(short(url));c.sub(base+'/g/'+g);
  const ask=()=>c.pub(base+'/h',{k:'join',g});
  await new Promise(r=>setTimeout(r,250));ask();
  for(let i=0;i<14&&!ok;i++){await new Promise(r=>setTimeout(r,500));if(i%3===2)ask()}
  if(!ok){c.close();continue}
  let closedByMe=false;
  L=link(o=>c.pub(base+'/h',Object.assign({g},o)),true,()=>{c.close();if(!closedByMe)onClose()});
  L.tryDirect();
  const p=pub(L);const close=p.close;
  return {send:p.send,set onmsg(f){p.onmsg=f},get via(){return L.via},close(){closedByMe=true;close.call(p);setTimeout(()=>c.close(),200)}};  // 'bye'가 먼저 나가도록 잠깐 뒤에 끊음
 }
 throw err(reached.length?'nohost':'nosignal',reached.length?'중계 '+reached.join('·'):'중계 서버 못 찾음')}

/* ---- 시험용: 같은 브라우저 두 탭 ---- */
function localHost(onJoin,onLeave){
 const code=String(1000+Math.floor(Math.random()*9000));const bc=new BroadcastChannel(ROOT+code);let handler=null,alive=0,timer=null;
 const c={send:o=>bc.postMessage({h:1,o}),close:()=>bc.close(),set onmsg(f){handler=f}};
 bc.onmessage=e=>{const d=e.data;if(d.h)return;if(d.hello){if(alive)onLeave();alive=Date.now();bc.postMessage({h:1,welcome:1});onJoin(c);return}alive=Date.now();if(d.o&&handler)handler(d.o)};
 timer=setInterval(()=>{if(alive){bc.postMessage({h:1,o:{t:'ping'}});if(Date.now()-alive>4000){alive=0;onLeave()}}},1000);
 return Promise.resolve({code,close(){clearInterval(timer);bc.close()}})}
function localJoin(code,onClose){return new Promise((res,rej)=>{const bc=new BroadcastChannel(ROOT+code);let handler=null,ok=false,last=Date.now(),t;
 const c={send:o=>bc.postMessage({o}),close:()=>{clearInterval(t);bc.close()},set onmsg(f){handler=f}};
 bc.onmessage=e=>{const d=e.data;if(!d.h)return;last=Date.now();if(d.welcome&&!ok){ok=true;res(c);return}if(d.o&&handler)handler(d.o)};
 bc.postMessage({hello:1});setTimeout(()=>{if(!ok){clearInterval(t);bc.close();rej(err('nohost'))}},3000);
 t=setInterval(()=>{bc.postMessage({o:{t:'ping'}});if(ok&&Date.now()-last>4000){clearInterval(t);onClose()}},1000)})}

return {host,join,LOCAL};
})();
