"""Badan 3D penuh (baju T hitam, seluar pendek hitam jalur kuning, kasut) untuk watak rujukan. Kepala datang dari gambar (studio45.py).
Guna rangka + mesh Hero (anime.py), bahan ditukar kepada PBR lembut gaya filem animasi 3D."""
import os; os.environ.setdefault("LEG",".13")
import bpy, bmesh, numpy as np, util, anime
from util import *
COL=dict(baju=('#1B191B',.80,dict(sheen=.25,bump=.35,bscale=260)),kulit=('#EDA57C',.45,dict(sss=.25)),seluar=('#232126',.7,dict(sheen=.2,bump=.25,bscale=200)),jalur=('#FFC21A',.55,{}),stokin=('#ECE8E0',.7,{}),kasut=('#E9E6E0',.5,{}),kasutb=('#FFC21A',.5,{}),tapak=('#F4F1EA',.55,{}))
def fake(name,*a,**k):
    c,r,o=COL.get(name,('#1B191B',.6,{})); return mat('b_'+name,lin(c),r,**o)
_cel=anime.cel
def cel(name,*a,**k):
    m=fake(name); bpy.data.materials.get(name) or m
    if name=='kulit': m2=bpy.data.materials.new('kulit') if 'kulit' not in bpy.data.materials else bpy.data.materials['kulit']; m2.use_nodes=True; b=m2.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*lin(COL['kulit'][0]),1); b.inputs['Roughness'].default_value=.46; b.inputs['Subsurface Weight'].default_value=.2; b.inputs['Subsurface Radius'].default_value=(1,.35,.2); b.inputs['Subsurface Scale'].default_value=.02; return m2
    return m
anime.cel=cel
def strip(o):          # buang cangkerang garis luar, kekalkan bilangan verteks
    bm=bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index==1],context='FACES_ONLY'); bm.to_mesh(o.data); bm.free()
class Body(anime.Hero):
    def __init__(s):
        super().__init__()
        for o,*_ in s.parts: strip(o)
        for o in s.hands.values(): strip(o)
        for o,*_ in s.parts:
            if o.name.startswith('stokin'): o.data.materials[0]=fake('stokin')
        for o in s.point.values(): strip(o)
        for o in list(s.head.children): bpy.data.objects.remove(o)
        for o in list(s.chest.children):
            if o.name.startswith('kolar'): bpy.data.objects.remove(o)
            else: bpy.data.objects.remove(o)
        s.head_pt=bpy.data.objects.new('hp',None); bpy.context.scene.collection.objects.link(s.head_pt); s.head_pt.parent=s.head
        s.lite=0
    def pose(s,**k):
        k=dict(k); sc_=k.pop('scale',1); s.root.scale=(sc_,)*3; s.k=k
        s.lastkey=dict(op=round(k.get('open',0),2)); f=anime.to_img; anime.to_img=lambda *a:type('x',(),dict(update_tag=lambda s:None))()
        try: super().pose(**k)
        finally: anime.to_img=f
        for x in (1,-1): o=s.point[x]; z=nrm(V(-x*.10,-1,.34)); a=nrm(V(1,0,0)-z*z[0]); o.matrix_basis=M4(np.c_[a,np.cross(z,a),z]*1.22,s.grip[x][0]); o.hide_render=k.get('pt')!=x; s.hands[x,'open'].hide_render|=k.get('pt')==x; s.hands[x,'fist'].hide_render|=k.get('pt')==x
    def build_hands(s):
        super().build_hands(); sk=bpy.data.materials['kulit']; O=V(0,0,0)
        for x in (1,-1):       # tangan menunjuk (jari telunjuk ke depan)
            p=[ell((0,.004,-.004),(.040,.030,.042),anime.W,.01),cone((0,0,-.05),(0,0,-.01),.033,.034,anime.W,.02),cone((-x*.026,-.002,.02),(-x*.027,-.004,.108),.0145,.0115,anime.W,.007),cone((-x*.036,-.010,-.022),(-x*.008,-.046,-.002),.0135,.0110,anime.W,.006)]+[ell((k,-.016,.012-abs(k)*.12),(.0112,.029,.031),anime.W,.004) for k in (-.010,.010,x*.030)]
            s.point=getattr(s,'point',{}); s.point[x]=s.hp_('tangan_point',p,sk,.0042,.0040,par=s.root,piv=O)

