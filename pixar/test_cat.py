import sys,time,math
sys.path.insert(0,__file__.rsplit('/',1)[0])
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from cat import *
import sets
sc=bpy.context.scene; sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; bg=sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value=(.6,.75,1,1); bg.inputs[1].default_value=.35
m=sets.M(); S=sets.stage(m); [setattr(o,'hide_render',True) for o in S.ped+S.show]
t=time.time(); c=Cat(); print('build',time.time()-t)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
sc.render.engine='CYCLES'; sc.cycles.samples=20; sc.cycles.use_denoising=True; sc.cycles.max_bounces=4; sc.cycles_curves.shape='RIBBONS'
sc.render.resolution_x=540; sc.render.resolution_y=720; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
out='/tmp/claude-0/s/234278770416/scratchpad/out/'
for n,l,tz,f,k in (('c1',(0,-4.2,1.0),.80,50,{}),('c2',(.25,-1.9,1.25),1.2,50,dict(open=.8,lid=.1,hyaw=.1)),('c3',(-1.5,-3.6,1.3),.8,50,dict(hl=(.2,-.35,1.0),hr=(-.45,-.1,1.15),open=.3,smile=.6,brow=.1,lid=.05,hroll=.1,tail=.5))):
    t=time.time(); c.pose(**{**dict(lid=.28),**k}); t1=time.time()-t
    co.location=l; co.rotation_euler=(Vector((0,0,tz))-Vector(l)).to_track_quat('-Z','Y').to_euler(); cam.lens=f; sc.render.filepath=out+n+'.png'
    t=time.time(); bpy.ops.render.render(write_still=True); print(n,'pose',t1,'render',time.time()-t)
