"""Original synthesized music + SFX, mixed under the Naqib voiceover."""
import numpy as np,json,sys,subprocess,os
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
R=os.path.dirname(os.path.abspath(__file__));SR=48000;cut,out=sys.argv[1:3]
TL=json.load(open(f'{R}/build/{cut}.json'));dur=TL['dur'];N=int(dur*SR)+SR*2
rg=np.random.default_rng(7);mus=np.zeros(N);fx=np.zeros(N)
T=lambda d:np.arange(int(d*SR))/SR
def add(b,t,x,g=1):
    i=int(t*SR)
    if i<0 or i>=N:return
    x=x[:N-i];b[i:i+len(x)]+=x*g
def flt(x,f,k='low',o=2):return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
nz=lambda d:rg.standard_normal(int(d*SR))
mf=lambda m:440*2**((m-69)/12)
def env(t,a,d):return np.minimum(t/a,1)*np.exp(-np.maximum(t-a,0)/d)
def sweep(f0,f1,d,c=1):t=T(d);f=f0*(f1/f0)**((t/d)**c);return np.sin(2*np.pi*np.cumsum(f)/SR)
# instruments
def kick():t=T(.28);return np.sin(2*np.pi*(48*t+ 9*(1-np.exp(-t*32))))*np.exp(-t*13)
def clap():t=T(.2);return flt(nz(.2),[900,5200],'band')*(np.exp(-t*26)+.5*np.exp(-((t-.012)%.011)*300)*(t<.035))*.55
def hat(d=.05):t=T(d);return flt(nz(d),7500,'high')*np.exp(-t/(d*.3))*.35
def pluck(m,d=.3):t=T(d);f=mf(m);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+5*k))/k for k in(1,2,3,4))*np.minimum(t/.003,1)*.5
def marimba(m):t=T(.4);f=mf(m);return(np.sin(2*np.pi*f*t)*np.exp(-t*11)+.35*np.sin(2*np.pi*4*f*t)*np.exp(-t*32))*np.minimum(t/.002,1)
def bass(m,d):t=T(d);f=mf(m);return flt(sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,7)),420)*np.minimum(t/.006,1)*np.minimum((d-t)/.03,1)
def pad(ms,d,cf=1800):
    t=T(d);x=0
    for m in ms:
        for q in(-.07,0,.08):
            f=mf(m+q);x=x+((f*t+rg.random())%1*2-1)
    return flt(x/len(ms)/3,cf)*np.minimum(t/.12,1)*np.minimum((d-t)/.12,1)
# scene groups: funny / cinematic / upbeat
mode={'L1':'fun','L2':'fun','L3':'cine','L4':'cine','L5':'up','L6':'up','L7':'up','L8':'up','L9':'cine','L10':'up','L11':'up','L12':'up','L13':'up'}
gr=[]
for s in TL['scenes']:
    k=mode[s['id']]
    if gr and gr[-1][0]==k:gr[-1][2]=s['end']
    else:gr.append([k,s['start'],s['end']])
