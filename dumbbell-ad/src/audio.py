"""Synth SFX + voice (+ optional audio/music.mp3 ducked under the voice) -> build/mix.wav"""
import json,os,sys,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,sosfiltfilt
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SR=48000;rg=np.random.default_rng(3)
_,vo=wavfile.read(R+'/build/vo.wav');n=len(vo)
T=lambda d:np.arange(int(d*SR))/SR
env=lambda t,a,d:np.minimum(1,t/a)*np.exp(-t/d)
def swp(t,f0,f1,c=1):return np.sin(2*np.pi*np.cumsum(f0+(f1-f0)*(t/t[-1])**c)/SR)
def filt(x,lo,hi):return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
noi=lambda t:rg.standard_normal(len(t))
bell=lambda t,f,d=.35:sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t/(d/m)) for m,a in((1,1),(2.01,.45),(3.02,.2)))
def seq(*p):
    L=max(o+len(x)/SR for o,x in p);y=np.zeros(int(L*SR)+2)
    for o,x in p:i=int(o*SR);y[i:i+len(x)]+=x
    return y
def whoosh(d=.38):t=T(d);x=noi(t);a=filt(x,300,1400);b=filt(x,1500,6000);k=t/d;return (a*(1-k)+b*k)*np.sin(np.pi*k)**2*.9
def thud():t=T(.5);return swp(t,150,42,.4)*env(t,.002,.13)*1.2+filt(noi(t),100,900)*env(t,.001,.03)*1.2
def pop():t=T(.09);return swp(t,380,1150)*env(t,.003,.03)
def boing():t=T(.6);return np.sin(2*np.pi*np.cumsum(210+130*np.exp(-t*4)*np.sin(2*np.pi*13*t))/SR)*env(t,.004,.2)*.8
def ding():t=T(.7);return seq((0,bell(t,1319)*.5),(.09,bell(t,1760)*.5))
def tada():
    t=T(.75);s=lambda f:sum(np.sin(2*np.pi*f*m*t)/m for m in range(1,8))*np.minimum(1,t/.015)*np.exp(-t/.32)*.16
    q=T(.12);r=lambda f:sum(np.sin(2*np.pi*f*m*q)/m for m in range(1,8))*np.minimum(1,q/.01)*np.minimum(1,(q[-1]-q)/.02)*.16
    return seq((0,r(392)+r(523)),(.14,s(523)+s(659)+s(784)))
def crunch():return seq(*[(i*.035+.01*rg.random(),filt(noi(T(.04)),1500,7000)*env(T(.04),.001,.01)*1.3) for i in range(6)])
def alarm():t=T(.7);return np.sign(np.sin(2*np.pi*1900*t))*(np.sin(2*np.pi*14*t)>0)*.18+bell(t,2300,.6)*.12
def cash():return seq((0,crunch()*.5),(.1,bell(T(.7),2093,.5)*.5),(.17,bell(T(.7),2637,.5)*.5))
def sad():
    o=[]
    for i,(f,d) in enumerate(((311,.26),(294,.26),(277,.26),(262,.7))):t=T(d);v=f*(1+.015*np.sin(2*np.pi*6*t)*(i==3));o.append((i*.28,sum(np.sin(2*np.pi*np.cumsum(v*m)/SR)/m**1.3 for m in range(1,7))*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.08)*.3))
    return seq(*o)
