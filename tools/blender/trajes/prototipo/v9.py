import os,sys;sys.path.insert(0,'/home/user/bl')
from load import *
import colorsys
_a=[x for x in sys.argv if x!='fast'];name=_a[-2];mode=_a[-1]  # mode v8|v9
V10=mode=='v10'
o=load('p_'+name,keep_rig=V10);me=o.data
arm=next((x for x in bpy.context.scene.objects if x.type=='ARMATURE'),None)
if V10:
  for md in o.modifiers:
    if md.type=='ARMATURE': md.object=arm
img,px,uv,ls,lt,cen,lv=facedata(o)
H,W=px.shape[:2]
fu=np.array([uv[s:s+t].mean(0) for s,t in zip(ls,lt)])
tex=px[np.clip((fu[:,1]%1)*H,0,H-1).astype(int),np.clip((fu[:,0]%1)*W,0,W-1).astype(int),:3]
ca,vc=vcol(o);fv=np.array([vc[s:s+t,:3].mean(0) for s,t in zip(ls,lt)])
F=np.clip(tex*fv**(1/2.2),0,1)
hsv=np.array([colorsys.rgb_to_hsv(*x) for x in F]);Hh,S,V=hsv[:,0]*360,hsv[:,1],hsv[:,2]
X,Y,Z=cen[:,0],cen[:,1],cen[:,2]
lum=(tex**2.2).mean(1)
nf=len(cen);fix=np.zeros((nf,4),np.float32);fixl=np.ones((nf,4),np.float32);dele=np.zeros(nf,bool)
def hx(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])**2.2
def setc(m,col,detail=1.0):
  m=m&~dele
  if not m.any(): return
  L=max(lum[m].mean(),.01);fix[m,:3]=hx(col);fix[m,3]=1;fixl[m,0]=0.3/L;fixl[m,1]=detail
  print('set',col,int(m.sum()))
legs=(Z>0.16)&(Z<0.78)&(np.abs(X)<0.2)
dark=(V<0.22)&(S<0.45)
white=(V>0.42)&(S<0.22)
skin=(Hh>10)&(Hh<40)&(S>0.3)&(S<0.75)&(V>0.35)
wrist=(Z>0.68)&(Z<0.98)&(np.abs(X)>0.15)
ankle=(Z>0.08)&(Z<0.3)
add=[]
rng=np.random.default_rng(4)
if mode in('v9','v10'):
  if name=='atleta':
    setc(legs&dark,'#4a4e56')
    setc(skin&(np.abs(X)>0.13)&(Z>0.8)&(Z<1.4),'#2c2e33',.8)
    setc(white&(wrist|ankle),'#2c2e33')
    add+=['bow']
  if name=='ingeniero':
    setc(legs&dark,'#55595f');add+=['wrench','lamp']
  if name=='medica':
    pink=(Z>1.34)&(Z<1.5)&(np.abs(X)>0.035)&((Hh>270)|(Hh<15))&(S>0.12)
    setc(pink,'#e8ebe6',.6);setc(legs&(Hh>90)&(Hh<200),'#2e6247');add+=['tank']
  if name=='veterinario':
    br=(X<-0.14)&(Z>0.64)&(Z<1.04)&(Y>-0.12)&(Hh<45)&(V<0.45)&(S>0.2)
    dele|=br;print('del',br.sum(), cen[br].mean(0) if br.any() else None)
    pan=(Z>1.29)&(Z<1.455)&(Y>0.03)&(np.abs(X)<0.085)
    setc(pan,'#d9cdb2',.3)
    setc(white&(wrist|ankle),'#2f6f78');add+=['bracer']
  if name=='grafitera':
    coat=(Z>0.45)&(Z<1.4)&(Y>-0.2)
    blot=coat&((S>0.25)|(V>0.3))&~((Hh>15)&(Hh<45)&(S>0.3))
    setc(blot,'#2e3035')
    add+=['splat']
    gog=(Z>1.4)&(Hh>150)&(Hh<200)&(S>0.3);setc(gog,'#25282c',.5)
    setc(white&(wrist|ankle),'#2e3035')
  if name=='cantante':
    setc(legs&dark,'#5a5e66');add+=['speaker','mic']
    setc(white&wrist,'#c84ea6');setc((Z>0.2)&(Z<0.32)&white,'#3a3c41')
