import bmesh
F={1:1.0,2:1.0,3:1.08,4:1.08}[TIER]
SH=0.03*F;LG=0.014*F
PT0={'hips':(1.10,1.10),'spine':(1.14,1.12),'chest':(1.17,1.13),'pack':(1.17,1.13),'coat':(1.13,1.10),'kit':(1.13,1.10),'neck':(1.2,1.15),'head':(1,1),'hair':(1,1),'ant':(1.17,1.13),'arcoE':(1.17,1.13)}
PR0={'sh':1.30,'el':1.27,'wr':1.22,'th':1.22,'kn':1.2,'an':1.25,'to':1.22}
PT={k:(1+(a-1)*F,1+(b-1)*F) for k,(a,b) in PT0.items()};PR={k:1+(v-1)*F for k,v in PR0.items()}
bones={b.name:b.head_local.copy() for b in arm.data.bones}
def T(bn,co):
  co=co.copy()
  if bn in PT: co[:,0]*=PT[bn][0];co[:,1]*=PT[bn][1];return co
  k=bn[:2];side=-1 if bn.endswith('L') else 1
  if k in PR:
    bx=bones[bn].x; s=PR[k]
    co[:,0]=bx+(co[:,0]-bx)*s; co[:,1]=co[:,1]*s
    co[:,0]+=side*(SH if k in('sh','el','wr') else LG)
    if k in('an','to'): co[:,2]*=1+0.08*F
  return co
def deform_main(ob):
  m=ob.data;n=len(m.vertices);co=np.zeros(n*3);m.vertices.foreach_get('co',co);co=co.reshape(-1,3)
  acc=np.zeros_like(co);wt=np.zeros(n)
  gi={g.index:g.name for g in ob.vertex_groups}
  W={}
  for v in m.vertices:
    for g in v.groups:
      W.setdefault(gi[g.group],[]).append((v.index,g.weight))
  for bn,l in W.items():
    idx=np.array([i for i,_ in l]);w=np.array([x for _,x in l])
    acc[idx]+=T(bn,co[idx])*w[:,None];wt[idx]+=w
  ok=wt>0;co[ok]=acc[ok]/wt[ok][:,None]
  m.vertices.foreach_set('co',co.ravel());m.update()
deform_main(o)
def tomesh(ob):
  if ob.type=='MESH': return ob
  if ob.type!='CURVE': return None
  dg=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
  n=bpy.data.objects.new(ob.name+'_m',m);n.matrix_world=ob.matrix_world.copy();bpy.context.scene.collection.objects.link(n)
  bpy.data.objects.remove(ob);return n
def bind(ob,bn,deform):
  ob=tomesh(ob)
  if ob is None or bn is None: return
  m=ob.data;m.transform(ob.matrix_world);ob.matrix_world=mathutils.Matrix()
  # aplicar modificadores simples (bevel) antes
  if deform:
    n=len(m.vertices);co=np.zeros(n*3);m.vertices.foreach_get('co',co);co=T(bn,co.reshape(-1,3));m.vertices.foreach_set('co',co.ravel());m.update()
  g=ob.vertex_groups.new(name=bn);g.add(range(len(m.vertices)),1,'REPLACE')
  md=ob.modifiers.new('a','ARMATURE');md.object=arm
for ob,bn,d in made:
  if ob.type in('MESH','CURVE'): bind(ob,bn,d)
# ---------- equipo robusto (ya en espacio v10)
STEEL='#8a9098';RUB='#1d1d1f';BONE='#e4e0d6';DK='#2a2c30';LEA='#5c3d27'
AC={'atleta':'#e07a22','ingeniero':'#d6aa35','medica':'#3fa76c','veterinario':'#2a9aa8','grafitera':'#d23aa0','cantante':'#d24aae'};A=AC[name]
def M2(col,rough=.65,metal=0):
  m=bpy.data.materials.new('w');m.use_nodes=True;nt=m.node_tree;N_=nt.nodes;b=N_['Principled BSDF'];c=hx(col)
  hard = (col==STEEL) or (TIER==4 and col in (A,BONE,'#46aebb')) or metal>0.5
  nz=N_.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=18 if not hard else 11;nz.inputs['Detail'].default_value=8
  cr=N_.new('ShaderNodeValToRGB');nt.links.new(nz.outputs[0],cr.inputs[0])
  bp=N_.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.004;nt.links.new(nz.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],b.inputs['Normal'])
  if not hard:
    cr.color_ramp.elements[0].position=.3;cr.color_ramp.elements[0].color=(*(c*.55),1);cr.color_ramp.elements[1].position=.75;cr.color_ramp.elements[1].color=(*np.clip(c*1.1,0,1),1)
    nt.links.new(cr.outputs[0],b.inputs['Base Color']);bp.inputs['Strength'].default_value=.35 if col!=RUB else .1
    b.inputs['Roughness'].default_value=rough if col!=RUB else .8;b.inputs['Metallic'].default_value=metal;return m
  ismetal=(col==STEEL) or metal>0.5
  cr.color_ramp.elements[0].position=.35;cr.color_ramp.elements[0].color=(*(c*(.7 if ismetal else .82)),1);cr.color_ramp.elements[1].position=.72;cr.color_ramp.elements[1].color=(*np.clip(c*1.04,0,1),1)
  n2=N_.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=5.5;n2.inputs['Detail'].default_value=10;n2.inputs['Roughness'].default_value=.7
  r2=N_.new('ShaderNodeValToRGB');r2.color_ramp.elements[0].position=.6 if ismetal else .74;r2.color_ramp.elements[1].position=.68 if ismetal else .77;nt.links.new(n2.outputs[0],r2.inputs[0])
  mx=N_.new('ShaderNodeMix');mx.data_type='RGBA';nt.links.new(r2.outputs[0],mx.inputs[0]);nt.links.new(cr.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*hx('#5a3520' if ismetal else '#2b2b2c'),1)
  nt.links.new(mx.outputs[2],b.inputs['Base Color'])
  if ismetal:
    inv=N_.new('ShaderNodeMath');inv.operation='SUBTRACT';inv.inputs[0].default_value=1.0;nt.links.new(r2.outputs[0],inv.inputs[1]);sc_=N_.new('ShaderNodeMath');sc_.operation='MULTIPLY';sc_.inputs[1].default_value=.7;nt.links.new(inv.outputs[0],sc_.inputs[0]);nt.links.new(sc_.outputs[0],b.inputs['Metallic'])
    b.inputs['Roughness'].default_value=.42
  else:
    b.inputs['Roughness'].default_value=.36
    if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value=.35
  bp.inputs['Strength'].default_value=.1;return m
def fin(ob,col,bn,bev=0.012,**k):
  ob.data.materials.append(M2(col,**k))
  if bev:
    bv=ob.modifiers.new('bv','BEVEL');bv.width=bev;bv.segments=3
    dg=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(ob.evaluated_get(dg));ob.modifiers.clear();ob.data=m
  for p in ob.data.polygons: p.use_smooth=True
  bind(ob,bn,False);return ob
