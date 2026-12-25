# de la escultura al modelo de juego: malla liviana, atlas, mapas horneados, pesos y archivo .glb
import numpy as np, ctypes, json, struct, io, time, xatlas, fast_simplification as fs, scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates, distance_transform_edt
from multiprocessing.pool import ThreadPool
from PIL import Image
Rs=ctypes.CDLL('/root/w/r.so'); Image.MAX_IMAGE_PIXELS=None
_g=np.random.RandomState(11).uniform(-1,1,(48,48,48)).astype('f4')
def rui(P):
    P=np.asarray(P); i=np.floor(P); f=P-i; return map_coordinates(_g,(i+f*f*(3-2*f)).T,order=1,mode='grid-wrap')
def une3(v): return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def alta(n): z=np.load(f'/root/w/alta_{n}.npz'); return {k:z[k] for k in z}
def curva(A):
    """curvatura de la escultura: >0 filo o lomo, <0 surco. dos tamaños"""
    P,N,F=A['P'],A['N'],A['F']; n=len(P); E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); d=P[E[:,1]]-P[E[:,0]]; k=((N[E[:,1]]-N[E[:,0]])*d).sum(1)/((d*d).sum(1)+1e-6); g=np.bincount(E.ravel(),minlength=n)+1e-6; m=lambda q:(np.bincount(E[:,0],q,n)+np.bincount(E[:,1],q,n))/g; c=m(k); r=[]
    for v in(4,22):
        while v: c=c*.4+.6*m((c[E[:,0]]+c[E[:,1]])*.5); v-=1
        r.append(c.astype('f4'))
    return r
def fisura(P):
    """grieta de hueso: quebrada, abre y cierra a lo largo"""
    q=P+np.stack([rui(P*.5+9),rui(P*.5+21),rui(P*.5+33)],1)*.7+np.stack([rui(P*2.6+1),rui(P*2.6+13),rui(P*2.6+27)],1)*.26; an=11+16*np.clip(rui(P*.8+77)*1.6+.5,0,1); return np.clip(1-np.abs(rui(q*.36+3)+.5*rui(q*.83+10))*an,0,1)*np.clip(rui(P*.19+8)*3.2-.15,0,1)
def grieta(P,a,s,b=9.): return np.clip(1-np.abs(rui(P*a+s)+.45*rui(P*a*2.3+s+7))*b,0,1)   # línea fina que serpentea
def baja(A,tri):
    v,f=fs.simplify(A['P'],A['F'],target_count=tri); 
    e1=v[f[:,1]]-v[f[:,0]]; e2=v[f[:,2]]-v[f[:,0]]; ok=np.linalg.norm(np.cross(e1,e2),axis=1)>1e-7; return v.astype('f4'),f[ok].astype('u4')
def pesos(v,f,duro,rad,vueltas=1.):
    """reparto por calor: cada vértice parte pegado a un hueso y se difunde por la piel (nunca por el aire) según el grosor del miembro"""
    n=len(v); E=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); E=np.unique(np.sort(E,1),axis=0); l=np.linalg.norm(v[E[:,0]]-v[E[:,1]],axis=1); k=((rad[E].mean(1)*.55*vueltas)**2)/(l**2+1e-5)*.5
    L=sp.coo_matrix((np.r_[-k,-k],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsc(); d=-np.asarray(L.sum(1)).ravel(); S=splu((sp.diags(1+d)+L).tocsc()); W=S.solve(np.asarray(duro,'f8')); return np.clip(W,0,None)
def cuatro(W):
    j=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,j,1); w[w<.004]=0; w/=w.sum(1,keepdims=True); return j.astype('u2'),w.astype('f4')
def abre(v,f,res):
    a=xatlas.Atlas(); a.add_mesh(v,f); c=xatlas.ChartOptions(); c.max_iterations=1; c.max_cost=3.; p=xatlas.PackOptions(); p.resolution=res; p.padding=4; p.bilinear=True; p.create_image=False; a.generate(c,p); m,i,uv=a[0]; print('atlas',a.width,a.height,'islas',a.chart_count,'uso',round(a.utilization,2),flush=True); return m,i.astype('i4'),uv.astype('f4')
def normales(v,f):
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); N=np.zeros_like(v)
    for k in range(3): 
        for i in range(3): N[:,i]+=np.bincount(f[:,k],n[:,i],len(v))
    return une3(N)
def grano(P,h,fino,M=None):
    """relieve de cerca (m): cuero cuarteado, arrugas largas y poros. devuelve altura; se deriva por diferencias"""
    w=P+np.stack([rui(P*.5+9),rui(P*.5+21),rui(P*.5+33)],1)*.8
    a=1-np.abs(rui(w*[1.3,1.3,.55]))*2.4; b=1-np.abs(rui(w*[3.1,3.1,1.7]+5))*2.2; c=rui(P*6.5+3); s=h*(.55*a+.33*b*np.clip(.5+a*.5,0,1)+.14*c*fino)
    if M is None: return s
    hu,cr=M; o=h*(-1.7*fisura(P)-.7*grieta(P,1.5,71,10)*np.clip(rui(P*.4+4)*2+.3,0,1)+.22*rui(P*[4.5,4.5,1.6]+2)+.35*rui(P*1.1+6)); k=h*(.7*(1-np.abs(rui(w*[.55,2.6,2.6]+15))*2.4)+.35*rui(P*4+8)); return s*(1-hu)*(1-cr)+o*hu+k*cr*(1-hu)
