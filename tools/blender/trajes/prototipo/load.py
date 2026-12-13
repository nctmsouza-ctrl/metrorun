import bpy,sys,math,mathutils,json,struct,numpy as np
def load(name,keep_rig=False):
  bpy.ops.wm.read_factory_settings(use_empty=True)
  path=f'/mnt/user-data/uploads/metrorun/modelos/{name}.glb'
  bpy.ops.import_scene.gltf(filepath=path)
  b=open(path,'rb').read();ln=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+ln])
  a=j['accessors'][j['meshes'][0]['primitives'][0]['attributes']['POSITION']];gmn,gmx=a['min'],a['max']
  objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
  main=None
  for o in objs:
    if not keep_rig:
      for md in list(o.modifiers): o.modifiers.remove(md)
    o.parent=None;o.matrix_world=mathutils.Matrix()
    vs=o.data.vertices;co=np.zeros(len(vs)*3);vs.foreach_get('co',co);co=co.reshape(-1,3);lo=co.min(0);hi=co.max(0)
    tmn=np.array([gmn[0],-gmx[2],gmn[1]]);tmx=np.array([gmx[0],-gmn[2],gmx[1]])
    co=tmn+(co-lo)/(hi-lo)*(tmx-tmn);vs.foreach_set('co',co.ravel());o.data.update()
    if main is None or len(vs)>len(main.data.vertices): main=o
  for o in list(bpy.context.scene.objects):
    if (o.type=='ARMATURE' and not keep_rig) or (o.type=='MESH' and o is not main): bpy.data.objects.remove(o)
  return main
def facedata(o):
  me=o.data;img=None
  for n in me.materials[0].node_tree.nodes:
    if n.type=='TEX_IMAGE' and img is None:
      # base color texture = linked to BSDF Base Color
      for l in n.outputs['Color'].links:
        if l.to_node.type=='MIX': img=n.image
  W,H=img.size;px=np.array(img.pixels[:],dtype=np.float32).reshape(H,W,4)
  nl=len(me.loops);uv=np.zeros(nl*2);me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
  nf=len(me.polygons);ls=np.zeros(nf,int);me.polygons.foreach_get('loop_start',ls);lt=np.zeros(nf,int);me.polygons.foreach_get('loop_total',lt)
  cen=np.zeros(nf*3);me.polygons.foreach_get('center',cen);cen=cen.reshape(-1,3)
  lv=np.zeros(nl,int);me.loops.foreach_get('vertex_index',lv)
  return img,px,uv,ls,lt,cen,lv

def vcol(o):
  ca=o.data.color_attributes['Color'];n=len(ca.data);c=np.zeros(n*4,dtype=np.float32);ca.data.foreach_get('color',c);return ca,c.reshape(-1,4)
