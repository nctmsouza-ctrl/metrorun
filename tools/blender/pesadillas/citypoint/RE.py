# Los Recados: caras del porte de una mano que se deslizan por el piso. Cada una quedó con algo por decir. RE.py <0-3>. 20 u = 1 m, frente +Y
from chico import *; import chico; _T=chico._T
limpia(); q_=int(sys.argv[1]); rn=np.random.RandomState(40+q_); T0=time.time(); H=float(os.environ.get('H',.036)); VE='VE' in os.environ; AS=[]
FA=[ # rasgos, boca abierta, tamaño, inclinación, ladeo
 ([('caucasian-female-old',.9),('universal-female-old-minmuscle-minweight',1),('l-cheek-volume-decr',.7),('r-cheek-volume-decr',.7),('x-cau-eyebrows-left-inner-up',1),('x-cau-eyebrows-right-inner-up',1),('head-oval',.6)],15,1.55,68,8),
 ([('african-male-young',.6),('caucasian-male-young',.4),('universal-male-young-averagemuscle-averageweight',1),('x-cau-eye-left-closure',1),('x-cau-eye-right-closure',1),('head-square',.5),('mouth-scale-horiz-incr',.6)],3,1.75,64,-11),
 ([('asian-female-young',.9),('universal-female-young-minmuscle-averageweight',1),('head-round',.7),('x-cau-eye-left-opened-up',1),('x-cau-eye-right-opened-up',1),('x-cau-eyebrows-left-inner-up',.8),('x-cau-eyebrows-right-inner-up',.8)],9,1.45,74,14),
 ([('caucasian-male-old',.9),('universal-male-old-averagemuscle-maxweight',.8),('nose-hump-incr',.8),('nose-scale-vert-incr',.6),('mouth-angles-down',1),('x-cau-eyebrows-left-down',.8),('x-cau-eyebrows-right-down',.8),('head-rectangular',.6)],0,1.85,62,-5)][q_]
F1,ab,ES,inc,lad=FA; print([k for k,_ in F1 if k not in _T]); F1=[q for q in F1 if q[0] in _T]
C=Escultura((-6.2,-12.6,-.3),(6.2,6.2,5.8),H); Rh=np.array(Euler([R(inc),R(lad),R(lad*.6)]).to_matrix()); hj=V3(0,-.4,1.35*ES/1.6); p1,n1_,d_,OJ=cabeza(F1,ab); p1=p1@Rh.T*ES+hj; n1_=n1_@Rh.T; G=lambda x,y,z:Rh@np.array((x,y,z))*ES+hj
# manto: el borde de la piel ondula y lo lleva, como una raya en el fondo
nT=280; th=np.linspace(0,2*np.pi,nT); no_=4+q_%3
def borde(t,u):
    r0=np.array((1.15*ES,1.25*ES)); a,b=(3.3+.25*q_)*ES/1.6,(4.1-.2*q_)*ES/1.6; at=np.clip(-np.cos(t),0,1)**2   # atrás se alarga
    x=np.sin(t)*(r0[0]+(a-r0[0])*u)*(1-.25*at*u); y=np.cos(t)*(r0[1]+(b-r0[1])*u)-at**2*u**1.4*(4.4+.6*q_)+.1; w=(1-.75*at)*np.sin(t*no_+u*2.2+q_)*.42*u**1.3+.22*(1-.75*at)*np.sin(t*(2*no_+3)+q_*2)*u**2; z=(1.15*(1-u)**1.6)*ES/1.6+.20+np.clip(w,-.02 if False else -.1,1)*1.15; return np.stack([x,y,z],-1)
for v_ in np.linspace(0,1,14):   # la piel sube desde el manto y se cierra contra la quijada: no hay hoyo alrededor
    r_=ES*(1.18-.52*v_); C.linea(np.stack([np.sin(th)*r_,np.cos(th)*r_*1.08+.1,np.full(nT,(1.15+.42*math.sin(v_*1.5))*ES/1.6+.20)+.05*np.sin(th*17+v_*3)],1),.22,.35)
for i in range(11):   # tirantes de piel entre la cara y el manto
    t=i/11*2*np.pi+rn.normal(0,.22); q=[(math.sin(t)*r_*ES,math.cos(t)*r_*1.08*ES+.1,z_*ES/1.6+.2) for r_,z_ in((.60,1.62),(.95,1.52),(1.35,1.0),(1.9,.42))]; C.linea(suave(q,6),np.linspace(.11,.01,19)*rn.uniform(.6,1.3),.42)
