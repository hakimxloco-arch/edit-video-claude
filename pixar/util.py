"""Alat bantu: bahan, mesh, matriks, IK."""
import bpy, numpy as np, math
from mathutils import Matrix, Vector
import sdf
from sdf import cone, ell
V = lambda *a: np.array(a, float)
def Rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def nrm(v): return v/(np.linalg.norm(v)+1e-9)
def lin(h): 
    h = h.lstrip('#'); c = np.array([int(h[i:i+2], 16)/255 for i in (0,2,4)])
    return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
def M4(R, t):
    m = np.eye(4); m[:3,:3] = R; m[:3,3] = t; return Matrix(m.tolist())

def mat(name, col=None, rough=.5, sss=0, coat=0, sheen=0, metal=0, bump=0, bscale=200, emit=0, attr=False):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    S = lambda k, v: b.inputs[k].__setattr__('default_value', v)
    if col is not None: S('Base Color', (*col, 1))
    S('Roughness', rough); S('Metallic', metal)
    if sss: S('Subsurface Weight', sss); S('Subsurface Radius', (1, .35, .2)); S('Subsurface Scale', .025)
    if coat: S('Coat Weight', coat); S('Coat Roughness', .15)
    if sheen: S('Sheen Weight', sheen); S('Sheen Roughness', .4)
    if emit: S('Emission Color', (*col, 1)); S('Emission Strength', emit)
    if attr:
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'Col'
        nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    if bump:
        tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = bscale; bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .002
        nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m

def eye_mat(name, iris):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links
    b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .12
    b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .02
    tc = N.new('ShaderNodeTexCoord'); vn = N.new('ShaderNodeVectorMath'); vn.operation = 'NORMALIZE'
    dt = N.new('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; dt.inputs[1].default_value = (0,-1,0)
    ac = N.new('ShaderNodeMath'); ac.operation = 'ARCCOSINE'
    cr = N.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
    iris = np.array(iris)
    st = [(0,(.002,)*3),(.29,(.002,)*3),(.31,tuple(iris*.6)),(.50,tuple(np.minimum(iris*2.3,1))),(.575,tuple(iris*.3)),(.605,(.02,.015,.015)),(.64,(.86,.87,.9)),(1,(.86,.84,.85))]
    while len(e) < len(st): e.new(.5)
    for q, (p, c) in zip(e, st): q.position = p; q.color = (*c, 1)
    L.new(tc.outputs['Object'], vn.inputs[0]); L.new(vn.outputs[0], dt.inputs[0])
    L.new(dt.outputs['Value'], ac.inputs[0]); L.new(ac.outputs[0], cr.inputs[0]); L.new(cr.outputs[0], b.inputs['Base Color'])
    return m

def new_obj(name, me, m, parent=None):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if me and m: me.materials.append(m)
    if parent: o.parent = parent
    return o
def to_mesh(name, v, f, c=None):
    me = bpy.data.meshes.new(name); nv, nf = len(v), len(f)
    me.vertices.add(nv); me.vertices.foreach_set('co', np.asarray(v, np.float32).ravel())
    me.loops.add(nf*3); me.loops.foreach_set('vertex_index', np.asarray(f, np.int32).ravel())
    me.polygons.add(nf); me.polygons.foreach_set('loop_start', np.arange(0, nf*3, 3, dtype=np.int32))
    if c is not None:
        a = me.attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        a.data.foreach_set('color', np.c_[c, np.ones(nv)].astype(np.float32).ravel())
    me.update(calc_edges=True); me.shade_smooth(); return me

def shell(r, col, m, name, parent, flip=False, n=28):
    """separuh sfera (kelopak mata), kutub +Z, dengan bibir tebal"""
    prof = [(math.cos(a)*r, math.sin(a)*r) for a in np.linspace(math.pi/2, 0, 14)]
    prof += [(r+.001,-.004),(r-.003,-.0065),(r-.0075,-.004),(r-.008,.004)]
    vs, fs = [], []
    for i in range(n):
        t = 2*math.pi*i/n
        for x, z in prof: vs.append((x*math.cos(t), x*math.sin(t), -z if flip else z))
    k = len(prof)
    for i in range(n):
        for j in range(k-1):
            a, b, c, d = i*k+j, ((i+1)%n)*k+j, ((i+1)%n)*k+j+1, i*k+j+1
            fs += [(a,b,c),(a,c,d)]
    return new_obj(name, to_mesh(name, vs, fs, np.tile(col, (len(vs),1))), m, parent)

def tube(pts, rad, name, m, parent, flat=1):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 4; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u = True; sp.order_u = 4; sp.resolution_u = 6
    for q, p, r in zip(sp.points, pts, rad): q.co = (*p, 1); q.radius = r
    return new_obj(name, cu, m, parent)

def ik(a, t, l1, l2, pole):
    d = t-a; L = np.linalg.norm(d); m = (l1+l2)*.999
    if L > m: d = d/L*m; L = m; t = a+d
    u = d/L; c = (l1*l1-l2*l2+L*L)/(2*L); h = math.sqrt(max(l1*l1-c*c, 0))
    p = np.array(pole, float); p = nrm(p-u*p.dot(u))
    return a+u*c+p*h, t

def nrm_rows(a): return a/(np.linalg.norm(a,axis=1)[:,None]+1e-9)
def frame(z):
    z = nrm(z); a = V(1,0,0) if abs(z[0]) < .8 else V(0,1,0); x = nrm(np.cross(a,z)); return np.c_[x, np.cross(z,x), z]