TIER=int(os.environ.get('TIER','2'))
if V10 and TIER>=3: exec(open('/mnt/project-files/diseno-personajes/v9-preview/tiercol.py').read())
# shader
ca2=me.color_attributes.new('Fix','FLOAT_COLOR','CORNER');ca3=me.color_attributes.new('FixL','FLOAT_COLOR','CORNER')
cf=np.zeros((len(me.loops),4),np.float32);cl=np.ones((len(me.loops),4),np.float32)
for i,(s,t) in enumerate(zip(ls,lt)): cf[s:s+t]=fix[i];cl[s:s+t]=fixl[i]
ca2.data.foreach_set('color',cf.ravel());ca3.data.foreach_set('color',cl.ravel())
mat=me.materials[0];nt=mat.node_tree;N=nt.nodes;Lk=nt.links
mix=[n for n in N if n.type=='MIX'][0];teximg=[n for n in N if n.type=='TEX_IMAGE' and n.image==img][0];bsdf=N['Principled BSDF']
a1=N.new('ShaderNodeAttribute');a1.attribute_name='Fix'
a2=N.new('ShaderNodeAttribute');a2.attribute_name='FixL'
sep=N.new('ShaderNodeSeparateColor');Lk.new(a2.outputs['Color'],sep.inputs[0])
bw=N.new('ShaderNodeRGBToBW');Lk.new(teximg.outputs['Color'],bw.inputs[0])
m1=N.new('ShaderNodeMath');m1.operation='MULTIPLY';Lk.new(bw.outputs[0],m1.inputs[0]);Lk.new(sep.outputs[0],m1.inputs[1])
m2=N.new('ShaderNodeMix');m2.data_type='FLOAT';m2.inputs[2].default_value=1.0;Lk.new(sep.outputs[1],m2.inputs[0]);Lk.new(m1.outputs[0],m2.inputs[3])
m3=N.new('ShaderNodeMix');m3.data_type='RGBA';m3.blend_type='MULTIPLY';m3.inputs[0].default_value=1
Lk.new(a1.outputs['Color'],m3.inputs[6]);Lk.new(m2.outputs[0],m3.inputs[7])
m4=N.new('ShaderNodeMix');m4.data_type='RGBA';Lk.new(a1.outputs['Alpha'],m4.inputs[0]);Lk.new(mix.outputs[2],m4.inputs[6]);Lk.new(m3.outputs[2],m4.inputs[7])
out=m4.outputs[2]
if mode in('v9','v10'):
  # polvo contaminado abajo
  geo=N.new('ShaderNodeNewGeometry');sp_=N.new('ShaderNodeSeparateXYZ');Lk.new(geo.outputs['Position'],sp_.inputs[0])
  mr=N.new('ShaderNodeMapRange');mr.inputs[1].default_value=0.0;mr.inputs[2].default_value=0.30;mr.inputs[3].default_value=.2;mr.inputs[4].default_value=0;Lk.new(sp_.outputs[2],mr.inputs[0])
  nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=60
  mm=N.new('ShaderNodeMath');mm.operation='MULTIPLY';Lk.new(mr.outputs[0],mm.inputs[0]);Lk.new(nz.outputs[0],mm.inputs[1])
  m5=N.new('ShaderNodeMix');m5.data_type='RGBA';Lk.new(mm.outputs[0],m5.inputs[0]);Lk.new(out,m5.inputs[6]);m5.inputs[7].default_value=(*hx('#8f8d5a'),1)
  out=m5.outputs[2]
Lk.new(out,bsdf.inputs['Base Color'])
# borrar caras
if dele.any():
  import bmesh;bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table()
  bmesh.ops.delete(bm,geom=[bm.faces[i] for i in np.where(dele)[0]],context='FACES');bm.to_mesh(me);bm.free()
