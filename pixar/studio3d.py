"""Set & prop 3D tema studio gelap + LED kuning untuk versi gambar (studio.py).
studio3d.py <lapis: gym|home|text|prop|mini> <folder> <i> <n> [frame,frame..]"""
import sys, math, json, os
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
import bpy, numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
import sets; from util import *; from sets import paint, lin
LAY,OUT,I,N_=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); ONLY=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else None
os.makedirs(OUT,exist_ok=True); FPS=24; pi=math.pi; rng=np.random.default_rng(4)
YEL=lin('#FFC21A'); 
# tema: nama bahan lama, warna baru (paint() guna semula bahan yang dah wujud)
for n,c,r_,k in (('blue','#FFC21A',.38,dict(coat=.3)),('deep','#1B1A1D',.5,{}),('white','#2C2B30',.42,dict(coat=.2)),('black','#0C0C0E',.4,dict(coat=.2)),('sofa','#3A383D',.85,dict(sheen=.3,bump=.4,bscale=90)),
    ('rug','#4A474A',.95,dict(sheen=.4)),('ceil','#1D1C20',.9,{}),('fab','#2E2C31',.9,dict(sheen=.3)),('pot','#D9D5CE',.5,{}),('gwall','#2A292E',.8,{}),('panel','#201F23',.6,{}),('mirror','#26252B',.25,dict(coat=.4)),('wall','#3B393F',.85,{}),('mat','#17171A',.75,dict(bump=.3,bscale=120))): paint(n,lin(c),r_,**k)
paint('led',lin('#FFC814'),.5,emit=1.25); paint('ledw',(1,.86,.55),.5,emit=1.5); paint('sky',(1,.42,.13),.5,emit=.9); paint('city0',(.10,.045,.03),.8,emit=.35); paint('city1',(.06,.03,.025),.8,emit=.35)
sc=bpy.context.scene; w=sc.world=bpy.data.worlds.new('w'); w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(1,.9,.78,1); bg.inputs[1].default_value=.10
m=sets.M(); MV=[]
def mv(o): 
    if o.rotation_mode!='QUATERNION': q=o.rotation_euler.to_quaternion(); o.rotation_mode='QUATERNION'; o.rotation_quaternion=q
    MV.append(o); return o
ss=lambda x:(lambda q:q*q*(3-2*q))(min(1,max(0,x)))
def back(x,c=1.7): x=min(1,max(0,x)); return 1+(c+1)*(x-1)**3+c*(x-1)**2
qt=lambda ax,a: __import__('mathutils').Quaternion(tuple(ax),a)
def place(o,loc,q=None,s=1.):
    if s<=.002: o.scale=(1e-4,)*3; o.location=(0,30,-30); return
    o.location=tuple(loc); o.scale=(s,)*3
    if q is not None: o.rotation_quaternion=q
TL=json.load(open(D+'/../audio/cgi_timeline.json')); LN={l['id']:l for l in TL['lines']}; A=lambda i:LN[i]['start']; Z=lambda i:LN[i]['end']; cut=lambda a,b:(Z(a)+A(b))/2
C=dict(vs=cut('a0','m0'),gym=cut('m0','a1'),home=cut('a1','m1a'),gold=cut('m1b','a5'),win=cut('a5','m5'),show=cut('m5','m6')); MID=LN['a1']['mid']; BOOM=A('a5')+.80; END=TL['duration']
r=sc.render; r.engine='CYCLES'; cy=sc.cycles; cy.use_denoising=True; cy.samples=int(os.environ.get('SPP',6)); r.threads_mode='FIXED'; r.threads=int(os.environ.get('THR',2)); cy.max_bounces=4; cy.diffuse_bounces=2; cy.glossy_bounces=3; cy.sample_clamp_indirect=3; cy.sample_clamp_direct=14; r.use_persistent_data=True
sc.view_settings.view_transform='Khronos PBR Neutral'; r.image_settings.file_format='PNG'; r.image_settings.compression=30
R_=int(os.environ.get('RES',1280)); r.resolution_x=R_*9//16; r.resolution_y=R_; r.use_motion_blur=True; r.motion_blur_shutter=.5
cam=bpy.data.cameras.new('c'); co=mv(bpy.data.objects.new('c',cam)); sc.collection.objects.link(co); sc.camera=co; cam.sensor_fit='VERTICAL'; cam.sensor_height=36
def look(p,t,lens,roll=0,f=None,fs=2.8):
    d=Vector(t)-Vector(p); co.location=p; co.rotation_quaternion=d.to_track_quat('-Z','Y')@qt((0,0,1),roll); cam.lens=lens
    if f: cam.dof.use_dof=True; cam.dof.focus_distance=f; cam.dof.aperture_fstop=fs
