import bpy, bmesh, math, numpy as np
from mathutils import Matrix, Vector
from util import mat, lin, new_obj, to_mesh, V, eye_mat
import sdf; from sdf import cone, ell
BLUE, DEEP, WHITE = lin('#1C46DC'), lin('#0C1B55'), np.array((.86,.88,.92))
class Set:
    def __init__(s, name): s.col = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(s.col); s.name = name
    def add(s, o):
        for c in list(o.users_collection): c.objects.unlink(o)
        s.col.objects.link(o); return o
    def box(s, c, d, m, bev=.02, rot=(0,0,0)):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=d, verts=bm.verts)
        if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, min(d)*.49), segments=4, profile=.5, affect='EDGES')
        me = bpy.data.meshes.new('box'); bm.to_mesh(me); bm.free(); me.shade_smooth()
        o = s.add(new_obj('box', me, m)); o.location = c; o.rotation_euler = rot; return o
    def cyl(s, a, b, r, m, n=40, r2=None, bev=.006):
        a, b = Vector(a), Vector(b); d = b-a; bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=d.length)
        if bev: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if len(e.link_faces)==2 and any(len(f.verts)>4 for f in e.link_faces)], offset=bev, segments=3, affect='EDGES')
        me = bpy.data.meshes.new('cyl'); bm.to_mesh(me); bm.free(); me.shade_smooth()
        o = s.add(new_obj('cyl', me, m)); o.location = (a+b)/2; o.rotation_mode='QUATERNION'; o.rotation_quaternion = Vector((0,0,1)).rotation_difference(d); return o
    def blob(s, pr, m, res=.015, at=(0,0,0), post=None):
        v,f,c = sdf.mesh(pr, res, post=post); o = s.add(new_obj('blob', to_mesh('blob', v,f,c), m)); o.location = at; return o
    def light(s, kind, loc, tgt, e, size=1, col=(1,1,1), sy=None):
        l = bpy.data.lights.new('l', kind); l.energy = e; l.color = col
        if kind=='AREA':
            l.size = size
            if sy: l.shape='RECTANGLE'; l.size_y = sy
        elif kind=='SUN': l.angle = size
        o = s.add(bpy.data.objects.new('l', l)); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera = False; return o

def join(objs, name):
    """gabung kepada satu prop, pusat 0"""
    dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new(); mats = []
    for o in objs:
        o_m = Matrix.LocRotScale(o.location, o.rotation_quaternion if o.rotation_mode=='QUATERNION' else o.rotation_euler, o.scale)
        i = mats.index(o.data.materials[0]) if o.data.materials[0] in mats else (mats.append(o.data.materials[0]) or len(mats)-1)
        n = len(bm.faces); me = o.data.copy(); me.transform(o_m); bm.from_mesh(me); bm.faces.ensure_lookup_table()
        for f in bm.faces[n:]: f.material_index = i
        bpy.data.objects.remove(o)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    return bpy.data.objects.new(name, me)

def paint(n, c, r=.45, **k): return mat(n, c, r, **k)
def M():
    return dict(blue=paint('blue',BLUE,.35,coat=.3), deep=paint('deep',DEEP,.5), white=paint('white',WHITE,.45), black=paint('black',(.015,.017,.025),.45,coat=.1),
        steel=paint('steel',(.75,.77,.8),.22,metal=1), gold=paint('gold',(1,.62,.16),.2,metal=1), rubber=paint('rubber',(.03,.035,.05),.75,bump=.4,bscale=60),
        led=paint('led',(.25,.45,1),.5,emit=9), ledw=paint('ledw',(.9,.95,1),.5,emit=6), leaf=paint('leaf',(.07,.27,.09),.45), pot=paint('pot',(.8,.82,.86),.5),
        sofa=paint('sofa',lin('#2A55DD'),.85,sheen=.4,bump=.4,bscale=90), rug=paint('rug',(.78,.82,.9),.95,sheen=.4,bump=.8,bscale=60), fab=paint('fab',(.88,.9,.95),.9,sheen=.3))
def dumbbell(S, m, L=.15, r=.062, plate='blue'):
    o = [S.cyl((-L*.62,0,0),(L*.62,0,0),.0135,m['steel'],24)]
    for x in (1,-1):
        o += [S.cyl((x*L*.52,0,0),(x*L*.80,0,0),r,m[plate],40,bev=.012), S.cyl((x*L*.80,0,0),(x*L*1.02,0,0),r*.82,m['white' if plate!='gold' else 'gold'],40,bev=.01), S.cyl((x*L*1.0,0,0),(x*L*1.08,0,0),r*.35,m['steel'],24)]
    return join(o, 'dumbbell')
