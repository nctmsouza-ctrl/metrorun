# El Ariete completo: escultura. Un toro encorvado: la multitud que lo aplastó contra la puerta del metro sigue empujándolo por la espalda, con las manos ya metidas en su joroba.
# La frente son dos hojas de hueso; cerradas llevan calcada la cara que hay detrás, abiertas la muestran, dormida.
# 40 u = 1 unidad del modelo (3,7 m en el juego), frente +Y, x>0 = su derecha. Piezas cerradas: tronco con cuello (ar_c), cara (ar_h), hoja (ar_p), cuerno (ar_k), saco (ar_s), brazo del tope (ar_m), tope (ar_t), brazo izquierdo (ar_i, esculpido a la derecha), pierna (ar_l). Láminas: abrigo de adelante (ar_f) y de atrás (ar_g)
# VE=c|h|p|k|s|m|t|i|l|f|g: greda de una pieza · VE=T: entero en colores · H=.3: rápido · PARTE=...: la guarda. Mismos huesos de siempre (tools/blender/jefes/ariete.py): las poses no cambian
from manto import *; import chico; from mathutils import Vector,Matrix; _T=chico._T
limpia(); rn=np.random.RandomState(4); T0=time.time(); H=float(os.environ.get('H',.17)); VE=os.environ.get('VE',''); AS=[]; AB=[]
MZ=[('caucasian-male-old',.3),('caucasian-male-young',.7),('universal-male-young-maxmuscle-averageweight',1.)]
c=Cuerpo(MZ,donde=(0,-1.0,31.0),raiz=(0,0,0),esc=5.0,largo=dict(spine05=.74,spine04=.74,spine03=.78,spine02=.80,spine01=.80,neck01=.6,neck02=.6,neck03=.6),grueso=dict(root=(1.16,1.12,1),spine05=(1.22,1.22,1),spine04=(1.34,1.30,1),spine03=(1.55,1.45,1),spine02=(1.72,1.55,1),spine01=(1.80,1.60,1),neck01=(1.8,1.8,1),neck02=(1.8,1.8,1),neck03=(1.8,1.8,1)),
    pose=dict(root=(4,0,0),spine05=(-6,0,0),spine04=(-8,0,0),spine03=(-8,0,0),spine02=(-8,0,0),spine01=(-6,0,0)))
J=c.J; S_=A3(14.2,0,48.2); E_=A3(14.2,0,38.2); W_=A3(14.2,.2,28.4); HP_=A3(6.55,0,31.5); K_=A3(6.55,.4,17.1); T_=A3(6.55,-.3,3.6); CB=A3(0,2.6,54.6); SACO=A3(5.6,-10.8,44.8)
SIN=('jaw','head','neck','upperarm','lowerarm','wrist','upperleg','lowerleg','foot')
FC=[q for q in [('caucasian-male-young',.7),('caucasian-female-young',.2),('universal-male-young-minmuscle-minweight',.6),('l-cheek-volume-decr',.7),('r-cheek-volume-decr',.7),('x-cau-eye-left-closure',1.),('x-cau-eye-right-closure',1.),('x-cau-eyebrows-left-inner-up',.8),('x-cau-eyebrows-right-inner-up',.8),('mouth-angles-down',.4)] if q[0] in _T]
ES=4.5; Rh=np.array(Euler([R(-8),0,0]).to_matrix()); CR={}
def rostro(C,E=ES,o=CB,k=.3,rasgos=0):
    p,n,_,OJ=cabeza(FC,rasgos); C.nube(p@Rh.T*E+o,n@Rh.T,k,(o+Rh@A3(0,.15,0)*E,Rh@A3(0,1,0)),borde=.8); CR['OJ']=OJ; return p
def hebra(C,P,r,k=.26,h=.03,n=7):   # tendón: una línea que sigue la piel
    P=pega_(C,suave(P,n),h,.8); C.linea(P,np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(r)),r),k); return P
DOB=[.34,.34,.22,.22,.12,.12]
MANOS=[((10.6,-17,49.8),(.45,.45,.72),1,3.4),((-10.8,-17,48.6),(-.30,.45,.80),-1,3.6),((14.6,-9,45.2),(.15,.6,.6),-1,3.1),((-14.8,-8,44.0),(-.15,.6,.55),1,3.2),((9.6,-8,38.6),(.25,.35,.9),-1,2.9),((-9.8,-7,39.4),(-.2,.4,.9),1,2.9)]
def pel(C,P,h=0.,sua=1.):   # lleva una línea a la piel lisa C.B, tirando rayos desde afuera hacia el eje del tronco: las líneas no se enciman
    P=np.array(P,'f8'); A=np.stack([0*P[:,0],np.interp(P[:,2],[34,46,56],[-.5,-2.5,-3.5]),np.clip(P[:,2],33,53)],1); d=P-A; d/=np.linalg.norm(d,axis=1)[:,None]; t=np.linspace(27,0,220); Q=A[:,None]+d[:,None]*t[None,:,None]
    v=map_coordinates(C.B,((Q-C.mn)/C.h).reshape(-1,3).T,order=1,mode='nearest').reshape(Q.shape[:2]); g=t[(v<0).argmax(1)]; g=gaussian_filter(g,sua,mode='nearest') if sua else g; return A+d*(g+h)[:,None]
def haz(C,P,r,k=.24,h=-.02,n=8):
    P=pel(C,suave(P,n),h); C.linea(P,np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(r)),r),k); return P
