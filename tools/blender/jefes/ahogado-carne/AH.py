# El Ahogado completo: escultura. Alguien que el agua estiró: se alza sobre los brazos como una ola, y de la cintura abajo arrastra las piernas muertas dentro de su propia piel mojada, que le hace de cola.
# 20 u = 1 unidad del modelo (3 m en el juego), frente +Y, x>0 = su derecha. Piezas cerradas: tronco (ah_c), cabeza (ah_h), brazo con su velo de piel (ah_m0, el izquierdo es el espejo), cola con las piernas (ah_l) y la bolsa de agua (ah_b)
# VE=c|a|l|b|h: vista en greda de una pieza · VE=t: entero en colores · H=.3: rápido · PARTE=c|a|l|b: la guarda. Las manos son las del juego (manos-jefes.js); lo duro y el pelo, en rig/ah.py y tools/blender/jefes/ahogado.py
from chico import *; from mathutils import Vector,Matrix; import chico; _T=chico._T; from scipy.spatial import cKDTree as KD
limpia(); rn=np.random.RandomState(4); T0=time.time(); H=float(os.environ.get('H',.17)); VE=os.environ.get('VE',''); AS=[]; AB=[]
un=lambda v:np.asarray(v,'f8')/np.linalg.norm(v); A3=lambda *x:np.array(x,'f8'); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,'f8')-a)/(b-a),0,1))
MZ=[('caucasian-male-old',.5),('caucasian-male-young',.5),('universal-male-young-maxmuscle-minweight',1)]
c=Cuerpo(MZ,donde=(0,-14,8.0),raiz=(-50,0,0),esc=5.2,largo=dict(spine05=1.9,spine04=1.9,spine03=1.6,spine02=1.2,neck01=2.2,neck02=2.6,neck03=2.4),grueso=dict(spine01=(1.30,1.12,1),spine02=(1.22,1.16,1),spine03=(1.02,1.06,1),spine04=(.74,.80,1),spine05=(.76,.80,1),neck01=(.80,.80,1),neck02=(.62,.62,1),neck03=(.55,.55,1)),
    pose=dict(root=(-18,0,0),spine05=(34,0,0),spine04=(14,0,0),spine03=(-8,0,0),spine01=(-18,0,0),neck01=(8,0,0),neck02=(-26,0,0),neck03=(-44,0,0),head=(-20,0,0)))
J=c.J; S_=J['upperarm01.R'].astype('f8'); E_=A3(22.5,-6.5,27.5); W_=A3(23.5,17.5,6.4); C_=J['upperleg01.R'].astype('f8'); hj=J['head'].astype('f8'); print('hombro',S_.round(1),'cadera',C_.round(1),'cabeza',hj.round(1),'brazo',[round(float(np.linalg.norm(x)),1) for x in(E_-S_,W_-E_)])
SIN=('jaw','head','upperarm','lowerarm','wrist','upperleg','lowerleg','foot'); nk=suave([J['spine01>'],J['neck01>'],J['neck02>'],hj],8).astype('f8')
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
def cuello_(C):
    L=np.linspace(0,1,len(nk)); C.linea(nk,np.interp(L,[0,.3,.7,1],[2.9,2.5,2.1,1.9]),1.3); T=un(nk[-1]-nk[0]); D=np.cross(T,(1,0,0)); D=-D if D[2]>0 else D; C.linea(nk[1:-3]+D*np.linspace(2.0,1.0,len(nk)-4)[:,None],np.linspace(2.2,1.35,len(nk)-4),1.6); cuerdas(C,nk,2.75,1.9,(1,0,0),k=.6,vert=True)