CH={'fun':[(48,52,55),(53,57,60),(55,59,62),(48,52,55)],'cine':[(45,52,57,60),(41,48,57,60),(48,55,60,64),(43,50,59,62)],'up':[(53,57,60),(55,59,62),(52,55,59),(57,60,64)]}
for k,a,b in gr:
    L=b-a;n=max(1,round(L/(2.0 if k!='fun' else 1.9)));bar=L/n;e=bar/8  # bars stretched to land on scene cuts
    for i in range(n):
        t0=a+i*bar;ch=CH[k][i%4];last=i==n-1
        for j in range(8):
            t=t0+j*e
            if k=='fun':
                if j in(0,4):add(mus,t,bass(ch[0]-12+(7 if j==4 else 0),e*.8),.34);add(mus,t,kick(),.3)
                if j in(2,6):add(mus,t,clap(),.16)
                add(mus,t,marimba([ch[0]+24,ch[1]+24,ch[2]+24,ch[1]+24,ch[0]+36,ch[2]+24,ch[1]+24,ch[2]+23][j]),.2 if j%2==0 else .12);add(mus,t+e*.5,hat(.03),.1)
            elif k=='cine':
                add(mus,t,pluck(ch[[0,2,3,2,1,2,3,2][j]]+12,.5),.15);add(mus,t+e/2,pluck(ch[[1,3,2,1,2,3,2,1][j]]+12,.4),.08)
                if j in(0,3,4):add(mus,t,kick(),.42 if j!=3 else .25)
                if j==4:add(mus,t,clap(),.22)
                add(mus,t,hat(),.1)
            else:
                if j%2==0:add(mus,t,kick(),.5)
                if j in(2,6):add(mus,t,clap(),.34)
                if j%2:add(mus,t,hat(.08),.26);add(mus,t,bass(ch[0]-12,e*.9),.34)
                add(mus,t+e/2,hat(.03),.12)
                if j in(0,3,6):add(mus,t,pad([m+12 for m in ch],e*1.3,3600),.3)
                add(mus,t,pluck([ch[2],ch[0]+12,ch[1]+12,ch[2],ch[0]+12,ch[2]+12,ch[1]+12,ch[0]+12][j]+12,.25),.11)
        if k=='cine':add(mus,t0,pad([m+(0 if m>50 else 0) for m in ch],bar*1.02,1500),.3);add(mus,t0,bass(ch[0]-12,bar*.95),.2)
    d=1.0;t=T(d)
    if a>1:add(mus,a-d,flt(nz(d),[1500,8000],'band')*(t/d)**3,.13);ct=T(1.4);add(mus,a,flt(nz(1.4),4500,'high')*np.exp(-ct*3.2),.14)
add(mus,dur-.9,sum(pluck(m,.9) for m in(65,69,72,77)),.14)
# --- sfx
def whoosh(d=.42):
    t=T(d);x=nz(d);y=np.zeros_like(x);h=len(x)//12
    for i in range(12):
        f=500+3800*np.sin(np.pi*(i+.5)/12);y[i*h:(i+1)*h]=flt(x,[f*.6,f*1.5],'band')[i*h:(i+1)*h]
    return y*np.sin(np.pi*t/d)**2
def boing():t=T(.55);f=170+130*np.exp(-t*3)*np.sin(2*np.pi*13*t)+150*t;return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*5)
def thud():t=T(.5);return np.sin(2*np.pi*(42*t+7*(1-np.exp(-t*22))))*np.exp(-t*8)+flt(nz(.5),900)*np.exp(-t*22)
def pop(f=520):t=T(.1);return sweep(f,f*2.3,.1)*np.exp(-t*30)*np.minimum(t/.002,1)
def ding(m=88):t=T(.9);f=mf(m);return(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*8)+.3*np.sin(2*np.pi*f*2*t))*np.exp(-t*5)
def strain(d):t=T(d);return flt(np.sign(np.sin(2*np.pi*np.cumsum(70+50*t/d+14*np.sin(2*np.pi*17*t))/SR)),700)*np.sin(np.pi*t/d)
def slide(a,b,d):t=T(d);return sweep(a,b,d)*np.sin(np.pi*t/d)**.5
def sparkle(at,g=.1):[add(fx,at+i*.055,ding(m),g*(1-.1*i)) for i,m in enumerate((84,88,91,96,100))]
def whistle(at):
    for i,(f,d) in enumerate(((1180,.16),(1400,.16),(1180,.26))):t=T(d);add(fx,at+[0,.18,.36][i],np.sin(2*np.pi*f*t+2*np.sin(2*np.pi*6*t))*np.sin(np.pi*t/d),.09)
def rattle(a,d):
    for i in range(int(d/.075)):add(fx,a+i*.075,flt(nz(.06),[1800,6000],'band')*np.exp(-T(.06)*50),.17)
