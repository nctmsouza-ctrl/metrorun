# El Tendido: linieros que la corriente fundió en uno. Un solo hombre enorme colgado entre dos postes, y los postes son sus antebrazos: arriba, en cada codo, la cruceta con sus aisladores; abajo, la mano que trepa.
# Los cables le nacen de la carne como tendones (los que cuelgan los tiende el juego: js/juego/jefe-tendido-cables.js; aquí van las raíces).
# 20 u = 1 unidad del modelo (3,6 m en el juego), frente +Y, x>0 = su derecha. Se guarda por piezas cerradas: tronco (te_c), cabeza (te_h), brazo (te_m0) y pierna (te_m1); el lado izquierdo es el espejo
# VE=c|a|p: vista en greda de una pieza · VE=t: entero, con lo duro de bulto y en colores · H=.3: rápido
from chico import *; from mathutils import Vector,Matrix; import chico; _T=chico._T
limpia(); rn=np.random.RandomState(4); T0=time.time(); H=float(os.environ.get('H',.17)); VE=os.environ.get('VE',''); BM=base_manos(); AS=[]; AB=[]
un=lambda v:np.asarray(v,'f8')/np.linalg.norm(v); A3=lambda *x:np.array(x,'f8')
# ---------- el cuerpo que cuelga: pecho adelante y arriba, la cadera más abajo
MZ=[('caucasian-male-old',.5),('caucasian-male-young',.5),('universal-male-young-maxmuscle-minweight',1)]
c=Cuerpo(MZ,donde=(0,-15.5,24.5),raiz=(-57,0,0),esc=5.0,largo=dict(spine05=1.22,spine04=1.22,spine03=1.1,neck01=1.3,neck02=1.3,neck03=1.15),grueso=dict(root=(.92,.72,1),**{'pelvis.R':(.9,.68,1),'pelvis.L':(.9,.68,1)},spine01=(1.14,1.10,1),spine02=(1.10,1.10,1),spine04=(.74,.76,1),spine05=(.76,.80,1),neck01=(.72,.72,1),neck02=(.60,.60,1),neck03=(.55,.55,1)),
    pose=dict(spine05=(-12,0,0),spine03=(12,0,0),spine01=(10,0,0),neck01=(-8,0,0),neck02=(-2,0,0),neck03=(6,0,0),head=(8,0,0)))
S_=c.J['upperarm01.R'].astype('f8'); C_=c.J['upperleg01.R'].astype('f8'); E_=A3(19.5,2.5,52.5); W_=A3(23.5,15.0,5.4); R_=A3(16.0,-2.5,27.5); K_=A3(15.0,-25.5,4.6); print('hombro',S_.round(1),'cadera',C_.round(1),'largos',[round(float(np.linalg.norm(x)),1) for x in(E_-S_,W_-E_,R_-C_,K_-R_)])
EJ=un((1,-.20,.04)); CZ=E_+A3(0,-.5,1.7)   # la cruceta de cada codo: eje y centro (lado derecho)
AM=dict(brazo=[],cuerpo=[],nuca=[])   # raíces de los cables: (punta, dirección)
def dedos(B,cual,mu,esc,ad,arr=(0,0,1),ga=2.3):
    F_=planta([(0,14,10)]+[(0,30,14)]*4,(44,19,5,-9,-26),(1.55,1.5,1.35),.98,(0,0,0),esc,ad,mu[2],piso=.62); JJ=mano_en(B,mu,ad,(0,0,1),1,esc,F_,.7); z=esc/9
    for q in range(1,6):
        for f in(1,2,3): B.eli(JJ[q,f]+V3(0,0,.30*z),(.98*z,.98*z,.92*z) if f<3 else (.76*z,.76*z,.72*z),k=.6)
        B.linea([JJ[q,1]+V3(0,0,.85*z),JJ[q,1]*.6+mu*.4+V3(0,0,1.45*z),mu+V3(0,0,2.1*z)],[.26*z,.36*z,.42*z],.3)
        a,b=JJ[q,3],JJ[q,4]; v=(b-a)/np.linalg.norm(b-a)*[1,1,.12]; v/=np.linalg.norm(v); w=[b-v*.7*z+V3(0,0,.30*z),b+v*1.2*z+V3(0,0,.30*z),b+v*(.6+ga)*z+V3(0,0,-.30*z)]; B.linea(w,[.76*z,.58*z,.05],.2); AB.append((w,[.74*z,.56*z,.05]))   # garfios de trepar
    return JJ
