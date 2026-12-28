"""Watak anime 3D (cel-shading + garis luar + muka dilukis setiap frame).  Antara muka sama seperti Cat."""
import bpy, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
import sdf
from sdf import cone, ell
from util import *
from cat import REST, bframe
W = (1,1,1); NECK = V(0,.02,1.09); HS = .80      # HS = skala kepala
SH = {x:V(x*.175,.005,.985) for x in (1,-1)}; EL = {x:V(x*.325,.0,.805) for x in (1,-1)}; WR = {x:V(x*.455,-.03,.615) for x in (1,-1)}
HP = {x:V(x*.095,.0,.56) for x in (1,-1)}; KN = {x:V(x*.125,-.02,.33) for x in (1,-1)}; AN = {x:V(x*.16,.01,.10) for x in (1,-1)}
# peta badan dewasa: lebih tinggi & bahu lebih lebar (mesh dibina dalam ruang asal, kemudian dipetakan)
import os
LEG = float(os.environ.get('LEG',0)); leg_ = lambda z: LEG*np.clip((z-.10)/.46,0,1)          # LEG>0: kaki lebih panjang (badan realistik)
def tall(p):
    p = np.array(p,float); z = p[...,2].copy(); u = np.clip((z-.62)/.30,0,1); p[...,2] = z+.185*np.maximum(0,z-.12)+leg_(z); p[...,0] *= 1+.17*u*u*(3-2*u)*np.clip((1.12-z)/.05,0,1); return p
SH0,EL0,WR0,HP0,KN0,AN0,NECK0 = SH,EL,WR,HP,KN,AN,NECK
sh_x = {x:tall(SH[x]) for x in (1,-1)}; WID = {x:sh_x[x][0]-SH[x][0] for x in (1,-1)}
SH1 = sh_x; EL1 = {x:tall(EL[x]*V(1,1,1)) for x in (1,-1)}; WR1 = {x:tall(WR[x]) for x in (1,-1)}; HP1 = {x:tall(HP[x]) for x in (1,-1)}; KN1 = {x:tall(KN[x]) for x in (1,-1)}; AN1 = AN; NECK1 = tall(NECK)+V(0,0,.030)
ln = lambda a,b: float(np.linalg.norm(a-b)); L1,L2,L3,L4 = ln(SH1[1],EL1[1]),ln(EL1[1],WR1[1]),ln(HP1[1],KN1[1])*1.02,ln(KN1[1],AN1[1])*1.02
SKIN, SKSH = '#F6C39C', '#D98F72'; LINE = '#1A1020'
F0, FS, FN = (-.25,1.05), .50, 1024                      # kawasan tekstur muka (m) & saiz

# ---------- bahan cel
def tint():
    g = bpy.data.node_groups.get('TINT')
    if g: return g
    g = bpy.data.node_groups.new('TINT','ShaderNodeTree'); out = g.nodes.new('NodeGroupOutput')
    for i,(n,c) in enumerate((('Lit',(1,1,1,1)),('Shade',(.80,.84,1.1,1)),('Rim',(.25,.5,1,1)))):
        g.interface.new_socket(n,in_out='OUTPUT',socket_type='NodeSocketColor'); r = g.nodes.new('ShaderNodeRGB'); r.name = n; r.outputs[0].default_value = c; g.links.new(r.outputs[0],out.inputs[i])
    return g
def set_tint(**k):
    for n,c in k.items(): tint().nodes[n].outputs[0].default_value = (*c,1)