FC=[('caucasian-female-young',.4),('caucasian-male-young',.5),('universal-male-young-minmuscle-minweight',1),('l-cheek-volume-decr',.9),('r-cheek-volume-decr',.9),('x-cau-eye-left-closure',1.),('x-cau-eye-right-closure',1.),('x-cau-eyebrows-left-inner-up',.7),('x-cau-eyebrows-right-inner-up',.7)]; FC=[q for q in FC if q[0] in _T]; ESC=4.1; AN=-30
def rostro():
    global G,OJ,Rh,pone
    Rh=np.array(Euler([R(AN),0,0]).to_matrix()); p1,n1_,d_,OJ=cabeza(FC,7); p1=p1@Rh.T*ESC+hj; n1_=n1_@Rh.T; G=lambda x,y,z:Rh@np.array((x,y,z))*ESC+hj
    def pone(C): C.nube(p1,n1_,.3,(G(0,-.05,-.85),Rh@np.array((0,.3,.95))),borde=1.); C.eli(G(0,-.05,-.1),(1.7,2.3,2.2),k=.5)
def tronco(C=None):
    global LUZ,BO
    C=C or Escultura((-15,-26,3),(15,18,46),H); AS.clear(); c.nube(C,quita=SIN,k=.9); c.costillas(C,13,5.0,1.5,r=.13,k=.055,sale=.055,fin=22); c.clavi(C,.115); c.cadera(C,.12)
    sf=lambda z,a,h=0.:(lambda q:c.mapa(q[0]+q[1]*h)[0] if np.isfinite(q[0]).all() else np.full(3,np.nan))(c.radio(z,a))
    def tira(L,r,k=.28,h=.03,n=9):
        L=np.array(L,'f8'); u=np.linspace(0,1,n); t=np.linspace(0,1,len(L)); z,a=np.interp(u,t,L[:,0]),np.interp(u,t,L[:,1]); P=np.array([sf(x,y,h) for x,y in zip(z,a)]); P=P[~np.isnan(P).any(1)]
        if len(P)>3: P=gaussian_filter(P,(.8,0),mode='nearest'); C.linea(suave(P,4),np.interp(np.linspace(0,1,(len(P)-1)*4+1),np.linspace(0,1,len(r)),r),k)
    for s in(-1,1):
        m=A3(s,1,1); C.eli(S_*m+A3(-s*.8,0,-.2),(4.1,3.9,3.9),k=2.4); C.eli(C_*m+A3(-s*.4,.2,.6),(3.6,3.6,3.6),k=2.6)
        for k in range(12): t=k/11; tira([(1.0+2.7*t,s*171),(2.1+1.95*t,s*(140-8*t)),(3.5+.95*t,s*(112-4*t)),(4.35+.2*t,s*(94+4*t))],[.10,.40,.52,.24],.24,.0)
        for k in range(8): t=k/7; tira([(3.0+2.0*t,s*173),(3.9+1.0*t,s*150),(4.75+.25*t,s*(124-6*t))],[.10,.48,.18],.24,.04)
        for a_,r_ in((167,.62),(158,.46)): tira([(.9,s*a_),(2.2,s*(a_-1)),(3.6,s*(a_+2)),(4.6,s*(a_+5))],[.30,r_,r_,.16],.28,.04,14)
        for k in range(7): t=k/6; tira([(3.95-2.0*t,s*52),(4.15-1.9*t,s*70),(4.5-1.75*t,s*92)],[.08,.50,.16],.24,.05)
        for k in range(8): t=k/7; tira([(4.95-1.3*t,s*20),(4.95-.95*t,s*38),(4.75-.40*t,s*62)],[.12,.56,.24],.25,.04)
        for k in range(10):
            a=R(-80+k*19); v=un(E_-S_); n1=un(np.cross(v,A3(0,0,1))); n2=np.cross(v,n1); o=lambda g,q:S_+v*g+(n1*math.sin(a)+n2*math.cos(a))*q; P=np.array([o(-4.8,2.6),o(-1.2,4.5),o(2.8,3.7),o(6.2,2.3)])*m; P=pega_(C,suave(P,4),.02,.8); C.linea(P,np.interp(np.linspace(0,1,len(P)),[0,.4,1],[.10,.60,.12]),.20)
        for k in range(6): t=k/5; tira([(2.4-1.2*t,s*(172-6*t)),(1.7-.9*t,s*140),(.9-.5*t,s*112)],[.12,.42,.14],.24,.03)
    # la panza abierta: las costillas quedan como barrotes y detrás va la bolsa de agua
    b=c.mapa([(0,.55,2.35)])[0]; ej=un(c.mapa([(0,.55,3.7)])[0]-c.mapa([(0,.55,1.0)])[0]); fr=un(c.mapa([(0,1.2,2.35)])[0]-b); T=[b+ej*t for t in np.linspace(-9.5,8.0,11)]; print('bolsa',b.round(1),'eje',ej.round(2),'frente',fr.round(2))
    C.linea([p+fr*.4 for p in T],[1.0,2.2,3.0,3.5,3.8,3.9,3.8,3.5,3.0,2.2,1.0],.7,resta=True); C.linea([p+fr*3.4 for p in T],[1.0,2.2,2.9,3.3,3.5,3.6,3.5,3.2,2.6,1.8,.8],.7,resta=True); LUZ=[(b+fr*.4,ej,fr)]
    for i in range(12):   # barrotes: costillas flotantes que rodean la bolsa, cada una con su punta al aire
        t=i/11; z=4.25-3.35*t; pa=math.sin((.12+.80*t)*math.pi)
        for s in(-1,1):
            j=(i+(s>0))%3; q=c.mapa([(s*(1.10-.12*t),.10,z),(s*(1.16-.05*t+.12*pa),.72,z-.16),(s*(.92+.10*pa),1.18+.30*pa,z-.32),(s*(.52+.05*j),1.42+.42*pa,z-.44),(s*(.14+.13*j),1.44+.50*pa,z-.50+.05*j)]); q=suave(q,6); r_=np.interp(np.linspace(0,1,len(q)),[0,.3,.7,1],[.78,.66,.48,.06]); C.linea(q,r_,.30); AS.append((q[10:],r_[10:]))
    ES_=c.espina(C,alto=.38,r=.14,n=18,AS=AS)
    # la bomba le creció adentro: la carne del lomo se abre en rodete alrededor y le muerde el borde
    p,nn=c.radio(4.55,180); a_,b_=c.mapa([p,p+nn*.5]); d=un(b_-a_); a1=un(np.cross(d,(1,0,0))); b1=np.cross(d,a1); BO=(a_,d); C.linea([a_-d*.4,a_+d*6],[4.0,4.4],.5,resta=True)
    th=np.linspace(0,6.2832,49); C.linea(a_+d*.5+(a1*np.cos(th)[:,None]+b1*np.sin(th)[:,None])*4.5,.95+.18*np.sin(th*5),1.1)
    for k in range(17): g=k*6.2832/17+.1*math.sin(k*3); o=a1*math.cos(g)+b1*math.sin(g); C.linea(pega_(C,suave([a_+o*8.6-d*1.6,a_+o*6.6-d*.2,a_+o*5.0+d*1.0],4),.05,.6).tolist()+[a_+o*4.4+d*1.7,a_+o*3.7+d*1.9],np.interp(np.linspace(0,1,11),[0,.4,.8,1],[.12,.55,.50,.10]),.30)
    global TUB; TUB=[]
    for s in(-1,1):   # los caños entran a la carne: manga de piel que los abraza
        for (z,g,e_) in((3.3,142,1.15),(4.2,118,.95)):
            p,nn=c.radio(z,g*s); P,Q=c.mapa([p,p+nn*.6]); dd=un(un(Q-P)+A3(0,-.25,.55)); C.linea([P-dd*2.2,P,P+dd*1.6,P+dd*2.6],[e_*2.4,e_*2.0,e_*1.45,e_*1.15],1.2); TUB.append((P+dd*1.6,dd,e_))
    cuello_(C); return C
