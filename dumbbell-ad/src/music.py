"""Original motivational score, timed to the story. Writes build/music.wav (stereo). Needs build/tl.json."""
import json,os,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SR=48000;rg=np.random.default_rng(7)
TL=json.load(open(R+'/build/tl.json'));w=lambda l,i:TL['lines'][l-1][i][1];D=TL['dur'];N=int(D*SR)
HIT=w(3,6)+.02;CTA=w(11,0)-.1;THINK=w(8,0)-.1;YAKIN=w(8,15)-.1;JOKE=w(9,0)-.1;SERI=w(10,0)-.1;END=w(12,15)-.02
BAR=(CTA-HIT)/28;BT=BAR/4   # tempo chosen so both the dumbbell drop and the CTA land on a downbeat
print('bpm',round(60/BT,1))
mid=lambda m:440*2**((m-69)/12);T=lambda d:np.arange(int(d*SR))/SR
lp=lambda x,f:sosfilt(butter(2,f,fs=SR,output='sos'),x);hp=lambda x,f:sosfilt(butter(2,f,'high',fs=SR,output='sos'),x)
buf={k:np.zeros((N+SR*6,2)) for k in('keys','pad','bass','drum','lead')}
def put(k,t,x,v=1,pan=0):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    if i>=N:return
    x=x[:len(buf[k])-i];buf[k][i:i+len(x),0]+=x*v*np.cos((pan+1)*np.pi/4)*1.4;buf[k][i:i+len(x),1]+=x*v*np.sin((pan+1)*np.pi/4)*1.4
def memo(f):
    c={}
    def g(*a):
        if a not in c:c[a]=f(*a)
        return c[a]
    return g
@memo
def piano(m,d=1.6):
    t=T(d);f=mid(m);x=sum(np.sin(2*np.pi*f*n*np.sqrt(1+.0004*n*n)*t)*np.exp(-t*(1.4+.9*n))/n**1.25 for n in range(1,9))
    x[:240]+=lp(rg.standard_normal(240),2500)*.12;return x*np.minimum(1,t/.003)*np.minimum(1,(d-t)/.06)*.4
@memo
def saw(m,d,cut,a):
    t=T(d);x=0
    for dt in(-.09,-.03,.04,.1):p=(mid(m+dt)*t+rg.random())%1;x=x+2*p-1
    return lp(lp(x,cut),cut*1.4)*np.minimum(1,t/a)*np.minimum(1,(d-t)/min(.25,d/3))*.16
@memo
def bassn(m,d):t=T(d);p=(mid(m)*t)%1;return (lp(2*p-1,420)*.5+np.sin(2*np.pi*mid(m)*t)*.7)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.03)*np.exp(-t*1.5)
@memo
def pluck(m):t=T(.5);p=(mid(m)*t)%1;return lp(2*np.abs(2*p-1)-1,2600)*np.exp(-t/.11)*np.minimum(1,t/.002)*.5
@memo
def kick():t=T(.4);return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t/.035))/1))*np.exp(-t/.13)*1.1
@memo
def clap():t=T(.3);n=hp(lp(rg.standard_normal(len(t)),6500),900);return n*(np.exp(-t/.07)+.6*np.exp(-np.abs(t-.014)/.005))*.32
@memo
def hat():t=T(.07);return hp(rg.standard_normal(len(t)),7500)*np.exp(-t/.016)*.16
@memo
def tom(f):t=T(.7);return (np.sin(2*np.pi*(f*t+3*(1-np.exp(-t/.05))))*np.exp(-t/.2)+lp(rg.standard_normal(len(t)),700)*np.exp(-t/.04)*.4)*.9
@memo
def crash():t=T(2.6);return hp(rg.standard_normal(len(t)),3500)*np.exp(-t/.7)*.22
def riser(d):t=T(d);k=t/d;n=rg.standard_normal(len(t));return (lp(n,1200)*(1-k)+hp(n,2500)*k)*k**2*.35
CH=[(57,[57,60,64]),(53,[53,57,60]),(48,[55,60,64]),(55,[55,59,62])]      # Am F C G
MEL=[[76,None,74,72],[72,None,69,72],[79,None,76,74],[74,None,71,74]]
def sec(t):
    if t<HIT-.01:return 'light' if t<w(3,0)-.1 else 'dark'
    if t<THINK-.3*BAR:return 'drive'
    if t<YAKIN-.3*BAR:return 'soft'
    if t<JOKE-.3*BAR:return 'big'
    if t<SERI-.3*BAR:return 'light'
    if t<CTA-.01:return 'build'
    return 'big'