def tronco(C=None):
    """tronco de toro: la joroba sube por encima de la cabeza, el cuello sale hacia adelante y termina en el marco de la puerta"""
    C=C or Escultura((-23,-24,22),(23,17,72),H); f=lambda *x:np.array(x,'f8')
    C.eli((0,-.6,33),(7.8,6.8,6.0),k=2); C.eli((0,-.8,38),(7.4,6.6,7.0),k=3); C.eli((0,-1.8,46),(12.6,10.6,9.0),k=4.0); C.eli((0,-7.2,52),(11.4,8.6,9.2),k=4.0); C.eli((0,-2.6,55),(8.4,7.6,7.4),k=3.0)
    for s in(-1,1):
        m=lambda *x:A3(x[0]*s,x[1],x[2]); C.eli(m(12.6,-.3,48.6),(6.0,6.0,5.6),k=3.0); C.linea([m(3,-6,58),m(9,-4,55),m(14,-.8,51)],[4.6,4.6,4.0],2.4); C.eli(m(5.8,-.6,32.4),(4.6,5.6,4.6),k=3.0); C.linea([m(2.8,5.6,46.6),m(8.0,5.8,47.2),m(12.4,3.0,48.2)],[3.0,3.6,3.0],2.2); C.linea([m(2.0,-9.6,34),m(3.0,-10.6,42)],[2.4,2.6],2.5)
    C.linea([A3(0,6.9,45),A3(0,6.2,38),A3(0,6.0,31)],[.7,.6,.6],1.4,resta=True); C.linea([A3(0,-13.5,40),A3(0,-9.5,33)],[.9,.8],1.6,resta=True)
    C.B=C.D.copy()
    for s in(-1,1):
        m=lambda *x:A3(x[0]*s,x[1],x[2])
        for k in range(8): t=k/7; haz(C,[m(.9+.3*t,9.5,50.2-9.4*t),m(4.6,10,50.6-8.6*t),m(8.8,7.6,50.8-6.4*t),m(13.0,5.6,50.4-4.2*t),m(16.8,2.6,49.4-2.6*t)],[.22,.98,.92,.62,.14],.20,.10)   # pecho, en abanico al hombro
        for k in range(6): t=k/5; haz(C,[m(1.0+6.4*t,9,41.2+.8*t),m(1.1+6.2*t,9,37.4),m(1.0+5.2*t,8,33.4),m(.8+3.8*t,7,28.6)],[.16,.80,.74,.40],.22,.08)
        for j in range(4): z=40.6-2.9*j; haz(C,[m(.5,9,z),m(3.2,9,z-.5),m(6.0,8,z+.3)],[.10,.46,.10],.5,-.1)
        for k in range(10): t=k/9; a=.95+.95*t; haz(C,[m(12*math.sin(a-.12),12*math.cos(a-.12),43.0+1.2*t),m(12*math.sin(a),12*math.cos(a),39.0),m(12*math.sin(a+.05),12*math.cos(a+.05),34.6),m(12*math.sin(a-.1),12*math.cos(a-.1),29.0)],[.14,.70,.66,.40])   # costado
        for k in range(7): t=k/6; haz(C,[m(11.2,7-5*t,44.6-4.0*t),m(13.2,2.4-4*t,45.4-4.0*t),m(13.4,-3-3*t,46.6-3.8*t)],[.12,.74,.16],.24,.02)   # serrato
        for k in range(12): t=k/11; e=max(0,.45-t); haz(C,[m(.8,-19+17*t,62.6+.6*t-20*e),m(5.4,-18+15*t,61.0+.4*t-13*e),m(10.4,-14+13.4*t,58.2-9*e),m(14.8,-9+9.4*t,54.6-5*e),m(18.0,-4+4.6*t,51.0-2*e)],[.20,.95,1.0,.66,.14],.22,.12)   # de la joroba al hombro
        for k in range(9): t=k/8; haz(C,[m(1.3,-14,33.0+4.4*t),m(5.4,-14,35.2+3.6*t),m(10.4,-10,37.4+4.8*t),m(14.6,-5,42.6+3.4*t)],[.14,.74,.80,.20],.26)   # dorsal
        for k in range(9): t=k/8; haz(C,[m(10.2,-14,52.0-9.0*t),m(12.6,-12,52.0-8.4*t),m(15.0,-8,51.2-7.2*t),m(17.6,-3,50.0-5.8*t)],[.14,.82,.90,.20],.22,.06)
        for k in range(7): t=k/6; haz(C,[m(.9+4.6*t,-12,36.4-2*t),m(1.4+5.6*t,-11,32.6),m(1.6+5.6*t,-9,28.0)],[.14,.70,.45],.26)
    # marco: el cuello se abre en un rodete donde encajan las hojas
    C.eli((0,-.5,56),(7.8,6.6,8.6),k=1.6); th=np.linspace(0,2*np.pi,65); Rm=np.stack([7.5*np.sin(th),4.2-.7*np.cos(th)**2,56.0+8.3*np.cos(th)],1); C.linea(Rm,1.25+.22*np.sin(th*7)+.12*np.sin(th*17),.9); C.eli((0,7.6,56.0),(6.6,7.2,7.5),k=.6,resta=True)
    for k in range(34):   # cuello tirante hacia el marco
        g=k/34*6.2832; q=A3(math.sin(g),0,math.cos(g)); p0=A3(7.5*q[0],4.4,56+8.3*q[2]); P=[p0+A3(0,.5,0),p0+q*1.0-A3(0,1.6,0),p0+q*1.5-A3(0,4.0,0),p0+q*3.2-A3(0,7.0,0)]; C.linea(pega_(C,suave(P,5),.02,.8),np.interp(np.linspace(0,1,16),[0,.3,.6,1],[.40,.72,.62,.14])*(1+.2*math.sin(k*2.4)),.26)
    for s in(-1,1):   # rodete de carne en la raíz de cada cuerno
        q=A3(s*5.0,1.6,64.6); C.eli(q,(4.2,4.2,3.0),k=1.8)
        for k in range(9): g=k/9*6.2832; o=A3(math.sin(g),math.cos(g),0); C.linea([q+o*4.5-A3(0,0,2.0),q+o*4.2-A3(0,0,.7),q+o*3.6+A3(0,.1,.5)],[.55,.80,.45],.8)
    # espinazo
    for k in range(17):
        t=k/16; z=32.5+30.0*t; y=atras(C,0,min(z,60.5))+(.6 if z<60.5 else 2.6); d=un(A3(0,-1,.15+.9*t)); a=A3(0,y,z); h=1.7+1.2*math.sin(t*3.1); C.linea([a+d*-.4,a+d*h*.5,a+d*h],[1.15,.80,.10],.5); AS.append(([a+d*h*.45,a+d*h],[.70,.08]))
    # hueco de los sacos y las costillas que los enjaulan
    for s in(-1,1):
        q=SACO*A3(s,1,1); C.eli(q+A3(0,.4,0),(4.0,5.0,6.4),k=.9,resta=True); th=np.linspace(0,2*np.pi,41); L=pel(C,np.stack([q[0]+4.5*np.sin(th),0*th-20,q[2]+6.9*np.cos(th)],1),.1,1.5); L[-1]=L[0]; C.linea(L,.80+.14*np.sin(th*8),.7)
        for k in range(5):
            z=q[2]+4.7-k*2.35; w=4.5*math.sqrt(max(.1,1-((z-q[2])/7.2)**2)); e=pel(C,[A3(q[0]-s*(w+.6),-20,z+.7),A3(q[0]+s*(w+1.0),-20,z-.9)],-.3,0); P=suave([e[0],A3(q[0]-s*w*.72,q[1]-3.3,z+.5),A3(q[0]+s*.2,q[1]-4.6,z),A3(q[0]+s*w*.78,q[1]-3.0,z-.5),e[1]],6); r=np.interp(np.linspace(0,1,len(P)),[0,.2,.5,.8,1],[.84,.56,.44,.56,.84]); C.linea(P,r,.35); AS.append((P[4:-4],r[4:-4]))
    empuja(C); return C
