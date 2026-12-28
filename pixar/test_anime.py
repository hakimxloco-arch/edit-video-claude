"""Ujian watak anime: 4 sudut -> helaian. test_anime.py <keluar.png>"""
import sys,time; sys.path.insert(0,__file__.rsplit('/',1)[0])
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from anime import *; from mathutils import Vector
sc=bpy.context.scene; sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.12,.25,.75,1)
t=time.time(); c=Hero(); print('bina',time.time()-t); cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
r=sc.render; r.engine='CYCLES'; sc.cycles.samples=16; sc.cycles.use_denoising=False; r.resolution_x=480; r.resolution_y=640; sc.view_settings.view_transform='Khronos PBR Neutral'
R=[]
for i,(l,tz,k) in enumerate((((0,-4.6,1.1),.82,dict(hand='open')),((.1,-1.9,1.4),1.40,dict(open=.8,smile=.4,lid=.02,hand='open')),((-3.2,-3.0,1.3),.85,dict(hand='fist',hl=(.36,-.33,.80),hr=(-.36,-.33,.80),smile=.3,hip=.15,lean=.2)),((1.3,1.7,1.5),1.35,{}),((1.0,-1.7,1.25),1.40,dict(smile=.6,lid=.1,brow=-.4)),((0,-4.6,1.1),.95,dict(hand='fist',hl=(.45,-.1,1.12),hr=(-.45,-.1,1.12),smile=.8,open=.5)))):
    c.pose(**{**dict(lid=.08,smile=.3,brow=0),**k}); co.location=l; co.rotation_euler=(Vector((0,0,tz))-Vector(l)).to_track_quat('-Z','Y').to_euler(); r.filepath=f'{sys.argv[1]}_{i}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print(i,time.time()-t)
from PIL import Image
im=Image.new('RGB',(1440,1280)); [im.paste(Image.open(f'{sys.argv[1]}_{i}.png').convert('RGB'),(480*(i%3),640*(i//3))) for i in range(6)]; im.save(sys.argv[1])
