"""Audio versi 45s: suara + kapsyen ikut kata (audio/v45_timeline.json), muzik fitness 128 BPM + SFX (audio/v45_mix.wav).  audio45.py <folder suara>"""
import sys,os,json,numpy as np,subprocess,wave,re
from scipy.signal import butter,sosfilt
SR=48000; H=os.path.dirname(os.path.abspath(__file__)); D=H+'/../audio/'; rng=np.random.default_rng(1); T=45.0; N=int(T*SR)
# id: (mula, fail, potong dari, potong hingga, [(kata, mula, tamat) masa asal])
def W(s): return [(a.replace('_',' '),float(b),float(c)) for a,b,c in (x.split('|') for x in s.split())]
L={'s1':(1.95,'s1_5',0,2.95,W('*Home|0|.18 *gym,|.18|.4 ke|.4|.55 gym|.55|.85 biasa?|.85|1.3 Kau|1.36|1.52 rasa,|1.52|1.7 mana|1.7|2.14 satu|2.14|2.36 lagi|2.36|2.56 *best?|2.56|2.78')),
'h1':(5.12,'h1_5',0,4.2,W('Kalau|0|.2 workout|.2|.56 kat|.56|.72 rumah,|.72|.96 kau|1.24|1.32 *jimat|1.32|1.6 *duit.|1.6|1.86 Beli|2.06|2.42 equipment|2.42|2.72 sekali,|2.72|3.04 boleh|3.04|3.52 *guna|3.52|3.84 *lama.|3.84|4.0')),
'h2':(9.35,'h2_1',0,2.2,W('*Privasi|0|.46 terjaga,|.46|.98 tak|1.26|1.52 ada|1.52|1.64 orang|1.64|1.78 tengok.|1.78|2.1')),
'h3':(12.0,'h3_2',0,1.75,W('Dan|0|.18 kau|.18|.42 boleh|.42|.62 workout|.62|.92 *bila-bila|.92|1.32 *masa.|1.32|1.58')),
'g1':(17.35,'g1_2',0,2.4,W('Tapi|0|.28 *commercial|.28|.76 *gym,|.76|1.02 equipment|1.3|1.56 dia|1.56|1.82 *lagi|1.82|2.02 *banyak.|2.02|2.24')),
'g2':(20.85,'g2_1',0,1.9,W('Latihan|0|.48 pun|.48|.72 *lebih|.72|1.12 *pelbagai.|1.12|1.72')),
'g3':(25.05,'g3_1',0,2.85,W('Dan|0|.46 suasana|.46|.9 dia|.9|1.08 memang|1.08|1.32 buat|1.32|1.6 kau|1.6|1.82 lagi|1.82|2.16 *semangat.|2.16|2.7')),
'c1':(29.45,'c1_1',0,4.0,W('Jadi,|0|.42 *home|.8|1.14 *gym|1.14|1.5 menang|1.5|1.95 jimat,|1.95|2.44 privasi,|2.44|3.22 dan|3.22|3.6 masa.|3.6|3.88')),
'c2':(33.55,'c2_3',0,3.3,W('Tapi|0|.26 *gym|.26|.46 pula,|.46|.7 menang|.84|1.1 equipment,|1.1|1.46 variasi,|1.8|2.34 dan|2.5|2.6 motivasi.|2.6|3.1')),
'e0':(38.12,'e0_3',0,3.0,W('Dua-dua|0|.44 ada|.44|.6 kelebihan|.6|1.02 sendiri.|1.02|1.32 Yang|1.64|1.82 penting,|1.82|2.22 kau|2.34|2.44 *konsisten.|2.44|2.88')),
'e1':(41.12,'e1_1',0,2.7,W('Sekarang|0|.46 giliran|.46|.8 *kau.|.8|1.16 Team|1.3|1.56 *home|1.56|1.74 *gym,|1.74|1.98 atau|1.98|2.16 team|2.16|2.34 *gym?|2.34|2.54')),
'e2':(43.78,'e2_1',0,.97,W('*Komen|0|.32 kat|.32|.52 *bawah!|.52|.92'))}
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
voice=np.zeros(N); lines=[]
for k,(at,f,a,b,w) in L.items():
    x=load(f'{sys.argv[1]}/{f}.wav')[int(a*SR):int(b*SR)].copy(); x*=.13/np.sqrt((x**2).mean()); x[-1400:]*=np.linspace(1,0,1400); x[:300]*=np.linspace(0,1,300); i=int(at*SR); x=x[:N-i]; voice[i:i+len(x)]+=x
    lines.append(dict(id=k,start=at,end=round(at+w[-1][2],3),words=[[q,round(at+s,3),round(at+e,3)] for q,s,e in w]))
for p,q in zip(lines,lines[1:]): assert p['end']<q['start'],(p['id'],q['id'])
F=int(T*24)+1; env=np.zeros(F); wid=np.zeros(F)
for f in range(F):
    w=voice[max(0,int(f/24*SR)-1000):int(f/24*SR)+1400]
    if len(w)<800: continue
    env[f]=np.sqrt((w**2).mean()); s=np.abs(np.fft.rfft(w*np.hanning(len(w)))); q=np.fft.rfftfreq(len(w),1/SR); wid[f]=min(1,s[(q>1500)&(q<3500)].sum()/(s[(q>250)&(q<1000)].sum()+1e-6)*1.1)