def assemble(S,drop=()):
    out=[]
    for o in list(S.col.objects):
        if o.type=='LIGHT' or o in drop: continue
        bb=np.array([list(o.matrix_basis@Vector(c)) for c in o.bound_box]); d=bb.max(0)-bb.min(0); c=(bb.max(0)+bb.min(0))/2
        if max(d)>1.9 and d[2]<.12 or max(d)>3.3 or c[1]>2.3: continue
        mv(o); out.append((o,V(*o.location),o.rotation_quaternion.copy(),V(c[0]*.6+rng.uniform(-.6,.6),rng.uniform(-1.4,-.3),rng.uniform(1.2,2.6)),nrm(rng.normal(size=3)),rng.uniform(-3,3),(c[0]+3.5)/7*.7+rng.random()*.3))
    return out
def fly(PC,u,dur):
    for o,p,q,off,ax,an,k in PC:
        e=ss((u-k*dur)/.42); b=back((u-k*dur)/.42); place(o,p+off*(1-b),qt(ax,an*(1-e))@q,1 if e>.01 else 0)
SEG=[]
if LAY=='gym':
    S=sets.gym(m); bpy.data.objects.remove(S.tread); PC=assemble(S); bar=mv(S.add(sets.barbell(S,m,'blue',.62,.225))); bar2=S
    for x in (-3.0,-1.0,1.0,3.0): S.box((x,2.50,1.75),(.035,.04,3.4),m['led'],.005)
    bench=S.add(sets.join([S.box((0,0,.46),(.36,1.25,.10),m['black'],.04),S.box((0,-.45,.21),(.08,.08,.42),m['white'],.01),S.box((0,.45,.21),(.08,.08,.42),m['white'],.01),S.box((0,-.45,.03),(.55,.08,.06),m['white'],.01),S.box((0,.45,.03),(.55,.08,.06),m['white'],.01),S.box((0,-.02,.405),(.38,1.27,.02),m['blue'],.008)],'bench')); mv(bench)
    S.box((0,0,3.66),(10,8,.1),bpy.data.materials['ceil'],0)
    for l in [o for o in S.col.objects if o.type=='LIGHT']: l.data.color=(1,.84,.60) if l.location[1]>0 else (1,.95,.88); l.data.energy*=1.6
    SEG=[(C['gym']-.1,C['home']+.1)]
    def pose(t):
        u=t-C['gym']; fly(PC,u,1.0); e=back((u-.35)/.5); place(bench,(-.35,.55,2.6*(1-e)),qt((0,0,1),.5+2*(1-e)),1 if u>.35 else 0)
        z=.13+.0; lift=.85*back((u-1.75)/.55) ; place(bar,(.0,-.45,.24+2.2*(1-back((u-.9)/.45))+lift*.0),qt((0,0,1),-.18)@qt((1,0,0),-u*1.2*0),1 if u>.9 else 0)
        s=ss(u/2.6); s2=ss((u-1.9)/1.6); a=-.55+.62*s; dd=4.3+.9*s; look((math.sin(a)*dd,-math.cos(a)*dd+.6,.55+.75*s+.25*s2),(.12,.8,1.0+.12*s2),33,-.06*(1-s),dd,4)
