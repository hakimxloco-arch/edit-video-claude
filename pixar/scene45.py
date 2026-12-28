"""Babak 3D untuk video 45s: badan penuh bersenam di home gym & gym komersial.
scene45.py <bg|fg> <folder> <i> <n> [frame,..]   bg = set sahaja (setiap STEP frame), fg = watak+alat (alfa, dgn bayang lantai)
Turut menulis <folder>/<frame>.json : titik leher/kucing dalam piksel 1080x1920 untuk studio45.py"""
import sys,os,json,math; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
MODE,OUT,I,N_=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); ONLY=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else None
_s=open(D+'/studio3d.py').read(); _s=_s[_s.index('import bpy'):_s.index("SEG=[]\nif LAY")].replace("LAY,OUT,I,N_=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); ONLY=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else None",""); exec(_s)
from body import Body,CatBody,wrinkle
from shots45 import SH3,FPS45
FG=MODE=='fg'; r.film_transparent=FG; r.image_settings.color_mode='RGBA' if FG else 'RGB'; r.use_motion_blur=False
# ---------- set
def hide(col,h): col.hide_render=h
HOM=sets.home(m); GYM=sets.gym(m)
fl=[o for o in HOM.col.objects if o.type=='MESH' and o.data.materials and o.data.materials[0].name=='kayu'][0]
for n in fl.data.materials[0].node_tree.nodes:
    if n.type=='TEX_BRICK': n.inputs['Color1'].default_value=(*lin('#7A563A'),1); n.inputs['Color2'].default_value=(*lin('#674730'),1); n.inputs['Mortar'].default_value=(*lin('#2A1C12'),1)