b0=-int(np.ceil(HIT/BAR))
for b in range(b0,int((D-HIT)/BAR)+2):
    t0=HIT+b*BAR;s=sec(t0+.02);root,ch=CH[b%4];last=t0+BAR>END and t0>CTA
    if t0>END+.2:break
    arp=[ch[0],ch[1],ch[2],ch[1]+12,ch[2],ch[1],ch[2],ch[0]+12]
    if s=='light':
        for i in(0,3,4,7):put('keys',t0+i*BT/2,pluck(ch[i%3]+12),1.7,(-.3,.3)[i%2])
        for i in(0,2):put('bass',t0+i*BT,bassn(root-12 if root>50 else root,BT*.5),.95)
        for i in(1,3):put('drum',t0+i*BT,hat(),2)
        for i in(0,2):put('drum',t0+i*BT,kick(),.6)
    if s in('dark','build'):
        for n in ch:put('pad',t0,saw(n,BAR*1.08,700 if s=='dark' else 1300,.3),.9,(n%3-1)*.5)
        put('bass',t0,bassn(root-12,BAR),.55)
        k=8 if s=='build' else 2
        for i in range(k):put('drum',t0+i*BAR/k,tom(62 if i%2==0 else 78),(.45+.05*i) if s=='build' else .45,(-.3,.3)[i%2])
        if s=='build':
            for i in range(8):put('keys',t0+i*BT/2,piano(arp[i]+12),.45,(i%3-1)*.4)
    if s=='soft':
        for i in range(8):put('keys',t0+i*BT/2,piano(arp[i]+(12 if i%2 else 0)),.85 if i%4==0 else .6,(i%3-1)*.35)
        for n in ch:put('pad',t0,saw(n,BAR*1.1,900,.4),.8,(n%3-1)*.5)
        put('keys',t0,piano(root-12,2.4),.8)
        if t0>w(8,9)-BAR:
            for i in range(4):put('drum',t0+i*BT,kick(),.5)
    if s in('drive','big'):
        B=s=='big'
        for i in range(8):put('keys',t0+i*BT/2,piano(arp[i]+12),.62 if i%4==0 else .42,(i%3-1)*.45);put('bass',t0+i*BT/2,bassn(root-12,BT*.46),.62)
        for n in ch:
            put('pad',t0,saw(n,BAR*1.05,2300 if B else 1300,.08),1.15 if B else .8,(n%3-1)*.6)
            if B:put('pad',t0,saw(n+12,BAR*1.05,3000,.08),.6,(1-n%3)*.6)
        for i in range(4):put('drum',t0+i*BT,kick(),.95)
        for i in(1,3):put('drum',t0+i*BT,clap(),1)
        for i in range(8):put('drum',t0+(i+.0)*BT/2,hat(),1.2 if i%2 else .7,.3)
        if b%4==3:
            for i in range(4):put('drum',t0+(3+i/4)*BT,tom(110-14*i),.5,(-.5+.33*i))
        if B:
            for i,m in enumerate(MEL[b%4]):
                if m:put('lead',t0+i*BT,saw(m-12,BT*(1.9 if i==0 else .95),3200,.03),1.5);put('lead',t0+i*BT,piano(m,1.4),.8)
# hits that follow the picture
for t,v in((HIT,1),(YAKIN,1),(CTA,1),(END,1.1)):
    put('drum',t,crash(),v,.2);put('drum',t,tom(50),1);r=min(1.9,t);put('drum',t-r,riser(r),.8 if t!=YAKIN else .5)
for n in(48,55,60,64,67,72):put('pad',END,saw(n,D-END+.3,3000,.02),1);put('keys',END,piano(n,3.0),.8)
put('bass',END,bassn(36,2.2),1)
# pump the pad/bass with the kick, add a hall reverb
for t0 in np.arange(HIT,END,BT):
    if sec(t0) in('drive','big'):
        i=int(t0*SR);m=int(.2*SR);g=.45+.55*np.linspace(0,1,m)[:,None]
        for k in('pad','bass'):buf[k][i:i+m]*=g
t=T(1.8);ir=np.stack([hp(lp(rg.standard_normal(len(t)),5000),250)*np.exp(-t/.42) for _ in range(2)],1);ir/=np.sqrt((ir**2).sum(0))
dry=buf['keys']*.9+buf['pad']*.85+buf['bass']*.55+buf['drum']*.72+buf['lead']*.8
snd=buf['keys']*.5+buf['pad']*.35+buf['lead']*.5+buf['drum']*.07
x=dry+np.stack([fftconvolve(snd[:,c],ir[:,c])[:len(snd)] for c in(0,1)],1)*.45
x=np.tanh(hp(x.T,35).T/np.percentile(np.abs(x),99.7)*.9)[:N];x[-int(.6*SR):]*=np.linspace(1,0,int(.6*SR))[:,None]
assert np.isfinite(x).all();wavfile.write(R+'/build/music.wav',SR,(x*.9).astype(np.float32))
