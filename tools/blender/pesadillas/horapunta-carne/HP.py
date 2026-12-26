# La Hora Punta completa: escultura. Una mujer de 13 m que duerme de pie. Del pecho para arriba es ella; para abajo su cuerpo es una sola piel pálida, y por debajo de esa piel está, apretada, toda la gente que no alcanzó a bajarse: la sostienen
# 6 u = 1 m del juego, frente +Y, x>0 = su derecha. Piezas cerradas: cuerpo (hp_c), cara (hp_h), pelo de un lado (hp_p), pelo de atrás (hp_n), brazo (hp_m), manos de la aureola (hp_a). Lo duro (puertas, luces, aureola, escalera): tools/blender/pesadillas/horapunta.py
# VE=c|h|p|n|m|a: greda de una pieza · VE=T: entera en colores · H=.3: rápido · PARTE=...: la guarda. Mismos huesos de siempre: las poses no cambian
from manto import *; import chico; from mathutils import Vector,Matrix; from scipy.ndimage import distance_transform_edt as edt; _T=chico._T
limpia(); T0=time.time(); H=float(os.environ.get('H',.17)); VE=os.environ.get('VE',''); AS=[]
m_=lambda *x:A3(*x)*6.
FEM=[q for q in [('caucasian-female-young',.7),('caucasian-female-old',.25),('universal-female-young-minmuscle-minweight',.45)] if q[0] in _T]
c=Cuerpo(FEM,donde=(0,-7.0,22.6),raiz=(0,0,0),esc=6.1,largo=dict(neck01=1.35,neck02=1.4,neck03=1.4),grueso=dict(neck01=(.92,.92,1),neck02=(.86,.86,1),neck03=(.86,.86,1)),pose=dict(spine03=(-2,0,0),spine02=(-2,0,0),spine01=(-2,0,0),neck01=(-6,0,0),neck02=(-4,0,0)))
J=c.J; SIN=('jaw','head','upperarm','lowerarm','wrist','upperleg','lowerleg','foot'); S_=m_(1.9,-.5,7.7); E_=m_(4.0,.2,5.6); W_=m_(4.1,2.2,3.4); CR2=m_(0,.75,10.35); FIN=m_(3.9,3.6,.8)
# --- la gente: seis posturas, cada una esculpida una sola vez y estampada muchas
def lado(d):   # postura simétrica: lo de la derecha se refleja
    o={}
    for k,(x,y,z) in d.items():
        if k.endswith('.R'): o[k]=(x,y,z); o[k[:-1]+'L']=(x,-y,-z)
        else: o[k]=(x,y,z)
    return o
PO=[lado({'clavicle.R':(0,-18,0),'upperarm01.R':(8,-98,0),'lowerarm01.R':(20,-12,0),'neck01':(14,0,0),'head':(26,0,0),'spine03':(8,0,0),'upperleg01.R':(8,4,0),'lowerleg01.R':(-14,0,0)}),   # los dos brazos arriba, la cara al cielo
    {'clavicle.R':(0,-20,0),'upperarm01.R':(5,-105,0),'lowerarm01.R':(0,-30,0),'upperarm01.L':(55,20,30),'lowerarm01.L':(70,0,40),'spine03':(0,0,12),'spine01':(0,8,10),'head':(8,16,14),'upperleg01.R':(30,0,0),'lowerleg01.R':(-50,0,0),'upperleg01.L':(-6,0,0)},   # uno arriba y el otro cruzado
    {'clavicle.L':(0,18,0),'upperarm01.L':(20,86,0),'lowerarm01.L':(0,40,0),'upperarm01.R':(40,-60,0),'lowerarm01.R':(20,-50,0),'upperleg01.R':(74,-14,0),'lowerleg01.R':(-88,0,0),'upperleg01.L':(16,0,0),'lowerleg01.L':(-30,0,0),'head':(20,-18,0)},   # trepa
    lado({'spine05':(-14,0,0),'spine04':(-14,0,0),'spine03':(-14,0,0),'spine02':(-12,0,0),'neck01':(-14,0,0),'head':(-22,0,0),'upperleg01.R':(104,0,0),'lowerleg01.R':(-118,0,0),'upperarm01.R':(66,26,20),'lowerarm01.R':(50,0,50)}),   # hecho un ovillo
    lado({'neck01':(-10,10,0),'head':(-20,16,0),'upperarm01.R':(-6,34,0),'lowerarm01.R':(16,8,0),'upperleg01.R':(6,-2,0),'lowerleg01.R':(-10,0,0),'spine02':(-8,6,0)}),   # dormido de pie
    lado({'clavicle.R':(10,-8,0),'upperarm01.R':(62,-26,0),'lowerarm01.R':(92,0,-10),'wrist.R':(-40,0,0),'head':(4,0,0),'upperleg01.R':(14,2,0),'lowerleg01.R':(-22,0,0)})]   # empuja la piel con las dos manos
