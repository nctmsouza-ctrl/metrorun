# El Tendido: linieros que la corriente fundió en uno. Un crucificado en la cruceta, y debajo el cuerpo que lo carga: cuatro extremidades de trepador con hombro, codo, muñeca y dedos que se agarran.
# 20 u = 1 unidad del modelo (3,6 m en el juego), frente +Y, x>0 = su derecha. Se guarda por piezas cerradas: tronco (te_c), cabeza (te_h), brazo (te_m0) y pierna (te_m1); el lado izquierdo es el espejo
# VE=c|a|p: vista en greda del tronco, del brazo o de la pierna, sin guardar · H=.3: rápido
from chico import *; from mathutils import Vector,Matrix; import chico; _T=chico._T
limpia(); rn=np.random.RandomState(4); T0=time.time(); H=float(os.environ.get('H',.17)); VE=os.environ.get('VE',''); BM=base_manos(); AS=[]; AB=[]
sys_=sys
# ---------- medidas del esqueleto (las mismas de TEN_HUESOS en js/juego/jefe-tendido-vista.js)
S_=V3(8.6,7.5,36.0); W_=V3(20.0,20.5,5.6); C_=V3(6.6,-17.0,34.0); K_=V3(18.5,-26.0,5.2)
def codo(a,b,l1,l2,polo):
    a,b=a.astype('f8'),b.astype('f8'); t=b-a; d=np.linalg.norm(t); t/=d; n=np.array(polo,'f8'); n-=t*(n@t); n/=np.linalg.norm(n); x=(l1*l1+d*d-l2*l2)/(2*d); return a+t*x+n*math.sqrt(max(0,l1*l1-x*x))
