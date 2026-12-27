"""Original score + SFX for the film. 120 BPM: a beat is 0.5 s, so every section cut lands on a beat."""
import numpy as np, wave, sys
from sync import warp   # scene clock -> film seconds, so every effect follows the picture
SR=48000; D=57.0; N=int(SR*D); rng=np.random.default_rng(7)
music=np.zeros((N,2)); sfx=np.zeros((N,2)); duck=np.ones(N)
def tt(d): return np.arange(int(d*SR))/SR
def add(b,x,at,g=1,pan=0,lead=0):
    if b is sfx: at=warp(at+lead)-lead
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
while s<57:                                   # harmony: 2 s a chord, minor -> resolves to C at the end
    ch=[Am,Am,F,G][int(s//2)%4] if s<34 else [Am,F,C,G][int(s//2)%4]
    if s>=48: ch=[F,G,Am,F,C][min(4,int((s-48)//2))]
    d=min(2,57-s)
    add(music,pad(ch,d+.3,.15 if s<21 else .5 if s<48 else .85),s,.12)
    t=tt(d); add(music,np.tanh(1.6*np.sin(2*np.pi*hz(ch[0]-12)*t))*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.05),s,.13)
    if s>=22:
        for k in range(8):
            if s+k*.25<53: add(music,pluck(ch[1:][[0,1,2,1,0,2,1,2][k]]+12),s+k*.25,.07,.5 if k%2 else -.5)
    s+=2
for b in range(114):
    x=b*.5
    if x<5: continue
    elif x<21:                                # heartbeat
        if b%4==0: add(music,kick(),x,.4); add(music,kick(),x+.22,.24)
        if b%2: add(music,tick(),x,.05,.4)
        continue
    elif x<23.5 or x>=53 or 46<=x<48 or 31<=x<34.5: continue
    if x>=21:
        half=x<34.5; add(music,kick(),x,.5) if (b%2==0 or not half) else None
        if b%2: add(music,clap(),x,.16)
        for k in range(2 if half else 4): add(music,hat(),x+k*(.25 if half else .125),.05,.3)
# SFX on picture events
# picture events: same cut list as src/film.js
def ring(): t=tt(.22); return np.sign(np.sin(2*np.pi*155*t))*np.exp(-t*9)*.25+np.sin(2*np.pi*1175*t)*np.exp(-t*16)*.5
def paper(): return noise(.09,1200,6000)*np.exp(-tt(.09)*40)
def ding(m=84): t=tt(1.1); return (np.sin(2*np.pi*hz(m)*t)+.4*np.sin(2*np.pi*hz(m)*2.76*t))*np.exp(-t*5)
add(sfx,boom(1.4),0,.55); add(sfx,riser(1.2),2.0,.55,0,1.2); add(sfx,glitch(),2,.25,.4); add(sfx,boom(2.4),3.2,1.0); add(sfx,glitch(),3.2,.4)
for c in (1,7,8.75,12.25,16,22.5,29.25,30.5,31): add(sfx,whoosh(.5),c-.3,.45,0,.3)
for c in (5,10.5,14.25,19.5,25.4,27.75,33.95): add(sfx,boom(1.4),c,.42); add(sfx,whoosh(.45),c-.3,.3,0,.3)
for k in range(3): add(sfx,ding(80+k*2),5.6+k*.25,.10); add(sfx,boom(.6),7.18+k*.22,.35); add(sfx,tick(),7.8+k*.14,.25)
for k in range(28): add(sfx,tick(),8.93+k*.034,.11,k/28-.5)
for k in range(5): add(sfx,paper(),10.65+k*.35,.42,(k%2-.5)); add(sfx,ring(),16.1+k*.27,.25)
for k in range(12): add(sfx,tick(),10.6+k*.105,.09,.4); add(sfx,tick(),14.3+k*.065,.13,-.2)
add(sfx,boom(1),11.85,.4); add(sfx,noise(.6,300,2500)*np.sin(np.pi*tt(.6)/.6)**2,12.95,.18)      # balance 0.00, plate slides
for x in (15.1,15.22): add(sfx,whoosh(.2),x-.08,.4,0,.08); add(sfx,boom(.6),x+.05,.35)
add(sfx,ding(76),18.55,.28); add(sfx,boom(1.8),18.55,.45); add(sfx,riser(1.5),16.9,.4,0,1.5)
for k in range(5): add(sfx,kick(),19.8+k*.71,.25)
add(sfx,ding(79),21.35,.16); add(sfx,noise(.8,900,5000)*np.sin(np.pi*tt(.8)/.8)**2,22.6,.12); add(sfx,boom(1.2),23,.4); add(sfx,ding(84),23,.16)
add(sfx,glitch(),24.65,.35); add(sfx,boom(1),24.65,.4); add(sfx,riser(1.6),26.1,.5,0,1.6)
for k in range(3): add(sfx,ding(76+k*3),29.75+k*.09,.08)
add(sfx,noise(.2,1500,7000)*np.sin(np.pi*tt(.2)/.2)**2,30.6,.35)
for x in (31.75,32.7,33.1,33.5): add(sfx,boom(.7),x,.42); add(sfx,whoosh(.25),x-.18,.25,0,.18)
for k in range(3): add(sfx,boom(.5),34.5+k*.3,.5); add(sfx,paper(),34.5+k*.3,.6)
for k in range(3): add(sfx,ding(88),35.55+k*.5,.09); add(sfx,kick(),35.55+k*.5,.35); add(sfx,kick(),35.75+k*.5,.2)
add(sfx,boom(1.6),36.8,.4); add(sfx,riser(1.5),36.9,.5,0,1.5); add(sfx,boom(2),38.4,.55); add(sfx,whoosh(.6),38.05,.4)
for x in (40.05,41.45): add(sfx,boom(1.6),x,.6); add(sfx,whoosh(.4),x-.3,.35,0,.3)
add(sfx,whoosh(.4),42.6,.35); add(sfx,boom(2),43,.6); add(sfx,ding(84),43.05,.16)
fade=np.ones(N); n=int(1.1*SR); fade[-n:]=np.linspace(1,0,n)**1.5
for name,b,p in(("music",music,.6),("sfx",sfx,.8)):
    b=np.tanh(b*fade[:,None]/np.abs(b).max()*1.3)*p
    with wave.open(f"{sys.argv[1]}/{name}.wav","wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b*32767).astype("<i2").tobytes())
