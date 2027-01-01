#!/usr/bin/env python3
"""Stickman sado gym sambil dengar lagu comel, muka serius.
Guna: python3 gym_stickman.py AUDIO OUT.mp4   |   --still SAAT OUT.png
Perlu: pycairo, ffmpeg, font "Patrick Hand"."""
import cairo, math, random, subprocess, sys, tempfile, os
from multiprocessing import Pool
W, H, FPS, DUR = 1080, 1920, 30, 20.0
T0, BP = 0.355, 0.4877                       # beat pertama & tempoh satu beat
RED=(1,.36,.38); ORG=(1,.62,.25); YEL=(1,.84,.27); GRN=(.3,.82,.55); BLU=(.27,.56,1); PUR=(.58,.4,.95)
RAIN=(RED,ORG,YEL,GRN,BLU,PUR)
THEME=[((.36,.84,.84),(.72,.95,.86),(1,.78,.36)),((1,.66,.36),(1,.88,.5),(.55,.42,.9)),   # dinding atas, bawah, lantai
       ((.38,.66,1),(.68,.9,1),(.36,.8,.56)),((.66,.5,.98),(1,.72,.86),(.25,.74,.8))]
def mix(a,b,f): return tuple(x+(y-x)*f for x,y in zip(a,b))
def B(n): return T0 + BP*n
INK=(.1,.1,.12); PAPER=(.965,.95,.915); SKIN=(1,1,.985); PINK=(1,.45,.68); LP=(1,.83,.9)
GREY=(.84,.83,.8); SH=(.2,.21,.27); LILAC=(.76,.66,.98); SKY=(.55,.82,.98)
def beat(t): return (t-T0)/BP
def pulse(t): return math.exp(-5*(beat(t)%1))
def ss(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def rep(t, per=2):                            # 0 bawah, 1 atas; sampai atas tepat pada beat
    p=(beat(t)/per)%1
    return 1-ss(p/.5) if p<.5 else ss((p-.5)/.45)
def pop(t,t0,d=.25):
    x=(t-t0)/d
    return 0 if x<=0 else 1 if x>=1 else 1+2.7*(x-1)**3+1.7*(x-1)**2
class G:
    def __init__(s,c,t): s.c=c; s.t=t; s.r=random.Random(int(t*8)); s.lw=9
    def j(s,p,a=1.6): return (p[0]+s.r.uniform(-a,a),p[1]+s.r.uniform(-a,a))
    def paint(s,fill=None,stroke=INK,lw=None):
        c=s.c
        if fill: c.set_source_rgb(*fill); c.fill_preserve()
        if stroke: c.set_source_rgb(*stroke); c.set_line_width(lw or s.lw); c.stroke()
        c.new_path()
    def line(s,pts,col=INK,lw=None):
        for i,p in enumerate(pts): (s.c.line_to if i else s.c.move_to)(*s.j(p,1))
        s.paint(None,col,lw)
    def poly(s,pts,fill,stroke=INK,lw=None):
        for i,p in enumerate(pts): (s.c.line_to if i else s.c.move_to)(*s.j(p,1))
        s.c.close_path(); s.paint(fill,stroke,lw)
    def circ(s,x,y,r,fill=None,stroke=INK,lw=None,ry=None):
        x,y=s.j((x,y),1); c=s.c; c.save(); c.translate(x,y); c.scale(1,(ry or r)/r)
        c.new_path(); c.arc(0,0,r,0,7); c.restore(); s.paint(fill,stroke,lw)
    def rr(s,x,y,w,h,r,fill,stroke=INK,lw=None):
        c=s.c; c.new_path(); c.arc(x+w-r,y+r,r,-math.pi/2,0); c.arc(x+w-r,y+h-r,r,0,math.pi/2)
        c.arc(x+r,y+h-r,r,math.pi/2,math.pi); c.arc(x+r,y+r,r,math.pi,1.5*math.pi); c.close_path(); s.paint(fill,stroke,lw)
    def text(s,x,y,tx,size,col=INK,halo=None):
        c=s.c; c.select_font_face("Patrick Hand"); c.set_font_size(size); e=c.text_extents(tx)
        c.move_to(x-e.width/2-e.x_bearing,y); c.text_path(tx)
        if halo: c.set_source_rgb(*halo); c.set_line_width(size*.22); c.stroke_preserve()
        c.set_source_rgb(*col); c.fill()
    def heart(s,x,y,r,col=PINK,rot=0,stroke=INK):
        c=s.c; c.save(); c.translate(x,y); c.rotate(rot); c.scale(r,r); c.new_path(); c.move_to(0,.9)
        c.curve_to(-1.5,-.1,-.9,-1.15,0,-.42); c.curve_to(.9,-1.15,1.5,-.1,0,.9); c.close_path(); c.restore()
        s.paint(col,stroke,max(3,r*.14))
    def note(s,x,y,r,col=INK):
        s.circ(x,y,r*.42,col,None); s.circ(x+r,y-r*.15,r*.42,col,None)
        s.line([(x+r*.36,y),(x+r*.36,y-r*1.5),(x+r*1.36,y-r*1.7),(x+r*1.36,y-r*.15)],col,r*.2)
    def limb(s,a,b,wa,bulge,wb,side=1,at=.45):  # otot: satu sisi lebih timbul
        dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1; ux,uy=dx/L,dy/L; nx,ny=-uy*side,ux*side
        P=lambda f,w:(a[0]+dx*f+nx*w,a[1]+dy*f+ny*w); c=s.c; ang=math.atan2(ny,nx)
        c.new_path(); c.move_to(*P(0,wa)); c.curve_to(*P(at-.2,bulge*1.15),*P(at+.2,bulge*1.15),*P(1,wb))
        c.line_to(*P(1,-wb)); m=wa+(bulge-wa)*.35
        c.curve_to(*P(at+.2,-m),*P(at-.2,-m),*P(0,-wa)); c.close_path(); s.paint(SKIN)
def ik(a,b,l1,l2,side):
    dx,dy=b[0]-a[0],b[1]-a[1]; d=min(math.hypot(dx,dy),l1+l2-.5); d=max(d,abs(l1-l2)+.5,1)
    A=math.acos(max(-1,min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))); q=math.atan2(dy,dx)+side*A
    return a[0]+l1*math.cos(q),a[1]+l1*math.sin(q)