QUE=[[('caucasian-male-young',.7),('universal-male-young-averagemuscle-minweight',.6)],[('caucasian-female-young',.8)],[('caucasian-male-old',.7),('universal-male-old-averagemuscle-minweight',.5)],[('caucasian-female-old',.7)],[('caucasian-male-young',.6)],[('caucasian-female-young',.5),('caucasian-male-young',.3)]]
_G={}
def gente_(i,E=1.2):
    if i not in _G:
        b=Cuerpo([q for q in QUE[i] if q[0] in _T]+[('x-cau-eye-left-closure',1.),('x-cau-eye-right-closure',1.)],pose=PO[i],esc=E); f=np.unique(CARAS); mn,mx=b.P[f].min(0)-1.2,b.P[f].max(0)+1.2; D=Escultura(mn,mx,max(.12,H*.8)); b.nube(D,k=.12,niv=2); _G[i]=D; print('gente',i,(mx-mn).round(1),round(time.time()-T0),flush=True)
    return _G[i]
def estampa(C,i,o,M,k=.5,E=1.,D0=None,F=1.):
    """pone a una persona: o su cadera, M columnas (derecha, frente, arriba)"""
    D=gente_(i); e=np.array([1,F,1])*np.array(np.meshgrid(*[(D.mn[q],D.mn[q]+D.h*(D.n[q]-1)) for q in range(3)],indexing='ij')).reshape(3,-1).T*E@M.T+o; sl,X=C.bloque(e.min(0),e.max(0))
    if sl is None: return
    P=[X[q]-o[q] for q in range(3)]; Q=[((P[0]*M[0,j]+P[1]*M[1,j]+P[2]*M[2,j])/E/(F if j==1 else 1)-D.mn[j])/D.h for j in range(3)]; d=map_coordinates(D.D,np.stack([np.broadcast_to(q,[a.stop-a.start for a in sl]) for q in Q]),order=1,mode='constant',cval=6.)*E*(.5+.5*F)
    if D0 is None: C.une(sl,d.astype('f4'),k)
    else: D0[sl]=np.minimum(np.maximum(D0[sl],.42-d),d)   # la persona nueva se abre un surco en la que tiene detrás: no se derriten una en otra
EJE=np.array([(0.,-.8,3.35,3.2),(.5,-.8,3.0,2.8),(1.6,-1.0,2.45,2.25),(3.0,-1.25,2.0,1.75),(4.4,-1.3,1.72,1.42),(5.6,-1.1,1.72,1.30),(6.6,-.9,1.80,1.20),(7.4,-.62,1.66,1.0),(8.2,-.5,1.2,.75),(8.8,-.4,.6,.5)])*6
def eje(z): return [np.interp(z,EJE[:,0],gaussian_filter(EJE[:,i],.5,mode='nearest')) for i in(1,2,3)]
def borde(z,g,q=1.): y,w,d=eje(z); a=R(g); return A3(math.sin(a)*w*q,y+math.cos(a)*d*q,z),un(A3(math.sin(a)/w,math.cos(a)/d,0))
def campana(C):
    """el bulto de abajo: cono ancho con paños que se abren hacia el suelo"""
    X,Y,Z=[C.mn[i]+C.h*np.arange(C.n[i]) for i in range(3)]; yc,w,d=eje(Z); x=X[:,None,None]/w; y=(Y[None,:,None]-yc)/d; r=np.hypot(x,y); a=np.arctan2(x,y); ab=ss(30,2,Z); f=1+ab*(.055*np.sin(a*11+1.2*np.sin(Z*.12)+.7)+.045*np.sin(a*7-.05*Z+2)+.10*ss(6,0,Z)*np.sin(a*19+3*np.sin(a*3))); D=(r-f)*np.minimum(w,d)*.92; D=np.maximum(D,(Z-53.)[None,None,:]); return D.astype('f4')
