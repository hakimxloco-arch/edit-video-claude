"""Gabung lapisan gambar (hidupkan muka, kepala, tangan, kucing) + set/prop 3D -> frame 1080x1920.
studio.py <folder lapisan> <folder 3D> <keluar> <i> <n> [frame,..]"""
import cv2, sys, os, json, math, numpy as np
cv2.setNumThreads(1); SK=float(os.environ.get('SK',1)); D=os.path.dirname(os.path.abspath(__file__)); LD,TD,OUT,I,N=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]); ONLY=[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else None
os.makedirs(OUT,exist_ok=True); FPS=24; W,H=1080,1920; PW,PH=int(W*SK),int(H*SK); UP=700; pi=math.pi
TL=json.load(open(D+'/../audio/cgi_timeline.json')); LN={l['id']:l for l in TL['lines']}; ENV=np.array(TL['env']); WID=np.array(TL['wide']); A=lambda i:LN[i]['start']; Z=lambda i:LN[i]['end']; cut=lambda a,b:(Z(a)+A(b))/2
C=dict(vs=cut('a0','m0'),gym=cut('m0','a1'),home=cut('a1','m1a'),gold=cut('m1b','a5'),win=cut('a5','m5'),show=cut('m5','m6')); MID=LN['a1']['mid']; BOOM=A('a5')+.80; END=TL['duration']; LAND=.42; HB=A('m1b')+1.55
ss=lambda x:(lambda q:q*q*(3-2*q))(min(1,max(0,x))); sv=lambda x:(lambda q:q*q*(3-2*q))(np.clip(x,0,1))
def back(x,c=1.7): x=min(1,max(0,x)); return 1+(c+1)*(x-1)**3+c*(x-1)**2
bump=lambda t,a,d: math.exp(-((t-a)/d)**2)
kick=lambda t,a,f=11,k=6: 0 if t<a else math.sin((t-a)*f)*math.exp(-(t-a)*k)
def tex(n,al=True):
    i=cv2.imread(f'{LD}/{n}.png',-1).astype(np.float32)
    if al: i[...,:3]*=i[...,3:]/255
    return i
PER,HAND,CAT,DESK=[tex(n) for n in ('person','hand','cat','desk')]; PLATE=tex('plate',False); PLB=cv2.GaussianBlur(PLATE,(0,0),2.2)
yy,xx=np.mgrid[0:PH,0:PW].astype(np.float32); yy=(yy+.5)/SK; xx=(xx+.5)/SK
# ---------- muka
f_=lambda pts:(np.array([p[0] for p in pts],np.float32),np.array([p[1] for p in pts],np.float32))
EYES=dict(p=[(f_([(392,268),(405,262),(425,259),(445,262),(462,270),(474,282),(478,290)]),f_([(392,268),(410,279),(430,287),(455,291),(478,290)]),34),
             (f_([(566,311),(580,305),(600,300),(618,303),(632,313),(643,328)]),f_([(566,311),(580,322),(600,331),(620,333),(635,332),(643,328)]),34)],
         c=[(f_([(858,572),(868,558),(882,552),(900,555),(915,567),(923,584),(926,600)]),f_([(858,572),(865,589),(880,603),(898,610),(912,610),(926,600)]),40),
            (f_([(1015,628),(1021,611),(1032,598),(1050,590),(1066,591),(1080,599),(1086,612)]),f_([(1015,628),(1030,638),(1050,643),(1066,639),(1078,628),(1086,612)]),40)])
def lids(x,y,E,b):            # b: 0 buka, 1 tutup ; kulit atas kelopak ditarik turun
    if b<=.01: return y
    for (ux,uy),(lx,ly),m in E:
        s=(x>ux[0])&(x<ux[-1])&(y>uy.min()-m-2)&(y<ly.max()+8)
        if not s.any(): continue
        X,Y=x[s],y[s]; u=np.interp(X,ux,uy)-2; l=np.interp(X,lx,ly)+1; e=u+b*(l-u); top=u-m; q=np.where(Y<=top,Y,np.where(Y<e,top+(Y-top)*(u-top)/(e-top),Y)); y[s]=q
    return y
MU=f_([(405,434),(420,437),(440,439),(460,443),(480,450),(500,454),(520,460),(540,465),(552,469)]); ML=f_([(405,434),(415,445),(430,457),(445,468),(460,477),(480,483),(500,484),(520,481),(538,477),(552,469)]); MO=f_([(405,436),(420,482),(440,507),(470,520),(495,522),(520,510),(540,487),(552,471)])
def mouth(x,y,o,wd):          # o: 0 tutup, 1 asal, >1 lebih luas ; gigi kekal pada tengkorak
    cx=479; g=.09*wd-.05*(1-min(o,1)); r=np.exp(-((x-cx)/95)**2-((y-470)/60)**2); x=x-(x-cx)*g*r
    s=(x>405)&(x<552)&(y>425)&(y<640)
    if not s.any(): return x,y
    X,Y=x[s],y[s]; u=np.interp(X,*MU); l=np.interp(X,*ML); lo=np.maximum(np.interp(X,*MO),l+1); h=l-u; e=u+h*o; d=h-h*o; end=lo+ (118-(X-480)**2*.004).clip(20)
    inner=np.where(o<=1,Y,u+(Y-u)/max(o,1)); lip=Y+d; k=np.clip((Y-(lo-d))/np.maximum(end-(lo-d),1),0,1); chin=Y+d*(1-k)
    y[s]=np.where(Y<u,Y,np.where(Y<e,inner,np.where(Y<lo-d,lip,np.where(Y<end,chin,Y)))); return x,y
def brows(x,y,a): return y+a*(np.exp(-((x-455)/75)**2-((y-212)/34)**2)+np.exp(-((x-625)/65)**2-((y-248)/36)**2))
def rot(x,y,px,py,a,dx=0,dy=0,s=1): c,n=math.cos(a)/s,math.sin(a)/s; X,Y=x-px-dx,y-py-dy; return px+c*X+n*Y, py-n*X+c*Y
def person_map(x,y,p):
    y=y-p['by']; k=sv((y-480)/500); y=y+p['br']*6*np.exp(-((y-640)/170)**2)
    d=np.sqrt(((x-480)/330)**2+((y-300)/400)**2); w=1-sv((d-.72)/.45); hx,hy=rot(x,y,440,640,p['roll'],p['hx'],p['hy'])
    dep=np.sqrt(np.clip(1-((x-490)/260)**2-((y-330)/360)**2,0,1))+.35*np.exp(-((x-505)/55)**2-((y-370)/55)**2)
    hx=hx-p['yaw']*30*dep; hy=hy-p['pit']*26*(dep-.45); x=x+(hx-x)*w; y=y+(hy-y)*w
    y=brows(x,y,p['brow']); x,y=mouth(x,y,p['o'],p['wd']); y=lids(x,y,EYES['p'],p['bl']); return x,y
def cat_map(x,y,p):
    x=x-p['x']; sq=p['sq']; bx=960; y0=1172; x=bx+(x-bx)/(1+sq*.6); y=y0+(y-p['by']-y0)/(1-sq)
    w=1-sv((y-745)/120); hx,hy=rot(x,y,955,800,p['roll'],p['hx'],p['hy']); dep=np.sqrt(np.clip(1-((x-965)/215)**2-((y-600)/200)**2,0,1))+.25*np.exp(-((x-958)/50)**2-((y-665)/45)**2)
    hx=hx-p['yaw']*26*dep; hy=hy-p['pit']*24*(dep-.4); x=x+(hx-x)*w; y=y+(hy-y)*w
    for ex,ey,tx,ty,s in ((880,395,835,330,p['e1']),(1130,455,1190,420,p['e2'])):    # telinga
        if abs(s)>.001: q=sv(((x-ex)*(tx-ex)+(y-ey)*(ty-ey))/((tx-ex)**2+(ty-ey)**2)/1.0)*np.exp(-(((x-tx)/95)**2+((y-ty)/95)**2)); x=x+s*q*30*(ty-ey)/70; y=y-s*q*30*(tx-ex)/70
    y=lids(x,y,EYES['c'],p['bl']); return x,y
def samp(t,x,y): return cv2.remap(t,x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC if SK>.9 else cv2.INTER_AREA,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0))
def over(b,t,op=1): a=np.clip(t[...,3:]*(op/255),0,1); return b*(1-a)+np.clip(t[...,:3],0,None)*op
# ---------- arahan lakonan
def talk(t):
    k=t*FPS; i=int(k); f=k-i; g=lambda a:a[min(len(a)-1,max(0,i))]*(1-f)+a[min(len(a)-1,max(0,i+1))]*f; return g(ENV),g(WID)