def head(g,x,y,r,t,look=(0,0),strain=0,sweat=True,cute=True):
    k=r/95; lw=g.lw*max(1,k*.75); c=g.c
    g.circ(x,y,r,SKIN,lw=lw)
    c.new_path(); c.arc(x,y,r*1.13,math.pi*1.06,math.pi*1.94); g.paint(None,INK,lw*2.5)
    c.new_path(); c.arc(x,y,r*1.13,math.pi*1.06,math.pi*1.94); g.paint(None,PINK,lw*1.3)
    for sx in(-1,1):
        q=1+.13*pulse(t)
        g.rr(x+sx*r*1.06-r*.2*q,y-r*.36*q,r*.4*q,r*.76*q,r*.19,PINK,lw=lw)
        if cute: g.heart(x+sx*r*1.06,y+r*.02,r*.13,(1,1,1),stroke=None)
        # mata separuh tertutup + kening berat
        ex=x+sx*r*.36; ey=y-r*.02
        open_=.0 if (t%2.7)<.1 else 1
        if open_:
            c.save(); c.rectangle(ex-r*.3,ey-r*.03,r*.6,r*.4); c.clip()
            g.circ(ex,ey+r*.04,r*.17,(1,1,1),lw=lw*.7); g.circ(ex+look[0]*r*.08,ey+r*.06+look[1]*r*.05,r*.08,INK,None); c.restore()
        g.line([(ex-r*.2,ey-r*.02),(ex+r*.2,ey-r*.02)],lw=lw*.8)
        g.line([(x+sx*r*.13,y-r*.13+strain*4*k),(x+sx*r*.62,y-r*.31)],lw=lw*1.75)
    for d in(-.05,.05): g.line([(x+d*r,y-r*.3),(x+d*r,y-r*.17)],lw=lw*.5)
    g.line([(x-r*.24,y+r*.5),(x-r*.1,y+r*.47),(x+r*.12,y+r*.47),(x+r*.26,y+r*.51)],lw=lw)
    if sweat:
        for i,(sx,o) in enumerate(((-.6,0),(.66,.55))):
            f=(t*.55+o)%1; yy=y-r*.45+f*r*1.05; xx=x+sx*r
            c.new_path(); c.move_to(xx,yy-r*.15); c.curve_to(xx+r*.15,yy+r*.08,xx-r*.15,yy+r*.08,xx,yy-r*.15); g.paint(SKY,INK,lw*.45)
