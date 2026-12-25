import sys; sys.path.insert(0,'/root/w'); from lib import *
import numpy as np, random, math
from mathutils import noise, Euler, Quaternion
HP='t_p_horapunta'
QUIEN={'t_ariete':'Ariete','t_ahogado':'Ahogado','t_tendido':'Tendido','t_sudario':'Sudario',HP:'HoraPunta','p_elisa':'Elisa','t_p_gente':'Gente'}
R=math.radians
def pieza(n,loc,esc=1,rot=(0,0,0),ancla=(0,0,0),deja=None,quita=None,pose={},largo={},dec=1,nom=None,corta=None):
    """deja/quita: prefijos de hueso; pose: hueso->(rx,ry,rz) grados en ejes del mundo; largo: hueso->escala"""
    m,r=carga(n); bpy.context.view_layer.update()
    for b in r.data.bones:                       # padres primero
        if b.name in pose or b.name in largo:
            pb=r.pose.bones[b.name]; h=pb.head.copy(); M=pb.matrix.copy()
            if b.name in pose: M=Matrix.Translation(h)@Euler([R(a) for a in pose[b.name]]).to_matrix().to_4x4()@Matrix.Translation(-h)@M
            pb.matrix=M; bpy.context.view_layer.update()
            if b.name in largo: pb.scale=(1,largo[b.name],1) if not isinstance(largo[b.name],tuple) else largo[b.name]; bpy.context.view_layer.update()
    G=[g.name for g in m.vertex_groups]
    dom=[G[max(v.groups,key=lambda g:g.weight).group] if v.groups else '-' for v in m.data.vertices]
    me=bpy.data.meshes.new_from_object(m.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(m.matrix_world)
    ok=lambda s:(deja is None or any(s.startswith(p) for p in deja)) and not(quita and any(s.startswith(p) for p in quita))
    k=[ok(d) and not(corta and corta(me.vertices[i].co)) for i,d in enumerate(dom)]
    import bmesh
    bm=bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not k[v.index]],context='VERTS'); bm.to_mesh(me); bm.free()
    M=Matrix.Translation(Vector(loc))@Euler([R(a) for a in rot]).to_matrix().to_4x4()@Matrix.Diagonal((esc,esc,esc,1) if not isinstance(esc,tuple) else (*esc,1))@Matrix.Translation(-Vector(ancla))
    me.transform(M); me.vertex_groups if 0 else None
    o=bpy.data.objects.new((nom or QUIEN[n])+'_'+str(len(bpy.data.objects)),me); bpy.context.scene.collection.objects.link(o); o['q']=nom or QUIEN[n]
    for x in list(r.children_recursive)+[r]: bpy.data.objects.remove(x)
    if dec<1: d=o.modifiers.new('d','DECIMATE'); d.ratio=dec
    print('pieza',n,len(me.polygons),'min',[round(min(v.co[i] for v in me.vertices),1) for i in range(3)],'max',[round(max(v.co[i] for v in me.vertices),1) for i in range(3)],flush=True)
    return o
def mat(nom,col,ru=.6,met=0,emi=None):
    m=bpy.data.materials.get(nom) or bpy.data.materials.new(nom); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ru; b.inputs['Metallic'].default_value=met
    if emi: b.inputs['Emission Color'].default_value=(*emi[:3],1); b.inputs['Emission Strength'].default_value=emi[3]
    return m
def nuevo(nom,V,F,ma,suave=True,q='Carne'):
    me=bpy.data.meshes.new(nom); me.from_pydata(V,[],F); me.update(); me.materials.append(ma); me.polygons.foreach_set('use_smooth',[suave]*len(me.polygons))
    o=bpy.data.objects.new(nom+'_'+str(len(bpy.data.objects)),me); bpy.context.scene.collection.objects.link(o); o['q']=q; return o