def raiz_(B,p,d,l=4.2,g=1.05,donde='brazo'):
    """un tendón que sale de la carne y se afina hasta el grueso del cable"""
    p=np.asarray(p,'f8'); d=un(d); q=suave([p-d*2.2,p,p+d*l*.45,p+d*l],6); B.linea(q,np.interp(np.linspace(0,1,len(q)),[0,.35,1],[g*1.25,g,.30]),1.1); AM[donde].append((p+d*l,d))
def extremidad(cual,B=None):
    D_=cual=='a'; ho,co,mu=(S_,E_,W_) if D_ else (C_,R_,K_); lo=np.minimum(np.minimum(ho,co),mu)-10; hi=np.maximum(np.maximum(ho,co),mu)+11; lo[2]=-1.2; B=B or Escultura(lo,hi,H); lg=np.linalg.norm(mu-co); u,d=un(co-ho),un(mu-co)
    g=(5.0,6.0,(6.6,6.2)) if D_ else (4.9,5.4,(5.5,5.2)); rz=c.R['spine01' if D_ else 'root'].T
    m=miembro_real(c.V,'D' if D_ else 'T',ho,co,mu,(-.2,1,.4) if D_ else (.6,.9,.6),rz,g,corta=[((.75,0,0),(1,0,0)),((0,0,3.6),(0,0,1))] if D_ else [((0,0,1.6),(0,0,-1)),((.06,0,0),(1,0,0))],sem=5 if D_ else 3,re=.20,su=.10,fina=.30); p,N_,A_,Wt,pl=m; nube_p(B,p,N_,A_,Wt,.55,pl)
    B.eli(ho+(A3(.6,0,.5) if D_ else 0),(4.1,4.0,4.0) if D_ else (3.9,3.9,3.9),k=2.4)
    n=A3(0,1,0.) if D_ else A3(0,0,1.); n-=d*(n@d); n=un(n); l=np.cross(n,d); e=un(u-d); r=3.1 if D_ else 2.7
    if D_:   # el antebrazo es un poste de tendones torcidos como un cable de acero; se abre arriba en músculo y abajo en la muñeca
        per=lambda t:np.interp(t,[0,.06,.20,.45,.75,.93,1],[2.5,2.9,3.35,2.55,2.0,1.75,1.9]); t=np.linspace(0,1,44); X=co+d*lg*t[:,None]; B.linea(X,per(t)*.80,1.0)
        for k in range(13):
            fa=k/13*6.283; an=fa+1.9*t+.22*np.sin(t*7+k*1.7); ra=per(t)*(.80+.10*math.sin(k*2.1)); q=X+(n*np.cos(an)[:,None]+l*np.sin(an)[:,None])*ra[:,None]; w=per(t)*(.30+.10*math.sin(k*3.7+1)); q[:3]=q[:3]*.6+(co-u*1.5)*.4; B.linea(q,np.maximum(w,.42),.22)
        for k in range(7):   # hebras sueltas que cruzan
            a0=rn.uniform(0,6.28); t2=np.linspace(rn.uniform(.05,.3),rn.uniform(.55,.95),20); an=a0-1.3*t2; q=co+d*lg*t2[:,None]+(n*np.cos(an)[:,None]+l*np.sin(an)[:,None])*(per(t2)*1.13)[:,None]; B.linea(q,.20+.14*np.sin(np.linspace(0,np.pi,20)),.18)
        # la cruceta, metida en el codo: nudos de carne que la abrazan
        for k,(x,gi,w) in enumerate(((-4.2,.5,.62),(-2.9,-.3,.85),(-1.5,.25,1.05),(.0,-.15,1.15),(1.4,.3,.95),(2.8,-.35,.9),(4.1,.45,.6))):
            y=EJ*x; o=lambda dx,b,z_:CZ+y+EJ*dx*gi+A3(0,b,z_); q=suave([co-u*3.5+y*.35,o(-1.2,2.5,-1.6),o(-.6,2.35,1.4),o(0,.3,2.75+.25*math.sin(k*2)),o(.6,-2.3,1.3),o(1.2,-2.5,-1.8),co+d*4.5+y*.30],6); B.linea(q,np.interp(np.linspace(0,1,len(q)),[0,.25,.5,.75,1],[1.5,w,w*.72,w,1.5]),.55)
        q=[co-u*.4-d*.6+e*1.2,co+e*3.6,co+e*6.6-d*1.6]; 
        AM['brazo'].clear()
        for k in range(8):   # raíces de los cables: del brazo hacia el cuerpo
            f=k/7; P=co+(ho-co)*(.10+.0*f) if k<2 else co+d*lg*(.03+.30*(k-2)/5); s_=A3(-1,-.45,0); o=un(s_-d*(s_@d)); P=P+o*(1.6 if k<2 else per(.03+.30*(k-2)/5)*.75)+un(np.cross(o,d))*(.9*(-1)**k); raiz_(B,P,A3(-.80,-.35-.1*f,-.62),3.6+.8*(k%3==0),1.0-.05*k)
    else:
        q=[co+e*r*.25,co+e*r*.80-d*r*.08,co+e*r*1.35+d*.1*r]
        for a in np.radians([-60,-32,-6,22,50,150,180,210]): o=n*math.cos(a)+l*math.sin(a); B.linea(suave([co+d*lg*.48+o*r*.72,co+d*lg*.74+o*r*.66,mu-d*1.2+o*r*.62,mu+o*r*.52],5),np.interp(np.linspace(0,1,16),[0,.4,1],[.10,.40,.30]),.60)
        B.linea([mu-d*r*2.2,mu],[r*.52,r*.52],1.0)
    B.linea(q,[r*.42,r*.27,r*.05],1.0); AB.append((q[1:],[r*.25,r*.05]))   # el hueso del codo rompe la piel
    if not D_:
        for g_ in(-1,1): f=np.cross(e,d)*g_; B.eli(co+f*r*.45+e*r*.10,(r*.34,)*3,k=1.0)
    B.eli(mu,(1.95,1.8,1.7) if D_ else (1.7,1.6,1.5),k=1.2)
    JJ=dedos(B,cual,mu,6.6 if D_ else 5.4,(.17,.92,-.40) if D_ else (.36,.86,-.40))
    np.save('te_mano_%s.npy'%cual,np.array([dict(JJ=JJ,ho=ho,co=co,mu=mu)],object),allow_pickle=True); return B