def box(loc,size,col,bn,rot=(0,0,0),bev=0.012,**k):
  bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);ob=bpy.context.object;ob.scale=size
  bpy.context.view_layer.update();ob.data.transform(ob.matrix_world);ob.matrix_world=mathutils.Matrix();return fin(ob,col,bn,bev,**k)
def sph(loc,size,col,bn,rot=(0,0,0),**k):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=loc,rotation=rot,segments=24,ring_count=12);ob=bpy.context.object;ob.scale=size
  bpy.context.view_layer.update();ob.data.transform(ob.matrix_world);ob.matrix_world=mathutils.Matrix();return fin(ob,col,bn,0,**k)
def cy2(r,d,loc,col,bn,rot=(0,0,0),bev=0.006,**k):
  bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=rot,vertices=28);ob=bpy.context.object
  bpy.context.view_layer.update();ob.data.transform(ob.matrix_world);ob.matrix_world=mathutils.Matrix();return fin(ob,col,bn,bev,**k)
def tor(R,r,loc,col,bn,rot=(0,0,0),**k):
  bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=loc,rotation=rot);ob=bpy.context.object
  bpy.context.view_layer.update();ob.data.transform(ob.matrix_world);ob.matrix_world=mathutils.Matrix();return fin(ob,col,bn,0,**k)
SX=0.184+SH   # eje del brazo
def pauld(side,col,kind='round',trim=None,s=1.0):
  bn='sh'+('R' if side>0 else 'L');x=side*(SX+0.012)
  if kind=='round':
    sph((x+side*0.012,0,1.205),(0.112*s,0.118*s,0.05*s),trim or col,bn,rot=(0,side*math.radians(24),0))
    sph((x,0,1.24),(0.098*s,0.108*s,0.048*s),col,bn,rot=(0,side*math.radians(16),0))
  else:
    box((x,0,1.235),(0.17*s,0.19*s,0.085),col,bn,rot=(0,side*math.radians(14),0),bev=0.022)
    if trim: box((x+side*0.01,0,1.20),(0.175*s,0.195*s,0.022),trim,bn,rot=(0,side*math.radians(14),0),bev=0.004)
def fguard(side,col,trim='#1c1c1e'):
  bn='el'+('R' if side>0 else 'L');x=side*SX
  cy2(0.062,0.16,(x,0,0.845),col,bn);cy2(0.065,0.02,(x,0,0.915),trim,bn,bev=0.003);cy2(0.065,0.02,(x,0,0.78),trim,bn,bev=0.003)
def knee(side,col,trim=None):
  bn='kn'+('R' if side>0 else 'L');x=side*(0.079+LG)
  sph((x,0.058,0.455),(0.06,0.034,0.072),col,bn)
  if trim: box((x,0.03,0.455),(0.15,0.09,0.025),trim,bn,bev=0.006)
def collar(col,R=0.088,r=0.04,z=1.315): tor(R,r,(0,-0.005,z),col,'chest')
def pouch(x,z,col,size=(0.075,0.045,0.095),bn='hips',y=0.125): box((x,y,z),size,col,bn,bev=0.012)
def thigh(side,col):
  bn='th'+('R' if side>0 else 'L');box((side*(0.079+LG+0.085),0.01,0.62),(0.05,0.1,0.14),col,bn,bev=0.014)
  cy2(0.094,0.02,(side*(0.079+LG),0,0.66),'#1c1c1e',bn,bev=0.003)
def weapon(wname,loc,rot,bn):
  path=f'/mnt/user-data/uploads/metrorun/modelos/{wname}.glb'
  before=set(bpy.context.scene.objects);bpy.ops.import_scene.gltf(filepath=path)
  b=open(path,'rb').read();ln=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+ln])
  a=j['accessors'][j['meshes'][0]['primitives'][0]['attributes']['POSITION']];gmn,gmx=a['min'],a['max']
  new=set(bpy.context.scene.objects)-before;w=None
  for ob in new:
    if ob.type=='MESH' and (w is None or len(ob.data.vertices)>len(w.data.vertices)): w=ob
  for md in list(w.modifiers): w.modifiers.remove(md)
  w.parent=None;w.matrix_world=mathutils.Matrix()
  vs=w.data.vertices;co=np.zeros(len(vs)*3);vs.foreach_get('co',co);co=co.reshape(-1,3);lo=co.min(0);hi=co.max(0)
  tmn=np.array([gmn[0],-gmx[2],gmn[1]]);tmx=np.array([gmx[0],-gmn[2],gmx[1]])
  co=tmn+(co-lo)/(hi-lo)*(tmx-tmn);vs.foreach_set('co',co.ravel())
  for ob in new:
    if ob is not w: bpy.data.objects.remove(ob)
  w.data.transform(mathutils.Matrix.Translation(loc)@mathutils.Euler([math.radians(r) for r in rot]).to_matrix().to_4x4());w.data.update()
  for vg in list(w.vertex_groups): w.vertex_groups.remove(vg)
  bind(w,bn,False);return w
def hand_w(wname,side):   # arma corta en la mano, cañón abajo-adelante
  weapon(wname,(side*(SX+0.005),0.05,0.60),(-62,0,0),'wr'+('R' if side>0 else 'L'))
def back_w(wname,side):   # arma larga cruzada a la espalda
  weapon(wname,(side*0.05,-0.26,0.98),(90,side*-30,0),'chest')

VC={'atleta':'#d9772a','ingeniero':'#c9a23f','medica':'#e6e9e3','veterinario':'#5c3d27','grafitera':'#c8379a','cantante':'#e6e3de'}
AC={'atleta':'#e07a22','ingeniero':'#d6aa35','medica':'#3fa76c','veterinario':'#2a9aa8','grafitera':'#d23aa0','cantante':'#d24aae'}
FY={'atleta':.118,'ingeniero':.14,'medica':.175,'veterinario':.15,'grafitera':.14,'cantante':.16}[name]*(1+0.13*F)
def light(loc,r=0.012):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc);s=bpy.context.object;s.data.materials.append(M('#ffffff',em=14));return s
def lbind(loc,bn,r=0.012): bind(light(loc,r),bn,False)
def tube(pts,r,col,bn,**k):
  cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=3
  sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
  for p,c in zip(sp.bezier_points,pts): p.co=c;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
  ob=bpy.data.objects.new('t',cu);bpy.context.scene.collection.objects.link(ob);ob.data.materials.append(M2(col,**k))
  bind(ob,bn,False)
