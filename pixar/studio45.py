"""Penggabung video 45s: kepala & kucing dari gambar rujukan + badan 3D + set 3D -> 1080x1920.
studio45.py <lapisan> <3D> <keluar> <i> <n> [frame,..]   (kapsyen & grafik gerak: overlay/v45.html)"""
import sys,os,json; import numpy as np; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
_s=open(D+'/studio.py').read(); _s=_s[:_s.index('# ---------- arahan lakonan')].replace('cgi_timeline.json','v45_timeline.json'); _i=_s.index("C=dict(vs="); _s=_s[:_i]+_s[_s.index("ss=lambda",_i):]; exec(_s)
from shots45 import SH3,END45
KEP,KUC,KL,KR,KKC=[tex(n) for n in ('kepala','kucing','kakiL','kakiR','kepalakucing')]
HM,HC=.00067,.00079                        # meter/piksel gambar: kepala orang (nisbah dewasa) & kucing
def talk(t):
    k=t*FPS; i=int(k); f=k-i; g=lambda a:a[min(len(a)-1,max(0,i))]*(1-f)+a[min(len(a)-1,max(0,i+1))]*f; return float(g(ENV)),float(g(WID))
def blinks(t,s,q=2.7):
    b=0
    for a in np.arange(1.0+s,46,q): a+=.7*math.sin(a*5+s); b=max(b,1-abs(t-a)/.10)
    return ss(b*1.3)
def face(t,**k):
    o,wd=talk(t); n=max(0,o-.45)*.6
    p=dict(by=0,br=0,roll=.030*math.sin(t*1.7)+.02*math.sin(t*2.9+1),hx=4*math.sin(t*1.3),hy=5*math.sin(t*2.6)+8*n,yaw=.5*math.sin(t*.9+.4)+.35*math.sin(t*2.1),pit=.3*math.sin(t*1.6)+.5*n,brow=-5*n+2.5*math.sin(t*1.1),o=min(1.42,.10+1.45*o**.8),wd=wd-.35,bl=blinks(t,0)); p.update({a:(p[a]+b if a not in('o','bl') else max(p[a],b)) for a,b in k.items()}); return p
def catp(t,**k):
    c=dict(x=0,by=0,sq=.008*math.sin(t*2.8),roll=.03*math.sin(t*1.4+2)+.03*math.sin(t*.7),hx=4*math.sin(t*1.2+1),hy=3*math.sin(t*2.3),yaw=.5*math.sin(t*.8)+.2*math.sin(t*2),pit=.2*math.sin(t*1.7),e1=.55*max(0,math.sin(t*2.7))**14,e2=-.5*max(0,math.sin(t*2.1+1))**16,bl=blinks(t,.9,3.1),L=None,R=None); c.update({a:(b if a in 'LR' else c[a]+b if a!='bl' else max(c[a],b)) for a,b in k.items()}); return c