def atras(C,x,z):   # superficie de la espalda
    i,k=int(round((x-C.mn[0])/C.h)),int(round((z-C.mn[2])/C.h)); f=np.nonzero(C.D[i,:,k]<0)[0]; return f[0]*C.h+C.mn[1] if len(f) else -9.
def empuja(C):
    """los que venían detrás: antebrazos que salen de su espalda y manos abiertas que todavía lo empujan"""
    F=[mano_real([(4,8,6)]+[(4+2*i,8,6)]*4,(40,17+i,5,-8,-22-i),(1.25,1.2,1.1),.92,(0,0,0),(1,1,1)) for i in range(3)]
    m=lambda Q:map_coordinates(C.B,((np.atleast_2d(Q)-C.mn)/C.h).T,order=1,mode='nearest')
    for i,(p,ad,l,e) in enumerate(MANOS):
        w=pel(C,[A3(*p)]*3,.0,0)[1]; no=un([(m(w+v)-m(w-v))[0] for v in np.eye(3)*1.6]); ad=un(ad); ad=un(ad-no*(ad@no)); a=w+no*2.1; b=a-ad*2.4-no*.1; q=a-ad*5.4-no*3.6
        P=suave([q,b,a],6); C.linea(P,np.interp(np.linspace(0,1,13),[0,.45,1],[1.5,.95,.62])*e/3,.7); n1=un(np.cross(ad,no))
        for h in range(7): f=h*.9; o=n1*math.sin(f)+no*math.cos(f); C.linea(P+o*np.interp(np.linspace(0,1,13),[0,.45,1],[1.1,.8,.5])[:,None],np.interp(np.linspace(0,1,13),[0,.5,1],[.22,.40,.16]),.20)
        mano_en(C,a,V3(*un(ad-no*DOB[i])),V3(*no),l,e,F[i%3],.45)
def cara(C=None):
    C=C or Escultura(CB+A3(-6.6,-2.5,-8),CB+A3(6.6,8,9),.075); rostro(C); C.eli(CB+A3(0,.4,.4),(5.2,2.4,6.2),k=1.4); return C
def hoja(C=None):
    """media puerta. Por fuera, hueso con la cara de él calcada, como si hubiera empujado hasta quedar marcado"""
    C=C or Escultura((-1.2,1.5,45),(9.6,18,67.5),.085); O=A3(0,3.4,56.0)
    C.eli(O,(7.7,7.2,8.8),k=.1); q=CB+A3(0,4.0,-.2); p,n,_,OJ=cabeza(FC,0); E=5.9; k_=p[:,1]>.10; C.nube(p@Rh.T*E+q,n@Rh.T,.9,(q+A3(0,.35*E,0),A3(0,1,0)),borde=1.2)
    for i in range(10):   # nervios de la cara al canto, como barrotes
        g=.42+2.30*i/9; a=A3(4.7*math.sin(g),12,56.2+6.6*math.cos(g)); b=A3(7.4*math.sin(g),7.0,56.0+8.5*math.cos(g)); hebra(C,[a,(a+b)/2+A3(0,1,0),b],[.10,.50,.72],.30,.04,8)
    th=np.linspace(.0,np.pi,40); C.linea(np.stack([7.35*np.sin(th),0*th+5.6,56+8.45*np.cos(th)],1),.95+.16*np.sin(th*13),.5)   # canto
    X,Y,Z=np.meshgrid(*[C.mn[i]+C.h*np.arange(C.n[i],dtype='f4') for i in range(3)],indexing='ij',sparse=True)
    from scipy.ndimage import distance_transform_edt as edt,binary_fill_holes as llena
    C.eli(q+Rh@A3(0,.62,-.55)*E,(2.2,2.3,2.6),k=.6); M=llena(C.D<0); C.D[M]=np.minimum(C.D[M],-.02); de=gaussian_filter(edt(np.pad(M,1))[1:-1,1:-1,1:-1].astype('f4')*C.h,1.6); C.D[:]=np.maximum(C.D,de-1.25)   # cáscara: por dentro queda el molde de su cara
    zs=np.linspace(48.4,63.6,30); y=np.array([adel(C,.6,z) for z in zs]); y=gaussian_filter(y,1.0,mode='nearest'); C.linea(np.stack([0*zs+.45,y-.15,zs],1),.50,.35)   # el burlete
    C.D[:]=np.maximum(C.D,np.maximum(.16-X,4.6-Y)); return C