# quién va dónde: [ángulo, altura de la cadera (m), postura, 1 de frente / -1 de espalda, ladeo, cuánto sale, giro propio]
_C={}
def reparte():
    r=np.random.RandomState(7); L=[]; u=lambda a:r.uniform(-a,a)
    for k in range(8): L.append((k*45+22+u(4),6.35-.1*(k%2),(0,4,1,5,0,2,4,1)[k],-1 if k in(3,6) else 1,u(16),1.0,u(14))) if 60<(k*45+22)<300 else None
    for k in range(9): L.append((k*40+42+u(4),4.75+.25*(k%2),(1,5,2,0,4,1,5,0,2)[k],-1 if k in(2,7) else 1,u(20),1.02,u(18)))
    for k in range(10): L.append((k*36+16+u(4),3.05+.2*(k%2),(4,1,5,1,0,5,2,4,1,0)[k],-1 if k in(4,8) else 1,u(18),1.03,u(18)))
    for k in range(11): L.append((k*360/11+2+u(4),1.45+.18*(k%2),(1,0,4,1,5,0,4,2,0,1,0)[k],-1 if k==6 else 1,u(12),1.02,u(18)))
    for g,z,i in((15,3.75,0),(-15,3.7,0)): L.append((g,z,i,1,g*.6,1.02,0))   # los que sostienen las puertas por abajo
    return L
