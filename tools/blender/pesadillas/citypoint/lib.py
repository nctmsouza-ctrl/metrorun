import bpy,math,sys
from mathutils import Vector,Matrix
T='/root/metrorun/modelos/trajes/'
import os
if not os.path.isdir(T): T=os.path.expanduser('~/metrorun/modelos/trajes/')
def limpia(): bpy.ops.wm.read_factory_settings(use_empty=True)
def descuantiza(f):
    # las posiciones vienen en 0..1; los bordes reales están en min/max del archivo
    import json,struct
    b=open(f,'rb').read(); l=struct.unpack_from('<I',b,12)[0]; j=json.loads(b[20:20+l]); a=j['accessors'][j['meshes'][0]['primitives'][0]['attributes']['POSITION']]; p,q=a['min'],a['max']; d=[q[i]-p[i] for i in range(3)]
    return Matrix(((d[0],0,0,p[0]),(0,d[2],0,-p[2]),(0,0,d[1],p[1]),(0,0,0,1)))
def carga(n):
    a=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=T+n+'.glb')
    N=[o for o in bpy.data.objects if o not in a]
    m=max((o for o in N if o.type=='MESH'),key=lambda o:len(o.data.vertices)); r=next((o for o in N if o.type=='ARMATURE'),None)
    m.data.transform(descuantiza(T+n+'.glb')); return m,r
def luz(esc,obj=(0,0,0),mundo=.12):
    s=bpy.context.scene; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=(.35,.45,.6,1); b.inputs[1].default_value=mundo*3
    for p,e,c,t in (((-.8,-1.2,1.5),40,(1,.9,.78),.5),((1.2,-.5,.7),14,(.6,.75,1),.8),((.5,1.3,1.3),60,(.7,.85,1),.5)):
        l=bpy.data.lights.new('l','AREA'); l.energy=e*esc*esc; l.color=c; l.size=t*esc
        o=bpy.data.objects.new('l',l); s.collection.objects.link(o); o.location=Vector(p)*esc+Vector(obj); o.rotation_euler=(Vector(obj)-o.location).to_track_quat('-Z','Y').to_euler()
def foto(path,ang,centro,alto,w=500,h=700,mues=12,elev=8,fov=30):
    s=bpy.context.scene; c=bpy.data.cameras.get('c')
    if not c:
        c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o
    o=s.camera; c.clip_end=1000; c.sensor_fit='VERTICAL'; c.angle=math.radians(fov)
    d=alto/2/math.tan(math.radians(fov)/2)*1.08; a=math.radians(ang); e=math.radians(elev); C=Vector(centro)
    o.location=C+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*d
    o.rotation_euler=(C-o.location).to_track_quat('-Z','Y').to_euler()
    s.render.engine='CYCLES'; s.cycles.samples=mues; s.cycles.use_denoising=True; s.cycles.max_bounces=3
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.image_settings.file_format='JPEG'; s.render.filepath=path; s.render.threads_mode='FIXED'; s.render.threads=2
    s.view_settings.view_transform='AgX'
    bpy.ops.render.render(write_still=True)