def pega_(C,P,h=0.,sua=1.0):   # lleva una línea a la piel que ya está esculpida
    P=np.array(P,'f8'); m=lambda Q:map_coordinates(C.D,((Q-C.mn)/C.h).T,order=1,mode='nearest')
    for _ in range(7): d=m(P); G_=np.stack([m(P+e)-m(P-e) for e in np.eye(3)*.5],1); G_/=np.linalg.norm(G_,axis=1)[:,None]+1e-6; P=P-G_*np.clip(d-h,-1.2,1.2)[:,None]
    return gaussian_filter(P,(sua,0),mode='nearest') if sua else P
def helecho(C,p,d,l,sem,niv=0,out=None):
    """la marca que deja un rayo en la piel: ramas que se abren y se van afinando. [(línea, grosor)]"""
    out=[] if out is None else out; r=np.random.RandomState(sem); p=np.array(p,'f8'); d=np.array(d,'f8'); d/=np.linalg.norm(d); L=[p]; paso=.38; n=max(4,int(l/paso)); gi=0
    for i in range(n):
        gi=gi*.72+r.normal(0,.20); q=pega_(C,p[None],0,0)[0]; g=np.array([pega_(C,(q+e)[None],0,0)[0]-q for e in np.eye(3)*.02]); N=np.cross(g[0]+1e-9,g[1]+1e-9)+np.cross(g[1],g[2])+np.cross(g[2],g[0]); N/=np.linalg.norm(N)+1e-9; t=d-N*(d@N); t/=np.linalg.norm(t)+1e-9; t=t*math.cos(gi*.5)+np.cross(N,t)*math.sin(gi*.5); d=t; p=pega_(C,(q+t*paso)[None],0,0)[0]; L.append(p)
        if niv<3 and i>1 and r.rand()<(.36,.34,.26)[niv]: a=r.choice((-1,1))*r.uniform(.45,.95); helecho(C,p,t*math.cos(a)+np.cross(N,t)*math.sin(a),l*r.uniform(.28,.55)*(1-.4*i/n),sem*7+i+niv*101,niv+1,out)
    out.append((np.array(L),(.125,.085,.06,.045)[niv])); return out
