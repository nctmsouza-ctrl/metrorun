# El Sudario completo: escultura. Un gigante encorvado que se envolvió en el plástico de la cuarentena: el plástico le cubre la cabeza como un manto y arrastra cola; las costillas se le abren como dos puertas,
# y por cara tiene el racimo de los que se tragó: diez caras dormidas, cada una bajo su máscara (las máscaras y mangueras son lo duro: tools/blender/jefes/sudario.py)
# 40 u = 1 unidad del modelo (5 m en el juego), frente +Y, x>0 = su derecha. Piezas cerradas: tronco (su_c), racimo (su_h), brazo (su_m), pierna (su_l), bracito (su_b), hoja de costillas (su_d): el otro lado es el espejo. Láminas: manto (su_v) y mandil (su_f)
# VE=c|h|m|l|b|d|v: greda de una pieza · VE=t: entero en colores · H=.3: rápido · PARTE=...: la guarda. Mismos huesos de siempre (SUD_HUESOS): las poses no cambian
from manto import *; import chico; from mathutils import Vector,Matrix; _T=chico._T
limpia(); rn=np.random.RandomState(4); T0=time.time(); H=float(os.environ.get('H',.17)); VE=os.environ.get('VE',''); AS=[]; AB=[]
MZ=[('caucasian-male-old',.5),('caucasian-male-young',.5),('universal-male-young-minmuscle-minweight',.9)]
c=Cuerpo(MZ,donde=(0,-2.2,38.6),raiz=(0,0,0),esc=5.3,largo=dict(spine05=1.18,spine04=1.18,spine03=1.18,spine02=1.12,spine01=1.1,neck01=1.0,neck02=1.0,neck03=1.0),grueso=dict(spine01=(1.22,1.10,1),spine02=(1.12,1.12,1),spine03=(.92,1.0,1),spine04=(.74,.80,1),spine05=(.78,.84,1),neck01=(.80,.80,1),neck02=(.66,.66,1),neck03=(.62,.62,1)),
    pose=dict(root=(6,0,0),spine05=(-3,0,0),spine04=(-5,0,0),spine03=(-5,0,0),spine02=(-6,0,0),spine01=(-6,0,0),neck01=(-6,0,0),neck02=(-4,0,0)))
