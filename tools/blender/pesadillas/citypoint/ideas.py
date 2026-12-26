# ideas.py a|c vista [mues] [esc] : fotos de las dos ideas en el pasillo real del City Point (mallas altas de EA/EH/LC)
import sys; Q,VV=sys.argv[1],sys.argv[2]; MU_,ES_=int(sys.argv[3]),float(sys.argv[4]); sys.argv=['x','nada']; exec(open('/root/w/escena.py').read())
import numpy as np, fast_simplification as fs
from scipy.spatial import cKDTree
U=.025; rs=np.random.RandomState(5)
def piel_(nom,sss=.16,rug=.5,osc=1.):
    m=bpy.data.materials.new(nom); m.use_nodes=True; nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); v=nt.nodes.new('ShaderNodeVertexColor'); v.layer_name='Col'; g=nt.nodes.new('ShaderNodeVectorMath'); g.operation='MULTIPLY'; g.inputs[1].default_value=(osc,)*3; nt.links.new(v.outputs[0],g.inputs[0]); nt.links.new(g.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rug; b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.03,.01,.005); b.inputs['Subsurface Scale'].default_value=1; detalle(nt,b,0,4.2,.35,True); return m
def malla(nom,P,F,col,mat_,pa):
    me=bpy.data.meshes.new(nom); me.from_pydata(P.tolist(),[],F.tolist()); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',np.c_[col,np.ones(len(P))].astype('f4').ravel()); me.materials.append(mat_); o=bpy.data.objects.new(nom,me); bpy.context.scene.collection.objects.link(o); o.parent=pa; return o
def alta(nom,tri,mat_,pa,corta=None):
    d=np.load(f'/root/w/alta_{nom}.npz'); P,F,C_=d['P'],d['F'],d['C']; ao=d['ao'] if 'ao' in d else np.ones(len(P))
    if corta is not None: k=corta(P); F=F[k[F].all(1)]
    v,f=fs.simplify(P.astype('f4'),F.astype('i4'),target_count=tri) if len(F)>tri else (P,F); i=cKDTree(P).query(v,workers=4)[1]; return malla(nom,v*U,f,C_[i],mat_,pa)
def nodo(x,y,gi): e=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(e); e.location=(x,y,0); e.rotation_euler[2]=R(180+gi); return e
def brillo(P,rad,en,pa,col=(1,.62,.30)):
    m=liso(col,.5,0,en); nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(.02,.005,.002,1); lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; mr=nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs[1].default_value=.02; mr.inputs[2].default_value=.62; mr.inputs[3].default_value=en; mr.inputs[4].default_value=.05; nt.links.new(lw.outputs[1],mr.inputs[0]); nt.links.new(mr.outputs[0],b.inputs['Emission Strength']); bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=1,location=P*U); o=bpy.context.object; o.scale=[r*U for r in rad]; o.data.materials.append(m); o.parent=pa; return o