def brazo(C=None):
    lo,hi=A3(3.5,-16,2.0),A3(31,23,42); C=C or Escultura(lo,hi,H); ho,co,mu=S_,E_,W_; lg=np.linalg.norm(mu-co); u,d=un(co-ho),un(mu-co)
    p,N_,A_,Wt,pl=miembro_real(c.V,'D',ho,co,mu,(-.2,1,.3),c.R['spine01'].T,(4.95,6.6,(6.6,6.2)),corta=[((.75,0,0),(1,0,0)),((0,0,3.6),(0,0,1))],sem=5,re=.20,su=.10,fina=.30); nube_p(C,p,N_,A_,Wt,.55,pl); C.eli(ho+A3(.6,0,.3),(4.3,4.2,4.2),k=2.4)
    C.linea([ho,ho+u*5,co-u*4,co],[3.2,2.5,1.9,1.8],1.2)
    n=A3(0,0,1.); n-=d*(n@d); n=un(n); l=np.cross(n,d); e=un(u-d); t=np.linspace(0,1,40); per=np.interp(t,[0,.08,.25,.55,.85,1],[2.3,2.7,2.9,2.1,1.65,1.6]); X=co+d*lg*t[:,None]; C.linea(X,per*.72,1.0)
    for k in range(12): fa=k/12*6.2832; an=fa+.7*t+.16*np.sin(t*7+k*1.7); ra=per*(.80+.08*math.sin(k*2.1)); q=X+(n*np.cos(an)[:,None]+l*np.sin(an)[:,None])*ra[:,None]; q[:3]=q[:3]*.6+(co-u*1.4)*.4; C.linea(q,np.maximum(per*(.27+.10*math.sin(k*3.7+1)),.34),.24)
    q=[co+e*.6,co+e*2.4-d*.2,co+e*4.0+d*.5]; C.linea(q,[1.4,.9,.12],1.0); AB.append((q[1:],[.85,.12]))
    for g in(-1,1): C.eli(co+np.cross(e,d)*g*1.35+e*.3,(1.05,)*3,k=1.0)
    C.linea([mu-d*3,mu+d*.4],[1.45,1.6],1.0); C.eli(mu-d*.2,(1.75,1.7,1.5),k=1.0)
    n1=un(np.cross(u,A3(0,0,1))); n2=np.cross(u,n1); o=lambda g,q,a:ho+u*g+(n1*math.sin(a)+n2*math.cos(a))*q   # el hombro en haces que siguen hasta el codo
    for k in range(15): a=k/15*6.2832; P=pega_(C,suave([o(-3.2,3.4,a-.25),o(-.4,4.6,a),o(3.6,4.0,a+.12),o(8.,2.7,a+.25),o(13.,2.0,a+.40)],5),.03,.8); C.linea(P,np.interp(np.linspace(0,1,len(P)),[0,.3,.7,1],[.22,.72,.52,.16])*(1+.2*math.sin(k*2.3)),.22)
    gx=np.arange(C.D.shape[0])*C.h+C.mn[0]; C.D+=(np.clip((8.2-gx)/3.4,0,1)*2.2)[:,None,None].astype('f4')   # hacia el pecho se mete bajo la piel del tronco: sin borde
    # el velo: la piel del brazo se le soltó y va en una sola lámina del antebrazo al costado
    x=lambda *q:c.mapa([q])[0]; at=A3(0,-1.6,-.6)
    a0=[co+d*lg*.62+at*.7,co+d*lg*.30+at,co+at*1.2,ho+u*9+at*1.6,ho+u*3.5+A3(-.4,-3.6,-1.6),x(1.02,-.35,4.1),x(.98,-.45,3.2)]
    a1=[co+d*lg*.64+A3(-1.0,-3.0,-3.8),co+d*lg*.34+A3(-.8,-4.2,-5.5),co+A3(-1.6,-4.8,-7.5),ho+u*9+A3(-.5,-4.6,-8.),ho+u*4+A3(0,-4.2,-8.),x(1.2,-.65,3.0),x(1.08,-.62,2.2)]
    a2=[co+d*lg*.65+A3(-1.9,-4.6,-7.0),co+d*lg*.40+A3(-1.6,-6.6,-11),co+A3(-2.8,-7.6,-15.5),ho+u*9+A3(-1,-7.4,-17.5),ho+u*4+A3(1.4,-6.6,-17.),x(1.7,-1.1,2.0),x(1.4,-.9,1.3)]
    a3=[co+d*lg*.66+A3(-2.6,-6.2,-9.6),co+d*lg*.46+A3(-2.2,-8.4,-15),co+A3(-3.6,-9.6,-22.5),ho+u*9+A3(-1.4,-9.4,-26.5),ho+u*4+A3(2.4,-8.6,-25.),x(2.2,-1.5,1.0),x(1.7,-1.2,.4)]
    manto(C,[a0,a1,a2,a3],pl=(8,.85),pf=(30,.26),roto=.42,sem=11,hem=(6,17),ancla=.10); return C
