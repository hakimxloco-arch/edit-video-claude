"""Versi CGI 30s: arena hexagon, set bercantum sendiri, teks 3D, bullet-time, motion blur.
cgi.py <folder> <i> <n> [dari hingga]  : render bahagian i daripada n (boleh sambung semula)"""
import sys, math, json, os, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import bpy, numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
from cat import *; import sets
ANIME = os.environ.get('WATAK') == 'anime'
if ANIME: import anime
from mathutils import Vector, Matrix
FPS = 24; pi = math.pi
TL_ = json.load(open(D+'/../audio/cgi_timeline.json')); LN = {l['id']:l for l in TL_['lines']}; ENV = np.array(TL_['env']); WID = np.array(TL_['wide'])
A = lambda i: LN[i]['start']; Z = lambda i: LN[i]['end']; END = TL_['duration']; cut = lambda a,b: (Z(a)+A(b))/2
CUTS = [('hook',0),('vs',cut('a0','m0')),('gym',cut('m0','a1')),('home',cut('a1','m1a')),('gold',cut('m1b','a5')),('win',cut('a5','m5')),('show',cut('m5','m6'))]
MID = LN['a1']['mid']; BOOM = A('a5')+.80; NIGHT = A('m1b')+1.65; LAND = .42
def shot(t):
    i = max(i for i,(n,a) in enumerate(CUTS) if t >= a-1e-6); return CUTS[i][0], CUTS[i][1], (CUTS[i+1][1] if i+1 < len(CUTS) else END)
ss = lambda x: (lambda q: q*q*(3-2*q))(min(1,max(0,x)))
L_ = lambda a,b,q: np.asarray(a,float)*(1-q)+np.asarray(b,float)*q
def back(x,c=1.7): x = min(1,max(0,x)); return 1+(c+1)*(x-1)**3+c*(x-1)**2
rng = np.random.default_rng(3)
sc = bpy.context.scene; w = sc.world = bpy.data.worlds.new('w'); w.use_nodes = True; bg = w.node_tree.nodes['Background']
m = sets.M(); P = sets.Set('prop'); FX = sets.Set('fx'); AR = sets.Set('arena'); cat = anime.Hero() if ANIME else Cat()
MV = []                                   # semua objek bergerak (untuk motion blur)
def mv(o): o.rotation_mode = 'QUATERNION'; MV.append(o); return o
def place(o, loc, R=None, s=1.):
    if s <= .002: o.hide_render = True; return
    o.hide_render = False; o.location = loc; o.scale = (s,)*3 if np.isscalar(s) else s
    if R is not None: o.rotation_quaternion = Matrix(np.asarray(R).tolist()).to_quaternion()
def shared(proto, S): o = bpy.data.objects.new(proto.name, proto.data); S.col.objects.link(o); return o

# ---------- arena
tileA, tileB = sets.paint('tileA',sets.lin('#0A1A5E'),.22,coat=.6), sets.paint('tileB',sets.lin('#1C46DC'),.28,coat=.5)
glow = sets.paint('glow',(.10,.28,1),.5,emit=5); ice = sets.paint('ice',(.55,.72,1),.5,emit=5); dark = sets.paint('dark',(.006,.010,.035),.6)
R0 = .40
def hexmesh(mm):
    o = AR.cyl((0,0,-.5),(0,0,0),R0*.965,mm,6,bev=.018); me = o.data; me.transform(Matrix.Translation((0,0,-.25))); bpy.data.objects.remove(o); 
    for p_ in me.polygons: p_.use_smooth = False
    return me
HX = [hexmesh(tileA), hexmesh(tileB)]; TILE = []
for i in range(-14,15):
    for j in range(-14,15):
        x = R0*math.sqrt(3)*(i+.5*(j%2)); y = R0*1.5*j; d = math.hypot(x,y)
        if d < 6.3:
            o = mv(bpy.data.objects.new('hex', HX[int(rng.random() < .16)])); AR.col.objects.link(o); TILE.append((o,x,y,d,rng.uniform(0,6.28)))
AR.box((0,0,-.62),(16,16,.05),glow,0)
AR.box((0,0,-.9),(60,60,.05),sets.paint('void',(.0055,.0121,.055),1,emit=1),0)
def arc(r, a0, a1, z, rad, mm, S=AR):
    a = np.linspace(a0,a1,48); cu = tube([(math.cos(q)*r,math.sin(q)*r,z) for q in a],[rad]*48,'arc',mm,None); S.add(cu); return mv(cu)
def neon(r, rad, mm, gap=()):
    q = [V(math.cos(k*pi/3)*r,0,math.sin(k*pi/3)*r) for k in range(7)]; return mv(AR.add(sets.join([AR.cyl(q[k],q[k+1],rad,mm,12,bev=0) for k in range(6) if k not in gap],'neon')))
RING = [neon(1.75,.026,ice), neon(2.15,.012,glow,(1,4)), neon(2.75,.040,glow,(0,3)), neon(3.5,.020,ice,(2,5))]
def beam_mat():
    mm = bpy.data.materials.new('beam'); mm.use_nodes = True; N,L = mm.node_tree.nodes,mm.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); ad = N.new('ShaderNodeAddShader'); tr = N.new('ShaderNodeBsdfTransparent'); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (.20,.40,1,1)
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); m1 = N.new('ShaderNodeMath'); m1.operation = 'SUBTRACT'; m1.inputs[0].default_value = 1; m2 = N.new('ShaderNodeMath'); m2.operation = 'POWER'; m2.inputs[1].default_value = 2.5; m3 = N.new('ShaderNodeMath'); m3.operation = 'MULTIPLY'; m4 = N.new('ShaderNodeMath'); m4.operation = 'MULTIPLY'; m4.inputs[1].default_value = .42
    L.new(lw.outputs['Facing'],m1.inputs[1]); L.new(m1.outputs[0],m2.inputs[0]); L.new(tc.outputs['Generated'],sx.inputs[0]); L.new(m2.outputs[0],m3.inputs[0]); L.new(sx.outputs[2],m3.inputs[1]); L.new(m3.outputs[0],m4.inputs[0]); L.new(m4.outputs[0],e.inputs[1]); L.new(tr.outputs[0],ad.inputs[0]); L.new(e.outputs[0],ad.inputs[1]); L.new(ad.outputs[0],o.inputs[0]); return mm