def hero(g,t,x,hipy,hands,feet,look=(0,0),strain=0,flex=(0,0),elbow=(1,-1),bob=0,front=None,lean=0,elbows=None):
    """hands relatif kepada bahu tengah; feet mutlak"""
    sy=hipy-330; sx0=x+lean; g.shoulder=(sx0,sy)
    for i,sd in enumerate((-1,1)):            # kaki
        h=(x+sd*48,hipy+10); f=feet[i]; k=ik(h,(f[0],f[1]-20),215,205,-sd)
        g.limb(k,(f[0],f[1]-20),27,42,17,-sd,.35); g.limb(h,k,46,60,30,-sd,.4)
        g.poly([(f[0]-26*(1 if sd>0 else 2.4),f[1]),(f[0]-18,f[1]-36),(f[0]+18,f[1]-36),(f[0]+26*(1 if sd<0 else 2.4),f[1])],RED)
    g.poly([(x-84,hipy-34),(x+84,hipy-34),(x+112,hipy+70),(x+14,hipy+80),(x,hipy+46),(x-14,hipy+80),(x-112,hipy+70)],BLU)
    for sd in(-1,1): g.line([(x+sd*78,hipy-20),(x+sd*100,hipy+62)],YEL,9)
    g.line([(x-84,hipy-32),(x+84,hipy-32)],lw=12)
    g.poly([(sx0-50,sy-62),(sx0+50,sy-62),(sx0+125,sy-12),(sx0-125,sy-12)],SKIN)   # trap
    c=g.c; c.new_path(); c.move_to(sx0-165,sy-8); c.curve_to(sx0-60,sy-34,sx0+60,sy-34,sx0+165,sy-8)
    c.curve_to(sx0+190,sy+130,x+100,sy+210,x+80,hipy-30); c.line_to(x-80,hipy-30)
    c.curve_to(x-100,sy+210,sx0-190,sy+130,sx0-165,sy-8); c.close_path(); g.paint(SKIN)
    p=4*strain
    for sd in(-1,1):                          # dada & six-pack
        c.move_to(sx0+sd*6,sy+40); c.curve_to(sx0+sd*8,sy+125+p,sx0+sd*118,sy+125+p,sx0+sd*132,sy+62); g.paint(None,INK,7)
        g.circ(sx0+sd*82,sy+82,5,INK,None)
        for q in range(3): g.line([(x+sd*10,sy+152+q*44),(x+sd*50,sy+146+q*44)],lw=6)
    g.line([(sx0,sy+36),(x,hipy-50)],lw=6)
    out=[]
    def arms():
        for i,sd in enumerate((-1,1)):
            s0=(sx0+sd*172,sy+18); ha=(sx0+hands[i][0],sy+hands[i][1]); e=ik(s0,ha,180,165,elbow[i])
            d=math.hypot(ha[0]-e[0],ha[1]-e[1]) or 1
            if elbows: e=(sx0+elbows[i][0],sy+elbows[i][1]); ha=(sx0+hands[i][0],sy+hands[i][1])
            else: ha=(e[0]+(ha[0]-e[0])*165/d,e[1]+(ha[1]-e[1])*165/d)
            g.limb(s0,e,48,62+30*flex[i],34,elbow[i],.5); g.limb(e,ha,36,50,22,-elbow[i],.3)
            g.circ(*s0,64,SKIN); g.c.new_path(); g.c.arc(s0[0],s0[1],34,.3 if sd<0 else 1.6,1.5 if sd<0 else 2.8); g.paint(None,INK,5)
            out.append(ha)
    arms_first = front is None
    if arms_first: arms()
    g.poly([(sx0-34,sy-75),(sx0+34,sy-75),(sx0+46,sy-26),(sx0-46,sy-26)],SKIN,None)
    head(g,sx0,sy-140+bob,95,t,look,strain)
    if not arms_first: front(); arms()
    for ha in out: g.circ(*ha,33,SKIN); [g.line([(ha[0]+q,ha[1]-16),(ha[0]+q,ha[1]+8)],lw=5) for q in(-11,1,13)]
    return out