env=np.clip((env-.018)/.19,0,1)**.75; env=np.convolve(np.pad(env,1,'edge'),[.18,.64,.18],'valid'); wid*=env>.05
json.dump(dict(duration=T,lines=lines,env=env.round(3).tolist(),wide=wid.round(3).tolist()),open(D+'v45_timeline.json','w'))
src=open(H+'/audio_cgi.py').read()          # guna semula alat bunyi versi CGI
exec(src[src.index('sos=lambda'):src.index('mus=np.zeros')]); mus=np.zeros(N+SR*3); fx=np.zeros(N+SR*3)
exec(src[src.index('tt=lambda'):src.index('B=60/118')]); exec(src[src.index('def whoosh'):src.index('put(fx,riser(.42)')])
hz=lambda n:440*2**((n-69)/12); B=60/128; CH=[(45,(57,60,64,69)),(41,(57,60,65,69)),(48,(55,60,64,67)),(43,(55,59,62,67))]
def saw(f,d): x=tt(d); return sum(2*((f*k*x+p)%1)-1 for k,p in ((1,.1),(1.006,.5),(.994,.8)))/3
bars=int(T/B)+1; pump=np.ones(N+SR*3)
sec=lambda t: 0 if t<.42 else 1 if t<5 else 2 if t<17 else 3 if t<29 else 2 if t<38 else 0 if t<41 else 3          # tenaga ikut babak
for b in range(bars):
    t0=b*B; root,ch=CH[(b//4)%4]; q=b%4; E=sec(t0+.02); brk=any(c-B*1.02<t0<c-.02 for c in (5,17,29,41))     # senyap sekejap sebelum "drop"
    if E and not brk:
        put(mus,kick(),t0,.95); i=int(t0*SR); n=int(B*SR); pump[i:i+n]=np.minimum(pump[i:i+n],.25+.75*np.minimum(1,np.arange(n)/n*1.7))[:len(pump[i:i+n])]
        if q in(1,3): put(mus,clap(),t0,.32)
        for h in ((0,.25,.5,.75) if E==3 else (.5,)): put(mus,hat(),t0+B*h,.17 if h==.5 else .07)
        for h in (.25,.5,.75) if E>1 else (.5,): put(mus,bass(hz(root),.2),t0+B*h,.30)
        if E==3: put(mus,sos('lowpass',3800,sum(saw(hz(n+12),B*.42) for n in ch[1:]))*np.exp(-tt(B*.42)*6),t0+B*(.5 if q%2 else 0),.075)
    for i,o in enumerate((0,.5,.75) if q%2==0 else (.25,.5)): put(mus,pluck(hz(ch[(b+i*2)%4]+12)),t0+B*o,.09)
    if q==0: x=tt(B*4); put(mus,sos('lowpass',1500,sum(saw(hz(n),B*4) for n in ch))*np.minimum(1,x*3)*np.minimum(1,(B*4-x)*3),t0,.035 if E else .05)
mus=(mus*pump)[:N]; fd=int(1.0*SR); mus[-fd:]*=np.linspace(1,0,fd)**1.3
CUT=[2.4,5,8.7,11.4,14.3,17,20.4,23.2,25.8,29,38,41]; BIG=(5,17,29,41)
put(fx,riser(.40),0,.16); put(fx,boom(),.42,1.0); put(fx,clink(1700),.43,.08)
put(fx,whoosh(.35),1.02,.14); put(fx,thud(),1.39,.6); put(fx,pop(700),1.40,.2)          # kucing mendarat
for c in CUT: put(fx,whoosh(.5),c-.27,.18); put(fx,boom(.6) if c not in BIG else boom(1.2),c+.02,.38 if c not in BIG else .85)
for c in BIG: put(fx,riser(.7),c-.72,.11)
for t in (6.45,9.4,12.95,19.2,21.95,27.2): put(fx,whoosh(.28),t-.12,.08); put(fx,pop(560),t,.22); put(fx,clink(2600),t+.08,.045)       # kad naik
for i,t in enumerate((31.0,31.9,33.05,34.65,35.35,36.15)): put(fx,pop(560+60*i),t,.2); put(fx,clink(2400+160*i),t+.03,.05)               # tanda betul
for t in np.arange(5.75,8.5,.75): put(fx,clink(1500),t,.03)
for t in np.arange(17.2,20.3,.21): put(fx,thud(),t,.10)
for t in (20.9,22.6): put(fx,clink(1200),t,.05)
put(fx,boom(),42.42,.8); put(fx,pop(500),43.8,.2); put(fx,boom(1.0),44.3,.35)
fx=fx[:N]; e=np.convolve(np.abs(voice),np.ones(9600)/9600,'same'); duck=1-.60*np.clip(e/.05,0,1)
v=sos('highpass',85,voice); v=v+.25*sos('highpass',3200,v); out=np.tanh((v+mus*.40*duck+fx*.8)*1.25)/1.25; out[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))
o=(out/np.abs(out).max()*.92*32767).astype(np.int16); w=wave.open(D+'v45_mix.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(o.tobytes()); w.close(); print('ok',len(o)/SR)