BM = beam_mat(); BEAM = []
for i in range(6):
    v = []; f_ = []
    for k in range(40): a = k*2*pi/40; v += [(math.cos(a)*.10,math.sin(a)*.10,0),(math.cos(a)*.85,math.sin(a)*.85,-6.5)]
    for k in range(40): a,b = 2*k,2*((k+1)%40); f_ += [(a,a+1,b+1),(a,b+1,b)]
    o = mv(AR.add(new_obj('beam',to_mesh('beam',v,f_),BM))); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; BEAM.append(o)
for i in range(18):
    a = i*2*pi/18+.17; r = 7.2; h = 2.2+1.5*((i*7)%5)/4; AR.box((math.cos(a)*r,math.sin(a)*r,h/2),(.42,.16,h),dark,.02,(0,0,a+pi/2)); AR.box((math.cos(a)*(r-.12),math.sin(a)*(r-.12),h/2),(.05,.03,h*.9),ice if i%3==0 else glow,.01,(0,0,a+pi/2))
WAVEL = mv(P.add(arc(1,0,2*pi,0,.016,ice)))
rig = bpy.data.objects.new('rig',None); sc.collection.objects.link(rig)
KEY = [AR.light('AREA',(-2.0,-3.3,3.2),(0,0,1.0),165,1.7,(1,.95,.89)), AR.light('AREA',(2.8,-1.6,1.4),(0,0,1.0),50,1.5,(.42,.60,1)), AR.light('AREA',(1.9,1.9,2.9),(0,0,1.2),190,.9,(.40,.60,1)), AR.light('AREA',(-1.9,1.9,2.9),(0,0,1.2),210,.9,(.85,.93,1))]
KE = [l.data.energy for l in KEY]
for l in KEY: l.parent = rig

# ---------- set gym & rumah: setiap kepingan bergerak sendiri
def pieces(S, drop):
    out = []; i = 0
    for o in list(S.col.objects):
        if o.type == 'LIGHT': continue
        bb = np.array([list(o.matrix_basis@Vector(c)) for c in o.bound_box]); d = bb.max(0)-bb.min(0); c = (bb.max(0)+bb.min(0))/2
        if o in drop or max(d) > 6.5: 
            if S.name == 'gym' or c[2] < 0: bpy.data.objects.remove(o); continue
        q = o.rotation_quaternion.copy() if o.rotation_mode == 'QUATERNION' else o.rotation_euler.to_quaternion(); mv(o)
        ax = nrm(rng.normal(size=3)); out.append((o,V(*o.location),q,V(c[0]*.9+rng.uniform(-1,1),rng.uniform(-.6,.8)+c[1]*.4,rng.uniform(1.4,3.2)),ax,rng.uniform(-3.5,3.5),rng.random(),d))
    return out
HOM, GYM = sets.home(m), sets.gym(m); HP_, GP_ = pieces(HOM,[]), pieces(GYM,[GYM.tread])
WALL = [g[0] for g in GP_ if g[0].data.materials[0].name in ('gwall','panel','mirror','led')]; GP_ = [g for g in GP_ if g[0] not in WALL]
for o in WALL: MV.remove(o); bpy.data.objects.remove(o)
wa, wb_ = sets.planks('kayuA',sets.lin('#D2A06A'),sets.lin('#C9965F')), sets.planks('kayuB',sets.lin('#BF8A54'),sets.lin('#B47E49')); BOARD = []
for i in range(17):
    for j in range(4):
        o = mv(HOM.box((0,0,0),(1.99,.335,.05),wa if (i*3+j)%2 else wb_,.006)); BOARD.append((o,-3.4+j*2+(i%2)*.7,-3.6+i*.342,rng.random()))
SUN = [o for o in HOM.col.objects if o.type=='LIGHT' and o.data.type=='SUN'][0]; HLT = [(o,o.data.energy) for o in HOM.col.objects if o.type=='LIGHT' and o is not SUN]
SKY = [(bpy.data.materials[n].node_tree.nodes['Principled BSDF'],np.array(bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value)[:3]) for n in ('sky','city0','city1')]

# ---------- prop
bells = {x:mv(P.add(sets.chromebell(P,m))) for x in (1,-1)}; bar = mv(P.add(sets.barbell(P,m,'blue',.47,.17))); gold = mv(P.add(sets.barbell(P,m,'gold',.45,.43)))
pr_ = [P.add(sets.dumbbell(P,m,.15,.066)), P.add(sets.chromebell(P,m)), P.add(sets.dumbbell(P,m,.13,.06,'white'))]; ORB = [mv(shared(pr_[i%3],P)) for i in range(12)]
for o in pr_: o.hide_render = True
CHK = []
def cube(S,s,mm): return S.box((0,0,0),s,mm,min(s)*.12)
gc = [cube(P,(.075,.055,.045),m['gold']), cube(P,(.05,.05,.05),m['gold']), cube(P,(.10,.05,.025),m['gold'])]
for i in range(190):
    x = (1 if i%2 else -1)*(.45+rng.uniform(0,.095)); r = .43*math.sqrt(rng.random()); a = rng.uniform(0,6.28); p0 = V(x,-.43+r*math.cos(a),.43+r*math.sin(a))
    CHK.append((mv(shared(gc[i%3],P)),p0,V(np.sign(x)*rng.uniform(.0,1.9),(p0[1]+.43)*4+rng.uniform(-1.5,.6),(p0[2]-.43)*4+rng.uniform(1.3,4.2)),nrm(rng.normal(size=3)),rng.uniform(-14,14)))
for o in gc: o.hide_render = True
sh_ = [cube(P,(.05,.05,.05),tileB), cube(P,(.035,.06,.006),m['white']), cube(P,(.04,.055,.006),m['blue']), cube(P,(.03,.03,.03),ice)]
SHD = [(mv(shared(sh_[i%4],P)),rng.uniform(0,6.28),rng.uniform(.65,2.3),rng.uniform(.1,2.6),nrm(rng.normal(size=3)),rng.uniform(-6,6),rng.uniform(.6,1.5)) for i in range(130)]
for o in sh_: o.hide_render = True
# rumah & gym mini
def mini_home():
    W_,B_ = m['white'],m['blue']; o = [P.box((0,0,.20),(.5,.42,.40),W_,.015), P.box((0,0,-.02),(.66,.58,.05),B_,.02), P.box((0,-.215,.13),(.11,.03,.25),B_,.01), P.box((.18,.05,.60),(.07,.07,.2),W_,.01)]
    for x in (1,-1): o += [P.box((x*.155,0,.50),(.42,.54,.045),B_,.012,(0,x*.72,0)), P.box((x*.16,-.215,.25),(.11,.02,.12),m['ledw'],.006)]
    o += [P.box((0,0,.45),(.30,.40,.15),W_,.01)]; return sets.join(o,'minihome')