def tronco(C=None):
    C=C or Escultura((-28,-28,-.6),(28,24,64),H); B=campana(C); C.D[:]=np.minimum(C.D,B); N=Escultura(C.mn,C.mn+C.h*(np.array(C.n)-1),C.h); c.nube(N,quita=SIN,k=.9); gz=np.arange(C.n[2])*C.h+C.mn[2]; N.D+=(ss(40,30,gz)*6)[None,None,:].astype('f4'); gy=np.arange(C.n[1])*C.h+C.mn[1]; q_=(gy[:,None]-2.0-(10*ss(43,56,gz)**1.6)[None]).astype('f4')[None]; h=np.clip(.5+.5*(N.D-q_)/1.5,0,1); N.D[:]=q_*(1-h)+N.D*h+1.5*h*(1-h)
    ho=C.D.copy()
    def piel_(a,z,h=0.):   # punto de la campana lisa en ese ángulo y altura
        p,n=borde(z,a,1.); t=np.linspace(7,-6,140); v=map_coordinates(ho,((p+n*t[:,None]-C.mn)/C.h).T,order=1,mode='nearest'); return p+n*(t[(v<0).argmax()]+h)
    r=np.random.RandomState(3)
    for k in range(26):   # la piel cae en tendones largos, del pecho al suelo
        a=k*360/26+r.uniform(-2,2); fr=abs((a+180)%360-180)<34; z1=r.uniform(24,29) if fr else r.uniform(34,50); z=np.linspace(.6,z1,16); q=np.array([piel_(a+3.5*math.sin(x*.16+k)+(k%3-1)*4*(1-x/z1),x,.05) for x in z]); C.linea(suave(gaussian_filter(q,(.7,0),mode='nearest'),3),np.interp(np.linspace(0,1,46),[0,.15,.6,1],[.6,.40,.30,.1])*r.uniform(.7,1.2),.35)
    P_=np.full(C.D.shape,6.,'f4')
    for g,z,i,fr,la,q,gi in reparte():
        p,n=borde(z*6,g,q*(1.05 if abs((g+180)%360-180)<55 else 1.0)); up=un(borde(z*6+5,g,1.)[0]-borde(z*6-3,g,1.)[0])*1.; n=un(n-up*(n@up)); f=un(n*fr-up*(n@up)*fr); a=R(la); x=np.cross(f,up); up,x=up*math.cos(a)+x*math.sin(a),x*math.cos(a)-up*math.sin(a); b=R(gi); f,x=f*math.cos(b)+x*math.sin(b),x*math.cos(b)-f*math.sin(b); estampa(C,i,p,np.stack([x,f,up],1),D0=P_,F=.62)
    print('puestos',round(time.time()-T0),flush=True)
    q=ho-5.6; h=np.clip(.5+.5*(P_-q)/1.2,0,1); P_=q*(1-h)+P_*h+1.2*h*(1-h)   # nadie sale más de medio metro: es un relieve, no ramas
    _C['P_']=(P_.copy(),C.mn.copy(),C.h); h=np.clip(.5+.5*(C.D-P_)/.45,0,1); C.D[:]=C.D*(1-h)+P_*h-.45*h*(1-h); k_=1.4; h=np.clip(.5+.5*(C.D-N.D)/k_,0,1); C.D[:]=C.D*(1-h)+N.D*h-k_*h*(1-h)
    # la piel: se tiende de un cuerpo al otro (se agranda y se achica): tapa los huecos y deja las formas
    r=.40; M=C.D<r; de=edt(M).astype('f4')*C.h; cie=r-de; cie=gaussian_filter(cie,.5); z0=ss(52,48,gz)[None,None,:].astype('f4'); C.D[:]=np.where(C.D<6.1,C.D*(1-z0)+np.minimum(C.D,cie)*z0,C.D); print('piel',round(time.time()-T0),flush=True)
    # el hueco de las puertas, con la piel recogida en rodete alrededor del marco
    X,Y,Z=np.meshgrid(*[C.mn[i]+C.h*np.arange(C.n[i],dtype='f4') for i in range(3)],indexing='ij',sparse=True); q=np.maximum(np.maximum(np.abs(X)-7.3,np.abs(Z-40.4)-10.4),-4.6-Y); h=np.clip(.5-.5*(C.D+q)/.5,0,1); C.D[:]=C.D*(1-h)-q*h+.5*h*(1-h)
    L=[]; 
    for a,b,n in(((-8.,29.4),(8.,29.4),16),((8.,29.4),(8.,51.2),20),((8.,51.2),(-8.,51.2),16),((-8.,51.2),(-8.,29.4),20)): L+=[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for t in np.linspace(0,1,n,endpoint=False)]
    L.append(L[0]); P=np.array([A3(x,1.0+.2*math.sin(i*.9),z) for i,(x,z) in enumerate(L)]); C.linea(suave(P,3),1.05+.12*np.sin(np.arange((len(P)-1)*3+1)*.31),1.6)
    for i in range(0,len(L)-1,2):   # tirantes de piel que se agarran del marco
        x,z=L[i]
        if abs(x)>7.5: continue
        o=un(A3(x*1.0,0,(z-40.4)*.75)); q=np.array([A3(x,2.3,z)-o*.9,A3(x,2.0,z)+o*.6,A3(x,1.0,z)+o*2.6,A3(x,-.4,z)+o*4.6]); q[2:]=pega_(C,q[2:],.05,0); C.linea(suave(q,4),[.12]+[.42]*4+[.38]*4+[.28]*3+[.08],.35)
    return C
