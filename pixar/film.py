"""Koreografi, kamera dan lip-sync. set_frame(f, side) menyediakan satu frame."""
import sys, math, json, os
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import bpy, numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
from cat import *; import sets
from mathutils import Vector
FPS = 24
TL_ = json.load(open(D+'/../audio/timeline.json')); LN = {l['id']:l for l in TL_['lines']}; ENV = np.array(TL_['env']); WID = np.array(TL_['wide'])
A = lambda i: LN[i]['start']; Z = lambda i: LN[i]['end']; END = TL_['duration']
cut = lambda a,b: (Z(a)+A(b))/2
CUTS = [('hook',0),('tanya',cut('a0','m0')),('gym',cut('m0','a1')),('tread',LN['a1']['mid']),('bar',cut('a1','a2')),('home',cut('a2','m1a')),('squat',cut('m1a','m1b')),
        ('curl',cut('m1b','m2')),('split',cut('m2','a3a')),('sincere',cut('m3','a4')),('gold',cut('m4','a5')),('win',cut('a5','m5')),('show',cut('m5','m6'))]
def shot(t):
    i = max(i for i,(n,a) in enumerate(CUTS) if t >= a-1e-6); return CUTS[i][0], CUTS[i][1], (CUTS[i+1][1] if i+1 < len(CUTS) else END)
sc = bpy.context.scene; w = sc.world = bpy.data.worlds.new('w'); w.use_nodes = True; bg = w.node_tree.nodes['Background']
m = sets.M(); STG, HOM, GYM = sets.stage(m), sets.home(m), sets.gym(m); cat = Cat()
P = sets.Set('prop'); bells = {x:P.add(sets.chromebell(P,m)) for x in (1,-1)}; bar = P.add(sets.barbell(P,m,'blue',.47,.17)); gold = P.add(sets.barbell(P,m,'gold',.45,.43))
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera = co; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36
cam.dof.use_dof = True; cam.dof.aperture_fstop = 1.6
r = sc.render; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.use_denoising = True; cy.samples = int(os.environ.get('SPP',4)); r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('THR',4)); cy.use_adaptive_sampling = False; cy.max_bounces = 3; cy.diffuse_bounces = 2; cy.glossy_bounces = 2
cy.sample_clamp_indirect = 4; cy.sample_clamp_direct = 12; r.use_persistent_data = True; sc.cycles_curves.shape = 'RIBBONS'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'; r.image_settings.compression = 40
ss = lambda x: (lambda q: q*q*(3-2*q))(min(1,max(0,x)))
L_ = lambda a,b,q: np.asarray(a,float)*(1-q)+np.asarray(b,float)*q
def back(x): x = min(1,max(0,x)); c = 1.9; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def keys(t, K, d=.32):
    """K=[(masa,{...})] : bergerak ke pose baharu dengan lajakan sedikit"""
    out = {}
    names = set().union(*[k[1] for k in K])
    for n in names:
        v = np.asarray(K[0][1].get(n, REST[n]), float)
        for a, q in K[1:]:
            if n in q and t > a: v = L_(v, q[n], back((t-a)/d))
        out[n] = v if v.ndim else float(v)
    return out
def mouth(t):
    f = t*FPS; i = int(min(len(ENV)-1, max(0, round(f)))); return ENV[i], WID[i]
def blink(t):
    b = 0
    for q in np.arange(1.1, 70, 2.7): 
        q += .7*math.sin(q*5); b = max(b, 1-abs(t-q)/.09)
    return max(0, b)
CURL = lambda q, x=.37: ((x,-.27+.03*q,.60+.0*q) if q<=0 else tuple(L_((x+.02,-.24,.58),(x-.05,-.33,.95),q)+V(0,-.09,0)*math.sin(q*math.pi)))
def two(p): return dict(hl=p, hr=(-p[0],p[1],p[2]))
HOLD = two((.36,-.33,.74)); DOWN = two((.42,-.12,.56)); OPEN = two((.52,-.22,.82)); UP = two((.45,-.10,1.12)); GRUMP = dict(lid=.30,brow=-.65,smile=-.45); HAPPY = dict(lid=.12,brow=.15,smile=.55)