def cape(col,z0=1.33,z1=0.52,w0=0.17,w1=0.3,y0=-0.14,bn='chest',split=0.0,flare=0.1):
  bm=bmesh.new();nu,nv=16,18;vs=[]
  for j in range(nv+1):
    v=j/nv;z=z0+(z1-z0)*v;w=w0+(w1-w0)*v;row=[]
    for i in range(nu+1):
      u=i/nu*2-1
      x=u*w+math.copysign(split*v,u)
      y=y0-flare*v-0.05*(1-u*u)*(0.4+v)+0.018*math.sin(u*10+v*3)*v+0.03*abs(u)**3
      row.append(bm.verts.new((x,y,z+0.012*math.sin(u*8)*v)))
    vs.append(row)
  for j in range(nv):
    for i in range(nu):
      if split and i==nu//2-1+0 and False: continue
      bm.faces.new((vs[j][i],vs[j][i+1],vs[j+1][i+1],vs[j+1][i]))
  m=bpy.data.meshes.new('cape');bm.to_mesh(m);bm.free();ob=bpy.data.objects.new('cape',m);bpy.context.scene.collection.objects.link(ob)
  sd=ob.modifiers.new('s','SOLIDIFY');sd.thickness=0.008
  dg=bpy.context.evaluated_depsgraph_get();m2=bpy.data.meshes.new_from_object(ob.evaluated_get(dg));ob.modifiers.clear();ob.data=m2
  ob.data.materials.append(M2(col,rough=.85))
  for p in ob.data.polygons: p.use_smooth=True
  bind(ob,bn,False)
def chest(col,trim=None,stripe=None,w=0.30,h=0.25,z=1.12,abd=True):
  top=z+h/2
  box((0,FY-0.004,top-0.07),(w,0.055,0.14),col,'chest',bev=0.02)
  if trim: box((0,FY+0.02,top-0.012),(w*0.86,0.02,0.022),trim,'chest',bev=0.005)
  for sd in (1,-1): box((sd*w*0.33,FY-0.035,top+0.06),(0.05,0.05,0.16),trim or col,'chest',rot=(math.radians(28),0,0),bev=0.008)
  rv([(sx*w*0.42,FY+0.026,top-zz) for sx in (1,-1) for zz in (0.025,0.115)],'chest')
  if stripe: box((w*0.2,FY+0.026,top-0.075),(0.03,0.012,0.12),stripe,'chest',rot=(0,math.radians(18),0),bev=0.003)
  if abd:
    for i in range(3): box((0,FY-0.012-i*0.008,top-0.165-i*0.062),(w*(0.9-i*0.09),0.045,0.075),col,'spine',bev=0.014)
def gorget(col,r=0.105,h=0.07,z=1.315): cy2(r,h,(0,0.0,z),col,'chest',bev=0.012)
def tasset(side,col,trim=None):
  bn='th'+('R' if side>0 else 'L');x=side*(0.079+LG+0.035)
  box((x,0.125,0.69),(0.125,0.04,0.2),col,bn,rot=(math.radians(-5),0,0),bev=0.014);rv([(x+dx,0.148,0.765) for dx in (-0.04,0.04)],bn,0.0055)
  if trim: box((x,0.132,0.602),(0.13,0.04,0.02),trim,bn,rot=(math.radians(-5),0,0),bev=0.004)
def shin(side,col,trim=None):
  bn='kn'+('R' if side>0 else 'L');x=side*(0.079+LG)
  box((x,0.05,0.30),(0.105,0.045,0.21),col,bn,bev=0.018);rv([(x+dx,0.075,zz) for dx in (-0.035,0.035) for zz in (0.22,0.37)],bn,0.0055)
  if trim: box((x,0.055,0.395),(0.11,0.05,0.02),trim,bn,bev=0.004)
def pauld3(side,col,under,stripe=None,s=1.0,kind='round'):
  pauld(side,col,kind,under,s)
  bn='sh'+('R' if side>0 else 'L');x=side*(SX+0.03)
  if kind=='round': sph((x+side*0.02,0,1.15),(0.085*s,0.1*s,0.05*s),col,bn,rot=(0,side*math.radians(40),0))
  if stripe: box((x-side*0.01,0.085*s,1.225),(0.11*s,0.02,0.03),stripe,bn,rot=(0,side*math.radians(16),0),bev=0.004)
def exo(col,jc,arms=True):
  for side,b in ((1,'R'),(-1,'L')):
    x=side*(0.079+LG+0.092)
    cy2(0.045,0.03,(x,0,0.80),jc,'hips',rot=(0,math.radians(90),0));cy2(0.014,0.31,(x,0,0.635),col,'th'+b)
    cy2(0.04,0.03,(x-side*0.01,0,0.455),jc,'kn'+b,rot=(0,math.radians(90),0));cy2(0.013,0.28,(x-side*0.012,0,0.295),col,'kn'+b)
    box((x-side*0.03,0.03,0.135),(0.09,0.14,0.025),col,'an'+b,bev=0.006)
    if arms:
      xa=side*(SX+0.082)
      cy2(0.012,0.2,(xa,0,1.075),col,'sh'+b);cy2(0.034,0.028,(xa,0,0.955),jc,'el'+b,rot=(0,math.radians(90),0));cy2(0.011,0.17,(xa,0,0.85),col,'el'+b)
  box((0,-0.215-0.02*F,1.04),(0.07,0.04,0.46),col,'chest',bev=0.01)
def hand_w(wname,side): weapon(wname,(side*(SX+0.005),0.05,0.60),(-62,0,0),'wr'+('R' if side>0 else 'L'))
def back_w(wname,side): weapon(wname,(side*0.05,-0.26-0.02*F,0.98),(90,side*-30,0),'chest')

def obox(p1,p2,w,t,col,bn,bev=0.004,**k):
  a=mathutils.Vector(p1);b_=mathutils.Vector(p2);d=b_-a;q=mathutils.Vector((0,0,1)).rotation_difference(d.normalized())
  return box(tuple((a+b_)/2),(w,t,d.length),col,bn,rot=tuple(q.to_euler()),bev=bev,**k)
def cone(r,h,loc,col,bn,rot=(0,0,0),**k):
  bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=0,depth=h,location=loc,rotation=rot,vertices=12);ob=bpy.context.object
  bpy.context.view_layer.update();ob.data.transform(ob.matrix_world);ob.matrix_world=mathutils.Matrix();return fin(ob,col,bn,0,**k)
def rv(pts,bn,r=0.0065,col='#b9bcc0'):
  bm=bmesh.new()
  for p in pts: bmesh.ops.create_icosphere(bm,subdivisions=1,radius=r,matrix=mathutils.Matrix.Translation(p))
  m=bpy.data.meshes.new('rv');bm.to_mesh(m);bm.free();ob=bpy.data.objects.new('rv',m);bpy.context.scene.collection.objects.link(ob)
  ob.data.materials.append(M(col,.3,1));[setattr(p,'use_smooth',True) for p in ob.data.polygons];bind(ob,bn,False)
def spikes(c,R,n,bn,z=None,r=0.014,h=0.05,col='#b9bcc0',a0=0,a1=360):
  for i in range(n):
    th=math.radians(a0+(a1-a0)*i/max(n-1,1) if a1-a0<360 else 360*i/n)
    cone(r,h,(c[0]+math.sin(th)*R,c[1]+math.cos(th)*R,c[2]),col,bn,rot=(math.radians(90),0,math.pi-th),metal=1,rough=.3)
def ribbon(pts,w,col,bn):
  cu=bpy.data.curves.new('rb','CURVE');cu.dimensions='3D';cu.extrude=w/2;cu.bevel_depth=0.003
  sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
  for p,c in zip(sp.bezier_points,pts): p.co=c;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
  ob=bpy.data.objects.new('rb',cu);bpy.context.scene.collection.objects.link(ob);ob.data.materials.append(M2(col,rough=.8));bind(ob,bn,False)