# --- la cara: dormida, blanca, ladeada; la boca apenas abierta (el hueso man la abre más)
if VE=='T': H=max(H,.24)
FC=[q for q in [('caucasian-female-young',.85),('universal-female-young-minmuscle-minweight',.55),('l-cheek-volume-decr',.15),('r-cheek-volume-decr',.15),('x-cau-eye-left-closure',1.),('x-cau-eye-right-closure',1.),('x-cau-eyebrows-left-inner-up',.55),('x-cau-eyebrows-right-inner-up',.55),('mouth-angles-down',.25)] if q[0] in _T]
ES=6.4; Rh=np.array(Euler([R(-15),R(5),R(4)]).to_matrix()); CB=CR2+A3(0,-1.2,.6); GH=lambda x,y,z:CB+Rh@A3(x,y,z)*ES; HC=GH(0,.35,1.0)
def cara(C=None,fina=1):
    if 'p' not in _C: p,n,_,OJ=cabeza(FC,4); _C.update(p=p,n=n,OJ=OJ)
    p,n,OJ=_C['p'],_C['n'],_C['OJ']; h=.09 if fina else .2; C=C or Escultura(CB-A3(9.5,10,7),CB+A3(9.5,13,18),h); C.nube(p@Rh.T*ES+CB,n@Rh.T,.22,(CB+Rh@A3(0,.15,0)*ES,Rh@A3(0,1,0)),borde=.8)
    if fina: abreboca(C,GH,OJ,ES,an=.20)
    C.linea([GH(0,-.15,-.75),GH(0,.0,.0),GH(0,.05,.6)],[3.1,3.3,3.6],.8); C.eli(GH(0,.02,.85),(4.6,5.2,5.0),k=.8); return C
def craneo():
    if 'D' not in _C: _C['D']=cara(None,0)
    return _C['D']
def pelada(d,h=0.):   # punto del cráneo en una dirección, h por fuera
    D=craneo(); d=un(d); t=np.linspace(11,2,220); v=map_coordinates(D.D,((HC+d*t[:,None]-D.mn)/D.h).T,order=1,mode='constant',cval=6.); return HC+d*(t[(v<0).argmax()]+h)
# --- el pelo: negro, largo, partido al medio; enmarca la cara y cae por los lados de las puertas
def mecha(C,P,r,n=6,k=.22,riza=0,sem=0):
    """mechón: un haz de hebras gruesas que se trenzan apenas y se juntan en la punta"""
    P=suave(P,n); m=len(P); t=np.linspace(0,1,m); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; a=np.cross(T,A3(.2,1,.1)); a/=np.linalg.norm(a,axis=1)[:,None]+1e-9; b=np.cross(T,a); ra=np.interp(t,np.linspace(0,1,len(r)),r); C.linea(P,ra*.62,k)
    for j in range(5): g=j*1.2566+sem+1.6*t+.35*np.sin(t*5+j); C.linea(P+(a*np.cos(g)[:,None]*1.25+b*np.sin(g)[:,None]*.75)*(ra*.72)[:,None],np.maximum(ra*(.36+.10*math.sin(j*2.7+sem)),.10),k)
