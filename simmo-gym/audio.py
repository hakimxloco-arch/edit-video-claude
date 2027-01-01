import numpy as np,subprocess,json
SR=44100;D=69.4;N=int(D*SR);rng=np.random.default_rng(7)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout,np.int16)/32768.
def T(d): return np.arange(int(d*SR))/SR
mus=np.zeros((N,2));sfx=np.zeros((N,2))
def put(b,x,t,g=1,pan=0):
    i=int(t*SR)
    if i<0: x=x[-i:];i=0
    x=x[:max(0,N-i)]; b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.414
def fade(x,a=.004,r=.02):
    n=int(a*SR);m=int(r*SR);x=x.copy();x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
def hp(x,k=.9): return np.append(0,np.diff(x))*k
def lp(x,n): return np.convolve(x,np.ones(n)/n,'same')
f=lambda m:440*2**((m-69)/12)
def kick(): t=T(.3);return np.sin(2*np.pi*(48*t+ 95*(1-np.exp(-t*28))/28))*np.exp(-t*11)
def clap(): t=T(.2);x=hp(lp(rng.normal(size=len(t)),3));return x*(np.exp(-t*24)+.6*np.exp(-np.abs(t-.014)*300))*.9
def hat(o=0): t=T(.18 if o else .05);return hp(hp(rng.normal(size=len(t))))*np.exp(-t*(20 if o else 75))*.35
def bass(m,d): t=T(d);w=2*np.pi*f(m)*t;return fade((np.sin(w)+.35*np.sin(2*w)+.15*np.sin(3*w))*np.exp(-t*2.6))
def pluck(m,d=.5):
    t=T(d);w=2*np.pi*f(m)*t;return fade(sum(np.sin(w*k)*np.exp(-t*(6+3*k))/k for k in(1,2,3,4,5)),.002)*.5
def mar(m,d=.5): t=T(d);w=2*np.pi*f(m)*t;return fade(np.sin(w)*np.exp(-t*8)+.35*np.sin(3.93*w)*np.exp(-t*24),.002)
def whis(m,d): t=T(d);w=2*np.pi*f(m)*t+ .06*np.sin(2*np.pi*5.5*t)*6;return fade(np.sin(w)+.12*np.sin(2*w),.03,.06)
K,CL,HH,HO=kick(),clap(),hat(),hat(1)
B=.5;G=27.66-28 # bar 14 lands on the reveal
ch=[(48,[60,64,67]),(43,[59,62,67]),(45,[60,64,69]),(41,[60,65,69])]
mel=[[76,0,79,76,72,0,74,76],[74,0,71,74,79,0,74,0],[72,0,76,72,69,0,72,74],[77,0,76,74,72,0,74,0]]
quirk=[[60,0,63,0,67,0,66,67],[0,0,63,0,60,0,0,55]]
for bar in range(0,35):
    t0=G+bar*2
    if bar<7:
        q=quirk[bar%2]
        for i,m in enumerate(q):
            if m: put(mus,mar(m+ (0 if bar%4<2 else 2),.35),t0+i*.25,.5,-.2); put(mus,pluck(m-12,.3),t0+i*.25,.35,.2)
        for i in(0,2): put(mus,bass(36+(0 if i==0 else 7)+(0 if bar%4<2 else 2),.3),t0+i*B,.55)
        for i in(1,3): put(mus,HH,t0+i*B,.9,.3); put(mus,CL,t0+i*B,.25)
        if bar>=1:
            for i in(0,2): put(mus,K,t0+i*B,.65)
        continue
    if bar==13:
        for i in range(8): put(mus,CL,26.66+i*.125,.12+.05*i)
        continue
    if bar==34:
        for m in[36,48,60,64,67,72]: put(mus,pluck(m,1.2),t0,.5)
        put(mus,K,t0,.9);put(mus,CL,t0,.6);continue
    light=bar<13 or 52.5<t0+.5<56.2
    r,c=ch[(bar-14)%4]; soft=light
    for i in range(4):
        if not soft or i in(0,2): put(mus,K,t0+i*B,.85)
        put(mus,HO,t0+i*B+.25,.5,.25)
        if i%2: put(mus,CL,t0+i*B,.5)
    for i in range(16): put(mus,HH,t0+i*.125,.35+.3*(i%2==0),-.25)
    for i,o in((0,0),(.75,0),(1,7),(1.5,0),(1.75,12)): put(mus,bass(r-12+o if r-12+o>30 else r+o,.28),t0+i,.62)
    for i in range(4):
        for j,m in enumerate(c): put(mus,pluck(m,.3),t0+i*B+.25+j*.009,.3,.35)
    for i,m in enumerate(mel[(bar-14)%4]):
        if m and not light: put(mus,mar(m,.4),t0+i*.25,.34,-.3)
        if m and 39<t0<47: put(mus,whis(m,.24),t0+i*.25,.13,.15)
        if m and t0>56: put(mus,mar(m+12,.3),t0+i*.25,.14,.3)