def _pliegues(C,am,cen=None,rad=9.):
    """haces de carne que bajan desde el crucificado; con cen, solo alrededor de esa articulación, para que la extremidad calce con el tronco"""
    ix=np.nonzero(np.abs(C.D)<2.2); P=np.stack(ix,1)*C.h+C.mn
    if cen is not None: d=np.linalg.norm(P-cen,axis=1); k=d<rad; ix=tuple(i[k] for i in ix); P=P[k]; am=am*np.clip((rad-d[k])/2.5,0,1)
    r_=np.hypot(P[:,0],P[:,1]-3.5); w=ruido3(np.c_[P[:,0]*.13,P[:,1]*.13,P[:,2]*.09]); th=np.arctan2(P[:,0],P[:,1]-3.5)+w*.16*np.clip(r_/6,0,1); n2=ruido3(np.c_[P*.21+31]); f1=np.abs(np.sin(th*17+w*2.0))**.55; f2=np.abs(np.sin(th*43+w*5))**.7
    am=am*np.clip((43.5-P[:,2])/2.5,0,1)*np.clip(r_/4-.6,0,1)*np.clip((r_-1)/9,.35,1.15); C.D[ix]-=(am*((f1-.72)*(.62+.35*n2)+(f2-.6)*.17)).astype('f4')