def lado_p(C=None):
    C=C or Escultura((-2.5,-16,19),(19,18,82),H); r=np.random.RandomState(9); u_=lambda a:r.uniform(-a,a); N=17
    # casquete: el cuero cabelludo ya con pelo, hasta la línea de la frente y la nuca
    D=craneo(); sl,X=C.bloque(CB-A3(9,10,5),CB+A3(9,12,16)); G=np.stack(np.broadcast_arrays(*X),-1).astype('f8'); d=map_coordinates(D.D,np.moveaxis((G-D.mn)/D.h,-1,0),order=1,mode='constant',cval=6.); q=(G-CB)@Rh/ES; ra=np.abs(q[...,0]); li=(q[...,1]-.04-np.where(q[...,2]>.6,(q[...,2]-.6)*1.02,(q[...,2]-.6)*.7)-.10*ss(.35,0,ra))*ES*.7; C.D[sl]=np.minimum(C.D[sl],np.maximum(np.maximum(d-.42,li),(-.75-q[...,2])*ES)); de=lambda th,el:Rh@A3(math.sin(th)*math.cos(el),math.cos(th)*math.cos(el),math.sin(el))
    for k in range(N):   # los de adelante y los lados: salen de la raya y caen por delante del hombro
        v=(k+.5)/N; fi=R(47-88*v); top=Rh@A3(0,math.sin(fi),math.cos(fi)); la=Rh@A3(1,0,0); P=[pelada(top*math.cos(a)+la*math.sin(a),q) for a,q in((.04,.45),(.40,.75),(.80,.85),(1.15,.85),(1.45,.7))]; q=P[-1]; lar=27+9*abs(v-.35)+u_(4)
        P+=[A3(6.0+1.3*v+u_(.3),q[1]*.5+3.6*(1-v)+.6*v,60.5+u_(.8)),A3(8.6+3.4*v+u_(.5),7.8-4.6*v,53.5+u_(.8)),A3(9.9+4.2*v+u_(.6),7.4-4.4*v,44),A3(10.4+4.6*v+u_(.8),7.4-4.2*v+u_(.4),36),A3(10.6+4.4*v+u_(1.4),8.0-3.6*v+u_(.6),lar)]
        mecha(C,np.array(P),[.45,.95,1.1,1.1,1.1,1.1,1.1,.95,.7,.08],sem=k*1.7)
    for k in range(11):   # los de atrás: de la coronilla a la espalda
        v=(k+.5)/11; th=R(100+80*v); P=[pelada(de(th,R(e)),q) for e,q in((78,.4),(52,.8),(24,.85),(-4,.8))]; x=9.6*(1-v)+.5; P+=[A3(x*.62+.2,-3.4-3.2*v,59),A3(x*.95,-6.6-2.6*v+u_(.2),52.5),A3(x+u_(.5),-9.9-1.4*v,46+u_(.5)),A3(x*.95+u_(.8),-11.6-.8*v,37+6*v+u_(4))]
        mecha(C,np.array(P),[.35,.95,1.15,1.15,1.1,1.15,.85,.08],sem=k*2.1)
    for k in range(26):   # mechas finas, sueltas
        v=r.uniform(0,1); fi=R(47-88*v); top=Rh@A3(0,math.sin(fi),math.cos(fi)); P=[pelada(top*math.cos(a)+Rh@A3(1,0,0)*math.sin(a),q) for a,q in((.1,.9),(.6,1.4),(1.35,1.6))]; q=P[-1]; P+=[A3(6.4+1.4*v+u_(.8),q[1]*.55+4.2*(1-v),60),A3(8.8+3.4*v+u_(1),8.6-4.6*v,52.5),A3(10+4.5*v+u_(1.2),8.4-4.6*v,42),A3(10.6+4.6*v+u_(1.8),8.6-4.2*v+u_(.8),r.uniform(20.5,34))]
        P=suave(np.array(P),6); C.linea(P,np.interp(np.linspace(0,1,len(P)),[0,.2,.8,1],[.25,.44,.40,.14]),.2)
    X=C.mn[0]+C.h*np.arange(C.n[0]); C.D[:]=np.maximum(C.D,(-.35-X)[:,None,None]); return C
# --- el brazo: largo, de mujer, con gente aferrada bajo la piel hasta el codo; mano grande de dedos finos
def brazo(C=None):
    C=C or Escultura((3.,-12,.8),(36,30,56),H); ho,co,mu=S_,E_,W_; u,d=un(co-ho),un(mu-co)
    p,N_,A_,Wt,pl=miembro_real(c.V,'D',ho,co,mu,(.4,1,.1),c.R['spine01'].T,(5.8,7.4,(7.0,6.2)),corta=[((.75,0,0),(1,0,0)),((0,0,3.6),(0,0,1))],sem=5,re=.15,su=.08,fina=.30); nube_p(C,p,N_,A_,Wt,.6,pl); C.D+=(np.clip((11.0-np.arange(C.n[0])*C.h-C.mn[0])/4.,0,1)*3.2)[:,None,None].astype('f4'); C.eli(ho+A3(-.8,-.2,.0),(4.9,4.4,4.5),k=2.6); C.linea([ho,ho+u*7,co-u*4,co,co+d*6,mu-d*2,mu+d*.6],[3.7,3.1,2.3,2.2,2.1,1.7,1.7],1.4)
    for k in range(9): a=k/9*6.2832+.3; n1=un(np.cross(d,A3(1,0,0))); n2=np.cross(d,n1); t=np.linspace(-.12,.98,14); q=np.array([co+(mu-co)*x+(n1*math.sin(a+.5*x)+n2*math.cos(a+.5*x))*3.4 for x in t]); C.linea(suave(pega_(C,q,.02,.8),4),np.interp(np.linspace(0,1,53),[0,.3,.8,1],[.12,.42,.36,.12]),.35)   # tendones finos hasta la muñeca
    ad=un(FIN-mu); F=mano_real([(4,10,8)]+[(10+3*i,16,12) for i in range(4)],(42,17,4,-9,-24),(1.75,1.6,1.4),.78,(0,0,0),(1.05,.95,1)); _C['JJ']=mano_en(C,mu,ad,A3(.15,.9,.42),1,6.9,F,.8); return C
