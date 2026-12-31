"""Join voice clips (tightening long pauses) -> build/vo.wav + build/timeline.js (word times, mouth envelope)"""
import json,subprocess,numpy as np,os,re
from scipy.io import wavfile
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SR=48000;FPS=30
lines=json.load(open(f'{R}/audio/words.json'));out=[np.zeros(int(.12*SR),np.float32)];n=len(out[0]);res=[]
GAP={1:.25,3:.3,5:.45,8:.5,9:.35,11:.35,12:.35,13:.4,14:.45}
for i,l in enumerate(lines,1):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{R}/audio/vo_{i:02d}.mp3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
    w=[list(x) for x in l['words']]; toks=l['text'].split(); assert len(toks)==len(w),(i,len(toks),len(w))
    segs=[];pos=max(0,w[0][1]-.05);shift=-pos;ws=[]
    for k,x in enumerate(w):
        if k and x[1]-w[k-1][2]>.6:
            g0=w[k-1][2]+.26;g1=x[1]-.1
            if g1>g0: segs.append((pos,g0));shift-=g1-g0;pos=g1
        ws.append([toks[k],x[1]+shift+n/SR,x[2]+shift+n/SR])
    segs.append((pos,w[-1][2]+.22))
    f=int(.012*SR)
    for s,e in segs:
        c=a[int(s*SR):int(e*SR)].copy();c[:f]*=np.linspace(0,1,f);c[-f:]*=np.linspace(1,0,f);out.append(c);n+=len(c)
    g=np.zeros(int(GAP.get(i,.18)*SR),np.float32);out.append(g);n+=len(g);res.append(ws)
out.append(np.zeros(int(.9*SR),np.float32));v=np.concatenate(out);v/=np.abs(v).max();wavfile.write(f'{R}/build/vo.wav',SR,v)
dur=len(v)/SR;N=int(dur*FPS);h=SR//FPS
env=np.array([np.sqrt((v[k*h:(k+1)*h]**2).mean()) for k in range(N)]);env=np.clip(env/np.percentile(env,92),0,1)
json.dump(dict(dur=dur,frames=N,lines=res,env=[round(float(x),2) for x in env]),open(f'{R}/build/tl.json','w'),ensure_ascii=False)
open(f'{R}/build/timeline.js','w').write('window.TL='+open(f'{R}/build/tl.json').read())
print(dur,N,[round(r[0][1],2) for r in res])