def M(col,rough=.6,metal=0,em=0):
  m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*hx(col),1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
  if em: b.inputs['Emission Color'].default_value=(1,1,1,1);b.inputs['Emission Strength'].default_value=em
  return m
def link(ob,m): ob.data.materials.append(m);bpy.ops.object.shade_smooth() if False else None
def cyl(r,d,loc,rot=(0,0,0),col='#888',**k):
  bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=rot,vertices=24);ob=bpy.context.object;ob.data.materials.append(M(col,**k));[setattr(p,'use_smooth',True) for p in ob.data.polygons];return ob
TAGS={'bow':'chest','wrench':'hips','lamp':'head','tank':'chest','bracer':'elL','speaker':'chest','mic':'wrL','splat':None}
made=[]
if V10 and 'splat' in add: add.remove('splat');add.append('splat10')
for a in add:
  _before=set(bpy.context.scene.objects)
  if a=='bow':
    cu=bpy.data.curves.new('b','CURVE');cu.dimensions='3D';cu.bevel_depth=0.011;cu.bevel_resolution=3
    sp=cu.splines.new('BEZIER');sp.bezier_points.add(2)
    for p,(co,h) in zip(sp.bezier_points,[((0.10,-0.17,1.72),(0,0,.12)),((0.30,-0.17,1.24),(0,0,.25)),((0.08,-0.17,0.74),(0,0,.12))]):
      p.co=co;p.handle_left=(co[0],co[1],co[2]+h[2]);p.handle_right=(co[0],co[1],co[2]-h[2])
    ob=bpy.data.objects.new('bow',cu);bpy.context.scene.collection.objects.link(ob);ob.data.materials.append(M('#4a3424',.5))
    cu2=bpy.data.curves.new('s','CURVE');cu2.dimensions='3D';cu2.bevel_depth=0.0018;s2=cu2.splines.new('POLY');s2.points.add(1);s2.points[0].co=(0.10,-0.17,1.72,1);s2.points[1].co=(0.08,-0.17,0.74,1)
    o2=bpy.data.objects.new('str',cu2);bpy.context.scene.collection.objects.link(o2);o2.data.materials.append(M('#d8d2c0'))
    cyl(0.016,0.06,(0.135,-0.17,1.6),col='#2a2a2a');cyl(0.016,0.06,(0.115,-0.17,0.86),col='#2a2a2a')
  if a=='wrench':
    cyl(0.011,0.22,(0.175,0.09,0.80),col='#9aa0a6',rough=.35,metal=1)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.025,minor_radius=0.009,location=(0.175,0.09,0.675),rotation=(math.radians(90),0,0));t=bpy.context.object;t.data.materials.append(M('#9aa0a6',.35,1))
    cyl(0.03,0.04,(0.175,0.09,0.925),col='#5a3f2b')
  if a=='lamp':
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.024,location=(0,0.15,1.565));s=bpy.context.object;s.data.materials.append(M('#ffffff',em=25))
    l=bpy.data.lights.new('lamp','SPOT');l.energy=8;l.spot_size=0.6;l.color=(1,.97,.9);lo=bpy.data.objects.new('lamp',l);lo.location=(0,0.2,1.56);lo.rotation_euler=(math.radians(-70),0,0);bpy.context.scene.collection.objects.link(lo)
  if a=='tank':
    cyl(0.065,0.52,(0.11,-0.20,1.22),rot=(0,math.radians(-8),0),col='#7c9686',rough=.35,metal=.6)
    cyl(0.03,0.06,(0.13,-0.20,1.50),col='#3a3d42',rough=.4,metal=1)
    cyl(0.012,0.05,(0.13,-0.20,1.55),col='#c9cdc9',rough=.3,metal=1)
  if a=='bracer':
    cyl(0.048,0.30,(-0.20,0.01,0.80),col='#3b2618',rough=.6)
    for zz in (0.75,0.93): cyl(0.051,0.022,(-0.20,0.01,zz-0.04),col='#1c130d',rough=.5)
  if a=='splat':
    import bmesh as _b
    me2=o.data;me2.calc_loop_triangles() if hasattr(me2,'calc_loop_triangles') else None
    nrm=np.zeros(len(me2.polygons)*3);me2.polygons.foreach_get('normal',nrm);nrm=nrm.reshape(-1,3)
    cc=np.zeros(len(me2.polygons)*3);me2.polygons.foreach_get('center',cc);cc=cc.reshape(-1,3)
    ok=np.where((cc[:,2]>0.45)&(cc[:,2]<1.38)&(nrm[:,1]>0.5)&(np.abs(cc[:,0])<0.26))[0]
    bm=_b.new();pk=bpy.data.materials.new('pk');cy=bpy.data.materials.new('cy')
    sel=rng.choice(ok,110,replace=False)
    for k,i in enumerate(sel):
      r=float(rng.uniform(.0025,.008));n=mathutils.Vector(nrm[i]);c=mathutils.Vector(cc[i])+n*0.004
      q=n.to_track_quat('Z','Y');drip=rng.random()<0.25
      res=_b.ops.create_circle(bm,cap_ends=True,segments=10,radius=r,matrix=mathutils.Matrix.Translation(c)@q.to_matrix().to_4x4()@mathutils.Matrix.Diagonal((1,2.8 if drip else 1,1,1)))
      for v in res['verts']:
        for f in v.link_faces: f.material_index=0 if k%3 else 1
    m2=bpy.data.meshes.new('sp');bm.to_mesh(m2);bm.free();ob=bpy.data.objects.new('sp',m2);bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(M('#c8379a',.5));ob.data.materials.append(M('#46aebb',.5))
  if a=='speaker':
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,-0.24,1.2));b=bpy.context.object;b.scale=(0.36,0.15,0.46)
    bv=b.modifiers.new('bv','BEVEL');bv.width=0.03;bv.segments=4;b.data.materials.append(M('#26282c',.5))
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,-0.24,1.43));t=bpy.context.object;t.scale=(0.37,0.155,0.012);t.data.materials.append(M('#c84ea6',.5))
  if a=='mic':
    cyl(0.013,0.13,(-0.19,0.08,0.68),col='#2a2b2e',rough=.4,metal=.5)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.026,location=(-0.19,0.08,0.76));s=bpy.context.object;s.data.materials.append(M('#8a9096',.3,1))
  for ob in set(bpy.context.scene.objects)-_before: made.append((ob,TAGS.get(a),True))