FN=dict(c=tronco,h=cara,p=lado_p,m=brazo)
if __name__=='__main__' and VE:
    print({k:J[k].round(1).tolist() for k in('root','spine03','spine01','neck01','neck03','head','upperarm01.R')})
    if VE=='c': C=tronco(); ver(C,'hpc',[(0,2,150,0,30,0),(40,6,150,0,30,0),(90,5,150,0,30,0),(180,5,150,0,30,0),(140,18,150,0,30,0),(15,4,70,4,16,-16),(20,4,45,6,14,-14),(100,4,75,0,24,-14),(170,4,75,0,24,14)],700,760)
    elif VE=='T':
        from vista3 import colores; B=((-37,-28,-1),(37,31,84)); C=Escultura(*B,H); esp=lambda D:D[np.clip(int(round(-2*C.mn[0]/C.h))-np.arange(C.n[0]),0,C.n[0]-1)]; brazo(C); C.D[:]=np.minimum(C.D,esp(C.D)); Q=Escultura(*B,H); tronco(Q); C.D[:]=np.minimum(C.D,Q.D); Q.D[:]=6; cara(Q); C.D[:]=np.minimum(C.D,Q.D); Q.D[:]=6; lado_p(Q); Q.D[:]=np.minimum(Q.D,esp(Q.D))
        colores('hpt',C,[(Q,(.012,.010,.012),dict(r=.35))],[(np.array([A3(0,-60,0),A3(0,-60,1)]),[.1,.1])],[(0,3,190,0,40,0),(35,5,190,0,40,0),(90,5,190,0,40,0),(180,8,190,0,40,0),(145,25,190,0,40,0),(8,-4,42,0,68,-6)],[],(38,25))
    else: C=FN[VE](); m=C.mn+np.array(C.n)*C.h/2; di=float(np.linalg.norm(np.array(C.n)*C.h))*1.25; ver(C,'hp'+VE,[(a,z,di,m[0],m[2],-m[1]) for a,z in((0,0),(40,5),(90,5),(180,5),(240,10),(-40,-20))],560,640)
    print(round(time.time()-T0)); sys.exit()