def chromebell(S, m, L=.205, r=.082):
    ch=paint('chrome',(.80,.80,.82),.10,metal=1); o=[S.cyl((-L*.6,0,0),(L*.6,0,0),.016,ch,24)]
    for x in (1,-1): o+=[S.cyl((x*.10,0,0),(x*L,0,0),r,ch,64,bev=.012), S.cyl((x*L,0,0),(x*(L+.004),0,0),r*.74,m['black'],48,bev=.001), S.cyl((x*(L+.004),0,0),(x*(L+.006),0,0),r*.30,m['blue'],32,bev=.001)]
    return join(o,'chromebell')
def barbell(S, m, plate='blue', w=.62, r=.19):
    o = [S.cyl((-w-.17,0,0),(w+.17,0,0),.014,m['steel'],24)]
    for x in (1,-1):
        o += [S.cyl((x*w,0,0),(x*(w+.05),0,0),r,m[plate],56,bev=.015), S.cyl((x*(w+.055),0,0),(x*(w+.095),0,0),r*.76,m['white' if plate!='gold' else 'gold'],56,bev=.012), S.cyl((x*(w-.02),0,0),(x*w,0,0),.035,m['steel'],24)]
    return join(o, 'barbell')

def planks(name, a, b):
    m = bpy.data.materials.new(name); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links; p=N['Principled BSDF']; p.inputs['Roughness'].default_value=.38
    tc=N.new('ShaderNodeTexCoord'); br=N.new('ShaderNodeTexBrick'); br.inputs['Color1'].default_value=(*a,1); br.inputs['Color2'].default_value=(*b,1); br.inputs['Mortar'].default_value=(*(np.array(a)*.35),1)
    br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=1.4; br.inputs['Row Height'].default_value=.17; br.inputs['Mortar Size'].default_value=.004
    L.new(tc.outputs['Object'],br.inputs['Vector']); L.new(br.outputs['Color'],p.inputs['Base Color']); return m
def plant(S, m, at, h=1., seed=0):
    rng=np.random.default_rng(seed); x,y,_=at
    S.cyl((x,y,0),(x,y,.34*h),.13*h,m['pot'],r2=.18*h,bev=.015)
    for i in range(15):
        a=i*2.4; r=rng.uniform(.16,.42)*h; z=.5*h+rng.uniform(.1,.75)*h; tip=V(math.cos(a)*r,math.sin(a)*r,z)
        S.cyl((x,y,.3*h),tuple(V(x,y,0)+tip*V(.75,.75,.95)),.008,m['leaf'],8,bev=0)
        d=tip/np.linalg.norm(tip)+V(math.cos(a),math.sin(a),0)*.6; d/=np.linalg.norm(d); sx=np.cross(d,V(0,0,1)); sx/=np.linalg.norm(sx)
        S.blob([ell((0,0,0),(.075*h,.17*h,.012),(0,0,0),.01,np.c_[sx,d,np.cross(sx,d)])],m['leaf'],.012,(x+tip[0],y+tip[1],tip[2]))