def blinks(t,s,q=2.7):
    b=0
    for a in np.arange(1.1+s,32,q): a+=.7*math.sin(a*5+s); b=max(b,1-abs(t-a)/.10)
    return ss(b*1.3)
STR=[(1.25,.8),(3.3,1),(4.25,.8),(5.35,.9),(8.6,.8),(10.6,.8),(11.75,.9),(12.95,.9),(14.2,1),(15.4,1),(16.9,.8),(19.15,1),(20.2,1),(21.45,1.2),(22.4,.9),(25.15,1),(27.3,.9)]     # tekanan kata -> angguk + tangan
def act(t):
    o,wd=talk(t); n=sum(s*(bump(t,a,.13)-.35*bump(t,a+.25,.12)) for a,s in STR); shake=math.sin((t-BOOM-.45)*9)*ss((t-BOOM-.4)/.2)*ss((21.0-t)/.3); shock=ss((t-BOOM)/.06)*ss((BOOM+.55-t)/.25)
    see=ss((t-A('a5')+.1)/.2)*ss((BOOM-t)/.1); lv=ss((t-4.2)/.15)*ss((5.1-t)/.2); happy=ss((t-A('m5'))/.2)
    p=dict(by=0,br=math.sin(t*2.1),roll=.030*math.sin(t*1.25)+.022*math.sin(t*2.3+1)+.030*n+.03*lv-.03*see,hx=5*math.sin(t*1.1),hy=3*math.sin(t*1.9)+11*n-10*shock+5*kick(t,LAND+.05)+14*kick(t,4.42,16,9),yaw=.55*math.sin(t*.83+.4)+.35*math.sin(t*1.7)+.95*shake-.5*see,pit=.45*n+.25*math.sin(t*1.45)-.6*shock+.35*see-.8*lv,
        brow=-9*lv+(-7*shock)+5*see-5*n+2.5*math.sin(t*.9)-4*ss((t-2.6)/.3)*ss((4-t)/.3),o=min(1.42,.10+1.45*o**.8),wd=wd-.35,bl=max(blinks(t,0),.55*see*0,.16*(1-shock)*0))
    if shock>.1: p['o']=max(p['o'],.95*shock); p['bl']*=1-shock
    if t>28.75: q=ss((t-28.75)/.2); p['o']=max(p['o'],.72*q); p['wd']=max(p['wd'],.45*q)
    if t<LAND+.1: p['by']=980*(1-back((t-.06)/.42,1.4))
    hp=n*.5+kick(t,LAND+.12,13,5)*.9+ (.5*math.sin((t-29)*13)*ss((t-28.8)/.2)*ss((30-t)/.4))
    ha=dict(a=.018*math.sin(t*1.6)-.10*hp-.07*(1-ss((t-.5)/.3)),s=1+.05*hp+.10*bump(t,21.5,.3)+.06*happy*bump(t,29.2,.6),y=-14*hp+5*math.sin(t*1.9+.8),by=p['by'])
    # kucing
    v=t-LAND; look=.5*math.sin(t*.7); cl=ss((t-5.42)/.15)*ss((6.2-t)/.2)
    c=dict(x=0,by=0,sq=0,roll=.022*math.sin(t*1.4+2)+.05*math.sin(t*.6)+.05*bump(t,2.9,.45)-.06*bump(t,13.2,.5),hx=4*math.sin(t*1.2+1),hy=2.5*math.sin(t*2.2)+18*kick(t,5.62,16,9)-12*shock+ (10*math.sin((t-21.5)*8)*ss((t-21.4)/.2)*ss((23.1-t)/.3)),yaw=-.8*bump(t,1.9,.6)+look-.9*see-.6*bump(t,8.7,.5)+.5*math.sin(t*1.9)*.4,pit=.25*math.sin(t*1.7)-.7*cl+.4*see-.6*shock,
        e1=.55*max(0,math.sin(t*2.7))**14+.5*kick(t,1.8,20,5)-.6*shock,e2=-.5*max(0,math.sin(t*2.1+1))**16-.5*kick(t,3.2,20,5)+.6*shock,bl=max(blinks(t,.9,3.3),.42*ss((t-15.0)/.3)*ss((16.4-t)/.2),.0)*(1-shock))
    if t<LAND: c['by']=-1500*(1-(t/LAND)**2); c['sq']=-.10
    else: c['sq']=.20*math.exp(-v*7)*math.cos(v*17)+.006*math.sin(t*2.6)
    if t>28.9: c['bl']=max(c['bl'],ss((t-28.95)/.15)*ss((29.7-t)/.15))
    return p,ha,c