def plates(g,x,y,sd,scale=1,cols=(RED,YEL,BLU)):
    for i,(h,cl) in enumerate(zip((190,160,120),cols)): g.rr(x+sd*(i*42)-19,y-h*scale,38,2*h*scale,14,cl)
def barbell(g,x,y,half=470,sc=1,cols=(RED,YEL,BLU)):
    g.line([(x-half,y),(x+half,y)],lw=22); g.line([(x-half,y),(x+half,y)],(.75,.76,.8),9)
    for sd in(-1,1): plates(g,x+sd*(half-130),y,sd,sc,cols)
def dumbbell(g,p):
    x,y=p; g.line([(x-70,y),(x+70,y)],lw=22)
    for sd in(-1,1): g.rr(x+sd*72-22,y-58,44,116,14,PUR); g.rr(x+sd*108-14,y-40,28,80,10,YEL)
def gym(g,floor=1560):
    c=g.c; t=g.t; top,low,flo=THEME[0 if t<B(8) else 1 if t<B(16) else 2 if t<B(24) else 3]
    gr=cairo.LinearGradient(0,0,0,floor); gr.add_color_stop_rgb(0,*top); gr.add_color_stop_rgb(1,*low); c.set_source(gr); c.paint(); g.r=random.Random(5)
    for i in range(-3,10):                    # jalur serong pada dinding
        x=i*200; c.move_to(x,0); c.line_to(x+90,0); c.line_to(x+90-420,floor); c.line_to(x-420,floor); c.close_path(); c.set_source_rgba(1,1,1,.13); c.fill()
    n=int(beat(t)+.02)
    for i in range(10):                       # lampu lip-lap ikut beat
        q=RAIN[(i+n)%6]; x=54+i*108; yy=46+26*math.sin((i+.5)*math.pi/2.5)**2; r=19+7*pulse(t)
        c.set_source_rgba(*q,.35); c.arc(x,yy,r*1.9,0,7); c.fill(); g.circ(x,yy,r,q,lw=5)
    g.rr(90,420,400,560,16,(.8,.95,1),(1,1,1),16); g.line([(150,900),(400,520)],(1,1,1),16); g.line([(220,930),(440,600)],(1,1,1),10)
    g.rr(610,470,380,170,18,YEL,(1,1,1),14); g.text(800,545,"NO PAIN",58,RED); g.text(800,610,"NO GAIN",58,BLU)
    for w,yy in enumerate((1130,1290)):
        g.line([(600,yy),(1080,yy)],(1,1,1),14)
        for i in range(4):
            q=mix(RAIN[(i+w*3)%6],(1,1,1),.15)
            g.line([(640+i*118,yy-34),(700+i*118,yy-34)],(1,1,1),10)
            for xx in(620,686): g.rr(xx+i*118,yy-62,26,56,8,q,None)
    c.rectangle(0,floor,W,H-floor); c.set_source_rgb(*flo); c.fill()
    for i in range(-4,5):                     # petak lantai
        if i%2: continue
        c.move_to(540+i*150,floor); c.line_to(540+(i+1)*150,floor); c.line_to(540+(i+1)*260,H); c.line_to(540+i*260,H); c.close_path(); c.set_source_rgba(1,1,1,.2); c.fill()
    g.line([(0,floor),(W,floor)],lw=8)
    g.r=random.Random(int(t*8)+1)