# gerak tangan kucing: (kuat, pangkal, tapak)
LU=lambda e,w=0:(e,(735,860),(655+w,715-abs(w)*.3)); RU=lambda e,w=0:(e,(1185,880),(1262+w,735-abs(w)*.3)); LP=lambda e,w=0:(e,(725,935),(560+w,890+w*.5)); RP=lambda e,w=0:(e,(1195,950),(1362+w,905+w*.5)); LE=lambda e,k=0:(e,(815,760),(893-k*8,590+k*75)); RE=lambda e,k=0:(e,(1140,790),(1052+k*8,622+k*75))
def put_cat(b,X,Y,c,light=1.):            # X,Y = koordinat gambar bagi setiap piksel skrin
    cl=lambda q: q if light==1 else np.concatenate([q[...,:3]*light,q[...,3:]],2)
    m=samp(KUC,*cat_map(X.copy(),Y.copy(),c)); front=[]
    b=over(b,cl(m))
    for T_,k,A0,P0,SH_ in ((KL,c['L'],(812,992),(850,1150),(812,930)),(KR,c['R'],(1098,1022),(1000,1150),(1095,945))):
        x=X-c['x']; y=1172+(Y-c['by']-1172)/(1-c['sq'])
        if k is None or k[0]<=.01: b=over(b,cl(samp(T_,x,y))); continue
        e,B1,P1=k; B1,P1=np.array(B1,float),np.array(P1,float); v0=np.array(P0,float)-A0; v1=P1-B1; a1=math.atan2(v1[1],v1[0])-math.atan2(v0[1],v0[0]); a1=(a1+pi)%(2*pi)-pi
        if A0[0]<950 and a1<-.6: a1+=2*pi
        if A0[0]>950 and a1>.6: a1-=2*pi
        a=a1*e; s_=1+(np.hypot(*v1)/np.hypot(*v0)-1)*e; B=np.array(A0)*(1-e)+B1*e+np.array([0,0]); S0=np.array(SH_,float); d=B-S0; L2=max(d@d,1); q=np.clip(((x-S0[0])*d[0]+(y-S0[1])*d[1])/L2,0,1); ds=np.hypot(x-S0[0]-q*d[0],y-S0[1]-q*d[1]); ra=64-10*q; al=np.clip((ra-ds)*min(1,e*4)+.5,0,1)*(1 if np.hypot(*d)>70 else 0); shd=20+16*np.clip(ds/ra,0,1)**4+5*np.sin(q*9+x*.03); col=np.stack([shd*.80,shd*.86,shd*1.05],2)*light
        b=b*(1-al[...,None])+col*al[...,None]; lx,ly=rot(x,y,B[0],B[1],a,0,0,s_); b=over(b,cl(samp(T_,lx-B[0]+A0[0],ly-B[1]+A0[1])))
    return b
def cshadow(b,sx,sy,w,k):
    g=np.exp(-(((xx-sx)/w)**2+((yy-sy)/(w*.16))**2)**1.2); return b*(1-k*g[...,None])
def load(n,f):
    p=f'{TD}/{n}/{f:05d}.png'; i=cv2.imread(p,-1) if os.path.exists(p) else None
    if i is None: return None
    i=cv2.resize(i,(PW,PH),interpolation=cv2.INTER_CUBIC if i.shape[1]<PW else cv2.INTER_AREA).astype(np.float32)
    if i.shape[2]==4: i=np.clip(i,0,255); i[...,:3]*=i[...,3:]/255
    return i
