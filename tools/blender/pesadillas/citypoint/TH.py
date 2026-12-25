# El Tabique: cabeza. Rostro humano entero y despierto, con la boca tapiada: huesos cortos trabados desde la nariz al mentón, los mismos del pecho
import bes,os; from bes import *
limpia(); T0=time.time(); CZ=np.array((0,34.2,45.6)); ES=5.9; al=lambda t:np.clip(t,0,1); rn=np.random.RandomState(4)
def dz(P):
    P=P.copy(); z=P[:,2]; b=np.clip(-z,0,3); P[:,2]=np.where(z<0,z*(1.08+.06*b),z*1.02); P[:,0]*=.94+.05*al(b/1.0); P[:,1]=P[:,1]*.98
    h=np.exp(-((np.abs(P[:,0])-.56)**2/.045+(P[:,2]+.52)**2/.10+(P[:,1]-.85)**2/.3)); P[:,1]-=.17*h; P[:,0]*=1-.13*h; return P
p,n,dien=cabeza_real(3,dz,linea=-.349); M=Rax((1,0,0),R(-6)); p=p@M.T*ES+CZ; n=n@M.T
eye=J('l-eye')-J('head'); ey=eye[1]; ez=eye[2]*1.02; IM=lambda q:((q-CZ)/ES)@M; G=lambda x,y,z:np.array((x,y,z))@M.T*ES+CZ; D_=lambda x,y,z:np.array((x,y,z),'f8')@M.T
C=Escultura((-9.5,22,31),(9.5,45.5,60),.055 if not os.environ.get('VE') else .1); C.nube(p,n,.1,(G(0,-.35,-.75),M@np.array((0,.62,.785))),borde=.8)
sup=cKDTree(p)
def caja(c,E,r,k=.18):
    red=min(r)*.62; ph=rn.uniform(0,6,4); c=np.array(c,'f4'); r=np.array(r,'f4')-red; m=np.linalg.norm(r)+red+k*1.5+.6; sl,X=C.bloque(c-m,c+m); P=[X[i]-c[i] for i in range(3)]; L=[P[0]*E[j][0]+P[1]*E[j][1]+P[2]*E[j][2] for j in range(3)]; u,w=L[0]/(r[0]+red),L[1]/(r[1]+red)
    L=[L[0]+.10*np.sin(w*1.9+ph[3]),L[1]+.09*np.sin(u*2.2+ph[2]),L[2]+.09*(u*u+w*w)+.05*np.sin(u*2.6+ph[0])*np.sin(w*2.2+ph[1])]; Q=[np.abs(L[j])-r[j] for j in range(3)]
    C.une(sl,(np.sqrt(sum(np.maximum(q,0)**2 for q in Q))+np.minimum(np.maximum(np.maximum(Q[0],Q[1]),Q[2]),0)-red).astype('f4'),k)
# ojos hundidos y abiertos, con su globo
OJ=[]
for s in(-1,1):
    e=G(s*abs(eye[0])*.945,ey*.98,ez); OJ.append(e); C.eli(e+D_(0,-.16,0)*ES,(1.3,1.0,1.1),k=.3); C.eli(e+D_(-s*.10,.235,-.03)*ES,(.62,.45,.55),k=.6,resta=True); C.eli(e+D_(0,-.012,0)*ES,(.80,.80,.80),k=.03)   # globo detrás de sus propios párpados
    C.linea(suave([e+D_(-.15*s,.14,.13)*ES,e+D_(.03*s,.19,.20)*ES,e+D_(.21*s,.08,.12)*ES]),np.linspace(.42,.25,11),.7)   # ceja que pesa