def adel(C,x,z):
    i,k=int(round((x-C.mn[0])/C.h)),int(round((z-C.mn[2])/C.h)); f=np.nonzero(C.D[i,:,k]<0)[0]; return f[-1]*C.h+C.mn[1] if len(f) else 9.
def cuerno(C=None):
    """cuerno de carnero: sale de la sien, sube, va atrás, baja y vuelve adelante; anillos hondos"""
    C=C or Escultura((1,-15,46),(23,15,75),.12); n=420; u=np.linspace(0,1,n); a=1.15+u*7.3; r=9.3*(1-.60*u**.9)*(.62+.38*ss(0,.14,u)); x=5.0+4.6*np.sin(np.minimum(1,u*2.2)*1.571)+6.2*u**1.5
    P=np.stack([x,-.6+r*np.cos(a),60.0+r*np.sin(a)*.96-1.2*u],1); P[:,2]+=.6; R0=3.5*(1-u**1.35)*(.86+.14*ss(0,.06,u))+.12
    s=np.cumsum(np.r_[0,np.linalg.norm(np.diff(P,axis=0),axis=1)]); f=s/(1.75-.85*u); w=np.abs(np.sin(f*np.pi/1.25+.5*np.sin(f*.7))); C.linea(P,R0*(.72+.32*w**.5),.10); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; ce=A3(0,-.6,60); o=P-ce; o[:,0]=0; o-=T*(o*T).sum(1)[:,None]; o/=np.linalg.norm(o,axis=1)[:,None]
    C.linea(P+o*(R0*.62)[:,None],R0*.42*(.70+.34*w**.6),.22); l=np.cross(T,o); C.linea(P+l*(R0*.40)[:,None],R0*.56*(.70+.34*w**.6),.22); CU['P']=P; CU['R']=R0; CU['w']=w; return C
CU={}
def saco(C=None):
    """pulmón de ámbar, tirante, con venas"""
    q=SACO; C=C or Escultura(q-A3(6,7,9),q+A3(6,7,9),.09); C.eli(q,(3.5,3.7,5.9),k=.5); C.eli(q+A3(.8,-.5,-2.6),(3.0,3.2,3.2),k=1.2); C.eli(q+A3(-.4,.1,3.8),(2.4,2.5,2.4),k=1.2); r=np.random.RandomState(6)
    for i in range(24):
        a=i*2.4; P=[]; z=-5.4; 
        for j in range(8): P.append(q+A3(4.4*math.sin(a),4.4*math.cos(a),z)); a+=r.normal(0,.13); z+=1.5
        hebra(C,P,[.05,.20,.26,.20,.12,.05],.16,.0,4)
    return C
def brazo_(C,ho,co,mu,g,k=.55):
    u,d=un(co-ho),un(mu-co); p,N_,A_,Wt,pl=miembro_real(c.V,'D',ho,co,mu,(.35,1,.1),c.R['spine01'].T,g,corta=[((.75,0,0),(1,0,0)),((0,0,3.6),(0,0,1))],sem=5,re=.20,su=.10,fina=.30); nube_p(C,p,N_,A_,Wt,k,pl); return u,d
def hombro(C,ho,co,u):
    C.eli(ho+A3(.4,0,.2),(5.3,5.3,5.2),k=2.4); C.linea([ho,ho+u*4,co-u*2,co+u*.5],[4.6,4.0,3.3,3.2],1.6); o=lambda g,q,a:ho+u*g+A3(math.sin(a),math.cos(a),0)*q
    for k in range(17): a=k/17*6.2832; hebra(C,[o(-4.6,3.0,a-.25),o(-1.4,6.4,a),o(2.6,6.2,a+.15),o(6.2,4.8,a+.30),o(10.4,3.6,a+.45)],[.22,.90,.80,.60,.16],.24,.03,6)
def recorta(C):   # hacia el pecho se mete bajo la piel del tronco; más abajo, el costado de adentro queda parejo
    gx,gz=[np.arange(C.D.shape[i])*C.h+C.mn[i] for i in(0,2)]; a=ss(40.5,43.5,gz)[None]; C.D+=((np.clip((10.4-gx)/3.0,0,1)[:,None]*2.4*a).astype('f4'))[:,None,:]
    gy=np.arange(C.D.shape[1])*C.h+C.mn[1]; Y,Zz=np.meshgrid(gy,gz,indexing='ij'); w=Y+.9*np.sin(Zz*.23)+.35*np.sin(Zz*.61+Y*.5); f=np.abs(np.sin(w*1.25+.5*np.sin(w*.7)))**.6   # adentro también baja en tendones, sin corte plano
    rel=(1.35*(1-f)+.030*Y*Y+.35*np.sin(Zz*.31+Y*.2))*ss(31.5,34.5,Zz)
    p=((8.6-1.4*a-gx[:,None]-9*ss(33.5,31.5,gz)[None])[:,None,:]+rel[None]).astype('f4'); h=np.clip(.5+.5*(C.D-p)/.9,0,1); C.D[:]=p*(1-h)+C.D*h+.9*h*(1-h); return C