def frontcloth(col,z0,z1,w0,w1,bn='spine',y0=None,y1=None,wrap=0.07):
  y0=FY+0.012 if y0 is None else y0;y1=y0 if y1 is None else y1
  bm=bmesh.new();nu,nv=12,14;vs=[]
  for j in range(nv+1):
    v=j/nv;z=z0+(z1-z0)*v;w=w0+(w1-w0)*v
    vs.append([bm.verts.new((u*w,y0+(y1-y0)*v-wrap*u*u+0.006*math.sin(u*6+v*9),z)) for u in [i/nu*2-1 for i in range(nu+1)]])
  for j in range(nv):
    for i in range(nu): bm.faces.new((vs[j][i],vs[j+1][i],vs[j+1][i+1],vs[j][i+1]))
  m=bpy.data.meshes.new('fc');bm.to_mesh(m);bm.free();ob=bpy.data.objects.new('fc',m);bpy.context.scene.collection.objects.link(ob)
  sd=ob.modifiers.new('s','SOLIDIFY');sd.thickness=0.012;sd.offset=1
  dg=bpy.context.evaluated_depsgraph_get();m2=bpy.data.meshes.new_from_object(ob.evaluated_get(dg));ob.modifiers.clear();ob.data=m2
  ob.data.materials.append(M2(col,rough=.8));[setattr(p,'use_smooth',True) for p in ob.data.polygons];bind(ob,bn,False)
def spk(loc,r,bn,col=None):
  x,y,z=loc;col=col or A
  cy2(r,0.035,loc,'#1b1c1f',bn,rot=(math.radians(90),0,0),bev=0.004);tor(r*0.88,0.0055,(x,y+0.018,z),col,bn,rot=(math.radians(90),0,0));sph((x,y+0.014,z),(r*0.42,0.014,r*0.42),'#55585e',bn)
def lightbar(p1,p2,bn,r=0.006):
  a=mathutils.Vector(p1);b_=mathutils.Vector(p2);d=b_-a;q=mathutils.Vector((0,0,1)).rotation_difference(d.normalized())
  bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,location=tuple((a+b_)/2),rotation=tuple(q.to_euler()),vertices=10);ob=bpy.context.object;ob.data.materials.append(M('#ffffff',em=9));bind(ob,bn,False)
def hazard(p1,p2,n,w,bn,t=0.012):
  a=mathutils.Vector(p1);b_=mathutils.Vector(p2)
  for i in range(n): obox(tuple(a.lerp(b_,i/n)),tuple(a.lerp(b_,(i+1)/n)),w,t,'#d6aa35' if i%2==0 else '#1b1b1c',bn,bev=0.002)
def plate(loc,bn,col='#d8d4c6',rot=(0,0,0)):   # patente recuperada
  box(loc,(0.12,0.01,0.045),'#1b1b1c',bn,rot=rot,bev=0.003);box((loc[0],loc[1]+0.004,loc[2]),(0.108,0.01,0.034),col,bn,rot=rot,bev=0.002)
def tails(col,n=2,L=1.0,bn='head',z=1.555):
  for i in range(n):
    ribbon([(0.085,-0.09,z-i*0.01),(0.085+0.1*L,-0.14,z-0.05-i*0.03),(0.085+0.17*L,-0.16,z-0.16-i*0.05),(0.085+0.2*L,-0.14,z-0.3-i*0.07)],0.02,col,bn)
A=AC[name]
# ---------------- NIVEL 1: básico
if TIER==1:
  if name=='atleta':
    tails(A,2,0.9)
    for i in range(3):
      cy2(0.004,0.34,(0.10+i*0.022,-0.2,1.47),'#8a6a44','chest',rot=(0,math.radians(8+i*4),0),bev=0);box((0.125+i*0.03,-0.2,1.61),(0.004,0.03,0.05),A,'chest',rot=(0,math.radians(8+i*4),0),bev=0)
    box((0,FY+0.006,1.08),(0.15,0.008,0.1),BONE,'chest',bev=0.004);box((0,FY+0.012,1.115),(0.15,0.006,0.016),A,'chest',bev=0.002)
    for sd in (1,-1): obox((sd*(0.079+LG)-0.03,0.075,0.5),(sd*(0.079+LG)+0.03,0.075,0.42),0.02,0.006,A,'kn'+('R' if sd>0 else 'L'))
  hand_w('a_pistol',{'atleta':-1,'ingeniero':-1,'medica':1,'veterinario':1,'grafitera':1,'cantante':1}[name])
# ---------------- NIVEL 2: robusto (v10)
if TIER==2:
  if name=='atleta':
    pauld(-1,VC[name],'round',DK,.95);fguard(1,DK,A);fguard(-1,DK,A);knee(1,DK,A);knee(-1,DK,A);collar(A,.08,.024,1.30);tails(A,2,1.0)
    # bolso de mensajero cruzado y radio en la correa
    box((0.2,-0.01,0.73),(0.11,0.2,0.2),'#4a4d45','hips',bev=0.03);box((0.262,-0.01,0.775),(0.012,0.205,0.1),A,'hips',bev=0.004);rv([(0.27,-0.07,0.74),(0.27,0.05,0.74)],'hips')
    obox((0.17,0.09,0.86),(-0.13,FY+0.01,1.3),0.045,0.012,'#33352f','chest')
    box((-0.085,FY+0.03,1.2),(0.05,0.03,0.08),'#2a2c30','chest',bev=0.008);cy2(0.004,0.14,(-0.07,FY+0.035,1.3),'#1b1b1c','chest',bev=0);lbind((-0.098,FY+0.047,1.225),'chest',0.005)
    for sd in (1,-1):
      for zz in (0.36,0.31,0.26): tor(0.062,0.007,(sd*(0.079+LG),0.0,zz),A if zz==0.31 else BONE,'kn'+('R' if sd>0 else 'L'))
    hand_w('a_subfusil',-1)
  if name=='ingeniero':
    pauld(1,VC[name],'box','#d9dcd6');pauld(-1,VC[name],'box','#d9dcd6');fguard(1,LEA);fguard(-1,LEA);collar(DK,.085,.026,1.30);thigh(-1,LEA);back_w('a_bombeo',-1)
  if name=='medica':
    pauld(1,VC[name],'round','#2e8f5c',.95);pauld(-1,VC[name],'round','#2e8f5c',.95);knee(1,VC[name]);knee(-1,VC[name]);pouch(-0.15,0.80,VC[name],y=0.10);pouch(0.15,0.80,VC[name],y=0.10);thigh(1,VC[name]);hand_w('a_dardosCorta',1)
  if name=='veterinario':
    pauld(1,VC[name],'round','#2b1e15',1.05);pauld(-1,VC[name],'round','#2b1e15',1.05);knee(1,VC[name]);knee(-1,VC[name]);fguard(1,VC[name]);back_w('a_cerrojo',1)
  if name=='grafitera':
    pauld(1,VC[name],'round',DK,.95);knee(1,DK,VC[name]);knee(-1,DK,'#46aebb');collar('#3a3c41',.088,.03,1.305);fguard(1,DK,VC[name])
    for i,c in enumerate(['#c8379a','#46aebb','#e6e3de']):
      cy2(0.028,0.11,(-0.10+i*0.075,0.135,0.80),'#b9bcc0','hips',metal=.8,rough=.35);cy2(0.02,0.025,(-0.10+i*0.075,0.135,0.865),c,'hips')
    hand_w('a_marcadora',1)
  if name=='cantante':
    pauld(1,VC[name],'round','#c84ea6');pauld(-1,VC[name],'round','#c84ea6');fguard(1,'#c84ea6');fguard(-1,'#c84ea6');knee(1,DK,'#c84ea6');knee(-1,DK,'#c84ea6');thigh(1,DK);hand_w('a_recortada',1)
