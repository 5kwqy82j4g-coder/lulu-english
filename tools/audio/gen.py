import json,hashlib,os,sys,subprocess,time,soundfile as sf,numpy as np
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.int8.onnx','voices-v1.0.bin')
V={'lulu':('af_heart',1.12),'bobo':('am_puck',1.0),'pip':('af_kore',1.22),'me':('af_bella',1.16),'owl':('af_sarah',1.0),'coco':('am_michael',1.25),'momo':('af_sky',1.2)}
SR=24000
lines=json.load(open('lines.json'))
out=sys.argv[1];os.makedirs(out,exist_ok=True)
lim=int(sys.argv[2]) if len(sys.argv)>2 else None
# 있는 audio/index.json 에 더해요(캠프 목록처럼 일부만 만들 때 다른 음성 목록이 지워지지 않게)
ip=os.path.join(out,'index.json');man=json.load(open(ip)) if os.path.exists(ip) else {}
t0=time.time();n=0
def fname(who,text):return hashlib.sha1((who+'|'+text).encode()).hexdigest()[:12]+'.mp3'
for who,text in lines[:lim]:
    f=fname(who,text);man[who+'|'+text]=f;p=os.path.join(out,f)
    if os.path.exists(p):continue
    voice,pf=V[who]
    single=len(text.split())<=2
    spd=0.78 if single else 0.85
    say=text
    a,_=k.create(say,voice=voice,speed=spd,lang='en-us')
    a=np.concatenate([np.zeros(int(SR*.04)),a,np.zeros(int(SR*.08))]);pk=float(np.max(np.abs(a)) or 1);a=a*(0.89/pk)
    sf.write('/tmp/g.wav',a,SR)
    af=f'asetrate={int(SR*pf)},aresample={SR},atempo={1/pf:.4f},' if pf!=1 else ''
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/g.wav','-af',(af.rstrip(',') or 'anull'),'-ar','24000','-ac','1','-b:a','40k',p],check=True)
    n+=1
    if n%100==0:print('progress',n,round(time.time()-t0),flush=True)
json.dump(man,open(os.path.join(out,'index.json'),'w'),ensure_ascii=False,separators=(',',':'))
print('made',n,'in',round(time.time()-t0,1),'s')