def emit(g,t,x,y,seed=1,n=8,spread=260,rise=430,size=34):
    for i in range(n):
        r=random.Random(seed*99+i); f=(t*.42+i/n)%1; sd=-1 if i%2 else 1
        px=x+sd*(120+spread*f*r.uniform(.5,1.1))+22*math.sin(t*4+i); py=y-rise*f*r.uniform(.8,1.1); s=size*min(1,f*6,(1-f)*5)
        if s<2: continue
        if i%3==0: g.note(px,py,s,INK)
        else: g.heart(px,py,s,(PINK,RED,YEL,GRN,PUR)[i%5],.3*math.sin(t*3+i))
def girl(g,x,y,s,t,ph,col):                   # stick girl menari comel
    c=g.c; c.save(); c.translate(x,y); c.scale(s,s); b=beat(t); w=math.sin(math.pi*b); hp=abs(math.cos(math.pi*b))*16
    sway=w*26; y0=-hp
    for sd in(-1,1): g.line([(sway*.6+sd*14,y0-130),(sway*.2+sd*32+w*8,y0*.4-62),(sd*30,0)],lw=8)
    g.poly([(sway-12,y0-225),(sway+12,y0-225),(sway*.6+58,y0-118),(sway*.6-58,y0-118)],col,lw=7)
    m=int(b//4+ph)%3
    for sd in(-1,1):
        u=sd*w
        h={0:[(sd*62,-240-30*u),(sd*34,-335-8*u)],1:[(sd*60,-190),(sd*14,-200)],2:[(sd*60,-200-40*u),(sd*100,-225-75*u)]}[m]
        g.line([(sway,y0-215)]+[(sway+a,y0+q) for a,q in h],lw=8)
    hx,hy=sway*1.2,y0-272
    for sd in(-1,1): c.move_to(hx+sd*38,hy-10); c.curve_to(hx+sd*80,hy,hx+sd*(70-w*14),hy+55,hx+sd*(62-w*22),hy+70); g.paint(None,INK,15)
    g.circ(hx,hy,44,SKIN,lw=7)
    for sd in(-1,1): c.new_path(); c.arc(hx+sd*16,hy,7,math.pi,0); g.paint(None,INK,5); g.circ(hx+sd*26,hy+13,6,LP,None)
    c.new_path(); c.arc(hx,hy+10,11,.2,2.9); g.paint(None,INK,5)
    for sd in(-1,1): g.poly([(hx,hy-44),(hx+sd*30,hy-64),(hx+sd*30,hy-28)],col,lw=5)
    c.restore()
def zoom(g,k,cx=540,cy=1000,dy=0): g.c.translate(cx,cy+dy); g.c.scale(k,k); g.c.translate(-cx,-cy)
def caption(g,t,t0,lines,y=230,size=86,col=INK):
    k=pop(t,t0)
    if k<=0: return
    c=g.c; c.save(); c.translate(540,y); c.scale(k,k)
    for i,l in enumerate(lines): g.text(0,i*size*1.05,l,size,col,(1,1,1))
    c.restore()
def player(g,t,y=1730):
    g.rr(190,y-70,700,140,40,(1,1,1)); g.rr(212,y-50,100,100,20,LP,lw=6); g.heart(262,y,28+6*pulse(t))
    g.text(500,y-8,"lagu comel abang sado",44); g.line([(345,y+32),(800,y+32)],GREY,10); g.line([(345,y+32),(345+455*t/DUR,y+32)],PINK,10)
    for i in range(3): h=14+26*abs(math.sin(t*9+i*1.9)); g.line([(820+i*20,y+4),(820+i*20,y+4-h)],PINK,10)
def s_curl(g,t):
    zoom(g,1.0+.05*ss(t/4)); gym(g); a=rep(t,2); b=rep(t+BP,2)
    def hand(f,sd): th=math.radians(8+142*f); return (sd*(218+165*math.sin(th)*.3),200+165*math.cos(th))
    hs=[hand(a,-1),hand(b,1)]
    o=hero(g,t,540,1140,hs,[(450,1600),(630,1600)],strain=max(a,b),flex=(a,b),bob=5*pulse(t),elbows=[(-218,200),(218,200)])
    for p in o: dumbbell(g,p); g.circ(*p,33,SKIN); [g.line([(p[0]+q,p[1]-16),(p[0]+q,p[1]+8)],lw=5) for q in(-11,1,13)]
def s_squat(g,t):
    gym(g); a=rep(t,4); hip=1150+ (1-a)*210; hb=hip-330-26
    barbell(g,540,hb+8,500)
    hero(g,t,540,hip,[(-285,-18),(285,-18)],[(400,1600),(680,1600)],strain=1-a,flex=(.2,.2),elbow=(-1,1),bob=4*pulse(t))
    emit(g,t,540,hb-150,3,8)
def s_face(g,t,t0):
    c=g.c; c.set_source_rgb(*LP); c.paint(); c.save(); c.translate(540,960); c.rotate(t*.18)
    for i in range(12):
        c.move_to(0,0); c.arc(0,0,1500,i*math.pi/6,(i+1)*math.pi/6+.01); c.close_path(); c.set_source_rgb(*mix(RAIN[(i+int(beat(t)+.02))%6],(1,1,1),.22)); c.fill()
    c.restore()
    k=1+.1*ss((t-t0)/2); zoom(g,k); n=12*pulse(t)
    g.poly([(540-190,1230),(730,1230),(1180,1560),(1180,2100),(-100,2100),(-100,1560)],SKIN,lw=20)
    c.move_to(350,1260); c.curve_to(390,1400,450,1470,520,1500); g.paint(None,INK,12); c.move_to(730,1260); c.curve_to(690,1400,630,1470,560,1500); g.paint(None,INK,12)
    emit(g,t,540,900,7,12,420,760,62); head(g,540,930+n,350,t,strain=1)
def s_pull(g,t,t0):
    gym(g); a=rep(t,2); bar=760; sh=bar+60+(1-a)*215; x=540
    for q in(70,1010): g.line([(q,bar),(q,1740)],lw=26); g.line([(q,bar),(q,1740)],PINK,10)
    hip=sh+330; fl=18*math.sin(t*6)
    hero(g,t,x,hip,[(-300,bar-sh),(300,bar-sh)],[(x-75+fl,hip+395),(x+75+fl,hip+395)],strain=a,flex=(.9*a,.9*a),elbow=(-1,1),bob=0)
    g.line([(30,bar),(1050,bar)],lw=26); g.line([(30,bar),(1050,bar)],(.75,.76,.8),11)
    for sd in(-1,1): g.circ(x+sd*300,bar,34,SKIN); [g.line([(x+sd*300+q,bar-14),(x+sd*300+q,bar+10)],lw=5) for q in(-11,1,13)]
    k=pop(t,t0+.1,.3)
    if k>0:                                   # apa yang ada dalam kepala dia
        c=g.c; c.save(); c.translate(540,335); c.scale(k*.86,k*.86)
        blobs=[(-300,0,150),(300,0,150),(-150,-110,160),(150,-110,160),(0,-130,150),(-150,90,150),(150,90,150),(0,100,150)]
        for bx,by,r in blobs: g.circ(bx,by,r,LP,lw=18)
        for bx,by,r in blobs: g.circ(bx,by,r-4,LP,None)
        for i,q in enumerate((YEL,PINK,GRN)): girl(g,(i-1)*230,175 if i==1 else 150,1.0,t,0,q)
        c.restore()
def s_stage(g,t,t0):
    c=g.c; fl=int(beat(t)+.02)%2; gr=cairo.LinearGradient(0,0,0,H); gr.add_color_stop_rgb(0,.5,.3,.95); gr.add_color_stop_rgb(.45,1,.45,.72); gr.add_color_stop_rgb(1,1,.8,.45); c.set_source(gr); c.paint()
    for i in range(5):
        a=.28*math.sin(t*1.6+i*1.3); x=108+i*216; c.move_to(x,-20); c.line_to(x+math.sin(a-.13)*1900,1700); c.line_to(x+math.sin(a+.13)*1900,1700); c.close_path(); c.set_source_rgba(*mix(RAIN[(i+int(beat(t)+.02))%6],(1,1,1),.35),.42); c.fill()
    for r in range(4):
        for i in range(-6,7):
            f=lambda q:1540+380*(q/4)**1.5; sp=lambda q:110+75*q; c.move_to(540+i*sp(r),f(r)); c.line_to(540+(i+1)*sp(r),f(r)); c.line_to(540+(i+1)*sp(r+1),f(r+1)); c.line_to(540+i*sp(r+1),f(r+1)); c.close_path()
            c.set_source_rgb(*((1,.97,.99) if (i+r+fl)%2 else mix(RAIN[(i+r*2+int(beat(t)+.02))%6],(1,1,1),.12))); c.fill()
    g.line([(0,1540),(W,1540)],lw=8); c.save(); zoom(g,1+.025*pulse(t),540,1500)
    for i,(x,q) in enumerate(((120,GRN),(960,ORG),(290,YEL),(790,SKY))): girl(g,x,1590 if i>1 else 1690,1.35 if i>1 else 1.6,t,0,q)
    a=rep(t,2); by=-70-245*a; hip=1160
    barbell(g,540,hip-330+by,500,1,(YEL,GRN,BLU))
    hero(g,t,540,hip,[(-265,by),(265,by)],[(430,1620),(650,1620)],strain=1-a,flex=(.35,.35),elbow=(-1,1),bob=4*pulse(t)) 
    c.restore()
    for i in range(34):
        r=random.Random(i); y=(r.random()*H+t*r.uniform(160,330))%(H+100)-50; x=r.random()*W+30*math.sin(t*2+i)
        if i%3: g.heart(x,y,r.uniform(14,30),(RAIN+((1,1,1),))[i%7],math.sin(t*3+i)*.5)
        else: q=r.uniform(12,24)*(.6+.4*math.sin(t*9+i)); g.poly([(x,y-q),(x+q*.25,y-q*.25),(x+q,y),(x+q*.25,y+q*.25),(x,y+q),(x-q*.25,y+q*.25),(x-q,y),(x-q*.25,y-q*.25)],(1,.95,.55),None)
def bubble(g,t,t0,x,y,w,h,tail,tx,size):
    k=pop(t,t0,.2)
    if k<=0: return
    c=g.c; c.save(); c.translate(*tail); c.scale(k,k); c.translate(-tail[0],-tail[1])
    bx=max(x-w/2+60,min(x+w/2-60,tail[0])); g.poly([(bx-35,y+h/2-8),tail,(bx+35,y+h/2-8)],(1,1,1)); g.rr(x-w/2,y-h/2,w,h,50,(1,1,1))
    g.poly([(bx-31,y+h/2-16),(bx,y+h/2+6),(bx+31,y+h/2-16)],(1,1,1),None); g.text(x,y+size*.3,tx,size); c.restore()
def s_end(g,t,t0):
    u=t-t0; gym(g); hx=690; walk=ss(u/.8); fx=-150+walk*340
    lk=0 if u<.7 else -1
    if u>3.0: lk=1
    hero(g,t,hx,1140,[(-235,330),(235,330)],[(hx-90,1600),(hx+90,1600)],look=(lk,0),bob=7*pulse(t))
    # kawan kurus
    st=math.sin(u*13)*(1-ss((u-.6)/.25)); y=1600
    for sd in(-1,1): g.line([(fx,1290),(fx+sd*(22+28*st),1450),(fx+sd*(25+50*st),y)],lw=13)
    g.line([(fx,1290),(fx,1050)],lw=13)
    ah=[(fx+95,1120),(fx+150,1030)] if .9<u<2 else [(fx+45,1170),(fx+55,1270)]
    g.line([(fx,1075)]+ah,lw=13); g.line([(fx,1075),(fx-45,1170),(fx-40,1270)],lw=13)
    g.poly([(fx-30,1066),(fx+30,1066),(fx+36,1215),(fx-36,1215)],ORG)
    g.circ(fx,975,78,SKIN); g.c.arc(fx,968,80,math.pi,0); g.c.close_path(); g.paint(GRN); g.rr(fx+30,948,100,20,9,GRN)
    for d in(-5,40): g.circ(fx+d,990,8 if u<2.1 else 11,INK,None)
    if u<2.1: g.line([(fx,1026),(fx+36,1024)],lw=7)
    else: g.circ(fx+18,1028,11,INK,None)
    if u<2.0: bubble(g,t,t0+.75,285,690,500,150,(fx+40,870),"Bro dengar lagu apa?",60)
    if u>2.85:                                # kantoi
        k=pop(u,2.85,.35); emit(g,t,hx,660,9,8,230,420,40); g.heart(hx+215,640,70*k*(1+.12*pulse(t)),PINK,.2)
    bubble(g,t,t0+2.0,700,430,420,190,(hx-20,545),"Metal.",110)
def frame(c,t):
    g=G(c,t); c.set_line_cap(1); c.set_line_join(1); c.save(); b4,b8=B(8),B(16)
    if t<b4: s_curl(g,t)
    elif t<b8: s_squat(g,t)
    elif t<B(20): s_face(g,t,b8)
    elif t<B(24): s_pull(g,t,B(20))
    elif t<B(32): s_stage(g,t,B(24))
    else: s_end(g,t,B(32))
    c.restore()
    if t<b4: caption(g,t,-.3 if t<.3 else -1,["Nampak macam","tengah layan metal..."])
    elif t<b8: caption(g,t,b4,["Tapi dalam headphone:"],size=92,col=(.9,.2,.48))
    if b4<=t<b8: player(g,t)
def surf(t):
    s=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); frame(cairo.Context(s),t); return s
def chunk(a):
    i,f0,f1,d=a; o=f"{d}/{i}.mp4"
    p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgra","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-threads","1","-c:v","libx264","-preset","fast","-crf","17","-pix_fmt","yuv420p",o],stdin=subprocess.PIPE)
    for f in range(f0,f1): p.stdin.write(bytes(surf(f/FPS).get_data()))
    p.stdin.close(); assert p.wait()==0; return o
if __name__=="__main__":
    if sys.argv[1]=="--still": surf(float(sys.argv[2])).write_to_png(sys.argv[3]); sys.exit()
    n=int(DUR*FPS); cpu=os.cpu_count(); k=cpu*3
    with tempfile.TemporaryDirectory() as d:
        with Pool(cpu) as p: fs=p.map(chunk,[(i,n*i//k,n*(i+1)//k,d) for i in range(k)],1)
        open(d+"/l","w").write("".join(f"file '{f}'\n" for f in fs))
        subprocess.check_call(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",d+"/l","-i",sys.argv[1],"-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","192k","-t",str(DUR),"-movflags","+faststart",sys.argv[2]])