def cel(name, base, shade, thr=.12, sph=0, rim=1., spec=0, img=None, rest_uv=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N,Lk = nt.nodes,nt.links; N.clear(); L = Lk.new
    def M(op,a,b=None,c=None):
        n = N.new('ShaderNodeMath'); n.operation = op
        for i,x in enumerate((a,b,c)):
            if x is None: continue
            if isinstance(x,(int,float)): n.inputs[i].default_value = x
            else: L(x,n.inputs[i])
        return n.outputs[0]
    def mix(f,a,b,t='MIX'):
        n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = t
        for i,x in ((0,f),(6,a),(7,b)):
            if isinstance(x,(int,float)): n.inputs[i].default_value = x
            elif isinstance(x,(tuple,np.ndarray)): n.inputs[i].default_value = (*x,1)
            else: L(x,n.inputs[i])
        return n.outputs[2]
    def step(x,a,b): n = N.new('ShaderNodeMapRange'); n.interpolation_type = 'SMOOTHSTEP'; L(x,n.inputs[0]); n.inputs[1].default_value = a; n.inputs[2].default_value = b; return n.outputs[0]
    ge = N.new('ShaderNodeNewGeometry'); nn = ge.outputs['Normal']
    if sph:                                              # normal sfera: bayang muka/topi yang bersih
        at = N.new('ShaderNodeAttribute'); at.attribute_name = 'nn'; vt = N.new('ShaderNodeVectorTransform'); vt.vector_type = 'VECTOR'; vt.convert_from = 'OBJECT'; vt.convert_to = 'WORLD'; L(at.outputs['Vector'],vt.inputs[0])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'VECTOR'; mx.inputs[0].default_value = sph; L(nn,mx.inputs[4]); L(vt.outputs[0],mx.inputs[5]); no = N.new('ShaderNodeVectorMath'); no.operation = 'NORMALIZE'; L(mx.outputs[1],no.inputs[0]); nn = no.outputs[0]
    vc = N.new('ShaderNodeVectorTransform'); vc.vector_type = 'NORMAL'; vc.convert_from = 'WORLD'; vc.convert_to = 'CAMERA'; L(nn,vc.inputs[0]); sx = N.new('ShaderNodeSeparateXYZ'); L(vc.outputs[0],sx.inputs[0]); X,Y,Z = sx.outputs
    d = M('ADD',M('ADD',M('MULTIPLY',X,-.52),M('MULTIPLY',Y,.58)),M('MULTIPLY',Z,-.62)); sh = N.new('ShaderNodeAttribute'); sh.attribute_name = 'sh'; d = M('ADD',d,sh.outputs['Fac'])
    f = step(d,thr-.025,thr+.025); tg = N.new('ShaderNodeGroup'); tg.node_tree = tint(); lit, dk, rc = tg.outputs
    bc = lin(base); feat = None
    if rest_uv is not None:                              # logo pada baju
        a = N.new('ShaderNodeAttribute'); a.attribute_name = 'rest'; s3 = N.new('ShaderNodeSeparateXYZ'); L(a.outputs['Vector'],s3.inputs[0]); (x0,z0,w,h) = rest_uv; cb = N.new('ShaderNodeCombineXYZ'); L(M('DIVIDE',M('SUBTRACT',s3.outputs[0],x0),w),cb.inputs[0]); L(M('DIVIDE',M('SUBTRACT',s3.outputs[2],z0),h),cb.inputs[1]); uv = cb.outputs[0]; yy = s3.outputs[1]
    elif img is not None:
        tc = N.new('ShaderNodeTexCoord'); s3 = N.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],s3.inputs[0]); cb = N.new('ShaderNodeCombineXYZ'); L(M('DIVIDE',M('SUBTRACT',s3.outputs[0],F0[0]),FS),cb.inputs[0]); L(M('DIVIDE',M('SUBTRACT',s3.outputs[2],F0[1]-NECK[2]),FS),cb.inputs[1]); uv = cb.outputs[0]; yy = s3.outputs[1]
    ca = mix(1.,bc,lit,'MULTIPLY'); cs = mix(1.,lin(shade),dk,'MULTIPLY')
    if img is not None:
        ti = N.new('ShaderNodeTexImage'); ti.image = img; ti.extension = 'CLIP'; ti.interpolation = 'Cubic'; L(uv,ti.inputs[0]); k = M('MULTIPLY',ti.outputs[1],M('LESS_THAN',yy,-.03))
        ca = mix(k,ca,mix(1.,ti.outputs[0],lit,'MULTIPLY')); cs = mix(M('MULTIPLY',k,.97),cs,mix(1.,mix(.12,ti.outputs[0],lin(shade)),dk,'MULTIPLY'))
    c = mix(f,cs,ca)
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; L(ge.outputs['Normal'],lw.inputs[1]) if False else None
    if spec: c = mix(M('MULTIPLY',step(M('ADD',M('MULTIPLY',d,1.),0),spec,spec+.03),.55),c,mix(1.,(.30,.38,.62),lit,'MULTIPLY'))
    if rim: r = M('MULTIPLY',step(lw.outputs['Facing'],.68,.73),step(X,.30,.42)); c = mix(M('MULTIPLY',r,0.8*rim),c,rc)
    em = N.new('ShaderNodeEmission'); L(c,em.inputs[0]); o = N.new('ShaderNodeOutputMaterial'); L(em.outputs[0],o.inputs[0]); return m
def outline_mat(col=LINE, name='garis'):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; N,L = m.node_tree.nodes,m.node_tree.links.new; N.clear(); ge = N.new('ShaderNodeNewGeometry'); lp = N.new('ShaderNodeLightPath'); tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*lin(col),1)
    a = N.new('ShaderNodeMath'); a.operation = 'SUBTRACT'; L(lp.outputs['Is Camera Ray'],a.inputs[0]); L(ge.outputs['Backfacing'],a.inputs[1]); a.use_clamp = True
    x = N.new('ShaderNodeMixShader'); L(a.outputs[0],x.inputs[0]); L(tr.outputs[0],x.inputs[1]); L(em.outputs[0],x.inputs[2]); o = N.new('ShaderNodeOutputMaterial'); L(x.outputs[0],o.inputs[0]); return m
def vnorm(v,f):
    n = np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); o = np.zeros_like(v)
    for i in range(3): o += np.stack([np.bincount(f[:,i],n[:,k],len(v)) for k in range(3)],1)
    return nrm_rows(o)
def hull(v,f,t):
    v = np.asarray(v,float); f = np.asarray(f); c = v.mean(0); a,b,d = v[f[:,0]]-c,v[f[:,1]]-c,v[f[:,2]]-c
    if (a*np.cross(b,d)).sum() < 0: f = f[:,::-1]                    # pastikan normal menghala keluar
    return np.r_[v,v+vnorm(v,f)*t], np.r_[f,f[:,::-1]+len(v)]