J=c.J; S_=A3(10.0,2.0,64.0); E_=A3(17.2,4.8,45.6); W_=A3(20,8.8,24.8); HP_=A3(5.2,-.8,38); K_=A3(6.8,5.6,20.8); T_=A3(6.4,-2.4,4.8); CAB=A3(0,13.6,74.4); NK=A3(0,8,68)
SIN=('jaw','head','neck03','upperarm','lowerarm','wrist','upperleg','lowerleg','foot')
nk=suave([J['spine01>']*.6+J['spine01']*.4,A3(0,5.4,66.0),A3(0,9.6,70.4),CAB+A3(0,-1.5,.2)],8).astype('f8')
MIRA=[(0.0,.25),(.6,.15),(-.6,.15),(1.2,.05),(-1.2,.05),(.35,-.25),(-.35,-.25),(0.0,.62),(.9,-.35),(-.9,-.35)]   # como SUD_CARA
def tronco(C=None):
    C=C or Escultura((-16,-16,24),(16,18,78),H); c.nube(C,quita=SIN,k=.9); c.costillas(C,12,5.0,1.7,r=.12,k=.055,sale=.05,fin=30); c.clavi(C,.115); c.cadera(C,.12)
    sf=lambda z,a,h=0.:(lambda q:c.mapa(q[0]+q[1]*h)[0] if np.isfinite(q[0]).all() else np.full(3,np.nan))(c.radio(z,a))
    def tira(L,r,k=.28,h=.03,n=9):
        L=np.array(L,'f8'); u=np.linspace(0,1,n); t=np.linspace(0,1,len(L)); z,a=np.interp(u,t,L[:,0]),np.interp(u,t,L[:,1]); P=np.array([sf(x,y,h) for x,y in zip(z,a)]); P=P[~np.isnan(P).any(1)]
        if len(P)>3: P=gaussian_filter(P,(.8,0),mode='nearest'); C.linea(suave(P,4),np.interp(np.linspace(0,1,(len(P)-1)*4+1),np.linspace(0,1,len(r)),r),k)
    for s in(-1,1):
        m=A3(s,1,1); C.eli(S_*m+A3(-s*.8,0,-.2),(3.9,3.7,3.7),k=2.4); C.linea(np.array([J['spine01>']*A3(0,1,1)+A3(s*2,-1,0),S_*m+A3(-s*2,-.5,1.8)]),[2.6,2.4],2.0)
        for k in range(12): t=k/11; tira([(1.0+2.7*t,s*171),(2.1+1.95*t,s*(140-8*t)),(3.5+.95*t,s*(112-4*t)),(4.35+.2*t,s*(94+4*t))],[.10,.40,.52,.24],.24,.0)
        for k in range(8): t=k/7; tira([(3.0+2.0*t,s*173),(3.9+1.0*t,s*150),(4.75+.25*t,s*(124-6*t))],[.10,.48,.18],.24,.04)
        for a_,r_ in((167,.62),(158,.46)): tira([(.9,s*a_),(2.2,s*(a_-1)),(3.6,s*(a_+2)),(4.6,s*(a_+5))],[.30,r_,r_,.16],.28,.04,14)
        for k in range(8): t=k/7; tira([(4.95-1.3*t,s*20),(4.95-.95*t,s*38),(4.75-.40*t,s*62)],[.12,.52,.24],.25,.03)
        for k in range(9):   # de las costillas al pubis: la panza hundida en haces
            t=k/8; tira([(3.0-.3*t,s*(18+58*t)),(2.2-.1*t,s*(14+46*t)),(1.5,s*(10+34*t)),(.95,s*(8+24*t))],[.10,.34,.36,.12],.24,.03)
    # la boca: el pecho partido de arriba abajo. El hueco, su labio en rodete y adentro la garganta con pliegues
    fr=lambda z:map_y(C,z); zs=np.linspace(47.5,62.0,13); F=np.array([A3(0,fr(z),z) for z in zs]); F[:,1]=gaussian_filter(F[:,1],1.2,mode='nearest'); an=3.0*np.sqrt(np.clip(1-((zs-54.8)/7.9)**2,0,1)); print('pecho',F[::4].round(1).tolist())
    C.linea(F+A3(0,.6,0),np.maximum(an*1.0,.3),.6,resta=True); C.linea(F+A3(0,-2.6,0),np.maximum(an*1.12,.3),.6,resta=True)
    th=np.linspace(0,2*np.pi,73); P=np.stack([3.5*np.sin(th),0*th,54.8+8.0*np.cos(th)],1); P[:,1]=np.interp(P[:,2],zs,F[:,1])-.25-.10*np.abs(P[:,0]); C.linea(P,.62+.16*np.sin(th*9)+.10*np.sin(th*23),.5)
    for k in range(26):   # la piel de alrededor tira hacia el labio
        g=k/26*6.2832+.08*math.sin(k*5); o=A3(math.sin(g),0,math.cos(g)*1.0); a_=A3(3.5*math.sin(g),0,54.8+8*math.cos(g)); q=np.array([a_+o*(.2+1.5*j) for j in range(4)]); q[:,1]=[np.interp(z,zs,F[:,1]) for z in q[:,2]]; q=pega_(C,suave(q,4),.02,.6); C.linea(q,np.interp(np.linspace(0,1,len(q)),[0,.3,1],[.42,.36,.06]),.22)
    for k in range(9): z=48.8+k*1.45; w=np.interp(z,zs,an)*.95; y=np.interp(z,zs,F[:,1]); q=[(w*math.sin(a),y-2.2-3.4*math.cos(a)+.3*math.sin(k*2),z-.6*math.cos(a)) for a in np.linspace(-1.45,1.45,9)]; C.linea(q,.42,.30)
    c.espina(C,alto=.36,r=.13,n=18,AS=AS); cuello2(C)
    # la cintura envuelta: vueltas de plástico apretado, cruzadas
    for k in range(34):
        z0=33.0+k*.40; inc=(.9 if k%3 else -1.3)*math.sin(k*1.9); a=np.linspace(0,2*np.pi,41); R0=11.; o=np.stack([np.sin(a)*R0,-1.0+np.cos(a)*R0*.8,z0+inc*np.sin(a+k*.7)+.25*np.sin(a*3+k)],1); 
        q=rayo_c(C,o,z0); 
        if q is not None: C.linea(q,np.clip(.36+.24*np.sin(a*2+k*1.3),.06,.62),.55)
    return C
def map_y(C,z):   # superficie del frente en x=0
    i=int(round((0-C.mn[0])/C.h)); k=int(round((z-C.mn[2])/C.h)); f=np.nonzero(C.D[i,:,k]<0)[0]; return f[-1]*C.h+C.mn[1]