S=HOM; S.box((.1,1.74,.645),(2.6,.02,.03),m['led'],.004); S.box((0,1.84,2.985),(9,.03,.035),m['led'],.004); S.box((0,0,3.27),(9,7,.1),bpy.data.materials['ceil'],0); S.box((0,1.93,3.1),(9,.12,.3),bpy.data.materials['wall'],0); S.box((-1.15,1.42,.12),(.60,.03,.02),m['led'],.004)
for x in (-2.05,2.2): S.box((x,1.90,1.55),(.03,.04,2.9),m['led'],.005)
kb=S.add(sets.dumbbell(S,m,.24,.11)); kb.location=(1.0,.75,.115); kb.rotation_euler=(0,0,.9); kb=S.add(sets.dumbbell(S,m,.24,.11)); kb.location=(-1.35,.75,.115); kb.rotation_euler=(0,0,-.6)
SUN=[o for o in S.col.objects if o.type=='LIGHT' and o.data.type=='SUN'][0]
for l in [o for o in S.col.objects if o.type=='LIGHT' and o is not SUN]: l.data.color=(1,.90,.77); l.data.energy*=2.3
SKY=[(bpy.data.materials[n].node_tree.nodes['Principled BSDF'],c0,c1) for n,c0,c1 in (('sky',(1,.80,.55),(.95,.30,.09)),('city0',(.75,.52,.33),(.12,.05,.03)),('city1',(.62,.42,.27),(.07,.03,.025)))]
S=GYM; S.box((0,0,3.66),(10,8,.1),bpy.data.materials['ceil'],0)
for x in (-3.0,-1.0,1.0,3.0): S.box((x,2.50,1.75),(.035,.04,3.4),m['led'],.005)
for l in [o for o in S.col.objects if o.type=='LIGHT']: l.data.color=(1,.84,.60) if l.location[1]>0 else (1,.95,.88); l.data.energy*=1.8
bpy.data.materials['led'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.95; TM=S.tread; TM.location=(0,30,0)
def clone(o,loc,rz): q=bpy.data.objects.new('k',o.data); S.col.objects.link(q); q.location=loc; q.rotation_euler=(0,0,rz); return q
TB=[clone(TM,(-.25,1.75,0),pi*.0),clone(TM,(.62,1.75,0),pi*.0)]
def bench_(S): return S.add(sets.join([S.box((0,0,.46),(.40,1.15,.10),m['black'],.04),S.box((0,-.42,.21),(.08,.08,.42),m['white'],.01),S.box((0,.42,.21),(.08,.08,.42),m['white'],.01),S.box((0,-.42,.03),(.55,.08,.06),m['white'],.01),S.box((0,.42,.03),(.55,.08,.06),m['white'],.01),S.box((0,-.01,.405),(.42,1.17,.02),m['blue'],.008)],'bench'))
B1=bench_(S); B1.location=(-1.5,.95,0); B1.rotation_euler=(0,0,.5)
bb=S.add(sets.barbell(S,m,'blue',.62,.225)); bb.location=(-2.6,.6,.225); bb.rotation_euler=(0,0,1.1)
# ---------- watak & alat depan (koleksi fg)
P=sets.Set('fg'); body=Body() if FG else None; kc=CatBody() if FG else None
if FG:
    wrinkle(bpy.data.materials['b_baju']); wrinkle(bpy.data.materials['b_seluar'],.7)
    for B_ in (body,kc):
        for o in [B_.root,B_.head,B_.chest,B_.head_pt]+[x[0] for x in B_.parts]+list(B_.hands.values())+list(B_.point.values())+list(B_.chest.children): P.add(o)
    P.add(kc.tail); CB=[mv(P.add(sets.dumbbell(P,m,.115,.050))) for _ in range(2)]; TF2=mv(P.add(bpy.data.objects.new('tf2',TM.data))); CBAR=mv(P.add(sets.barbell(P,m,'gold',.36,.115)))
BELL=[mv(P.add(sets.chromebell(P,m,.185,.074))) for _ in range(2)]; BELY=[mv(P.add(sets.dumbbell(P,m,.17,.072))) for _ in range(2)]
TF=mv(P.add(bpy.data.objects.new('tf',TM.data))); BAR=mv(P.add(sets.barbell(P,m,'blue',.66,.215)))
rk=[]
for x in (-.60,.60):
    for y in (.34,1.0): rk.append(P.box((x,y,1.15),(.075,.075,2.3),m['blue'],.012))
    rk+=[P.box((x,.67,2.27),(.075,.8,.075),m['blue'],.012),P.box((x,.67,.05),(.075,1.0,.075),m['blue'],.012),P.box((x,.27,1.22),(.06,.12,.05),m['steel'],.01)]
rk+=[P.box((0,1.0,2.27),(1.2,.075,.075),m['blue'],.012),P.box((0,.34,2.27),(1.2,.06,.06),m['steel'],.012)]; RACK=mv(P.add(sets.join(rk,'rack')))
BF=mv(P.add(sets.join([P.box((0,-.05,.46),(.44,.56,.10),m['black'],.04),P.box((0,.26,.86),(.40,.10,.80),m['black'],.04,(-.12,0,0)),P.box((0,-.05,.40),(.46,.58,.02),m['blue'],.008),P.box((0,-.2,.2),(.08,.08,.4),m['white'],.01),P.box((0,.3,.35),(.08,.08,.7),m['white'],.01),P.box((0,-.2,.03),(.55,.08,.06),m['white'],.01),P.box((0,.35,.03),(.55,.08,.06),m['white'],.01)],'bf')))
for y in np.arange(-.75,.76,.25): pass
STR=[mv(P.box((0,0,0),(.54,.05,.004),paint('beltl',lin('#4A484F'),.6),0)) for _ in range(6)]
FLOOR=P.box((0,0,-.02),(9,7,.04),paint('fl',(.2,.2,.2),.6),0); FLOOR.is_shadow_catcher=True
for c,e,s_,col in (((-2.0,-3.2,3.1),150,1.8,(1,.95,.88)),((2.6,-1.4,1.7),55,1.3,(1,.86,.62)),((2.0,1.9,2.7),190,.9,(1,.74,.30)),((-2.0,1.9,2.7),170,.9,(1,.82,.5))): P.light('AREA',c,(0,0,1),e,s_,col)
rs=paint('soft',(1,.93,.85),.5,emit=4)
if FG:
    for c,d in (((-3.5,-5,4),(2.2,.1,3.4)),((3.5,-5,3),(.4,.1,4))): o=P.box(c,d,rs,0,(0,0,math.atan2(c[0],-c[1]))); o.visible_camera=o.visible_shadow=o.visible_diffuse=False
if FG:                                    # buang set, bayang lantai dibuat di penggabung -> jauh lebih laju
    for C_ in (HOM.col,GYM.col):
        for o in list(C_.objects): bpy.data.objects.remove(o)
    bpy.data.objects.remove(FLOOR); cy.max_bounces=3; cy.diffuse_bounces=1; cy.glossy_bounces=2; cy.denoising_prefilter='NONE' if os.environ.get('PF') else cy.denoising_prefilter; cy.denoising_quality='BALANCED'
    TB=[]
else:
    for o in list(P.col.objects): bpy.data.objects.remove(o)
    cy.max_bounces=3; cy.diffuse_bounces=1; cy.glossy_bounces=2
MV_=MV; cam.dof.use_dof=False
_pl=place
def place(o,*a,**k):
    if not FG: return
    _pl(o,*a,**k); o.hide_render=k.get('s',1)==0
two=lambda p:dict(hl=p,hr=(-p[0],p[1],p[2]))
mix=lambda a,b,k:{n:tuple(np.array(a[n],float)*(1-k)+np.array(b[n],float)*k) if not np.isscalar(a[n]) else a[n]*(1-k)+b[n]*k for n in a}
CS=.64
def kucing(n,u,q,t):
    """kucing bersenam macam manusia di sebelah kau"""
    k=dict(hand='open',scale=CS,x=.58,y=-.10,yaw=-.10,ftl=(.17,-.03,0),ftr=(-.17,-.03,0),sq=.01*math.sin(t*4),side=.05*math.sin(t*2.4)); dt=lambda per,ph=0:.5-.5*math.cos(2*pi*(u/per+ph)); mx=lambda a,b,g:tuple(np.array(a)*(1-g)+np.array(b)*g)
    if n=='stand':          # melompat masuk, mendarat, lambai
        v=u-1.05; e=min(1,max(0,v/.34)); k['y']=-.10; k['x']=.58+.9*(1-e); k['z']=.55*math.sin(pi*e) if 0<v<.34 else 0; c=math.exp(-max(0,v-.34)*7) if v>.34 else 0; k['hip']=.18*c; k['lean']=.2*c
        if v>.55: k['hr']=(-.40,-.22,.62); k['hl']=(.44+.07*math.sin(u*15),-.16,1.24); k['pl']=(1,.1,-.5)
    elif n=='curl':
        w=math.sin(2*pi*u/1.5); g=lambda s:ss(s*.9+.5); c0,c1=(.37,-.20,.60),(.32,-.36,.92); a,b=mx(c0,c1,g(-w)),mx(c0,c1,g(w)); k.update(hl=a,hr=(-b[0],b[1],b[2]),hand='fist',twist=-.10*w,side=.05*w)
    elif n=='press': g=dt(1.45,.5); a=mx((.40,-.10,1.0),(.30,-.06,1.42),g); k.update(two(a),hand='fist',pl=(1,.1,-.4),pr=(-1,.1,-.4),hip=.05*(1-g))
    elif n=='lunge':
        g=dt(1.35); sd=-1 if int(u/1.35)%2==0 else 1; f1=(.15,-.03-.40*g,.05*math.sin(g*pi)); f2=(-.15,-.03+.16*g,0); k.update(ftl=f1 if sd>0 else (.15,f2[1],0),ftr=f2 if sd>0 else (-.15,f1[1],f1[2]),hip=.28*g,hy=-.10*g,lean=.10*g,hand='fist',**two((.38,-.10-.08*g,.60-.26*g)))
    elif n=='run':
        w=2*pi*u/.42; g=lambda ph:(-.05-.30*math.cos(w+ph),max(0,math.sin(w+ph))*.24); (y1,z1),(y2,z2)=g(0),g(pi); k.update(x=.50,y=.10,yaw=0,z=.34,hip=.06-.04*abs(math.sin(w)),lean=.14,ftl=(.11,y1+.05,z1),ftr=(-.11,y2+.05,z2),fpl=-.9*max(0,math.sin(w)),fpr=-.9*max(0,-math.sin(w)),hand='fist',twist=.2*math.cos(w),hl=(.33,-.22+.20*math.cos(w),.86-.10*math.cos(w)),hr=(-.33,-.22-.20*math.cos(w),.86+.10*math.cos(w)))
    elif n=='squat': g=dt(1.75,.5); k.update(two((.34,.02,.96)),x=.56,y=-.45,yaw=-.2,hip=.32*g,hy=.13*g,lean=.28*g,ftl=(.22,-.03,0),ftr=(-.22,-.03,0),fyl=.35,fyr=-.35,hand='fist',pl=(1,.6,-.8),pr=(-1,.6,-.8))
    elif n=='bench': g=dt(1.4); a=mx((.42,-.06,.62),(.62,-.10,.98),g); k.update(two(a),x=.56,y=-.2,yaw=-.15,hand='fist',pl=(1,.1,-.3),pr=(-1,.1,-.3))          # lateral raise
    elif n=='cmp':          # babak banding: kucing menunjuk kiri / kanan
        t0=t-29; pl_=ss((t-29.9)/.2)*ss((33.3-t)/.2)+ss((t-36.8)/.2); pr_=ss((t-33.35)/.2); w=.05*math.sin(t*10); e=back((t0-.45)/.4); hd=dict(hl=(.40,-.16,.62),hr=(-.40,-.16,.62)); L=mx((-.40,-.16,.62),(-.56,-.14,1.05+w),pl_); R_=mx((.40,-.16,.62),(.56,-.14,1.05-w),pr_)
        k.update(x=0,y=0,yaw=0,scale=1.,hr=L,hl=R_,pl=(1,.1,-.6),pr=(-1,.1,-.6),side=.10*(pr_-pl_),hx=.03*(pr_-pl_),z=-2.2*(1-e) if t0>.4 else -3,hand='open')
    elif n=='point': e=back((u-.6)/.35,2.); w=.05*math.sin(u*9); k.update(x=.50,y=-.15,yaw=-.10,hl=mx((.38,-.1,.60),(.42+w,-.18,1.26),e),pl=(1,.1,-.5),hr=(-.33,-.05,.74))
    return k
def frame(f):
    t=f/FPS45; sh=next(s for s in SH3 if s['a']<=f<s['b']); n=sh['n']; u=t-sh['a']/FPS45; q=u/((sh['b']-sh['a'])/FPS45)
    if FG:
        for o in BELL+BELY+STR+CB+[TF,BAR,RACK,BF,TF2,CBAR]: place(o,(0,0,0),s=0); o.hide_render=True
    hide(HOM.col,FG or sh['set']!='home'); hide(GYM.col,FG or sh['set']!='gym'); hide(P.col,not FG)
    for o in (TB if n!='run' else []): o.hide_render=False
    k=dict(hand='open',yaw=0,ftl=(.17,-.03,0),ftr=(-.17,-.03,0)); cz=0; dt=lambda per,ph=0:.5-.5*math.cos(2*pi*(u/per+ph))
    if n=='stand':
        e=ss(u/1.4); k.update(two((.44,-.12,.60)),hand='fist'); w=back((u-.15)/.4); k.update(hl=(.33,-.22,.70),hr=(-.33,-.22,.70)); k['twist']=.06*math.sin(t*2); k['sq']=.01*math.sin(t*4); look((.55-.75*e,-7.6+4.3*e,.55+.65*e),(.16*e+.02,0,.98+.26*e),40,.10*(1-e))
    elif n=='curl':
        L=ss(math.sin(2*pi*u/1.5)*.9+.5); R=ss(-math.sin(2*pi*u/1.5)*.9+.5); c0,c1=(.37,-.20,.60),(.32,-.36,.90)
        g=lambda k_:np.array(c0)*(1-k_)+np.array(c1)*k_+V(0,-.10,0)*math.sin(k_*pi); a,b=g(L),g(R); k.update(hl=tuple(a),hr=(-b[0],b[1],b[2]),hand='fist',twist=.10*(L-R),side=.03*(R-L),hip=.02+.015*abs(L-R)); s=ss(q); an=-.42+.62*s; dd=3.95-.55*s; look((math.sin(an)*dd,-math.cos(an)*dd,.85+.35*s),(.12,0,.98),40,-.03*(1-s))
    elif n=='press':
        g=dt(1.45); d0,d1=(.40,-.10,1.00),(.30,-.06,1.42); k.update(two(tuple(np.array(d0)*(1-g)+np.array(d1)*g)),hand='fist',pl=(1,.1,-.4),pr=(-1,.1,-.4),hip=.03*(1-g),sq=.02*g); s=ss(q); an=.40-.55*s; look((math.sin(an)*3.9,-math.cos(an)*3.9,.62+.5*s),(.12,0,1.10),39,.04*(1-s))
    elif n=='lunge':
        g=dt(1.35); sd=1 if int(u/1.35)%2==0 else -1; f1=(.15,-.03-.42*g,.05*math.sin(g*pi)); f2=(-.15,-.03+.16*g,0); k.update(ftl=f1 if sd>0 else (.15,f2[1],0),ftr=f2 if sd>0 else (-.15,f1[1],f1[2]),hip=.30*g,hy=-.10*g,lean=.10*g,hand='fist',**two((.38,-.10-.08*g,.60-.28*g))); s=ss(q); an=-.25+.6*s; look((math.sin(an)*3.8,-math.cos(an)*3.8,.70+.3*s),(.10,0,.92),39,0)
    elif n=='run':
        w=2*pi*u/.62; sw=math.sin(w); g=lambda ph:(-.05-.30*math.cos(w+ph),max(0,math.sin(w+ph))*.24)
        (y1,z1),(y2,z2)=g(0),g(pi); bz=.18+.035*abs(math.cos(w)); k.update(z=.155,hx=.012*sw,hip=.07-.05*abs(math.sin(w)),lean=.13,ftl=(.11,y1+.05,z1),ftr=(-.11,y2+.05,z2),fpl=-.9*max(0,math.sin(w)),fpr=-.9*max(0,-math.sin(w)),hand='fist',twist=.18*math.cos(w),hl=(.33,-.22+.20*math.cos(w),.86-.10*math.cos(w)),hr=(-.33,-.22-.20*math.cos(w),.86+.10*math.cos(w)))
        place(TF,(0,0,0)); 
        for i,o in enumerate(STR): place(o,(0,-.72+((i/6*1.5+u*1.35)%1.5),.183))
        s=ss(q); an=.30-.50*s; look((math.sin(an)*4.5,-math.cos(an)*4.5,.95+.5*s),(.06,-.1,1.08),39,.05*(1-s))
    elif n=='squat':
        g=dt(1.75); k.update(hip=.33*g,hy=.13*g,lean=.30*g,ftl=(.23,-.03,0),ftr=(-.23,-.03,0),fyl=.35,fyr=-.35,hand='fist',pl=(1,.6,-.8),pr=(-1,.6,-.8)); place(RACK,(0,0,0)); s=ss(q); an=-.45+.75*s; look((math.sin(an)*4.2,-math.cos(an)*4.2,.75+.45*s),(.13,0,1.05),38,-.04*(1-s))
    elif n=='bench':
        g=dt(1.4); d0,d1=(.42,-.08,.62),(.31,-.08,1.02); k.update(hip=.20,hy=.06,ftl=(.22,-.42,0),ftr=(-.22,-.42,0),hand='fist',pl=(1,.1,-.5),pr=(-1,.1,-.5),lean=-.06,**two(tuple(np.array(d0)*(1-g)+np.array(d1)*g))); place(BF,(0,.04,0)); s=ss(q); an=.5-.7*s; look((math.sin(an)*3.8,-math.cos(an)*3.8,.70+.35*s),(.10,0,.98),39,.05*(1-s))
    elif n=='cmp': look((0,-4.5,1.0),(0,0,1.22),40)
    elif n=='point':
        e=back((u-.25)/.35,2.); pu=.05*math.exp(-max(0,u-.6)*4)*math.sin(max(0,u-.6)*14); a0,a1=np.array((-.40,-.15,.62)),np.array((-.215,-.47+pu,.80)); a=a0*(1-e)+a1*e; k.update(hr=tuple(a),hl=(.36,-.10,.60),pr=(-.45,.3,-1),lean=.05*e,twist=.16*e,pt=-1 if u>.3 else None,hand='open'); s=ss(q); look((.0+.25*(1-s),-3.55+.45*s,1.12),(.14,0,1.12),40,.03*(1-s))
    if n=='squat': k.update(two((.40,.02,.93)));
    if FG:
        X0=dict(stand=-.12,curl=-.25,press=-.25,lunge=-.25,run=-.36,squat=-.26,bench=-.28,point=-.10).get(n,-.2); ck=kucing(n,u,q,t); k['x']=X0
        body.pose(**k) if n!='cmp' else [setattr(o,'hide_render',True) for o in [x[0] for x in body.parts]+list(body.hands.values())+list(body.point.values())+list(body.chest.children)]
        if n!='cmp': [setattr(o[0],'hide_render',False) for o in body.parts]
        kc.pose(**ck); kc.tail.rotation_euler=(0,0,.35*math.sin(t*3)); sh_=ck.get('vis',1)
        for o in (BAR,RACK,BF,TF): o.location=Vector(o.location)+Vector((X0,0,0))
        for o in STR: o.location=Vector(o.location)+Vector((X0,0,0))
    bpy.context.view_layer.update()
    zq=lambda a:qt((0,0,1),a)
    if FG and n in('curl','press','lunge','bench'):
        for i,x in enumerate((1,-1)): w_,d_=body.grip[x]; p=np.array(body.root.matrix_world@Vector(w_+d_*.012+V(0,-.006,0))); place((BELL if sh['set']=='home' else BELY)[i],p,zq(.12*x) if n!='lunge' else zq(pi/2-.12*x))
    if FG and n in('curl','press','lunge','bench'):
        for i,x in enumerate((1,-1)): w_,d_=kc.grip[x]; bpy.context.view_layer.update(); p=np.array(kc.root.matrix_world@Vector(w_+d_*.012+V(0,-.006,0))); place(CB[i],p,zq(kc.k.get('yaw',0)) if n!='lunge' else zq(pi/2))
    if FG and n=='squat': a,b=[np.array(kc.root.matrix_world@Vector(kc.grip[x][0]+kc.grip[x][1]*.012)) for x in (1,-1)]; place(CBAR,(a+b)/2,zq(kc.k.get('yaw',0)))
    if FG and n=='run': place(TF2,(.50,.10,0),None,1.)
    if FG and n=='squat':
        a,b=[np.array(body.root.matrix_world@Vector(body.grip[x][0]+body.grip[x][1]*.012)) for x in (1,-1)]; place(BAR,(a+b)/2,qt((1,0,0),0))
    if not FG and sh['set']=='home':
        d=ss((t-sh.get('night',99))/.9) if n=='press' else (1. if n=='lunge' else 0)
        for p,a,b in SKY: p.inputs['Emission Color'].default_value=(*(np.array(a)*(1-d)+np.array(b)*d),1)
        SUN.data.color=(1,.66,.36); SUN.data.energy=3.6-1.6*d
    bpy.context.view_layer.update()
    # unjuran titik
    M=co.matrix_world.inverted(); fpx=cam.lens/36*1920
    def pj(p): c=M@Vector(p); return [540+c.x/-c.z*fpx,960-c.y/-c.z*fpx,fpx/-c.z]
    if not FG: return
    ft_=[pj(V(*k[a])+V(k['x'],0,0)) for a in('ftl','ftr')] if n!='cmp' else []
    cs_=ck['scale']; ft_+=[pj(V(ck['x'],ck.get('y',0),0)+Vector(V(*ck[a])*cs_)) for a in('ftl','ftr')] if n!='run' else []; bx=k['x']
    hm=body.head.matrix_world; nk=hm.translation; R=(co.matrix_world.to_3x3().inverted()@hm.to_3x3()).normalized(); roll=-math.atan2(R[0][2],R[1][2]); ch_=kc.head.matrix_world; Rc=(co.matrix_world.to_3x3().inverted()@ch_.to_3x3()).normalized(); cp=ch_.translation+Vector((0,-.04,0))
    json.dump(dict(neck=pj(nk+Vector((0,-.05,0))),roll=roll,cat=pj(cp),croll=-math.atan2(Rc[0][2],Rc[1][2]),shot=n,feet=ft_,base=[pj(p) for p in dict(run=[(bx,0,0),(.50,.1,0)],squat=[(bx-.6,.67,0),(bx+.6,.67,0)],bench=[(bx,-.15,0)]).get(n,[])]),open(f'{OUT}/{f:05d}.json','w'))
def border():
    if not FG: return
    M=co.matrix_world.inverted(); fpx=cam.lens/36*1920; X=[];Y=[]; dg=bpy.context.evaluated_depsgraph_get()
    for o in P.col.objects:
        if o.type!='MESH' or o.hide_render or not o.visible_camera or o.name.startswith('soft'): continue
        n=len(o.data.vertices); 
        if n==0: continue
        v=np.empty(n*3,np.float32); o.data.vertices.foreach_get('co',v); v=v.reshape(-1,3)[::max(1,n//400)]; W_=np.array(M@o.matrix_world); q=v@W_[:3,:3].T+W_[:3,3]; q=q[q[:,2]<-.1]; X+=[540+(q[:,0]/-q[:,2]*fpx)]; Y+=[960-(q[:,1]/-q[:,2]*fpx)]
    X=np.concatenate(X);Y=np.concatenate(Y); c=lambda q:min(1,max(0,q)); r.use_border=True; r.use_crop_to_border=False; r.border_min_x=c(X.min()/1080-.015); r.border_max_x=c(X.max()/1080+.015); r.border_max_y=c(1-Y.min()/1920+.01); r.border_min_y=c(1-Y.max()/1920-.01)
    if r.border_max_x-r.border_min_x<.03 or r.border_max_y-r.border_min_y<.03: r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=0,.05,0,.05          # watak di luar skrin
SH3=[s for s in SH3 if FG or s['n']!='cmp']
ALL=[f for s in SH3 for f in range(s['a'],s['b'])]

for f in (ONLY or ALL[I::N_]):
    fn=f'{OUT}/{f:05d}.png'
    if os.path.exists(fn) and not ONLY: continue
    frame(f); border(); r.filepath=fn; bpy.ops.render.render(write_still=True); print('F',f,flush=True)
print('ALLDONE',flush=True)