def brazo_i(C=None):
    """el que agarra: antebrazo de estibador, dedos de hueso que sujetan la hoja de puerta"""
    C=C or Escultura((5,-9,22.5),(25,11,57),H); ho,co,mu=S_,E_,W_; u,d=brazo_(C,ho,co,mu,(8.0,8.4,(8.0,7.4))); hombro(C,ho,co,u); t=np.linspace(0,1,30); per=np.interp(t,[0,.12,.32,.62,.88,1],[3.5,4.2,4.4,3.4,2.6,2.6]); X=co+d*9.8*t[:,None]; C.linea(X,per*.78,1.0)
    for k in range(14): fa=k/14*6.2832; an=fa+.7*t+.14*np.sin(t*7+k*1.7); q=X+np.stack([np.sin(an),np.cos(an),0*an],1)*(per*(.84+.07*math.sin(k*2.1)))[:,None]; q[:3]=q[:3]*.7+(co-u*1.4)*.3; C.linea(q,np.maximum(per*(.24+.08*math.sin(k*3.7+1)),.36),.22)
    C.eli(co+A3(0,-3.0,0),(1.7,1.6,1.8),k=1.2); C.linea([mu-d*2.5,mu+d*.5],[2.3,2.3],.9)
    for z,l in((37.0,1.0),(31.8,.95),(26.9,.85)):   # dedos de hueso que abrochan la puerta
        for y,b in((-1,1.),(1,.9)):
            P=suave([A3(16.2,y*3.0,z),A3(18.6,y*5.8*b,z+.3),A3(20.6,y*6.2*b,z),A3(21.0,y*4.0*b,z-.5),A3(20.6,y*2.4*b,z-.9)],6); r=np.interp(np.linspace(0,1,len(P)),[0,.25,.6,1],[1.0,.66,.56,.10])*l; C.linea(P,r,.6); AB.append((P[8:],r[8:]))
            for j in(.33,.62): C.eli(P[int(j*(len(P)-1))],(.80*l,)*3,k=.4)
    return recorta(C)
def brazo_t(C=None):
    """el del tope: del codo para abajo se le hincha y los tendones bajan agarrando los vástagos"""
    C=C or Escultura((5,-9.5,20),(25,9.5,57),H); ho,co,mu=S_,E_,W_; u,d=brazo_(C,ho,co,mu,(8.6,9.0,(8.6,8.4))); hombro(C,ho,co,u); t=np.linspace(0,1,34); X=co+d*12.6*t[:,None]; per=np.interp(t,[0,.10,.30,.55,.80,1],[3.5,4.3,4.9,4.8,4.5,4.3]); C.linea(X[:24],per[:24]*.82,1.0)
    for k in range(16): fa=k/16*6.2832; an=fa+.55*t+.10*np.sin(t*6+k*1.7); q=X+np.stack([np.sin(an),np.cos(an),0*an],1)*(per*(.90+.05*math.sin(k*2.1)))[:,None]; q[:3]=q[:3]*.7+(co-u*1.6)*.3; fin=34-(k*5)%7; C.linea(q[:fin],(np.interp(t,[0,.2,.6,1],[.9,1.35,1.05,.12])*(1+.16*math.sin(k*3.1)))[:fin],.24)
    C.eli(co+A3(0,-3.2,0),(1.9,1.8,2.0),k=1.2); C.linea([mu+A3(0,0,1.6),mu+A3(0,0,-2)],[3.4,3.2],.4,resta=True)
    for k in range(6):   # garfios de hueso que lo abrochan al tope
        a=k*1.0472+.3; o=A3(math.sin(a),math.cos(a),0); P=suave([A3(14.2,0,31.5)+o*5.4,A3(14.2,0,27.0)+o*6.3,A3(14.2,0,23.4)+o*6.2,A3(14.2,0,21.4)+o*5.2],6); r=np.interp(np.linspace(0,1,len(P)),[0,.3,.7,1],[.9,.80,.60,.10]); C.linea(P,r,.5); AS.append((P[5:],r[5:]))
    return recorta(C)
def tope(C=None):
    """la testa con que golpea: hueso gastado, dos volutas de carnero enroscadas a los lados y la cara plana, llena de mellas"""
    o=A3(14.2,0,0); C=C or Escultura((5,-9.5,13.5),(23.5,9.5,26.5),.10)
    C.linea([o+A3(0,0,18.6),o+A3(0,0,20.8)],[4.6,4.9],1.2); C.eli(o+A3(0,0,17.6),(5.9,5.9,2.0),k=.8); 
    for z,r in((17.0,5.5),(18.1,6.2),(19.3,6.4),(20.5,6.0),(21.7,5.0)): th=np.linspace(0,2*np.pi,49); C.linea(np.stack([14.2+(r-1.0)*np.sin(th),(r-1.0)*np.cos(th),0*th+z],1),1.02+.10*np.sin(th*11+z),.45)
    for s in(-1,1):   # volutas
        u=np.linspace(0,1,120); a=u*8.2-.4; r=3.3*(1-u*.82); P=np.stack([14.2+s*(5.6+.9*u),r*np.cos(a),19.6+r*np.sin(a)],1); f=np.abs(np.sin(u*46*(1-.35*u))); C.linea(P,(1.45*(1-u*.72))*(.86+.18*f),.30)
    r=np.random.RandomState(3); 
    for i in range(15): a=r.uniform(0,6.28); q=r.uniform(0,4.6); v=r.uniform(0,3.1); p=o+A3(q*math.sin(a),q*math.cos(a),15.75+.055*q*q*.5); e=A3(math.sin(v),math.cos(v),0)*r.uniform(.5,1.8); C.linea([p-e,p+e],[.10,r.uniform(.25,.55)],.25,resta=True)
    return C
