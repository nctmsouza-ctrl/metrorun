# escultura por campos de distancia: cuerpos continuos, sin piezas pegadas
import sys; sys.path.insert(0,'/root/w'); from pz import *
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter, map_coordinates
V3=lambda *a:np.array(a,'f4')
class Campo:
    def __init__(s,mn,mx,h):
        s.mn=np.array(mn,'f4'); s.h=h; s.n=np.ceil((np.array(mx)-s.mn)/h).astype(int)+1; s.D=np.full(s.n,6.,'f4'); print('campo',s.n,flush=True)
    def bloque(s,lo,hi):
        a=np.clip(((np.array(lo)-s.mn)/s.h).astype(int),0,s.n-1); b=np.clip(((np.array(hi)-s.mn)/s.h).astype(int)+2,1,s.n)
        if (b<=a).any(): return None,None
        X=np.meshgrid(*[s.mn[i]+s.h*np.arange(a[i],b[i],dtype='f4') for i in range(3)],indexing='ij',sparse=True); return tuple(slice(a[i],b[i]) for i in range(3)),X
    def une(s,sl,d,k,resta=False):
        D=s.D[sl]
        if resta: h=np.clip(.5-.5*(D+d)/k,0,1); s.D[sl]=D*(1-h)-d*h+k*h*(1-h)
        else: h=np.clip(.5+.5*(D-d)/k,0,1); s.D[sl]=D*(1-h)+d*h-k*h*(1-h)
    def cap(s,a,b,ra,rb,k=1,resta=False):
        a=np.array(a,'f4');b=np.array(b,'f4');m=max(ra,rb)+k*1.5+1.5; sl,X=s.bloque(np.minimum(a,b)-m,np.maximum(a,b)+m)
        if sl is None: return
        v=b-a; L=max(float(v@v),1e-6); t=np.clip(((X[0]-a[0])*v[0]+(X[1]-a[1])*v[1]+(X[2]-a[2])*v[2])/L,0,1)
        d=np.sqrt((X[0]-a[0]-t*v[0])**2+(X[1]-a[1]-t*v[1])**2+(X[2]-a[2]-t*v[2])**2)-(ra+(rb-ra)*t); s.une(sl,d,k,resta)
    def eli(s,c,r,rot=(0,0,0),k=2,resta=False):
        c=np.array(c,'f4'); r=np.array(r,'f4'); m=r.max()+k*1.5+1.5; sl,X=s.bloque(c-m,c+m)
        if sl is None: return
        M=np.array(Euler([R(q) for q in rot]).to_matrix(),'f4'); P=[X[i]-c[i] for i in range(3)]; Q=[(P[0]*M[0,j]+P[1]*M[1,j]+P[2]*M[2,j])/r[j] for j in range(3)]
        n=np.sqrt(Q[0]**2+Q[1]**2+Q[2]**2); g=np.sqrt((Q[0]/r[0])**2+(Q[1]/r[1])**2+(Q[2]/r[2])**2)+1e-6; s.une(sl,n*(n-1)/g,k,resta)
    def linea(s,p,r,k=1,resta=False):
        p=np.array(p,'f4'); r=np.broadcast_to(np.array(r,'f4'),(len(p),)); m=r.max()+k*1.5+1.5; sl,X=s.bloque(p.min(0)-m,p.max(0)+m)
        if sl is None: return
        o=[a.start for a in sl]; T=np.full([a.stop-a.start for a in sl],9.,'f4')
        for i in range(len(p)-1):   # primero el trazo completo, así no se engorda en cada unión
            a,b=p[i],p[i+1]; q=max(r[i],r[i+1])+k*1.5+1.5; s2,Y=s.bloque(np.minimum(a,b)-q,np.maximum(a,b)+q)
            if s2 is None: continue
            v=b-a; L=max(float(v@v),1e-6); t=np.clip(((Y[0]-a[0])*v[0]+(Y[1]-a[1])*v[1]+(Y[2]-a[2])*v[2])/L,0,1)
            d=np.sqrt((Y[0]-a[0]-t*v[0])**2+(Y[1]-a[1]-t*v[1])**2+(Y[2]-a[2]-t*v[2])**2)-(r[i]+(r[i+1]-r[i])*t)
            z=tuple(slice(max(s2[j].start-o[j],0),s2[j].stop-o[j]) for j in range(3)); w=T[z]; c=tuple(slice(max(o[j]-s2[j].start,0),max(o[j]-s2[j].start,0)+w.shape[j]) for j in range(3)); T[z]=np.minimum(w,d[c])
        s.une(sl,T,k,resta)
    def fibras(s,p,r,n=7,g=.34,giro=1.2,k=.5,sem=0):
        """miembro hecho de tendones que giran alrededor del hueso"""
        p=suave(p); r=np.interp(np.linspace(0,1,len(p)),np.linspace(0,1,len(r)),r); s.linea(p,r*.74,k*2); rn=np.random.RandomState(sem)
        T=np.gradient(p,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; u=np.cross(T,[.3,.2,.93]); u/=np.linalg.norm(u,axis=1)[:,None]; w=np.cross(T,u)
        for q in range(n):
            f=q/n*6.283+rn.uniform(-.3,.3); a=f+giro*rn.uniform(.5,1.5)*np.linspace(0,1,len(p)); e=rn.uniform(.75,1.25)*(1+.25*np.sin(np.linspace(0,1,len(p))*rn.uniform(4,9)+f))
            s.linea(p+(u*np.cos(a)[:,None]+w*np.sin(a)[:,None])*(r*.72)[:,None],r*g*e,k)
    def malla(s,nom,tono,esc=1,dec=None,ruido=.35,uv=9):
        D=s.D; z=np.isfinite(D); v,f,_,_=marching_cubes(D,0.0); P=v*s.h+s.mn
        B1=gaussian_filter(D,2.2/s.h*.5); B2=gaussian_filter(D,6/s.h*.5); c1=map_coordinates(B1,v.T,order=1); c2=map_coordinates(B2,v.T,order=1)
        me=bpy.data.meshes.new(nom); me.vertices.add(len(P)); me.vertices.foreach_set('co',P.ravel()); me.loops.add(len(f)*3); me.loops.foreach_set('vertex_index',f[:,::-1].ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,len(f)*3,3)); me.polygons.foreach_set('loop_total',np.full(len(f),3)); me.update(); me.validate()
        N=np.empty(len(P)*3,'f4'); me.vertices.foreach_get('normal',N); N=N.reshape(-1,3)
        n1=ruido3(P*[.35,.35,.16]); n2=ruido3(P*.09+40); me.vertices.foreach_set('co',(P+N*(n1*ruido)[:,None]).ravel())
        col=tono(P,N,c1,c2,n1,n2); ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',np.c_[np.clip(col,0,1),np.ones(len(P))].astype('f4').ravel())
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); o=bpy.data.objects.new(nom,me); bpy.context.scene.collection.objects.link(o)
        if dec and len(f)>dec:
            m=o.modifiers.new('d','DECIMATE'); m.ratio=dec/len(f); bpy.context.view_layer.update(); m2=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=m2; me=m2; me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        cubouv(me,uv); me.materials.clear(); me.materials.append(piel()); o['q']=nom; print(nom,len(f),'->',len(me.polygons),flush=True); return o