def pie_(C,mu,s,g=5.2):
    """el pie de verdad, estirado: el empeine contra el suelo y la planta hacia arriba"""
    q=c.grupo('foot','toe') if s>0 else c.grupo('foot','toe'); V=c.V; F=CARAS[((q[CARAS]>.5)&(V[CARAS][...,0]>0)).all(1)]; P,T,_=densa_m(V,F,3); N=normales(P,T); a=V[np.unique(mh.Q4[mh.G=='joint-r-ankle'])].mean(0); L=(P-a)*[1.05,1.25,1.]; L[:,2]*=.9; m=np.array(Euler([R(180+9),0,R(-s*10)]).to_matrix()); e=np.array([s,1,1.]); X=(L*e)*g@m.T+mu; Nn=(N*e)@m.T; print('pie',X.min(0).round(1),X.max(0).round(1)); X[:,2]+=max(0,.1-X[:,2].min()); nube_p(C,X,Nn,areas(P,T),np.ones((len(P),1)),.7,[((0,0,-9e3),(0,0,1))])
def cola(C=None):
    C=C or Escultura((-21,-68,-1.0),(21,3,19),H); D_=[]
    for s,co,mu in((1,A3(6.6,-34,5.2),A3(3.4,-54,3.6)),(-1,A3(-5.6,-35,5.6),A3(-5.4,-56,3.4))):
        ho,co,mu,x=c.miembro(C,'T',s,co,mu,(s*.3,.2,-1),(5.0,5.4,5.0),k=.6,re=.18,su=.09,sem=3,hueso=0); C.eli(co+A3(0,0,1.0),(1.7,1.6,1.3),k=1.0); C.eli(mu,(1.5,1.4,1.3),k=1.0); pie_(C,mu,s); D_.append((ho,co,mu))
    C.eli((0,-14,8.5),(5.6,5.0,4.6),k=2.0)
    import copy; S=copy.copy(C); S.D=C.D.copy()
    # el ruedo: la piel de la cintura cae y se riega por el suelo, larga hacia atrás, como cola de vestido
    M=28; th=np.arange(M)/M*2*np.pi; F=[]; cin=[]
    for a in np.degrees(th): p,nn=c.radio(1.75+.35*math.cos(R(a*3)),(a+180)%360-180); cin.append(c.mapa([p-nn*.02])[0])
    cin=np.array(cin); cin=np.stack([np.interp(np.arange(M),np.nonzero(~np.isnan(cin[:,i]))[0],cin[~np.isnan(cin[:,i]),i]) for i in range(3)],1); cin=gaussian_filter(cin,(.8,0),mode='wrap'); print('cintura',cin[::7].round(1).tolist())
    for v in(0,.16,.36,.60,.82,1.):
        fila=[]
        for a in th:
            fr_,la=math.cos(a),math.sin(a); r0=cin[int(round(a/(2*np.pi)*M))%M].copy(); lar=6.0+3*max(fr_,0) if fr_>0 else 6+44*abs(fr_)**1.25; pun=A3(la*(15.5+2.5*max(0,-fr_)*abs(la)),-12+fr_*lar,0); w=v**.85; al=(1-v)**(2.0-.7*max(0,-fr_)); fila.append(A3(r0[0]*(1-w)+pun[0]*w,r0[1]*(1-w)+pun[1]*w,.25+(r0[2]-.25)*al))
        F.append(fila)
    manto(C,F,r=.34,pl=(17,.80),pf=(58,.28),roto=.16,sem=5,cerrado=True,sobre=S,tope=-49.,vario=.5,hem=(17,46),ancla=.05,paso=.17); return C