def rayo_c(C,o,z0):   # lleva un anillo hacia el eje hasta tocar la piel
    ce=np.stack([0*o[:,0],0*o[:,0]-1.0,o[:,2]],1); u=np.linspace(0,1,70); Q=o[:,None]*(1-u[None,:,None])+ce[:,None]*u[None,:,None]; d=map_coordinates(C.D,((Q-C.mn)/C.h).reshape(-1,3).T,order=1,mode='nearest').reshape(Q.shape[:2]); i=(d<.05).argmax(1)
    if (i==0).any(): return None
    q=Q[np.arange(len(o)),i]; q=np.concatenate([gaussian_filter(q[:-1],(1.0,0),mode='wrap')]); return np.concatenate([q,q[:1]])
def cuello2(C):
    L=np.linspace(0,1,len(nk)); C.linea(nk,np.interp(L,[0,.3,.7,1],[3.0,2.5,2.2,2.4]),1.3); cuerdas(C,nk,2.7,2.1,(1,0,0),k=.6,vert=True)
FC=[[('caucasian-female-young',.4),('caucasian-male-young',.5)],[('caucasian-male-old',.6),('caucasian-male-young',.3)],[('caucasian-female-young',.8)],[('caucasian-female-old',.7)]]
COM=[('universal-male-young-minmuscle-minweight',.8),('l-cheek-volume-decr',.8),('r-cheek-volume-decr',.8),('x-cau-eye-left-closure',1.),('x-cau-eye-right-closure',1.),('x-cau-eyebrows-left-inner-up',.7),('x-cau-eyebrows-right-inner-up',.7)]
def racimo(C=None):
    C=C or Escultura(CAB-A3(9,13,13),CAB+A3(9,9,10),.09); c.nube(C,quita=SIN+('root','pelvis'),k=.9); C.eli(CAB,(4.9,4.9,5.0),k=.3); C.eli(CAB+A3(0,-2.2,.6),(4.7,4.4,4.9),k=1.5); cab=[]
    for f in FC: cab.append(cabeza([q for q in f+COM if q[0] in _T],5))
    ES=2.85
    global CR; CR=[]; E0=ES
    for i,(yaw,pit) in enumerate(MIRA+[(0.,-.86)]):   # la última no lleva máscara: es la que mira hacia abajo
        ES=E0 if i<10 else 3.35
        d=A3(math.sin(yaw)*math.cos(pit),math.cos(yaw)*math.cos(pit),math.sin(pit)); up=un(A3(0,0,1)-d*d[2]); gi=(.0,.22,-.18,.34,-.30,-.14,.18,.05,.42,-.38,.0)[i]; la=np.cross(d,up); up,la=up*math.cos(gi)+la*math.sin(gi),la*math.cos(gi)-up*math.sin(gi); M=np.stack([la,d,up],1)   # columnas: x derecha, y al frente, z arriba
        p,n,_,OJ=cab[i%4 if i<10 else 0]; o=CAB+d*((5.25 if i<10 else 5.9)-1.0*ES)-up*.42*ES; CR.append((o,M,ES,OJ)); C.nube(p@M.T*ES+o,n@M.T,.30,(o+d*.25*ES,d),borde=.8)
    # entre cara y cara, la piel que las junta
    r2=np.random.RandomState(3)
    for k in range(46):
        a=r2.normal(0,1,3); a[1]=-abs(a[1])*.8+.15; a=un(a); b=un(a+r2.normal(0,.5,3)); q=np.array([CAB+un(a*(1-t)+b*t)*(5.1+.35*math.sin(t*3.1)) for t in np.linspace(0,1,8)]); C.linea(pega_(C,q,.05,.5),np.interp(np.linspace(0,1,8),[0,.5,1],[.08,.34,.08]),.25)
    cuello2(C); return C