E_=codo(S_,W_,22,23.5,(.85,-.55,.35)); R_=codo(C_,K_,21,22,(.75,.75,.45)); print('codo',E_.round(1),'rodilla',R_.round(1))
RT=[(1,0,0),(0,.80,-.60),(0,.60,.80)]; RD=[(1,0,0),(0,.25,-.97),(0,.97,.25)]
PV=lambda a,b,t:a+(b-a)*t
def extremidad(cual,B=None):
    """una extremidad de carga: músculo de lámina estirado a su hueso, punta de codo afuera y mano de trepador"""
    D_=cual=='a'; ho,co,mu=[x.astype('f8') for x in((S_,E_,W_) if D_ else (C_,R_,K_))]; lo=np.minimum(np.minimum(ho,co),mu)-9.5; hi=np.maximum(np.maximum(ho,co),mu)+10.5; lo[2]=-1.2; B=B or Escultura(lo,hi,H)
    if D_: m=miembro_real(FU,'D',ho,co,mu,(-.2,1,.3),RD,((6.2,7.2,6.8),(9.8,9.6),(9.6,9.2)),corta=[((.95,0,0),(1,0,0)),((0,0,3.9),(0,0,1))],sem=5,re=.19,su=.095)
    else: m=miembro_real(FU,'T',ho,co,mu,(.6,.7,.7),RT,((5.2,5.2,5.4),(5.7,5.5),(5.8,5.6)),corta=[((0,0,2.0),(0,0,-1)),((.15,0,0),(1,0,0))],sem=3,re=.19,su=.095)
    p,N_,A_,Wt,pl=m; nube_p(B,p,N_,A_,Wt,.55,pl); u=(co-ho)/np.linalg.norm(co-ho); d=(mu-co)/np.linalg.norm(mu-co); e=u-d; e/=np.linalg.norm(e); r=4.7 if D_ else 4.0
    B.eli(ho+(V3(0,-.4,-.3) if D_ else 0),(4.9,4.9,4.9) if D_ else (5.0,5.0,5.0),k=3.0); pliegues(B,1.15,ho,8.5)
    q=[co+e*r*.25,co+e*r*.72-d*r*.08,co+e*r*1.12-(d*.42 if D_ else -d*.1)*r]; B.linea(q,[r*.36,r*.25,r*.05],1.1); AB.append((q[1:],[r*.23,r*.05]))   # el hueso del codo rompe la piel
    for g in(-1,1): f=np.cross(e,d)*g; B.eli(co+f*r*.42+e*r*.10,(r*.30,)*3,k=1.0)
    # tendones de la muñeca, tirantes
    n=np.array((0,0,1.)); n-=d*(n@d); n/=np.linalg.norm(n); l=np.cross(n,d)
    for a in np.radians([-60,-32,-6,22,50,150,180,210]): o=n*math.cos(a)+l*math.sin(a); B.linea(suave([co+d*np.linalg.norm(mu-co)*.50+o*r*.62,co+d*np.linalg.norm(mu-co)*.74+o*r*.60,mu-d*1.2+o*r*.56,mu+o*r*.50],5),np.interp(np.linspace(0,1,16),[0,.4,1],[.10,.40,.30]),.60)
    B.linea([mu-d*r*1.3,mu],[r*.40,r*.44],1.0); B.eli(mu,(r*.52,r*.46,r*.44),k=1.1)
    esc=6.6 if D_ else 5.4; ad=(.22,.90,-.40) if D_ else (.42,.82,-.40); F_=planta([(0,14,10)]+[(0,30,14)]*4,(44,19,5,-9,-26),(1.55,1.5,1.35),.98,(0,0,0),esc,ad,mu[2],piso=.62); JJ=mano_en(B,mu,ad,(0,0,1),1,esc,F_,.7); z=esc/9
    for q in range(1,6):
        for f in(1,2,3): B.eli(JJ[q,f]+V3(0,0,.30*z),(.98*z,.98*z,.92*z) if f<3 else (.76*z,.76*z,.72*z),k=.6)
        B.linea([JJ[q,1]+V3(0,0,.85*z),JJ[q,1]*.6+mu*.4+V3(0,0,1.45*z),mu+V3(0,0,2.1*z)],[.26*z,.36*z,.42*z],.3)
        a,b=JJ[q,3],JJ[q,4]; v=(b-a)/np.linalg.norm(b-a)*[1,1,.12]; v/=np.linalg.norm(v); w=[b-v*.7*z+V3(0,0,.30*z),b+v*1.2*z+V3(0,0,.30*z),b+v*2.9*z+V3(0,0,-.30*z)]; B.linea(w,[.76*z,.58*z,.05],.2); AB.append((w,[.74*z,.56*z,.05]))   # garfios de trepar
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
def pliegues(C,am,cen=None,rad=9.):
    """haces de carne que bajan desde el crucificado; con cen, solo alrededor de esa articulación, para que la extremidad calce con el tronco"""
    ix=np.nonzero(np.abs(C.D)<2.2); P=np.stack(ix,1)*C.h+C.mn
    if cen is not None: d=np.linalg.norm(P-cen,axis=1); k=d<rad; ix=tuple(i[k] for i in ix); P=P[k]; am=am*np.clip((rad-d[k])/2.5,0,1)
    r_=np.hypot(P[:,0],P[:,1]-3.5); w=ruido3(np.c_[P[:,0]*.13,P[:,1]*.13,P[:,2]*.09]); th=np.arctan2(P[:,0],P[:,1]-3.5)+w*.16*np.clip(r_/6,0,1); n2=ruido3(np.c_[P*.21+31]); f1=np.abs(np.sin(th*17+w*2.0))**.55; f2=np.abs(np.sin(th*43+w*5))**.7
    am=am*np.clip((43.5-P[:,2])/2.5,0,1)*np.clip(r_/4-.6,0,1)*np.clip((r_-1)/9,.35,1.15); C.D[ix]-=(am*((f1-.72)*(.62+.35*n2)+(f2-.6)*.17)).astype('f4')