def rocket():t=T(2.1);return filt(noi(t),40,700)*np.minimum(1,t/.3)*np.minimum(1,(2.1-t)/.4)*1.5
def space():t=T(1.6);return sum(np.sin(2*np.pi*f*t+2*np.sin(2*np.pi*4*t)) for f in(660,831,990))*np.sin(np.pi*t/1.6)*.14
def riser():t=T(.9);return (swp(t,200,1200,2)*.25+filt(noi(t),800,5000)*.4)*(t/.9)**2
def sparkle():return seq(*[(i*.06,bell(T(.4),f,.2)*.28) for i,f in enumerate((1568,1976,2349,3136,3951))])
def fancy():return seq(*[(i*.13,bell(T(.6),f,.3)*.35) for i,f in enumerate((523,659,784,1047,784,1047))])
def buzzer():t=T(.5);return np.sign(np.sin(2*np.pi*116*t))*np.minimum(1,(.5-t)/.05)*.32
def scratch():t=T(.32);return filt(noi(t),500,3500)*np.abs(np.sin(2*np.pi*5*t))*np.exp(-t/.2)*1.3
def cricket():return seq(*[(j*.62+i*.05,np.sin(2*np.pi*4300*T(.03))*np.hanning(len(T(.03)))*.4) for j in range(2) for i in range(4)])
def smash():t=T(.9);return thud_pad(t)+filt(noi(t),300,5000)*env(t,.002,.16)*1.3
def thud_pad(t):x=np.zeros(len(t));h=thud();x[:len(h)]=h;return x
def bass():t=T(.8);return swp(t,90,38)*env(t,.005,.3)
def snore():t=T(1.3);return filt(noi(t),90,420)*np.sin(np.pi*np.minimum(1,t/1.3))**2*(.5+.5*np.sign(np.sin(2*np.pi*27*t)))*2
def step():t=T(.12);return swp(t,190,70)*env(t,.002,.03)+filt(noi(t),800,4000)*env(t,.001,.015)*.5
def powerdown():t=T(.75);return sum(swp(t,520*m,70*m,.7)/m for m in(1,2,3))*np.minimum(1,(.75-t)/.1)*.3
def slide():t=T(.55);return swp(t,350,1300)*np.minimum(1,t/.03)*np.minimum(1,(.55-t)/.05)*.4
def bell3():return seq(*[(i*.17,bell(T(.9),880,.5)*.6+bell(T(.9),1245,.3)*.3) for i in range(3)])
def cheer():t=T(1.2);return sum(filt(noi(t),f,f*1.5)*(.6+.4*np.sin(2*np.pi*(5+i)*t+i)) for i,f in enumerate((500,900,1600)))*np.minimum(1,t/.15)*np.exp(-t/.5)*.6
def clank():t=T(.5);return sum(np.sin(2*np.pi*f*t)*np.exp(-t/d)*a for f,d,a in((820,.12,.4),(1370,.16,.35),(2210,.1,.3),(3470,.06,.25)))+filt(noi(t),1500,8000)*env(t,.001,.01)
def tick():t=T(.05);return filt(noi(t),1800,6000)*env(t,.001,.006)*1.4
def note(i):t=T(.45);f=(392,494,587,784)[i];return seq((0,bell(t,f,.35)*.55),(0,step()*.8))
def press():return seq((0,step()*1.2),(.02,pop()),(.08,bell(T(.5),1568,.3)*.5))
def levelup():return seq(*[(i*.07,sum(np.sin(2*np.pi*f*m*T(.3))/m for m in(1,3,5))*np.exp(-T(.3)/.12)*.35) for i,f in enumerate((392,523,659,784,1047,1319))])
def fire():t=T(1.1);return (filt(noi(t),80,900)*1.3+filt(noi(t),1500,6000)*(rg.random(len(t))>.995)*6)*np.minimum(1,t/.06)*np.exp(-t/.45)
def honk():t=T(.2);h=sum(np.sign(np.sin(2*np.pi*f*t)) for f in(420,530))*np.minimum(1,t/.01)*np.minimum(1,(.2-t)/.02)*.16;return seq((0,h),(.26,h))
def flutter():return seq(*[(i*.05,filt(noi(T(.05)),900,5000)*np.hanning(len(T(.05)))*.7) for i in range(16)])
def switch():t=T(.5);return seq((0,tick()*1.5),(0,filt(noi(t),60,300)*np.exp(-t/.12)*1.2))
def up():t=T(.2);return swp(t,300,760)*np.hanning(len(t))*.7
def down():t=T(.2);return swp(t,620,200)*np.hanning(len(t))*.7
def puff():t=T(.7);return filt(noi(t),300,2500)*np.minimum(1,t/.03)*np.exp(-t/.18)
F=dict(honk=honk,flutter=flutter,switch=switch,up=up,down=down,puff=puff,step=step,powerdown=powerdown,slide=slide,bell=bell3,cheer=cheer,clank=clank,tick=tick,note0=lambda:note(0),note1=lambda:note(1),note2=lambda:note(2),note3=lambda:note(3),press=press,levelup=levelup,fire=fire,whoosh=whoosh,thud=thud,pop=pop,boing=boing,ding=ding,tada=tada,crunch=crunch,alarm=alarm,cash=cash,sad=sad,rocket=rocket,space=space,riser=riser,sparkle=sparkle,fancy=fancy,buzzer=buzzer,scratch=scratch,cricket=cricket,smash=smash,bass=bass,snore=snore,
 zoom=lambda:whoosh(.6),fall=lambda:(lambda t:swp(t,1500,350)*np.minimum(1,t/.02)*.45)(T(.3)),inflate=lambda:(lambda t:swp(t,180,620)*np.minimum(1,t/.05)*np.minimum(1,(1.3-t)/.05)*(.6+.4*np.sin(2*np.pi*9*t))*.3)(T(1.3)),
 stretch=lambda:(lambda t:swp(t,260,540)*(.5+.5*np.sign(np.sin(2*np.pi*38*t)))*np.hanning(len(t))*.5)(T(.6)),flop=lambda:np.concatenate([thud()*.7]),glass=lambda:seq(*[(i*.02,bell(T(.3),2500+700*rg.random()*i,.1)*.25) for i in range(6)]))