# ---------- el tronco: un hombre entero, sin brazos ni piernas, abierto por delante
def tronco(C=None):
    global LUZ,nk,hj
    C=C or Escultura((-15,-27,10),(15,20,56),H); AS.clear()
    c.nube(C,quita=('jaw','head','upperarm','lowerarm','wrist','upperleg','lowerleg','foot'),k=.9); c.costillas(C,12,5.0,1.7,r=.13,k=.055,sale=.055,fin=20); c.clavi(C,.115); c.cadera(C,.12); sf=lambda z,a,h=0.:(lambda q:c.mapa(q[0]+q[1]*h)[0] if np.isfinite(q[0]).all() else np.full(3,np.nan))(c.radio(z,a))
    def tira(L,r,k=.30,h=.03,n=9):   # un haz que sigue la piel: L=[(alto, ángulo)] del cuerpo en reposo
        L=np.array(L,'f8'); u=np.linspace(0,1,n); t=np.linspace(0,1,len(L)); z,a=np.interp(u,t,L[:,0]),np.interp(u,t,L[:,1]); P=np.array([sf(x,y,h) for x,y in zip(z,a)]); P=P[~np.isnan(P).any(1)]
        if len(P)>3: P=gaussian_filter(P,(.8,0),mode='nearest'); C.linea(suave(P,4),np.interp(np.linspace(0,1,(len(P)-1)*4+1),np.linspace(0,1,len(r)),r),k)
    for s in(-1,1):
        m=A3(s,1,1); C.eli(S_*m+A3(-s*.8,0,-.2),(3.9,3.7,3.7),k=2.4); C.eli(C_*m+A3(-s*.4,.2,.0),(3.3,3.4,3.4),k=2.6)
        for k in range(11): t=k/10; tira([(1.25+2.5*t,s*171),(2.3+1.75*t,s*(140-8*t)),(3.5+.95*t,s*(112-4*t)),(4.35+.2*t,s*(94+4*t))],[.10,.40,.52,.24],.26,.0)          # dorsal ancho
        for k in range(8): t=k/7; tira([(3.0+2.0*t,s*173),(3.9+1.0*t,s*150),(4.75+.25*t,s*(124-6*t))],[.10,.48,.18],.25,.04)          # trapecio
        for a_,r_ in((167,.62),(158,.46)): tira([(.9,s*a_),(2.2,s*(a_-1)),(3.6,s*(a_+2)),(4.6,s*(a_+5))],[.30,r_,r_,.16],.28,.04,14)       # los cordones del espinazo
        for k in range(7): t=k/6; tira([(3.95-2.0*t,s*52),(4.15-1.9*t,s*70),(4.5-1.75*t,s*92)],[.08,.50,.16],.25,.05)       # serrato
        for k in range(8): t=k/7; tira([(4.95-1.3*t,s*20),(4.95-.95*t,s*38),(4.75-.40*t,s*62)],[.12,.56,.24],.26,.04)          # pectoral
        for k in range(7): t=k/6; tira([(1.35-1.0*t,s*166),(.95-.85*t,s*138),(.35-.35*t,s*106)],[.18,.55,.22],.30,.03)        # glúteo
        for k in range(9):   # deltoides: haces de la clavícula al brazo
            a=R(-70+k*20); v=un(E_-S_); n1=un(np.cross(v,A3(0,0,1))); n2=np.cross(v,n1); o=lambda g,q:S_+v*g+(n1*math.sin(a)+n2*math.cos(a))*q; P=np.array([o(-4.6,2.6),o(-1.2,4.3),o(2.6,3.6),o(6.5,2.2)])*m; P=pega_(C,suave(P,4),.02,.8); C.linea(P,np.interp(np.linspace(0,1,len(P)),[0,.4,1],[.10,.60,.12]),.20)
        for k in range(9):   # tendones que bajan del espinazo y amarran la cadera al muslo
            t=k/8; P=c.mapa([(s*.12,-.95,2.6-1.9*t),(s*(.55+.2*t),-1.0,2.1-1.75*t),(s*1.15,-.62,1.45-1.45*t)]); P=np.vstack([P,(C_*m+A3(s*(2.6-1.2*t),1.6-3.2*t,1.6-1.6*t))[None]]); P=pega_(C,suave(P,4),-.02,.8); C.linea(P,np.interp(np.linspace(0,1,len(P)),[0,.3,.8,1],[.16,.52,.44,.12]),.26)
    # el pecho abierto como un farol: las costillas se abren y adentro queda la descarga
    b=c.mapa([(0,.52,3.35)])[0]; ej=un(c.mapa([(0,.52,4.3)])[0]-c.mapa([(0,.52,2.4)])[0]); fr_=un(c.mapa([(0,1.2,3.35)])[0]-b); T=[b+ej*t for t in np.linspace(-4.6,4.4,9)]
    C.linea([p+fr_*(.6) for p in T],[1.2,2.3,2.9,3.2,3.3,3.2,2.8,2.0,1.0],.7,resta=True); C.linea([p+fr_*3.2 for p in T],[1.0,2.0,2.6,2.9,3.0,2.9,2.4,1.6,.8],.7,resta=True); LUZ=[(b+fr_*.4,2.15)]
    for i in range(9):
        t=i/8; z=4.55-2.35*t; ab=.34+.16*math.sin(t*2.6)
        for s in(-1,1):
            q=c.mapa([(s*(1.12-.10*t),.30,z-.05),(s*(.98-.06*t),.92,z-.22),(s*(.66+ab*.25),1.28+ab*.35,z-.36),(s*(.36+.10*(i%2)),1.42+ab*.55,z-.44),(s*(.12+.12*((i+(s>0))%2)),1.30+ab*.60,z-.50)]); q=suave(q,6); r_=np.interp(np.linspace(0,1,len(q)),[0,.3,.7,1],[.72,.66,.50,.07]); C.linea(q,r_,.30); AS.append((q[10:],r_[10:]))
    # el espinazo, con las vértebras levantadas; en tres de ellas va la loza de los bornes
    global BO; ES_=c.espina(C,alto=.40,r=.14,n=17,AS=AS); BO=[(ES_[i][0]+ES_[i][1]*.8,ES_[i][1]) for i in(12,9,6)]
    for p,d in BO: C.linea([p-d*2,p+d*.5],[1.5,1.15],1.0)
    # raíces de los cables en el lomo y en la nuca
    for k in AM: 
        if k!='brazo': AM[k].clear()
    for k in range(8):
        f=k/7; z,a=[(4.85,150),(4.55,128),(4.1,150),(3.6,122),(3.0,146),(2.3,120),(1.5,142),(.7,122)][k]; p,nn=c.radio(z,a); P,Q=c.mapa([p,p+nn*.6]); dd=un(un(Q-P)*.8+A3(.75,.25,.75)); raiz_(C,P,dd,3.4+.8*(k%2),1.0,'cuerpo')
        w=AM['cuerpo'].pop(); m=A3(-1,1,1); raiz_(C,P*m,dd*m,3.4+.8*(k%2),1.0,'cuerpo'); AM['cuerpo'].pop(); AM['cuerpo'].append(w)
    hj=c.J['head'].astype('f8'); nk=suave([c.J['spine01>'],c.J['neck01>'],c.J['neck02>'],hj],8).astype('f8'); print('cabeza',hj.round(2),'luz',LUZ[0][0].round(1)); cuello_(C); return C