def cubouv(me,e):
    u=me.uv_layers.new(name='UVMap'); n=len(me.loops); vi=np.empty(n,'i4'); me.loops.foreach_get('vertex_index',vi); P=np.empty(len(me.vertices)*3,'f4'); me.vertices.foreach_get('co',P); P=P.reshape(-1,3)[vi]
    k=np.empty(len(me.polygons)*3,'f4'); me.polygons.foreach_get('normal',k); k=np.repeat(np.abs(k.reshape(-1,3)),np.array([p.loop_total for p in me.polygons]),0); m=k.argmax(1)
    U=np.where((m==0)[:,None],P[:,[1,2]],np.where((m==1)[:,None],P[:,[0,2]],P[:,[0,1]]))/e; u.data.foreach_set('uv',U.astype('f4').ravel())
_g=np.random.RandomState(5).uniform(-1,1,(32,32,32)).astype('f4')
def ruido3(P,o=4):
    s=0;a=1
    for i in range(o): s=s+a*map_coordinates(_g,(np.asarray(P)*2**i+i*7.3).T,order=1,mode='grid-wrap'); a*=.55
    return s*.75
def suave(p,n=5):
    p=np.array(p,'f4'); q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
    for i in range(1,len(q)-2):
        for t in np.linspace(0,1,n,endpoint=False): a,b,c,d=q[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[p[-1]],'f4')
