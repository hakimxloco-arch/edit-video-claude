# Builds the soundtrack: VO + original synth music bed + SFX, ducked under the voice.
import numpy as np, subprocess, sys, json, os
from scipy.signal import butter, sosfilt
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SR=48000;SP=1.08;D=59.91;N=int(D*SR)
def load(p,af='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-i',os.path.join(R,'assets',p),'-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).astype(float)
rng=np.random.default_rng(3)
def filt(x,f,k='low'): return sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
def add(b,x,t,g=1.):
    i=int(t*SR)
    if i>=len(b) or i<0: return
    x=x[:len(b)-i]; b[i:i+len(x)]+=x*g
hz=lambda m:440*2**((m-69)/12)
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(t/a,1)*np.exp(-t/d)
def kick(): t=np.arange(int(.28*SR))/SR; return np.sin(2*np.pi*(48*t+7*(1-np.exp(-t*32))))*np.exp(-t*13)
def snare(): n=int(.2*SR);t=np.arange(n)/SR; return (filt(rng.standard_normal(n),1400,'high')*.5+np.sin(2*np.pi*190*t)*.5)*np.exp(-t*22)
def hat(d=.03): n=int(.09*SR); return filt(rng.standard_normal(n),8000,'high')*env(n,.001,d)
def pluck(m,d=.16): # marimba-like
    n=int(.5*SR);t=np.arange(n)/SR;f=hz(m);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*4*f*t)*np.exp(-t*25))*env(n,.002,d)
def bass(m,L): n=int(L*SR);t=np.arange(n)/SR;f=hz(m);x=sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,6));return filt(x,700)*env(n,.005,L*.7)*np.minimum(1,(n-np.arange(n))/400)
def pad(ms,L):
    n=int(L*SR);t=np.arange(n)/SR;x=sum(sum(np.sin(2*np.pi*hz(m)*(1+dt)*k*t)/k for k in range(1,7)) for m in ms for dt in(-.004,.004));e=np.minimum(1,t/.05)*np.minimum(1,(L-t)/.08);return filt(x,1900)*e/len(ms)