def cuello_(C):
    L=np.linspace(0,1,len(nk)); C.linea(nk,np.interp(L,[0,.3,.7,1],[2.5,2.3,2.0,1.75]),1.3); T=un(nk[-1]-nk[0]); D=np.cross(T,(1,0,0)); D=-D if D[2]>0 else D; C.linea(nk[1:-3]+D*np.linspace(1.9,.9,len(nk)-4)[:,None],np.linspace(2.0,1.25,len(nk)-4),1.6); cuerdas(C,nk,2.45,1.75,(1,0,0),k=.6,vert=True)
FC=[('caucasian-female-young',.45),('caucasian-male-young',.45),('universal-male-young-minmuscle-minweight',1),('l-cheek-volume-decr',.9),('r-cheek-volume-decr',.9),('x-cau-eye-left-closure',.9),('x-cau-eye-right-closure',.9),('x-cau-eyebrows-left-inner-up',.8),('x-cau-eyebrows-right-inner-up',.8),('mouth-scale-horiz-decr',.3)]; FC=[q for q in FC if q[0] in _T]; ESC=3.45
def rostro():
    global G,OJ,Rh,pone
    Rh=np.array(Euler([R(-16),0,R(7)]).to_matrix()); p1,n1_,d_,OJ=cabeza(FC,7); p1=p1@Rh.T*ESC+hj; n1_=n1_@Rh.T; G=lambda x,y,z:Rh@np.array((x,y,z))*ESC+hj
    def pone(C):
        C.nube(p1,n1_,.3,(G(0,-.05,-.85),Rh@np.array((0,.3,.95))),borde=1.); C.eli(G(0,-.05,-.1),(1.4,1.9,1.8),k=.5)
def duro_bulto(K,L_,M_,G_):
    """lo duro y los cables, de bulto, solo para mirar la silueta"""
    def cable(a,b,cae=3.,r=.34,n=28): t=np.linspace(0,1,n); q=a+(b-a)*t[:,None]; q[:,2]-=cae*4*t*(1-t); K.linea(q,r,.05)
    PT={}
    for s in(-1,1):
        m=A3(s,1,1); cz=CZ*m; ej=EJ*m
        for a,b in((-.7,-.85),(-.7,.85),(.7,-.85),(.7,.85)): M_.linea([cz-ej*10.5+A3(0,a,b),cz+ej*10.5+A3(0,a,b)],.95,.12)
        PT[s]=[]
        for x,l in((-8.4,4.4),(-5.4,0),(0,5.2),(8.4,4.4)):
            if not l: continue
            p=cz+ej*x+A3(0,0,1.6+(1.2 if x==0 else 0)); t=np.linspace(0,1,41); w=np.abs(np.sin(t*np.pi*4)); L_.linea(p+A3(0,0,l)*t[:,None],1.35*(.42+.58*w**.6)*np.interp(t,[0,.8,1],[1,.85,.5]),.05); PT[s].append(p+A3(0,0,l*.85))
        for (a,_),(b,_) in zip(AM['brazo'],AM['cuerpo']): cable(a*m,b*m,1.6)
    for i in range(3): cable(PT[-1][i],PT[1][i],(6,9,12)[i],.36)
    G_.eli(LUZ[0][0],(LUZ[0][1],)*3,k=.1)