def brazo(C=None):
    C=C or Escultura((3.5,-6,20.),(27,16,72),H); ho,co,mu=S_,E_,W_; lg=np.linalg.norm(mu-co); u,d=un(co-ho),un(mu-co); n=un(np.cross(u,A3(0,1,0)))
    p,N_,A_,Wt,pl=miembro_real(c.V,'D',ho,co,mu,(.4,1,.1),c.R['spine01'].T,(4.7,6.2,(6.2,5.8)),corta=[((.75,0,0),(1,0,0)),((0,0,3.6),(0,0,1))],sem=5,re=.20,su=.10,fina=.30); nube_p(C,p,N_,A_,Wt,.55,pl); C.eli(ho+A3(.3,0,.3),(4.0,3.9,3.9),k=2.4)
    C.linea([ho,ho+u*6,co-u*4,co],[2.9,2.2,1.7,1.6],1.2); f=A3(0,1,0.); f-=d*(f@d); n=un(f); l=np.cross(n,d); e=un(u-d); t=np.linspace(0,1,40); per=np.interp(t,[0,.08,.25,.55,.85,1],[2.0,2.4,2.5,1.85,1.5,1.5]); X=co+d*lg*t[:,None]; C.linea(X,per*.72,1.0)
    for k in range(12): fa=k/12*6.2832; an=fa+.7*t+.16*np.sin(t*7+k*1.7); ra=per*(.80+.08*math.sin(k*2.1)); q=X+(n*np.cos(an)[:,None]+l*np.sin(an)[:,None])*ra[:,None]; q[:3]=q[:3]*.6+(co-u*1.4)*.4; C.linea(q,np.maximum(per*(.27+.10*math.sin(k*3.7+1)),.30),.22)
    q=[co+e*.5,co+e*1.9-d*.1,co+e*2.8+d*.5]; C.linea(q,[1.3,.95,.35],1.0)
    for g in(-1,1): C.eli(co+np.cross(e,d)*g*1.25+e*.3,(1.0,)*3,k=1.0)
    C.linea([mu-d*3,mu+d*.4],[1.35,1.45],1.0); C.eli(mu-d*.2,(1.6,1.6,1.4),k=1.0)
    n1=un(np.cross(u,A3(0,1,0))); n2=np.cross(u,n1); o=lambda g,q,a:ho+u*g+(n1*math.sin(a)+n2*math.cos(a))*q
    for k in range(15): a=k/15*6.2832; P=pega_(C,suave([o(-3.0,3.2,a-.25),o(-.4,4.3,a),o(3.6,3.7,a+.12),o(8.,2.5,a+.25),o(13.,1.9,a+.40)],5),.03,.8); C.linea(P,np.interp(np.linspace(0,1,len(P)),[0,.3,.7,1],[.22,.68,.48,.16])*(1+.2*math.sin(k*2.3)),.22)
    gx=np.arange(C.D.shape[0])*C.h+C.mn[0]; C.D+=(np.clip((7.6-gx)/3.0,0,1)*2.0)[:,None,None].astype('f4'); return C
def pie_(C,mu,g=5.0):
    q=c.grupo('foot','toe'); V=c.V; F=CARAS[((q[CARAS]>.5)&(V[CARAS][...,0]>0)).all(1)]; P,T,_=densa_m(V,F,3); N=normales(P,T); a=V[np.unique(mh.Q4[mh.G=='joint-r-ankle'])].mean(0); L=(P-a)*[1.0,1.12,1.]; X=L*g+mu; print('pie',X.min(0).round(1),X.max(0).round(1)); X[:,2]=np.where(X[:,2]<mu[2],mu[2]+(X[:,2]-mu[2])*(mu[2]-.15)/max(mu[2]-X[:,2].min(),1e-6),X[:,2]); nube_p(C,X,N,areas(P,T),np.ones((len(P),1)),.7,[((0,0,-9e3),(0,0,1))])