def seq_bg(sh,f): return load('bg',f)
REP={}                                     # reaksi kucing pada setiap senaman
def body_shot(sh,t,fr):
    n=sh['n']; u=t-sh['a']/FPS; J=json.load(open(f'{TD}/fg/{fr:05d}.json')) if os.path.exists(f'{TD}/fg/{fr:05d}.json') else None
    if n=='cmp': b=split(t)
    else: b=seq_bg(sh,fr); b=np.zeros((PH,PW,3),np.float32) if b is None else b[...,:3]; b=cv2.GaussianBlur(b,(0,0),1.2*SK)*1.06
    fg=load('fg',fr)
    if J is None or fg is None: return b
    if n=='stand' and u<.80:                   # hujung lantai 3D nampak dari jauh: sambung lantai dgn gradien gelap
        y0=int((max(q[1] for q in J['feet'][:2])+34)*SK); w=1-ss((u-.55)/.22); row=cv2.GaussianBlur(b[y0-3:y0+3].mean(0,keepdims=True).astype(np.float32),(0,0),60*SK); yy_=np.arange(PH-y0)[:,None,None]/SK
        fill=row*(.38+.62*np.exp(-yy_/300)); m=w*np.clip(yy_/70,0,1); b=b.copy(); b[y0:]=b[y0:]*(1-m)+fill*m
    if n=='stand' and u<=1.06:                 # kucing belum masuk: buang badannya dari render
        fg=fg.copy(); fg[:,max(0,int((J['cat'][0]-.36*J['cat'][2])*SK)):]=0; J=dict(J,feet=J['feet'][:2])
    nx,ny,sc=J['neck']; kx,ky,ks=J['cat']; ks*=.64 if n!='cmp' else 1.
    for q in J['feet']: b=cshadow(b,q[0],q[1]-3,q[2]*.12,.62)
    if n!='cmp':
        for q in (J['feet'][:2],J['feet'][2:]):
            if q: b=cshadow(b,(q[0][0]+q[1][0])/2,max(q[0][1],q[1][1])-8,q[0][2]*(.36 if q is not J['feet'] else .3),.34)
        for q in J['base']: b=cshadow(b,q[0],q[1]-4,q[2]*(.58 if n=='run' else .42 if n=='bench' else .13),.55)
    fg[...,:3]=np.clip(fg[...,:3]*1.12+fg[...,3:]*.014,0,255); b=over(b,fg)
    per=dict(curl=.75,press=1.45,lunge=1.35,squat=1.75,bench=1.4).get(n,1); g=.5-.5*math.cos(2*pi*u/per); st=dict(curl=.3,press=.35,lunge=.3,squat=.55,bench=.4,run=.2).get(n,0)
    p=face(t,brow=6*st*g); c=catp(t)
    if n=='stand': p['yaw']+=1.0*ss((u-1.35)/.2); p['brow']-=8*ss((u-1.3)/.15); c['yaw']-=.6*ss((u-1.5)/.2)
    elif n=='point': p['brow']-=6*bump(t,42,.5)
    elif n=='bench': c['bl']=max(c['bl'],.38)
    elif n in('curl','lunge','squat'): c['yaw']-=.45*max(0,math.sin(t*1.3)); c['roll']+=.05*math.sin(2*pi*u/per)
    elif n=='cmp': c['yaw']+=-1.0*ss((t-29.9)/.2)*ss((33.3-t)/.2)+1.0*ss((t-33.35)/.2)*ss((36.7-t)/.2); c['e1']+=.4*bump(t,30,.15); c['e2']-=.4*bump(t,33.5,.15)
    ao=lambda b,x,y,w,k: b*(1-k*np.exp(-(((xx-x)/w)**2+((yy-y)/(w*.42))**2))[...,None])
    def head(b,T_,mp,pose,x,y,m,rl,px,py):
        co_,si=math.cos(rl)/m,math.sin(rl)/m; X=xx-x; Y=yy-y; return over(b,samp(T_,*mp(px+co_*X+si*Y,py-si*X+co_*Y,pose)))
    def man(b): return head(ao(b,nx,ny+.055*sc,sc*.13,.5),KEP,person_map,p,nx,ny+.030*sc,sc*HM,J['roll'],452,640)
    def cat_(b): return head(ao(b,kx,ky+.07*ks,ks*.18,.5),KKC,cat_map,c,kx,ky+.045*ks,ks*HC,J['croll'],960,832)
    if n!='cmp': b=man(b)
    if n!='stand' or u>1.06: b=cat_(b)
    return b
# ---------- kamera babak gambar: pusat(x,y), zum
def cam_keys(K,t):
    for (a,p),(b,q) in zip(K,K[1:]):
        if a<=t<b: k=ss((t-a)/(b-a)) if b-a<.6 else (t-a)/(b-a); return np.array(p,float)*(1-k)+np.array(q,float)*k
    return np.array(K[-1][1] if t>=K[-1][0] else K[0][1],float)
def desk_shot(t,cam,p,c,bg=None,ha=None,desk=True,who='pc'):
    cx,cy,z=cam; hw=540/z; cx=min(max(cx,hw+6),1312-hw-6) if 2*hw<1296 else 656; X=cx+(xx-540)/z; Y=cy+(yy-960)/z
    if bg is None: pz=1+(z-1)*.86; b=samp(PLB,656+(cx-656)*.9+(xx-540)/pz,UP+cy*.94+20+(yy-960)/pz)
    else: s=1.10+.12*(z-.885); M=np.float32([[s,0,(540*(1-s)+(650-cx)*.2)*SK],[0,s,(960*(1-s)+(500-cy)*.12)*SK]]); b=cv2.GaussianBlur(cv2.warpAffine(bg[...,:3],M,(PW,PH),flags=1,borderMode=1),(0,0),4.2*SK)
    b=over(b,samp(PER,*person_map(X.copy(),Y.copy(),p))); ha=ha or dict(a=.018*math.sin(t*1.6)-.05*max(0,talk(t)[0]-.4),s=1+.03*talk(t)[0],y=5*math.sin(t*1.9+.8)-8*talk(t)[0]); hx,hy=rot(X,Y,-60,960,ha['a'],0,ha['y'],ha['s']); hd=samp(HAND,hx,hy); sh=cv2.GaussianBlur(np.roll(hd[...,3],(int(16*SK),int(14*SK)),(0,1)),(0,0),15*SK); b=over(b*(1-.4*sh[...,None]/255),hd)
    b=over(b,samp(DESK,X,Y)); return put_cat(b,X,Y,c)