def pierna(C=None):
    """pata de toro: muslo ancho, corva marcada y pezuña partida"""
    C=C or Escultura((-1.5,-10,-.6),(15.5,12,39),H); ho,co,mu,x=c.miembro(C,'T',1,K_,T_,(.15,1,.1),(6.7,7.4,7.2),k=.6,re=.18,su=.09,sem=3,hueso=0,ho=HP_); C.eli(co+A3(0,1.4,0),(2.7,2.3,2.6),k=1.2)
    P=suave([ho+A3(0,-.3,1),ho*.5+co*.5+A3(.5,.6,0),co+A3(0,.2,0),co*.5+mu*.5+A3(.2,-.9,1),mu+A3(0,0,1.0)],12); t=np.linspace(0,1,len(P)); per=np.interp(t,[0,.12,.35,.50,.62,.85,1],[5.3,5.6,4.7,3.7,4.1,2.6,2.6]); C.linea(P,per*.82,1.2)
    for k in range(17): fa=k/17*6.2832; an=fa+.5*np.sin(t*5+k*.4)*.5+.35*t; q=P+np.stack([np.sin(an),np.cos(an),0*an],1)*(per*.88)[:,None]; hebra(C,q[::6],[.16,1.05,.95,.50,.72,.70,.40],.24,.03,5)
    for s in(-1,1):   # pezuña
        q=[mu+A3(s*1.3,-.3,1.2),mu+A3(s*1.75,2.0,-1.2),A3(6.55+s*1.85,5.6,1.15)]; C.linea(suave(q,6),np.linspace(2.5,1.25,13),.7); AS.append((suave(q,6)[3:],np.linspace(2.4,1.5,10)))
        for j in range(5): z=.7+j*.75; w=1.0-.13*j; C.linea([A3(6.55+s*(3.5-.1*j),1.2,z),A3(6.55+s*(3.0*w+.6),4.6*w+1.0,z),A3(6.55+s*1.6,6.6*w+.3,z),A3(6.55+s*.45,5.2*w,z)],.36,.30)
    C.eli(mu+A3(0,-1.5,-1.6),(3.2,2.8,2.3),k=1.0); gz=np.arange(C.D.shape[2])*C.h+C.mn[2]; gy=np.arange(C.D.shape[1])*C.h+C.mn[1]; C.D+=(ss(29.5,34,gz)*5)[None,None,:].astype('f4')+(ss(1,6,gy)[:,None]*ss(23,32,gz)[None]*3.2).astype('f4')[None]; p=(gy[:,None]-np.interp(gz,[12,18,24],[14,8.8,5.0])[None]).astype('f4')[None]; h=np.clip(.5+.5*(C.D-p)/1.6,0,1); C.D[:]=p*(1-h)+C.D*h+1.6*h*(1-h); C.D[:]=np.maximum(C.D,(.12-gz)[None,None,:]); return C
MG={}
def abrigo(adelante,C=None):
    """lo que le queda del abrigo con que iba a trabajar: paños largos, rasgados de abajo"""
    C=C or Escultura((-18,-18,1),(18,16,39),.15); s=1 if adelante else -1; F=[]
    for z,a,q in((36.4,7.6,1.0),(34.2,9.8,1.12),(30.0,11.4,1.16),(22.0,12.0,1.16),(14.0,12.4,1.16),(6.5,13.0,1.18)): F.append([A3(math.sin(u*1.2)*a*q*1.06,s*math.cos(u*1.2)*a*.94*(1. if adelante else 1.05)-.6,z) for u in np.linspace(-1,1,11)])
    MG['f' if adelante else 'g']=np.array(F); manto(C,F,r=.34,pl=(7,.95),pf=(23,.30),roto=.34 if adelante else .46,sem=12 if adelante else 31,hem=(5,14),ancla=.10,paso=.22,vario=.3)
    if adelante: th=np.linspace(-1.2,1.2,30); C.linea(np.stack([np.sin(th)*8.6,np.cos(th)*7.6-.6,35.0+.3*np.sin(th*5)],1),.85+.1*np.sin(th*23),.5)
    else: th=np.linspace(-1.2,1.2,30); C.linea(np.stack([np.sin(th)*8.6,-np.cos(th)*7.8-.6,35.0+.3*np.sin(th*5)],1),.85+.1*np.sin(th*23),.5)
    return C