def pierna(C=None):
    """envuelta en su plástico: vueltas apretadas que se sueltan en jirones; el pie, desnudo y negro"""
    C=C or Escultura((-.5,-9,-.6),(14,16,44),H); ho,co,mu,x=c.miembro(C,'T',1,K_,T_,(.15,1,.1),(5.0,5.2,4.8),k=.6,re=.18,su=.09,sem=3,hueso=0,ho=HP_); C.eli(co+A3(0,.6,0),(1.9,1.7,1.8),k=1.0); C.eli(mu,(1.4,1.4,1.3),k=1.0); pie_(C,mu)
    P=suave([ho+A3(0,0,1),ho*.5+co*.5+A3(.2,.9,0),co+A3(0,.3,0),co*.5+mu*.5+A3(0,-1.0,0),mu+A3(0,0,1.0)],12); L=np.linspace(0,1,len(P)); Tn=np.gradient(P,axis=0); Tn/=np.linalg.norm(Tn,axis=1)[:,None]
    C.linea(P[:-6],np.interp(np.linspace(0,1,len(P)-6),[0,.12,.4,.52,.62,.85,1],[4.5,4.4,3.2,2.65,2.7,2.0,1.8]),.8)
    for k in range(56):
        t=.02+.90*k/55; i=min(int(t*(len(P)-1)),len(P)-2); f=t*(len(P)-1)-i; p=P[i]*(1-f)+P[i+1]*f; tg=Tn[i]; a1=un(np.cross(tg,A3(0,1,0))); b1=np.cross(tg,a1); a=np.linspace(0,2*np.pi,33); inc=(1.0 if k%2 else -1.15)*(1.7+.9*math.sin(k*2.7)); o=p+(a1*np.cos(a)[:,None]+b1*np.sin(a)[:,None])*6.0+tg*(inc*np.sin(a+k*.25))[:,None]; ce=p+tg*(inc*np.sin(a+k*.25))[:,None]
        u=np.linspace(0,1,50); Q=o[:,None]*(1-u[None,:,None])+ce[:,None]*u[None,:,None]; d=map_coordinates(C.D,((Q-C.mn)/C.h).reshape(-1,3).T,order=1,mode='nearest').reshape(Q.shape[:2]); j=(d<.05).argmax(1); q=Q[np.arange(33),j]
        if (j==0).any(): continue
        q=gaussian_filter(q[:-1],(1.0,0),mode='wrap'); q=np.concatenate([q,q[:1]]); C.linea(q,np.clip(.20+.13*np.sin(a*2+k*1.3)+.10*math.sin(k*2.1),.05,.42),.30)
    return C
B0,B1,B2=A3(4.4,6.0,56.4),A3(8.0,10.0,49.6),A3(9.6,8.0,44.0)
def bracito(C=None):
    C=C or Escultura((1,1,36),(16,16,60),.10); u=un(B1-B0); d=un(B2-B1); C.linea([B0-u*1.4,B0,B1,B2],[1.3,1.15,.75,.62],.8); C.eli(B1,(.85,)*3,k=.5)
    for k in range(7): a=k*.9; n1=un(np.cross(u,A3(0,0,1))); n2=np.cross(u,n1); o=(n1*math.cos(a)+n2*math.sin(a)); C.linea([B0+o*.8,B0*.5+B1*.5+o*.85,B1+o*.5,B1*.5+B2*.5+o*.5,B2+o*.35],[.2,.34,.2,.26,.12],.14)
    mano_en(C,B2,V3(*un(A3(.10,.25,-.95))),V3(*un(A3(.75,.6,.1))),1,4.6,mano_real([(8,10,6)]+[(16,26,18)]*4,(38,16,4,-8,-22),(1.35,1.3,1.2),.85,(0,0,0),(1,1,1)),.45); return C
def puerta(C=None):
    """media reja de costillas: nace en la bisagra (x=4,4) y cruza hasta el centro; la otra hoja es el espejo corrido media costilla"""
    C=C or Escultura((-3.5,2.5,44),(7.5,17,66),.09); yf=lambda z:np.interp(z,ZF[:,0],ZF[:,1])
    for i in range(8):
        z=61.2-1.78*i; w=3.4*math.sqrt(max(.12,1-((z-54.6)/8.6)**2)); y=yf(z); sa=.9+.9*math.sin((i+.7)/8.4*math.pi); q=suave([A3(w+1.5,y-1.7,z+.9),A3(w+.35,y+.25,z+.45),A3(w*.62,y+.55+sa*.55,z),A3(w*.18,y+.5+sa*.8,z-.55),A3(-.55-.35*(i%2),y+.1+sa*.62,z-1.15)],6); r=np.interp(np.linspace(0,1,len(q)),[0,.25,.6,1],[.42,.56,.44,.03]); C.linea(q,r,.12); AS.append((q,r))
    q=suave([A3(3.4*math.sqrt(max(.12,1-((z-54.6)/8.6)**2))+1.4,yf(z)-1.4,z+.8) for z in np.linspace(61.6,48.4,8)],5); C.linea(q,.62,.5); return C