# ---------- kamera: pusat (x,y gambar), zum
TWO=lambda y=620,z=.885,x=650:(x,y,z)
KC=[(0,(650,700,1.0)),(.42,(650,690,.93)),(2.05,TWO(610)),(2.20,TWO(605)),(2.50,TWO(520,.90,640)),(3.72,TWO(505,.92,635)),
    (3.98,(480,420,1.17)),(5.05,(478,405,1.21)),(5.32,(915,520,1.38)),(6.05,(918,512,1.42)),(6.35,TWO(470,.885)),(7.9,TWO(465,.90)),
    (10.0,TWO(520,.885)),(12.35,TWO(510,.92)),(12.47,(475,470,1.20)),(13.6,(470,455,1.26)),(13.75,TWO(500,.885)),(14.80,TWO(495,.905)),(15.02,(930,600,1.44)),(16.5,(930,590,1.50)),
    (18.55,TWO(600,.885)),(19.5,TWO(620,.93)),(19.62,TWO(560,.885)),(20.95,TWO(545,.905)),(21.06,(470,440,1.19)),(22.1,(480,430,1.24)),(22.32,(920,560,1.40)),(23.1,(920,555,1.45)),
    (23.35,TWO(790,.90)),(24.4,TWO(770,.885)),(30.4,TWO(735,.93))]