FN=dict(c=tronco,h=cara,p=hoja,k=cuerno,s=saco,m=brazo_t,t=tope,i=brazo_i,l=pierna,f=lambda:abrigo(1),g=lambda:abrigo(0))
if __name__=='__main__' and VE:
    print({k:J[k].round(1).tolist() for k in('root','spine03','spine01','neck01','upperarm01.R','upperleg01.R')})
    if VE=='c': C=tronco(); ver(C,'arc',[(0,0,78,0,46,0),(35,8,78,0,46,0),(90,5,78,0,46,4),(180,5,78,0,46,4),(145,30,78,0,46,4),(12,4,50,0,52,-6)] if not os.environ.get('CER') else [(180,20,36,0,55,10),(140,30,36,4,55,8),(215,25,36,-4,55,8),(100,20,36,0,50,4),(180,5,36,0,40,8),(0,0,36,0,48,-8)],660,640)
    elif VE!='T': C=FN[VE](); m=C.mn+np.array(C.n)*C.h/2; di=float(np.linalg.norm(np.array(C.n)*C.h))*1.25; ver(C,'ar'+VE,[(a,z,di,m[0],m[2],-m[1]) for a,z in((0,5),(60,10),(120,5),(180,5),(240,10),(-30,35))],520,600)
    else:
        from vista3 import colores; B=((-26,-26,-1.2),(26,20,76)); C,K,S2,T,Z=[Escultura(*B,H) for _ in range(5)]; brazo_i(C); 
        def esp(C): ix=np.clip(int(round(-2*C.mn[0]/C.h))-np.arange(C.n[0]),0,C.n[0]-1); return C.D[ix]
        D=esp(C).copy(); C.D[:]=6; brazo_t(C); C.D[:]=np.minimum(C.D,np.minimum(D,6)); Q=Escultura(*B,H); pierna(Q); C.D[:]=np.minimum(C.D,np.minimum(Q.D,esp(Q))); del Q; tronco(Z); C.D[:]=np.minimum(C.D,Z.D); del Z
        cuerno(K); K.D[:]=np.minimum(K.D,esp(K)); W=Escultura(*B,H); w_=hoja(); 
        g=np.stack(np.meshgrid(*[np.arange(int((w_.mn[i]-W.mn[i])/H)+1,int((w_.mn[i]+w_.n[i]*w_.h-W.mn[i])/H)-1) for i in range(3)],indexing='ij'),0); v=map_coordinates(w_.D,((g*H+W.mn[:,None,None,None]-w_.mn[:,None,None,None])/w_.h),order=1,mode='nearest'); W.D[tuple(g)]=v; K.D[:]=np.minimum(K.D,np.minimum(W.D,esp(W))); tope(K); saco(S2); S2.D[:]=np.minimum(S2.D,esp(S2)); 
        for a_ in(1,0): abrigo(a_,T)
        colores('art',C,[(K,(.46,.40,.29),dict(r=.4)),(S2,(.55,.26,.05),dict(r=.15)),(T,(.16,.09,.10),dict(r=.7))],AS,[(0,4,175,0,34,0),(35,6,175,0,34,0),(90,8,175,0,34,0),(180,14,100,0,46,4),(150,30,100,0,48,4),(12,0,85,0,50,-4)],[],(34,20))
    print(round(time.time()-T0)); sys.exit()