def outline_obj(o, t):
    """tambah cangkerang garis luar pada mesh prop"""
    me = o.data; bpy.context.view_layer.update(); n = len(me.vertices); co = np.empty(n*3,np.float32); me.vertices.foreach_get('co',co); co = co.reshape(-1,3)
    me.calc_loop_triangles(); tr = np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',tr); tr = tr.reshape(-1,3); h = to_mesh('h',co+vnorm(co.astype(float),tr)*t,tr[:,::-1])
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); k = len(bm.faces); bm.from_mesh(h); bm.faces.ensure_lookup_table(); me.materials.append(outline_mat())
    for q in bm.faces[k:]: q.material_index = len(me.materials)-1
    bm.to_mesh(me); bm.free()

# ---------- lukisan
def logo():
    k = 4; im = Image.new('RGBA',(512*k,560*k),(0,0,0,0)); d = ImageDraw.Draw(im)
    R = lambda *p: [(x*k,y*k) for x,y in p]
    def slab(g, col, w):
        for p in g: d.polygon(R(*p),fill=col); d.line(R(*p,p[0],p[1]),fill=col,width=w*k,joint='curve') if w else None
    A_ = [[(120,120),(230,120),(300,430),(210,430),(190,330),(150,330),(130,430),(40,430)],[(20,400),(150,400),(150,480),(20,480)],[(190,400),(320,400),(320,480),(190,480)]]
    I_ = [[(350,60),(430,60),(430,350),(350,350)],[(315,40),(465,40),(465,110),(315,110)],[(315,310),(465,310),(465,385),(315,385)]]
    for w,c in ((44,'#F0703C'),(26,'#FFF1DC'),(12,'#3A1D10'),(0,'#EE9420')): slab(A_,c,w); slab(I_,c,w)
    d.polygon(R((165,280),(185,280),(178,215),(172,215)),fill='#3A1D10')
    for i in range(3): d.line(R((352,220-i*26),(428,190-i*26)),fill='#1D1D28' if i%2==0 else '#FFFFFF',width=16*k)
    d.ellipse(R((58,415),(112,469)),fill='#FFFFFF',outline='#1D1D28',width=6*k); d.arc(R((70,400),(130,484)),120,240,fill='#1D1D28',width=5*k)
    return im.resize((512,560),Image.LANCZOS)
def to_img(name, im):
    a = np.asarray(im.convert('RGBA'),np.float32)[::-1]/255; h,w = a.shape[:2]; i = bpy.data.images.get(name) or bpy.data.images.new(name,w,h,alpha=True); i.alpha_mode = 'CHANNEL_PACKED' if name != 'x' else 'STRAIGHT'; i.pixels.foreach_set(a.ravel()); i.update(); return i
