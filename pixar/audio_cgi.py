"""Susun suara -> cgi_timeline.json, muzik + SFX sintesis -> audio/cgi_mix.wav (versi CGI 30s).  audio_cgi.py <folder suara> <id=fail ...>"""
import sys, json, numpy as np, subprocess, os
from scipy.signal import butter, sosfilt, resample_poly
SR=48000; D=os.path.dirname(os.path.abspath(__file__))+'/../audio/'; rng=np.random.default_rng(0)
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def trim(x,th=.018):
    e=np.convolve(np.abs(x),np.ones(960)/960,'same'); i=np.where(e>th*np.abs(x).max())[0]; return x[max(0,i[0]-960):i[-1]+2900]
pick=dict(a.split('=') for a in sys.argv[2:])
ORD=[('a0',.62),('m0',.22),('a1',.30),('m1a',.30),('m1b',.12),('a5',.34),('m5',.34),('m6',.46)]
t=0; L=[]; clips=[]
for k,g in ORD:
    x=trim(load(f'{sys.argv[1]}/{pick[k]}.wav')); x=x/np.sqrt((x**2).mean())*.13; x[-1400:]*=np.linspace(1,0,1400); t+=g
    d=dict(id=k,start=round(t,3),end=round(t+len(x)/SR,3))
    if k=='a1':   # cari jeda antara dua ayat
        e=np.convolve(np.abs(x),np.ones(4800)/4800,'same'); i0,i1=int(1.2*SR),int(2.8*SR); d['mid']=round(t+(i0+e[i0:i1].argmin())/SR,3)
    L.append(d); clips.append((t,x)); t+=len(x)/SR
T=t+1.75; N=int(T*SR); voice=np.zeros(N)
for a,x in clips: i=int(a*SR); voice[i:i+len(x)]+=x
F=int(T*24)+1; env=np.zeros(F); wid=np.zeros(F)
for f in range(F):
    w=voice[max(0,int(f/24*SR)-1000):int(f/24*SR)+1400]
    if len(w)<800: continue
    env[f]=np.sqrt((w**2).mean()); s=np.abs(np.fft.rfft(w*np.hanning(len(w)))); q=np.fft.rfftfreq(len(w),1/SR); hi=s[(q>1500)&(q<3500)].sum(); lo=s[(q>250)&(q<1000)].sum()+1e-6; wid[f]=min(1,hi/lo*1.1)