def camera(t):
    for (a,p),(b,q) in zip(KC,KC[1:]):
        if a<=t<b:
            k=(t-a)/(b-a); k=ss(k) if b-a<.5 else (k if b-a>1 else ss(k)); c=np.array(p)*(1-k)+np.array(q)*k; break
    else: c=np.array(KC[-1][1],float)
    sh=9*kick(t,LAND,60,7)+12*kick(t,BOOM,63,5)+5*kick(t,A('a5')+.02,60,8)+4*kick(t,24.45,60,8); z=c[2]; x,y=c[0]+3*math.sin(t*.9),c[1]+sh/z
    hw=W/2/z; x=min(max(x,hw+6),1312-hw-6) if 2*hw<1296 else 656; return x,y,z
def layer3(n,f,x=0,y=0,s=1.,ox=540,oy=960,al=True):
    p=f'{TD}/{n}/{f:05d}.png'; i=cv2.imread(p,-1) if os.path.exists(p) else None
    if i is None: return None
    i=i.astype(np.float32)
    if al and i.shape[2]==4: i[...,:3]*=i[...,3:]/255
    k=i.shape[1]/W; M=np.array([[s/k*SK,0,(ox-ox*s+x)*SK],[0,s/k*SK,(oy-oy*s+y)*SK]],np.float32); return cv2.warpAffine(i,M,(PW,PH),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT if al else cv2.BORDER_REPLICATE)