def mezcla(a,b,t): t=np.clip(t,0,1)[:,None]; return np.array(a)*(1-t)+np.array(b)*t
def tono_piel(claro=(.36,.315,.27),medio=(.125,.088,.082),hueco=(.010,.005,.006),puntas=None,crudo=None,hueso=None):
    """oscuro en los surcos, pálido en lo que sobresale; puntas/crudo/hueso: funciones P->0..1"""
    def f(P,N,c1,c2,n1,n2):
        r=lambda c:np.argsort(np.argsort(c))/len(c)
        t=.62*r(c1)+.38*r(c2)+n1*.16; t=np.clip((t-.22)/.62,0,1); c=mezcla(hueco,medio,t*2.1); c=c*(1-np.clip(t*1.9-.95,0,1)[:,None])+np.array(claro)*np.clip(t*1.9-.95,0,1)[:,None]
        fr=np.clip(n2*1.3-.05,0,1)[:,None]*.75; c=c*(1-fr)+c*np.array([.45,.66,.80])*fr; ro=np.clip(-n2*1.6-.2,0,1)[:,None]*.8; c=c*(1-ro)+c*np.array([1.05,.34,.28])*ro
        man=np.clip(ruido3(P*.22+90)*2.4-.7,0,1)[:,None]; c=c*(1-man*.72)
        c*=(.72+.28*np.clip(N[:,2]+.6,0,1))[:,None]
        for g,k in((crudo,(.24,.022,.014)),(hueso,(.30,.235,.15)),(puntas,(.016,.017,.024))):
            if g is not None: w=np.clip(g(P)+n1*.22,0,1)[:,None]; c=c*(1-w)+np.array(k)*(.35+1.0*t[:,None])*w
        return c
    f.hueso,f.crudo=hueso,crudo; return f
def piel():
    m=bpy.data.materials.get('piel')
    if m: return m
    m=mat('piel',(.4,.36,.33),.52); nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); c=nt.nodes.new('ShaderNodeVertexColor'); c.layer_name='Col'; nt.links.new(c.outputs[0],b.inputs['Base Color'])
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load('/root/w/tex/bw_nor_gl.jpg'); t.image.colorspace_settings.name='Non-Color'; q=nt.nodes.new('ShaderNodeNormalMap'); q.inputs['Strength'].default_value=.8; nt.links.new(t.outputs[0],q.inputs['Color']); nt.links.new(q.outputs[0],b.inputs['Normal']); return m
def mano(C,w,d,ab,L,r,sem=0,n=4,cae=.55,k=.5):
    """mano: w muñeca, d dirección, ab eje de apertura, L largo de dedo"""
    rn=np.random.RandomState(sem); w=np.array(w,'f4'); d=np.array(d,'f4')/np.linalg.norm(d); ab=np.array(ab,'f4')/np.linalg.norm(ab); dn=np.cross(d,ab); dn=dn if dn[2]<0 else -dn
    C.linea([w,w+d*L*.42],[r*1.15,r*1.5],k*2)
    for i in range(n+1):
        pul=i==n; f=(i-(n-1)/2)/max(n-1,1)*2; b=w+d*L*(.12 if pul else .42)+ab*(r*2.2 if pul else f*r*1.7); e=(d*(.55 if pul else 1)+ab*(.95 if pul else f*.42)); e/=np.linalg.norm(e); l=L*(.62 if pul else 1-.13*abs(f)+rn.uniform(-.05,.05))
        p=[b,b+e*l*.36-dn*l*.13,b+e*l*.68-dn*l*.02,b+e*l*.88+dn*l*cae*.28,b+e*l*.97+dn*l*cae*.58]; C.linea(p,[r*.72,r*.62,r*.5,r*.3,r*.05],k)
        for j in(1,2): C.eli(p[j],[r*.72]*3,k=k)
def pelo(raices,largo,r=.09,ma=None,q='pelo',sem=0,hacia=(0,0,-1),lac=.8,seg=9,grav=1,suelo=None):
    rn=np.random.RandomState(sem); V=[];F=[]
    for (b,d) in raices:
        b=np.array(b,'f4'); d=np.array(d,'f4'); d/=np.linalg.norm(d)+1e-6; L=largo*rn.uniform(.55,1.15); p=[b]; v=d.copy(); o=rn.normal(0,1,3)*lac*.16
        for i in range(seg): v=v*.62+np.array(hacia)*.38*grav+o*.35*math.sin(i*.9+o[0]*9); v/=np.linalg.norm(v); p.append(p[-1]+v*L/seg)
        if suelo is not None: p=[np.array([x[0],x[1],max(x[2],suelo)]) for x in p]
        v_,f=tubo(p,r*rn.uniform(.6,1.4),r*.12,lados=3); k=len(V); V+=v_; F+=[tuple(a+k for a in x) for x in f]
    return nuevo('pelo',V,F,ma or mat('pelo',(.012,.010,.012),.38),q=q)