def act(name, t, a, b, side):
    u = t-a; q = u/(b-a); o, wd = mouth(t); pr = 'none'; F = dict(GRUMP); S_ = STG
    talk = o
    base = dict(hyaw=.10*math.sin(t*1.5)+.03*math.sin(t*3.7), hroll=.05*math.sin(t*1.1+1), hpitch=-.06*o+.02*math.sin(t*2.3), sq=.012*math.sin(t*3.2)-.03*o, tail=.7*math.sin(t*2.2), hx=.012*math.sin(t*1.6), side=.03*math.sin(t*1.6))
    fov = 50
    if name == 'hook':
        g = max(0,(.30-u)/.30); base['z'] = .62*g*g if u<.30 else 0; v = u-.30
        base['sq'] += (-.10 if v<0 else .26*math.exp(-v*7)*math.cos(v*17)); k = keys(u,[(0,{**UP}),(.30,HOLD)],.25)
        c = max(0,u-1.0); cu = (.5-.5*math.cos(c*4.4)); 
        k = {**k, **({} if u<1.0 else dict(hl=tuple(L_(HOLD['hl'],CURL(1)[0:3],cu)), hr=tuple(L_(HOLD['hr'],V(-1,1,1)*CURL(1),1-cu if u>1.72 else 0))))}
        F.update(lid=.34 if u>.3 else .0); pr = 'bells'; cm = L_((.0,-3.9,1.08),(.0,-2.75,1.18),ss(q*1.0)); tg = L_((0,0,.84),(0,0,.98),ss(q)); 
        shake = .03*math.exp(-max(v,0)*6)*(v>0); cm = cm+V(0,0,shake*math.sin(u*90))
    elif name == 'tanya':
        k = keys(u,[(0,DOWN),(.05,dict(hr=(-.55,-.24,.92),hyaw=-.30,gx=-.25,hroll=-.10)),(1.05,dict(hl=(.55,-.24,.92),hr=(-.42,-.12,.56),hyaw=.30,gx=.25,hroll=.10)),(2.35,dict(hl=(.50,-.26,.74),hr=(-.50,-.26,.74),hyaw=0,gx=0,hroll=.14))]); 
        F.update(brow=-.35,lid=.22); cm = L_((.0,-2.75,1.18),(.0,-2.45,1.16),q); tg = V(0,0,.99)
    elif name == 'gym':
        S_ = GYM; k = keys(u,[(0,DOWN),(.1,{**OPEN,'hroll':.08}),(1.2,dict(hl=(.36,-.28,.72),hr=(-.36,-.28,.72)))],.3); F.update(brow=-.35,lid=.22,smile=.1); cm = L_((-.75,-3.7,1.25),(-.25,-2.9,1.15),ss(q)); tg = V(0,0,.93)
    elif name == 'tread':
        S_ = GYM; ph = u*2*math.pi*2.3; base['z'] = .185; base['hip'] = .035-.03*abs(math.sin(ph)); s_ = math.sin(ph)
        k = dict(ftl=(.13,-.03+.15*math.cos(ph),.12*max(0,s_)),ftr=(-.13,-.03-.15*math.cos(ph),.12*max(0,-s_)),fpl=.5*max(0,-math.cos(ph))*max(0,s_),fpr=.5*max(0,math.cos(ph))*max(0,-s_),fyl=0,fyr=0,
            hl=(.36,-.22-.13*math.cos(ph),.70+.08*math.cos(ph)),hr=(-.36,-.22+.13*math.cos(ph),.70-.08*math.cos(ph)),lean=.10,twist=-.14*math.cos(ph),yaw=0,tail=.8*math.sin(ph))
        F.update(lid=.02,brow=.25+.2*q,smile=-.3); talk = max(o,.25+.2*abs(s_)); base['hyaw'] = .22+.06*math.sin(t*3); cm = L_((1.75,-3.0,1.55),(1.15,-3.0,1.45),q); tg = V(.02,-.15,1.03); pr = 'tread'
    elif name == 'bar':
        S_ = GYM; c = .5-.5*math.cos(u*3.9); k = two(CURL(c,.31)); base['lean'] = -.10*c; base['sq'] += .03*c; F.update(brow=-.9,lid=.34-.15*c,smile=-.5+.9*ss((q-.6)*4)); base['hyaw'] *= .3; pr = 'bar'; cm = L_((.55,-2.9,.85),(.0,-2.6,1.0),ss(q)); tg = V(0,0,.93)
    elif name == 'home':
        S_ = HOM; k = keys(u,[(0,DOWN),(.1,{**OPEN,'hroll':-.08}),(1.35,dict(hr=(-.42,-.16,.58),hl=(.40,-.36,.98),hyaw=.15,hroll=.10))],.3); F = dict(HAPPY); cm = L_((.6,-3.6,1.2),(.2,-2.9,1.12),ss(q)); tg = V(.02,0,.93)
    elif name == 'squat':
        S_ = HOM; c = .5-.5*math.cos(u*3.6); k = dict(hip=.17*c,hy=.07*c,lean=.24*c,ftl=(.21,-.03,0),ftr=(-.21,-.03,0),fyl=.35,fyr=-.35,**two((.38,-.30-.06*c,.76-.14*c))); F = dict(HAPPY); F.update(lid=.12+.2*c); base['hx']=0; pr = 'bells'; cm = L_((-.9,-3.0,1.0),(-.3,-3.05,1.0),q); tg = V(0,0,.84)
    elif name == 'curl':
        S_ = HOM; c = .5-.5*math.cos(u*3.7); k = dict(hl=CURL(c),hr=tuple(V(-1,1,1)*CURL(1-c)),yaw=-.12); base['side'] = .05*(c-.5); base['hx'] = .03*(c-.5); F = dict(HAPPY); F.update(brow=-.25,smile=.35,lid=.2); pr = 'bells'; cm = L_((-.75,-2.35,1.02),(-.35,-2.75,1.08),ss(q)); tg = L_((-.05,0,.86),(0,0,.92),q)
    elif name == 'split':
        me = 0 if t < cut('a3b','m3') else 1; on = side == me; talk = o if on else 0
        if side == 0:
            S_ = GYM; c = .5-.5*math.cos(u*3.5); k = two(CURL(c if on else .45+.05*math.sin(t*2),.31)); F.update(brow=-.8 if on else -.5); pr = 'bar'
            if not on: base['hyaw'] = .45; F.update(gx=.25,lid=.36)
        else:
            S_ = HOM; c = .5-.5*math.cos(u*3.1); F = dict(HAPPY); pr = 'bells'
            k = dict(hl=CURL(c),hr=tuple(V(-1,1,1)*CURL(1-c))) if on else dict(HOLD)
            if not on: base['hyaw'] = -.45; F.update(gx=-.25,lid=.25,smile=.2)
        fov = 50; cm = L_((0,-4.9,1.05),(0,-4.5,1.05),q); tg = V(0,0,.80)
    elif name == 'sincere':
        S_ = HOM; j = A('m4')-a; k = keys(u,[(0,DOWN),(.2,dict(hl=(.17,-.34,.80),hr=(-.42,-.12,.56),hroll=.10)),(1.9,dict(hl=(.48,-.28,.74),hroll=0)),(j,dict(hr=(-.34,-.38,.96),hl=(.42,-.12,.56),hroll=-.08)),(j+1.7,dict(hr=(-.48,-.26,.74),hl=(.48,-.26,.74),hroll=.12))],.4); F.update(brow=.05,lid=.20,smile=.1); base['hyaw'] *= .5; cm = L_((.25,-2.5,1.2),(.0,-1.75,1.2),ss(q)); tg = L_((0,0,1.0),(0,0,1.08),ss(q))
    elif name == 'gold':
        S_ = GYM; e = ss(u/.4)*(1-ss((q-.80)/.12)); tr = .010*math.sin(u*75)*e; k = dict(two((.24,-.41,.45)),lean=.32+.05*e,hy=.12+.03*e,hip=.10-.03*e,ftl=(.2,-.0,0),ftr=(-.2,-.0,0),pl=(1,.5,.3),pr=(-1,.5,.3),side=tr*1.5); base['hx'] = tr; base['hpitch'] = -.12+.15*(1-e); base['hyaw'] = .05*math.sin(u*11)*e; F.update(brow=-1.0 if e>.5 else .4,lid=.42*e+.1,smile=-.6); pr = 'gold'; base['lift'] = .012*e*abs(math.sin(u*9)); cm = L_((.0,-3.5,.85),(.0,-3.0,.85),ss(q)); tg = V(0,-.1,.80)
    elif name == 'win':
        v = u-.12; h = max(0, 1-((v-.30)/.30)**2) if v>0 else 0; base['z'] = .38*h; ld = v-.60; base['sq'] += .15*math.exp(-((u-.06)/.07)**2)+(.2*math.exp(-ld*7)*math.cos(ld*16) if ld>0 else 0)
        k = keys(u,[(0,HOLD),(.08,UP)],.22); k['ftl']=(.16,-.03,-.05*h); k['ftr']=(-.16,-.03,-.05*h); F.update(brow=-.6 if q<.5 else -.3,lid=.2,smile=.6); pr = 'bells'; cm = L_((0,-3.5,.80),(0,-3.0,.95),ss(q)); tg = V(0,0,.95+.10*h)
    else:
        k = keys(u,[(0,DOWN),(.35,dict(hl=(.42,-.36,.72),hr=(-.42,-.36,.72))),(2.4,dict(hl=(.40,-.12,.58),hr=(-.40,-.12,.58))),(END-a-1.7,dict(hr=(-.44,-.22,1.10),hroll=-.08))],.35); base['y'] = .05; F.update(brow=-.3,lid=.22,smile=.35,gz=.10 if .4<u<2.6 else 0); base['hpitch'] += .10 if .4<u<2.4 else 0
        if u > END-a-1.3: F['lid'] = .22; base['hr_w'] = 1
        pr = 'show'; cm = L_((.45,-4.1,1.20),(.0,-3.75,1.12),ss(q)); tg = V(0,-.4,.80)
    p = {**base, **F, **{x:v for x,v in k.items()}}
    if p.pop('hr_w',0): p['hr'] = np.array(p['hr'])+V(.07*math.sin(u*14),0,0)
    for n in ('hyaw','hroll'):
        if n in k and name not in ('split',): p[n] = k[n]+base[n]*.5
    p['open'] = float(np.clip(talk,0,1)); p['wide'] = float(wd); p['lid'] = max(p['lid'], blink(t)*.98)
    if S_ is HOM: p['z'] = p.get('z',0)+.038
    return p, pr, S_, cm, tg, fov

