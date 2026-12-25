# taller de las bestias definitivas: anatomía humana real (MakeHuman, CC0) llevada a campos de distancia
from esc import *
import mh, json, time
from scipy.spatial import cKDTree
WJ=json.load(open('/root/mh/default_weights.mhw'))['weights']
def blanco(*L):
    V=mh.V.copy()
    for f,k in L:
        for l in open(f'/root/mh/{f}.target'):
            if l[0]!='#' and l.strip(): a=l.split(); V[int(a[0])]+=np.array([float(x) for x in a[1:4]])*k
    return V
def aBl(V): return np.c_[-V[:,0],V[:,2],V[:,1]]      # x>0 = derecha del que mira a +Y
BV=aBl(blanco(('caucasian-male-old',.75),('universal-male-old-maxmuscle-minweight',1)))
CARAS=mh.Q4[mh.G=='body']
def J(k): return BV[np.unique(mh.Q4[mh.G=='joint-'+k])].mean(0)
def densa(P,F,niv):
    """malla suavizada y muy fina: puntos y normales para medir distancia"""
    u,i=np.unique(F,return_inverse=True); F=i.reshape(-1,4); me=bpy.data.meshes.new('t'); me.from_pydata(P[u].tolist(),[],[list(dict.fromkeys(f)) for f in F.tolist()]); o=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(o)
    m=o.modifiers.new('s','SUBSURF'); m.levels=niv; m.render_levels=niv; bpy.context.view_layer.update(); q=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    n=len(q.vertices); A=np.empty(n*3,'f4'); N=np.empty(n*3,'f4'); q.vertices.foreach_get('co',A); q.vertices.foreach_get('normal',N); bpy.data.objects.remove(o); bpy.data.meshes.remove(q); bpy.data.meshes.remove(me); return A.reshape(-1,3),N.reshape(-1,3)