# ---------------- NIVEL 3: chatarra (placas de acero y goma recuperadas)
if TIER==3:
  ST=dict(metal=.85,rough=.5)
  for sd in (1,-1):
    shin(sd,STEEL,RUB,**{}) if False else None
  def base3(chestp=True,kind='round',ps=1.05):
    for sd in (1,-1):
      pauld3(sd,STEEL,RUB,A if sd<0 else None,ps,kind);fguard(sd,STEEL,RUB);knee(sd,RUB,STEEL);shin(sd,STEEL,A);tasset(sd,STEEL,RUB)
    gorget(RUB)
    if chestp: chest(STEEL,RUB,A)
  if name=='atleta':
    TIRE='#17171a'
    for sd in (1,-1):
      b='R' if sd>0 else 'L'
      pauld3(sd,TIRE,STEEL,None,1.22);spikes((sd*(SX+0.02),0,1.262),0.085,5,'sh'+b,a0=sd*20,a1=sd*160,r=0.013,h=0.055)
      plate((sd*(SX+0.03),0.115,1.2),'sh'+b,'#d9b23a' if sd>0 else '#d8d4c6',rot=(0,sd*math.radians(14),0))
      knee(sd,TIRE,STEEL);shin(sd,STEEL,A);tasset(sd,STEEL,TIRE)
      for zz in (0.37,0.3,0.23): tor(0.064,0.006,(sd*(0.079+LG),0.0,zz),TIRE,'kn'+b)
    plate((0.079+LG+0.035,0.152,0.7),'thR','#d8d4c6')
    gorget(TIRE,0.11,0.075);chest(STEEL,TIRE,A)
    hazard((-0.13,FY+0.03,0.885),(0.13,FY+0.03,0.885),6,0.03,'spine')
    for zz in (0.78,0.82,0.86,0.90): tor(0.066,0.008,(SX,0,zz),'#8a9098','elR',metal=1,rough=.35)
    # escudo: señal de tránsito con flecha
    c=(-(SX+0.07),0.085,0.86)
    box((c[0],c[1]-0.012,c[2]),(0.285,0.012,0.285),'#1b1b1c','elL',rot=(0,math.radians(45),0),bev=0.004)
    box(c,(0.255,0.014,0.255),'#c9a22e','elL',rot=(0,math.radians(45),0),bev=0.005,metal=.9)
    obox((c[0],c[1]+0.012,c[2]-0.08),(c[0],c[1]+0.012,c[2]+0.07),0.03,0.008,'#1b1b1c','elL',bev=0.002)
    obox((c[0]-0.055,c[1]+0.012,c[2]+0.025),(c[0],c[1]+0.012,c[2]+0.09),0.03,0.008,'#1b1b1c','elL',bev=0.002);obox((c[0]+0.055,c[1]+0.012,c[2]+0.025),(c[0],c[1]+0.012,c[2]+0.09),0.03,0.008,'#1b1b1c','elL',bev=0.002)
    rv([(c[0]+dx,c[1]+0.012,c[2]+dz) for dx,dz in ((0.15,0),(-0.15,0),(0,0.15),(0,-0.15))],'elL',0.008)
    tails(A,3,1.1);hand_w('a_subfusil',1)
  if name=='ingeniero':
    base3(chestp=False,kind='box')
    for sd in (1,-1):
      b='R' if sd>0 else 'L';rv([(sd*(SX+0.012)+dx,0.1,1.255) for dx in (-0.06,0,0.06)],'sh'+b)
      cy2(0.074,0.21,(sd*SX,0,0.83),'#6b4a2e','el'+b,bev=0.02);tor(0.078,0.014,(sd*SX,0,0.935),'#4a3020','el'+b)
    # delantal de cuero con forma, bolsillo y correas
    frontcloth('#553722',1.25,0.48,0.105,0.2,'spine',wrap=0.06)
    for sd in (1,-1): obox((sd*0.09,FY+0.005,1.24),(sd*0.07,0.02,1.36),0.03,0.012,'#3a2518','chest')
    box((0,FY+0.022,0.82),(0.2,0.014,0.1),'#3f2819','spine',bev=0.012);rv([(sd*0.085,FY+0.034,0.86) for sd in (1,-1)]+[(sd*0.09,FY+0.03,1.21) for sd in (1,-1)],'spine')
    obox((-0.19,FY-0.03,0.97),(0.19,FY-0.03,0.97),0.03,0.012,'#3a2518','spine')
    # careta de soldar levantada, con vidrio y bisagras
    sph((0,0.09,1.655),(0.095,0.03,0.085),'#202022','head',rot=(math.radians(-62),0,0))
    box((0,0.122,1.665),(0.1,0.012,0.04),'#2f5a48','head',rot=(math.radians(-62),0,0),bev=0.003)
    for sd in (1,-1): cy2(0.02,0.02,(sd*0.118,0.03,1.585),'#8a9098','head',rot=(0,math.radians(90),0),metal=1,rough=.35)
    # dos cilindros a la espalda y soplete en la mano
    cy2(0.058,0.44,(0.14,-0.26,1.08),'#6a7f8f','chest',metal=.7,rough=.4);cy2(0.02,0.05,(0.14,-0.26,1.325),'#b7892b','chest',metal=1,rough=.3)
    cy2(0.045,0.36,(0.245,-0.25,1.04),'#b9962e','chest',metal=.5,rough=.45);cy2(0.016,0.04,(0.245,-0.25,1.24),'#b7892b','chest',metal=1,rough=.3)
    obox((0.08,-0.24,1.1),(0.3,-0.24,1.1),0.03,0.012,'#2a2c30','chest')
    tube([(0.14,-0.26,1.35),(0.27,-0.12,1.22),(0.31,0.03,0.95),(SX+0.01,0.06,0.66)],0.008,RUB,'chest')
    cy2(0.011,0.2,(SX,0.11,0.585),'#b7892b','wrR',rot=(math.radians(-58),0,0),metal=1,rough=.3);cy2(0.017,0.05,(SX,0.045,0.63),'#2a2c30','wrR',rot=(math.radians(-58),0,0))
    back_w('a_bombeo',-1)
  if name=='medica':
    for sd in (1,-1):
      pauld3(sd,BONE,'#2e8f5c',None,1.0);knee(sd,BONE,'#2e8f5c');shin(sd,BONE,'#2e8f5c');fguard(sd,BONE,'#2e8f5c');thigh(sd,BONE)
    # camilla plegada a la espalda (dos varas y lona)
    for sd in (1,-1): cy2(0.014,1.05,(sd*0.1,-0.27,1.12),'#b9bcc0','chest',rot=(0,math.radians(sd*14),0),metal=.9,rough=.4)
    box((0,-0.262,1.12),(0.17,0.03,0.62),'#c8622a','chest',bev=0.01)
    pouch(-0.15,0.80,BONE,y=0.10);pouch(0.15,0.80,BONE,y=0.10)
    hand_w('a_dardosCorta',1)
  if name=='veterinario':
    JUTE='#8a7350'
    for sd in (1,-1):
      b='R' if sd>0 else 'L'
      pauld3(sd,LEA,STEEL,None,1.18);spikes((sd*(SX+0.02),0,1.262),0.08,4,'sh'+b,a0=sd*30,a1=sd*150,r=0.012,h=0.045)
      knee(sd,LEA,STEEL);shin(sd,STEEL,LEA);tasset(sd,LEA,'#2b1e15')
    # collar de púas y muñequera de púas
    cy2(0.108,0.05,(0,0.0,1.325),'#2b1e15','chest',bev=0.01);spikes((0,0,1.325),0.118,9,'chest',r=0.013,h=0.05,a0=-110,a1=110)
    cy2(0.066,0.045,(SX,0,0.76),'#2b1e15','elR',bev=0.008);spikes((SX,0,0.76),0.07,7,'elR',r=0.009,h=0.032)
    fguard(1,LEA,'#2b1e15')
    # peto de cuero tachonado bajo la capa
    frontcloth('#4a3020',1.1,0.8,0.14,0.125,'spine',wrap=0.05)
    rv([(dx,FY+0.03-0.05*(dx/0.14)**2,zz) for dx in (-0.09,-0.03,0.03,0.09) for zz in (1.05,0.97,0.89)],'spine',0.008)
    # manga de mordida de yute, con correas y marcas
    cy2(0.085,0.33,(-(SX),0.0,0.83),JUTE,'elL',bev=0.03)
    for zz in (0.72,0.83,0.94): tor(0.086,0.011,(-(SX),0,zz),'#3a2a1c','elL')
    for i in range(3): obox((-(SX)-0.04+i*0.03,0.082,0.9),(-(SX)-0.02+i*0.03,0.082,0.78),0.006,0.006,'#3a2a1c','elL',bev=0)
    # lazo de captura a la espalda y cadena al cinto
    cy2(0.009,1.05,(-0.1,-0.27,1.16),'#8a6a44','chest',rot=(0,math.radians(-18),0),bev=0)
    tor(0.06,0.007,(-0.265,-0.27,1.71),'#c9c2ae','chest',rot=(math.radians(90),0,0))
    for i in range(5): tor(0.028,0.007,(0.12+i*0.014,0.1+i*0.006,0.74-i*0.036),'#8a8f96','hips',rot=(math.radians(90*(i%2)),0,0),metal=1,rough=.35)
    back_w('a_cerrojo',1)
  if name=='grafitera':
    base3(chestp=False,ps=1.0)
    # rodillo con mango largo a la espalda y balde al cinto
    cy2(0.011,1.15,(-0.07,-0.24,1.12),'#8a6a44','chest',rot=(0,math.radians(22),0));cy2(0.035,0.2,(0.16,-0.24,1.68),A,'chest',rot=(0,math.radians(112),0))
    cy2(0.065,0.11,(-0.17,0.06,0.70),'#9aa0a6','hips',metal=.9,rough=.4);cy2(0.058,0.012,(-0.17,0.06,0.757),A,'hips',bev=0)
    for i,c in enumerate(['#c8379a','#46aebb','#e6e3de']):
      cy2(0.028,0.11,(0.0+i*0.07,FY+0.0,0.80),'#b9bcc0','hips',metal=.8,rough=.35);cy2(0.02,0.025,(0.0+i*0.07,FY,0.865),c,'hips')
    hand_w('a_marcadora',1)
  if name=='cantante':
    # armadura de cajas de gira: negro con cantoneras de acero
    for sd in (1,-1):
      pauld(sd,'#1b1c1f','box',STEEL,1.08);fguard(sd,'#1b1c1f',STEEL);knee(sd,'#1b1c1f',STEEL);shin(sd,'#1b1c1f',STEEL);tasset(sd,'#1b1c1f',STEEL)
      for dy in (-0.09,0.09): sph((sd*(SX+0.012+0.075),dy,1.27),(0.018,0.018,0.018),STEEL,'sh'+('R' if sd>0 else 'L'),metal=1,rough=.3)
    chest('#1b1c1f',STEEL,A,w=0.3,h=0.2,z=1.02,abd=False)
    tor(0.06,0.014,(0.17,0.06,0.72),RUB,'hips',rot=(math.radians(90),0,math.radians(20)));tor(0.06,0.014,(0.175,0.065,0.72),RUB,'hips',rot=(math.radians(80),0,math.radians(20)))
    hand_w('a_recortada',1)