env=np.clip((env-.018)/.19,0,1)**.75; env=np.convolve(np.pad(env,1,'edge'),[.18,.64,.18],'valid'); wid*=env>.05
json.dump(dict(duration=round(T,3),lines=L,env=env.round(3).tolist(),wide=wid.round(3).tolist()),open(D+'cgi_timeline.json','w'))
print('durasi',T,[ (l['id'],l['start'],l['end']) for l in L])
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
S={l['id']:l for l in L}; c=lambda a,b:(S[a]['end']+S[b]['start'])/2
CUT=[c('a0','m0'),c('m0','a1'),c('a1','m1a'),c('m1b','a5'),c('a5','m5'),c('m5','m6')]; MID=S['a1']['mid']; BOOM=S['a5']['start']+.80; NIGHT=S['m1b']['start']+1.65
sos=lambda k,f,x,o=2: sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
mus=np.zeros(N+SR*3); fx=np.zeros(N+SR*3); tt=lambda d: np.arange(int(d*SR))/SR
def put(b,x,at,g=1): i=max(0,int(at*SR)); x=x[:max(0,len(b)-i)]; b[i:i+len(x)]+=x*g
kick=lambda: np.sin(2*np.pi*(48*tt(.28)+9*(1-np.exp(-tt(.28)*32))))*np.exp(-tt(.28)*13)
clap=lambda: sos('bandpass',(900,5200),rng.normal(size=int(.2*SR)))*np.exp(-tt(.2)*26)
hat=lambda: sos('highpass',7500,rng.normal(size=int(.06*SR)))*np.exp(-tt(.06)*75)
def pluck(f,d=.55): x=tt(d); return sum(np.sin(2*np.pi*f*k*x)*np.exp(-x*(5+3.2*k))/k**1.25 for k in range(1,7))
def bass(f,d): x=tt(d); return np.tanh(1.6*(np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x)))*np.minimum(1,x*200)*np.exp(-x*2.6)
B=60/118; CH=[(45,(57,60,64,67)),(41,(57,60,65,69)),(48,(55,60,64,67)),(43,(55,59,62,67))]; hz=lambda n:440*2**((n-69)/12)
for b in range(int(T/B)+1):
    t0=b*B; root,ch=CH[(b//4)%4]; q=b%4; calm=t0<.38 or CUT[3]<t0<BOOM-.05 or CUT[4]+.35<t0<CUT[4]+1.1
    if not calm:
        if q in(0,2): put(mus,kick(),t0,.8)
        if q==2 and rng.random()<.5: put(mus,kick(),t0+B*.75,.5)
        if q in(1,3): put(mus,clap(),t0,.30)
        for h in (0,.5): put(mus,hat(),t0+B*(h+(.04 if h else 0)),.13 if h else .07)
        for o,n in ((0,0),(.75,12 if q==1 else 0)): put(mus,bass(hz(root+n-12 if root>44 else root+n),.34),t0+B*o,.30 if o==0 or q%2 else 0)
    for i,o in enumerate((0,.5,.75) if q%2==0 else (.25,.5)): put(mus,pluck(hz(ch[(b+i*2)%4]+12)),t0+B*o,.10)
    if q==0:
        x=tt(B*4); put(mus,sum(np.sin(2*np.pi*hz(n)*x*(1+.0008*k)) for k,n in enumerate(ch))*np.minimum(1,x*3)*np.minimum(1,(B*4-x)*3),t0,.028)
mus=mus[:N]; fade=np.ones(N); fade[-int(1.2*SR):]=np.linspace(1,0,int(1.2*SR)); mus*=fade
def whoosh(d=.42):
    x=rng.normal(size=int(d*SR)); y=np.zeros_like(x); n=8
    for i in range(n): f=500*2**(i*.45); y+=sos('bandpass',(f,f*1.6),x)*np.exp(-((np.arange(len(x))/len(x)-i/n)/.16)**2)
    return y*np.sin(np.pi*np.arange(len(x))/len(x))
def clink(f=2300): x=tt(.5); return sum(np.sin(2*np.pi*f*k*x)*np.exp(-x*(9+4*i)) for i,k in enumerate((1,1.51,2.32,3.17)))
thud=lambda: np.sin(2*np.pi*(38*tt(.4)+7*(1-np.exp(-tt(.4)*25))))*np.exp(-tt(.4)*9)+.25*sos('lowpass',700,rng.normal(size=int(.4*SR)))*np.exp(-tt(.4)*20)
pop=lambda f=620: np.sin(2*np.pi*(f*tt(.09)+30*tt(.09)**1*0+f*4*tt(.09)**2))*np.exp(-tt(.09)*42)
def boom(d=1.3): x=tt(d); return np.sin(2*np.pi*(31*x+11*(1-np.exp(-x*14))))*np.exp(-x*3.2)+.35*sos('lowpass',900,rng.normal(size=len(x)))*np.exp(-x*9)
def riser(d): x=tt(d); q=x/d; n=rng.normal(size=len(x)); return (sos('bandpass',(700,2400),n)*(1-q)+sos('bandpass',(2400,8000),n)*q)*q**2.2+.25*np.sin(2*np.pi*(180*x+420*x*x/d))*q**2.5
def servo(f=300,d=.22): x=tt(d); return np.tanh(2*np.sin(2*np.pi*(f*x+f*1.6*x*x)))*np.sin(np.pi*x/d)**2
put(fx,riser(.42),.0,.16); put(fx,boom(),.42,1.1); put(fx,clink(1700),.43,.09)
for i,q in enumerate(CUT): put(fx,whoosh(.5),q-.27,.17); put(fx,boom(.6),q+.02,.42)
for q in (S['m0']['start']+.15,S['m0']['start']+1.3): put(fx,pop(520),q,.15); put(fx,clink(3100),q+.05,.03)
for q0,n,g in ((CUT[1],9,.14),(CUT[2],11,.10)):       # peralatan / bilik bercantum
    for i in range(n): z=q0+.18+i*g; put(fx,servo(240+30*(i%5)),z,.018); put(fx,thud(),z+.16,.16); put(fx,clink(1500+260*(i%4)),z+.17,.022)
for i in range(3): put(fx,clink(1900+250*i),MID+.25+i*.45,.04)
put(fx,whoosh(1.4),NIGHT,.10)
put(fx,clink(1500),CUT[3]+.4,.05); put(fx,riser(.75),BOOM-.75,.12); put(fx,boom(),BOOM,1.0)
for i in range(22): put(fx,clink(rng.uniform(2200,5200)),BOOM+.12+rng.random()**1.4*1.1,.022)
w=CUT[4]; put(fx,whoosh(1.3),w+.1,.13); put(fx,boom(),w+.10,.5)
for k in range(9): put(fx,pluck(hz(69+[0,4,7,12,16,19,24,28,31][k]),.9),w+.10+k*.06,.10)
for i,q in enumerate((.45,.70,.95,1.2)): put(fx,servo(340),CUT[5]+q-.15,.03); put(fx,thud(),CUT[5]+q,.40); put(fx,clink(1700+300*i),CUT[5]+q,.055)
put(fx,boom(1.6),S['m6']['end']+.15,.55)
fx=fx[:N]
e=np.convolve(np.abs(voice),np.ones(9600)/9600,'same'); duck=1-.62*np.clip(e/.05,0,1)
v=sos('highpass',85,voice); v=v+.25*sos('highpass',3200,v); out=v*1.0+mus*.42*duck+fx*.8; out=np.tanh(out*1.25)/1.25
import wave; o=(out/np.abs(out).max()*.92*32767).astype(np.int16); W=wave.open(D+'cgi_mix.wav','wb'); W.setnchannels(1); W.setsampwidth(2); W.setframerate(SR); W.writeframes(o.tobytes()); W.close()
