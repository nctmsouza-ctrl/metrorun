import bes; from bes import *
limpia(); T0=time.time()
# cabeza: rostro humano de verdad, estirado hacia abajo, con la boca abierta
CZ=np.array((0,39.2,56.6)); ES=5.4
def dz(P):
    P=P.copy(); z=P[:,2]; b=np.clip(-z,0,3); P[:,2]=np.where(z<0,z*(1.22+.10*b),z*1.02); P[:,0]*=.80-.10*np.clip(b/1.3,0,1); P[:,1]=P[:,1]*.98+.10*np.clip(b-.6,0,1)
    h=np.exp(-((np.abs(P[:,0])-.52)**2/.05+(P[:,2]+.85)**2/.16+(P[:,1]-.85)**2/.3)); P[:,1]-=.20*h; P[:,0]*=1-.17*h   # mejillas hundidas
    return P
p,n,dien=cabeza_real(33,dz,linea=-.349); M=Rax((1,0,0),R(-7)); p=p@M.T*ES+CZ; n=n@M.T
C=Escultura((-15.5,28,38),(15.5,46.5,93.8),.075); G=lambda x,y,z:np.array((x,y,z))@M.T*ES+CZ
C.nube(p,n,.1,(G(0,-.35,-.75),M@np.array((0,.62,.785))),borde=.8)
C.eli(G(0,.62,-.75),(1.7,2.2,2.9),k=.4,resta=True)   # garganta honda
DI=[]; C.eli(G(0,.93,-.74),(1.45,1.9,1.45),k=.35,resta=True)
Mj=Rax((1,0,0),-R(33)); hj=np.array((0,.30,-.18)); rt=np.random.RandomState(3)
for bj in(0,1):   # dientes largos y desparejos, uno por uno
    for i in range(13):
        t=(i-6)/6; a=t*1.25; r0=np.array((.27*math.sin(a),.80+.27*math.cos(a),-.30 if not bj else -.64)); L=rt.uniform(.11,.22)*(1.15-.4*abs(t)); L*=.35 if rt.rand()<.14 else 1
        q=np.array([r0,r0+[0,.01,(-1,1)[bj]*L*.55],r0+[rt.uniform(-.015,.015),-.01,(-1,1)[bj]*L]])
        if bj: q=(q-hj)@Mj.T+hj
        q=dz(q)@M.T*ES+CZ; C.linea(q,np.array([.2,.17,.05])*(1.1-.25*abs(t)),.07); DI.append(suave(q,8))
DI=cKDTree(np.vstack(DI)); np.savez('/root/w/zmand.npz',P=bes.CABP[0]@M.T*ES+CZ,W=bes.CABP[1])
C.eli(G(0,-.15,-.15),(3.0,4.2,3.2),k=1.2)          # relleno del paladar hacia atrás
C.linea(suave([G(0,.35,-1.15),G(0,-.1,-.95),G(0,-.75,-.45)]),np.linspace(1.0,1.9,11),1.3)
np.save('zcab.npy',np.array([dict(CZ=CZ,ES=ES,M=M)],object),allow_pickle=True)
eye=J('l-eye')-J('head'); OJ=[]
for s in(-1,1):
    e=G(s*abs(eye[0])*.80,eye[1],eye[2]*1.02); OJ.append(e); C.eli(e+V3(0,-.6,.0),(.95,1.3,.5),(0,0,s*8),.4,True); C.eli(e+V3(-s*.55,-2.2,0),(1.2,1.8,1.0),k=.4,resta=True)
saca(C,tono_piel(claro=(.42,.375,.32)),'zh0',.02,.8)
# astas: hueso, nacen de la frente rompiendo la piel
for s in(-1,1):
    b=G(s*.42,.45,.72); q=suave([b-V3(s*.6,0,1.2),b+V3(s*1.6,.4,1.8),(s*7.2,36.4,68.5),(s*12.2,33.2,75.5),(s*13.6,31.6,83),(s*10.2,31,89.6),(s*4.6,31,93)],7); r=np.linspace(1.35,.22,len(q))*(1+.05*np.sin(np.arange(len(q))*1.3)); C.linea(q,r,.5)
    for k in range(7): a=k*.9; w=np.c_[np.cos(np.arange(len(q))*.22+a),np.sin(np.arange(len(q))*.22+a),np.zeros(len(q))]; C.linea(q+w*(r*.72)[:,None],r*.38,.14)
    for k in range(9): a=k*.7; C.eli(b+V3(math.cos(a)*1.25,math.sin(a)*1.1,.35*math.sin(a*2)),(.42,.42,.5),k=.3)
    for i,l,h in((9,5.4,1),(15,7.6,1),(21,6.6,1),(27,5.6,1),(33,4.2,1),(12,2.6,-1),(24,3.0,-1),(30,2.4,-1)):
        o=q[i]-V3(0,31,76); o[1]*=.4; o/=np.linalg.norm(o); o=o*h; C.linea(suave([q[i],q[i]+o*l*.5+V3(0,1.2,.5),q[i]+o*l*.95+V3(0,1.4,2.2)]),np.linspace(.62,.06,11)*(1 if h>0 else .8),.35)
hz=lambda P:np.clip((P[:,2]-(CZ[2]+3.4))/1.2,0,1)*np.clip((np.linalg.norm(P-(CZ+V3(0,0,1.5)),axis=1)-5.6)/.8,0,1)
bo=lambda P:np.exp(-(((P-G(0,.75,-1.05))/[1.7,2.4,2.0])**2).sum(1)*1.2)*1.3-.25
base=tono_piel(claro=(.46,.41,.345),hueso=hz,crudo=bo)
def tono(P,N,c1,c2,n1,n2):
    c=base(P,N,c1,c2,n1,n2); o=np.zeros(len(P))
    for e in OJ:
        d=P-e; o=np.maximum(o,np.exp(-((d/[1.7,2.2,1.25])**2).sum(1)*1.1)*1.25); w=.34+.10*np.sin(P[:,2]*1.7); x=d[:,0]-.35*ruido3(np.c_[P[:,2]*.35,P[:,2]*0,P[:,2]*0+e[0]])   # lágrima negra que baja
        o=np.maximum(o,np.exp(-(x/w)**2)*np.clip(-d[:,2]*2,0,1)*np.clip(1+(d[:,2]+7.5)/5,0,1)*(d[:,1]>-1.8)*.9)
    w=np.clip(1.2-DI.query(P,workers=4)[0]/.24,0,1)[:,None]; c=c*(1-w)+np.array((.34,.27,.15))*(.5+.7*np.clip(c1/.2,0,1))[:,None]*w
    o=np.clip(o+n1*.12*(o>.05),0,1)[:,None]; return c*(1-o)+np.array((.010,.006,.007))*o
tono.hueso,tono.crudo=(lambda P:np.maximum(hz(P),np.clip(1.2-DI.query(P,workers=4)[0]/.24,0,1))),bo; saca(C,tono,'zh',.03,.8); print(round(time.time()-T0))