fxb=np.zeros(n)
for e in json.load(open(R+'/build/fx.json')):
    x=F[e['n']]()*e['v'];i=int(e['t']*SR);m=min(len(x),n-i)
    if m>0:fxb[i:i+m]+=x[:m]
# voice: clean lows, gentle compression, kept clearly on top
v=sosfilt(butter(2,85,'high',fs=SR,output='sos'),vo.astype(float));rms=np.sqrt(sosfiltfilt(butter(1,12,fs=SR,output='sos'),v**2).clip(1e-9))
v*=np.minimum(1,(rms/.12))**-.35*1.0;v/=np.abs(v).max()
talk=sosfiltfilt(butter(1,4,fs=SR,output='sos'),(rms>.02).astype(float)).clip(0,1)
mix=np.tanh(v*1.25)*.86+fxb*(.48-.26*talk)
# music bed: the user's own song if audio/music.* exists, otherwise the original score (src/music.py)
mu=next((f for f in(R+'/audio/music.'+x for x in('mp3','m4a','wav','mp4')) if os.path.exists(f)),R+'/build/music.wav')
m=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-stream_loop','-1','-i',mu,'-t',str(n/SR),'-ar',str(SR),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float).reshape(-1,2)
m=np.pad(m,((0,max(0,n-len(m))),(0,0)))[:n];vr=np.sqrt((v[talk>.5]**2).mean());m*=vr/max(1e-6,np.sqrt((m**2).mean()))
m*=10**((-9-8*talk)/20)[:,None]   # music sits ~17 dB under the voice, lifts to 9 dB under in the gaps
pres=sosfiltfilt(butter(1,[1200,4000],'band',fs=SR,output='sos'),m,axis=0);m-=pres*.45*talk[:,None]  # leave room for consonants
m[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR))[:,None];mix=mix[:,None]+m
print('voice over music dB',20*np.log10(vr/np.sqrt((m[talk>.9]**2).mean())))
mix*=.95/max(.95,np.abs(mix).max());wavfile.write(R+'/build/mix.wav',SR,mix.astype(np.float32));print('music:',mu)
vr=np.sqrt((v[talk>.5]**2).mean())*1;fr=np.sqrt(((fxb*(.48-.26*talk))[talk>.5]**2).mean());print('voice over sfx dB',20*np.log10(vr/fr))
