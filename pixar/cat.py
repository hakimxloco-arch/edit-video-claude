"""Kucing putih gebu: badan SDF, bulu hair-curves yang di-skin ke rangka."""
import bpy, math, numpy as np
from mathutils import Matrix
import sdf
from sdf import cone, ell
from util import *
W = np.array((.93,.905,.87)); PINK = np.array((.80,.42,.38)); BL = np.array((.012,.012,.015))
NECK = V(0,.03,1.0)
REST = dict(x=0,y=0,z=0,yaw=0,hip=0,hx=0,hy=0,lean=0,side=0,twist=0,sq=0,hyaw=0,hpitch=0,hroll=0,open=0,wide=0,smile=-.3,
    lid=.25,brow=-.2,gx=0,gz=0,hl=(.40,-.24,.62),hr=(-.40,-.24,.62),pl=(.8,.3,-.6),pr=(-.8,.3,-.6),rl=0,rr=0,
    ftl=(.16,-.03,0),ftr=(-.16,-.03,0),fpl=0,fpr=0,fyl=.2,fyr=-.2,tail=0,wind=(0,0,0),rel=0)
SH = {1:V(.235,-.05,.85), -1:V(-.235,-.05,.85)}; HP = {1:V(.15,0,.32), -1:V(-.15,0,.32)}
EL = {x:V(x*.36,-.09,.71) for x in (1,-1)}; WR = {x:V(x*.41,-.24,.62) for x in (1,-1)}; AN = {x:V(x*.16,.01,.10) for x in (1,-1)}
L1, L2 = np.linalg.norm(EL[1]-SH[1]), np.linalg.norm(WR[1]-EL[1])
TL = [V(0,.22,.30), V(.10,.46,.30), V(.20,.60,.52)]
def bframe(d, up):
    z = nrm(d); x = nrm(np.cross(up, z)); return np.c_[x, np.cross(z,x), z]