if __name__=='__main__':
    import pickle; parte=os.environ.get('PARTE',''); CC=A3(.300,.045,.050)
    piel=lambda:clara((.545,.505,.455),(.285,.250,.240),(.050,.026,.030),(.94,.74,.76)); hu0=tono2((.60,.55,.43),(.36,.30,.21),(.055,.038,.026))
    def une(f,L):   # cada capa: (peso(P), color, cuánto)
        def g(P,N,c1,c2,n1,n2):
            c_=f(P,N,c1,c2,n1,n2)
            for w,col in L: q=np.clip(w(P,c1),0,1)[:,None]; c_=c_*(1-q)+np.array(col)*(.75+.5*np.clip(.5+c1,0,1))[:,None]*q
            return c_
        g.hueso=getattr(f,'hueso',None); g.crudo=None; return g
    r3=lambda P,k,s=0:ruido3(P*k+s); todo=lambda P:np.ones(len(P))
    if parte=='c':
        C=tronco(); aro_=lambda P,c1:ss(2.2,.4,np.abs(np.hypot(P[:,0]/7.5,(P[:,2]-56)/8.3)-1)*7.5)*ss(1.5,4.2,P[:,1])*.55; hoyo=lambda P,c1:ss(1.02,.86,np.hypot(P[:,0]/7.0,(P[:,2]-56)/7.8))*ss(-1.5,.5,P[:,1])*.92
        sac=lambda P,c1:np.max([ss(1.12,.80,np.sqrt(((P[:,0]-s*SACO[0])/4.7)**2+((P[:,2]-SACO[2])/7.2)**2))*ss(-9.0,-6.0,-np.abs(P[:,1]+12))*(P[:,1]<-3)*ss(-15.5,-12.5,P[:,1]) for s in(-1,1)],0)*.85
        saca2(C,une(pinta(piel(),lambda P:.45*ss(40,29,P[:,2])),[(aro_,(.24,.075,.075)),(hoyo,(.050,.014,.018)),(sac,(.13,.030,.026))]),'ar_c',cuerno=asta(AS,1.15))
    if parte=='h':
        C=cara(); O=CR['OJ']; f0=clara((.62,.585,.54),(.36,.325,.32),(.070,.045,.055),(.92,.78,.84))
        def g(P,N,c1,c2,n1,n2):
            c_=f0(P,N,c1,c2,n1,n2); q=(P-CB)@Rh/ES; w=np.zeros(len(P))
            for s_ in(-1,1): w=np.maximum(w,np.exp(-(((q-[s_*abs(O['l-eye'][0]),.95,O['l-eye'][2]])/[.24,.5,.17])**2).sum(1)))
            w=(w*.72)[:,None]; c_=c_*(1-w)+np.array((.105,.060,.080))*w; l=(np.exp(-(((q-[0,1.05,O['boca'][1]])/[.24,.4,.13])**2).sum(1))*.62)[:,None]; c_=c_*(1-l)+np.array((.17,.075,.090))*l; b=(ss(.75,.35,q[:,1])*.85)[:,None]; return c_*(1-b)+np.array((.055,.016,.020))*b
        g.hueso=g.crudo=None; saca2(C,g,'ar_h',ruido=.012,fr=1.6)
    if parte=='p':
        C=hoja(); q0=CB+A3(0,4.0,-.2); O=CR.get('OJ') or cabeza(FC,0)[3]
        def dentro_(P): n=np.array([map_coordinates(C.D,((P+e-C.mn)/C.h).T,order=1,mode='nearest')-map_coordinates(C.D,((P-e-C.mn)/C.h).T,order=1,mode='nearest') for e in np.eye(3)*.4]).T; o=P-A3(0,1.5,56); return ss(.0,.35,-(n*o).sum(1)/(np.linalg.norm(n,axis=1)*np.linalg.norm(o,axis=1)+1e-6))
        ojo=lambda P,c1:np.exp(-((((P-q0)@Rh/5.9-[abs(O['l-eye'][0]),1.0,O['l-eye'][2]])/[.22,.5,.13])**2).sum(1))*.60
        saca2(C,une(hu0,[(ojo,(.10,.060,.050)),(lambda P,c1:ss(.95,.5,P[:,0])*ss(4,8,P[:,1])*.88,(.035,.030,.030)),(lambda P,c1:dentro_(P)*.93,(.105,.022,.024)),(lambda P,c1:ss(.05,.45,r3(P,A3(.5,.5,.12),5))*ss(62,48,P[:,2])*.55,(.17,.065,.045)),(lambda P,c1:ss(.0,-.25,c1)*.45,(.09,.040,.030))]),'ar_p',ruido=.02,fr=1.5,cuerno=todo)
    if parte=='k':
        C=cuerno(); T=KD(CU['P']); wv=CU['w']; n=len(wv); i_=lambda P:T.query(P)[1]
        saca2(C,une(hu0,[(lambda P,c1:(1-wv[i_(P)]**.7)*.62,(.12,.070,.042)),(lambda P,c1:ss(.10,.0,i_(P)/n)*.75,(.17,.060,.050)),(lambda P,c1:ss(.72,1.,i_(P)/n)*.7,(.075,.050,.036)),(lambda P,c1:ss(.1,.5,r3(P,A3(.35,.35,.35),2))*.4,(.24,.17,.10))]),'ar_k',ruido=.03,cuerno=todo)
    if parte=='s':
        C=saco(); g=lambda P,N,c1,c2,n1,n2:(lambda v,l:(np.array((.36,.13,.022))*(1-l)+np.array((.60,.29,.060))*l)*(1-v)+np.array((.20,.045,.020))*v)(np.clip(ss(.03,.25,c1-.02),0,1)[:,None]*.60,np.clip(.45+n2*1.2-(P[:,2]-SACO[2])*.05,0,1)[:,None]); g.hueso=g.crudo=None; saca2(C,g,'ar_s',ruido=.03)
    if parte=='m': C=brazo_t(); saca2(C,une(pinta(piel(),lambda P:.30*ss(38,26,P[:,2])),[(lambda P,c1:ss(33,24,P[:,2]+1.5*r3(P,.4))*.70,(.20,.055,.055)),(lambda P,c1:ss(4.0,3.0,np.hypot(P[:,0]-14.2,P[:,1]))*ss(31,29,P[:,2])*.8,(.05,.014,.018))]),'ar_m',cuerno=asta(AS,1.15))
    if parte=='t': C=tope(); saca2(C,une(hu0,[(lambda P,c1:ss(.12,-.12,c1)*.55,(.10,.055,.036)),(lambda P,c1:ss(.0,.5,r3(P,.22,9))*.55,(.16,.075,.050)),(lambda P,c1:ss(17.6,15.8,P[:,2])*ss(-.1,.4,r3(P,.5,3))*.6,(.13,.10,.085))]),'ar_t',ruido=.05,cuerno=todo)
    if parte=='i': C=brazo_i(); saca2(C,pinta(piel(),lambda P:.75*ss(37,29,P[:,2])*ss(19.5,18,P[:,0]),lambda P:ss(33,28,P[:,2])*ss(18.6,17.4,P[:,0])),'ar_i',cuerno=asta(AB,1.15))
    if parte=='l': C=pierna(); saca2(C,une(pinta(piel(),lambda P:.55*ss(22,6,P[:,2]),lambda P:ss(8,4.4,P[:,2])*.7),[(lambda P,c1:ss(4.6,3.2,P[:,2])*ss(1.0,2.6,P[:,1])*.85,(.070,.050,.040))]),'ar_l',cuerno=lambda P:ss(4.4,3.4,P[:,2])*ss(1.4,2.6,P[:,1]))
    if parte in('f','g'):
        C=abrigo(parte=='f'); la=tono2((.215,.115,.120),(.110,.052,.058),(.024,.013,.015)); saca2(C,une(la,[(lambda P,c1:ss(20,4,P[:,2]+6*r3(P,A3(.3,.3,.06),2))*.75,(.105,.082,.058)),(lambda P,c1:ss(.1,.5,r3(P,A3(.2,.2,.08),14))*.55,(.055,.014,.016)),(lambda P,c1:ss(35.2,36.0,P[:,2])*.8,(.05,.030,.022))]),'ar_'+parte,ruido=.03); pickle.dump(MG[parte],open(f'ar_{parte}.pkl','wb'))
    print('esculpida',round(time.time()-T0))