def tubo(pts,r0,r1=None,lados=6,ma=None,q='Carne'):
    r1=r0 if r1 is None else r1; V=[];F=[];n=len(pts); pts=[Vector(p) for p in pts]
    for i,p in enumerate(pts):
        t=(pts[min(i+1,n-1)]-pts[max(i-1,0)]).normalized(); a=t.cross(Vector((.31,.9,.2))).normalized(); b=t.cross(a); r=r0+(r1-r0)*i/(n-1)
        V+=[p+(a*math.cos(k*2*math.pi/lados)+b*math.sin(k*2*math.pi/lados))*r for k in range(lados)]
    for i in range(n-1):
        for k in range(lados): F.append((i*lados+k,i*lados+(k+1)%lados,(i+1)*lados+(k+1)%lados,(i+1)*lados+k))
    return V,F
def cables(L,ma,q='Tendido'):
    V=[];F=[]
    for a,b,cae,r in L:
        a=Vector(a);b=Vector(b); v,f=tubo([a.lerp(b,t/10)-Vector((0,0,cae*4*(t/10)*(1-t/10))) for t in range(11)],r,lados=5); o=len(V); V+=v; F+=[tuple(i+o for i in x) for x in f]
    return nuevo('cables',V,F,ma,q=q)
def carne(bolas,res=1.6,semilla=1,amp=1.2):
    """masa que une: metabolas con relieve; bolas = (x,y,z,rx,ry,rz)"""
    mb=bpy.data.metaballs.new('m'); mb.resolution=res; mb.threshold=.35; o=bpy.data.objects.new('m',mb); bpy.context.scene.collection.objects.link(o)
    for x,y,z,a,b,c in bolas: e=mb.elements.new(type='ELLIPSOID'); e.co=(x,y,z); e.radius=1.35; e.size_x,e.size_y,e.size_z=a,b,c
    bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT')
    for v in me.vertices:
        p=v.co*.16+Vector((semilla*9,0,0)); s=1-abs(noise.noise(Vector((p.x*2.6,p.y*2.6,p.z*.7)))*2); f=noise.fractal(p*2.2,1,2,4)
        v.co+=v.normal*amp*(s*1.1-.5+f*.5); t=max(0,min(1,.45+f*.5)); h=noise.noise(p*.7)
        a=Vector((.012,.009,.011)).lerp(Vector((.085,.062,.058)),t*s*s); a=a.lerp(Vector((.07,.014,.012)),max(0,h)*.7); ca.data[v.index].color=(*a,1)
    m=mat('carne',(.2,.15,.14),.5); nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    if not b.inputs['Base Color'].is_linked: c=nt.nodes.new('ShaderNodeVertexColor'); c.layer_name='Col'; nt.links.new(c.outputs[0],b.inputs['Base Color'])
    me.materials.clear(); me.materials.append(m); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new('carne',me); bpy.context.scene.collection.objects.link(o); o['q']='Carne'; print('carne',len(me.polygons),flush=True); return o
def gente(sup,n,esc,filtro=None,semilla=3,dec=.35):
    """cuerpos pegados a la carne, repartidos por la superficie"""
    random.seed(semilla); m,r=carga('t_p_gente'); bpy.context.view_layer.update()
    me=bpy.data.meshes.new_from_object(m.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(m.matrix_world); G=[g.name for g in m.vertex_groups]
    who=[G[max(v.groups,key=lambda g:g.weight).group][-1] for v in m.data.vertices]
    import bmesh; B=[]
    for d in '0123456789':
        q=me.copy(); bm=bmesh.new(); bm.from_mesh(q); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[v for v in bm.verts if who[v.index]!=d],context='VERTS'); bm.to_mesh(q); bm.free()
        if len(q.vertices): c=sum((v.co for v in q.vertices),Vector())/len(q.vertices); q.transform(Matrix.Translation(-c)); t=bpy.data.objects.new('t',q); bpy.context.scene.collection.objects.link(t); x=t.modifiers.new('d','DECIMATE'); x.ratio=dec; bpy.context.view_layer.update(); B.append(bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get()))); bpy.data.objects.remove(t)
    for x in [m,r]: bpy.data.objects.remove(x)
    P=[p for p in sup.data.polygons if (filtro is None or filtro(p.center,p.normal))]; W=[p.area for p in P]; O=[]; puestos=[]; tr=0
    while len(O)<n and tr<n*30:
        tr+=1; p=random.choices(P,W)[0]; c=p.center
        if any((c-a).length<esc*.62 for a in puestos): continue
        puestos.append(c.copy()); N=p.normal; up=Vector((random.gauss(0,.45),random.gauss(0,.45),1)); X=up.cross(N).normalized(); U=N.cross(X).normalized()
        s=esc*random.uniform(.8,1.2); Mr=Matrix((X,-N,U)).transposed().to_4x4()   # pecho (+Y) hacia adentro o afuera
        if random.random()<.55: Mr=Mr@Matrix.Rotation(math.pi,4,'Z')
        o=bpy.data.objects.new('g',random.choice(B).copy()); o.data.transform(Matrix.Translation(c+N*s*.02)@Mr@Matrix.Scale(s,4)); bpy.context.scene.collection.objects.link(o); O.append(o)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in O]; bpy.context.view_layer.objects.active=O[0]; bpy.ops.object.join(); o=O[0]; o.name='gente_'+str(semilla); o['q']='Gente'; print('gente',len(puestos),len(o.data.polygons),flush=True); return o
