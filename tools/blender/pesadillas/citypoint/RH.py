# Los Recados: tres cabezas (V=0,1,2) para el mismo cuerpo. Las tres llaman con la boca abierta y no les sale: 0 ojos cerrados, 1 los ojos se le hundieron de tanto buscar, 2 los ojos en blanco
import os,bes; from chico import *; from scipy.ndimage import gaussian_filter
limpia(); T0=time.time(); VE=os.environ.get('VE',''); V=int(os.environ.get('V','0')); CZ=np.array((0,15.0,23.4)); ES=3.95; al=lambda t:np.clip(t,0,1); M=Rax((1,0,0),R(6)); L2=lambda k,w:[(k%l,w) for l in('left','right')]
VAR=[dict(L=[('caucasian-female-young',.6),('asian-female-young',.4),('universal-female-young-averagemuscle-minweight',1),('head-oval',.5),*L2('x-cau-eye-%s-closure',1.0),*L2('x-cau-eyebrows-%s-inner-up',1.0),('l-cheek-volume-decr',.5),('r-cheek-volume-decr',.5)],ab=27,sx=.92,sz=1.10),
     dict(L=[('caucasian-male-young',.6),('african-male-young',.4),('universal-male-young-minmuscle-minweight',1),('head-rectangular',.4),*L2('x-cau-eyebrows-%s-up',.8),*L2('x-cau-eye-%s-opened-up',.7),('l-cheek-volume-decr',.9),('r-cheek-volume-decr',.9)],ab=33,sx=.86,sz=1.16),
     dict(L=[('asian-female-old',.6),('caucasian-female-old',.4),('universal-female-old-minmuscle-minweight',1),('head-invertedtriangular',.4),*L2('x-cau-eyebrows-%s-inner-up',.7),*L2('x-cau-eye-%s-opened-up',.35),('l-cheek-volume-decr',1.),('r-cheek-volume-decr',1.)],ab=30,sx=.95,sz=1.07)][V]
AB=VAR['ab']
def dz(P):
    P=P.copy(); z=P[:,2]; b=np.clip(-z,0,3); P[:,0]*=VAR['sx']-.07*al(b/1.3); P[:,2]=np.where(z<0,z*(VAR['sz']+.05*b),z*1.04)
    h=np.exp(-((np.abs(P[:,0])-.50)**2/.05+(P[:,2]+.72)**2/.16+(P[:,1]-.80)**2/.3)); P[:,1]-=.14*h; P[:,0]*=1-.14*h; return P
p,n,d_,OJ=cabeza(VAR['L'],AB,dz); G=lambda x,y,z:np.array((x,y,z))@M.T*ES+CZ; p=p@M.T*ES+CZ; n=n@M.T
e=dz(np.array(OJ['l-eye'])[None])[0]; e[0]=abs(e[0]); ex,ey,ez=e; by,bz,_=OJ['boca']; print('ojo',e.round(2),'boca',by.round(2),bz.round(2))
C=Escultura((-6.5,9,9),(6.5,28,38.5),.045 if not VE else .06); C.nube(p,n,.08,(G(0,-.35,-.75),M@np.array((0,.62,.785))),borde=1.)
g_=math.sin(R(AB))*.95*VAR['sz']; zc=bz-g_*.50
C.eli(G(0,by-.42,zc),(.255*ES,.46*ES,(g_*.44+.05)*ES),k=.18,resta=True); C.eli(G(0,by-.10,zc),(.225*ES,.32*ES,(g_*.44)*ES),k=.12,resta=True)
hz=g_*.44; RX=(.215,.262,.232)[V]; yl=lambda a:by+(-.045,-.050,-.012)[V]-(.0,.04,.0)[V]*(1-math.sin(a))-.105*(1-math.sin(a)); lab=lambda a,k=1.:np.array((k*RX*math.cos(a)*(1-.10*math.cos(a)**2),yl(a)-.07*abs(math.cos(a))**3,zc+k*(hz+.015)*math.sin(a)))
L_=np.array([G(*lab(a)) for a in np.linspace(0,2*math.pi,49)]); C.linea(L_,ES*((.034,.046,.042)[V]+.010*np.abs(np.sin(np.linspace(0,2*math.pi,49)))),.16)   # labios enteros alrededor
rt=np.random.RandomState(12+V); DI=[]
for bj in(0,1):
    for i in range(10):
        t=(i-4.5)/4.5; a=t*1.15; r0=np.array((.185*math.sin(a),by-(.33,.47)[bj]+.22*math.cos(a),zc+(hz-.015 if not bj else -hz+.03)-(.05*(1-math.cos(a)))*(1,-1)[bj])); L=rt.uniform(.085,.11)*(1.1-.3*abs(t)); L*=.4 if rt.rand()<.08 else 1; s=(-1,1)[bj]
        q=np.array([r0-[0,0,s*.07],r0+[0,.004,s*L*.55],r0+[rt.uniform(-.008,.008),-.004,s*L]])@M.T*ES+CZ; C.linea(q,np.array([.16,.155,.085])*(1.1-.25*abs(t)),.03); DI.append(suave(q,8))