for u in np.linspace(0,1,46): C.linea(borde(th,u),.17-.06*u,.16)
C.linea(borde(th,1.),.13+.03*np.sin(th*31),.10)
for i in range(22): t=i/22*2*np.pi+.1; L=borde(np.full(18,t)+.05*np.sin(np.arange(18)*.5),np.linspace(.05,.96,18)); L[:,2]+=.05; C.linea(L,np.linspace(.15,.05,18),.12)   # nervios
C.eli((0,-.2,.55*ES/1.6),(1.5*ES,1.75*ES,.75),k=.8)
def pone(C):
    C.nube(p1,n1_,.35,((0,0,.30),(0,0,1)),borde=1.); C.eli(G(0,-.12,-.05),(.85*ES/1.6,)*3,k=.3)
pone(C)
if VE: ver(C,f're{q_}',[(0,30,24,0,1.5,0),(50,32,24,0,1.5,0),(100,10,24,0,1.5,0)],620,520); print(round(time.time()-T0)); sys.exit()
import fin,comun,pickle
b0,bz,_g=OJ['boca']; bo=G(0,b0-.10,bz-.02)
def crz(P): return np.clip(1.25-np.linalg.norm((P-bo)/[1.1,1,1],axis=1)/(.34*ES),0,1)*(.42 if ab else .18)
b=tono2(*[((.42,.36,.30),(.18,.125,.105),(.024,.013,.013)),((.33,.255,.20),(.135,.090,.072),(.020,.012,.010)),((.45,.41,.36),(.20,.150,.135),(.026,.014,.015)),((.40,.345,.27),(.165,.125,.095),(.022,.015,.012))][q_],crudo=crz)
def to(P,N,c1,c2,n1,n2):
    c=b(P,N,c1,c2,n1,n2); o=np.zeros(len(P))
    for s in(-1,1): d=(P-G(s*abs(OJ['l-eye'][0]),.95,OJ['l-eye'][2]))@Rh/ES; o=np.maximum(o,np.exp(-((d/[.24,.4,.17])**2).sum(1))*.85)
    d=(P-G(0,1.05,-.42))@Rh/ES; w=np.exp(-((d/[.24,.35,.15])**2).sum(1))[:,None]*.6; c=c*(1-w)+np.array((.14,.045,.042))*w; o=o[:,None]; c=c*(1-o)+np.array((.055,.028,.030))*o
    # el manto se vuelve más delgado y rojizo hacia la orilla
    r=np.clip((np.hypot(P[:,0],P[:,1]*(P[:,1]>0)+P[:,1]*(P[:,1]<=0)*.62)-1.5*ES)/(2.2*ES/1.6),0,1)[:,None]; return c*(1-r*.55)+c*np.array((1.0,.62,.54))*r*.55
to.crudo=crz; to.hueso=None; saca2(C,to,f're{q_}_c',ruido=.012,fr=2.2)
X=[('ojo',o) for o in ojos(G,OJ,ES,(0,9,.6))]
if ab>5: X.append(('luz',comun.saco(G(0,b0-.42,bz-.10),.13*ES,2,4)))
L=[]; n=[46,0,60,26][q_]
for i in range(n):   # pelo que barre el piso detrás
    a=rn.uniform(-1.5,1.5); p=G(math.sin(a)*.72,-.20-.45*math.cos(a),.50+.30*math.cos(a)); l=rn.uniform(3.4,8.0); x=p[0]*1.3+rn.normal(0,.35); y=p[1]-1.0; q=suave([p,p+V3(math.sin(a)*.25,-.55,.12),(x,y,1.75),(x*1.1,y-l*.35,.62),(x*.9+rn.normal(0,.3),y-l*.7,.46),(x*.7+rn.normal(0,.5),max(y-l,-12),.36)],7).astype('f8'); comun.mechas(q,np.linspace(0,1,len(q)),lambda k:(np.zeros((len(k),4)),np.zeros((len(k),4))),rn,3,.20,.17,L,onda=.08)
if L: P_=comun.junta(L); X.append(('pelo',(P_[0],P_[1],P_[2],comun.peina(L,P_[3]),comun.tex_mechas((512,1024),3+q_,n=40))))
pickle.dump(X,open(f're{q_}_x.pkl','wb')); print('esculpida',round(time.time()-T0))