class Cat:
    def __init__(s, n=150000, cap=True):
        s.root = new_obj('Cat', None, None); s.head = new_obj('Cat_head', None, None, s.root); s.cache = {}; s.prev = None
        s.ms = mat('catskin', rough=.8, attr=True)
        # ---- badan ikut tulang
        B = {0:[ell((0,.03,.43),(.285,.25,.26),W,.08)], 1:[ell((0,0,.70),(.255,.215,.26),W,.08), ell((0,.0,.90),(.19,.165,.15),W,.08)]}
        for i,x in enumerate((1,-1)):
            B[2+4*i] = [cone(SH[x],EL[x],.10,.088,W,.05)]
            pw = [cone(EL[x],WR[x],.088,.075,W,.03), ell(WR[x],(.088,.09,.082),W,.03)]
            B[3+4*i] = pw
            B[4+4*i] = [cone(HP[x],AN[x],.135,.088,W,.05)]
            f = [ell((x*.16,-.05,.055),(.088,.125,.058),W,.03)]
            for j in (-1,0,1): f.append(ell((x*.16+j*.052,-.145+abs(j)*.014,.044),(.034,.045,.040),W,.012))
            B[5+4*i] = f
        B[10] = [cone(TL[0],TL[1],.05,.055,W,.04)]; B[11] = [cone(TL[1],TL[2],.055,.04,W,.04)]
        s.nb = 12; allp = [p for b in range(12) for p in B[b]]
        v,f,c = sdf.mesh(allp, .012, color=lambda v,C: C*.92); v[:,2] = np.maximum(v[:,2],.002)
        s.BP = [np.array([p[:24] for p in B[b]],float) for b in range(12)]
        s.bv = v; s.bw = s.weights(v); s.body = new_obj('Cat_body', to_mesh('cb',v,f,c), s.ms, s.root)
        # ---- muka
        s.setface(0,0,-.3)
        s.fur(n, v, f); s.face_bits(); 
        if cap: s.cap()

    def weights(s, v):
        D = np.stack([sdf.at(P, v.astype(float))[0] for P in s.BP], 1); D -= D.min(1)[:,None]
        w = np.exp(-(D/.035)); w[w<.02] = 0; return (w/w.sum(1)[:,None]).astype(np.float32)

    def hp(s, op, smile):
        P = [ell((0,.01,1.215),(.262,.225,.21),W), ell((0,.02,1.09),(.22,.18,.12),W,.08)]
        u = max(smile,0)*.012
        for x in (1,-1):
            P += [ell((x*.135,-.095,1.115+u),(.128,.115,.105),W,.05), ell((x*.050,-.205,1.103+u*.6),(.062,.052,.044),W,.025),
                  ell((x*.100,-.225,1.198),(.060,.035,.056),W*.75,.035,op=1),
                  cone((x*.175,.0,1.37),(x*.228,-.01,1.475),.070,.012,W,.04), ell((x*.205,-.052,1.405),(.032,.03,.055),PINK,.012,Ry(x*.42),op=1)]
        P += [ell((0,-.18,1.165),(.050,.07,.055),W,.04), ell((0,-.178,1.050-.042*op),(.066,.058,.040),W,.03),
              ell((0,-.262,1.085),(.005,.02,.024),PINK*.5,.004,op=2)]
        return P
    MZ = 1.066
    def setface(s, op, wide, smile):
        key = (round(op*12), round(wide*5), round(smile*6))
        if key not in s.cache:
            op, wide, smile = key[0]/12, key[1]/5, key[2]/6
            m = np.array([s.MZ+.004*smile, .040+.018*wide+.010*max(smile,0)-.006*op, .004+.008*op, .004+.044*op, 5.5*smile-1.5*(op==0), float(op>0), .0065 if op>0 else .005])
            def col(v, C):
                d = sdf.mouth_d2(v,m); nr = (v[:,1]<-.10)&(np.abs(v[:,2]-m[0])<.09)
                if op == 0:
                    zz = v[:,2]-m[0]-m[4]*v[:,0]**2; g = np.exp(-(zz/.0055)**2)*np.clip((m[1]*1.4-np.abs(v[:,0]))/.02,0,1)*nr
                    return C*(1-g[:,None])+np.array((.09,.035,.035))*g[:,None]
                w = np.clip(1.5-np.abs(d)/.007,0,1)*nr; C = C*(1-w[:,None])+np.array((.30,.13,.12))*w[:,None]
                D,_ = sdf.at(np.array([p[:24] for p in s.hp(op,smile)]), v)
                i = np.clip((-D-.007)/.007,0,1)*nr*(d<.004); return C*(1-i[:,None])+np.array((.16,.02,.025))*i[:,None]
            v,f,c = sdf.mesh(s.hp(op,smile), .0052, post=lambda F,lo,q: sdf.mouth_post(F.astype(np.float64),lo,q,m), color=col)
            if not hasattr(s,'hv'): s.hv, s.hf = v.copy(), f
            me = to_mesh('cface', v-NECK, f, c); me.materials.append(s.ms); me.use_fake_user = True; s.cache[key] = me
        if not hasattr(s,'face'): s.face = new_obj('Cat_face', s.cache[key], None, s.head)
        s.face.data = s.cache[key]

    def fur(s, n, bv, bf):
        rng = np.random.default_rng(1)
        def sample(v, f, k, dens):
            a,b,c = v[f[:,0]],v[f[:,1]],v[f[:,2]]; ar = np.linalg.norm(np.cross(b-a,c-a),axis=1)*dens((a+b+c)/3)
            i = rng.choice(len(f), k, p=ar/ar.sum()); r1 = np.sqrt(rng.random(k))[:,None]; r2 = rng.random(k)[:,None]
            return a[i]*(1-r1)+b[i]*r1*(1-r2)+c[i]*r1*r2
        def normal(P, p):
            e = 2e-3; return nrm_rows(np.stack([sdf.at(P,p+e*o)[0]-sdf.at(P,p-e*o)[0] for o in np.eye(3)],1))
        nh = int(n*.42); BP = np.concatenate(s.BP); HPm = np.array([p[:24] for p in s.hp(0,-.3)],float)
        pb = sample(bv,bf,n-nh,lambda c:1.+.8*(c[:,2]<.14)); ph = sample(s.hv,s.hf,nh,lambda c:1+2.0*np.clip((-c[:,1]-.1)/.1,0,1))
        pb = pb[sdf.at(HPm,pb)[0] > -.01]
        # muka: buang bulu di mata, hidung, mulut, bawah topi, dalam telinga
        x,y,z = ph.T; eye = np.hypot((np.abs(x)-.100)/.068,(z-1.197)/.058); cap = (z > 1.330)&(np.abs(x)<.17+.0*z)
        nose = np.hypot(x/.026,(z-1.135)/.017); mo = np.hypot(x/.052,(z-s.MZ-2*0)/.009); ear = (z>1.36)&(np.abs(x)>.15)&(y<-.03)&(np.abs(np.abs(x)-.2)<.022)
        ok = ~((y<-.1)&((eye<1)|(nose<1)|(mo<1)))&~cap&~ear&(sdf.at(BP,ph)[0]>-.02); ph = ph[ok]
        nb_ = len(pb); p = np.r_[pb,ph]; N = np.r_[normal(BP,pb),normal(HPm,ph)]; x,y,z = p.T; h = np.arange(len(p))>=nb_
        L = np.where(h,.055,.105); fl = np.tile([0.,.12,-1.],(len(p),1)); fl[:,0] = x*.6
        lim = np.zeros(len(p))
        wb = s.weights(pb)
        for i,sx in enumerate((1,-1)):
            wa = np.r_[wb[:,2+4*i]+wb[:,3+4*i], np.zeros(len(ph))]; wf = np.r_[wb[:,5+4*i],np.zeros(len(ph))]; wl = np.r_[wb[:,4+4*i],np.zeros(len(ph))]; wp = np.r_[wb[:,3+4*i],np.zeros(len(ph))]
            tip = np.clip(1-np.linalg.norm(p-WR[sx],axis=1)/.16,0,1)
            fl = fl*(1-wa[:,None])+(nrm(WR[sx]-SH[sx])+V(0,.1,-.7))*wa[:,None]; L = L*(1-.35*wa)*(1-.72*np.clip(tip*wp*2.2,0,1)); L = L*(1-.80*wf)*(1-.45*wl)
        L[:nb_] *= np.clip(.35+(z[:nb_]-.05)/.3,.4,1)
        wt = np.r_[wb[:,10]+wb[:,11],np.zeros(len(ph))]; fl = fl*(1-wt[:,None])+V(.3,.4,.6)*wt[:,None]
        r = p-V(0,-.24,1.13); rd = np.linalg.norm(r,axis=1); f_ = nrm_rows(r)+V(0,.3,-.25); fl[h] = f_[h]
        fr = np.clip((rd-.05)/.20,0,1); L = np.where(h,.011+.075*fr**1.4,L)
        L = np.where(h&(z>1.24),np.minimum(L,.022),L); L = np.where(h&(np.abs(x)>.14)&(z<1.17)&(z>1.0),L*1.25,L)
        ed = np.hypot((np.abs(x)-.100)/.068,(z-1.197)/.058); L = np.where(h&(y<-.1)&(ed<1.7),np.minimum(L,.010+.02*(ed-1)),L)
        # gumpalan
        kc = max(len(p)//26,10); ci = rng.choice(len(p),kc,replace=False)
        from scipy.spatial import cKDTree
        _,cl = cKDTree(p[ci]).query(p); par = ci[cl]
        L *= rng.uniform(.75,1.12,len(L)); jit = rng.normal(0,.16,(len(p),3)); cj = rng.normal(0,.22,(len(p),3))[par]
        seg = 6; tt = np.linspace(0,1,seg); pts = np.empty((len(p),seg,3)); cur = p-N*.003; pts[:,0] = cur
        T = fl-N*(fl*N).sum(1)[:,None]*.85; T = nrm_rows(T); lift = np.where(h,.42,.50)[:,None]
        for i in range(1,seg):
            u = nrm_rows(N*(lift*(1.6-1.3*tt[i]))+T*(.45+.75*tt[i])+jit*.8+cj+V(0,0,-.25)*tt[i]); cur = cur+u*(L/(seg-1))[:,None]; pts[:,i] = cur
        for i in range(1,seg):
            off = pts[par,i]-pts[:,i]; pts[:,i] += off*(.42*tt[i]**1.2*np.clip(L/.05,0,1))[:,None]
        # jangan tembus badan
        s.nb_ = nb_; s.pts = pts.astype(np.float32); s.L = L
        s.fw = np.zeros((len(p),14),np.float32); s.fw[:nb_,:12] = wb; s.fw[nb_:,12] = 1
        jaw = h&(y<-.09)&(z<s.MZ-.004); s.jw = np.where(jaw,np.clip(1-(s.MZ-z)/.11,0,1)**.6*np.clip((.13-np.abs(x))/.07,0,1),0).astype(np.float32)
        s.tt = tt.astype(np.float32); cu = bpy.data.hair_curves.new('fur'); cu.add_curves([seg]*len(p)); s.cu = cu
        ra = cu.attributes.get('radius') or cu.attributes.new('radius','FLOAT','POINT')
        rr = np.where(L<.03,.0011,.0014)[:,None]*np.array([1,1,.9,.75,.5,.12])[None]; ra.data.foreach_set('value',rr.astype(np.float32).ravel())
        m = bpy.data.materials.new('fur'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.95,.925,.89,1); b.inputs['Roughness'].default_value=.55
        b.inputs['Emission Color'].default_value=(1,.95,.9,1); b.inputs['Emission Strength'].default_value=.06
        s.furo = new_obj('Cat_fur',cu,m,s.root)

    def face_bits(s):
        s.eyes = []; me = eye_mat('cat_eye', lin('#4E5A50')); lc = np.array((.90,.86,.82))
        for x in (1,-1):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=.068); e = bpy.context.object; bpy.ops.object.shade_smooth(); e.data.materials.append(me); e.parent = s.head
            up = shell(.0728,lc,s.ms,'clu',s.head); lo = shell(.0705,lc*.9,s.ms,'cll',s.head,flip=True)
            a = np.linspace(-1.25,1.25,9); tube([(math.sin(q)*.0738,-math.cos(q)*.0738,-.002) for q in a],[.001]+[.0045]*7+[.001],'rim',mat('rim',(.02,.014,.014),.5),up)
            s.eyes.append((x,e,up,lo))
        nm = mat('nose',PINK,.35,sss=.2,coat=.4)
        v,f,_ = sdf.mesh([ell((0,-.262,1.141),(.026,.014,.011),W), ell((0,-.262,1.130),(.012,.013,.012),W,.012), ell((.014,-.277,1.134),(.0045,.006,.003),W,.003,op=1), ell((-.014,-.277,1.134),(.0045,.006,.003),W,.003,op=1)],.002)
        new_obj('nose',to_mesh('nose',v-NECK,f),nm,s.head); wm = mat('whisk',(.95,.95,.95),.4)
        for x in (1,-1):
            for i in range(5):
                a = -.28+i*.14; p0 = V(x*.075,-.235,1.10+a*.05); q = p0+V(x*.10,-.045,a*.10); r = p0+V(x*.23,-.02,a*.26-.045)
                tube([p0-NECK,(p0+q)/2-NECK,q-NECK,r-NECK],[.0013,.0012,.0009,.0002],'whisk',wm,s.head)
        s.tongue = new_obj('ctong',to_mesh('g',*sdf.mesh([ell((0,0,0),(.030,.055,.010),W)],.004)[:2]),mat('tongue',(.62,.16,.15),.35,sss=.2),s.head)
        s.fang = []
        for x in (1,-1):
            v,f,_ = sdf.mesh([cone((x*.024,-.212,1.066),(x*.023,-.215,1.050),.0052,.0012,W)],.0016); s.fang.append(new_obj('fang',to_mesh('fang',v-NECK,f),mat('teeth',(.88,.87,.83),.2,coat=.5),s.head))

    def cap(s):
        k = mat('capm',(.010,.011,.014),.75,sheen=.25,bump=.5,bscale=260); st = mat('capst',(.03,.032,.04),.7); g = mat('hp',(.008,.008,.010),.22,coat=.8); ch = mat('chrome',(.80,.80,.82),.10,metal=1)
        H = lambda v: np.asarray(v)-NECK
        C = V(0,.0,1.325); R_ = V(.236,.220,.180)
        v,f,_ = sdf.mesh([ell(C,R_,W),ell(C+V(0,.02,-.26),(.5,.5,.265),W,.008,op=1),ell(C+V(0,0,-.02),R_-.014,W,.006,op=1)],.0065); new_obj('capd',to_mesh('capd',H(v),f),k,s.head)
        # visor
        vs,fs=[],[]; na,nr_=40,10
        for sf in (0,1):
            for i in range(na+1):
                a = math.radians(-74+148*i/na)
                for j in range(nr_+1):
                    q = j/nr_; r = 1+q*(.50*math.cos(a)**.8+.02); x = math.sin(a)*R_[0]*(1+q*.16); y = -math.cos(a)*R_[1]*r
                    z = 1.345-1.0*x*x+.035*q*math.cos(a)-sf*.011; vs.append((x,y,z))
        o = (na+1)*(nr_+1)
        for i in range(na):
            for j in range(nr_):
                a,b,c,d = i*(nr_+1)+j,(i+1)*(nr_+1)+j,(i+1)*(nr_+1)+j+1,i*(nr_+1)+j+1; fs += [(a,b,c),(a,c,d),(o+a,o+c,o+b),(o+a,o+d,o+c)]
            a,b = i*(nr_+1)+nr_,(i+1)*(nr_+1)+nr_; fs += [(a,b,o+b),(a,o+b,o+a)]
        new_obj('visor',to_mesh('visor',H(vs),fs),k,s.head)
        for q in (.55,.75,.93):   # jahitan
            tube([H((math.sin(a)*R_[0]*(1+q*.16),-math.cos(a)*R_[1]*(1+q*(.50*math.cos(a)**.8+.02)),1.3462-1.0*(math.sin(a)*R_[0]*(1+q*.16))**2+.035*q*math.cos(a))) for a in np.radians(np.linspace(-68,68,15))],[.0014]*15,'st',st,s.head)
        for a in np.radians([0,60,120,180,240,300]):
            pp=[]
            for e in np.linspace(.12,math.pi/2,9): pp.append(H(C+V(math.sin(a)*math.cos(e)*R_[0],-math.cos(a)*math.cos(e)*R_[1],math.sin(e)*R_[2])*1.004))
            if a: tube(pp,[.0022]*9,'st',st,s.head)
        v,f,_ = sdf.mesh([ell(C+V(0,0,.185),(.018,.018,.010),W)],.003); new_obj('btn',to_mesh('btn',H(v),f),k,s.head)
        # emblem dumbbell bordir putih
        def onc(x,z):
            zz = (z-C[2])/R_[2]; return V(x, C[1]-R_[1]*math.sqrt(max(1-zz*zz-(x/R_[0])**2,0))-.002, z)
        E=[]; z0=1.425
        E.append(cone(onc(-.045,z0),onc(.045,z0),.0075,.0075,W))
        for x in (1,-1): E += [cone(onc(x*.043,z0-.026),onc(x*.043,z0+.026),.0095,.0095,W,.003), cone(onc(x*.066,z0-.016),onc(x*.066,z0+.016),.0085,.0085,W,.003)]
        v,f,_ = sdf.mesh(E,.0025); new_obj('emb',to_mesh('emb',H(v),f),mat('embm',(.9,.9,.92),.6,bump=.6,bscale=500),s.head)
        # headphone
        a = np.linspace(-1.62,1.62,21); r = V(.283,0,.290); cz = 1.245
        for w,rad,mm in ((0,.0135,g),(.013,.006,ch),(-.013,.006,ch)): tube([H((math.sin(q)*r[0],.035+w,cz+math.cos(q)*r[2])) for q in a],[rad]*21,'band',mm,s.head)
        for x in (1,-1):
            c=V(x*.268,.03,1.19); v,f,_ = sdf.mesh([ell(c,(.036,.078,.092),W)],.005); new_obj('pad',to_mesh('pad',H(v),f),mat('padm',(.012,.012,.014),.6),s.head)
            v,f,_ = sdf.mesh([ell(c+V(x*.030,0,0),(.030,.070,.083),W),ell(c+V(x*.090,0,0),(.036,.2,.2),W,.004,op=1)],.004); new_obj('cup',to_mesh('cup',H(v),f),g,s.head)
            b = np.linspace(0,2*math.pi,33); tube([H(c+V(x*.034,math.cos(q)*.066,math.sin(q)*.078)) for q in b],[.0035]*33,'ring',ch,s.head)

    def pose(s, **kw):
        q = {**REST,**kw}; s.root.location = (q['x'],q['y'],q['z']); s.root.rotation_euler = (0,0,q['yaw'])
        T = np.zeros((14,3,4)); sq = q['sq']; 
        def put(b, R, o_rest, o_new): T[b,:,:3] = R; T[b,:,3] = o_new-R@o_rest
        H0 = V(0,.03,.43); H = H0+V(q['hx'],q['hy'],-q['hip']); Rh = Rz(q['twist']*.4)@Rx(q['lean']*.4)@Ry(q['side']*.5); St = np.diag([1+sq*.5,1+sq*.5,1-sq])
        put(0,Rh@St,H0,H); C0 = V(0,.01,.62); C = H+Rh@St@(C0-H0); R = Rz(q['twist'])@Rx(q['lean'])@Ry(q['side']); put(1,R@St,C0,C)
        Nk = C+R@St@(NECK-C0); RH = R@Rx(-q['lean']*.8)@Rz(q['hyaw'])@Rx(q['hpitch'])@Ry(q['hroll']); s.head.matrix_local = M4(RH,Nk)
        put(12,RH,NECK,Nk); s.grip = {}
        for i,(x,h,po,rl,ft,fp,fy) in enumerate(((1,'hl','pl','rl','ftl','fpl','fyl'),(-1,'hr','pr','rr','ftr','fpr','fyr'))):
            sh = C+R@St@(SH[x]-C0); tg = V(*q[h])+(sh if q['rel'] else 0); el,wr = ik(sh,tg,L1,L2,q[po]); up = V(0,1,.3)
            f0 = bframe(EL[x]-SH[x],up); f1 = bframe(el-sh,up); put(2+4*i,f1@f0.T,SH[x],sh)
            f0 = bframe(WR[x]-EL[x],up); f1 = bframe(wr-el,up); put(3+4*i,f1@f0.T,EL[x],el); s.grip[x] = (wr,nrm(wr-el))
            RF = Rz(q[fy]-x*.2)@Rx(q[fp]); hp = H+Rh@St@(HP[x]-H0); an = V(*q[ft])+RF@(AN[x]-V(x*.16,-.03,0)); d = an-hp; d0 = AN[x]-HP[x]
            Q = bframe(d,V(0,1,0))@np.diag([1,1,np.linalg.norm(d)/np.linalg.norm(d0)])@bframe(d0,V(0,1,0)).T; put(4+4*i,Q,HP[x],hp); put(5+4*i,RF,AN[x],an)
        tr = Rh@Rz(q['tail']*.5); t0 = H+Rh@St@(TL[0]-H0); put(10,tr,TL[0],t0); t1 = t0+tr@(TL[1]-TL[0]); put(11,tr@Rz(q['tail']*.9)@Ry(q['tail']*.4),TL[1],t1)
        if getattr(s,'lite',0): return      # untuk motion blur: rangka sahaja, tanpa bulu
        T = T.astype(np.float32)
        M = np.tensordot(s.bw,T[:12],(1,0)); v = np.einsum('nij,nj->ni',M[:,:,:3],s.bv.astype(np.float32))+M[:,:,3]
        s.body.data.vertices.foreach_set('co',v.ravel()); s.body.data.update()
        op = q['open']; nb_ = s.nb_; out = np.empty_like(s.pts); P = s.pts
        M = np.tensordot(s.fw[:nb_,:12],T[:12],(1,0)); out[:nb_] = np.einsum('nij,nkj->nki',M[:,:,:3],P[:nb_])+M[:,None,:,3]
        hq = P[nb_:].copy(); hq[:,:,2] -= (s.jw[nb_:]*.044*op)[:,None]; hq[:,:,1] += (s.jw[nb_:]*.010*op)[:,None]
        out[nb_:] = hq@T[12,:,:3].T+T[12,:,3]
        out += (np.asarray(q['wind'],np.float32)[None,None]*(np.minimum(s.L,.1)[:,None]*s.tt[None]**1.6)[:,:,None]).astype(np.float32)
        s.cu.attributes['position'].data.foreach_set('vector',out.ravel()); s.cu.update_tag()
        s.setface(op,q['wide'],q['smile'])
        for x,e,up,lo in s.eyes:
            p = V(x*.100,-.163,1.196)-NECK; e.matrix_local = M4(Rz(q['gx'])@Rx(q['gz']),p); o = 1-q['lid']
            up.matrix_local = M4(Rz(x*.25)@Ry(x*(q['brow']*.55))@Rx(-math.radians(-16+58*o)),p)
            lo.matrix_local = M4(Rz(x*.25)@Rx(math.radians((38-6*max(q['smile'],0))*(o*.7+.3))),p)
        s.tongue.matrix_local = M4(Rx(-.2),V(0,-.165,1.058-.034*op)-NECK); s.tongue.hide_render = op<.2
        for f in s.fang: f.hide_render = op<.15