# ---------------- NIVEL 4: élite de vocación
if TIER==4:
  def base4(pc,tr,chestp=True,ps=1.12,kind='round'):
    for sd in (1,-1):
      pauld3(sd,pc,tr,None,ps,kind);fguard(sd,pc,tr);knee(sd,pc,tr);shin(sd,pc,tr);tasset(sd,pc,tr)
    gorget(DK,0.1,0.06)
    if chestp:
      chest(pc,tr,None);lbind((0.085,FY+0.03,1.19),'chest');lbind((-0.085,FY+0.03,1.19),'chest')
  if name=='atleta':
    CB='#1c1d20'
    for sd in (1,-1):
      b='R' if sd>0 else 'L';x=sd*(SX+0.02)
      sph((x+sd*0.03,0,1.2),(0.125,0.115,0.045),BONE,'sh'+b,rot=(0,sd*math.radians(30),0));sph((x+sd*0.01,0,1.245),(0.11,0.105,0.045),A,'sh'+b,rot=(0,sd*math.radians(22),0))
      box((x+sd*0.03,-0.03,1.31),(0.012,0.16,0.07),A,'sh'+b,rot=(math.radians(-20),0,0),bev=0.005);lbind((x,0.1,1.235),'sh'+b,0.008)
      box((sd*0.075,FY+0.002,1.175),(0.15,0.05,0.12),A,'chest',rot=(0,sd*math.radians(-20),0),bev=0.02)
      lightbar((sd*0.012,FY+0.034,1.105),(sd*0.14,FY+0.034,1.215),'chest')
      fguard(sd,A,BONE);knee(sd,A,BONE);shin(sd,A,BONE)
      xl=sd*(0.079+LG);box((xl,0.128,0.67),(0.095,0.03,0.2),A,'th'+b,rot=(math.radians(-5),0,0),bev=0.014);box((xl,0.135,0.585),(0.1,0.035,0.018),BONE,'th'+b,bev=0.004)
      box((xl,-0.095,0.3),(0.012,0.11,0.2),A,'kn'+b,rot=(math.radians(20),0,0),bev=0.005)
      tube([(xl,-0.06,0.2),(xl,-0.16,0.13),(xl,-0.13,0.035),(xl,-0.02,0.018)],0.009,'#b9bcc0','an'+b,metal=1,rough=.3)
      ribbon([(sd*0.06,-0.13,1.32),(sd*0.27,-0.2,1.2),(sd*0.36,-0.22,0.98),(sd*0.4,-0.2,0.72)],0.06,A,'chest')
    for i in range(3): box((0,FY-0.012-i*0.008,1.045-i*0.06),(0.2-i*0.03,0.045,0.07),CB,'spine',bev=0.014);box((0,FY+0.012-i*0.008,1.075-i*0.06),(0.2-i*0.03,0.01,0.008),A,'spine',bev=0.002)
    lbind((0,FY+0.035,1.1),'chest',0.016)
    gorget(CB,0.1,0.06);exo('#8a9096',CB,arms=False)
    box((0,-0.03,1.665),(0.014,0.22,0.075),A,'head',rot=(math.radians(-14),0,0),bev=0.006);lbind((0.0,0.125,1.535),'head',0.01)
    for i in range(3): cy2(0.004,0.2,(-(SX)+(-0.02+i*0.02),0.07,0.85),'#8a6a44','elL',bev=0)
    hand_w('a_subfusil',-1)
  if name=='ingeniero':
    base4(A,'#d9dcd6',kind='box',ps=1.15);exo('#8a9096','#d6aa35')
    box((0,-0.27,1.12),(0.34,0.14,0.40),'#3a3d42','chest',bev=0.03);box((0,-0.345,1.12),(0.26,0.02,0.3),A,'chest',bev=0.01)
    hazard((-0.135,FY+0.03,0.88),(0.135,FY+0.03,0.88),8,0.035,'spine')
    for sd in (1,-1):
      b='R' if sd>0 else 'L';x=sd*(SX+0.012)
      hazard((x-0.08,0.102,1.205),(x+0.08,0.102,1.205),6,0.025,'sh'+b);rv([(x+dx,0.1,1.262) for dx in (-0.06,0,0.06)],'sh'+b)
      cy2(0.026,0.05,(sd*(SX+0.01),0.085,1.31),'#2a2c30','sh'+b,rot=(math.radians(90),0,0));lbind((sd*(SX+0.01),0.112,1.31),'sh'+b,0.018)
      cy2(0.02,0.17,(sd*(SX+0.065),0.035,0.85),'#b9bcc0','el'+b,metal=1,rough=.3);cy2(0.028,0.06,(sd*(SX+0.065),0.035,0.79),A,'el'+b)
      xl=sd*(0.079+LG);cy2(0.018,0.16,(xl+sd*0.02,-0.07,0.56),'#b9bcc0','th'+b,rot=(math.radians(-12),0,0),metal=1,rough=.3);cy2(0.026,0.07,(xl+sd*0.02,-0.085,0.49),A,'th'+b,rot=(math.radians(-12),0,0))
      hazard((xl-0.05,0.078,0.215),(xl+0.05,0.078,0.215),4,0.03,'kn'+b)
    # jaula antivuelco y pluma de grúa con gancho
    tube([(-0.26,-0.13,1.3),(-0.28,-0.15,1.6),(0,-0.17,1.74),(0.28,-0.15,1.6),(0.26,-0.13,1.3)],0.016,A,'chest',rough=.4)
    lbind((0,-0.15,1.765),'chest',0.02)
    obox((-0.14,-0.33,1.2),(-0.37,-0.33,1.72),0.05,0.05,A,'chest',bev=0.008);hazard((-0.2,-0.3,1.335),(-0.31,-0.3,1.585),5,0.052,'chest',0.01)
    obox((-0.37,-0.33,1.72),(-0.47,-0.2,1.75),0.035,0.035,A,'chest',bev=0.006);cy2(0.035,0.03,(-0.37,-0.33,1.72),'#3a3d42','chest',rot=(math.radians(90),0,0))
    cy2(0.003,0.2,(-0.47,-0.2,1.65),'#1b1b1c','chest',bev=0);tor(0.028,0.008,(-0.47,-0.2,1.525),'#b9bcc0','chest',rot=(math.radians(90),0,0),metal=1,rough=.3)
    back_w('a_bombeo',1)
  if name=='medica':
    for sd in (1,-1):
      b='R' if sd>0 else 'L'
      pauld3(sd,BONE,A,None,1.12);fguard(sd,BONE,A);knee(sd,BONE,A);shin(sd,BONE,A);thigh(sd,BONE)
      cy2(0.055,0.5,(sd*0.085,-0.25,1.2),'#7c9686','chest',metal=.6,rough=.35);cy2(0.026,0.05,(sd*0.085,-0.25,1.475),'#3a3d42','chest',metal=1,rough=.4)
      lbind((sd*(SX+0.02),0.105,1.235),'sh'+b,0.008)
    x=SX+0.02;box((x,0.1,1.25),(0.02,0.012,0.07),A,'shR',bev=0.003);box((x,0.1,1.25),(0.07,0.012,0.02),A,'shR',bev=0.003)
    gorget(BONE,0.112,0.085,1.325);tor(0.113,0.008,(0,0,1.36),A,'chest')
    cape(BONE,z0=1.0,z1=0.3,w0=0.2,w1=0.4,y0=-0.13,flare=0.07)
    tube([(0.085,-0.25,1.5),(0.16,-0.1,1.46),(0.1,0.1,1.42)],0.008,'#cfd3cf','chest');tube([(-0.085,-0.25,1.5),(-0.16,-0.1,1.46),(-0.1,0.1,1.42)],0.008,'#cfd3cf','chest')
    # estandarte de punto de reunión
    cy2(0.008,0.95,(-0.2,-0.27,1.3),'#b9bcc0','chest',bev=0,metal=1,rough=.3)
    box((-0.31,-0.27,1.62),(0.2,0.008,0.24),BONE,'chest',bev=0.003);box((-0.31,-0.262,1.63),(0.045,0.008,0.15),A,'chest',bev=0.002);box((-0.31,-0.262,1.63),(0.15,0.008,0.045),A,'chest',bev=0.002)
    # sueros al cinto y luz frontal
    for i,sx in enumerate((-0.16,0.16)):
      box((sx,0.11,0.74),(0.06,0.03,0.1),'#cfe3df','hips',bev=0.014);cy2(0.003,0.08,(sx,0.11,0.81),'#cfd3cf','hips',bev=0)
    lbind((0.0,0.13,1.585),'head',0.014);lbind((-0.05,0.125,1.58),'head',0.007);lbind((0.05,0.125,1.58),'head',0.007)
    hand_w('a_dardosCorta',1)
  if name=='veterinario':
    for sd in (1,-1):
      pauld3(sd,LEA,BONE,None,1.12);knee(sd,LEA,BONE);shin(sd,LEA,BONE);fguard(sd,LEA,BONE)
    # manto de piel sobre los hombros y capa larga turquesa
    for R_,r_,z_,c_ in ((0.215,0.05,1.275,'#5f4f3f'),(0.17,0.045,1.31,'#7a6853'),(0.125,0.04,1.34,'#8c7a63')):
      t_=tor(R_,r_,(0,-0.03,z_),c_,'chest',rough=.95)
    cape('#1f6f7a',z0=1.28,z1=0.3,w0=0.2,w1=0.38,flare=0.09)
    for i in range(3): box((-0.05+i*0.05,FY+0.02,1.05-i*0.012),(0.022,0.02,0.07),BONE,'chest',bev=0.006)
    back_w('a_cerrojo',1)
  if name=='grafitera':
    TE='#46aebb'
    pauld3(1,A,DK,None,1.14);pauld3(-1,TE,DK,None,1.14)
    for sd in (1,-1):
      b='R' if sd>0 else 'L';c_=A if sd>0 else TE
      for i in range(3): sph((sd*(SX+0.02)+(-0.05+i*0.05),0.1,1.17-0.012*(i%2)),(0.011,0.011,0.03+0.012*i),c_,'sh'+b)
      knee(sd,DK,c_);shin(sd,DK,c_);fguard(sd,DK,c_)
      cy2(0.058,0.44,(sd*0.09,-0.25,1.14),c_,'chest',rough=.45);cy2(0.022,0.045,(sd*0.09,-0.25,1.385),'#b9bcc0','chest',metal=1,rough=.3)
    cape(A,z0=1.3,z1=0.42,w0=0.16,w1=0.42,flare=0.12)
    tube([(0.09,-0.25,1.4),(0.24,-0.1,1.2),(0.27,0.03,0.9),(0.215,0.06,0.68)],0.008,RUB,'chest')
    # bandolera de latas cruzada al pecho
    obox((-0.14,FY+0.004,1.26),(0.15,FY+0.004,0.9),0.06,0.012,'#3a2a1c','chest')
    for i,c in enumerate(['#c8379a','#46aebb','#e6e3de','#d9b23a','#c8379a']):
      t=(i+0.6)/5.6;px=-0.14+0.29*t;pz=1.26-0.36*t
      cy2(0.021,0.075,(px,FY+0.03,pz),'#b9bcc0','chest',rot=(0,math.radians(39),0),metal=.8,rough=.35);cy2(0.016,0.02,(px+0.03,FY+0.03,pz+0.037),c,'chest',rot=(0,math.radians(39),0))
    for i,c in enumerate(['#c8379a','#46aebb','#e6e3de','#d9b23a']):
      cy2(0.026,0.11,(-0.105+i*0.07,FY,0.80),'#b9bcc0','hips',metal=.8,rough=.35);cy2(0.019,0.025,(-0.105+i*0.07,FY,0.865),c,'hips')
    hand_w('a_marcadora',1)
  if name=='cantante':
    for sd in (1,-1):
      b='R' if sd>0 else 'L';x=sd*(SX+0.012)
      pauld(sd,BONE,'box',A,1.1);rv([(x+sd*0.02+dx,0.1,1.25) for dx in (-0.05,0,0.05)],'sh'+b)
      lightbar((x-0.07,0.108,1.215),(x+0.07,0.108,1.215),'sh'+b,0.005)
      fguard(sd,A,BONE);knee(sd,BONE,A);shin(sd,BONE,A)
      xl=sd*(0.079+LG);box((xl,0.128,0.67),(0.1,0.03,0.2),BONE,'th'+b,rot=(math.radians(-5),0,0),bev=0.014);box((xl,0.135,0.585),(0.105,0.035,0.018),A,'th'+b,bev=0.004)
      lightbar((sd*0.02,FY+0.03,0.98),(sd*0.125,FY+0.03,1.2),'chest')
    chest(BONE,A,None,w=0.27,h=0.18,z=1.03,abd=True)
    # muro de sonido: abanico de parlantes detrás de la cabeza
    cx,cy_,cz=0,-0.29,1.3
    pts=[]
    for th in (-78,-48,-18,18,48,78):
      t_=math.radians(th);p=(cx+math.sin(t_)*0.42,cy_,cz+math.cos(t_)*0.42);pts.append(p);spk(p,0.085 if abs(th)<60 else 0.07,'chest')
    tube([(p[0],p[1]-0.03,p[2]) for p in pts],0.012,'#b9bcc0','chest',metal=1,rough=.3)
    for sd in (1,-1): obox((sd*0.16,-0.27,1.25),(sd*0.3,-0.3,1.55),0.02,0.02,'#b9bcc0','chest',metal=1,rough=.3)
    cape(A,z0=1.3,z1=0.34,w0=0.17,w1=0.46,flare=0.12)
    tor(0.075,0.012,(0,0.0,1.34),BONE,'chest');lbind((0,0.085,1.335),'chest',0.009)
    hand_w('a_recortada',1)