if V10: exec(open('/mnt/project-files/diseno-personajes/v9-preview/v10x.py').read())
# render
sc=bpy.context.scene
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=2.0
co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
co.location=(0,10,0.82);co.rotation_euler=(math.radians(90),0,math.radians(180))
def L(t,e,rot,col=(1,1,1)):
  l=bpy.data.lights.new(t,'SUN');l.energy=e;l.color=col;ob=bpy.data.objects.new(t,l);ob.rotation_euler=[math.radians(a) for a in rot];sc.collection.objects.link(ob)
L('k',3.2,(50,0,150),(1,.96,.9));L('r',2.4,(60,0,-30),(.7,.8,1));L('f',.8,(80,0,-150))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.16,.17,.19,1);w.node_tree.nodes['Background'].inputs[1].default_value=.9
sc.render.engine='CYCLES';sc.cycles.samples=48;sc.cycles.device='CPU';sc.cycles.use_denoising=True
sc.render.film_transparent=True;sc.render.resolution_x=1200;sc.render.resolution_y=1200
if len(sys.argv)>1 and 'fast' in sys.argv: sc.cycles.samples=10;sc.render.resolution_x=600;sc.render.resolution_y=600
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.filepath=f'/home/user/r/out/{mode}_{name}.png' if not V10 else f'/home/user/r/out/t{TIER}_{name}.png';bpy.ops.render.render(write_still=True)