ZF=np.array([(47.5,6.),(62.,9.)])
def manto_(C=None):
    """el sudario: media rueda de plástico puesta sobre la cabeza. Los rayos nacen en la frente: los de los lados enmarcan el racimo, los de atrás pasan por la coronilla y arrastran cola"""
    C=C or Escultura((-40,-66,-1.2),(40,28,88),float(os.environ.get('HV',.22))); R=9.6; F=[]; col=np.linspace(-1,1,19)   # -1: su izquierda adelante, 0: atrás, 1: su derecha adelante
    esf=lambda a,z:CAB+A3(math.sin(a)*math.cos(z)*R,math.cos(a)*math.cos(z)*R*1.02-.6,math.sin(z)*R+.6)
    p0=CAB+A3(0,R*.60,R*.88)
    def rayo(u):
        s=np.sign(u) if u else 1; w=abs(u); at=1-w; k=ss(0,1,at)   # w=1 borde de adelante, 0 el centro de atrás
        a=np.pi*(1-w*.60); 
        cor=esf(a if w<.98 else a,.95-.35*w)*[s if 1 else 1,1,1]; cor[0]=abs(cor[0])*s; lad=esf(a,.10-.10*w); lad[0]=abs(lad[0])*s*1.03
        nuc=A3(s*(9.2*w**.7),13.6-R*1.18*(1-w)-1.5*w,71.0-2.6*w)   # bajo el racimo, se junta al cuello
        hom=A3(s*(11.5*w**.62),(-9.2-1.0*(1-w))*(1-w**2.2)+4.0*w**2.2,67.6+2.2*w**.8*(1-.25*w))   # hombros y espalda
        me=A3(s*(16.0*w**.75),-13.5+7.0*w**1.6,44.0); ba=A3(s*(22.0*w**.8),-23.0+13.0*w**1.4,18.0); su=A3(s*(27.5*w**.85),-31.0+18*w**1.3,1.2); co=A3(s*(33.0*w**.95*(1-.25*(1-w))),-60.0+42.*w**1.15,.25)
        return [p0+A3(s*w*1.2,0,-w*.3),cor,lad,nuc,hom,me,ba,su,co]
    for i in range(9): F.append([rayo(u)[i] for u in col])
    G=np.array(F); G[1:]=gaussian_filter(G[1:],(0,.8,0),mode='nearest'); r2=np.random.RandomState(9)
    from scipy.interpolate import CubicSpline
    v0=np.linspace(0,1,9); v1=np.linspace(0,1,41); u1=np.linspace(-1,1,57); G=CubicSpline(col,CubicSpline(v0,G,axis=0,bc_type='natural')(v1),axis=1,bc_type='natural')(u1); U_,V_=np.meshgrid(u1,v1)
    U2=U_+.05*np.sin(V_*5+U_*3)+.035*np.sin(V_*11+U_*7+1); N=np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0)); N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9; caida=ss(.30,.55,V_)
    w=(1.5*np.sin(U2*9.5+1.2)+1.1*np.sin(U2*17+V_*2.2+.4))*caida*(1-.5*ss(.85,1,V_))   # paños anchos, desiguales
    for z0,am,an_ in((.335,.75,.030),(.39,.95,.036),(.45,.75,.040),(.52,.45,.045)): w+=am*np.exp(-((V_-z0-.10*(1-U_**2)*(1+.3*np.sin(U_*4+z0*40)))/an_)**2)*np.clip(1.15-np.abs(U_),0,1)**.6   # cunas: la tela que cuelga de hombro a hombro
    G=G+N*w[...,None]; G[...,2]=np.maximum(G[...,2],.2); MG['v']=G
    manto(C,G,r=.36,pl=(13,1.05),pf=(41,.40),roto=.13,k=.5,sem=21,hem=(9,31),ancla=.16,paso=.24,vario=.35); return C
MG={}
def mandil(C=None):
    C=C or Escultura((-13,-2,1),(13,16,50),H); F=[]
    for i,(z,w,y) in enumerate([(45.5,6.0,4.2),(41,6.6,6.0),(36,6.4,7.4),(27,6.2,9.0),(16,6.8,9.2),(5,7.6,9.0)]): F.append([A3(u*w,y-2.6*abs(u)**2.2*(1.4 if i<3 else .7),z) for u in np.linspace(-1,1,9)])
    MG['f']=np.array(F); manto(C,F,r=.30,pl=(6,.95),pf=(20,.26),roto=.34,sem=8,hem=(5,15),ancla=.08,paso=.2); return C