def mini_gym():
    o = [P.box((0,0,.32),(.52,.42,.64),m['deep'],.02), P.box((0,0,-.02),(.66,.58,.05),m['white'],.02), P.box((0,-.215,.12),(.16,.03,.24),m['ledw'],.008), P.box((0,0,.66),(.56,.46,.05),m['white'],.012)]
    for z in (.34,.50):
        for x in (-.16,0,.16): o.append(P.box((x,-.215,z),(.11,.02,.09),m['led'],.005))
    o += [P.cyl((-.17,-.0,.80),(.17,0,.80),.022,m['steel'],16)]+[P.cyl((x*.15,0,.80),(x*.23,0,.80),.095,m['blue'],32) for x in (1,-1)]+[P.cyl((0,0,.66),(0,0,.80),.015,m['steel'],12)]
    return sets.join(o,'minigym')
MH, MG = mv(P.add(mini_home())), mv(P.add(mini_gym()))
cp = sets.join([P.box((0,0,0),(.20,.008,.125),m['blue'],.003), P.box((0,-.005,.028),(.20,.004,.022),m['white'],.001), P.box((-.055,-.005,-.03),(.05,.004,.03),m['gold'],.001), P.box((.04,-.005,-.035),(.07,.004,.012),m['white'],.001)],'kad'); P.add(cp); cp.hide_render = True
if ANIME:                                 # garis luar anime pada semua prop & perabot
    done = set()
    for o,t_ in [(o,.0055) for o in list(bells.values())+[bar,gold]+pr_+gc]+[(MH,.012),(MG,.012),(cp,.005)]+[(g[0],.010) for g in HP_+GP_]:
        if o.type == 'MESH' and o.data.name not in done and not any(m_ and m_.name in ('sky','city0','city1','led','ledw') for m_ in (o.data.materials if len(o.data.materials)==1 else [])): done.add(o.data.name); anime.outline_obj(o,t_)
CARD = [mv(shared(cp,P)) for _ in range(16)]
# podium + dumbbell hero yang bercantum
PED = [mv(P.cyl((0,0,0),(0,0,.40),.52,m['white'],96,bev=.03)), mv(P.cyl((0,0,.10),(0,0,.16),.524,ice,96,bev=.004))]
ch = sets.paint('chrome',(.80,.80,.82),.10,metal=1); HERO = [mv(P.cyl((-.123,0,0),(.123,0,0),.016,ch,24))]
for x in (1,-1): HERO += [mv(P.cyl((x*.10,0,0),(x*.150,0,0),.082,ch,64,bev=.010)), mv(P.cyl((x*.152,0,0),(x*.205,0,0),.082,ch,64,bev=.012)), mv(sets.join([P.cyl((x*.205,0,0),(x*.209,0,0),.061,m['black'],48,bev=.001),P.cyl((x*.209,0,0),(x*.212,0,0),.025,m['blue'],32,bev=.001)],'kap'))]
P.add(HERO[3]); P.add(HERO[6]);
for o in HERO+list(bells.values()): o.data.set_sharp_from_angle(angle=.36)
HR_ = [(V(*o.location),o.rotation_quaternion.copy()) for o in HERO]
SIDE = [mv(P.add(sets.dumbbell(P,m,.20,.088))), mv(P.add(sets.dumbbell(P,m,.17,.075)))]

# ---------- teks 3D, setiap huruf satu objek
FNT = bpy.data.fonts.load(D+'/../fonts/anton.ttf'); tw = sets.paint('txtW',(.93,.95,1),.35,coat=.4,emit=.55); tb = sets.paint('txtB',sets.lin('#0B3CFF'),.3,coat=.4,emit=.75)
if ANIME: tw = sets.paint('txtWa',(1,1,1),.5,emit=1.1); tb = sets.paint('txtBa',sets.lin('#0A46F5'),.5,emit=.9)
tg_ = m['gold']
def tcurve(s, ex): 
    c = bpy.data.curves.new('t','FONT'); c.body = s; c.font = FNT; c.size = 1; c.extrude = ex; c.bevel_depth = .008 if ex else 0; c.bevel_resolution = 2; o = bpy.data.objects.new('t',c); sc.collection.objects.link(o); bpy.context.view_layer.update(); return o
def width(s): o = tcurve('H'+s+'H',0); x = o.dimensions.x; bpy.data.objects.remove(o); return x
W0 = width('')
def word(s, h, face=tw, side=tb):
    out = []; tot = width(s)-W0
    for i,c in enumerate(s):
        if c == ' ': continue
        x0 = width(s[:i])-W0; o = tcurve(c,.075); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
        n = len(me.vertices); co_ = np.empty(n*3,np.float32); me.vertices.foreach_get('co',co_); co_ = co_.reshape(-1,3); cx = (co_[:,0].min()+co_[:,0].max())/2; cy_ = (co_[:,1].min()+co_[:,1].max())/2 if c in '-' else .43
        co_ = np.c_[co_[:,0]-cx,-co_[:,2],co_[:,1]-cy_]*h; me.vertices.foreach_set('co',co_.astype(np.float32).ravel()); me.materials.clear(); me.materials.append(face); me.materials.append(side); me.update()
        for p_ in me.polygons: p_.use_smooth = False; p_.material_index = 0 if p_.normal[1] < -.97 else 1
        q = mv(bpy.data.objects.new('L_'+c,me)); FX.col.objects.link(q); out.append((q,(x0+cx-tot/2+(0))*h,(cy_-.43)*h,len(out)))
    return out
TXT = []      # (babak, huruf, z, jarak y, mula, tamat, mod)
def T(sh, s, h, z, y, a, b=None, face=tw, side=tb, mode='drop'):
    if ANIME and z > 1: z += .21
    TXT.append((sh,word(s,h,face,side),z,y,a,b,mode,rng.uniform(-1,1,(len(s),3))))