def home(m):
    S=Set('home'); fl=planks('kayu',lin('#C9965F'),lin('#B9834E')); wall=paint('wall',lin('#CFDCF6'),.8)
    S.box((0,0,-.05),(9,7,.1),fl,0); 
    S.box((-2.75,2.0,1.6),(3.5,.12,3.2),wall,0); S.box((2.75,2.0,1.6),(3.1,.12,3.2),wall,0); S.box((.1,2.012,.35),(2.3,.12,.7),wall,0); S.box((.1,2.012,2.95),(2.3,.12,.6),wall,0)
    S.box((-3.6,0,1.6),(.12,7,3.2),wall,0); S.box((0,1.92,.07),(9,.05,.14),m['white'],.01)
    for x in (-1.05,.1,1.25): S.box((x,1.95,1.68),(.07,.1,2.0),m['white'],.01)
    for z in (.7,1.95,2.66): S.box((.1,1.95,z),(2.36,.08,.07),m['white'],.01)
    S.box((.1,1.86,.68),(2.6,.24,.05),m['white'],.015)
    # langsir
    for x0 in (-1.45,1.62):
        v=[];f=[];n=60
        for i in range(n+1):
            for z in (0.12,2.85): v.append((x0-.33+.66*i/n,1.80+.045*math.sin(i*.75),z))
        for i in range(n): a=2*i; f+=[(a,a+2,a+3),(a,a+3,a+1)]
        S.add(new_obj('curt',to_mesh('curt',v,f),m['fab']))
    S.cyl((-1.95,1.8,2.88),(2.1,1.8,2.88),.018,m['steel'],16)
    sky=S.box((.1,6,2.2),(9,.05,7),paint('sky',(.22,.50,1),.5,emit=1.25),0); sky.visible_shadow=False; sky.visible_diffuse=False
    for i,(x,h) in enumerate(((-2.2,1.0),(-1.0,1.5),(.3,1.1),(1.3,1.7),(2.6,1.2))): 
        q=S.box((x,5.6,h/2-.2),(.9,.3,h+1),paint('city%d'%(i%2),(.55,.72,.98) if i%2 else (.68,.8,1),.8,emit=.7),.03); q.visible_shadow=False
    # sofa
    x0=1.55
    S.box((x0,1.25,.27),(1.9,.85,.28),m['sofa'],.08); S.box((x0,1.62,.62),(1.9,.26,.62),m['sofa'],.11)
    for x in (-.92,.92): S.box((x0+x,1.25,.42),(.24,.9,.5),m['sofa'],.1)
    for x in (-.42,.42): S.box((x0+x,1.18,.46),(.80,.75,.17),m['sofa'],.07)
    S.box((x0+.55,1.38,.70),(.38,.16,.36),m['white'],.07,(-.3,.15,-.2))
    for x in (-.8,.8):
        for y in (.95,1.55): S.cyl((x0+x,y,0),(x0+x,y,.14),.025,m['steel'],16)
    S.box((0,-.05,.028),(1.0,1.9,.02),paint('mat',lin('#1C46DC'),.7,bump=.3,bscale=120),.009)
    plant(S,m,(-1.95,1.45,0),1.15,1); plant(S,m,(2.95,1.5,0),1.25,2)
    for x,z,w,h,c in ((-2.55,1.95,.5,.66,'blue'),(-3.05,1.6,.34,.44,'deep')):
        S.box((x,1.92,z),(w,.04,h),m['white'],.01); S.box((x,1.90,z),(w*.72,.03,h*.74),m[c],.005)
    # rak dumbbell kecil
    S.box((-1.15,1.45,.42),(.62,.3,.035),m['white'],.01); S.box((-1.15,1.45,.16),(.62,.3,.035),m['white'],.01)
    for x in (-1.45,-.85): S.box((x,1.45,.25),(.035,.3,.5),m['white'],.01)
    for z in (.50,.24):
        for x in (-1.30,-1.0): d=S.add(dumbbell(S,m,.13,.055)); d.location=(x,1.42,z); d.rotation_euler=(0,0,math.pi/2)
    S.light('SUN',(-3,7,6.2),(0,0,0),5.5,.03,(1,.86,.68)); S.light('AREA',(-1.8,-3,3),(0,.2,1.0),90,2.2,(1,.88,.74)); S.light('AREA',(3,-1.5,2.4),(0,.3,1.1),45,1.5,(.75,.85,1)); S.light('AREA',(.1,1.7,1.8),(0,-1,1),35,1.8,(.8,.9,1))
    return S