def hornea(A,v,f,uv,N,S,rel=.06,fino=1,piel=None,tajo=4):
    """A: escultura alta · rel: altura del grano en metros · piel(P,c,ao,n)->color,aspereza"""
    t0=time.time(); id=np.empty((S,S),'i4'); bc=np.empty((S,S,2),'f4'); fp=lambda a,t:a.ctypes.data_as(ctypes.POINTER(t)); uv=np.ascontiguousarray(uv,'f4'); f=np.ascontiguousarray(f,'i4')
    Rs.raster(len(f),fp(uv,ctypes.c_float),fp(f,ctypes.c_int),S,fp(id,ctypes.c_int),fp(bc,ctypes.c_float)); m=id>=0; T=id[m]; b=bc[m]; b=np.c_[1-b.sum(1),b]; F=f[T]
    col=np.zeros((S,S,3),'u1'); nor=np.full((S,S,3),(128,128,255),'u1'); orm=np.full((S,S,3),(255,190,0),'u1'); kd=cKDTree(A['P'],balanced_tree=False,compact_nodes=False); K1,K2=curva(A); X=np.stack([A['Mb'],A['Mr'],K1,K2],1); out=[]
    e1=v[f[:,1]]-v[f[:,0]]; e2=v[f[:,2]]-v[f[:,0]]; s1=uv[f[:,1]]-uv[f[:,0]]; s2=uv[f[:,2]]-uv[f[:,0]]
    def trozo(r):
        a,z=r; F_=F[a:z]; b_=b[a:z,:,None]; P=(v[F_]*b_).sum(1); n=une3((N[F_]*b_).sum(1)); d,i=kd.query(P,k=3); w=1/(d+.03); w/=w.sum(1,keepdims=True); w=w[:,:,None]
        bad=(A['N'][i]*n[:,None]).sum(2,keepdims=True)<-.2; w=np.where(bad,w*.02,w); w/=w.sum(1,keepdims=True)
        hN=une3((A['N'][i]*w).sum(1)); hP=(A['P'][i]*w).sum(1); c=(A['C'][i]*w).sum(1); ao=(A['ao'][i]*w[:,:,0]).sum(1); q=hP+hN*((P-hP)*hN).sum(1)[:,None]
        x=(X[i]*w).sum(1); M=(x[:,0],x[:,1]*(1-x[:,0])); e=.035; g0=grano(q,rel,fino,M); G=np.stack([(grano(q+np.eye(3)[k]*e,rel,fino,M)-g0)/e for k in range(3)],1); G-=hN*(G*hN).sum(1)[:,None]; hn=une3(hN-G)
        t=T[a:z]; q0,q1,u0,u1=e1[t],e2[t],s1[t],s2[t]; q1p=np.cross(q1,n); q0p=np.cross(n,q0); Tn=q1p*u0[:,:1]+q0p*u1[:,:1]; Bn=q1p*u0[:,1:]+q0p*u1[:,1:]; # igual que three.js sin tangentes
        de=np.sqrt(np.maximum((Tn**2).sum(1),(Bn**2).sum(1)))[:,None]+1e-12; Tn/=de; Bn/=de
        s=np.stack([(hn*Tn).sum(1)/np.maximum((Tn*Tn).sum(1),1e-3),-(hn*Bn).sum(1)/np.maximum((Bn*Bn).sum(1),1e-3),np.maximum((hn*n).sum(1),.05)],1); s=une3(s)
        cr=np.clip(g0/rel,-1,1); c2,ru,mk=piel(q,c,ao,hn,cr,*M,x[:,2],x[:,3]); return a,z,s,c2,ao,ru,mk
    n=len(T); L=[(i,min(i+400000,n)) for i in range(0,n,400000)]; R=[None]*3; cs=np.empty((n,3),'u1'); ns=np.empty((n,3),'u1'); os=np.empty((n,3),'u1')
    with ThreadPool(tajo) as p:
        for a,z,s,c2,ao,ru,mk in p.imap_unordered(trozo,L):
            ns[a:z]=np.round((s*.5+.5)*255); c2=np.clip(c2,0,1); cs[a:z]=np.round(np.where(c2<.0031308,c2*12.92,1.055*np.maximum(c2,1e-5)**(1/2.4)-.055)*255); os[a:z,0]=ao*255; os[a:z,1]=np.clip(ru,.1,1)*255; os[a:z,2]=np.clip(mk,0,1)*255
    col[m]=cs; nor[m]=ns; orm[m]=os; j=distance_transform_edt(~m,return_distances=False,return_indices=True); col=col[tuple(j)]; nor=nor[tuple(j)]; orm=orm[tuple(j)]; print('horneado',S,n,'texeles',round(time.time()-t0),'s',flush=True); return col,nor,orm