C_ = dict(CUTS)
T('hook','MANA LEBIH',.40,2.40,.75,2.16); T('hook','BERBALOI?',.50,1.93,.75,2.86,face=tb,side=tw)
T('vs','HOME GYM',.38,2.42,.75,4.10); T('vs','VS',.22,2.13,.75,4.60,face=tb,side=tw); T('vs','MEMBERSHIP',.38,1.82,.75,5.45)
T('gym','EQUIPMENT',.38,2.36,.75,MID+.10); T('gym','LENGKAP',.52,1.88,.75,MID+.55,face=tb,side=tw)
T('home','TAK PERLU',.38,2.36,.75,13.85,17.15,face=tb,side=tw); T('home','KELUAR',.52,1.88,.75,14.12,14.85,face=tb,side=tw); T('home','TUNGGU',.52,1.88,.75,15.22,17.15,face=tb,side=tw)
T('home','BILA-BILA',.42,2.36,.75,17.38,face=tb,side=tw); T('home','MASA',.54,1.86,.75,17.80,face=tb,side=tw)
T('gold','EQUIPMENT',.36,2.28,.75,A('a5')+.02,mode='boom'); T('gold','TAK JAMIN',.38,2.36,.75,BOOM+.22); T('gold','HASIL!',.54,1.86,.75,BOOM+.50,face=tb,side=tw); T('gold','MAHAL',.56,1.80,.75,A('a5')+.32,face=tg_,side=tg_,mode='boom')
T('win','KONSISTENSI',.37,.30,.75,A('m5')+.02)
T('show','DUMBBELL',.42,2.34,.75,A('m6')+1.50); T('show','SET',.46,1.86,.75,A('m6')+1.75,face=tb,side=tw)

# ---------- kamera & render
cam = bpy.data.cameras.new('c'); co = mv(bpy.data.objects.new('c',cam)); sc.collection.objects.link(co); sc.camera = co; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36; cam.dof.use_dof = True
r = sc.render; r.engine = 'CYCLES'; cy = sc.cycles; cy.use_denoising = True; cy.samples = int(os.environ.get('SPP',5)); r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THR',2)); cy.use_adaptive_sampling = False; cy.max_bounces = 3; cy.diffuse_bounces = 1; cy.glossy_bounces = 3
cy.sample_clamp_indirect = 3; cy.sample_clamp_direct = 14; r.use_persistent_data = True; sc.cycles_curves.shape = 'RIBBONS'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - High Contrast'
if ANIME: sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.look = 'None'; sc.view_settings.exposure = float(os.environ.get('EXPO',-.35))
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'; r.image_settings.compression = 40; r.use_motion_blur = os.environ.get('MB','1') == '1'; r.motion_blur_shutter = .5; r.motion_blur_position = 'CENTER'
cat.root.rotation_mode = 'XYZ'

def keys(t, K, d=.30):
    out = {}
    for n in set().union(*[k[1] for k in K]):
        v = np.asarray(K[0][1].get(n, REST[n]), float)
        for a, q in K[1:]:
            if n in q and t > a: v = L_(v, q[n], back((t-a)/d))
        out[n] = v if v.ndim else float(v)
    return out
def mouth(t): i = int(min(len(ENV)-1, max(0, round(t*FPS)))); return ENV[i], WID[i]
def blink(t):
    b = 0
    for q in np.arange(1.45, 40, 2.6): q += .6*math.sin(q*5); b = max(b, 1-abs(t-q)/.09)
    return max(0, b)
CURL = lambda q, x=.37: ((x,-.27+.03*q,.60) if q<=0 else tuple(L_((x+.02,-.24,.58),(x-.05,-.33,.95),q)+V(0,-.09,0)*math.sin(q*pi)))
two = lambda p: dict(hl=p, hr=(-p[0],p[1],p[2]))
HOLD = two((.36,-.33,.74)); DOWN = two((.42,-.12,.56)); OPEN = two((.52,-.22,.82)); UP = two((.45,-.10,1.12)); GRUMP = dict(lid=.28,brow=-.65,smile=-.4); HAPPY = dict(lid=.12,brow=.10,smile=.55)