MINI={}
def mini(k,t,px,py,a,s,sx,sy):          # sprite rumah/gym: titik tapak -> skrin
    f=k*48+int((t*13)%48)
    if f not in MINI and not os.path.exists(f'{TD}/mini/{f:05d}.png'): return np.zeros((PH,PW,4),np.float32)
    if f not in MINI: i=cv2.imread(f'{TD}/mini/{f:05d}.png',-1).astype(np.float32); i[...,:3]*=i[...,3:]/255; MINI[f]=i
    i=MINI[f]; bx,by=300,490; c,n=math.cos(a)*s*SK,math.sin(a)*s*SK; M=np.array([[c*sx,-n*sy,px*SK-c*sx*bx+n*sy*by],[n*sx,c*sy,py*SK-n*sx*bx-c*sy*by]],np.float32); return cv2.warpAffine(i,M,(PW,PH),flags=cv2.INTER_AREA)
def head_pt(p,x,y,cat=False):           # titik cap ikut gerakan kepala (songsang kepada peta)
    px,py=(955,800) if cat else (440,640); a=p['roll']; c,n=math.cos(a),math.sin(a); X,Y=x-px,y-py; return px+p['hx']+c*X-n*Y, py+p['hy']+n*X+c*Y+p['by']
def shadow(b,al,dy,s,k): a=cv2.GaussianBlur(cv2.warpAffine(al,np.float32([[1,0,0],[0,.35,dy]]),(PW,PH)),(0,0),s*SK)[...,None]; return b*(1-k*a/255)
def draw(t,fr):
    cx,cy,z=camera(t); X=cx+(xx-540)/z; Y=cy+(yy-960)/z; p,ha,c=act(t); bg3=None; chars=1.; rise=0
    if C['gym']<=t<C['home']:
        bg3='gym'; u=t-9.55; rise=1500*(1-back(u/.45,1.1)) if u<.45 else 0
        if t>=9.55: p['by']+=rise*.75; ha['by']=p['by']; c['by']+=rise*.75*(1 if t<9.55+.45 else 0)
        else: chars=0
    elif C['home']<=t<C['gold']: bg3='home'; chars=1 if t<HB else 0
    if bg3:
        q=1.06+.10*(z-.885); b=layer3(bg3,fr,(650-cx)*.18 if chars else 0,(500-cy)*.10 if chars else 0,q if chars else 1.0,al=False)
        if b is None: b=np.zeros((PH,PW,3),np.float32)
        b=b[...,:3]
        if chars: k=ss((t-9.5)/.35) if bg3=='gym' else 1; b=cv2.GaussianBlur(b,(0,0),(.4+3.4*k)*SK)*(1-.12*k)
    else:
        pz=1+(z-1)*.86; bx=656+(cx-656)*.90; by_=cy*.94+20; b=samp(PLB,bx+(xx-540)/pz,UP+by_+(yy-960)/pz)
        if t<LAND: b=b*(.55+.45*ss(t/LAND))
    tx=layer3('text',fr,(650-cx)*.05,0,1+.05*(z-.885))
    if tx is not None:
        ga=cv2.GaussianBlur(tx[...,3],(0,0),16*SK); b=b*(1-.55*np.clip(ga*1.3/255,0,1))[...,None]; b=over(b,tx)
    if chars:
        b=over(b,samp(PER,*person_map(X.copy(),Y.copy(),p)))
        hx,hy=rot(X,Y-ha['by'],-60,960,ha['a'],0,ha['y'],ha['s']); hd=samp(HAND,hx,hy); sh=cv2.GaussianBlur(np.roll(hd[...,3],(int(16*SK),int(14*SK)),(0,1)),(0,0),15*SK); b=b*(1-.40*sh[...,None]/255); b=over(b,hd)
        dy=rise*1.0 if bg3=='gym' else 0; b=over(b,samp(DESK,X,Y-dy))
        cm=samp(CAT,*cat_map(X.copy(),Y.copy(),c))
        if t<1.2: b=shadow(b,cm[...,3],.65*(1172-cy)*z*SK+960*.65*SK,16,.5*ss(t/LAND))
        b=over(b,cm)
        for k,a0,pt,ct,q0 in ((0,4.12,(548,20),False,.13),(1,5.32,(1000,396),True,.10)):
            if a0<=t<C['gym']:
                e=min(1,(t-a0)/.30); hx_,hy_=head_pt(c if ct else p,*pt,ct); hy_-=900*(1-e*e); w=t-a0-.30; q=.22*math.exp(-w*8)*math.cos(w*20) if w>0 else -.08; out=ss((t-C['gym']+.22)/.2); s=.60*z/1.0*(1-out)
                if s>.02: b=over(b,mini(k,t,540+(hx_-cx)*z,960+(hy_+6-cy)*z,(c if ct else p)['roll']+q0+.05*math.sin(t*3+k),s,1+q*.6,1-q))
    pr=layer3('prop',fr)
    if pr is not None:
        if t>C['show'] or C['gold']<t<BOOM: a=pr[...,3]; sh=cv2.GaussianBlur(np.roll(a,int(26*SK),0),(0,0),18*SK)[...,None]; g=ss((t-C['show']-.4)/.3) if t>C['show'] else ss((t-C['gold']-.15)/.2); b=b*(1-.6*g*sh/255); rf=cv2.flip(pr,0) 
        b=over(b,pr)
    # denyar cahaya
    fl=.55*math.exp(-(t-LAND)*16)*(t>=LAND)+.75*math.exp(-(t-BOOM)*13)*(t>=BOOM)+.22*math.exp(-(t-C['win'])*14)*(t>=C['win']); return b+fl*np.array([150,215,255],np.float32) if fl>.01 else b