def foco(P,pa,en,r=.05,col=(1,.60,.30)): l=bpy.data.lights.new('f','POINT'); l.energy=en; l.color=col; l.shadow_soft_size=r; o=bpy.data.objects.new('f',l); bpy.context.scene.collection.objects.link(o); o.location=P*U; o.parent=pa
def velo_mat():
    m=bpy.data.materials.new('velo'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes.new; L=nt.links.new; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); out=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'); uv=N('ShaderNodeUVMap')
    def ven(e,anc,sem):
        mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(e*2.4,e,1); mp.inputs['Location'].default_value=(sem,sem,0); L(uv.outputs[0],mp.inputs[0]); n=N('ShaderNodeTexNoise'); n.inputs['Detail'].default_value=5; n.inputs['Scale'].default_value=1; n.inputs['Distortion'].default_value=.6; L(mp.outputs[0],n.inputs['Vector']); s=N('ShaderNodeMath'); s.operation='SUBTRACT'; s.inputs[1].default_value=.5; L(n.outputs[0],s.inputs[0]); a=N('ShaderNodeMath'); a.operation='ABSOLUTE'; L(s.outputs[0],a.inputs[0]); r=N('ShaderNodeMapRange'); r.inputs[1].default_value=0; r.inputs[2].default_value=anc; r.inputs[3].default_value=1; r.inputs[4].default_value=0; L(a.outputs[0],r.inputs[0]); return r.outputs[0],n.outputs[0]
    v1,n1=ven(2.2,.012,0); v2,_=ven(6,.016,3); s=N('ShaderNodeMath'); s.operation='MULTIPLY_ADD'; s.inputs[1].default_value=.55; L(v2,s.inputs[0]); L(v1,s.inputs[2]); mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.62,.50,.42,1); mx.inputs[7].default_value=(.20,.055,.05,1); cl=N('ShaderNodeMath'); cl.operation='MULTIPLY'; cl.use_clamp=True; cl.inputs[1].default_value=.52; L(s.outputs[0],cl.inputs[0]); L(cl.outputs[0],mx.inputs[0]); L(mx.outputs[2],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.42; bu=N('ShaderNodeBump'); bu.inputs['Strength'].default_value=.4; bu.inputs['Distance'].default_value=.004; L(s.outputs[0],bu.inputs['Height']); L(bu.outputs[0],b.inputs['Normal'])
    tr=N('ShaderNodeBsdfTranslucent'); L(mx.outputs[2],tr.inputs[0]); L(bu.outputs[0],tr.inputs['Normal']); m1=N('ShaderNodeMixShader'); m1.inputs[0].default_value=.58; L(b.outputs[0],m1.inputs[1]); L(tr.outputs[0],m1.inputs[2])
    # borde de abajo deshecho y tela apenas transparente
    sx=N('ShaderNodeSeparateXYZ'); L(uv.outputs[0],sx.inputs[0]); mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(34,3,1); L(uv.outputs[0],mp.inputs[0]); n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=4; L(mp.outputs[0],n.inputs['Vector']); q=N('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=.42; L(n.outputs[0],q.inputs[0]); L(sx.outputs[1],q.inputs[2]); g=N('ShaderNodeMath'); g.operation='GREATER_THAN'; g.inputs[1].default_value=1.19; L(q.outputs[0],g.inputs[0]); mr=N('ShaderNodeMapRange'); mr.inputs[3].default_value=.90; mr.inputs[4].default_value=0; L(g.outputs[0],mr.inputs[0]); t=N('ShaderNodeBsdfTransparent'); m2=N('ShaderNodeMixShader'); L(mr.outputs[0],m2.inputs[0]); L(t.outputs[0],m2.inputs[1]); L(m1.outputs[0],m2.inputs[2]); L(m2.outputs[0],out.inputs[0]); return m
def garras(nom,pa,m):
    d=np.load(f'/root/w/alta_{nom}.npz',allow_pickle=True); return d.files
def persona(x,y,gi): 
    return corredor(x,y,gi)
mundo((.10,.13,.17),.62)
if Q=='a':
    e=nodo(0,.6,0); pi_=piel_('pa'); alta('ea_c',420000,pi_,e); alta('ea_h',260000,pi_,e); cu=np.load('/root/w/ecue.npy',allow_pickle=True)[0]; PC=np.array(cu['PC']); foco(PC+[0,.5,1],e,13,.07,(1,.45,.16))
else:
    exec(open('/root/w/panio_.py').read()); e=nodo(0,.6,0); pi_=piel_('pc'); alta('lc_c',420000,pi_,e); alta('lc_h',260000,pi_,e); cu=np.load('/root/w/lcue.npy',allow_pickle=True)[0]; PC=np.array(cu['PC']); foco(PC+[0,1.6,0],e,11,.045,(1,.45,.16))
    esp=lambda q:[(-x,y,z) for x,y,z in q[::-1][1:]]
    T=[(22.0,19.2,109.6),(22.8,18.7,110.2),(24.2,17.0,109.8),(29.5,8,105),(25,-7,100.5),(12,-13,97.5),(0,-14.5,96.5)]
    A=[(19,20.5,86),(24,22,85),(29,18,85),(32,7,85),(27,-9,84),(13,-15,83),(0,-16,82.5)]
    M=[(14.5,19,46),(21.5,22,45),(29,18,45),(33,6,45),(28,-11,44),(14,-18,44),(0,-19,44)]
    B=[(10.5,20,.4),(19,24,.4),(29,21,.4),(35,7,.4),(30,-13,.4),(15,-22,.4),(0,-23,.4)]
    v,uv,f,n=panio([q+esp(q) for q in(T,A,M,B)],fino=26,plie=1.25,nplie=15,sem=2,crece=1.6)
    me=bpy.data.meshes.new('v'); me.from_pydata((v*U).tolist(),[],f.tolist()); me.polygons.foreach_set('use_smooth',[True]*len(f)); ul=me.uv_layers.new(name='UVMap'); li=np.empty(len(me.loops),'i4'); me.loops.foreach_get('vertex_index',li); ul.data.foreach_set('uv',uv[li].ravel()); me.materials.append(velo_mat()); o=bpy.data.objects.new('v',me); bpy.context.scene.collection.objects.link(o); o.parent=e; e.scale=(.94,)*3
caja((-5,-7.1,0),(5,-7,3.15),mat('plastered_wall_04',.4,(.86,.90,.88),.75),bis=0); ma=pasillo(vL=(-1.9,4.2),vR=(2.6,)); hoja(-1,-1.9,ma,0); hoja(1,2.6,ma,78); hoja(-1,4.2,ma,0)
at='t' in VV
luz('AREA',(0,3.9,3.05),(0,1.2,1),(12 if at and Q=='c' else 120 if Q=='a' else 170),(.72,.85,1),1.0); luz('AREA',(3.0,2.6,2.1),(0,2.2,1.1),(20 if at and Q=='c' else 130),(1,.70,.42),.7); linterna((-.45,-2.9,1.45),(0,.5,1.5),330 if Q=='a' else 240,56); luz('AREA',(.4,-1.0,3.05),(0,.5,1.4),18,(.75,.86,1),.6)
V=dict(f=((-.25,-3.6,1.42),(.02,.6,1.36),45,1000,1400),t=((.55,5.0,1.5),(0,.6,1.24),36,1000,1400),l=((-.85,-1.5,1.35),(.05,.6,1.42),58,1000,1400),r=((-.32,-.9,1.62),(0,.4,1.98 if Q=='a' else 2.12),34,1000,1400),j=((-.30,-4.7,1.45),(.08,0,1.15),38,1600,900))
if VV=='j': corredor(.80,-1.7,8)
if at and Q=='c': luz('SPOT',(0,-3.2,1.5),(0,.6,1.5),1500,(1,.80,.58),.04,60)
elif at: luz('AREA',(-.3,4.0,2.6),(0,.6,1.4),60,(.85,.9,1),.6)
p,o_,fo,W,H=V[VV]; camara(p,o_,fo,int(W*ES_),int(H*ES_)); saca(f'/tmp/i_{Q}_{VV}.jpg',MU_,exp=.3)