def gym(m):
    S=Set('gym'); wall=paint('gwall',lin('#24346F'),.7); 
    S.box((0,0,-.05),(10,8,.1),m['rubber'],0); S.box((0,2.6,1.8),(10,.12,3.6),wall,0); S.box((-3.9,0,1.8),(.12,8,3.6),wall,0); S.box((3.9,0,1.8),(.12,8,3.6),wall,0)
    for i in range(9): S.box((-3.6+i*.9,2.52,2.75),(.8,.05,1.2),paint('panel',lin('#1C46DC'),.5),.03)
    S.box((0,2.47,2.08),(7.8,.03,.035),m['led'],.005); S.box((0,2.47,3.38),(7.8,.03,.035),m['led'],.005)
    S.box((0,2.5,1.1),(7.6,.03,1.75),paint('mirror',lin('#2B4BB8'),.32,coat=.3),0)
    for x in (-1.6,1.6): S.box((x,.2,3.55),(.1,4.2,.05),m['ledw'],.01)
    # rak dumbbell
    for z in (.35,.72): S.box((-1.75,2.1,z),(2.1,.36,.05),m['black'],.015,(.25,0,0))
    for x in (-2.82,-.68): S.box((x,2.15,.45),(.07,.42,.9),m['white'],.02)
    for z in (.46,.83):
        for i in range(7): d=S.add(dumbbell(S,m,.13,.05+.0035*i)); d.location=(-2.62+i*.29,2.08,z); d.rotation_euler=(0,0,math.pi/2)
    # squat rack
    rx=1.55
    for x in (-.55,.55):
        for y in (1.3,2.1): S.box((rx+x,y,1.1),(.075,.075,2.2),m['blue'],.012)
        S.box((rx+x,1.7,2.17),(.075,.8,.075),m['blue'],.012); S.box((rx+x,1.7,.05),(.075,1.1,.075),m['blue'],.012); S.box((rx+x,1.24,1.28),(.06,.12,.05),m['steel'],.01)
    S.box((rx,2.1,2.17),(1.1,.075,.075),m['blue'],.012); S.box((rx,1.3,2.17),(1.1,.06,.06),m['steel'],.012)
    b=S.add(barbell(S,m,'white',.66)); b.location=(rx,1.2,1.34)
    # mesin kabel
    cx=3.0
    for x in (-.35,.35): S.box((cx+x,1.9,1.1),(.09,.12,2.2),m['white'],.02)
    S.box((cx,1.9,2.2),(.8,.16,.12),m['white'],.02)
    for i in range(12): S.box((cx,1.9,.2+i*.075),(.5,.2,.066),m['black'],.008)
    S.box((cx,1.4,.45),(.36,.5,.09),m['blue'],.035); S.cyl((cx-.35,1.3,1.85),(cx+.35,1.3,1.85),.016,m['steel'],16); S.cyl((cx,1.3,1.86),(cx,1.8,2.15),.006,m['black'],8)
    plant(S,m,(-3.3,1.9,0),1.3,4)
    # treadmill (disembunyi ikut babak)
    T=[S.box((0,0,.10),(.80,1.75,.13),m['white'],.05), S.box((0,.02,.17),(.56,1.6,.02),m['rubber'],.008)]
    for x in (-.37,.37): T+=[S.box((x,.02,.175),(.07,1.6,.03),m['blue'],.01), S.cyl((x,-.72,.12),(x,-.88,1.02),.03,m['white'],20), S.cyl((x,-.86,.92),(x,-.42,.90),.022,m['black'],16)]
    T+=[S.box((0,-.90,1.04),(.80,.10,.17),m['black'],.03,(-.5,0,0)), S.box((0,-.858,1.055),(.5,.03,.10),m['led'],.01,(-.5,0,0))]
    S.tread=S.add(join(T,'treadmill'))
    S.light('AREA',(-1.8,-3,3.2),(0,.2,1.1),120,2,(1,.95,.9)); S.light('AREA',(2.8,1.6,2.8),(0,.0,1.2),110,1.2,(.35,.55,1)); S.light('AREA',(-2.8,1.6,2.8),(0,.0,1.2),80,1.2,(.5,.7,1)); S.light('AREA',(0,.5,3.5),(0,1.2,0),130,3,(.85,.92,1))
    return S

def stage(m):
    S=Set('stage'); a,b=paint('sA',lin('#1C46DC'),.6),paint('sB',lin('#EEF3FF'),.6)
    for sx,mm in ((-1,a),(1,b)):
        prof=[(-8,0),(1.2,0)]+[(1.2+1.2*math.sin(t),1.2-1.2*math.cos(t)) for t in np.linspace(.1,math.pi/2,14)]+[(2.4,8)]
        v=[];f=[]
        for y,z in prof: v+=[(0,y,z),(sx*9,y,z)]
        for i in range(len(prof)-1): q=2*i; f+=[(q,q+1,q+3),(q,q+3,q+2)] if sx>0 else [(q,q+3,q+1),(q,q+2,q+3)]
        S.add(new_obj('cyc',to_mesh('cyc',v,f),mm))
    rng=np.random.default_rng(5); S.conf=[]
    cm=[m['blue'],m['white'],paint('sky2',lin('#6FA5FF'),.5),m['gold']]
    for i in range(150):
        o=S.box((0,0,-5),(.035,.05,.003),cm[i%4],0); S.conf.append((o,rng.uniform(-1.5,1.5),rng.uniform(-1.2,1.0),rng.uniform(1.6,4.6),rng.uniform(0,6.28,3),rng.uniform(-7,7,3),rng.uniform(.6,1.1)))
    S.ped=[S.cyl((0,-1.0,0),(0,-1.0,.40),.52,m['white'],96,bev=.03), S.cyl((0,-1.0,.10),(0,-1.0,.16),.524,m['blue'],96,bev=.004)]
    S.show=[S.add(q) for q in (chromebell(S,m),dumbbell(S,m,.20,.088),dumbbell(S,m,.17,.075))]
    S.light('AREA',(-2.2,-3.5,3.6),(0,0,1.0),190,2.0,(1,.95,.88)); S.light('AREA',(3,-2,2.6),(0,0,1.1),70,1.6,(.8,.88,1)); S.light('AREA',(1.6,1.5,3.4),(0,-.2,1.2),90,1,(.85,.92,1)); S.light('AREA',(-1.6,1.5,3.4),(0,-.2,1.2),90,1,(.6,.75,1))
    return S
