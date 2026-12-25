# piel o tela suelta en una lámina continua con pliegues (la usan El Ahogado y El Sudario)
from chico import *; from scipy.spatial import cKDTree as KD
un=lambda v:np.asarray(v,'f8')/np.linalg.norm(v); A3=lambda *x:np.array(x,'f8'); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,'f8')-a)/(b-a),0,1))
def pega_(C,P,h=0.,sua=1.0):   # lleva una línea a la piel que ya está esculpida
    P=np.array(P,'f8'); m=lambda Q:map_coordinates(C.D,((Q-C.mn)/C.h).T,order=1,mode='nearest')
    for _ in range(7): d=m(P); G_=np.stack([m(P+e)-m(P-e) for e in np.eye(3)*.5],1); G_/=np.linalg.norm(G_,axis=1)[:,None]+1e-6; P=P-G_*np.clip(d-h,-1.2,1.2)[:,None]
    return gaussian_filter(P,(sua,0),mode='nearest') if sua else P

def manto(C,G,r=.32,pl=(9,.9),pf=(31,.22),roto=.25,k=.45,sem=0,largo=1.,cerrado=False,sobre=None,tope=-1e9,vario=0.,paso=.26,hem=(7,19),ancla=.12,cae=1.,agujas=1.3):
    """piel suelta en una lámina continua: G[fila de arriba abajo][columna] son sus puntos; pliegues que nacen arriba y se abren al caer, ruedo rasgado. sobre: campo sobre el que se pega como tela mojada"""
    G=np.array(G,'f8'); q=np.random.RandomState(sem); 
    if cerrado: G=np.concatenate([G,G[:,:1]],1)
    a,b=G.shape[:2]; an=np.linalg.norm(np.diff(G,axis=1),axis=2).sum(1).max(); al=np.linalg.norm(np.diff(G,axis=0),axis=2).sum(0).max(); nu,nv=int(an/paso)+2,int(al/paso)+2
    from scipy.interpolate import CubicSpline
    u=np.linspace(0,1,nu); v=np.linspace(0,1,nv); P=CubicSpline(np.linspace(0,1,b),G,axis=1,bc_type='periodic' if cerrado else 'natural')(u); P=CubicSpline(np.linspace(0,1,a),P,axis=0,bc_type='natural')(v)   # (nv,nu,3)
    def onda(n,s,am=1.):   # ruido a lo ancho, que calza si es cerrado
        x=np.arange(n+1)/n; y=np.random.RandomState(s).normal(0,am,n+1); y[-1]=y[0] if cerrado else y[-1]; return np.interp(u,x,gaussian_filter(y,.6,mode='wrap' if cerrado else 'nearest'))
    N=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)); N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9; V_,U_=np.meshgrid(v,u,indexing='ij')
    f1=2*np.pi*(pl[0]*U_)+onda(pl[0],sem+1,1.1)[None]+.8*np.sin(V_*3+sem); f2=2*np.pi*pf[0]*U_+onda(pf[0],sem+2,1.3)[None]+1.4*np.sin(V_*5+U_*9)
    s1=np.sin(f1); w=np.sign(s1)*np.abs(s1)**.75*pl[1]*(1+.5*onda(5,sem+3))[None]*np.clip(V_/.55,0,1)**.8+(1-np.abs(np.sin(f2*.5)))**1.4*pf[1]*np.clip(V_*4+.25,0,1)*(1.1-.5*V_)
    w=w*np.clip(V_/max(ancla,1e-3),0,1)*(1 if cerrado else np.clip(np.minimum(U_,1-U_)/.09,0,1))*(1+vario*onda(9,sem+9))[None]; P=P+N*w[...,None]
    if sobre is not None:   # cae encima de lo que hay debajo y se le pega: nunca pasa por abajo
        A_=sobre.D<.0; al_=np.where(A_.any(2),(A_.shape[2]-1-A_[:,:,::-1].argmax(2))*sobre.h+sobre.mn[2],-9.); from scipy.ndimage import maximum_filter; al_=gaussian_filter(maximum_filter(np.maximum(al_,-.5),int(.7/sobre.h)),.5/sobre.h)
        z=map_coordinates(al_,((P[...,:2].reshape(-1,2)-sobre.mn[:2])/sobre.h).T,order=1,mode='nearest').reshape(P.shape[:2])+.28; g=np.clip((P[...,1]-tope)/5,0,1)*(V_>.12); sube=np.clip(z-P[...,2],0,9)*g; P[...,2]+=sube; P-=N*(w*np.clip(sube/2,0,.6))[...,None]
        for x in range(3): P[...,x]=gaussian_filter(P[...,x],1.3,mode=('nearest','wrap' if cerrado else 'nearest'))
    P[...,2]=np.maximum(P[...,2],.05+.12*np.abs(s1)); fin=largo-roto*np.clip(.45+.40*onda(hem[0],sem+5)+.45*onda(hem[1],sem+6)+.25*onda(hem[1]*3,sem+7),0,1.3); ok=V_<fin[None]; ra=r*(1-.45*np.clip((V_-fin[None]+.10)/.10,0,1))*(1-.25*V_)
    if sobre is not None: z3=lambda A,o:np.stack([map_coordinates(A[...,i].astype('f8'),np.meshgrid(np.linspace(0,A.shape[0]-1,A.shape[0]*2),np.linspace(0,A.shape[1]-1,A.shape[1]*3),indexing='ij'),order=o) for i in range(A.shape[2])],2); P2,ra2,ok2=z3(P,1),z3(ra[...,None],1)[...,0],z3(ok[...,None],0)[...,0]>.5
    else: P2,ra2,ok2=P,ra,ok
    X=P2[ok2]; R_=ra2[ok2]; T=KD(X); lo=np.maximum(((X.min(0)-1.2-C.mn)/C.h).astype(int),0); hi=np.minimum(((X.max(0)+1.2-C.mn)/C.h).astype(int)+1,np.array(C.D.shape)); B=np.zeros(C.D.shape,bool); e=3; I=((X-C.mn)/C.h).round().astype(int); g=((I>=0)&(I<np.array(C.D.shape))).all(1); B[tuple(I[g].T)]=True
    from scipy.ndimage import binary_dilation; sl=tuple(slice(a_,b_) for a_,b_ in zip(lo,hi)); z=binary_dilation(B[sl],iterations=int(math.ceil((r+k+.25)/C.h))); ix=np.nonzero(z); Q=np.stack(ix,1)+lo; d,i=T.query(Q*C.h+C.mn,k=3,workers=4); w=1/(d+.03)**2; D=d[:,0]*0+np.sqrt(np.maximum((d**2*w).sum(1)/w.sum(1)-(paso*.45)**2,0))-(R_[i]*w).sum(1)/w.sum(1); q_=tuple(Q.T); A=C.D[q_]; h_=np.clip(.5+.5*(A-D)/k,0,1); C.D[q_]=(A*(1-h_)+D*h_-k*h_*(1-h_)).astype('f4'); return P