def Rax(e,a):
    e=np.array(e,'f8'); e/=np.linalg.norm(e); K=np.array([[0,-e[2],e[1]],[e[2],0,-e[0]],[-e[1],e[0],0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
# --- mano derecha en su marco: a = hacia los dedos, l = hacia el pulgar, n = dorso
_w=J('r-hand'); _a=J('r-finger-3-1')*.6+J('r-finger-4-1')*.4-_w; _a/=np.linalg.norm(_a); _l=J('r-finger-2-1')-J('r-finger-5-1'); _l-=_a*(_l@_a); _l/=np.linalg.norm(_l); _M=np.stack([_a,_l,np.cross(_a,_l)])
MV=(BV-_w)@_M.T; MJ={(d,f):(J(f'r-finger-{d}-{f}')-_w)@_M.T for d in range(1,6) for f in range(1,5)}
def _pm():
    n=len(BV); W=np.zeros((n,16))
    for k in WJ:
        if not k.endswith('.R'): continue
        b=0 if k.startswith(('wrist','metacarpal','lowerarm')) else (int(k[6])-1)*3+int(k[8]) if k.startswith('finger') else None
        if b is not None:
            for i,w in WJ[k]: W[i,b]+=w
    return W
MW=_pm()
def mano_real(dobla,abre,alarga=(1.5,1.5,1.5),grueso=.8,pulgar=(0,0,0),palma=(1,1,1),corte=.12,niv=3):
    """dobla[d][f]: grados que cierra cada falange · abre[d]: grados hacia el pulgar · devuelve puntos, normales y articulaciones en el marco (a,l,n); unidad: largo de palma = 1"""
    S=np.diag(palma); A={0:(S,np.zeros(3))}; JJ={}
    for d in range(1,6):
        R0,t0=A[0]; R_=np.eye(3)
        for f in range(1,4):
            h=MJ[d,f]; b=MJ[d,f+1]-h; b/=np.linalg.norm(b)
            pad=np.array([0,0,-1.]) if d>1 else np.array([.1,-.45,-1.]); e=np.cross(b,pad-b*(pad@b)); e/=np.linalg.norm(e)
            if f==1: R_=Rax((0,0,1),R(abre[d-1]))@(Rax((1,0,0),R(pulgar[0]))@Rax((0,1,0),R(pulgar[1])) if d==1 else np.eye(3))
            R_=R_@Rax(e,R(dobla[d-1][f-1])); al=alarga[f-1] if d>1 else (alarga[f-1]-1)*.6+1; E=np.eye(3)*grueso+(al-grueso)*np.outer(b,b)
            Pp,tp=(R0,t0) if f==1 else A[(d-1)*3+f-1]; H=Pp@h+tp; M=R_@E; A[(d-1)*3+f]=(M,H-M@h); JJ[d,f]=H
        M,t=A[(d-1)*3+3]; JJ[d,4]=M@MJ[d,4]+t
    P=np.zeros_like(MV); s=MW.sum(1); ok=s>.5
    for b,(M,t) in A.items(): P+=MW[:,b,None]*(MV@M.T+t)
    P[ok]/=s[ok,None]; k=(MV[:,0]>-corte-.12)&ok; F=CARAS[k[CARAS].all(1)]; u=1/np.linalg.norm(MJ[3,1]); p,n=densa(P*u,F,niv); return p,n,{q:v*u for q,v in JJ.items()},corte*u
class Escultura(Campo):
    def afuera(s,D,ax,t,plano):
        """corrige el signo lejos de la piel: se inunda desde el borde y lo que el agua alcanza es afuera. Evita cuernos y tajos donde los labios se pliegan"""
        from scipy.ndimage import label,binary_dilation
        e=max(1,int(round(.19/s.h))); g=[a[::e] for a in ax]; G=np.stack(np.meshgrid(*g,indexing='ij'),-1).reshape(-1,3).astype('f4'); u=t.query(G,workers=4)[0].reshape([len(a) for a in g]); pl=((np.asarray(plano[0])-G)@np.asarray(plano[1])).reshape(u.shape); w=e*s.h*1.25
        L,_=label((u>w)&(pl<0)); b=set(np.unique(np.r_[L[0].ravel(),L[-1].ravel(),L[:,0].ravel(),L[:,-1].ravel(),L[:,:,-1].ravel()]))-{0}; fu=np.isin(L,list(b)); de=(u>w)&(pl<0)&~fu; fu=binary_dilation(fu,iterations=3,mask=(u>w)&(pl<4*w)&~de)
        ix=np.ix_(*[np.clip(np.round(np.arange(len(a))/e).astype(int),0,len(c)-1) for a,c in zip(ax,g)]); F=fu[ix]; I=de[ix]; U=u[ix].astype('f4'); pf=(np.asarray(plano[0])[0]-ax[0])[:,None,None]*plano[1][0]+(np.asarray(plano[0])[1]-ax[1])[None,:,None]*plano[1][1]+(np.asarray(plano[0])[2]-ax[2])[None,None,:]*plano[1][2]
        s.mal=(int(((D<0)&F).sum()),int(((D>0)&I).sum())); D=np.where(F&(D<0),U,D); D=np.where(I&(D>0)&(pf<0),np.maximum(-U,pf),D); return D.astype('f4')
    def nube(s,P,N,k=.6,plano=None,resta=False,borde=2.,suaviza=0):
        """une una malla cerrada dada por puntos y normales. plano=(punto,dirección): se corta ahí"""
        t=cKDTree(P); sl,X=s.bloque(P.min(0)-borde,P.max(0)+borde); sh=[a.stop-a.start for a in sl]; e=4
        ral=t.query(P,k=5,workers=4)[0][:,4]*1.6   # donde la malla viene rala (ceja) se confía en el plano, no en la distancia: si no, quedan costras
        def firma(G,k):
            d,i=t.query(G,k=k,workers=4)
            if k==1: d=d[:,None]; i=i[:,None]
            q=((G[:,None]-P[i])*N[i]).sum(2); w=1/(d+1e-3)**2; m=(q*w).sum(1); return np.where(d[:,0]<np.maximum(s.h*1.2,ral[i[:,0]]),m/w.sum(1),np.where(m>0,d[:,0],-d[:,0])).astype('f4')
        # primero una grilla gruesa y solo cerca de la piel la fina
        ax=[X[i].ravel() for i in range(3)]; gx=[np.r_[a[0]:a[-1]+e*s.h:e*s.h].astype('f4') for a in ax]; Gg=np.stack(np.meshgrid(*gx,indexing='ij'),-1); Dg=firma(Gg.reshape(-1,3),1).reshape(Gg.shape[:3])
        from scipy.ndimage import map_coordinates as mc
        D=mc(Dg,np.meshgrid(*[(a-a[0])/(e*s.h) for a in ax],indexing='ij'),order=1,mode='nearest',output='f4'); cd_=np.meshgrid(*[(a-a[0])/(e*s.h) for a in ax],indexing='ij'); z=np.nonzero((np.abs(D)<s.h*5)|(mc(np.abs(Dg),cd_,order=1,mode='nearest',output='f4')<s.h*8)); G_=np.stack([ax[i][z[i]] for i in range(3)],1); D[z]=firma(G_,3)
        G=np.stack(np.broadcast_arrays(*X),-1).reshape(-1,3) if plano is not None else None; D=D.reshape(-1)
        if plano is not None: D=np.maximum(D,(np.asarray(plano[0])-G)@np.asarray(plano[1]))
        D=D.reshape(sh).astype('f4')
        if borde==1. and plano is not None:   # nada fuera de la envolvente de la cabeza: el cuello abierto dejaba alas
            from scipy.spatial import ConvexHull
            H=ConvexHull(P[::9]).equations; z=np.nonzero(D<0); Gz=np.stack([ax[i][z[i]] for i in range(3)],1); m=np.full(len(Gz),-9.,'f4')
            for a in range(0,len(Gz),200000): m[a:a+200000]=(Gz[a:a+200000]@H[:,:3].T.astype('f4')+H[:,3].astype('f4')).max(1)
            D[z]=np.maximum(D[z],m-.16)
        if suaviza: D=gaussian_filter(D,suaviza)
        s.une(sl,D,k,resta)
    def musc(s,a,b,r,panza=.4,sal=(0,0,0),k=.8,plano=1,hebras=5,sem=0):
        """vientre muscular: nace fino, se hincha y termina en tendón; hebras: surcos a lo largo"""
        a=np.array(a,'f4');b=np.array(b,'f4');t=np.linspace(0,1,27); c=a+(b-a)*t[:,None]+np.array(sal)*(np.sin(t*np.pi)[:,None]); f=np.where(t<panza,np.sin(t/panza*np.pi/2),np.cos((t-panza)/(1-panza)*np.pi/2))**1.15; rr=r*(.16+.84*f)
        T=(b-a)/np.linalg.norm(b-a); u=np.cross(T,[.31,.2,.92]); u/=np.linalg.norm(u); w=np.cross(T,u); rn=np.random.RandomState(sem)
        s.linea(c,rr*.8,k)
        for q in range(hebras): g=q/hebras*6.283+rn.uniform(-.3,.3)+.5*t; s.linea(c+(u*np.cos(g)[:,None]+w*np.sin(g)[:,None])*(rr*.55)[:,None],rr*rn.uniform(.42,.5),k*.55)
def mano_en(C,w,ad,arriba,lado,esc,forma,k=.8):
    """clava la mano en la muñeca w. ad: hacia dónde van los dedos · lado: +1 derecha, -1 izquierda (espejo real, el pulgar siempre hacia adentro)"""
    p,n,JJ,c=forma; a=np.array(ad,'f8'); a/=np.linalg.norm(a); u=np.array(arriba,'f8'); u-=a*(u@a); u/=np.linalg.norm(u); l=np.cross(u,a)*lado; M=np.stack([a,l,u]); w=np.array(w)
    C.nube(p*esc@M+w,n@M,k,(w-a*c*esc*.7,a)); return {q:v*esc@M+w for q,v in JJ.items()}
# --- cabeza
CB=(BV-J('head'))      # origen: base del cráneo
CW=np.zeros(len(BV)); 
for i,w in WJ['jaw']: CW[i]=w
CK=np.zeros(len(BV))
for k in('head','jaw','neck03','neck02'):
    for i,w in WJ[k]: CK[i]+=w
for k in WJ:
    if k.startswith(('oris','levator','orbicularis','risorius','temporalis','tongue','special','eye','oculi')):
        for i,w in WJ[k]: CK[i]+=w
def _boca():
    # línea de la boca: borde entre labio de arriba y de abajo
    f=CB[(CK>.4)&(np.abs(CB[:,0])<.05)&(CB[:,1]>1.1)]; return f
BOC=None
def cabeza_real(abre=20,deforma=None,niv=3,baja=0,linea=None,niveles=None,yo=0.,pesos=None):
    """cabeza humana con la mandíbula abierta 'abre' grados y luego deformada por deforma(P)"""
    P=CB.copy(); h=np.array((0,.30,-.18)); zl=linea; W=np.zeros(len(P))
    x,y,z=np.abs(P[:,0]),P[:,1]+yo,P[:,2]; lab=np.clip((y-.95)/.12,0,1)*np.clip((.42-x)/.12,0,1)     # 1 en los labios: corte seco; 0 en la mejilla: piel que se estira
    lin=zl+(h[2]-zl)*np.clip((1.15-y)/(1.15-h[1]),0,1); an=.012+(1-lab)*.42; W=np.clip((lin-z)/an+.5*(1-lab)+.0,0,1); W=W*W*(3-2*W); W*=np.clip((P[:,1]-h[1]+.25)/.45,0,1)
    gv=lambda g:np.unique(mh.Q4[mh.G==g]); W[gv('helper-lower-teeth')]=1; W[gv('helper-tongue')]=1; W[gv('helper-upper-teeth')]=0
    if pesos is not None: W=pesos.copy()
    global CABW; CABW=W.copy()
    M=Rax((1,0,0),-R(abre)); q=(P-h)@M.T+h+np.array((0,0,-baja)); W=W[:,None]; P=P*(1-W)+q*W
    if deforma: P=deforma(P)
    global CABP; CABP=(P,W[:,0])
    F=CARAS[(CK[CARAS]>.4).all(1)]; p,n=densa(P,F,niv); return p,n,[densa(P,mh.Q4[mh.G==g],3) for g in('helper-upper-teeth','helper-lower-teeth','helper-tongue')]
import fast_simplification as fs
from multiprocessing.pool import ThreadPool
def asta(L,ma=1.45):
    """máscara de púas, uñas y dientes: L = [(puntos,radios)]"""
    Q=[];Z_=[]
    for q,r in L:
        q=np.asarray(q,'f8'); r=np.broadcast_to(np.asarray(r,'f8'),(len(q),)); t=np.linspace(0,len(q)-1,max(24,len(q)*4)); Q.append(np.stack([np.interp(t,np.arange(len(q)),q[:,k]) for k in range(3)],1)); Z_.append(np.interp(t,np.arange(len(q)),r))
    T=cKDTree(np.vstack(Q)); Z_=np.concatenate(Z_)
    def f(P): d,i=T.query(P,workers=4); return np.clip((Z_[i]*ma+.10-d)/.12,0,1)
    return f
def saca(C,tono,nom,ruido=.2,fr=.35,cuerno=None):
    """malla alta: posiciones, normales del campo, color y caras; se guarda para hornear"""
    D=C.D; t=time.time(); bo=[('x-',D[0]),('x+',D[-1]),('y-',D[:,0]),('y+',D[:,-1]),('z-',D[:,:,0]),('z+',D[:,:,-1])]; [print('CORTADO en el borde',nom,q) for q,A in bo if A.min()<0]
    v,f,_,_=marching_cubes(D,0.0); f=f[:,::-1]; P=(v*C.h+C.mn).astype('f4')
    with ThreadPool(3) as p: B1,B2=p.map(lambda s:gaussian_filter(D,s,truncate=2.5),(.55/C.h,1.7/C.h))
    m=lambda A:map_coordinates(A,v.T,order=1); c1,c2=m(B1),m(B2); g=[]
    for i in range(3): e=np.zeros(3); e[i]=.8; g.append(map_coordinates(D,(v+e).T,order=1)-map_coordinates(D,(v-e).T,order=1))
    N=np.stack(g,1); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    P0_=P; ma=lambda k:np.clip(getattr(tono,k)(P0_)+0*P0_[:,0],0,1) if getattr(tono,k,None) else np.zeros(len(P0_)); n1=ruido3(P*fr); n2=ruido3(P*.11+40); P=P+N*(n1*ruido)[:,None]; col=np.clip(tono(P,N,c1,c2,n1,n2),0,1).astype('f4')
    # sombra propia: cuánto campo libre hay hacia afuera
    oc=np.zeros(len(P),'f4'); wt=0
    for d in(.6,1.3,2.6,5.0): q=((P+N*d-C.mn)/C.h).T; oc+=np.clip(1-map_coordinates(D,q,order=1,mode='nearest')/d,0,1.3)*(w:=1/d**.35); wt+=w
    ao=np.clip(1-oc/wt*.95,.04,1)
    np.savez(f'/root/w/alta_{nom}.npz',ao=ao.astype('f4'),Mb=np.maximum(ma('hueso'),cuerno(P0_) if cuerno else 0).astype('f4'),Mr=ma('crudo').astype('f4'),P=P.astype('f4'),N=N.astype('f4'),C=col,F=f[:,::-1].astype('i4')); print(nom,len(f),'alta',round(time.time()-t),'s',flush=True); return P,N,col,f
def ve_malla(nom,P,N,col,F,tri):
    v,f=fs.simplify(P.astype('f4'),F.astype('i4'),target_count=tri) if len(F)>tri else (P,F); _,i=cKDTree(P).query(v,workers=4); me=bpy.data.meshes.new(nom); me.from_pydata(v.tolist(),[],f.tolist()); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',np.c_[col[i],np.ones(len(v))].astype('f4').ravel()); cubouv(me,7); me.materials.append(piel()); o=bpy.data.objects.new(nom,me); bpy.context.scene.collection.objects.link(o); return o
def planta(dob,abre,al,gr,pul,esc,ad,wz,piso=.32,palma=(1,1,1)):
    """busca cuánto dobla cada dedo en la base para que la yema justo toque el suelo"""
    a=np.array(ad,'f8'); a/=np.linalg.norm(a); u=np.array([0,0,1.]); u-=a*(u@a); u/=np.linalg.norm(u); l=np.cross(u,a); M=np.stack([a,l,u]); dob=[list(d) for d in dob]; pul=list(pul)
    def z(d,x):
        q=[list(e) for e in dob]; q[d-1][0]=x; JJ=mano_real(q,abre,al,gr,pul,palma,niv=0)[2]; return min((JJ[d,4]*esc@M)[2],(JJ[d,3]*esc@M)[2])+wz-piso
    for d in range(1,6):
        lo,hi=-75,75
        for _ in range(9):
            m=(lo+hi)/2
            if z(d,m)>0: lo=m
            else: hi=m
        dob[d-1][0]=(lo+hi)/2
    print('dedos',[round(d[0]) for d in dob],[round(z(i+1,dob[i][0]),2) for i in range(5)]); return mano_real(dob,abre,al,gr,pul,palma)