def body_at(p): return V(p.get('x',0)+p.get('hx',0), p.get('y',0)+p.get('hy',0), p.get('z',0)-p.get('hip',0))
def set_frame(f, side=0):
    t = f/FPS; n, a, b = shot(t); p, pr, S_, cm, tg, fov = act(n,t,a,b,side); lift = p.pop('lift',0)
    t2 = max(a, t-1.5/FPS); p2 = act(n,t2,a,b,side)[0]; dv = body_at(p)-body_at(p2)
    p['wind'] = np.clip(-dv*7,-.7,.7)+V(.10*math.sin(t*2.1),.06*math.sin(t*1.7),0); cat.pose(**p)
    for s in (STG,HOM,GYM): s.col.hide_render = s is not S_
    st = {STG:((.75,.85,1),.45),HOM:((.75,.86,1),.45),GYM:((.35,.5,1),.30)}[S_]; bg.inputs[0].default_value = (*st[0],1); bg.inputs[1].default_value = st[1]
    root = Matrix.Translation((p.get('x',0),p.get('y',0),p.get('z',0)))@Matrix.Rotation(p.get('yaw',0),4,'Z'); show = lambda o,v: setattr(o,'hide_render',not v)
    for x in (1,-1):
        show(bells[x], pr == 'bells'); w0, d = cat.grip[x]; bells[x].matrix_world = root@M4(Ry(x*.10)@Rz(x*.22), w0+V(0,-.015,.0))
    show(bar, pr == 'bar'); mid = (cat.grip[1][0]+cat.grip[-1][0])/2; bar.matrix_world = root@M4(Rx(t*.4), mid+V(0,-.02,.0))
    show(gold, pr == 'gold'); gold.matrix_world = Matrix.Translation((p['hx'] if pr=='gold' else 0,-.43,.43+lift))
    GYM.tread.hide_render = pr != 'tread'
    for o in STG.ped+STG.show: show(o, pr == 'show')
    u = t-a
    if pr == 'show':
        for i,(o,at) in enumerate(zip(STG.show,((0,-1.08,.40+.084),(-.30,-.86,.49),(.31,-.84,.477)))):
            e = back((u-.1-i*.12)/.4); o.location = V(*at)+V(0,0,.7*(1-e)); o.rotation_euler = (0,0,(.5 if i==0 else (-.35 if i==1 else .3))+(u*.55 if i==0 else 0)+(1-e)*2)
            if i==0: o.location = V(0,-1.12,.40+.086)+V(0,0,.7*(1-e))
    for o,x,y,z,r0,rv,s in STG.conf:
        on = n in ('win','show') and S_ is STG; o.hide_render = not on
        if on:
            tt = t-dict(CUTS)['win']; zz = z+1.4-s*1.15*tt; o.location = (x+.12*math.sin(tt*2.5+r0[0]),y,max(zz,.006)); o.rotation_euler = tuple(r0+rv*tt) if zz>.01 else (0,0,r0[2])
    hs = V(.006*math.sin(t*1.9)+.003*math.sin(t*4.3),0,.005*math.sin(t*2.3+1)); co.location = cm+hs; co.rotation_euler = (Vector(tg+hs*.4)-Vector(co.location)).to_track_quat('-Z','Y').to_euler()
    cam.lens = fov; cam.dof.focus_distance = float(np.linalg.norm(cm-V(0,-.22 if pr!='show' else -.55,1.1)))
    return n
def render(f, path, scale=1., side=None):
    n = shot(f/FPS)[0]
    r.resolution_y = int(960*scale); cy.seed = f
    if n == 'split':
        out = []
        for sd in ((0,1) if side is None else (side,)):
            r.resolution_x = int(270*scale); set_frame(f,sd); r.filepath = path.replace('.png',f'_{"LR"[sd]}.png'); bpy.ops.render.render(write_still=True)
    else: r.resolution_x = int(540*scale); set_frame(f); r.filepath = path; bpy.ops.render.render(write_still=True)