def finish(b):
    b=np.clip(b,0,255); hi=np.clip(b-168,0,None)*1.5; s=cv2.resize(hi,(PW//4,PH//4),interpolation=cv2.INTER_AREA); g=cv2.GaussianBlur(s,(0,0),4*SK)*.35+cv2.GaussianBlur(s,(0,0),17*SK)*.35; g=cv2.resize(g,(PW,PH)); b=255-(255-b)*(255-np.clip(g,0,255))/255
    v=1-.20*np.clip((((xx-540)/540)**2*.35+((yy-960)/960)**2*.65)-.25,0,1); return np.clip(b*v[...,None],0,255).astype(np.uint8)
F=int(END*FPS)
for f in (ONLY or range(I,F,N)):
    fn=f'{OUT}/{f:05d}.png'
    if os.path.exists(fn) and not ONLY: continue
    t=f/FPS; a,b=camera(t-.01),camera(t+.01); sp=(abs(a[0]-b[0])+abs(a[1]-b[1])+500*abs(a[2]-b[2])); n=9 if sp>9 or t<LAND+.1 or 9.5<t<9.95 else 1
    q=sum(draw(max(0,t+((k+.5)/n-.5)/FPS*.5),f) for k in range(n))/n if n>1 else draw(t,f)
    cv2.imwrite(fn,finish(q),[cv2.IMWRITE_PNG_COMPRESSION,1]); print('F',f,flush=True)
print('ALLDONE',flush=True)