mu=np.zeros(N);BPM=124;b=60/BPM
rt=lambda T:T/SP
stop=(rt(40.1),rt(42.2)); mot=rt(42.24); reveal=(rt(6.9),rt(8.5)); night=(rt(14.9),rt(16.5))
K,Sn=kick(),snare()
fun=[(48,[60,64,67]),(45,[57,60,64]),(50,[62,65,69]),(43,[59,62,67])]      # C Am Dm G, bouncy
epic=[(41,[60,65,69]),(43,[59,62,67]),(45,[60,64,69]),(48,[60,64,67])]    # F G Am C, uplifting
def bed(t0,t1,epicq):
    q=0;t=t0
    while t<t1-.02:
        bar=q//8;root,ch=(epic if epicq else fun)[bar%4];s=q%8;h=b/2
        quiet=any(a<=t<z for a,z in(reveal,))
        if not quiet:
            if s in((0,4) if not epicq else(0,2,4,6)): add(mu,K,t,.85)
            if s in(2,6): add(mu,Sn,t,.42)
            add(mu,hat(.05 if s%2 else .025),t,.16)
            if not epicq:
                if s in(0,3,4,7): add(mu,bass(root-12+(7 if s==3 else 12 if s==7 else 0),h*.8),t,.34)
                seq=[0,None,2,1,None,2,0,1][s]
                if seq is not None: add(mu,pluck(ch[seq]+12),t,.2)
                if bar%2 and s in(5,7): add(mu,pluck(ch[2]+24,.08),t+h/2,.1)
            else:
                add(mu,bass(root-12 if s%2==0 else root,h*.85),t,.34)
                add(mu,pluck(ch[[0,1,2,1,0,2,1,2][s]]+12,.22),t,.2)
                if s==0: add(mu,pad(ch,b*4),t,.1)
        elif s%2==0: add(mu,pluck([84,79,76,72][(q//2)%4],.3),t,.16)
        q+=1;t+=h
bed(0,stop[0],False);bed(mot,rt(63.0),True)
for m in(48,60,64,67,72): add(mu,pluck(m,.9),rt(63.0),.2)
add(mu,pad([60,64,67],1.9),rt(63.0),.14);add(mu,K,rt(63.0),.9)
# ---- synthesized fx
def whoosh(L=.34):
    n=int(L*SR);x=rng.standard_normal(n);t=np.linspace(0,1,n);o=np.zeros(n);B=12
    for i in range(B):
        a,z=n*i//B,n*(i+1)//B;f=500+3800*np.sin(np.pi*i/B);o[a:z]=filt(x,[f*.7,f*1.4],'band')[a:z]
    return o*np.sin(np.pi*t)**2
def blip(f0,f1,L=.09): n=int(L*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(f0*t+(f1-f0)*t*t/2/L))*np.sin(np.pi*np.arange(n)/n)**.5
def ding(m): return pluck(m,.35)+.5*pluck(m+12,.3)
def roll(L): 
    o=np.zeros(int(L*SR)+9000);t=0
    while t<L: add(o,Sn,t,.15+.55*t/L);t+=.042
    return o
def tick(): return filt(rng.standard_normal(900),3000,'high')*np.exp(-np.arange(900)/150)
fx=np.zeros(N)
def norm(x): return x/np.max(np.abs(x))
F={k:norm(load(f'sfx/{k}.mp3')) for k in('bell','boing','trombone','slide','hero','cheer','clank','punch')}
# strip leading silence so hits land on the frame
for k,x in F.items(): F[k]=x[max(0,np.argmax(np.abs(x)>.04)-200):]
s=lambda k,T,g:add(fx,F[k],rt(T),g);p=lambda x,T,g:add(fx,x,rt(T),g)
s('punch',.48,.55);s('punch',.96,.5);s('bell',1.5,.3)
for t in(4.35,4.8,5.25,5.85,6.5): p(blip(500+t*60,900+t*60),t,.28)
s('punch',6.72,.35);s('boing',7.85,.45)
for i in range(6): p(ding(84+[0,4,7,12,16,19][i]),6.95+i*.07,.1)
s('boing',9.95,.28);s('slide',11.5,.16)
for i in range(16): p(tick(),12.5+i*.15,.22)
s('punch',14.95,.45);s('trombone',15.55,.24);s('clank',18.75,.3);s('punch',20.36,.45);s('slide',19.45,.2)
s('hero',22.95,.32);s('boing',21.95,.3);s('cheer',26.3,.3);s('punch',27.95,.5)
for i in range(5): p(ding(88+i%3*3),28.0+i*.11,.13)
for i in range(6): p(tick(),28.7+i*.16,.25)
for t in(29.7,30.4,31.1): p(blip(700,1200),t,.16)
s('clank',32.6,.3);s('cheer',34.5,.28);p(blip(260,150,.25),36.4,.3);p(ding(84),37.28,.2);p(ding(88),37.38,.2)
s('boing',39.04,.3);p(roll(rt(42.2)-rt(40.35)),40.35,.32);s('punch',42.24,.6);s('cheer',42.3,.4)
p(ding(79),44.1,.18);p(ding(84),44.75,.18)
for i in range(5): p(blip(500+i*90,800+i*90,.07),45.08+i*.49*SP,.18)
for i in range(15): p(blip(600+i*45,700+i*45,.05),47.9+i*.13,.13)
s('boing',52.1,.3)
for i,t in enumerate((55.0,55.8,56.75)): p(ding(79+i*5),t,.22)
s('cheer',56.8,.34);s('punch',58.42,.55);s('punch',59.92,.5);p(blip(300,1100,.5),61.2,.16);s('punch',61.95,.8);s('slide',62.05,.14);s('cheer',62.6,.42);s('bell',63.2,.16)
for t in(1.7,3.74,8.5,12.24,16.58,18.5,21.16,24.05,27.27,28.63,29.7,31.79,34.27,36.1,38.37,43.3,45.08,47.72,50.42,53.14,57.55,60.67): p(whoosh(),t-.17,.5)
vo=load('vo/naqib_take1.mp3',f'aresample={SR},atempo={SP},highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5');v=np.zeros(N);add(v,vo,0);v*=.8/np.max(np.abs(v))
e=np.sqrt(np.maximum(filt(v*v,5),0));e=np.clip(e/.07,0,1)
mix=v+mu*.36*(1-.5*e)+fx*.62*(1-.25*e)
mix[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))
mix=np.tanh(mix*1.1)
o=sys.argv[1];subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000','-ac','2',o],input=mix.astype(np.float32).tobytes(),check=True)
rms=lambda x:20*np.log10(np.sqrt(np.mean(x**2)));print('vo/music/fx rms dB',rms(v),rms(mu*.36*(1-.5*e)),rms(fx*.62))