if __name__=='__main__' and VE:
    for k in('hips','spine05'): pass
    print({k:J[k].round(1).tolist() for k in('root','spine04','spine03','spine02','spine01','neck01','neck02','head','upperarm01.R','upperleg01.R')})
    if VE=='c': C=tronco(); ver(C,'suc',[(0,0,105,0,52,0),(35,8,105,0,52,0),(90,5,105,0,52,-4),(180,5,105,0,52,0),(140,25,105,0,52,0),(10,0,50,0,55,-6)],600,760)
    elif VE=='h': C=racimo(); ver(C,'suh',[(a,z,46,0,74,-13) for a,z in((0,0),(40,0),(-60,-10),(180,10),(0,50),(90,0))],600,560)
    elif VE in 'mlbd': C=dict(m=brazo,l=pierna,b=bracito,d=puerta)[VE](); m=C.mn+np.array(C.n)*C.h/2; ver(C,'su'+VE,[(a,8,dict(m=100,l=90,b=45,d=42)[VE],m[0],m[2],-m[1]) for a in(0,60,120,180,240,300)],520,680)
    elif VE=='v': C=manto_(); ver(C,'suv',[(0,4,205,0,38,0),(40,10,205,0,38,10),(90,8,215,0,38,20),(180,12,215,0,38,16),(140,30,215,0,38,16),(0,0,80,0,70,-10)],620,640)
    elif VE=='t':
        from vista3 import colores; C,D_,V_=[Escultura((-40,-66,-1.2),(40,28,88),H) for _ in range(3)]; tronco(C); ZF[:]=[(47.5,map_y(C,46.9)),(62.,map_y(C,63.2))]; racimo(C); B_=Escultura((-40,-66,-1.2),(40,28,88),H); brazo(B_); C.D[:]=np.minimum(C.D,B_.D); del B_; pierna(C); bracito(C); m=C.n[0]//2; o=int(round((2*(0-C.mn[0])/C.h))); ix=np.clip(o-np.arange(C.n[0]),0,C.n[0]-1); C.D[:]=np.minimum(C.D,C.D[ix]); puerta(D_); D_.D[:]=np.minimum(D_.D,D_.D[ix]); manto_(V_); mandil(V_)
        colores('sut',C,[(D_,(.46,.40,.29),dict(r=.4)),(V_,(.42,.47,.46),dict(r=.15))],[(np.array([A3(0,-30,-9),A3(0,-31,-9)]),[.1,.1])],[(0,4,205,0,42,0),(35,6,205,0,42,4),(90,8,215,0,40,16),(180,14,215,0,40,14),(20,0,90,0,62,-6),(-40,30,190,0,42,4)],[],(34,20))
    print(round(time.time()-T0)); sys.exit()