# ---- sfx synth
def whoosh(d=.34): t=T(d);x=rng.normal(size=len(t));y=np.zeros_like(x);e=np.sin(np.pi*t/d)**2;a=x-lp(x,24);b=lp(x,10);return (a*t/d+b*(1-t/d)*2)*e*.35
def popS(f0=420): t=T(.11);return np.sin(2*np.pi*(f0*t+ f0*5*t*t))*np.exp(-t*32)
def ding(m=88): t=T(.9);return sum(np.sin(2*np.pi*f(m)*k*t)*np.exp(-t*(4+2*k))/k for k in(1,2.01,3.02))*.5
def boing(): t=T(.5);return np.sin(2*np.pi*(190*t)+5*np.sin(2*np.pi*11*t)*np.exp(-t*5))*np.exp(-t*6)
def boom(): t=T(.9);return np.sin(2*np.pi*(38*t+70*(1-np.exp(-t*14))/14))*np.exp(-t*4.5)+lp(rng.normal(size=len(t)),6)*np.exp(-t*16)*.8
def slide(a,b,d): t=T(d);return fade(np.sin(2*np.pi*np.cumsum(a+(b-a)*t/d)/SR+.5*np.sin(2*np.pi*7*t)),.02,.08)
def shim(): return sum(np.pad(mar(84+m,.9)*.5,(int(i*.05*SR),int((8-i)*.05*SR)))[:int(1.3*SR)] for i,m in enumerate([0,4,7,12,16,19,24,28]))
def riser(d=1.3): t=T(d);x=rng.normal(size=len(t));return ((x-lp(x,12))*.25+ .25*np.sin(2*np.pi*(200*t+380*t*t)))*(t/d)**2
def tick(): t=T(.03);return hp(rng.normal(size=len(t)))*np.exp(-t*200)