def cash(a):add(fx,a,ding(91),.2);add(fx,a+.09,ding(96),.22);add(fx,a,flt(nz(.12),5000,'high')*np.exp(-T(.12)*30),.14)
def wah(a):[add(fx,a+i*.2,flt(np.sign(np.sin(2*np.pi*f*T(.24)+.6*np.sin(2*np.pi*6*T(.24)))),1100)*np.sin(np.pi*T(.24)/.24),.1) for i,f in enumerate((233,220,196))]
SC=TL['scenes']
for i,s in enumerate(SC):
    o=s['ws'];w=lambda k:o+s['w'][min(k,len(s['w'])-1)];k=s['id']
    if i:add(fx,s['start']-.24,whoosh(),.5)
    P=lambda *q:[add(fx,w(x),pop(460+60*n),.26) for n,x in enumerate(q)]
    if k=='L1':
        g=w(3)+.15;add(fx,g-.3,slide(500,250,.22),.1);add(fx,g,strain(w(5)-g),.17);add(fx,w(5)+.1,thud(),.85);add(fx,w(5)+.2,boing(),.24);add(fx,w(9)-.15,whoosh(.3),.35);whistle(w(10))
    if k=='L2':
        sparkle(w(3),.08);add(fx,w(5),pop(),.3);add(fx,w(8)-.35,whoosh(),.4)
        for q in range(5):add(fx,w(9)+q*.27,pop(700+90*q),.11)
        add(fx,w(12),boing(),.22);wah(w(14)+.1)
    if k=='L3':
        for q in range(int((w(3)-o)/.24)):add(fx,o+q*.24,thud()[:5000],.2)
        add(fx,w(12)-.15,pop(),.3);sparkle(w(13),.07)
    if k=='L4':P(0,2,3);add(fx,w(3)+.15,pop(640),.24);P(6,8);add(fx,w(11),whoosh(.35),.35)
    if k=='L5':
        rattle(w(2),w(7)-w(2)-.25);add(fx,w(7)-.3,whoosh(.25),.4);add(fx,w(7)+.04,thud(),1.0);sparkle(w(7)+.35,.1);add(fx,w(9),pop(),.25)
    if k=='L6':
        add(fx,o+.05,pop(),.25);add(fx,o+.15,pop(620),.25);add(fx,o+.5,boing(),.12);add(fx,w(6)-.2,whoosh(),.42);add(fx,w(6)+.1,pop(300),.3);add(fx,w(10)-.1,whoosh(),.42);sparkle(w(10)+.2,.06)
    if k=='L7':P(2,4);add(fx,w(2)+.3,boing(),.13);add(fx,w(6),whoosh(.35),.35);add(fx,w(8),ding(88),.2);add(fx,w(10),ding(91),.2)
    if k=='L8':P(0,1,3);add(fx,w(6),ding(88),.17);[add(fx,w(8)+.25+q*.16,slide(240,420,.09),.16) for q in range(4)]
    if k=='L9':P(2);add(fx,w(4),boing(),.13);add(fx,w(7)-.3,whoosh(),.42);[add(fx,w(x),ding(m),.17) for x,m in((9,84),(11,88),(14,91))];add(fx,w(10)-.1,pop(),.25);add(fx,w(13)-.1,pop(600),.25)
    if k=='L10':sparkle(w(4),.1);rattle(w(8),.3);cash(w(12))
    if k=='L11':P(1,3,6);cash(w(9))
    if k=='L12':P(4,5);sparkle(w(6),.08)
    if k=='L13':add(fx,o,thud(),.5);sparkle(o+.1,.11);cash(w(6))
_,v=wavfile.read(f'{R}/build/{cut}_vo.wav');v=v.astype(float)/32768;vo=np.zeros(N);vo[:min(len(v),N)]=v[:N]
vo=flt(vo,75,'high');rms=np.sqrt(np.mean(vo[np.abs(vo)>.02]**2));vo*=.15/rms
en=flt(np.abs(vo),5,o=1);duck=1-.6*np.clip(en/.05,0,1)
mus/=np.abs(mus).max();fx=np.tanh(fx)
m=(vo+mus*.36*duck+fx*.46*(1-.3*np.clip(en/.05,0,1)))[:int(dur*SR)]
f=int(.35*SR);m[-f:]*=np.linspace(1,0,f)**.7
m=np.tanh(m*1.25)/1.25;m/=max(1,np.abs(m).max()/.95)
wavfile.write(f'{R}/build/{cut}_mix.wav',SR,(m*32767).astype('int16'))
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{R}/build/{cut}_mix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000','-ac','2',out],check=True)
r=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);a=en[:len(m)]>.03;print(cut,'VO %.1f dB  music under VO %.1f  sfx %.1f'%(r(vo[:len(m)][a]),r((mus*.36*duck)[:len(m)][a]),r((fx*.46)[:len(m)][a])))