if __name__=='__main__':
    import pickle; parte=os.environ.get('PARTE','')
    piel=lambda:clara((.53,.515,.47),(.265,.255,.25),(.040,.031,.038),(.90,.82,.90))
    plas=tono2((.52,.56,.54),(.30,.335,.33),(.060,.070,.066))
    def tela(P,N,c1,c2,n1,n2,sucio=1.):   # plástico lechoso: hongo y barro que suben del ruedo, cinta y manchas viejas
        c_=plas(P,N,c1,c2,n1,0*n2); z=P[:,2]; q=(np.clip(ss(26,2,z+7*ruido3(P*[.30,.30,.05]+2))*.95+.30*ss(.10,.5,ruido3(P*[.12,.12,.03]+7))*ss(70,20,z),0,1)*sucio)[:,None]; c_=c_*(1-q)+c_*q*np.array((.52,.50,.33)); m=(ss(.30,.6,ruido3(P*[.21,.21,.07]+21))*.35*sucio)[:,None]; c_=c_*(1-m)+c_*m*np.array((.78,.60,.42)); return c_
    tela.hueso=tela.crudo=None
    def viste(f,donde):   # piel arriba, plástico donde está envuelto
        def g(P,N,c1,c2,n1,n2): q=donde(P)[:,None]; return f(P,N,c1,c2,n1,n2)*(1-q)+tela(P,N,c1,c2,n1,n2,.6)*q
        g.hueso,g.crudo=f.hueso,f.crudo; return g
    if parte=='l': t0_=tela; tela=lambda P,N,c1,c2,n1,n2,s_=1.:t0_(P,N,c1*.4+.10,c2*.4+.08,n1,n2,s_)
    if parte=='c':
        C=tronco(); zs=np.linspace(46.9,63.2,2); nq,nn=corte(nk,-9); fy=lambda z:np.interp(z,[47.5,62.],[ZF[0,1],ZF[1,1]])
        g0=viste(pinta(piel(),lambda P:.35*ss(52,44,P[:,2])),lambda P:ss(46.2,45.2,P[:,2]+.5*np.sin(P[:,0]*1.3)))
        zf=np.linspace(47.5,62,12); yf_=np.array([map_y(C,46.9 if z<48 else 63.2 if z>61 else z) for z in zf]); ym=np.interp(zf,[47.5,62],[yf_[0],yf_[-1]])
        def g(P,N,c1,c2,n1,n2):
            c_=g0(P,N,c1,c2,n1,n2); e=((P[:,0]/3.3)**2+((P[:,2]-54.8)/8.0)**2); y=P[:,1]-np.interp(P[:,2],zf,ym); q=np.clip(ss(1.25,.85,e)*ss(1.6,.2,y),0,1)[:,None]*(P[:,1]>-2)[:,None]; la=(np.exp(-((e-1.15)/.35)**2)*ss(-2,0,y)*.75)[:,None]; c_=c_*(1-la)+np.array((.20,.060,.062))*la; return c_*(1-q)+np.array((.060,.014,.020))*(1+1.2*np.clip(c1,0,1))[:,None]*q
        g.hueso=g.crudo=None; saca2(C,g,'su_c',cuerno=asta(AS,1.2),corta=lambda P:fuera(P,nq,nn,14.)); pickle.dump(dict(yf=(map_y(C,46.9),map_y(C,63.2)),nk=nk,J=J),open('su_c.pkl','wb'))
    if parte=='h': C=racimo(); nq,nn=corte(nk,-9); f0=pinta(piel(),lambda P:.30*ss(74,64,P[:,2]))
    if parte=='h':
        def g(P,N,c1,c2,n1,n2):   # ojeras y labios de dormido en cada cara
            c_=f0(P,N,c1,c2,n1,n2)
            for o,M,E,O in CR:
                q=(P-o)@M/E; fr=ss(.3,.6,q[:,1]); w=np.zeros(len(P))
                for s_ in(-1,1): w=np.maximum(w,np.exp(-(((q-[s_*abs(O['l-eye'][0]),q[0,1]*0+.95,O['l-eye'][2]])/[.23,.5,.16])**2).sum(1)))
                w=(w*.70*fr)[:,None]; c_=c_*(1-w)+np.array((.105,.070,.090))*w; l=(np.exp(-(((q-[0,1.05,O['boca'][1]])/[.24,.4,.13])**2).sum(1))*.62*fr)[:,None]; c_=c_*(1-l)+np.array((.15,.085,.105))*l
            return c_
        g.hueso=g.crudo=None; saca2(C,g,'su_h',ruido=.015,fr=1.6,corta=lambda P:dentro(P,nq,nn,14.))
    if parte=='m': C=brazo(); u=un(W_-E_); saca2(C,pinta(piel(),lambda P:.9*ss(2,20,(P-E_)@u),lambda P:ss(8,20,(P-E_)@u)),'su_m')
    if parte=='l': C=pierna(); f_=lambda f:(lambda g:(setattr(g,'hueso',None),setattr(g,'crudo',None),g)[2])(lambda P,N,c1,c2,n1,n2:f(P,N,c1*.45+.06,c2*.5+.06,n1,n2)); saca2(C,viste(f_(pinta(piel(),lambda P:0*P[:,2]+.5,lambda P:ss(8,4,P[:,2]))),lambda P:ss(6.6,7.4,P[:,2])),'su_l')
    if parte=='b': C=bracito(); saca2(C,pinta(piel(),lambda P:.35+.5*ss(50,42,P[:,2]),lambda P:ss(44,40,P[:,2])*.9),'su_b',ruido=.015,fr=1.6)
    if parte=='d': y=pickle.load(open('su_c.pkl','rb'))['yf']; ZF[:]=[(47.5,y[0]),(62.,y[1])]; C=puerta(); h_=lambda P,N,c1,c2,n1,n2:np.array((.46,.41,.31))*(1+.25*n1)[:,None]*(.35+.65*np.clip(.6+c1*2,0,1))[:,None]; h_.hueso=h_.crudo=None; saca2(C,h_,'su_d',ruido=.02,cuerno=lambda P:np.ones(len(P)))
    if parte in('v','f'):
        C=(manto_ if parte=='v' else mandil)(); saca2(C,tela,'su_'+parte,ruido=.03); pickle.dump(MG[parte],open(f'su_{parte}.pkl','wb'))
    print('esculpida',round(time.time()-T0))