# ---------- el tronco
def tronco():
    global c,LUZ,nk,hj
    C=Escultura((-24,-30,19) if not VE=='t' else (-31,-36,-1.5),(24,20,58) if VE!='t' else (31,34,58),H)
    # el que carga: un torso humano de verdad, boca abajo, con la espalda y las costillas marcadas
    MG=[('caucasian-male-old',.6),('universal-male-young-maxmuscle-averageweight',1)]; g=Cuerpo(MG,donde=(0,-17.0,38.3),raiz=(-86,0,0),esc=5.17,largo=dict(spine05=1.02),grueso=dict(spine05=(.90,1,1),spine04=(.86,1,1)),pose=dict(spine05=(-7,0,0),spine03=(9,0,0),spine01=(4,0,0)))
    g.nube(C,quita=('jaw','head','neck','upperarm','lowerarm','wrist','upperleg','lowerleg','foot'),k=1.2); sf=lambda z,a,h=0.:(lambda q:g.mapa(q[0]+q[1]*h)[0])(g.radio(z,a))
    def tira(L,r,k=.35,h=.03,n=9):   # un haz que sigue la piel: L=[(alto, ángulo)] del cuerpo en reposo
        L=np.array(L,'f8'); u=np.linspace(0,1,n); t=np.linspace(0,1,len(L)); z,a=np.interp(u,t,L[:,0]),np.interp(u,t,L[:,1]); P=np.array([sf(x,y,h) for x,y in zip(z,a)]); P=P[~np.isnan(P).any(1)]
        if len(P)>3: P=gaussian_filter(P,(.8,0),mode='nearest'); C.linea(suave(P,4),np.interp(np.linspace(0,1,(len(P)-1)*4+1),np.linspace(0,1,len(r)),r),k)
    for s in(-1,1):
        C.eli((s*7.4,6.6,36.2),(4.3,4.4,4.2),k=3.2); C.eli((s*5.6,-16.8,34.2),(4.0,4.4,4.2),k=3.2)
        for k in range(13): t=k/12; tira([(1.25+2.5*t,s*171),(2.3+1.75*t,s*(140-8*t)),(3.5+.95*t,s*(112-4*t)),(4.35+.2*t,s*(94+4*t))],[.12,.48,.62,.30],.30,.015)          # dorsal ancho
        for k in range(9): t=k/8; tira([(3.0+2.0*t,s*173),(3.9+1.0*t,s*150),(4.75+.25*t,s*(124-6*t))],[.12,.55,.22],.28,.05)          # trapecio
        for a_,r_ in((168,.75),(160,.62),(152,.42)): tira([(.9,s*a_),(2.2,s*(a_-1)),(3.6,s*(a_+2)),(4.6,s*(a_+5))],[.35,r_,r_,.2],.30,.05,14)       # los dos cordones del espinazo
        for k in range(7): t=k/6; tira([(3.95-2.0*t,s*52),(4.15-1.9*t,s*70),(4.5-1.75*t,s*92)],[.10,.58,.20],.28,.06)       # serrato: dedos entre costillas
        for k in range(8): t=k/7; tira([(3.1-1.5*t,s*88),(2.4-1.3*t,s*66),(1.7-1.1*t,s*40)],[.15,.48,.15],.28,.04)          # oblicuo
        for k in range(8): t=k/7; tira([(4.95-1.5*t,s*4),(4.95-1.1*t,s*28),(4.75-.45*t,s*58)],[.22,.66,.30],.30,.05)          # pectoral
        for k in range(8): t=k/7; tira([(1.35-1.0*t,s*166),(.95-.85*t,s*138),(.35-.35*t,s*106)],[.22,.72,.30],.35,.05)        # glúteo
    pega=lambda P,h=0.:pega_(C,P,h)
    C.eli((0,7.6,38.2),(4.8,3.6,4.6),k=3.2)
    g.clavi(C,.095); g.cadera(C,.12)
    esp=suave(np.array([*(g.mapa(g.radio(min(z,5.2),180)[0]*[1,1,0]+[0,0,z])[0] for z in(5.1,4.4,3.6,2.8,2.0,1.3)),(0,-21.8,37.6),(0,-24.0,33.0),(0,-24.6,28.0)]),6).astype('f8'); ne=len(esp); C.linea(esp,np.interp(np.linspace(0,1,ne),[0,.3,.7,.85,1],[.9,1.1,1.5,1.3,.35]),1.2)
    # vértebras: púas de hueso
    for i in range(6,ne-1,2):
        t=i/ne; T=(esp[i+1]-esp[i-1]); T/=np.linalg.norm(T); u=np.cross((1,0,0),T); u=u if u[2]>0 or i>ne*.7 else -u; u=u if u[1]<.2 else -u; l=2.3*math.sin(min(1,t*1.15)*math.pi)**.6+1.0; p=esp[i]+u*np.interp(t,[0,.3,.7,1],[.7,.9,1.1,.3]); w=[p,p+u*l*.55-T*-.35*l,p+u*l+T*.8*l]; C.linea(w,[.95,.55,.07],.7); AS.append((w[1:],[.52,.07])); C.linea([p-V3(1.5,0,.25),p+V3(1.5,0,-.25)],[.42,.42],.6)
    # toda la carne baja en haces desde el crucificado, como si se hubiera ido escurriendo de él
    pliegues(C,1.)
    # la panza abierta: costillas que se cierran como una jaula alrededor de la descarga
    C.eli((0,.6,27.6),(4.7,8.4,4.6),k=1.2,resta=True)
    for i in range(9):
        y=8.2-i*2.05; an=8.0-.18*(i-3)**2
        for s in(-1,1):
            q=suave([(s*an*.98,y-1.0,34.2),(s*(an+.55),y-.4,30.6),(s*(an-1.6),y+.5,26.8),(s*(2.6+.45*(i%2)),y+1.1,24.4+.12*abs(i-3)),(s*(.8+.7*(i%2)),y+1.2,25.0)],6); r_=np.interp(np.linspace(0,1,len(q)),[0,.25,.7,1],[.9,.82,.60,.09]); C.linea(q,r_,.35); AS.append((q[13:],r_[13:]))
            if i<8:
                for _ in range(3): w=q[rn.randint(5,15)]; C.linea([w,w+V3(s*.15,-.9,.2-.3*rn.rand()),w+V3(-s*.1,-2.0,.1)],[.24,.13,.22],.22)   # hebras entre una y otra
    LUZ=[(V3(0,1.2,29.4),2.5)]
    # carne que trepa por el transformador y lo sujeta
    cen=np.array((0,-7.2,44.6)); Rx=np.array(Euler((R(-16),0,0)).to_matrix()); TR=lambda a,r,z:cen+Rx@np.array((math.cos(a)*r,math.sin(a)*r,z))
    C.eli((0,-7.6,39.2),(7.4,7.0,3.0),(-12,0,0),k=2.6)
    for k in range(19):
        an=k*360/19; a=R(an); sg=.20*math.sin(k*2.4); al=[-1.0,2.6,.6,3.8,-1.8,2.9,4.6,.4,3.0,-.6,3.4,1.2,5.0,-1.4,2.2,.2,3.6,-.4,2.0][k]; r=6.5; q=suave([TR(a,r+2.6,-8.4),TR(a+sg*.3,r+.9,-5.6),TR(a+sg,r+.35,(al-5.6)*.5),TR(a+sg*1.6,r+.05,al)],6); C.linea(q,np.interp(np.linspace(0,1,len(q)),[0,.3,.75,1],[1.5,.95,.50,.08]),.8)
    # ---- el crucificado
    MZ=[('caucasian-male-old',.55),('caucasian-male-young',.45),('universal-male-old-maxmuscle-minweight',1)]; no=('jaw','wrist','upperleg','lowerleg','foot')
    CZ=dict(donde=(0,3.0,35.6),raiz=(6,0,0),esc=2.55,largo=dict(**{k+q:v for q in('.R','.L') for k,v in(('upperarm01',1.15),('upperarm02',1.15),('lowerarm01',1.16),('lowerarm02',1.16))},spine05=1.15,spine04=1.15,spine03=1.1,spine02=1.05,neck01=1.35,neck02=1.35,neck03=1.35),grueso=dict(spine04=(.86,.80,1),spine05=(.92,.9,1),neck01=.85,neck02=.8,neck03=.85),
        pose=dict(spine05=(-10,0,0),spine04=(-6,0,0),spine03=(6,0,0),spine02=(8,0,0),spine01=(4,0,0),neck01=(-16,0,0),neck02=(-14,0,3),neck03=(-8,0,4),head=(-6,0,8)))
    PO=CZ.pop('pose')
    for h,t in(('upperarm01','lowerarm01'),('lowerarm01','wrist')):   # los brazos, estirados sobre la cruceta
        c=Cuerpo(MZ,pose=PO,**CZ)
        for q,s in(('.R',1),('.L',-1)):
            d=c.J[t+q]-c.J[h+q]; d/=np.linalg.norm(d); w=V3(s*.98,.17,.10 if h[0]=='u' else -.02).astype('f8') if h[0]=='u' else np.array((s*.99,.02,.06)); w/=np.linalg.norm(w); Q=Vector(d).rotation_difference(Vector(w)).to_matrix(); pa=c.R['shoulder01'+q if h[0]=='u' else 'upperarm02'+q]; M=pa.T@np.array(Q)@pa; PO[h+q]=tuple(np.degrees(Matrix(M.tolist()).to_euler()))
    c=Cuerpo(MZ,pose=PO,**CZ)
    c.nube(C,quita=no+('head',),k=.7); c.costillas(C,11,5.0,1.75,r=.115,k=.05,sale=.045,fin=20); c.clavi(C,.115)
    for s in(-1,1):
        q='.R' if s>0 else '.L'; ho,co,mu=[c.J[k+q].astype('f8') for k in('upperarm01','lowerarm01','wrist')]; print('brazo',ho.round(1),co.round(1),mu.round(1))
        for i,(y,z,r) in enumerate(((.9,.1,.30),(.45,.85,.24),(-.6,.7,.26),(-.9,-.3,.28),(.3,-.95,.30))):   # tendones tirantes, de colgar
            for A_,B_,l in((ho+(co-ho)*.12,co,1.0),(co+(mu-co)*.05,mu,.85)): P_=pega(np.array([A_+(B_-A_)*t+V3(0,y,z)*1.3*l for t in np.linspace(0,1,9)]),-.10); C.linea(suave(P_,3),np.interp(np.linspace(0,1,25),[0,.4,1],[.05,r,.16]),.18)
        C.linea([mu-(mu-co)*.15,mu],[.95,.85],.6); JJ=mano_en(C,mu,V3(s*.45,.42,-.78),V3(s*.55,.45,.6),s,2.9,BM['suelta'](.78),.3); nudos(C,JJ,mu,.17,(s*.5,.5,.5)); garra(C,JJ,.45,.12,.1,AS,(s*.5,.5,.5))
    # de la cintura para abajo se funde: hebras que lo tragan
    for k in range(18):
        a=k/18*6.283; x,y=math.sin(a),math.cos(a); C.linea(suave([(x*3.4,4.6+y*2.3,41.2+1.6*math.sin(k*2.7)),(x*4.3,4.8+y*3.4,37.8),(x*6.6,4.9+y*5.2,34.6+.8*math.sin(k*1.9))],6),np.interp(np.linspace(0,1,13),[0,.5,1],[.08,.55,.85]),.55)
    hj=c.J['head']; nk=suave([c.J['spine01>'],c.J['neck01>'],c.J['neck02>'],hj],8).astype('f8'); print('cabeza',hj.round(2),'hombros',c.J['upperarm01.R'].round(1),'muñeca',mu,'cuello',nk[0].round(1)); cuello_(C); return C