def templo(loc,giro=0):
    import json; a,b,c=json.load(open('/root/w/templo.json')); d=open('/root/w/templo.bin','rb').read(); P=np.frombuffer(d,'f4',a*3).reshape(-1,3); C=np.frombuffer(d,'f4',b*3,a*12).reshape(-1,3); I=np.frombuffer(d,'u4',c*3,a*12+b*12).reshape(-1,3)
    k=(P[I][:,:,0].mean(1)<-765)&(P[I][:,:,0].mean(1)>-870)&(P[I][:,:,2].mean(1)>-40)&(P[I][:,:,2].mean(1)<96); I=I[k]
    Q=np.stack([(P[:,2]-28),P[:,0]+819,P[:,1]],1)*[1,1,1]  # frente (+x) -> +Y
    u,inv=np.unique(I,return_inverse=True); I=inv.reshape(-1,3); o=nuevo('templo',Q[u].tolist(),I.tolist(),mat('templo',(.5,.48,.44),.9),False,'Templo'); C=C[u]*.6
    ca=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',np.c_[C,np.ones(len(C))].ravel().astype('f4'))
    m=o.data.materials[0]; nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); v=nt.nodes.new('ShaderNodeVertexColor'); v.layer_name='Col'; nt.links.new(v.outputs[0],b.inputs['Base Color'])
    o.location=loc; o.rotation_euler=(0,0,R(giro)); return o
def guarda(n): bpy.ops.wm.save_as_mainfile(filepath=f'/root/w/{n}.blend',compress=False)
def escena(n,vistas,centro=(0,0,40),alto=95,w=640,h=640,mues=16,mundo=.12):
    luz(80,(0,0,38),mundo)
    # la luz principal viene de adelante (+Y)
    for o in list(bpy.data.objects):
        if o.type=='LIGHT': o.location.y=-o.location.y if o.location.y<0 else o.location.y; o.rotation_euler=(Vector((0,0,38))-o.location).to_track_quat('-Z','Y').to_euler()
    for i,a in enumerate(vistas): foto(f'/root/w/{n}_{i}.jpg',a,centro,alto,w,h,mues,elev=6)
def brasa(p,r,col,fu,en,q='Luz'):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=p); o=bpy.context.object; o.name='luz_'+q+'_'+str(len(bpy.data.objects)); o['q']=q; o.data.materials.append(mat('brasa%s'%r+q,(0.02,.01,.01),.5,0,(*col,fu)))
    l=bpy.data.lights.new('b','POINT'); l.energy=en; l.color=col; l.shadow_soft_size=r; L=bpy.data.objects.new('b',l); L.location=Vector(p)+Vector((0,r*1.5,0)); bpy.context.scene.collection.objects.link(L)
CAL=(1,.55,.22); ROJ=(1,.12,.05); ABRE={'puL':(0,0,105),'puR':(0,0,-105)}