def act(name, t, a, b):
    """pose kucing + kamera (az darjah, jarak, tinggi, sasaran) ; e = amplitud gelombang lantai"""
    u = t-a; q = u/(b-a); o, wd = mouth(t); F = dict(GRUMP); hold = 'none'; roll = 0; lens = 50
    base = dict(hroll=.05*math.sin(t*1.1+1), hpitch=-.06*o+.02*math.sin(t*2.3), sq=.012*math.sin(t*3.2)-.03*o, tail=.7*math.sin(t*2.2), hx=.012*math.sin(t*1.6), side=.03*math.sin(t*1.6)); look = .10*math.sin(t*1.5)
    if name == 'hook':
        v = u-LAND; z = 1.9*(1-(u/LAND)**2) if v < 0 else 0; base['z'] = z; c = 1-ss((v-.18)/.45) if v>0 else .35
        lp = two((.40,-.34,.34)); up_ = two((.47,-.06,1.08)); k = keys(v,[(-9,up_),(-.02,lp),(.50,HOLD),(1.75,dict(hr=(-.34,-.40,.95),hl=(.42,-.14,.58))),(2.35,dict(hl=(.50,-.24,.86),hr=(-.50,-.24,.86)))],.26)
        if v > 0: base['hip'] = .17*c; base['lean'] = .30*c; base['hy'] = .06*c; base['hpitch'] += .22*c; base['sq'] += .24*math.exp(-v*6)*math.cos(v*15)
        else: base['sq'] = -.12
        F.update(lid=.40*c+.24*(1-c) if v>0 else .05, brow=-.8 if q<.5 else -.5); hold = 'bells' if v < 1.70 else 'none'
        s = ss((u-.35)/2.2); az = -34+50*s; d = 2.6+1.05*s; h = .26+1.0*s; tg = V(0,0,.75+.50*s+z*.80); lens = 42+6*s; roll = -.10*(1-s)
    elif name == 'vs':
        k = keys(u,[(0,DOWN),(.06,dict(hr=(-.50,-.26,.80),hyaw=-.22,gx=-.22)),(1.20,dict(hl=(.50,-.26,.80),hyaw=.24,gx=.22)),(2.35,dict(hyaw=0,gx=0,hroll=.12,hl=(.50,-.26,.86),hr=(-.50,-.26,.74)))]); F.update(brow=-.35,lid=.20); hold = 'mini'
        az = L_(-26,20,ss(q)); d = 3.95-.25*q; h = 1.25-.25*math.sin(q*pi); tg = V(0,0,1.24); roll = .03*math.sin(u*1.3)
    elif name == 'gym':
        g = ss((t-a)/1.9); c = .5-.5*math.cos(max(0,u-.5)*3.9); k = two(CURL(c,.31)); base['lean'] = -.10*c; hold = 'bar'; F.update(brow=-.85,lid=.30-.12*c,smile=-.3+.6*ss((t-MID)*2)); look *= .4
        s = ss((t-MID+.2)/1.8); az = 52-62*g-14*s; d = 4.9-1.1*g; h = 2.1-1.05*g; tg = V(0,.0,1.02+.24*g)
    elif name == 'home':
        g = ss(u/1.5); t2 = t-A('m1b'); c = .5-.5*math.cos(max(0,t2)*3.7); hold = 'bells' if t2 > -.12 else 'none'; F = dict(HAPPY); s = ss((t-NIGHT)/1.8)
        if t2 < -.12: k = keys(u,[(0,DOWN),(.15,{**OPEN,'hroll':-.08}),(1.45,dict(hr=(-.42,-.16,.58),hl=(.40,-.36,.98),hroll=.10))],.3)
        elif t < NIGHT: k = dict(hip=.15*c,hy=.06*c,lean=.22*c,ftl=(.21,-.03,0),ftr=(-.21,-.03,0),fyl=.35,fyr=-.35,**two((.38,-.30-.06*c,.76-.12*c))); base['hx'] = 0
        else: c = .5-.5*math.cos((t-NIGHT)*4.2); k = dict(hl=CURL(c),hr=tuple(V(-1,1,1)*CURL(1-c))); base['side'] = .05*(c-.5); F.update(brow=-.25,smile=.35)
        az = 40*(1-g)-10-16*s+ (6*(u-1.5) if u>1.5 else 0)*(1-s*.6); d = 6.2-2.4*g; h = 3.6-2.45*g; tg = V(0,0,.9+.34*g)
    elif name == 'gold':
        x = t-BOOM; e = ss(u/.35)*(x<0); tr = .012*math.sin(u*75)*e; F.update(brow=-1.0,lid=.40,smile=-.6); hold = 'gold'
        if x < 0: k = dict(two((.24,-.41,.45+.02*e)),lean=.32+.05*e,hy=.12+.03*e,hip=.10-.03*e,ftl=(.2,0,0),ftr=(-.2,0,0),pl=(1,.5,.3),pr=(-1,.5,.3),side=tr*1.5); base['hx'] = tr; base['hpitch'] = -.14; base['lift'] = .02*e*abs(math.sin(u*9))
        else: y = back(x/.22); k = dict(two(tuple(L_((.24,-.41,.45),(.50,-.14,1.02),y))),lean=.37-.52*y+.12*ss((x-.35)/.4),hy=.15*(1-y),hip=.07*(1-y),ftl=(.2,0,0),ftr=(-.2,0,0)); F = dict(lid=.0,brow=.45,smile=-.5); base['hpitch'] = -.10
        look *= .3; az = 18-26*q; d = 3.9-.55*ss(u/.9)+.35*ss(x/.3); h = .55+.35*q; tg = V(0,0,1.16); roll = .04*math.sin(q*3)
    elif name == 'win':
        v = u-.10; T0 = b-a-.42; z = 0 if v<0 else .62*back(v/.30,1.2)+.05*math.sin(v*2) if u<T0 else .66*max(0,1-((u-T0)/.24)**2); base['z'] = z; ld = u-T0-.24
        base['sq'] += .16*math.exp(-((u-.05)/.06)**2)+(.2*math.exp(-ld*8)*math.cos(ld*16) if ld>0 else 0); air = min(1,z/.5)
        k = keys(u,[(0,HOLD),(.06,UP)],.22); k['ftl'] = (.19,-.10,.03*air); k['ftr'] = (-.19,.04,-.06*air); k['fpl'] = .5*air; F.update(brow=-.6,lid=.15,smile=.7); hold = 'bells'; look = 0
        g = ss((u-.12)/(b-a-.45)); az = -8+368*g; d = 3.45-.35*math.sin(g*pi); h = .55+.75*math.sin(g*pi); tg = V(0,0,1.0+z*.45); lens = 44; base['wind0'] = -.25*air
    else:
        a6 = A('m6'); g = ss((t-a6-.95)/1.5); k = keys(u,[(0,DOWN),(1.15,dict(hl=(.42,-.36,.72),hr=(-.42,-.36,.72))),(3.3,dict(hl=(.40,-.12,.58),hr=(-.40,-.12,.58))),(END-a-1.9,dict(hr=(-.44,-.22,1.10),hroll=-.08))],.35); base['y'] = .05
        F.update(brow=-.3,lid=.20,smile=.4,gz=.10 if .9<u<3 else 0); base['hpitch'] += .10*(ss((u-.9)*4)-ss((u-3)*4)); hold = 'show'
        az = -58+58*g+4*math.sin(t*.7)*g; d = 1.35+2.85*g; h = .62+.62*g; tg = L_((0,-1.12,.50),(0,-.35,1.16),g); lens = 50; roll = -.12*(1-g)
        if u > END-a-1.5: k['hr'] = np.array(k['hr'])+V(.07*math.sin(u*14),0,0)
    if ANIME:
        k['hand'] = dict(bells='fist',bar='fist',gold='fist',mini='tray').get(hold,'open'); tg = tg+V(0,0,.09)
        if name == 'gold' and t < BOOM: k['hand'] = 'fist'; k['hip'] = k['hip']+.15; k['lean'] = k['lean']+.18
        elif name == 'gold': k['hand'] = 'open'
        F['brow'] = F['brow']*.55; F['lid'] = F['lid']*.55 if F['lid'] < .5 else F['lid']; F['smile'] = F['smile']+(.65 if name != 'gold' else .1); base['tail'] = 0
    # whip pan di setiap potongan
    if name != 'hook': az += 95*max(0,1-u/.26)**3
    if name != 'show': az -= 95*max(0,1-(b-t)/.20)**3
    ar = math.radians(az); base['hyaw'] = look
    if name != 'win': tw_ = max(-60,min(60,az)); base['yaw'] = math.radians(tw_*.45); base['hyaw'] += math.radians(tw_*.45)
    else: base['yaw'] = 0
    p = {**base, **F}; 
    for n_,v_ in k.items(): p[n_] = v_ if isinstance(v_,str) else v_+base[n_]*(.5 if n_ == 'hroll' else 1) if n_ in ('hyaw','hroll') else v_
    p['open'] = float(np.clip(o,0,1)); p['wide'] = float(wd); p['lid'] = max(p['lid'], blink(t)*.98)
    if name == 'home': p['z'] = p.get('z',0)+.038
    shake = sum(s*math.exp(-(t-x)*6)*(t>x) for x,s in ((LAND,.055),(BOOM,.05),(C_['win']+.05,.015),(C_['show']+.70,.012)))
    pos = tg*V(1,1,0)+V(math.sin(ar)*d,-math.cos(ar)*d,h)+V(math.sin(t*91),0,math.sin(t*113))*shake+V(.010*math.sin(t*1.9),0,.008*math.sin(t*2.3))
    return p, hold, pos, tg, lens, roll, ar, d