for t in[2.3,7.3,8.42,14.42,21.9,26.98,29.22,35.64,43.86,52.74,56.12]: put(sfx,whoosh(),t-.17,.55)
for t in[4.1,12.1,17.38,24.9,32.44,39.62,47.3,59.68]: put(sfx,whoosh(.3)[::-1],t-.15,.4)
for i in range(5): put(sfx,tick(),.25+i*.31,.6)
put(sfx,slide(180,520,.35),2.72,.18); put(sfx,boom(),3.12,.45); put(sfx,load('crash.mp3')[:int(.5*SR)],3.14,.2)
for i in range(5): put(sfx,popS(300+50*i),4.25+i*.09,.28)
put(sfx,load('belly.mp3'),4.5,.9); put(sfx,boom(),5.84,.4); put(sfx,popS(260),5.86,.6); put(sfx,boing(),5.9,.3)
for i in range(8): put(sfx,tick(),7.45+i*.12,.8)
put(sfx,shim(),9.1,.28)
for i in range(6): put(sfx,popS(520-40*i),9.7+i*.19,.22)
put(sfx,load('laugh.mp3')[:int(.7*SR)],11.5,.25)
for i in range(3): put(sfx,popS(300+60*i),12.3+i*.2,.35)
put(sfx,ding(91),14.6,.25); put(sfx,ding(95),15.36,.3)
put(sfx,popS(300),17.72,.4); put(sfx,slide(520,240,.4),17.95,.14); put(sfx,slide(700,300,.26),19.72,.12); put(sfx,boom(),19.98,.4); put(sfx,ding(91),20.3,.35); put(sfx,ding(95),20.45,.35)
for i in range(4): put(sfx,popS(360+50*i),22.0+i*.13+(.2 if i==3 else 0),.35)
for i in range(4): put(sfx,boing(),25.0+i*.5,.1)
put(sfx,riser(.75),26.9,.6); put(sfx,boom(),27.88,.9); put(sfx,shim(),27.95,.6); put(sfx,whoosh(.5),28.2,.25)
for i,t in enumerate([29.9,30.46,31.04,31.68]): put(sfx,popS(360+70*i),t,.55,(-.4,.4)[i%2]); put(sfx,ding(84+3*i),t+.06,.2)
for i in range(4): put(sfx,tick(),33.45+i*.11,.9)
put(sfx,ding(),34.88,.35); put(sfx,popS(),34.88,.4)
x=rng.normal(size=int(3.2*SR)); x=hp(x)*(rng.random(len(x))>.985)*2.2; put(sfx,fade(x,.2,.4),36.1,.5,-.5)
put(sfx,ding(91),37.0,.25,.4)
put(sfx,shim(),40.9,.3); put(sfx,slide(420,200,.45),41.75,.16); put(sfx,popS(260),42.1,.4)
put(sfx,popS(380),44.0,.4); put(sfx,popS(480),44.9,.45); put(sfx,boom(),46.0,.35); put(sfx,shim(),46.05,.4)
for a,b in((48.2,48.84),(49.4,50.04)): put(sfx,popS(400),a,.35); put(sfx,ding(91),b,.35)
put(sfx,slide(300,130,.5),51.8,.3); put(sfx,slide(240,105,.5),51.8,.25); put(sfx,boing(),52.2,.25)
t=T(1.5); put(sfx,fade(np.sin(2*np.pi*(260+40*np.sin(2*np.pi*6*t))*t/1)*.5*np.minimum(1,t),.2,.3),54.4,.13)
put(sfx,load('laugh.mp3')[:int(1.1*SR)],55.05,.4)
for i,a in enumerate((56.5,57.05,57.8,58.5)): put(sfx,popS(360+50*i),a,.35); put(sfx,ding(86+2*i),a+.6,.2)
put(sfx,boing(),59.72,.2); put(sfx,shim(),60.3,.35)
o=13.92
put(sfx,boom(),47.56+o,.5); put(sfx,tick(),48.16+o,1.2); put(sfx,popS(520),48.16+o,.6); put(sfx,ding(91),48.22+o,.35)
put(sfx,popS(),49.2+o,.35); put(sfx,popS(480),49.65+o,.35); put(sfx,ding(95),49.7+o,.25); put(sfx,ding(98),49.78+o,.25)
put(sfx,shim(),51.05+o,.45); put(sfx,popS(300),51.1+o,.4); put(sfx,popS(450),52.25+o,.5); put(sfx,ding(91),67.9,.3)
# ---- mix
vo=load('vo.mp3'); v=np.zeros(N); v[:min(N,len(vo))]=vo[:N]
e=np.sqrt(np.convolve(v**2,np.ones(2205)/2205,'same')); e=np.convolve(e,np.ones(6615)/6615,'same'); e/=np.percentile(e,90)
duck=1-.5*np.clip(e*1.5,0,1)
mus/=np.abs(mus).max(); mus=np.tanh(mus*1.5)
rms=lambda x:np.sqrt(np.mean(x**2)); mus*=rms(v)*.42/rms(mus)*1.0
put2=v/np.abs(v).max()
mix=np.stack([v,v],1)+mus*duck[:,None]*1.25+sfx*.30*(1-.25*np.clip(e,0,1))[:,None]
mix[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None]
print('vo rms',20*np.log10(rms(v)),'mus ducked',20*np.log10(rms(mus*duck[:,None]*1.25)),'sfx',20*np.log10(rms(sfx*.3)),'pk',np.abs(mix).max())
def save(x,n): subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-',n],input=x.astype(np.float32).tobytes())
save(mix/np.abs(mix).max()*.95,'mix.wav')