P2 = lambda x,z: ((x-F0[0])/FS*FN, (1-(z-F0[1])/FS)*FN)
def face_img(op=0, wide=0, smile=.3, lid=.1, brow=0, gx=0, gz=0):
    im = Image.new('RGBA',(FN,FN),(246,195,156,0)); d = ImageDraw.Draw(im); K = FN/FS
    poly = lambda X,Z,c,dr=d: dr.polygon([P2(a,b) for a,b in zip(X,Z)],fill=c)
    def stroke(X,Z,R,c,dr=d):
        for a,b,r in zip(X,Z,R): p,q = P2(a,b); r = r*K; dr.ellipse((p-r,q-r,p+r,q+r),fill=c)
    T = np.linspace(-1,1,90)
    # bayang topi atas dahi
    X = np.linspace(-.24,.24,60); poly(np.r_[X,X[::-1]],np.r_[X*0+1.47,1.388-.35*X[::-1]**2],'#D98F72')
    # pipi
    bl = Image.new('L',(FN,FN),0); b = ImageDraw.Draw(bl)
    for s in (1,-1): p,q = P2(s*.128,1.200); b.ellipse((p-.036*K,q-.020*K,p+.036*K,q+.020*K),fill=70)
    bl = bl.filter(ImageFilter.GaussianBlur(.010*K)); im.alpha_composite(Image.merge('RGBA',[Image.new('L',(FN,FN),c) for c in (244,120,110)]+[bl])); d = ImageDraw.Draw(im)
    # hidung
    t = np.linspace(0,1,40); poly(np.r_[.004+.024*t,(.028-.024*t)],np.r_[1.213-.004*np.sin(t*3.14),1.213+.012*np.sin(t*3.14)],'#D98F72'); 
    stroke(-.014+.028*t,1.2085-.0035*np.sin(t*3.14),.0011+.0009*np.sin(t*3.14),'#8A4636')
    # mata
    e_o = 1-lid
    for s in (1,-1):
        cx,cz = s*.086,1.288; w,h = .043,.0315
        up = h*e_o*(1-np.abs(T)**2.5)+.004*T; lo = -h*.80*(.25+.75*e_o)*(1-np.abs(T)**2.8)*min(1,e_o*3)+.004*T+max(smile,0)*.006*(1-T*T)
        if e_o < .12: arc = (-.012 if smile < .5 else .010)*(1-T*T); up = arc; lo = arc
        ex = cx+s*w*T; zc = cz-.012*(1-e_o)
        if e_o >= .12:
            mk = Image.new('L',(FN,FN),0); ImageDraw.Draw(mk).polygon([P2(a,b) for a,b in zip(np.r_[ex,ex[::-1]],zc+np.r_[up,lo[::-1]])],fill=255)
            ey = Image.new('RGBA',(FN,FN),(250,250,252,255)); g = ImageDraw.Draw(ey); E = lambda x,z,rx,rz,c: g.ellipse((*P2(x-rx,z+rz),*P2(x+rx,z-rz)),fill=c)
            ix,iz = cx-s*.003+gx*.05, cz+.001+gz*.05
            E(ix,iz,.0235,.0295,'#140A0C'); E(ix,iz,.0212,.0272,'#2E1812'); E(ix,iz-.008,.0170,.0175,'#5E331E'); E(ix,iz-.014,.0115,.0095,'#94592F'); E(ix,iz+.001,.0100,.0130,'#120809')
            g.polygon([P2(a,b) for a,b in zip(np.r_[ex,ex[::-1]],zc+np.r_[up+.03,up[::-1]-.010])],fill=(40,24,44,255)) if False else None
            sh_ = Image.new('RGBA',(FN,FN),(0,0,0,0)); ImageDraw.Draw(sh_).polygon([P2(a,b) for a,b in zip(np.r_[ex,ex[::-1]],zc+np.r_[up+.02,up[::-1]-.011])],fill=(60,50,100,95)); ey.alpha_composite(sh_); g = ImageDraw.Draw(ey)
            E(ix-.0080,iz+.0105,.0066,.0078,'#FFFFFF'); E(ix+.0085,iz-.0120,.0034,.0038,'#FFFFFF')
            im.paste(ey,(0,0),mk); d = ImageDraw.Draw(im)
            stroke(ex,zc+lo,.0009+.0012*np.clip(T,0,1),'#5A2A26')
            stroke(ex[20:80],zc+up[20:80]+.0135+.002*T[20:80],.0010*np.ones(60),'#A85C48')       # lipatan kelopak
        stroke(ex,zc+up+.001,.0026+.0026*np.clip(T+.4,0,1.2)*(1-np.clip(T-.75,0,1)*1.5),'#160C12')
        if e_o >= .12: q = np.linspace(0,1,20); stroke(cx+s*(w*.93+.012*q),zc+.004+.009*q+up[-6]*.4,.0036*(1-q)+.0004,'#160C12')
        # kening
        q = np.linspace(0,1,60); bx = cx+s*(-.042+.100*q); bz = 1.343+.008*brow+.012*np.sin(q*2.5)+brow*.016*(.5-q)*(1 if brow > 0 else 1); r = .0086*np.sin((q*.86+.14)*3.14)**.55; stroke(bx,bz,np.nan_to_num(r)+.0012,'#1D1216')
    # mulut
    mz = 1.146; mw = .041+.016*wide+.010*max(smile,0)-.008*op; X = mw*T; cu = (6.0*smile)*X**2
    if op < .10:
        stroke(X,mz+cu,.0012+.0014*(1-T*T),'#5E2320'); q = np.linspace(-1,1,40); stroke(q*.017,mz-.0190+q*q*.0015,.0004+.0010*(1-q*q),'#C9705E')
        stroke(X*.72,mz-.0078+cu*.5,.0050*(1-T*T)+.0002,(214,104,98,245)) 
    else:
        u_ = mz+cu*.6+.006+.004*op*(1-T*T); l_ = mz+cu*.8-(.008+.048*op)*(1-np.abs(T)**2.2)+.004; pts = np.r_[X,X[::-1]],np.r_[u_,l_[::-1]]
        poly(*pts,'#7A1F28'); mk = Image.new('L',(FN,FN),0); poly(*pts,255,ImageDraw.Draw(mk)); inn = im.copy(); g = ImageDraw.Draw(inn)
        g.ellipse((*P2(-.026,l_.min()+.018),*P2(.026,l_.min()-.024)),fill='#EE7F7C'); poly(np.r_[X,X[::-1]],np.r_[u_+.01,u_[::-1]-.0075-.003*op],'#FFFFFF',g); im.paste(inn,(0,0),mk); d = ImageDraw.Draw(im)
        stroke(X,u_,.0019+.0008*(1-T*T),'#5E2320'); stroke(X,l_,.0015+.0008*(1-T*T),'#5E2320'); q = np.linspace(-1,1,40); stroke(q*.016,l_.min()-.0075+q*q*.0015,.0004+.0010*(1-q*q),'#C9705E')
    return im

