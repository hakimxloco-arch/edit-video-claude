"""Original score + SFX for the 45 s edit. 120 BPM: a beat is 0.5 s, so every section cut lands on a beat."""
import numpy as np, wave, sys
SR=48000; D=45.0; N=int(SR*D); rng=np.random.default_rng(7)
music=np.zeros((N,2)); sfx=np.zeros((N,2)); duck=np.ones(N)
CUTS=[6,15,24,36]
def tt(d): return np.arange(int(d*SR))/SR
def add(b,x,at,g=1,pan=0):
    i=int(at*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]
    b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.414
def filt(x,lo=0,hi=24000):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR)
    return np.fft.irfft(F/(1+(f/hi)**4)*(1-1/(1+(f/max(lo,1e-3))**4)),len(x))
def noise(d,lo,hi): return filt(rng.standard_normal(int(d*SR)),lo,hi)
def kick(): t=tt(.4); return np.sin(2*np.pi*(46*t+11*(1-np.exp(-t*30))))*np.exp(-t*9)
def clap(): t=tt(.28); return noise(.28,900,7000)*np.exp(-t*20)
def hat(): t=tt(.07); return noise(.07,7000,16000)*np.exp(-t*70)
def boom(d=2.2): t=tt(d); return np.tanh(2*np.sin(2*np.pi*(34*t+9*(1-np.exp(-t*8))))*np.exp(-t*2.2))+noise(d,60,1500)*np.exp(-t*14)*.8
def whoosh(d=.7): t=tt(d); p=t/d; e=np.sin(np.pi*p**2.2)**2; return noise(d,250,2500)*e*(1-p*.5)+noise(d,2000,9000)*e*p*.6
def riser(d): t=tt(d); p=t/d; return noise(d,500,8000)*p**3*.5+np.sin(2*np.pi*(110*t+220*t*t/d))*p**3*.18
def tick(): t=tt(.03); return np.sin(2*np.pi*2300*t)*np.exp(-t*180)
def glitch():
    o=np.zeros(int(.24*SR))
    for k in range(6):
        i=int(k*.04*SR); n=int(.024*SR); o[i:i+n]=np.sign(np.sin(2*np.pi*rng.integers(180,1900)*np.arange(n)/SR))*.4
    return filt(o,150,6000)
def hz(m): return 440*2**((m-69)/12)
def pad(ms,d,bright):
    t=tt(d); o=0
    for m in ms:
        for de in(-.07,.07):
            for h in range(1,7): o=o+np.sin(2*np.pi*hz(m+de)*h*t+h*de*9)/h**(2.4-bright)
    return o/len(ms)*np.minimum(1,t/.35)*np.minimum(1,(d-t)/.35)
def pluck(m): t=tt(.9); return sum(np.sin(2*np.pi*hz(m)*h*t)/h**1.6*np.exp(-t*(4+h)) for h in(1,2,3,4))
Am,F,C,G=[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]
s=0
while s<45:                                   # harmony: 2 s a chord, minor -> resolves to C at the end
    ch=[Am,Am,F,G][int(s//2)%4] if s<24 else [Am,F,C,G][int(s//2)%4]
    if s>=36: ch=[F,G,Am,F,C][min(4,int((s-36)//2))]
    d=min(2,45-s) if s<44 else 1
    add(music,pad(ch,d+.3,.15 if s<15 else .5 if s<36 else .85),s,.12)
    t=tt(d); add(music,np.tanh(1.6*np.sin(2*np.pi*hz(ch[0]-12)*t))*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.05),s,.13)
    if s>=15:
        for k in range(8):
            if s+k*.25<43.5: add(music,pluck(ch[1:][[0,1,2,1,0,2,1,2][k]]+12),s+k*.25,.07,.5 if k%2 else -.5)
    s+=2
for b in range(90):
    x=b*.5
    if x<6: on=False
    elif x<15:                                # heartbeat
        if b%4==0: add(music,kick(),x,.4); add(music,kick(),x+.22,.24)
        if b%2: add(music,tick(),x,.05,.4)
        continue
    elif x>=43: continue
    if x>=15:
        half=x<24; add(music,kick(),x,.5) if (b%2==0 or not half) else None
        if b%2: add(music,clap(),x,.16)
        for k in range(2 if half else 4): add(music,hat(),x+k*(.25 if half else .125),.05,.3)
# SFX on picture events
add(sfx,whoosh(.4),.0,.4); add(sfx,boom(),3.6,.75); add(sfx,glitch(),3.45,.35); add(sfx,glitch(),4.4,.22,.4)
add(sfx,riser(1.4),4.6,.5)
for c in CUTS: add(sfx,whoosh(.6),c-.42,.55); add(sfx,boom(1.6),c,.5)
for a,c in((13.2,15),(34.0,36)): add(sfx,riser(c-a),a,.55)
for k in range(24): add(sfx,tick(),7+k*.09,.10,(-1)**k*.5)
for x in(17.5,19.5,21.5): add(sfx,whoosh(.5),x-.35,.4)
for x in(26,28,30,32,34): add(sfx,whoosh(.35),x-.25,.28); add(sfx,kick(),x,.35)
add(sfx,boom(2.8),42,.6)
fade=np.ones(N); n=int(1.1*SR); fade[-n:]=np.linspace(1,0,n)**1.5
for name,b,p in(("music",music,.6),("sfx",sfx,.8)):
    b=np.tanh(b*fade[:,None]/np.abs(b).max()*1.3)*p
    with wave.open(f"{sys.argv[1]}/{name}.wav","wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b*32767).astype("<i2").tobytes())