class GLB:
    def __init__(s): s.b=bytearray(); s.v=[]; s.a=[]; s.j=dict(asset=dict(version='2.0',generator='Metrorunners bestias'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],materials=[],textures=[],images=[],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=10497,wrapT=10497)],skins=[],accessors=s.a,bufferViews=s.v,buffers=[])
    def vista(s,d,tg=None,paso=0):
        while len(s.b)%4: s.b.append(0)
        x=dict(buffer=0,byteOffset=len(s.b),byteLength=len(d)); 
        if tg: x['target']=tg
        if paso: x['byteStride']=paso
        s.b+=d; s.v.append(x); return len(s.v)-1
    def acc(s,A,tipo,tg=None,mm=False,norm=False,paso=0):
        A=np.ascontiguousarray(A); x=dict(bufferView=s.vista(A.tobytes(),tg,paso),componentType={'f4':5126,'u2':5123,'u4':5125,'u1':5121,'i2':5122}[A.dtype.str[1:]],count=len(A),type=tipo)
        if mm: x['min']=[float(a) for a in A.min(0)]; x['max']=[float(a) for a in A.max(0)]
        if norm: x['normalized']=True
        s.a.append(x); return len(s.a)-1
    def tex(s,I,cal=90,fmt='webp',modo='RGB'):
        o=io.BytesIO(); Image.fromarray(I,modo).save(o,'WEBP',quality=cal,method=4); s.j['images'].append(dict(bufferView=s.vista(o.getvalue()),mimeType='image/webp')); s.j['textures'].append(dict(sampler=0,source=len(s.j['images'])-1,extensions=dict(EXT_texture_webp=dict(source=len(s.j['images'])-1)))); s.j['extensionsUsed']=['EXT_texture_webp','KHR_mesh_quantization']; s.j['extensionsRequired']=['KHR_mesh_quantization']; return len(s.j['textures'])-1
    def mat(s,**k): s.j['materials'].append(k); return len(s.j['materials'])-1
    def esqueleto(s,H):
        """H: lista (nombre, padre, posición) en metros, ejes de Blender; se pasa a y arriba, frente -z"""
        s.H=H; s.ix={h[0]:i for i,h in enumerate(H)}; pos=np.array([aY(np.array(h[2],'f4')) for h in H]); s.j['nodes']=[]
        for i,(n,p,_) in enumerate(H): s.j['nodes'].append(dict(name=n,translation=[float(a) for a in pos[i]-(pos[s.ix[p]] if p else 0)]))
        for i,(n,p,_) in enumerate(H):
            if p: s.j['nodes'][s.ix[p]].setdefault('children',[]).append(i)
        M=np.tile(np.eye(4,dtype='f4'),(len(H),1,1)); M[:,3,:3]=-pos; s.j['skins'].append(dict(joints=list(range(len(H))),inverseBindMatrices=s.acc(M.reshape(-1,16),'MAT4'),skeleton=0)); s.j['scenes'][0]['nodes']=[0]
    def malla(s,nom,v,N,uv,f,j,w,mat,col=None):
        at=dict(POSITION=s.acc(aY(v).astype('f4'),'VEC3',34962,True),NORMAL=s.acc(np.c_[np.round(np.clip(une3(aY(N)),-1,1)*32767),np.zeros(len(N))].astype('i2')[:,:4],'VEC3',34962,norm=True,paso=8),TEXCOORD_0=s.acc(np.round(uv.clip(0,1)*65535).astype('u2'),'VEC2',34962,norm=True) if uv.min()>-1e-4 and uv.max()<1.0001 else s.acc(uv.astype('f4'),'VEC2',34962),JOINTS_0=s.acc(j.astype('u2'),'VEC4',34962),WEIGHTS_0=s.acc(u16(w),'VEC4',34962,norm=True))
        if col is not None: at['COLOR_0']=s.acc(col.astype('f4'),'VEC3' if col.shape[1]==3 else 'VEC4',34962)
        s.j['meshes'].append(dict(name=nom,primitives=[dict(attributes=at,indices=s.acc(f.astype('u4').ravel(),'SCALAR',34963),material=mat)])); s.j['nodes'].append(dict(name=nom,mesh=len(s.j['meshes'])-1,skin=0)); s.j['scenes'][0]['nodes'].append(len(s.j['nodes'])-1); print('malla',nom,len(f),'tri',flush=True)
    def guarda(s,r):
        while len(s.b)%4: s.b.append(0)
        s.j['buffers']=[dict(byteLength=len(s.b))]; d=json.dumps(s.j,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(s.b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(s.b),b'BIN\0')+s.b); print(r,round((28+len(d)+len(s.b))/1e6,1),'MB',flush=True)
def u16(w): q=np.round(w/w.sum(1,keepdims=True)*65535).astype('i8'); q[np.arange(len(q)),q.argmax(1)]+=65535-q.sum(1); return q.astype('u2')
def aY(P): P=np.asarray(P); return np.stack([P[...,0],P[...,2],-P[...,1]],-1)