BGC={}
def still(n,f):
    if (n,f) not in BGC: BGC[n,f]=load(n,f)
    return BGC[n,f]
def split(t):
    u=t-29.0; e=back((u-.05)/.45,1.2); L=still('bg',SPL[0]); R=still('bg',SPL[1]); out=np.zeros((PH,PW,3),np.float32)
    if L is None: L=np.full((PH,PW,3),40,np.float32)
    if R is None: R=np.full((PH,PW,3),55,np.float32)
    s=1.16+.05*u/9
    kl=1-.5*ss((t-33.2)/.3)+.5*ss((t-36.6)/.3); kr=.5+.5*ss((t-33.2)/.3)
    def pan(i,cx,k): M=np.float32([[s,0,(cx-540*s+12*math.sin(t*.7))*SK],[0,s,960*(1-s)*SK]]); return cv2.GaussianBlur(cv2.warpAffine(i[...,:3],M,(PW,PH),flags=1,borderMode=1),(0,0),2.2*SK)*k
    a,b=pan(L,270-900*(1-e),kl),pan(R,810+900*(1-e),kr); edge=540+(yy-960)*-.10; m=np.clip((edge-xx)*SK+.5,0,1)[...,None]; out=a*m+b*(1-m)
    ln=np.exp(-((xx-edge)/5)**2)[...,None]; gl=np.exp(-((xx-edge)/34)**2)[...,None]; out=out*(1-ln)+ln*np.array([190,240,255])+gl*np.array([10,95,140])*.8*min(1,e)
    # kucing di tengah menunjuk kiri / kanan
    v=u-.45
    if 0:
        pl=ss((t-29.9)/.2)*ss((33.3-t)/.2)+ss((t-36.8)/.2); pr=ss((t-33.35)/.2); w=.10*math.sin(t*10); c=catp(t,yaw=-1.0*ss((t-29.9)/.2)*ss((33.3-t)/.2)+1.0*ss((t-33.35)/.2)*ss((36.7-t)/.2),L=LP(pl,w*140),R=RP(pr,-w*140),sq=.18*math.exp(-max(0,v-.2)*7)*math.cos(v*17)); z=.72; X=955+(xx-540)/(z*pop); Y=1172+(yy-1905)/(z*pop); out=cshadow(out,540,1905,330,.6); out=put_cat(out,X,Y,c)
    return out
SPL=(150,560)
KP={'hook':[(2.4,(560,470,1.25)),(2.75,(650,560,.90)),(3.9,(650,545,.94)),(4.05,(560,470,1.12)),(4.8,(560,465,1.16)),(5,(900,450,1.5))],
    'priv':[(8.7,(900,600,1.6)),(9.0,(930,620,1.40)),(11.2,(935,610,1.50)),(11.4,(935,610,1.9))],
    'motiv':[(25.8,(470,440,1.55)),(26.1,(470,450,1.18)),(27.1,(475,445,1.24)),(27.35,(650,520,.89)),(28.8,(650,510,.94)),(29,(650,510,1.2))],
    'end':[(38,(650,520,1.15)),(38.35,(650,520,.89)),(40.8,(650,505,.95)),(41,(480,440,1.5))]}
def shake(t):
    s=0
    for a,k in ((2.75,16),(4.05,9),(1.15,9),(5.0,8),(17.0,9),(29.45,8),(38.3,8),(42.3,12)): s+=k*(math.sin((t-a)*62)*math.exp(-(t-a)*7) if t>=a else 0)
    return s