def velo(filas,nom='velo',col=(.17,.145,.115),sem=1,roto=.35,fino=16):
    """tela que nace entera y termina en jirones: cada franja tiene su largo"""
    G=np.array([suave(f,fino) for f in filas]); G=np.array([suave(G[:,j],9) for j in range(G.shape[1])]).transpose(1,0,2); a,b,_=G.shape; J=np.arange(b); t=np.linspace(0,1,a); rn=np.random.RandomState(sem)
    n=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)); n/=np.linalg.norm(n,axis=2)[...,None]+1e-6
    x=J/b*len(filas[0])*3.1; pl=np.sin(x*2.1+sem)+.6*np.sin(x*4.7+sem*2)+.3*np.sin(x*9.1); N=ruido3(G.reshape(-1,3)*.16+sem*3).reshape(a,b); G=G+n*((pl[None]*.42+N*1.1)*(.12+t[:,None]*1.0))[...,None]
    L=1-roto*(.25+.75*np.clip(.5+ruido3(np.c_[x*1.1,x*0+sem,x*0])*.9+rn.uniform(-.16,.16,b//3+1)[J//3],0,1)); ra=ruido3(np.c_[x*3.7,x*0+sem+5,x*0]); H=ruido3(np.c_[np.tile(x*.9,a),np.repeat(t*5,b),np.full(a*b,sem*2.)]).reshape(a,b); F=[]
    for i in range(a-1):
        for j in range(b-1):
            if t[i]>L[j] or (t[i]>.42 and ra[j]>.42-.25*t[i]) or H[i,j]>1.02-.55*t[i]*roto*1.4: continue
            F.append((i*b+j,i*b+j+1,(i+1)*b+j+1,(i+1)*b+j))
    o=nuevo(nom,G.reshape(-1,3).tolist(),F,mat('velo',col,.7),q='velo'); me=o.data; ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); m=(N+pl[None]*.28).reshape(-1); T=np.repeat(t[:,None],b,1).reshape(-1)
    c=np.array(col)*np.clip(.75+.6*m[:,None],.12,2)*(1-.8*T[:,None]); ca.data.foreach_set('color',np.c_[np.clip(c,0,1),np.ones(len(c))].astype('f4').ravel()); cubouv(me,7); me.materials.clear(); me.materials.append(piel()); return o
def achica(k):
    for o in bpy.data.objects:
        if o.type=='LIGHT': o.location*=k; o.data.energy*=k*k
        elif o.type=='MESH': o.matrix_world=Matrix.Scale(k,4)@o.matrix_world
AMB=(1,.20,.02); ANA=(1,.26,.04)
def rostro(loc,esc,rot=(0,0,0),nom='cara'):
    """la cara humana del juego, estirada y con la piel de la bestia"""
    o=pieza(HP,loc,esc,rot=rot,ancla=(0,.95,10.4),deja=['cr2','man'],nom=nom); return o
def debil(p,r,nom,col=CAL,fu=9,en=9000):
    # saco de carne encendida: bulto irregular con venas oscuras
    brasa(p,r,col,1,en*.8,q=nom); o=bpy.context.object; me=o.data
    import bmesh; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=5,radius=r*1.12); bm.to_mesh(me); bm.free(); n=len(me.vertices); P=np.empty(n*3,'f4'); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); U=P/(r*1.12); s=np.array(p)*3.1
    a=ruido3(U*1.1+s); v=1-np.clip(np.abs(ruido3(U*1.7+s+9))*5.5,0,1); P=P*(1+a*.26+v*.05)[:,None]*[.92,.92,1.12]; me.vertices.foreach_set('co',P.astype('f4').ravel())
    t=np.clip(.62+a*.7,0,1)[:,None]; c=np.array((.55,.035,.008))*(1-t)+np.array((1,.30,.05) if col!=ROJ else (1,.10,.04))*t; c=c*(1-.88*v[:,None]); ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',np.c_[c,np.ones(n)].astype('f4').ravel()); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    m=mat('saco',(.1,.01,.0),.3,0,(1,1,1,1.6)); nt=m.node_tree; b=next(q for q in nt.nodes if q.type=='BSDF_PRINCIPLED')
    if not b.inputs['Emission Color'].is_linked: k=nt.nodes.new('ShaderNodeVertexColor'); k.layer_name='Col'; nt.links.new(k.outputs[0],b.inputs['Emission Color']); nt.links.new(k.outputs[0],b.inputs['Base Color'])
    me.materials.clear(); me.materials.append(m)
def estira(z0,z1,mas):
    f=lambda z:z+np.clip((z-z0)/(z1-z0),0,1)*mas
    for o in bpy.data.objects:
        if o.type=='LIGHT': o.location.z=float(f(o.location.z))
        elif o.type=='MESH':
            if o.matrix_world!=Matrix(): o.data.transform(o.matrix_world); o.matrix_world=Matrix()
            P=np.empty(len(o.data.vertices)*3,'f4'); o.data.vertices.foreach_get('co',P); P[2::3]=f(P[2::3]); o.data.vertices.foreach_set('co',P); o.data.update()
def suelta(raiz,largo,r,ma,q='pelo'): pass