def cuello_(C):
    cuerdas(C,nk,2.0,1.5,(1,0,0),k=.7,vert=True)
FC=[('caucasian-female-young',.45),('caucasian-male-young',.45),('universal-male-young-minmuscle-minweight',1),('l-cheek-volume-decr',.9),('r-cheek-volume-decr',.9),('x-cau-eye-left-closure',.9),('x-cau-eye-right-closure',.9),('x-cau-eyebrows-left-inner-up',.8),('x-cau-eyebrows-right-inner-up',.8),('mouth-scale-horiz-decr',.3)]; FC=[q for q in FC if q[0] in _T]; ESC=3.0
def rostro():
    global G,OJ,Rh,pone
    Rh=np.array(Euler([R(-20),0,R(7)]).to_matrix()); p1,n1_,d_,OJ=cabeza(FC,7); p1=p1@Rh.T*ESC+hj; n1_=n1_@Rh.T; G=lambda x,y,z:Rh@np.array((x,y,z))*ESC+hj
    def pone(C):
        C.nube(p1,n1_,.3,(G(0,-.05,-.85),Rh@np.array((0,.3,.95))),borde=1.); C.eli(G(0,-.05,-.1),(1.4,1.9,1.8),k=.5)
if __name__=='__main__':
    if VE in('a','p'):
        B=extremidad(VE); m=(B.mn+(np.array(B.n)*B.h)/2); ver(B,'te'+VE,[(-90,30,95,m[0],m[2]-2,-m[1]),(150,40,95,m[0],m[2]-2,-m[1]),(30,30,95,m[0],m[2]-2,-m[1])],700,680)
    elif VE=='c':
        C=tronco(); rostro(); pone(C); ver(C,'tec',[(20,40,85,0,38,2),(180,52,85,0,38,8),(95,38,85,0,38,6),(-35,14,85,0,36,2),(10,48,42,0,45,-4),(-140,60,80,0,38,8),(10,-28,60,0,32,-6),(40,10,55,0,36,-4),(35,8,34,0,47,-5)],700,640)
    elif VE=='t':
        C=tronco(); rostro(); pone(C); extremidad('a',C); extremidad('p',C); m=C.n[0]//2; D=C.D; o=int(round((2*(0-C.mn[0])/C.h))); ix=np.clip(o-np.arange(C.n[0]),0,C.n[0]-1); D[:]=np.minimum(D,D[ix]); ver(C,'tet',[(25,14,150,0,27,0),(90,6,150,0,27,0),(205,30,150,0,27,0),(0,4,150,0,27,0),(140,-10,150,0,27,0),(60,55,150,0,27,0)],760,640)
    if VE: print(round(time.time()-T0)); sys.exit()
    import pickle,comun
    CLA=lambda **k:tono2((.44,.405,.35),(.215,.175,.155),(.030,.020,.018),**k); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    def pinta(f,z0,z1,muneca=None):   # la carne de abajo, más oscura; las manos, carbonizadas
        def g(P,N,c1,c2,n1,n2):
            c=f(P,N,c1,c2,n1,n2); r=ruido3(P*.22+9)
            if z1: q=ss(z0,z1,P[:,2]+r*1.6)[:,None]; c=c*(q+(1-q)*np.array((.80,.62,.56)))
            if muneca is not None: d=np.linalg.norm(P-muneca[0],axis=1); al=((P-muneca[0])@muneca[1]); q=ss(-11,-1.5,al+r*6)*ss(muneca[2]+9,muneca[2]+3,d); q=q[:,None]*.96; c=c*(1-q)+(np.array((.011,.0095,.0095))+c*.05)*q
            return c
        g.hueso,g.crudo=f.hueso,f.crudo; return g
    if VE in('','G') : pass
    parte=os.environ.get('PARTE','')
    if parte in('a','p'):
        B=extremidad(parte); J=np.load('te_mano_%s.npy'%parte,allow_pickle=True)[0]; ho,co,mu=J['ho'],J['co'],J['mu']; u=(mu-co)/np.linalg.norm(mu-co); el=np.array((0,0,1.)); 
        def cr(P): r=ruido3(P*.16+20)+.4*ruido3(P*.5+3); d=np.linalg.norm(P-ho,axis=1); return np.clip((r*1.7+.62-d/13)*1.6,0,.72)
        fe=[]
        for k in range(5): a=R(72*k+20); w=np.cross(u,(0,0,1)); w/=np.linalg.norm(w); w2=np.cross(u,w); o=w*math.cos(a)+w2*math.sin(a); fe+=helecho(B,mu-u*2.0+o*2.2,-u+o*.1,17,40+k)
        v=(co-ho)/np.linalg.norm(co-ho); w=np.cross(v,(0,0,1)); w/=np.linalg.norm(w)
        for k in range(4): a=R(90*k+50); o=w*math.cos(a)+np.cross(v,w)*math.sin(a); fe+=helecho(B,co+o*3.2-v*1.5,-v,13,70+k)
        saca2(B,pinta(CLA(crudo=cr),0,0,(mu,u,9.5)),'te_m'+('0' if parte=='a' else '1'),cuerno=asta(AB,1.2)); pickle.dump(fe,open('te_fe_%s.pkl'%parte,'wb'))
    if parte=='c':
        C=tronco(); rostro(); pone(C); nq,nn=corte(nk,-12)
        def cr(P): r=ruido3(P*.13+50)+.45*ruido3(P*.45+7); return np.clip((r*1.7+.10)*1.6,0,.75)*ss(45.5,42.0,P[:,2]+ruido3(P*.4)*1.2)
        fe=[]; o=pega_(C,np.array([(0.,9.,47.2)]),0,0)[0]
        for k in range(9): a=R(-80+k*40); fe+=helecho(C,o,(math.sin(a),.1,math.cos(a)),9.5 if abs(math.cos(a))<.8 else 6.5,5+k)
        for s in(-1,1):
            fe+=helecho(C,(s*5.5,6.0,48.8),(s,0,0),13,30+s)+helecho(C,(s*5.5,4.6,49.4),(s,0,.1),12,33+s)
            for k in range(5): fe+=helecho(C,(s*(3.5+k*.7),8.5-k*3.6,43),(s*.7,.4-.25*k,-.7),15,50+k*3+s)
        pickle.dump(fe,open('te_fe_c.pkl','wb')); to=pinta(CLA(crudo=cr),41.5,46.0); cla=CLA(); saca2(C,to,'te_c',cuerno=asta(AS,1.2),corta=lambda P:fuera(P,nq,nn,6.0)); del C
        def previo(Q): c.nube(Q,quita=('jaw','head','upperarm','lowerarm','wrist','upperleg','lowerleg','foot','root','pelvis'),k=.7); cuello_(Q)
        cara_fina('te_h',G,OJ,Rh,ESC,pone,cla,nq,nn,previo,lado=6.0,h=.045,r=6.0,ojera=.62,color_o=(.060,.036,.040))
        pickle.dump([('luz',comun.saco(p,r,2,5,(1.25,1.5,.85))) for p,r in LUZ]+[('cab',dict(G0=G(0,0,0),Rh=Rh,hj=hj,ESC=ESC,nk=nk,J={k:np.array(v) for k,v in c.J.items()}))],open('te_x.pkl','wb'))
    print('esculpida',round(time.time()-T0))