elif LAY=='home':
    S=sets.home(m); fl=[o for o in S.col.objects if o.data and o.type=='MESH' and o.data.materials and o.data.materials[0].name=='kayu'][0]; fm=fl.data.materials[0]; 
    for n in fm.node_tree.nodes:
        if n.type=='TEX_BRICK': n.inputs['Color1'].default_value=(*lin('#5A3F2A'),1); n.inputs['Color2'].default_value=(*lin('#4A3222'),1); n.inputs['Mortar'].default_value=(*lin('#1C130D'),1)
    for x0,x1,y,z in ((-3.4,-1.25,1.90,3.02),(1.45,4.0,1.90,3.02)): S.box(((x0+x1)/2,y,z),(x1-x0,.04,.035),m['led'],.005)
    for x in (-1.28,1.50): S.box((x,1.90,1.5),(.03,.04,3.0),m['led'],.005)
    S.box((0,0,3.27),(9,7,.1),bpy.data.materials['ceil'],0); S.box((0,1.93,3.1),(9,.12,.3),bpy.data.materials['wall'],0)
    S.box((-1.15,1.42,.12),(.60,.03,.02),m['led'],.004)
    S.box((.1,1.74,.645),(2.6,.02,.03),m['led'],.004); S.box((0,1.84,2.985),(9,.03,.035),m['led'],.004)
    PC=assemble(S); SUN=[o for o in S.col.objects if o.type=='LIGHT' and o.data.type=='SUN'][0]; SUN.data.color=(1,.62,.30); SUN.data.energy=3.2
    for l in [o for o in S.col.objects if o.type=='LIGHT' and o is not SUN]: l.data.color=(1,.90,.77); l.data.energy*=2.1
    B=[mv(S.add(sets.chromebell(S,m,.26,.115))) for _ in range(2)]; KB=mv(S.add(sets.dumbbell(S,m,.22,.10)))
    SKY=[(bpy.data.materials[n].node_tree.nodes['Principled BSDF'],c0,c1) for n,c0,c1 in (('sky',(1,.80,.55),(.95,.30,.09)),('city0',(.75,.52,.33),(.12,.05,.03)),('city1',(.62,.42,.27),(.07,.03,.025)))]
    SEG=[(C['home']-.1,C['gold']+.1)]; W0=A('m1b')+1.55
    def pose(t):
        u=t-C['home']; fly(PC,u,.75); d=ss((t-W0)/.8)
        for p,a,b in SKY: p.inputs['Emission Color'].default_value=(*(np.array(a)*(1-d)+np.array(b)*d),1)
        SUN.data.energy=3.4-1.6*d; v=t-W0
        for i,x in enumerate((-.30,.30)):
            e=back((v-.05-.12*i)/.5); up=(.5-.5*math.cos(max(0,v-.35)*2*pi/.95+i*pi))*ss((v-.3)/.4); place(B[i],(x,-.35,.13+1.6*(1-e)+.62*up),qt((0,0,1),.25*(1-2*i))@qt((1,0,0),up*2),1 if v>.05 else 0)
        place(KB,(.02,.35,.13),qt((0,0,1),.9))
        if v<-.02: s=ss(u/3.5); look((-.55+.5*s,-3.6,1.25),(.10,1.0,1.28),36,0,4.4,4)
        else: s=ss(v/2.2); a=-.5+.75*s; look((math.sin(a)*3.0,-.3-math.cos(a)*3.0,.42+.35*s),(.05,.0,.86),36,-.05*(1-s),2.95,3)