if __name__=='__main__':
    import pickle; parte=os.environ.get('PARTE',''); r3=lambda P,k,s=0:ruido3(P*k+s)
    def une(f,L):   # cada capa: (peso(P,c1), color)
        def g(P,N,c1,c2,n1,n2):
            c_=f(P,N,c1,c2,n1,n2)
            for w,col in L: q=np.clip(w(P,c1),0,1)[:,None]; c_=c_*(1-q)+np.array(col)*(.75+.5*np.clip(.5+c1,0,1))[:,None]*q
            return c_
        g.hueso=g.crudo=None; return g
    piel=clara((.60,.565,.52),(.315,.275,.270),(.050,.026,.032),(.94,.76,.78)); ES_=lambda P,c,r:np.exp(-(((P-c)/r)**2).sum(1))
    if parte=='c':
        C=tronco(); vino=lambda P,c1:ss(.02,-.22,c1)*.62; pol=lambda P,c1:ss(13,1,P[:,2]+4*r3(P,.18))*.72; am=lambda P,c1:ss(-.05,.45,r3(P,A3(.07,.07,.035),4))*ss(50,30,P[:,2])*.42
        marco=lambda P,c1:ss(2.6,.2,np.maximum(np.maximum(np.abs(P[:,0])-7.3,np.abs(P[:,2]-40.4)-10.4),0))*(P[:,1]>-5)*.62; hoyo=lambda P,c1:((np.abs(P[:,0])<7.6)&(np.abs(P[:,2]-40.4)<10.7))*ss(.2,-1.5,P[:,1])*.95
        P_,mn_,h_=_C['P_']; entre=lambda P,c1:ss(.25,1.5,map_coordinates(P_,((P-mn_)/h_).T,order=1,mode='nearest'))*ss(53,45,P[:,2])*.80   # entre persona y persona, piel oscura y honda: así se leen los cuerpos
        saca2(C,une(piel,[(am,(.215,.165,.185)),(entre,(.085,.052,.062)),(vino,(.095,.028,.036)),(pol,(.155,.130,.105)),(marco,(.24,.085,.080)),(hoyo,(.030,.012,.014))]),'hp_c',ruido=.03)
    if parte=='h':
        C=cara(); O=_C['OJ']; f0=clara((.66,.625,.585),(.40,.365,.360),(.075,.045,.055),(.93,.80,.84))
        def g(P,N,c1,c2,n1,n2):
            c_=f0(P,N,c1,c2,n1,n2); q=(P-CB)@Rh/ES; w=np.zeros(len(P)); la=np.zeros(len(P)); ex=abs(O['l-eye'][0]); ez=O['l-eye'][2]
            for s_ in(-1,1):
                w=np.maximum(w,np.exp(-(((q-[s_*ex,.95,ez])/[.24,.5,.17])**2).sum(1))); x=q[:,0]*s_-ex-.02*np.sin(q[:,2]*9+s_); la=np.maximum(la,np.exp(-((x-.10*(ez-q[:,2]))/(.020+.010*np.sin(q[:,2]*7)))**2)*ss(ez-.03,ez-.10,q[:,2])*ss(ez-1.35,ez-.7,q[:,2])*(q[:,1]>.35))
                la=np.maximum(la,.8*np.exp(-((x+.075+.03*(ez-q[:,2]))/.013)**2)*ss(ez-.05,ez-.10,q[:,2])*ss(ez-.75,ez-.45,q[:,2])*(q[:,1]>.35))
            w=(w*.62)[:,None]; c_=c_*(1-w)+np.array((.115,.070,.090))*w; l=(np.exp(-(((q-[0,1.05,O['boca'][1]])/[.23,.4,.12])**2).sum(1))*.75)[:,None]; c_=c_*(1-l)+np.array((.155,.045,.060))*l
            b=(ss(.62,.40,q[:,1])*np.exp(-(((q-[0,.4,O['boca'][1]-.03])/[.24,.4,.14])**2).sum(1)))[:,None]; c_=c_*(1-b)+np.array((.03,.008,.012))*b; la=(la*.93)[:,None]; return c_*(1-la)+np.array((.020,.012,.016))*la   # dos hilos negros que le bajan de los ojos
        g.hueso=g.crudo=None; saca2(C,g,'hp_h',ruido=.010,fr=1.6); print('ojos',O)
    if parte=='p':
        C=lado_p(); f=lambda P,N,c1,c2,n1,n2:mezcla((.0035,.0030,.0040),(.034,.028,.032),np.clip(.45+c1*2.0+n1*.12,0,1)); g=une(f,[(lambda P,c1:ss(36,24,P[:,2]+3*r3(P,.4))*.35,(.060,.050,.042))]); saca2(C,g,'hp_p',ruido=.02)
    if parte=='m':
        C=brazo(); JJ=_C['JJ']; pickle.dump({str(k):v.tolist() for k,v in JJ.items()},open('hp_m.pkl','wb')); from scipy.spatial import cKDTree as KD; pu=KD(np.array([JJ[d,4] for d in range(1,6)])); mu=W_; ej=un(FIN-W_)
        tinta=lambda P:ss(10.5,2.5,pu.query(P)[0]+1.2*r3(P,.5)); saca2(C,une(pinta(piel,lambda P:.45*ss(30,16,P[:,2])),[(lambda P,c1:ss(0,.5,r3(P,A3(.12,.12,.06),7))*.30,(.23,.170,.190)),(lambda P,c1:tinta(P)*.92,(.028,.020,.026))]),'hp_m',ruido=.02)
    print('esculpida',round(time.time()-T0))
