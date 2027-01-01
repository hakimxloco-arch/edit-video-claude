"""Naqib voice (ElevenLabs) -> build/vo.wav + build/timeline.js (word times for mouth, subtitles and SFX)."""
import json,subprocess,numpy as np,os
from scipy.io import wavfile
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SR=48000;FPS=30
L=[[(w.rsplit(' ',2)[0],*map(float,w.rsplit(' ',2)[1:])) for w in l.split('|')] for l in open(f'{R}/audio/naqib/words.txt').read().strip().split('\n')]
GAP=json.load(open(f'{R}/audio/naqib/gaps.json'))   # extra breathing room after each line (s)
LAUGH={2:'laugh1',9:'laugh2'}                        # script's [Laugh] cues come after these lines
dec=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{R}/audio/naqib/{f}.mp3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
def fade(c,f=480):c=c.copy();c[:f]*=np.linspace(0,1,f);c[-f:]*=np.linspace(1,0,f);return c
def quiet(t0,t1): # quietest 20 ms between two words: a click-free cut point
    i=np.arange(int(t0*SR),max(int(t1*SR),int(t0*SR)+1),240);return i[np.argmin([(a[k:k+960]**2).sum() for k in i])]/SR+.01
a=dec('skrip3')
# snap word edges to the real silences so mouth, captions and SFX start exactly with the sound
q=np.array([np.sqrt((a[k:k+480]**2).mean()) for k in range(0,len(a)-480,480)]);q=q<.03*q.max();sil=[];b0=None
for k,x in enumerate(list(q)+[False]):
    if x and b0 is None:b0=k
    if not x and b0 is not None:
        if k-b0>=8:sil.append((b0*.01,k*.01))
        b0=None
L=[[list(w) for w in l] for l in L]
for l in L:
    for w in l:
        for s0,s1 in sil:
            if s0-.2<=w[1]<s1<w[2]-.05:w[1]=s1-.01
            if w[1]+.05<s0<w[2]<=s1+.15:w[2]=s0
cut=[0]+[quiet(L[i][-1][2]-.12,L[i+1][0][1]+.1) for i in range(len(L)-1)]+[len(a)/SR]
out=[];shift=.1;res=[];laughs=[];out.append(np.zeros(int(.1*SR),np.float32))
for i,l in enumerate(L):
    s,e=cut[i],cut[i+1]
    if i+1 in LAUGH:e=min(e,l[-1][2]+.06)
    out.append(fade(a[int(s*SR):int(e*SR)]));n=sum(map(len,out))/SR;res.append([[w,round(x+shift,3),round(y+shift,3)] for w,x,y in l])
    if i+1 in LAUGH:
        h=dec(LAUGH[i+1]);r=np.array([np.abs(h[k:k+480]).max() for k in range(0,len(h),480)]);k=np.where(r>.04*r.max())[0];h=fade(h[max(0,k[0]-1)*480:(k[-1]+4)*480]);h=h*(np.abs(a).max()*.85/np.abs(h).max())
        out.append(np.zeros(int(.12*SR),np.float32));laughs.append([n+.12,n+.12+len(h)/SR]);out.append(h)
    out.append(np.zeros(int(GAP[i]*SR),np.float32));shift=sum(map(len,out))/SR-cut[i+1]
v=np.concatenate(out);v/=np.abs(v).max();wavfile.write(f'{R}/build/vo.wav',SR,v);dur=len(v)/SR;N=int(dur*FPS);h=SR//FPS
env=np.array([np.sqrt((v[k*h:(k+1)*h]**2).mean()) for k in range(N)]);env=np.clip(env/np.percentile(env,92),0,1)
json.dump(dict(dur=dur,frames=N,lines=res,laughs=laughs,env=[round(float(x),2) for x in env]),open(f'{R}/build/tl.json','w'),ensure_ascii=False)
open(f'{R}/build/timeline.js','w').write('window.TL='+open(f'{R}/build/tl.json').read());print(round(dur,2),N,laughs,[round(r[0][1],2) for r in res])