def clara(claro,medio,hueco,rubor):
    t2=tono2(claro,medio,hueco)
    def f(P,N,c1,c2,n1,n2): c_=t2(P,N,c1,c2,n1,0*n2); ro=np.clip(-n2*1.5-.25,0,1)[:,None]*.38; return c_*(1-ro)+c_*np.array(rubor)*ro
    f.hueso=f.crudo=None; return f
def pinta(f,livido,noche=None):   # donde la sangre se le asentó (manos, vientre, piernas) está azul de noche; arriba, blanco de loza
    def g(P,N,c1,c2,n1,n2):
        c_=f(P,N,c1,c2,n1,n2); q=np.clip(livido(P)+.16*ruido3(P*.22+9)+.07*ruido3(P*.8),0,1)[:,None]; c_=c_*(1-q*.86)+c_*q*.86*np.array((.24,.29,.50)); v=(ss(.10,.42,ruido3(P*[.55,.55,.10]+4))*.42)[:,None]; return c_*(1-v)+c_*np.array((.52,.66,.55))*v
    if noche is not None:
        g0=g
        def g(P,N,c1,c2,n1,n2): c_=g0(P,N,c1,c2,n1,n2); q=ss(0,1,noche(P)+.30*ruido3(P*[.5,.5,.16]+3)*(noche(P)>.02))[:,None]*.95; return c_*(1-q)+(np.array((.021,.019,.036))+c_*.07)*q   # como sumergido en tinta: calza con las manos
    g.hueso,g.crudo=f.hueso,f.crudo; return g
