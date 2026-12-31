"""Voice-over placement + original synthesized music and sound effects -> build/mix.wav"""
import json,subprocess,wave,numpy as np
SR=44100; TL=json.load(open('timeline.json')); D=TL['duration']; N=int(D*SR); rng=np.random.default_rng(3)
def raw(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4')
src=raw('assets/voiceover.mp3'); vo=np.zeros(N)
for a,b,o in TL['voice']:
    s=src[int(a*SR):int(b*SR)].copy(); f=int(.012*SR); s[:f]*=np.linspace(0,1,f); s[-f:]*=np.linspace(1,0,f); i=int(o*SR); s=s[:N-i]; vo[i:i+len(s)]+=s
mus=np.zeros(N); fx=np.zeros(N)
T=lambda d:np.arange(int(d*SR))/SR
def add(buf,t,x,g=1.):
    i=int(t*SR)
    if i<0 or i>=N: return
    x=x[:N-i]; buf[i:i+len(x)]+=x*g
hz=lambda m:440*2**((m-69)/12)
def lp(x,fc):  # smooth FFT low-pass
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def hp(x,fc): return x-lp(x,fc)
noise=lambda d:rng.standard_normal(int(d*SR))
def pluck(m,d=.5,b=7): t=T(d); f=hz(m); return sum(np.sin(2*np.pi*f*k*t)/k**1.5*np.exp(-t*b*k**.7) for k in range(1,7))*np.minimum(1,t/.003)
def bass(m,d=.3): t=T(d); f=hz(m); return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)))*np.exp(-t*6)*np.minimum(1,t/.004)
def kick(): t=T(.32); return np.sin(2*np.pi*(48*t+ 95/28*(1-np.exp(-28*t))))*np.exp(-t*11)
def clap(): t=T(.18); return hp(noise(.18),1100)*np.exp(-t*26)*.6
def hat(): t=T(.05); return hp(noise(.05),7000)*np.exp(-t*85)
def pad(ms,d,bright=1): t=T(d); e=np.minimum(1,t/.8)*np.minimum(1,(d-t)/.8); return sum(np.sin(2*np.pi*hz(m)*t*(1+k))+.35*bright*np.sin(4*np.pi*hz(m)*t+k) for m in ms for k in(0,.0025))*e/len(ms)/2
def piano(m,d=1.8): t=T(d); f=hz(m); return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)/k**1.3*np.exp(-t*(1.6+.8*k)) for k in range(1,8))*np.minimum(1,t/.004)
B=.5
ch=[[60,64,67],[57,60,64],[65,69,72],[67,71,74]]
# playful: 0 - 40.75
t=0;i=0
while t<40.7:
    c=ch[(i//8)%4]; light=t>33.7; q=i%8
    if q in(0,3,4,6): add(mus,t,bass(c[0]-24),.30)
    if q%2==1 or q in(2,):
        for n in c: add(mus,t+.008*(n%3),pluck(n+12,.35,9),.085)
    if q in(0,3,6) and not light: add(mus,t,pluck([79,76,72,74,81,79][(i//3)%6] if c[0]!=65 else 77,.4),.12)
    if q%4==0 and not light: add(mus,t,kick(),.34)
    if q%4==2 and not light: add(mus,t,clap(),.16)
    add(mus,t,hat(),.05 if q%2 else .09)
    t+=B/2; i+=1
# emotional: 40.75 - 46.9
for k,c in enumerate([[57,60,64,69],[53,57,60,65],[55,59,62,67]]):
    s=40.75+k*2.05; add(mus,s,pad(c,2.7),.26)
    for j,n in enumerate([c[0]+12,c[2]+12,c[3]+12,c[2]+12]): add(mus,s+j*.51,piano(n),.11)
# build: 46.9 - 53.25, resolved: 54.5 - end
prog=[[57,60,64],[53,57,60],[60,64,67],[55,59,62]]
def drive(t0,t1,full):
    t=t0;i=0
    while t<t1-.05:
        c=prog[(i//8)%4]; p=(t-t0)/(t1-t0)
        add(mus,t,bass(c[0]-24+(12 if i%4==3 else 0),.24),.30)
        add(mus,t,pluck(c[i%3]+12+(12 if full and i%2 else 0),.3,10),.13)
        if i%2==0: add(mus,t,kick(),.45)
        if i%4==2: add(mus,t,clap(),.24)
        add(mus,t,hat(),.10)
        if i%8==0: add(mus,t,pad([x+12 for x in c]+[c[0]],2.4,1.6),.20)
        t+=B/2;i+=1
drive(46.9,53.2,False); drive(54.5,58.4,True); add(mus,58.4,pad([57,60,64,69,72],1.1),.0)
for n in(48,55,60,64,67,72): add(mus,58.5,piano(n,1.0),.13)
# ---- sfx ----
def whoosh(d=.35,f0=500,f1=3000): t=T(d); x=noise(d); a=lp(x,f0); b=lp(x,f1); k=t/d; return (a*(1-k)+b*k)*np.sin(np.pi*k)**2*1.3
def pop(f=500,d=.09): t=T(d); return np.sin(2*np.pi*(f*t+f*5*t*t))*np.exp(-t*38)
def boing(f=170,d=.6): t=T(d); return np.sin(2*np.pi*f*t+6*np.sin(2*np.pi*13*t)*np.exp(-t*4))*np.exp(-t*6)
def poof(): t=T(.55); return lp(noise(.55),1500)*np.exp(-t*8)*1.7
def thud(f=60): t=T(.5); return np.sin(2*np.pi*(f*t+2.5*(1-np.exp(-30*t))))*np.exp(-t*8)+lp(noise(.5),700)*np.exp(-t*30)*.8
def ding(m=88,d=.9): t=T(d); return sum(np.sin(2*np.pi*hz(m)*k*t)*np.exp(-t*(4+k*2))/k for k in(1,2.76,5.4))
def rip(): t=T(.45); return hp(noise(.45),900)*(np.sin(2*np.pi*46*t)>.1)*np.exp(-t*5)*.8
def step(): t=T(.07); return lp(noise(.07),900)*np.exp(-t*55)*1.6
def creak(d=.9): t=T(d); return np.tanh(3*np.sin(2*np.pi*(90*t+130*t*t)))*(.4+.6*(np.sin(2*np.pi*19*t)>0))*.3*np.minimum(1,(d-t)/.05)
def splash(): t=T(1.); return (lp(noise(1.),2600)-lp(noise(1.),250))*np.exp(-t*4.2)*1.5
def gasp(): t=T(.4); return hp(lp(noise(.4),3500),700)*np.sin(np.pi*t/.4)**1.5
def breath(d): t=T(d); return (lp(noise(d),1700)-lp(noise(d),350))*np.sin(np.pi*t/d)**1.4
def riser(d): t=T(d); return hp(noise(d),1200)*(t/d)**2.5*.5+np.sin(2*np.pi*(160*t+260*t*t/d))*(t/d)**2*.35
def spark(t0,n=5):
    for i in range(n): add(fx,t0+i*.07,ding([84,88,91,96,100][i%5],.5),.07)
for x in(.0,.2,.42): add(fx,x+.05,thud(75),.45)
add(fx,.35,boing(),.22)
CUTS=[1.6,5.3,8.1,11.5,14.7,17.9,21.75,23.45,26.55,30.25,31.75,33.7,36.9,38.4,46.9,48.15,49.4,50.9]
for x in CUTS: add(fx,x-.2,whoosh(),.55)
for i in range(4): add(fx,1.85+i*.19,step(),.35)
add(fx,3.45,poof(),.5); spark(3.6,5); add(fx,4.28,boing(260,.5),.3); add(fx,4.62,whoosh(.4,800,5000),.5)
add(fx,6.0,pop(600),.3); add(fx,6.4,riser(.95),.45); add(fx,7.37,thud(48),.8); add(fx,7.37,poof(),.7); spark(7.6)
for i in range(5): add(fx,8.3+i*.33,step(),.4)
add(fx,8.95,pop(700),.3); add(fx,9.35,thud(120),.4); add(fx,9.5,whoosh(.5,2500,400),.5); spark(10.3,4)
spark(11.75,5); spark(12.6,5); add(fx,13.3,whoosh(.4,900,5000),.4); spark(13.5,5)
add(fx,14.95,pop(350),.3); add(fx,16.08,pop(520),.4)
add(fx,18.45,whoosh(.3),.4)
for i,x in enumerate((18.95,19.74,20.2,20.62,21.1)): add(fx,x,pop(420+70*i),.42); add(fx,x,ding(84+2*i,.4),.08)
for i in range(3): add(fx,21.95+i*.43,whoosh(.28,400,2000),.4)
for i in range(12): add(fx,21.85+i*.13,pop(1500,.03),.10)
for i in range(4): add(fx,23.6+i*.17,creak(.14),.22)
add(fx,24.6,creak(.93),.40); add(fx,25.55,rip(),.75); add(fx,25.55,thud(80),.5)
for i in range(4): add(fx,25.7+i*.12,pop(900+150*i,.06),.25)
add(fx,27.05,whoosh(.4),.45)
for i in range(3): add(fx,27.55+i*.27,whoosh(.25,300,1300),.35)
add(fx,28.35,whoosh(.5,600,4000),.5); spark(28.8,4)
add(fx,30.3,whoosh(.45,2500,500),.4); add(fx,30.75,splash(),.8); add(fx,31.0,pop(380),.35)
for i in range(4): add(fx,31.9+i*.19,pop(1100 if i%2 else 950,.05),.18)
add(fx,32.65,poof(),.6); spark(32.8,5)
add(fx,34.1,breath(1.1),.5); add(fx,34.87,ding(91),.10); add(fx,35.45,breath(.95),.5)
for i in range(7): add(fx,36.95+i*.215,step(),.4)
for i in range(4): add(fx,38.5+i*.36,step(),.6)
for i in range(4): add(fx,39.5+i*.31,gasp(),.22)
for i in range(6): add(fx,46.95+i*.2,step(),.45)
for x in(48.4,48.83,49.25): add(fx,x,thud(110),.22)
add(fx,49.6,boing(330,.4),.14); add(fx,50.2,pop(300),.3)
for i in range(3): add(fx,51.0+i*.35,step(),.5)
for i in range(3): add(fx,52.1+i*.2,thud(70),.45)
add(fx,54.02,thud(140),.6); add(fx,53.4,riser(1.1),.5)
add(fx,54.5,thud(42),1.0); add(fx,54.5,hp(noise(1.6),3500)*np.exp(-T(1.6)*3),.16)
add(fx,56.45,thud(60),.9); add(fx,56.7,thud(50),1.0); spark(56.9,5)
# ---- mix ----
w=int(.06*SR); env=np.sqrt(np.convolve(vo**2,np.ones(w)/w,'same')); env=np.convolve(np.minimum(1,env/.06),np.ones(w*3)/(w*3),'same')
fade=np.minimum(1,(D-np.arange(N)/SR)/.45).clip(0)
gap=np.ones(N); gap[int(53.95*SR):int(54.5*SR)]=.25
out=vo*1.0+mus*.62*(1-.60*env)*gap+fx*.42*(1-.35*env)
out=np.tanh(out*fade*.95)
import os; os.makedirs('build',exist_ok=True)
with wave.open('build/mix.wav','wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((out/np.abs(out).max()*.95*32767).astype('<i2').tobytes())
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
m=env>.8; print('voice %.1f dB  music under voice %.1f dB  sfx %.1f dB'%(db(vo[m]),db((mus*.62*(1-.6*env))[m]),db((fx*.42*(1-.35*env))[m])))