def bolsa(C=None):
    """la bolsa de agua, tirante, con manos que empujan desde adentro"""
    b,ej,fr=LUZ_; la=np.cross(ej,fr); C=C or Escultura(b-A3(8,9,12),b+A3(8,9,12),.11); T=[b+fr*(.7+.9*math.sin((i+.5)/9*3.14))+ej*z for i,z in enumerate(np.linspace(-8.2,6.6,9))]; C.linea(T,[1.6,3.0,3.75,4.0,4.0,3.8,3.4,2.7,1.5],1.2)
    for g,z,gi,s,e in((.25,-3.6,.35,1,3.5),(-.75,-.6,-.5,-1,3.2),(.80,2.0,.7,1,2.9)):
        o=fr*math.cos(g)+la*math.sin(g); p=b+fr*1.4+ej*z+o*2.75; up=un(ej*math.cos(gi)+la*math.sin(gi)-o*0); up=un(up-o*(up@o)); mano_en(C,p-up*1.8,V3(*up),V3(*o),s,e,mano_real([(4,4,2)]+[(6,8,6)]*4,(38,16,4,-8,-22),(1.15,1.1,1.0),.95,(0,0,0),(1,1,1)),.75)
    C.D=gaussian_filter(C.D,1.6); return C

_b=c.mapa([(0,.55,2.35)])[0]; LUZ_=(_b+un(c.mapa([(0,1.2,2.35)])[0]-_b)*.4,un(c.mapa([(0,.55,3.7)])[0]-c.mapa([(0,.55,1.0)])[0]),un(c.mapa([(0,1.2,2.35)])[0]-_b))
if __name__=='__main__':
    if VE=='c': C=tronco(); rostro(); pone(C); ver(C,'ahc',[(20,40,90,0,26,2),(180,52,90,0,26,8),(95,38,90,0,26,4),(-35,14,85,0,26,2),(10,48,60,0,32,-4),(180,20,55,0,34,6)],700,640)
    elif VE=='a': C=brazo(); m=C.mn+np.array(C.n)*C.h/2; ver(C,'aha',[(0,20,95,m[0],m[2],-m[1]),(90,20,95,m[0],m[2],-m[1]),(180,20,95,m[0],m[2],-m[1]),(-90,20,95,m[0],m[2],-m[1]),(140,40,95,m[0],m[2],-m[1]),(40,50,95,m[0],m[2],-m[1])],700,640)
    elif VE=='l': C=cola(); ver(C,'ahl',[(180,40,150,0,5,28),(90,25,130,0,5,30),(0,35,110,0,5,20),(220,60,120,0,5,30),(180,30,70,0,5,40),(120,30,80,0,5,20)],700,640)
    elif VE=='b': C=bolsa(); m=C.mn+np.array(C.n)*C.h/2; ver(C,'ahb',[(a,20,45,m[0],m[2],-m[1]) for a in(0,45,-45)],600,640)
    elif VE=='h': B=Escultura(hj-A3(7.5,9,11),hj+A3(7.5,8,7),.09); rostro(); c.nube(B,quita=SIN+('root','pelvis'),k=.9); cuello_(B); pone(B); ver(B,'ahh',[(a,z,40,hj[0],hj[2]-1,-hj[1]-2) for a,z in((0,-20),(40,0),(90,0),(180,40),(0,30),(-50,10))],700,640)
    elif VE=='t':
        from vista3 import colores; C,L_,K=[Escultura((-32,-68,-1.2),(32,28,48),H) for _ in range(3)]; tronco(C); rostro(); pone(C); brazo(C); m=C.n[0]//2; o=int(round((2*(0-C.mn[0])/C.h))); ix=np.clip(o-np.arange(C.n[0]),0,C.n[0]-1); C.D[:]=np.minimum(C.D,C.D[ix]); cola(C); bolsa(L_); a_,d=BO; K.linea([a_-d,a_+d*2.6],[3.6,3.2],.2)
        colores('aht',C,[(L_,(.10,.22,.20),dict(r=.08,b=1.)),(K,(.10,.075,.04),dict(r=.4))],AS+AB,[(32,18,205,0,22,12),(0,6,170,0,24,0),(90,14,205,0,22,20),(205,40,205,0,20,16),(30,4,85,0,30,-6),(180,46,110,0,28,8)],[],(34,20))
    if VE: print(round(time.time()-T0)); sys.exit()
    import pickle,json
    parte=os.environ.get('PARTE','')
    def CLA():   # como tono2, pero lo que enrojece aquí es violeta de ahogado
        t2=tono2((.46,.465,.43),(.215,.225,.220),(.026,.030,.034))
        def f(P,N,c1,c2,n1,n2): c_=t2(P,N,c1,c2,n1,0*n2); ro=np.clip(-n2*1.5-.25,0,1)[:,None]*.38; return c_*(1-ro)+c_*np.array([.74,.68,.92])*ro
        f.hueso=f.crudo=None; return f; parte=os.environ.get('PARTE','')
    def pinta(f,livido,noche=None):   # donde la sangre se le asentó (manos, vientre, piernas) está azul de noche; arriba, blanco de loza
        def g(P,N,c1,c2,n1,n2):
            c_=f(P,N,c1,c2,n1,n2); q=np.clip(livido(P)+.16*ruido3(P*.22+9)+.07*ruido3(P*.8),0,1)[:,None]; c_=c_*(1-q*.86)+c_*q*.86*np.array((.24,.29,.50)); v=(ss(.10,.42,ruido3(P*[.55,.55,.10]+4))*.42)[:,None]; return c_*(1-v)+c_*np.array((.52,.66,.55))*v
        if noche is not None:
            g0=g
            def g(P,N,c1,c2,n1,n2): c_=g0(P,N,c1,c2,n1,n2); q=ss(0,1,noche(P)+.30*ruido3(P*[.5,.5,.16]+3)*(noche(P)>.02))[:,None]*.95; return c_*(1-q)+(np.array((.021,.019,.036))+c_*.07)*q   # como sumergido en tinta: calza con las manos
        g.hueso,g.crudo=f.hueso,f.crudo; return g
    if parte=='a':
        C=brazo(); u=un(W_-E_); saca2(C,pinta(CLA(),lambda P:1.25*ss(8,31,(P-E_)@u)*(np.linalg.norm(P-E_-np.outer(np.clip((P-E_)@u,0,32),u),axis=1)<3.4)+.40*ss(20,3,P[:,2]),lambda P:ss(15,29,(P-E_)@u)*(np.linalg.norm(P-E_-np.outer(np.clip((P-E_)@u,0,34),u),axis=1)<3.3)),'ah_m0',cuerno=asta(AB,1.2))
    if parte=='l': C=cola(); saca2(C,pinta(CLA(),lambda P:.10+.55*ss(-28,-66,P[:,1]),lambda P:.8*ss(-47,-66,P[:,1])),'ah_l')
    if parte=='b': C=bolsa(); saca2(C,lambda P,N,c1,c2,n1,n2:np.array((.035,.085,.080))*(1+.5*ruido3(P*.35))[:,None]+np.array((.10,.17,.14))*np.clip(c1*.8+.2,0,1)[:,None],'ah_b',ruido=.01)
    if parte=='c':
        C=tronco(); rostro(); pone(C); nq,nn=corte(nk,-12); saca2(C,pinta(CLA(),lambda P:.45*ss(22,6,P[:,2])),'ah_c',cuerno=asta(AS,1.2),corta=lambda P:fuera(P,nq,nn,14.0)); del C
        def previo(Q): c.nube(Q,quita=SIN+('root','pelvis'),k=.9); cuello_(Q)
        cara_fina('ah_h',G,OJ,Rh,ESC,pone,pinta(CLA(),lambda P:0*P[:,2]),nq,nn,previo,lado=8.0,h=.055,r=14.0,ojera=.66,color_o=(.045,.040,.062),labio=(.085,.070,.105))
        pickle.dump(dict(G0=G(0,0,0),Rh=Rh,hj=hj,ESC=ESC,nk=nk,J={k:np.array(v) for k,v in J.items()},S=S_,E=E_,W=W_,BO=BO,TUB=TUB),open('ah_x.pkl','wb'))
    print('esculpida',round(time.time()-T0))