class Hero:
    def __init__(s):
        s.root = new_obj('Hero',None,None); s.head = new_obj('Hero_head',None,None,s.root); s.parts = []; s.ol = outline_mat(); s.lastkey = None
        s.BP = [ell((0,0,.60),(.17,.13,.11),W), ell((0,0,.88),(.17,.13,.20),W)]
        for x in (1,-1): s.BP += [cone(SH[x],EL[x],.07,.06,W), cone(EL[x],WR[x],.05,.045,W), cone(HP[x],KN[x],.09,.07,W), cone(AN[x],AN[x]+V(0,-.1,-.05),.05,.05,W), cone(KN[x],AN[x],.06,.05,W)]
        s.BP = [np.array([p[:24]],float) for p in s.BP]                    # 0 pinggul 1 dada | 2,3,4,5,6 / 7..11
        s.chest = new_obj('dada',None,None,s.root); s.build_body(); s.build_head(); s.build_hands()
    def skin(s, name, pr, m, bones, res=.010, t=.0056, soft=.035, sh=None, clip=None):
        v,f,_ = sdf.mesh(pr,res)
        if clip is not None: v = clip(v)
        D = np.stack([sdf.at(s.BP[b],v)[0] for b in bones],1); D -= D.min(1)[:,None]; w = np.exp(-D/soft); w[w<.02] = 0; w /= w.sum(1)[:,None]; n = len(v)
        v2,f2 = hull(tall(v),f,t); r2 = np.r_[v,v]; me = to_mesh(name,v2,f2); me.materials.append(m); me.materials.append(s.ol); me.polygons.foreach_set('material_index',np.r_[np.zeros(len(f),np.int32),np.ones(len(f),np.int32)])
        a = me.attributes.new('rest','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',r2.astype(np.float32).ravel()); a = me.attributes.new('sh','FLOAT','POINT'); q = np.zeros(2*n,np.float32); 
        if sh is not None: q[:n] = sh(v)
        a.data.foreach_set('value',q); o = new_obj(name,me,None,s.root); s.parts.append((o,v2.astype(np.float32),np.tile(w,(2,1)).astype(np.float32),bones)); return o
    def build_body(s):
        shirt = cel('baju','#30333F','#181A24',.14,img=to_img('logo',logo()),rest_uv=(-.168,.715,.150,.164)); sk = cel('kulit',SKIN,SKSH,.10); sh = cel('seluar','#1F47DE','#112A92',.10); st = cel('jalur','#F4F6FF','#A9B4E0',.10); so = cel('kasut','#F4F6FF','#A9B4E0',.05); sb = cel('kasutb','#1F47DE','#112A92',.05); sole = cel('tapak','#2B2D3A','#15161F',.05)
        B = lambda x: 2 if x == 1 else 7
        P = [ell((0,.0,.80),(.172,.122,.26),W,.06), ell((0,.0,.93),(.182,.120,.120),W,.06), ell((0,.0,.64),(.178,.132,.16),W,.06)] if LEG else [ell((0,.0,.80),(.190,.142,.26),W,.06), ell((0,.0,.93),(.185,.128,.120),W,.06), ell((0,.0,.64),(.198,.150,.16),W,.06)]
        for x in (1,-1): e = SH[x]+(EL[x]-SH[x])*1.02; P.append(cone(SH[x],e,*((.076,.078) if LEG else (.084,.092)),W,.05))
        if LEG:                                        # badan realistik: bahu bercerun, dada & pinggang
            for x in (1,-1): P.append(cone((x*.045,.022,1.085),(x*.165,.006,1.000),.058,.070,W,.05))
            P.append(ell((0,-.045,.95),(.150,.085,.085),W,.06))
        P.append(ell((0,0,.42),(.5,.5,.125),W,.008,op=1))
        for x in (1,-1): dr = nrm(EL[x]-SH[x]); c = EL[x]+dr*.105; P.append(ell(c,(.16,.16,.095),W,.008,bframe(dr,V(0,1,0)),op=1))
        for x in (1,-1): c = EL[x]; P.append(ell(c,(.066,.066,.05),W,.006,bframe(nrm(EL[x]-SH[x]),V(0,1,0)),op=1))
        s.skin('baju',P,shirt,[0,1,2,7],.0085,sh=lambda v:-.5*np.clip((.60-v[:,2])/.04,0,1)*0)
        for x in (1,-1):
            b = B(x); d = nrm(WR[x]-EL[x]); s.skin('lengan',[cone(SH[x]+(EL[x]-SH[x])*.80,EL[x],.040,.050,W,.03),cone(EL[x],WR[x]-d*.045,.052,.036,W,.03),ell(EL[x]+(WR[x]-EL[x])*.3,(.054,.052,.075),W,.03,bframe(d,V(0,1,0)))],sk,[b,b+1],.007,.0042,.025,sh=lambda v:-.7*np.clip((.052-sdf.at(np.array([cone(SH[x],EL[x],.01,.01,W)[:24]],float),v)[0])/.01,0,1)*(v[:,2]>EL[x][2]+.005))
            s.skin('betis',[cone(KN[x]+V(0,0,.05),AN[x],.066,.044,W,.03),ell(KN[x]+V(0,.018,-.075),(.056,.058,.085),W,.03)],sk,[b+4,b+2],.008,.0042,.03,sh=lambda v:-.8*np.clip((v[:,2]-.285)/.012,0,1))
            s.skin('stokin',[cone(AN[x]+V(0,0,.085),AN[x]+V(0,0,-.02),.055,.052,W,.02)],st,[b+4,b+3],.008,.0042,.02)
            fx = x*.16; s.skin('kasut',[ell((fx,-.055,.058),(.062,.125,.055),W,.02),ell((fx,.022,.085),(.056,.062,.062),W,.03),ell((fx,-.05,-.075),(.3,.4,.1),W,.004,op=1)],so,[b+3],.006)
            s.skin('kasut2',[ell((fx,-.105,.058),(.0655,.080,.050),W,.02),ell((fx,.045,.080),(.060,.048,.055),W,.02),ell((fx,-.05,-.070),(.3,.4,.1),W,.004,op=1),ell((fx,-.045,.05),(.09,.045,.2),W,.004,op=1)],sb,[b+3],.006,.0042)
            s.skin('tapak',[ell((fx,-.050,.020),(.069,.135,.030),W,.01),ell((fx,-.05,.055),(.3,.4,.022),W,.004,op=1),ell((fx,-.05,-.098),(.3,.4,.1),W,.004,op=1)],sole,[b+3],.006,.0042)
        P = [ell((0,.0,.575),(.186,.140,.10),W,.05)]
        for x in (1,-1): P.append(cone(HP[x]+V(0,0,.02),KN[x]+V(x*.003,0,.02),.105,.100,W,.045))
        for x in (1,-1): P.append(ell(KN[x]+V(0,0,-.075),(.125,.2,.10),W,.008,op=1))
        s.skin('seluar',P,sh,[0,4,9],.0085)
        for x in (1,-1): s.skin('jalur',[cone(HP[x]+V(x*.082,0,-.02),KN[x]+V(x*.083,0,.035),.0245,.0245,W,.01),ell(KN[x]+V(0,0,-.075),(.2,.2,.10),W,.004,op=1)],st,[4 if x==1 else 9],.006,.001)
    def hp_(s, name, pr, m, res=.006, t=.0072, cen=(0,.02,1.33), mesh=None, sh=None, par=None, piv=NECK, tf=None):
        v,f = (mesh if mesh else sdf.mesh(pr,res)[:2]); v = np.asarray(v,float); f = np.asarray(f); n = len(v); v2,f2 = hull(tf(v) if tf else v,f,t); me = to_mesh(name,v2-piv,f2); me.materials.append(m); me.materials.append(s.ol); me.polygons.foreach_set('material_index',np.r_[np.zeros(len(f),np.int32),np.ones(len(f),np.int32)])
        a = me.attributes.new('nn','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',np.tile(nrm_rows(v-V(*cen)),(2,1)).astype(np.float32).ravel()); a = me.attributes.new('sh','FLOAT','POINT'); q = np.zeros(2*n,np.float32)
        if sh is not None: q[:n] = sh(v)
        a.data.foreach_set('value',q); return new_obj(name,me,None,par or s.head)
    def build_head(s):
        s.fimg = to_img('muka',face_img()); sk = cel('mukam',SKIN,SKSH,.02,sph=.72,img=s.fimg,rim=.8); sk2 = cel('leher',SKIN,SKSH,.10); hair = cel('rambut','#2A2533','#0F0C15',.52,sph=.5); cap = cel('topi','#343846','#1A1C27',.16,sph=.75,spec=1.02); cap2 = cel('tali','#454A5E','#262938',.10,sph=.6); line = cel('jahit','#6A7290','#3A4056',.1,rim=0)
        s.face = s.hp_('muka',[ell((0,.03,1.365),(.203,.212,.200),W),ell((0,-.030,1.262),(.186,.162,.170),W,.06),ell((.088,-.068,1.200),(.088,.092,.090),W,.05),ell((-.088,-.068,1.200),(.088,.092,.090),W,.05),ell((0,-.115,1.112),(.082,.070,.050),W,.05),ell((0,-.186,1.224),(.024,.026,.020),W,.045)],sk,.0055)
        s.hp_('leherm',[cone((0,.03,.97),(0,.018,1.13),.076,.071,W)],sk2,.007,par=s.chest,piv=V(0,0,0),tf=tall,sh=lambda v:-.9*np.clip((v[:,2]-1.050-.10*(-v[:,1]))/.008,0,1))
        for x in (1,-1):
            s.hp_('telinga',[ell((x*.204,.020,1.272),(.020,.040,.052),W,.01,Rz(-x*.35)),ell((x*.200,.016,1.235),(.016,.026,.022),W,.02),ell((x*.224,.004,1.276),(.012,.022,.032),W,.006,Rz(-x*.35),op=1)],sk2,.004,.0038)
        # rambut: bawah topi, sisi, tengkuk + jambul dalam celah topi
        P = [ell((0,.024,1.385),(.2135,.224,.197),W,.01),ell((0,.050,1.325),(.211,.202,.19),W,.02),ell((0,-.24,1.18),(.30,.27,.215),W,.008,op=1)]
        for x in (1,-1):
            for a,b,r in (((.198,-.055,1.40),(.196,-.082,1.268),.022),((.206,-.020,1.40),(.207,-.035,1.300),.024),((.196,.085,1.30),(.180,.090,1.175),.028),((.150,.150,1.28),(.130,.150,1.135),.034),((.075,.190,1.26),(.065,.180,1.115),.036)): P.append(cone(V(x,1,1)*V(*a),V(x,1,1)*V(*b),r,.003,W,.012))
        P.append(cone((0,.20,1.26),(.0,.19,1.105),.036,.003,W,.012)); s.hp_('rambut',P,hair,.0048,.0045)
        J = []
        for a,b,r in (((-.060,-.185,1.455),(-.020,-.262,1.418),.022),((-.035,-.180,1.480),(.018,-.268,1.436),.025),((.000,-.180,1.490),(.062,-.252,1.440),.025),((.045,-.180,1.475),(.082,-.232,1.425),.020),((-.030,-.180,1.492),(-.064,-.250,1.447),.020),((.02,-.18,1.50),(.024,-.262,1.478),.018)): J.append(cone(a,b,r,.002,W,.006))
        s.hp_('jambul',J,hair,.0045,.0038)
        C = V(0,.022,1.388); R_ = V(.226,.236,.204)
        s.hp_('topi',[ell(C,R_,W),ell(C+V(0,0,-.305),(.6,.6,.300),W,.006,op=1),ell(C+V(0,0,-.01),R_-.012,W,.005,op=1),ell((0,-.225,1.424),(.090,.115,.076),W,.007,op=1)],cap,.0058)
        dome = lambda a,z,q=1.: V(math.sin(a)*R_[0]*q*math.sqrt(max(0,1-((z-C[2])/R_[2])**2)),C[1]-math.cos(a)*R_[1]*q*math.sqrt(max(0,1-((z-C[2])/R_[2])**2)),z)
        s.hp_('tali',[cone(dome(a,1.401,1.012),dome(b,1.401,1.012),.0135,.0135,W,.004) for a,b in zip(np.linspace(-.52,.45,14),np.linspace(-.45,.52,14))],cap2,.004,.0038)
        s.hp_('butang',[ell(dome(a,1.401,1.068),(.0052,.0045,.0052),W) for a in (-.30,-.20,-.10,0,.10)],line,.0024,.0015)
        # jahitan arch + panel
        t = np.linspace(-.2,3.34,26); arch = [V(math.cos(q)*.100,0,1.424+math.sin(q)*.088) for q in t]; arch = [dome(math.asin(max(-1,min(1,p[0]/(R_[0]*math.sqrt(max(.01,1-((p[2]-C[2])/R_[2])**2)))))),p[2],1.004) for p in arch]; tube([p-NECK for p in arch],[.0018]*26,'jahit',line,s.head)
        for a in np.radians([60,120,180,240,300]): tube([dome(a,C[2]+R_[2]*math.sin(e),1.004)-NECK for e in np.linspace(.03,1.5,10)],[.0018]*10,'jahit',line,s.head)
        s.hp_('butangatas',[ell(C+V(0,0,.206),(.018,.018,.009),W)],cap2,.003,.003)
        vs,fs = [],[]; na,nr_ = 40,10                    # lidah topi di belakang
        for sf in (0,1):
            for i in range(na+1):
                a = math.radians(-66+132*i/na)
                for j in range(nr_+1): q = j/nr_; r = 1+q*(.62*math.cos(a)**.8+.02); x = math.sin(a)*R_[0]*(1+q*.12); vs.append((x,C[1]+math.cos(a)*R_[1]*r,1.402-1.1*x*x-.050*q*math.cos(a)-sf*.011))
        o = (na+1)*(nr_+1)
        for i in range(na):
            for j in range(nr_): a,b,c,d = i*(nr_+1)+j,(i+1)*(nr_+1)+j,(i+1)*(nr_+1)+j+1,i*(nr_+1)+j+1; fs += [(a,c,b),(a,d,c),(o+a,o+b,o+c),(o+a,o+c,o+d)]
            a,b = i*(nr_+1)+nr_,(i+1)*(nr_+1)+nr_; fs += [(a,o+b,b),(a,o+a,o+b)]
        s.hp_('lidah',None,cap,mesh=(vs,fs))
        a = np.linspace(0,2*pi_,33); col = cel('kolar','#464A5C','#232633',.1)
        s.hp_('kolar',[cone((math.sin(p)*.094,.012-math.cos(p)*.098,1.052-.016*math.cos(p)),(math.sin(q)*.094,.012-math.cos(q)*.098,1.052-.016*math.cos(q)),.0140,.0140,W,.004) for p,q in zip(a[:-1],a[1:])],col,.005,.0040,par=s.chest,piv=V(0,0,0),tf=tall)
    def build_hands(s):
        sk = bpy.data.materials['kulit']; s.hands = {}; O = V(0,0,0)
        for x in (1,-1):
            fist = [ell((0,.004,-.004),(.040,.030,.042),W,.01),cone((0,0,-.05),(0,0,-.01),.033,.034,W,.02)]+[ell((k,-.016,.012-abs(k)*.12),(.0112,.029,.031),W,.004) for k in (-.030,-.010,.010,.030)]+[cone((-x*.036,-.010,-.022),(-x*.008,-.046,-.002),.0135,.0110,W,.006)]
            op = [cone((0,0,-.05),(0,0,-.015),.032,.032,W,.02),ell((0,0,-.002),(.040,.019,.042),W,.02)]+[cone((k,-.002,.028),(k*1.45,-.012,z),.0125,.0095,W,.007) for k,z in ((-.029,.078),(-.010,.094),(.010,.094),(.029,.080))]+[cone((-x*.026,-.004,-.018),(-x*.066,-.014,.024),.0140,.0105,W,.012)]
            pt = [ell((0,.004,-.004),(.040,.030,.042),W,.01),cone((0,0,-.05),(0,0,-.01),.033,.034,W,.02),cone((-x*.026,-.002,.02),(-x*.030,-.004,.100),.0125,.0095,W,.007)]+[ell((k*-x*-1,-.016,.012),(.0112,.029,.030),W,.004) for k in (-x*.010*-1,-x*.030*-1)]
            for n,p in (('fist',fist),('open',op)): s.hands[x,n] = s.hp_('tangan_'+n,p,sk,.0042,.0040,par=s.root,piv=O)
    def pose(s, **kw):
        q = {**REST,**kw}; s.root.location = (q['x'],q['y'],q['z']); s.root.rotation_euler = (0,0,q['yaw']); T = np.zeros((12,3,4)); sq = q['sq']; hand = q.get('hand','open')
        def put(b,R,o,n): T[b,:,:3] = R; T[b,:,3] = n-R@o
        fz = lambda z: z+leg_(z)+.20*np.clip((z-.45)/.3,0,1)+.20*np.clip((z-.95)/.17,0,1)
        H0 = tall(V(0,0,.56)); H = H0+V(q['hx'],q['hy'],-q['hip']); Rh = Rz(q['twist']*.4)@Rx(q['lean']*.4)@Ry(q['side']*.5); St = np.diag([1+sq*.4,1+sq*.4,1-sq]); put(0,Rh@St,H0,H)
        C0 = tall(V(0,0,.66)); C = H+Rh@St@(C0-H0); R = Rz(q['twist'])@Rx(q['lean'])@Ry(q['side']); put(1,R@St,C0,C); s.chest.matrix_local = M4(R@St,C-R@St@C0)
        Nk = C+R@St@(NECK1-C0); RH = R@Rx(-q['lean']*.8)@Rz(q['hyaw'])@Rx(q['hpitch'])@Ry(q['hroll']); s.head.matrix_local = M4(RH*HS,Nk); s.grip = {}
        for i,(x,h,po,ft,fp,fy) in enumerate(((1,'hl','pl','ftl','fpl','fyl'),(-1,'hr','pr','ftr','fpr','fyr'))):
            k = 5*i; sh = C+R@St@(SH1[x]-C0); tg = V(*q[h]); tg[2] = fz(tg[2]); el,wr = ik(sh,tg,L1,L2,q[po]); up = V(0,1,.3)
            f0 = bframe(EL1[x]-SH1[x],up); put(2+k,bframe(el-sh,up)@f0.T,SH1[x],sh); f0 = bframe(WR1[x]-EL1[x],up); put(3+k,bframe(wr-el,up)@f0.T,EL1[x],el); d = nrm(wr-el); s.grip[x] = (wr,d)
            if hand == 'tray': z = nrm(V(x*.55,-.75,.12)); y = -nrm(V(0,0,1)-z*z[2])
            else: z = d; a = V(1,0,0) if hand == 'fist' else nrm(V(1,.25*x,0)); a = nrm(a-z*z.dot(a)) if abs(z.dot(a)) < .93 else nrm(np.cross(V(0,1,0),z)); y = np.cross(z,a)
            M_ = M4(np.c_[np.cross(y,z),y,z],wr); 
            for n in ('fist','open'): o = s.hands[x,n]; o.hide_render = (n == 'fist') != (hand == 'fist'); o.matrix_local = M_
            RF = Rz(q[fy]-x*.2)@Rx(q[fp]); hp = H+Rh@St@(HP1[x]-H0); an = V(*q[ft])+RF@(AN[x]-V(x*.16,-.03,0)); d = an-hp; m_ = (L3+L4)*.998
            sc_ = max(1,np.linalg.norm(d)/m_); kn,_ = ik(hp,an,L3*sc_,L4*sc_,(x*.35,-1,.1)); u2 = V(0,1,0)
            for b,p0,p1,a,c in ((4+k,HP1[x],KN1[x],hp,kn),(6+k,KN1[x],AN[x],kn,an)): put(b,bframe(c-a,u2)@np.diag([1,1,np.linalg.norm(c-a)/np.linalg.norm(p1-p0)])@bframe(p1-p0,u2).T,p0,a)
            put(5+k,RF,AN[x],an)
        if getattr(s,'lite',0): return
        T = T.astype(np.float32)
        for o,v,w,bn in s.parts: M = np.tensordot(w,T[bn],(1,0)); o.data.vertices.foreach_set('co',(np.einsum('nij,nj->ni',M[:,:,:3],v)+M[:,:,3]).ravel()); o.data.update()
        key = dict(op=round(q['open'],2),wide=round(q['wide'],2),smile=round(q['smile'],2),lid=round(q['lid'],2),brow=round(q['brow'],2),gx=round(q['gx'],2),gz=round(q['gz'],2))
        if key != s.lastkey: s.lastkey = key; to_img('muka',face_img(**key)).update_tag()
pi_ = math.pi