if 'splat10' in add:
  m=o.data;nrm=np.zeros(len(m.polygons)*3);m.polygons.foreach_get('normal',nrm);nrm=nrm.reshape(-1,3);cc=np.zeros(len(m.polygons)*3);m.polygons.foreach_get('center',cc);cc=cc.reshape(-1,3)
  ok=np.where((cc[:,2]>0.45)&(cc[:,2]<1.38)&(nrm[:,1]>0.5)&(np.abs(cc[:,0])<0.19))[0]
  bm=bmesh.new()
  for k,i in enumerate(rng.choice(ok,90,replace=False)):
    r=float(rng.uniform(.003,.009));n=mathutils.Vector(nrm[i]);c=mathutils.Vector(cc[i])+n*0.004;q=n.to_track_quat('Z','Y')
    res=bmesh.ops.create_circle(bm,cap_ends=True,segments=10,radius=r,matrix=mathutils.Matrix.Translation(c)@q.to_matrix().to_4x4()@mathutils.Matrix.Diagonal((1,2.8 if rng.random()<.25 else 1,1,1)))
    for v in res['verts']:
      for f in v.link_faces: f.material_index=0 if k%3 else 1
  m2=bpy.data.meshes.new('sp');bm.to_mesh(m2);bm.free();ob=bpy.data.objects.new('sp',m2);bpy.context.scene.collection.objects.link(ob)
  ob.data.materials.append(M('#c8379a',.5));ob.data.materials.append(M('#46aebb',.5));bind(ob,'spine',False)
# ---------- pose
def rot(bn,axis,deg):
  pb=arm.pose.bones[bn];rest=arm.data.bones[bn].matrix_local.to_3x3()
  R=mathutils.Matrix.Rotation(math.radians(deg),3,axis);q=(rest.inverted()@R@rest).to_quaternion()
  pb.rotation_mode='QUATERNION';pb.rotation_quaternion=q@pb.rotation_quaternion
POSE=os.environ.get('POSE','1')=='1' if 'os' in dir() else True
for s,b in ((1,'R'),(-1,'L')):
  rot('th'+b,'Y',-s*5);rot('sh'+b,'Y',-s*9);rot('el'+b,'X',-14)