def look_at(pos, tg, roll): R = (Vector(tg)-Vector(pos)).to_track_quat('-Z','Y'); return R@Matrix.Rotation(roll,3,'Z').to_quaternion()
def fly(L, u, gap, dur=.42, out=None):
    for i,(o,loc,q,off,ax,sp,rn,d) in enumerate(L):
        e = min(1,max(0,(u-gap*rn)/dur)); f = back(e,1.3); o.hide_render = e <= 0
        if e > 0: o.location = loc+off*(1-f); o.rotation_quaternion = Matrix.Rotation(sp*(1-f),3,Vector(ax)).to_quaternion()@q; o.scale = (min(1,.15+e*1.6),)*3
body_at = lambda p: V(p.get('x',0)+p.get('hx',0), p.get('y',0)+p.get('hy',0), p.get('z',0)-p.get('hip',0))

def apply(t, lite=False):
    n, a, b = shot(t); u = t-a; p, hold, pos, tg, lens, roll, ar, d = act(n,t,a,b); lift = p.pop('lift',0); w0 = p.pop('wind0',0)
    t2 = max(a,t-1.5/FPS); p2 = act(n,t2,a,b)[0]; dv = body_at(p)-body_at(p2); p['wind'] = np.clip(-dv*7,-.75,.75)+V(.10*math.sin(t*2.1),.06*math.sin(t*1.7),w0); cat.lite = lite; cat.pose(**p)
    co.location = pos; co.rotation_quaternion = look_at(pos,tg,roll); cam.lens = lens
    if not lite:
        cam.dof.aperture_fstop = {'home':5.,'show':2.8 if t<A('m6')+1.4 else 4.}.get(n,4.); foc = V(0,-.2,1.05+p.get('z',0)) if n != 'show' else L_((0,-1.12,.50),(0,-.55,1.0),ss((t-A('m6')-.95)/1.5)); cam.dof.focus_distance = max(.4,float(np.linalg.norm(pos-foc)))
        if ANIME:
            cam.dof.aperture_fstop *= 2; dy = .5+.5*math.cos(2*pi*min(1,max(0,(t-NIGHT)/(b-NIGHT-.1)))) if n == 'home' else 0
            if n == 'home': anime.set_tint(Lit=L_((.52,.62,1.02),(1.34,1.28,1.2),dy),Shade=L_((.40,.50,1.05),(1.2,1.1,1.2),dy),Rim=L_((.35,.6,1.3),(1.3,1.2,1.0),dy))
            else: anime.set_tint(Lit=(1.28,1.26,1.27),Shade=(.92,.92,1.3),Rim=(1.3,.85,.25) if n == 'gold' else (.30,.60,1.5))
        rig.rotation_euler = (0,0,ar*.8 if n != 'win' else ar)
        HOM.col.hide_render = n != 'home'; GYM.col.hide_render = n != 'gym'; k = {'home':.0,'gold':.72,'gym':1.0}.get(n,1.)
        for l,e in zip(KEY,KE): l.data.energy = e*k; l.hide_render = k == 0
        AR.col.hide_render = n == 'home'; st = ((.010,.022,.10),.55); 
        if n == 'home':
            # siang -> senja -> malam -> pagi
            x = max(0,(t-NIGHT)/(b-NIGHT-.1)); x = min(1,x); day = .5+.5*math.cos(2*pi*x); dusk = math.exp(-((x-.28)/.12)**2)+math.exp(-((x-.75)/.12)**2)
            SUN.rotation_euler = (Vector((0,0,0))-Vector((-3-7*x*2+(14 if x>.5 else 0),7,6.2-3.5*min(1,dusk)))).to_track_quat('-Z','Y').to_euler(); SUN.data.energy = 5.5*max(day**1.5,.35*dusk)+.02; SUN.data.color = L_((1,.86,.68),(1,.42,.16),min(1,dusk))
            for o,e in HLT: o.data.energy = e*(.42+.58*day); o.data.color = L_((.45,.6,1),(1,.92,.84),day)
            for i,(nd,c) in enumerate(SKY): nd.inputs['Emission Color'].default_value = (*(L_(c*.05 if i==0 else c*.10,c,day)+V(1,.24,.05)*min(1,dusk)*(.75 if i==0 else .2)),1)
            st = (L_((.10,.18,.6),(.75,.86,1),day),.15+.30*day)
        bg.inputs[0].default_value = (*st[0],1); bg.inputs[1].default_value = st[1]
    root = Matrix.Translation((p.get('x',0),p.get('y',0),p.get('z',0)))@Matrix.Rotation(p.get('yaw',0),4,'Z'); G = lambda v: V(*(root@Vector(v)))
    # lantai hexagon: gelombang + denyut
    if n != 'home':
        waves = [(LAND,.55,3.4),(A('m0')+.05,.10,3.0),(C_['gym']+.1,.32,3.2),(MID+.1,.12,3.4),(BOOM,.45,3.8),(C_['win']+.10,.16,3.0),(C_['show']+.30,.30,3.2)]
        for o,x,y,dd,ph in TILE:
            z = .022*math.sin(t*1.6+ph)*ss((dd-1.1)/1.0)+.05*ss((dd-3.2)/2)*math.sin(dd*1.4-t*1.8)
            for w0_,am,sp in waves:
                if 0 < t-w0_ < 2.2: s = (t-w0_)*sp; z += am*math.exp(-((dd-s)/.38)**2)*math.exp(-(t-w0_)*1.1)*ss((dd-.55)/.7)
            z += .55*ss((dd-4.6)/1.6)*(.5+.5*math.sin(ph*3)); 
            if hold == 'show' and math.hypot(x,y+1.0) < .60: z = -.03
            o.location = (x,y,z)
        yr = ar*(.85 if n != 'win' else 1); pul = 1+.05*math.sin(t*2*pi*118/60/2)
        for i,o in enumerate(RING): o.location = Rz(yr)@V(0,(2.6,3.0,3.5,4.3)[i],1.42); o.rotation_quaternion = Matrix((Rz(yr)@Ry((.22,-.35,.18,-.12)[i]*t+i*.4)).tolist()).to_quaternion(); o.scale = (pul if i%2==0 else 2-pul,)*3
        for i,o in enumerate(BEAM): an = i*pi/3+.5; o.location = (math.cos(an)*3.6,math.sin(an)*3.6,5.6); o.rotation_quaternion = Matrix((Rz(an)@Ry(-.30+.22*math.sin(t*.9+i*1.7))@Rx(.18*math.sin(t*.7+i))).tolist()).to_quaternion()
    for o in [WAVEL]:
        s = min((t-x for x in (LAND,BOOM,C_['win']+.10) if t>x), default=9); place(o,(0,0,.05),None,.4+s*3.6 if s<.9 and n!='home' else 0)
        if not o.hide_render: o.scale = (.4+s*3.6,)*2+(max(.05,1-s),)
    # barang di tangan
    for x in (1,-1):
        w_, dd = cat.grip[x]; bells[x].hide_render = hold != 'bells'
        if hold == 'bells': o = bells[x]; mm_ = root@M4(Ry(x*.10)@Rz(x*.22), w_+V(0,-.015,0)); o.location, o.rotation_quaternion = mm_.to_translation(), mm_.to_quaternion()
    bar.hide_render = hold != 'bar'
    if hold == 'bar': mm_ = root@M4(Rx(t*.4),(cat.grip[1][0]+cat.grip[-1][0])/2+V(0,-.02,0)); bar.location, bar.rotation_quaternion = mm_.to_translation(), mm_.to_quaternion()
    # mini rumah / gym + kad keahlian
    for o,x,t0,sg in ((MH,-1,A('m0')+.12,1),(MG,1,A('m0')+1.28,-1)):
        e = back((t-t0)/.42) if hold == 'mini' else 0; g_ = G(cat.grip[x][0]); place(o,g_+V(-x*.035,-.05,.115+.02*math.sin(t*3+x)),Rz(sg*(1-e)*5+.5*math.sin(t*1.2)+ar*.8),.44*e)
    for i,o in enumerate(CARD):
        s = t-(A('m0')+1.95)-i*.045; e = back(s/.35) if hold == 'mini' else 0; an = i*2*pi/16+t*1.5; place(o,V(math.cos(an)*1.02,math.sin(an)*1.02,.36+.10*math.sin(an*2+t*2)+.5*(1-min(1,max(0,e)))),Rz(an+pi/2)@Rx(.25),e)
    # cincin dumbbell mengelilingi kucing
    for i,o in enumerate(ORB):
        s = t-MID-.12-i*.05; e = back(s/.4) if n == 'gym' else 0; an = i*2*pi/12+t*1.25; rr = 1.12+1.2*(1-min(1,e)); place(o,V(math.cos(an)*rr,math.sin(an)*rr,.52+.18*math.sin(an+.6)+.05*math.sin(t*3+i)),Rz(an+t)@Ry(.5*math.sin(t*2+i)),e)
    if n == 'gym': fly(GP_,u-.10,1.15)
    if n == 'home':
        fly(HP_,u-.12,.85)
        for o,x,y,rn in BOARD: e = back((u+.10-(math.hypot(x,y))*.10-rn*.10)/.35,1.2); o.hide_render = e <= .01; o.location = (x,y,-.025-1.1*(1-e)); o.rotation_quaternion = Matrix.Rotation((1-e)*1.4,3,'X').to_quaternion()
    # barbell emas pecah
    x = t-BOOM; gold.hide_render = not (n == 'gold' and x < 0)
    if n == 'gold':
        R_ = Matrix.Rotation(p.get('yaw',0),3,'Z'); gold.location = R_@Vector((p['hx'],-.43,.43+lift)); gold.rotation_quaternion = R_.to_quaternion()
    for o,p0,v0,ax,sp in CHK:
        o.hide_render = not (n == 'gold' and x >= 0)
        if not o.hide_render:
            R_ = np.array(Matrix.Rotation(p.get('yaw',0),3,'Z')); q0,vv = R_@p0,R_@v0; pz = q0[2]+vv[2]*x-4.9*x*x; tl = (vv[2]+math.sqrt(vv[2]**2+19.6*max(q0[2]-.03,0)))/9.8
            if x > tl: y = x-tl; vz = .32*(9.8*tl-vv[2]); pz = .03+max(0,vz*y-4.9*y*y); h_ = tl+min(y,.5)*.35
            else: h_ = x
            place(o,V(q0[0]+vv[0]*h_,q0[1]+vv[1]*h_,max(pz,.03)),np.array(Matrix.Rotation(sp*h_,3,Vector(ax))),1.)
    # serpihan (mendarat, bullet-time, penutup)
    for i,(o,an,rr,hh,ax,sp,vz) in enumerate(SHD):
        s = 0; loc = (0,0,-5)
        if n == 'hook' and t > LAND: y = t-LAND; s = max(0,1-y/1.15); f = 1-math.exp(-y*3.2); loc = V(math.cos(an)*(.3+rr*f),math.sin(an)*(.3+rr*f),.05+hh*1.0*f*vz*.8-.9*y*y)
        elif n == 'win': y = u-.10; f = 1-math.exp(-max(0,y)*6); s = min(1,max(0,y*9)); loc = V(math.cos(an+y*.12)*(.35+rr*f),math.sin(an+y*.12)*(.35+rr*f),.05+hh*f-.05*y); y *= .25
        elif n == 'show': y = u+1; s = 1; loc = V(math.cos(an)*(.6+rr*.8),math.sin(an)*(.6+rr*.8)+.3,(hh*1.3+3-vz*.55*y)%3.4); y *= .5
        if loc[2] < .02 and s: loc[2] = .02
        if ANIME and s:                       # jangan lalu di depan muka
            fc = body_at(p)+V(0,-.1,1.45); r_ = fc-pos; q_ = np.dot(V(*loc)-pos,r_)/np.dot(r_,r_); s *= ss((np.linalg.norm(V(*loc)-pos-r_*q_)-.26*max(.2,q_))/.08) if 0 < q_ < 1.05 else 1
        place(o,loc,np.array(Matrix.Rotation(sp*(y if s else 0),3,Vector(ax))),s)
    # podium & dumbbell hero
    e = ss((u-.02)/.40) if hold == 'show' else 0
    for i,o in enumerate(PED): place(o,(0,-1.0,(.20,.13)[i]-.5*(1-e)),None,1. if e>0 else 0)
    s0 = u-.45; spin = .55+u*.75; Rh_ = Rz(spin); hc = V(0,-1.12,.40+.086)
    for i,o in enumerate(HERO):
        l0,q0 = HR_[i]; x = 0 if i==0 else (1 if i<4 else -1); j = 0 if i==0 else (i-1)%3+1; f = 1-back((s0-j*.25+.10)/.26,1.0) if hold=='show' else 1; vis = hold=='show' and s0-j*.25+.10 > -.42
        gap = V(x*(.05+.16*j)*(ss((-(s0-j*.25+.10))/.3+1) if f>=1 else f),0,0); up_ = .10*ss(1-(s0-.85)/.3)
        o.hide_render = not vis
        if vis: o.location = hc+V(0,0,up_)+Rh_@(l0+gap+(V(0,0,.5*max(0,-s0*2)) if j==0 else 0)); o.rotation_quaternion = Matrix((Rh_@Rx(f*3)).tolist()).to_quaternion()@q0
    for i,(o,at) in enumerate(zip(SIDE,((-.31,-.84,.49),(.32,-.82,.477)))): f = back((u-1.75-i*.2)/.4); place(o,V(*at)+V(0,0,1.4*(1-f)),Rz((-.35,.3)[i]+(1-f)*3),1. if hold=='show' and u>1.75+i*.2 else 0)
    # teks 3D
    for (sh,L,z,y,t0,t1,mode,rv) in TXT:
        for o,x,dz,i in L:
            s = t-t0-i*.035
            if sh != n or s <= 0 or (t1 and t > t1+.16): o.hide_render = True; continue
            e = back(s/.30,2.0); f = 1-ss((t-t1)/.16) if t1 else 1; ya = ar*(.92 if n != 'win' else 1)
            if mode == 'ring': 
                rad = 1.06; an = ya+x/rad*.98; place(o,V(math.sin(an)*rad,-math.cos(an)*rad,z+.05*math.sin(t*4+i*.5)+.9*(1-e)),Rz(an)@Rx(-.10+(1-e)*2),max(.01,min(1,e))); continue
            R_ = Rz(ya); loc = R_@V(x,y,0)+V(0,0,z+dz+.55*(1-e)); Rl = R_@Rx((1-e)*-1.6)
            if mode == 'boom' and t > BOOM: g_ = t-BOOM; loc = loc+R_@V(x*1.6+rv[i][0]*.5,-.7+rv[i][1]*.5,1.2+rv[i][2])*g_*1.5-V(0,0,4.9*g_*g_); Rl = Rl@Rx(rv[i][0]*9*g_)@Rz(rv[i][1]*7*g_); loc[2] = max(loc[2],.1)
            place(o,loc,Rl,max(.01,min(1,e)*f))
    return n