def draw(t,fr):
    sh=next((s for s in SH3 if s['a']<=fr<s['b']),None)
    if sh: return body_shot(sh,t,fr)
    if t<5: c=catp(t,yaw=-.6*bump(t,3.4,.5),R=RU(ss((t-4.0)/.2),22*math.sin(t*14))); return desk_shot(t,cam_keys(KP['hook'],t),face(t,brow=-5*bump(t,3.2,.5)),c,still('bg',52))
    if 8.6<t<11.5:      # kucing tutup mata: privasi
        e=ss((t-9.35)/.22)*ss((10.95-t)/.2); pk=ss((t-10.2)/.12)*ss((10.6-t)/.12); return desk_shot(t,cam_keys(KP['priv'],t),face(t),catp(t,L=LE(e),R=RE(e,pk),pit=.4*e,bl=.9*e*(1-pk)),still('bg',204))
    if t<29.01 and t>25: return desk_shot(t,cam_keys(KP['motiv'],t),face(t,brow=-6*bump(t,27.5,.5)),catp(t,L=LU(ss((t-27.4)/.2),22*math.sin(t*13)),R=RU(ss((t-27.4)/.2),22*math.sin(t*13+1)),hy=8*math.sin(t*9)*ss((t-27.4)/.2)),still('bg',616))
    if t<38: return split(t)
    return desk_shot(t,cam_keys(KP['end'],t),face(t),catp(t,yaw=-.4*bump(t,39.3,.5),L=LU(ss((t-39.6)/.2)*ss((40.7-t)/.2),20*math.sin(t*12))))
def finish(b,t):
    b=np.clip(b,0,255); hi=np.clip(b-172,0,None)*1.4; s=cv2.resize(hi,(PW//4,PH//4),interpolation=cv2.INTER_AREA); g=cv2.GaussianBlur(s,(0,0),4*SK)*.30+cv2.GaussianBlur(s,(0,0),17*SK)*.32; g=cv2.resize(g,(PW,PH)); b=255-(255-b)*(255-np.clip(g,0,255))/255
    v=1-.20*np.clip((((xx-540)/540)**2*.35+((yy-960)/960)**2*.65)-.25,0,1); b=b*v[...,None]
    y=shake(t); z=1.+.0008*abs(y)
    for a in (5.0,8.7,11.4,14.3,17.0,20.4,23.2,25.8,41.0): z+=.10*math.exp(-(t-a)*9) if a<=t<a+.8 else (.16*ss((t-a+.13)/.13) if a-.13<t<a else 0)
    if 41<=t: z+=.08+.12*ss((t-41)/3)
    if t>43.6: z+=.05*ss((t-43.6)/1.4)
    if abs(y)>.1 or z>1.001: b=cv2.warpAffine(b.astype(np.float32),np.float32([[z,0,(540*(1-z)+y*.5)*SK],[0,z,((960 if t<41 else 900)*(1-z)+y)*SK]]),(PW,PH),flags=1,borderMode=1)
    q=max([ss((t-a+.13)/.13) if a-.13<t<a else (1-ss((t-a)/.12) if a<=t<a+.12 else 0) for a in (5.0,11.4,17.0,20.4,23.2,29.0,38.0,41.0)]+[0])
    if q>.05: k=max(3,int(90*q*SK))|1; b=cv2.blur(b,(k,1)); b=cv2.blur(b,(k,1))        # whip-pan
    if t>44.3: b=b*(1-ss((t-44.3)/.65))
    return np.clip(b,0,255).astype(np.uint8)
if __name__=='__main__':
    for f in (ONLY or range(I,int(END45*FPS),N)):
        fn=f'{OUT}/{f:05d}.png'
        if os.path.exists(fn) and not ONLY: continue
        cv2.imwrite(fn,finish(draw(f/FPS,f),f/FPS),[cv2.IMWRITE_PNG_COMPRESSION,1]); print('F',f,flush=True)
    print('ALLDONE',flush=True)