else:
    r.film_transparent=True; r.image_settings.color_mode='RGBA'; S=sets.Set('p')
    # pantulan studio: panel lembut + jalur LED kuning (tak nampak pada kamera)
    for c,d,mm in (((-3.5,-5,4),(2.2,.1,3.4),paint('soft',(1,.93,.85),.5,emit=5)),((4,-4,3),(.25,.1,4.5),paint('ystrip',YEL,.5,emit=12)),((-4.5,-1,1.5),(.1,.3,4),bpy.data.materials['ystrip']),((0,-4,6.5),(4,1.4,.1),paint('soft2',(1,.95,.9),.5,emit=3))):
        o=S.box(c,d,mm,0,(0,0,math.atan2(c[0],-c[1]))); o.visible_camera=False; o.visible_shadow=False; o.visible_diffuse=False
    S.light('AREA',(-2.4,-4,3.5),(0,0,0),260,2,(1,.93,.85)); S.light('AREA',(3,-2.2,1.5),(0,0,0),110,1.4,(1,.78,.42)); S.light('AREA',(0,2.5,3.5),(0,0,0),220,1.6,(1,.80,.40)); bg.inputs[1].default_value=.24
    DC=12.; U=lambda x,y,z=0: V((x-540)/1920*UH,z,(960-y)/1920*UH)       # piksel skrin -> dunia
    UH=6.; look((0,-DC,0),(0,0,0),36*DC/UH)
    if LAY=='text':
        FNT=bpy.data.fonts.load(D+'/../fonts/anton.ttf'); tw=paint('tw',(1,1,1),.5,emit=.62); ty=paint('ty',lin('#FFC20A'),.6,emit=.38); sd=paint('sd',lin('#7A4E00'),.4,emit=.25); sk=paint('sk',lin('#141316'),.4,coat=.4)
        def tc(s,ex):
            c=bpy.data.curves.new('t','FONT'); c.body=s; c.font=FNT; c.size=1; c.extrude=ex; c.bevel_depth=.008 if ex else 0; c.bevel_resolution=2; o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); bpy.context.view_layer.update(); return o
        def wid(s): o=tc('H'+s+'H',0); x=o.dimensions.x; bpy.data.objects.remove(o); return x
        W0_=wid(''); TX=[]
        def T(s,x,y,h,a,b,yel=False):
            hh=h/1920*UH/.86; tot=(wid(s)-W0_)*hh; L=[]
            for i,c in enumerate(s):
                if c==' ': continue
                x0=wid(s[:i])-W0_; o=tc(c,.09); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); n=len(me.vertices); q=np.empty(n*3,np.float32); me.vertices.foreach_get('co',q); q=q.reshape(-1,3); cx=(q[:,0].min()+q[:,0].max())/2; cz=(q[:,1].min()+q[:,1].max())/2 if c=='-' else .43
                q=np.c_[q[:,0]-cx,-q[:,2],q[:,1]-cz]*hh; me.vertices.foreach_set('co',q.astype(np.float32).ravel()); me.materials.clear(); me.materials.append(ty if yel else tw); me.materials.append(sd if yel else sk); me.update()
                for p in me.polygons: p.use_smooth=False; p.material_index=0 if p.normal[1]<-.97 else 1
                o=mv(bpy.data.objects.new('L',me)); S.col.objects.link(o); L.append((o,U(x,y)+V((x0+cx)*hh-tot/2,0,(cz-.43)*hh),len(L)))
            TX.append((L,a,b)); SEG.append((a,b))
        exec(open(D+'/studio_text.py').read())
        def pose(t):
            for L,a,b in TX:
                for o,p,i in L:
                    u=t-a-.035*i; e=back(u/.30,2.2); x=ss((t-b+.16)/.16)
                    if u<=0 or t>=b: place(o,p,s=0); continue
                    k=u-.3; place(o,p+V(0,-1.2*(1-e),.5*(1-e)+.012*math.sin(t*2.2+i*.6)),qt((1,0,0),-1.5*(1-e))@qt((0,0,1),.10*math.sin(t*1.3+.25*i)),max(.0,(.3+.7*min(1.1,e))*(1-x)))
    elif LAY=='mini':
        # sprite: rumah & gym mini berpusing perlahan (48 frame setiap satu), gelung
        def mh():
            W_,B_=paint('cream',lin('#F4EEE2'),.5),m['blue']; o=[S.box((0,0,.20),(.5,.42,.40),W_,.015),S.box((0,0,-.02),(.66,.58,.05),m['white'],.02),S.box((0,-.215,.13),(.11,.03,.25),m['black'],.01),S.box((.18,.05,.60),(.07,.07,.2),W_,.01)]
            for x in (1,-1): o+=[S.box((x*.155,0,.50),(.42,.54,.045),B_,.012,(0,x*.72,0)),S.box((x*.16,-.215,.25),(.11,.02,.12),m['ledw'],.006)]
            return sets.join(o+[S.box((0,0,.45),(.30,.40,.15),W_,.01)],'mh')
        def mg():
            o=[S.box((0,0,.32),(.52,.42,.64),m['white'],.02),S.box((0,0,-.02),(.66,.58,.05),m['blue'],.02),S.box((0,-.215,.12),(.16,.03,.24),m['ledw'],.008),S.box((0,0,.66),(.56,.46,.05),m['blue'],.012)]
            for z in (.34,.50):
                for x in (-.16,0,.16): o.append(S.box((x,-.215,z),(.11,.02,.09),m['led'],.005))
            return sets.join(o+[S.cyl((-.17,0,.80),(.17,0,.80),.022,m['steel'],16)]+[S.cyl((x*.15,0,.80),(x*.23,0,.80),.095,m['black'],32) for x in (1,-1)]+[S.cyl((0,0,.66),(0,0,.80),.015,m['steel'],12)],'mg')
        MN=[mv(S.add(mh())),mv(S.add(mg()))]; r.resolution_x=r.resolution_y=600; look((0,-8,1.6),(0,0,.40),36*8/1.25); SEG=[(0,4)]; r.use_motion_blur=False
        def pose(t):
            f=t*FPS; k=int(f//48); 
            for i,o in enumerate(MN): place(o,(0,0,0),qt((0,0,1),.5*math.sin((f%48)/48*2*pi)),1 if i==k else 0)
    elif LAY=='prop':
        cube=lambda s,mm: S.box((0,0,0),s,mm,min(s)*.12)
        def share(p): o=bpy.data.objects.new('i',p.data); S.col.objects.link(o); return mv(o)
        def hide(L): 
            for o in L: o.hide_render=True
        cp=[S.add(sets.join([S.box((0,0,0),(.20,.008,.125),m[a],.003),S.box((0,-.005,.028),(.20,.004,.022),m[b],.001),S.box((-.055,-.005,-.03),(.05,.004,.03),m['gold'],.001)],'k')) for a,b in (('blue','black'),('black','blue'))]; hide(cp)
        CARD=[(share(cp[i%2]),rng.uniform(60,1020),rng.uniform(0,1.),nrm(rng.normal(size=3)),rng.uniform(-5,5),rng.uniform(.9,1.5),rng.uniform(-3,1)) for i in range(16)]
        gold=mv(S.add(sets.barbell(S,m,'gold',.62,.36))); gc=[cube((.10,.07,.06),m['gold']),cube((.07,.07,.07),m['gold']),cube((.13,.06,.03),m['gold'])]; hide(gc); GP=U(560,GY:=1500)
        CH=[]
        for i in range(170):
            x=(1 if i%2 else -1)*(.62+rng.uniform(0,.095)); q=.36*math.sqrt(rng.random()); a=rng.uniform(0,6.28); p0=GP+V(x,q*math.cos(a),q*math.sin(a)); CH.append((share(gc[i%3]),p0,V(np.sign(x)*rng.uniform(-.9,1.5),-abs(rng.uniform(.3,3)),(q*math.sin(a))*3+rng.uniform(1.6,5.2)),nrm(rng.normal(size=3)),rng.uniform(-14,14)))
        cf=[cube((.05,.004,.07),m['blue']),cube((.04,.004,.06),paint('cw',(1,.95,.85),.4,emit=.3)),cube((.05,.004,.05),m['gold'])]; hide(cf)
        CF=[(share(cf[i%3]),rng.uniform(-1.9,1.9),rng.uniform(-3,.5),rng.uniform(0,7),nrm(rng.normal(size=3)),rng.uniform(-7,7),rng.uniform(.5,1.0)) for i in range(90)]
        ch=paint('chrome',(.80,.80,.82),.10,metal=1); HB=mv(S.add(sets.chromebell(S,m,.40,.215))); SD=[mv(S.add(sets.dumbbell(S,m,.30,.15))),mv(S.add(sets.dumbbell(S,m,.30,.15)))]; HB.data.set_sharp_from_angle(angle=.36)
        SEG=[(5.75,C['gym']+.1),(C['gold']-.02,C['win']+.15),(C['win']+.05,C['show']+.2),(C['show'],END)]
        def pose(t):
            for o,x,k,ax,an,s,y in CARD: u=t-5.8-k*1.1; p=U(x,0); place(o,V(p[0],y,3.6-u*3.2-.8*u*u),qt(ax,an*u),s*1.5 if 0<u<2 and t<C['gym']+.1 else 0)
            u=t-C['gold']; e=min(1,max(0,(u-.05)/.30)); b=0 if u<.35 else .10*abs(math.sin((u-.35)*11))*math.exp(-(u-.35)*7); on=u>.05 and t<BOOM; sh=.012*math.sin(t*90)*ss((t-BOOM+.35)/.35)
            place(gold,GP+V(sh,0,3.4*(1-e*e)+b),qt((1,0,0),.16)@qt((0,0,1),.42+.5*(1-e))@qt((1,0,0),u),1 if on else 0)
            v=t-BOOM
            for o,p,vel,ax,an in CH: place(o,p+vel*(1-math.exp(-1.6*max(v,0)))/1.6*1.15+V(0,0,-2.9*max(v,0)**2),qt(ax,an*v),1 if 0<=v<1.7 else 0)
            for a0,b0 in ((C['win']+.08,C['show']+.2),(LN['m6']['end']-.9,END+1)):
                if a0<=t<b0 or a0==C['win']+.08: 
                    u=t-a0
                    for o,x,y,z,ax,an,s in CF: p=3.2+z*.9-u*2.6*s-(u*u*.0); place(o,(x+.15*math.sin(t*2+z*5),y,p),qt(ax,an*u),1 if a0<=t<b0 and abs(p)<3.3 and u>0 else 0)
            u=t-C['show']
            for o,x,y,rz,k,s in ((SD[0],215,HY+20,.75,.45,1.25),(SD[1],865,HY+20,-.75,.70,1.25),(HB,540,HY+110,.55,1.0,1.1)):
                e=min(1,max(0,(u-k)/.26)); b=0 if u<k+.26 else .16*abs(math.sin((u-k-.26)*10))*math.exp(-(u-k-.26)*6); spin=.35*math.sin((t-24.5)*1.1)*ss((u-1.8)/.8) if o is HB else 0
                place(o,U(x,y,-.6 if o is HB else 0)+V(0,0,3.6*(1-e*e)+b),qt((1,0,0),.22)@qt((0,0,1),rz+spin+1.2*(1-e)),s if u>k else 0)
        HY=1330
ALL=[f for f in range(int(END*FPS)) if any(a<=f/FPS+1e-6<b for a,b in SEG)] if LAY!='mini' else list(range(96))
for f in (ONLY or ALL[I::N_]):
    fn=f'{OUT}/{f:05d}.png'
    if os.path.exists(fn) and not ONLY: continue
    if r.use_motion_blur:
        for k,d in enumerate((-.5,.5)):
            pose((f+d)/FPS); sc.frame_set(f)
            for o in MV:
                for c in ('location','rotation_quaternion','scale'): o.keyframe_insert(c,frame=f+d)
        for o in MV:
            pass
    pose(f/FPS) if not r.use_motion_blur else None
    if not r.use_motion_blur: sc.frame_set(f)
    else: sc.frame_set(f)
    r.filepath=fn; bpy.ops.render.render(write_still=True)
    for o in MV: o.animation_data_clear()
    print('F',f,flush=True)
print('ALLDONE',flush=True)