def wrinkle(m, k=1.):          # kedut kain
    nt=m.node_tree; N,L=nt.nodes,nt.links; b=N['Principled BSDF']; a=N.new('ShaderNodeAttribute'); a.attribute_name='rest'; mp=N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(.2,.5,.3); mp.inputs['Scale'].default_value=(5,5,11); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.; n.inputs['Detail'].default_value=2.5; n.inputs['Distortion'].default_value=1.6
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.75*k; bp.inputs['Distance'].default_value=.035; L.new(a.outputs['Vector'],mp.inputs[0]); L.new(mp.outputs[0],n.inputs['Vector']); L.new(n.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
def tabby(name='bulu', plain=False):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N,L=nt.nodes,nt.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=.85; b.inputs['Sheen Weight'].default_value=.6; b.inputs['Sheen Roughness'].default_value=.5
    tc=N.new('ShaderNodeTexCoord'); f=N.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=95; f.inputs['Detail'].default_value=3; ms=N.new('ShaderNodeMapping'); ms.inputs['Scale'].default_value=(1,1,.22); L.new(tc.outputs['Object'],ms.inputs[0]); L.new(ms.outputs[0],f.inputs['Vector']); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.9; bp.inputs['Distance'].default_value=.006; L.new(f.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    cr=N.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.36; e[0].color=(*lin('#4A4644'),1); e[1].position=.60; e[1].color=(*lin('#A39C97'),1)
    if plain: e[0].color=(*lin('#8F8884'),1); e[1].color=(*lin('#D2CAC4'),1); L.new(f.outputs[0],cr.inputs[0])
    else:
        a=N.new('ShaderNodeAttribute'); a.attribute_name='rest'; ab=N.new('ShaderNodeVectorMath'); ab.operation='ABSOLUTE'; dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; dt.inputs[1].default_value=(.64,0,-.77); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=14; M=lambda op,x,y: (lambda q:(setattr(q,'operation',op),[L.new(v,q.inputs[i]) if not isinstance(v,(int,float)) else setattr(q.inputs[i],'default_value',v) for i,v in enumerate((x,y))],q.outputs[0])[-1])(N.new('ShaderNodeMath'))
        L.new(a.outputs['Vector'],ab.inputs[0]); L.new(ab.outputs[0],dt.inputs[0]); L.new(a.outputs['Vector'],no.inputs['Vector']); w=M('SINE',M('ADD',M('MULTIPLY',dt.outputs['Value'],95.),M('MULTIPLY',no.outputs[0],5.)),0); w=M('ADD',M('MULTIPLY',w,.26),M('ADD',M('MULTIPLY',f.outputs[0],.5),.28)); L.new(w,cr.inputs[0])
    L.new(cr.outputs[0],b.inputs['Base Color']); return m
class CatBody(Body):           # kucing berdiri macam manusia: baju T hitam, seluar pendek, bulu belang, ekor
    def __init__(s):
        super().__init__(); f1,f2=tabby(),tabby('bulu2',True); sw={'kulit':f1,'b_stokin':f1}
        for o in [x[0] for x in s.parts]:
            for i,m in enumerate(o.data.materials):
                if m and m.name in sw: o.data.materials[i]=sw[m.name]
        for o in list(s.hands.values())+list(s.point.values()): o.data.materials[0]=f2
        s.tail=tube([V(0,.10,.74),V(.02,.28,.70),V(.10,.42,.82),V(.16,.44,1.02),V(.10,.40,1.16)],[.040,.040,.038,.036,.022],'ekor',f1,s.root)