if __name__=='__main__':
    if VE in('a','p'):
        B=extremidad(VE); m=(B.mn+(np.array(B.n)*B.h)/2); ver(B,'te'+VE,[(-90,30,120,m[0],m[2]-2,-m[1]),(150,40,120,m[0],m[2]-2,-m[1]),(30,30,60,m[0],m[2]+16,-m[1])],700,680)
    elif VE=='c':
        C=tronco(); rostro(); pone(C); ver(C,'tec',[(20,40,85,0,38,2),(180,52,85,0,38,8),(95,38,85,0,38,6),(-35,14,85,0,36,2),(10,48,42,0,45,-4),(-140,60,80,0,38,8),(10,-28,60,0,32,-6),(40,10,55,0,36,-4),(35,8,34,0,47,-5)],700,640)
    elif VE=='h':
        B=Escultura(c.J['head'].astype('f8')-A3(6.5,8,9),c.J['head'].astype('f8')+A3(6.5,6,6),.08); hj=c.J['head'].astype('f8'); nk=suave([c.J['spine01>'],c.J['neck01>'],c.J['neck02>'],hj],8).astype('f8'); rostro(); c.nube(B,quita=('jaw','head','upperarm','lowerarm','wrist','upperleg','lowerleg','foot','root','pelvis'),k=.9); cuello_(B); pone(B); ver(B,'teh',[(a,z,34,*(c.J['head'][[0,2]]-(0,1)),-c.J['head'][1]) for a,z in((0,42,),(40,44),(90,40),(180,46),(0,30),(-50,34))],700,640)
    elif VE=='t':
        from vista3 import colores; B=[Escultura((-34,-33,-1.2),(34,31,63),H) for _ in range(5)]; C,K,L_,M_,G_=B; tronco(C); rostro(); pone(C); extremidad('a',C); extremidad('p',C); m=C.n[0]//2; D=C.D; o=int(round((2*(0-C.mn[0])/C.h))); ix=np.clip(o-np.arange(C.n[0]),0,C.n[0]-1); D[:]=np.minimum(D,D[ix]); duro_bulto(K,L_,M_,G_)
        colores('tet',C,[(K,(.018,.017,.017),dict(r=.42)),(L_,(.30,.13,.065),dict(r=.16,b=1.)),(M_,(.115,.085,.062),dict(r=.85)),(G_,(1,1,1),dict(r=.5,e='#bfe0ff',ei=1.6))],AS+AB,[(32,24,185,0,28,0),(0,12,185,0,28,0),(90,18,185,0,28,0),(205,46,185,0,28,0),(20,8,75,0,36,-8),(150,70,95,0,34,8)],LUZ,(34,20))
    if VE: print(round(time.time()-T0)); sys.exit()
    import pickle,comun
    CLA=lambda **k:tono2((.44,.405,.35),(.215,.175,.155),(.030,.020,.018),**k); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    def pinta(f,z0,z1,muneca=None):   # la carne de abajo, más oscura; las manos, carbonizadas
        def g(P,N,c1,c2,n1,n2):
            c=f(P,N,c1,c2,n1,n2); r=ruido3(P*.22+9)
            if z1: q=ss(z0,z1,P[:,2]+r*1.6)[:,None]; c=c*(q+(1-q)*np.array((.80,.62,.56)))
            if muneca is not None: d=np.linalg.norm(P-muneca[0],axis=1); al=((P-muneca[0])@muneca[1]); q=ss(muneca[3],muneca[4],al+r*6)*(ss(muneca[2]+9,muneca[2]+3,d) if muneca[3]>-20 else 1); q=q[:,None]*.96; c=c*(1-q)+(np.array((.011,.0095,.0095))+c*.05)*q
            return c
        g.hueso,g.crudo=f.hueso,f.crudo; return g
    if VE in('','G') : pass
    parte=os.environ.get('PARTE','')
    if parte in('a','p'):
        B=extremidad(parte); J=np.load('te_mano_%s.npy'%parte,allow_pickle=True)[0]; ho,co,mu=J['ho'],J['co'],J['mu']; u=(mu-co)/np.linalg.norm(mu-co); el=np.array((0,0,1.)); 
        def cr(P): r=ruido3(P*.16+20)+.4*ruido3(P*.5+3); d=np.linalg.norm(P-ho,axis=1); return np.clip((r*1.7+.22-d/15)*1.5,0,.55)
        fe=[]
        for k in range(4): a=R(90*k+20); w=np.cross(u,(0,0,1)); w/=np.linalg.norm(w); w2=np.cross(u,w); o=w*math.cos(a)+w2*math.sin(a); fe+=helecho(B,mu-u*2.0+o*2.2,-u+o*.1,30 if parte=='a' else 17,40+k)
        v=(co-ho)/np.linalg.norm(co-ho); w=np.cross(v,(0,0,1)); w/=np.linalg.norm(w)
        for k in range(2): a=R(170*k+50); o=w*math.cos(a)+np.cross(v,w)*math.sin(a); fe+=helecho(B,co+o*3.2-v*1.5,-v,13,70+k)
        saca2(B,pinta(CLA(crudo=cr),0,0,(mu,u,9.5,-23,-5) if parte=='a' else (mu,u,9.5,-11,-1.5)),'te_m'+('0' if parte=='a' else '1'),cuerno=asta(AB,1.2)); pickle.dump(fe,open('te_fe_%s.pkl'%parte,'wb'))
    if parte=='c':
        C=tronco(); rostro(); pone(C); nq,nn=corte(nk,-12)
        def cr(P): r=ruido3(P*.13+50)+.45*ruido3(P*.45+7); return np.clip((r*1.7+.02)*1.5,0,.62)*np.maximum(ss(12,5,np.linalg.norm(P-LUZ[0][0],axis=1)+r*2),.55*ss(26,18,P[:,2]))
        fe=[]; o=pega_(C,c.mapa([(0,1.1,4.75)]),0,0)[0]
        for k in range(5): a=R(-80+k*72); fe+=helecho(C,o,(math.sin(a),.4,math.cos(a)*.9),11 if abs(math.cos(a))<.8 else 7,5+k)
        for s in(-1,1):
            m=A3(s,1,1)
            for k in range(2): a=R(150*k+20); fe+=helecho(C,S_*m+A3(0,3.4*math.cos(a),3.4*math.sin(a)),(-s*.6,.3*math.cos(a),-.6*math.sin(a)-.2),13,30+4*k+s)
            for k,(z,g) in enumerate(((4.6,150),(3.6,128),(2.6,148),(1.7,120))): fe+=helecho(C,c.mapa([c.radio(z,g*s)[0]])[0],(s*.4,-.6,-.6),13,50+k*3+s)
        pickle.dump(fe,open('te_fe_c.pkl','wb')); to=pinta(CLA(crudo=cr),19.0,33.0); cla=CLA(); saca2(C,to,'te_c',cuerno=asta(AS,1.2),corta=lambda P:fuera(P,nq,nn,14.0)); del C
        def previo(Q): c.nube(Q,quita=('jaw','head','upperarm','lowerarm','wrist','upperleg','lowerleg','foot','root','pelvis'),k=.9); cuello_(Q)
        cara_fina('te_h',G,OJ,Rh,ESC,pone,cla,nq,nn,previo,lado=7.0,h=.05,r=14.0,ojera=.62,color_o=(.060,.036,.040))
        pickle.dump([('luz',comun.saco(p,r,2,5,(1.25,1.5,.85))) for p,r in LUZ]+[('cab',dict(G0=G(0,0,0),Rh=Rh,hj=hj,ESC=ESC,nk=nk,J={k:np.array(v) for k,v in c.J.items()}))],open('te_x.pkl','wb'))
    js=lambda L:[[[round(float(x),3) for x in q] for q in p] for p in L]; import json
    if parte=='a': json.dump(js(AM['brazo']),open('te_am_a.json','w'))
    if parte=='c': json.dump(dict(cuerpo=js(AM['cuerpo']),bornes=js(BO),luz=[float(x) for x in LUZ[0][0]],cruceta=js([(CZ,EJ)])),open('te_am_c.json','w'))
    print('esculpida',round(time.time()-T0))
