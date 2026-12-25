# El Pliegue: cabeza. Rostro humano estirado; la frente se le vino encima en tres pliegues de piel y le tapa los ojos. Boca abierta
import bes,os; from bes import *
limpia(); T0=time.time(); CZ=np.array((0,33.6,50.6)); ES=5.0; al=lambda t:np.clip(t,0,1)
def dz(P):
    P=P.copy(); z=P[:,2]; b=np.clip(-z,0,3); P[:,2]=np.where(z<0,z*(1.16+.10*b),z*1.10); P[:,0]*=.80-.09*al(b/1.3); P[:,1]=P[:,1]*.98+.09*np.clip(b-.6,0,1)
    h=np.exp(-((np.abs(P[:,0])-.52)**2/.05+(P[:,2]+.80)**2/.16+(P[:,1]-.85)**2/.3)); P[:,1]-=.22*h; P[:,0]*=1-.18*h; return P
p,n,dien=cabeza_real(29,dz,linea=-.349); M=Rax((1,0,0),R(-10)); p=p@M.T*ES+CZ; n=n@M.T
eye=J('l-eye')-J('head'); ey=eye[1]; ez=eye[2]*1.10; IM=lambda q:((q-CZ)/ES)@M; r3=lambda a,b,c:ruido3(np.c_[a,b,c])
# pliegues: la piel de la frente bajó como un acordeón. Cada uno se hincha hacia abajo, cuelga sobre el siguiente y se mete de golpe
PLZ=[ez+.80,ez+.56,ez+.33,ez+.09,ez-.21]; AMP=[.045,.075,.105,.135]
def pliegue(h):
    x,y,z=h.T; ze=z+.20*np.abs(x)**1.7+.030*np.sin(x*5.1+1)+.022*np.sin(x*11+z*3); f=np.zeros(len(h)); su=np.full(len(h),9.)
    for k in range(4):
        a,b=PLZ[k],PLZ[k+1]+.012*np.sin(k*2.+x*8); t=(a-ze)/(a-b); f+=np.where((t>0)&(t<=1),AMP[k]*(1+.25*np.sin(x*3+k*1.7))*np.sin(np.clip(t,0,1)**1.9*math.pi/2)**.8,0)*1.; f+=np.where(t>1,AMP[k]*np.exp(-((t-1)*(a-b)/.018)**2),0); su=np.minimum(su,np.abs(ze-b+.015))
    f*=al((y-.05)/.35)*al((1.02-np.abs(x)*.95)/.35); ho=np.exp(-((np.abs(x)-abs(eye[0])*.8)/.17)**2-((z-ez)/.16)**2)*.13; return (f+ho*al((z-PLZ[4])/.06))*ES,su
C=Escultura((-9,22,34),(9,44,62),.055 if not os.environ.get('VE') else .11); G=lambda x,y,z:np.array((x,y,z))@M.T*ES+CZ; g_=lambda v:np.array(v)@M.T
g_=lambda v:np.array(v)@M.T; C.nube(p,n,.1,(G(0,-.35,-.75),M@np.array((0,.62,.785))),borde=.8)
sl,X=C.bloque(np.array((-5.2,29,46.)),np.array((5.2,42.5,58.5))); q=np.stack(np.broadcast_arrays(*X),-1); f_=pliegue(IM(q.reshape(-1,3).astype('f8')))[0].reshape(q.shape[:3]); C.D[sl]-=np.clip(f_,0,None).astype('f4')
C.eli(G(0,.62,-.72),(1.55,2.0,2.5),k=.4,resta=True); DI=[]; C.eli(G(0,.93,-.70),(1.3,1.75,1.25),k=.35,resta=True)
Mj=Rax((1,0,0),-R(29)); hj=np.array((0,.30,-.18)); rt=np.random.RandomState(12)
for bj in(0,1):
    for i in range(13):
        t=(i-6)/6; a=t*1.25; r0=np.array((.27*math.sin(a),.80+.27*math.cos(a),-.30 if not bj else -.64)); L=rt.uniform(.11,.20)*(1.15-.4*abs(t)); L*=.35 if rt.rand()<.14 else 1
        q=np.array([r0,r0+[0,.01,(-1,1)[bj]*L*.55],r0+[rt.uniform(-.015,.015),-.01,(-1,1)[bj]*L]])
        if bj: q=(q-hj)@Mj.T+hj
        q=dz(q)@M.T*ES+CZ; C.linea(q,np.array([.19,.16,.05])*(1.1-.25*abs(t)),.06); DI.append(suave(q,8))
DI=cKDTree(np.vstack(DI)); np.savez('/root/w/gmand.npz',P=bes.CABP[0]@M.T*ES+CZ,W=bes.CABP[1]); C.eli(G(0,-.15,-.15),(2.8,3.9,3.0),k=1.2); C.linea(suave([G(0,.35,-1.1),G(0,-.1,-.95),G(0,-.75,-.45)]),np.linspace(.95,1.8,11),1.3)
C.D[sl]=gaussian_filter(C.D[sl],.7)
OJ=[G(s*abs(eye[0])*.80,ey+.1,ez-.26) for s in(-1,1)]
if os.environ.get('VE'):
    from vista import vista; vista(C,'gh',[(0,48,34,0,49,-34),(-55,48,34,0,49,-34),(-100,48,36,0,49,-32),(35,40,30,0,49,-34)],700,760); sys.exit()
bo=lambda P:np.exp(-(((P-G(0,.75,-1.0))/[1.55,2.2,1.8])**2).sum(1)*1.2)*1.3-.25
base=tono_piel(claro=(.46,.41,.345),crudo=bo)
def tono(P,N,c1,c2,n1,n2):
    c=base(P,N,c1,c2,n1,n2); o=np.zeros(len(P)); h=IM(P); d=pliegue(h)[1]; o=np.clip(1-d/.05,0,1)*.7*np.clip((h[:,1]-.2)/.3,0,1)*np.clip((.85-np.abs(h[:,0]))/.2,0,1)
    for e in OJ:
        d=P-e; w=.26+.08*np.sin(P[:,2]*1.9); x=d[:,0]-.3*ruido3(np.c_[P[:,2]*.35,P[:,2]*0,P[:,2]*0+e[0]]); o=np.maximum(o,np.exp(-(x/w)**2)*np.clip(.6-d[:,2]*2,0,1)*np.clip(1+(d[:,2]+6.6)/4.5,0,1)*(d[:,1]>-1.6)*.92)
        x=d[:,0]*.8+.5-.3*ruido3(np.c_[P[:,2]*.4,P[:,2]*0+3,P[:,2]*0+e[0]]); o=np.maximum(o,np.exp(-(x/(w*.55))**2)*np.clip(.6-d[:,2]*2,0,1)*np.clip(1+(d[:,2]+4.)/3,0,1)*(d[:,1]>-1.6)*.7)
    w=np.clip(1.2-DI.query(P,workers=4)[0]/.22,0,1)[:,None]; c=c*(1-w)+np.array((.34,.27,.15))*(.5+.7*np.clip(c1/.2,0,1))[:,None]*w; o=np.clip(o+n1*.12*(o>.05),0,1)[:,None]; return c*(1-o)+np.array((.010,.006,.007))*o
tono.hueso,tono.crudo=(lambda P:np.clip(1.2-DI.query(P,workers=4)[0]/.22,0,1)),bo; saca(C,tono,'pg_h',.02,.9); np.save('gcab.npy',np.array([dict(CZ=CZ,ES=ES,M=M)],object),allow_pickle=True); print('cabeza',round(time.time()-T0))