DI=cKDTree(np.vstack(DI))
for s in(-1,1):
    if V==0: C.eli(G(s*ex,ey+.025,ez-.01),(.140*ES,.140*ES,.115*ES),(-10,0,0),k=.05)
    if V==1: C.eli(G(s*ex,ey+.16,ez-.01),(.128*ES,.24*ES,.082*ES),(6,0,s*-9),k=.14,resta=True); C.eli(G(s*ex,ey-.02,ez-.01),(.100*ES,.16*ES,.080*ES),k=.10,resta=True)
    if V==2: C.eli(G(s*ex,ey+.005,ez),(.135*ES,.135*ES,.135*ES),k=.02)

if V:   # bordes sin dientes de sierra, en ojos y boca
    for q0,ra in[(G(s*ex,ey+.06,ez),(.9,1.2,.8)) for s in(-1,1)]*(V==1)+[(G(0,by-.05,zc+hz),(1.5,1.0,.7))]:
        sl,X=C.bloque(q0-1.8,q0+1.8); X=np.broadcast_arrays(*X); w_=np.clip(1.4-np.sqrt(sum(((X[i]-q0[i])/ra[i])**2 for i in range(3))),0,.5)*2; C.D[sl]=C.D[sl]*(1-w_)+gaussian_filter(C.D[sl],.075/C.h)*w_
C.eli(G(0,-.15,-.15),(1.9,2.7,2.0),k=.9); C.linea(suave([G(0,.24,-.78),G(0,-.12,-.88),G(0,-.62,-.80)]),np.linspace(.75,1.6,11),1.1)
for s in(-1,1): C.linea(suave([G(s*.40,-.05,-.48),G(s*.34,-.12,-.82),G(s*.26,-.42,-1.05)]),np.linspace(.28,.80,11),.45)
if VE:
    from vista import vista; f=G(0,.4,-.35); vista(C,f'rh{V}',[(0,f[2]+1,21,0,f[2],-f[1]),(-50,f[2],22,0,f[2],-f[1]),(-90,f[2],22,0,f[2],-f[1])],560,640)
    from PIL import Image; I=[Image.open(f'/tmp/v_rh{V}_{i}.jpg') for i in range(3)]; S=Image.new('RGB',(1680,640)); [S.paste(m,(i*560,0)) for i,m in enumerate(I)]; S.save(f'/tmp/v_rh{V}.jpg',quality=88); print(round(time.time()-T0)); sys.exit()
bo=lambda P:np.exp(-(((P-G(0,by-.25,zc))/[.30*ES,.55*ES,.42*ES])**2).sum(1)*1.2)*1.3-.25
base=tono_piel(claro=[(.49,.44,.375),(.43,.385,.33),(.46,.42,.37)][V],crudo=bo)
def tono(P,N,c1,c2,n1,n2):
    c=base(P,N,c1,c2,n1,n2); o=np.zeros(len(P)); Q=(P-CZ)@M/ES
    for s in(-1,1):
        q=Q-[s*ex,ey+.12,ez]; o=np.maximum(o,np.exp(-((q/[.27,.4,.20])**2).sum(1)*1.1)*(.55,.95,.62)[V]); w=.035+.012*np.sin(P[:,2]*2.6); x=q[:,0]-.05*ruido3(np.c_[P[:,2]*.6,P[:,2]*0,P[:,2]*0+s+V])
        o=np.maximum(o,np.exp(-(x/w)**2)*al(-q[:,2]*8-.6)*al(1+(q[:,2]+.85)/.6)*(q[:,1]>-.45)*(.35,.8,.45)[V])
        if V==1: o=np.maximum(o,np.exp(-(((Q-[s*ex,ey+.02,ez])/[.13,.24,.11])**2).sum(1))*1.25)
        if V==2: g=np.linalg.norm(Q-[s*ex,ey+.005,ez],axis=1); w_=al((.145-g)/.012)[:,None]*(Q[:,1:2]>ey+.03); o*=1-w_[:,0]; c=c*(1-w_)+np.array((.52,.48,.40))*w_
    q=Q-[0,by,zc]; lb=np.exp(-((np.abs(np.hypot(q[:,0]/.25,q[:,2]/(g_*.47+.06))-1)/.22)**2))*al((q[:,1]+.25)/.15); c=c*(1-lb*.55)[:,None]+c*np.array((.95,.42,.42))*lb[:,None]*.55
    w=al(1.2-DI.query(P,workers=4)[0]/.17)[:,None]; c=c*(1-w)+np.array((.36,.30,.19))*(.5+.6*al(c1/.2))[:,None]*w; o=al(o+n1*.10*(o>.05))[:,None]; return c*(1-o)+np.array((.030,.016,.018))*o
tono.hueso,tono.crudo=(lambda P:al(1.2-DI.query(P,workers=4)[0]/.17)),bo; saca(C,tono,f'rh{V}_h',.012,1.1); np.save(f'rcab{V}.npy',np.array([dict(CZ=CZ,ES=ES,M=M,boca=G(0,by-.2,zc),fondo=G(0,by-.62,zc+.02),ojo=e)],object),allow_pickle=True); print('cabeza',round(time.time()-T0))