# la boca tapiada
C.eli(G(0,.70,-.56),(3.0,2.0,2.6),k=.9); AS=[]
for f in range(4):
    z=-.285-f*.168; hw=(.38,.50,.50,.40)[f]; n_=(3,4,3,2)[f]; an=2*hw/n_
    for i in range(n_):
        x=-hw+(i+.5)*an+rn.uniform(-.012,.012); g=math.atan(1.35*x); E=(D_(math.cos(g),-math.sin(g),0),D_(0,0,1),D_(math.sin(g),math.cos(g),0)); b=G(x,.2,z); t=np.linspace(0,1.1*ES,90); q=b+D_(math.sin(g)*.4,1,0)*t[:,None]; ix=np.clip(((q-C.mn)/C.h).astype(int),0,np.array(C.D.shape)-1); v=C.D[ix[:,0],ix[:,1],ix[:,2]]; k_=len(v)-1-np.argmax(v[::-1]<0); c=q[k_]+E[2]*(rn.uniform(-.10,.10)-.10); w=(an/2-.012+rn.uniform(-.02,.01))*ES; h=(.089-.006+rn.uniform(-.008,.006))*ES
        AS.append((np.array([c-E[0]*w*.62+E[2]*.1,c+E[2]*.2,c+E[0]*w*.62+E[2]*.1]),[h*.85]*3,E,c,w,h))
for q_,r_,E,c,w,h in AS:
    caja(c,E,(w,h,.72))
    for _ in range(rn.randint(0,3)): o=c+E[2]*.58+E[0]*rn.uniform(-.6,.6)*w; C.linea([o-E[1]*h*1.15-E[2]*.12,o+E[2]*.02,o+E[1]*h*1.15-E[2]*.12],[.06,.09,.06],.12)   # hebras de piel que cruzan la junta
AS=[a[:2] for a in AS]
C.eli(G(0,-.15,-.15),(2.8,3.9,3.0),k=1.2); C.linea(suave([G(0,.35,-1.0),G(0,-.1,-.90),G(0,-.75,-.45)]),np.linspace(1.4,2.6,11),1.3); np.savez('/root/w/tmand.npz',P=bes.CABP[0]@M.T*ES+CZ,W=bes.CABP[1]*0)
if os.environ.get('VE'):
    from vista import vista; vista(C,'th',[(-90,46,24,0,45,-37),(-40,44,24,0,45,-37),(0,46,24,0,45,-37),(20,34,22,0,45,-37)],700,760); sys.exit()
bo=lambda P:np.exp(-(((P-G(0,.88,-.52))/[3.6,1.6,2.9])**2).sum(1)*1.6)*1.25-.3
base=tono_piel(claro=(.46,.41,.345),crudo=bo)
def tono(P,N,c1,c2,n1,n2):
    c=base(P,N,c1,c2,n1,n2); o=np.zeros(len(P))
    for e in OJ:
        d=P-e; o=np.maximum(o,np.exp(-((d/[1.55,2.0,1.15])**2).sum(1)*1.2)*.95); w=.30+.08*np.sin(P[:,2]*1.7); x=d[:,0]-.3*ruido3(np.c_[P[:,2]*.35,P[:,2]*0,P[:,2]*0+e[0]]); o=np.maximum(o,np.exp(-(x/w)**2)*al(-d[:,2]*2)*al(1+(d[:,2]+6.)/4)*(d[:,1]>-1.8)*.85)
    c=c*(1-al(o+n1*.1*(o>.05))[:,None])+np.array((.012,.007,.008))*al(o)[:,None]
    for e in OJ: # globo: lechoso, con la pupila chica mirando al frente
        g=e+D_(0,-.012,0)*ES; d=P-g; r=np.linalg.norm(d,axis=1); m=al((.85-r)/.04)*(d@D_(0,1,0)>.1); a=np.linalg.norm(d-np.outer(d@D_(0,1,0),D_(0,1,0)),axis=1); k=np.array((.40,.385,.33))*(1-.35*al((a-.45)/.4))[:,None]; k=k*(1-al((.36-a)/.05)[:,None])+np.array((.10,.115,.11))*al((.36-a)/.05)[:,None]; k=k*(1-al((.17-a)/.04)[:,None])+.004; c=c*(1-m[:,None])+k*m[:,None]
    return c
tono.hueso,tono.crudo=None,bo; saca(C,tono,'tb_h',.015,.9,asta(AS)); np.save('tcab.npy',np.array([dict(CZ=CZ,ES=ES,M=M)],object),allow_pickle=True); print('cabeza',round(time.time()-T0))