VIS = lambda: [o for o in MV if not o.hide_render]
def snap(): return {o.name:(tuple(o.location),tuple(o.rotation_quaternion),tuple(o.scale)) for o in VIS()}
keyed = []
def set_frame(f):
    global keyed
    for o in keyed: o.animation_data_clear()
    for a_ in list(bpy.data.actions): bpy.data.actions.remove(a_)
    keyed = []; t = f/FPS; n = shot(t)[0]
    if not r.use_motion_blur: return apply(t)
    S_ = []
    for dt in (-.5,.5):
        t_ = t+dt/FPS; ok = 0 <= t_ < END and shot(t_)[0] == n; 
        if ok: apply(t_,True); S_.append((snap(),tuple(cat.root.location),tuple(cat.root.rotation_euler)))
        else: S_.append(None)
    apply(t); now = snap(); sc.frame_set(10)
    apply(t); q_ = []
    for o in VIS():
        c = now[o.name]; e = [(s[0].get(o.name) if s else None) for s in S_]
        if all(x is None or max(abs(i-j) for A_,B_ in zip(x,c) for i,j in zip(A_,B_)) < 2e-3 for x in e): continue
        q_.append((o,e,c))
    for o,e,c in q_:
        for fr,x in ((9,e[0]),(10,c),(11,e[1])):
            if x is None: continue
            o.location, o.scale = x[0], x[2]; qn = x[1] if sum(i*j for i,j in zip(x[1],c[1])) >= 0 else tuple(-i for i in x[1]); o.rotation_quaternion = qn
            for ch_ in ('location','rotation_quaternion','scale'): o.keyframe_insert(ch_,frame=fr)
        o.location, o.rotation_quaternion, o.scale = c; keyed.append(o)
    c = (tuple(cat.root.location),tuple(cat.root.rotation_euler))
    for fr,x in ((9,S_[0] and S_[0][1:]),(10,c),(11,S_[1] and S_[1][1:])):
        if x: cat.root.location, cat.root.rotation_euler = x; cat.root.keyframe_insert('location',frame=fr); cat.root.keyframe_insert('rotation_euler',frame=fr)
    cat.root.location, cat.root.rotation_euler = c; keyed.append(cat.root); return n
def render(f, path, res=960):
    r.resolution_y = res; r.resolution_x = res*9//16; cy.seed = f; set_frame(f); r.filepath = path; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out,exist_ok=True); F = int(END*FPS); res = int(os.environ.get('RES',960))
    if sys.argv[2] == 'f': L = [int(x) for x in sys.argv[3].split(',')]; 
    else:
        i,n_ = int(sys.argv[2]),int(sys.argv[3]); L = [f for f in (range(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else range(F)) if (f//24)%n_ == i]
    for f in L:
        p = f'{out}/{f:05d}.png'
        if os.path.exists(p): continue
        t = time.time(); render(f,p,res); print('F',f,shot(f/FPS)[0],round(time.time()-t,2),flush=True)
