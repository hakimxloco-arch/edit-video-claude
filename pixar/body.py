"""Badan 3D penuh (baju T hitam, seluar pendek hitam jalur kuning, kasut) untuk watak rujukan. Kepala datang dari gambar (studio45.py).
Guna rangka + mesh Hero (anime.py), bahan ditukar kepada PBR lembut gaya filem animasi 3D."""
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
        s.lastkey=dict(op=round(k.get('open',0),2)); f=anime.to_img; anime.to_img=lambda *a:type('x',(),dict(update_tag=lambda s:None))()
        try: super().pose(**k)
        finally: anime.to_img=f
        for x in (1,-1): o=s.point[x]; z=nrm(V(-x*.10,-1,.34)); a=nrm(V(1,0,0)-z*z[0]); o.matrix_basis=M4(np.c_[a,np.cross(z,a),z]*1.22,s.grip[x][0]); o.hide_render=k.get('pt')!=x; s.hands[x,'open'].hide_render|=k.get('pt')==x; s.hands[x,'fist'].hide_render|=k.get('pt')==x
    def build_hands(s):
        super().build_hands(); sk=bpy.data.materials['kulit']; O=V(0,0,0)
        for x in (1,-1):       # tangan menunjuk (jari telunjuk ke depan)
            p=[ell((0,.004,-.004),(.040,.030,.042),anime.W,.01),cone((0,0,-.05),(0,0,-.01),.033,.034,anime.W,.02),cone((-x*.026,-.002,.02),(-x*.027,-.004,.108),.0145,.0115,anime.W,.007),cone((-x*.036,-.010,-.022),(-x*.008,-.046,-.002),.0135,.0110,anime.W,.006)]+[ell((k,-.016,.012-abs(k)*.12),(.0112,.029,.031),anime.W,.004) for k in (-.010,.010,x*.030)]
            s.point=getattr(s,'point',{}); s.point[x]=s.hp_('tangan_point',p,sk,.0042,.0040,par=s.root,piv=O)
