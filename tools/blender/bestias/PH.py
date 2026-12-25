# cráneo de El Portón: dos hojas de hueso (cada una con su hueso de juego) y el rostro que duerme adentro
import bes; from bes import *
limpia(); T0=time.time(); c0=np.array((0,34.5,56.6)); an=R(-18); fw=np.array((0,math.cos(an),math.sin(an))); up=np.array((0,-math.sin(an),math.cos(an))); lx=np.array((1.,0,0)); G=lambda x,y,z:c0+lx*x+fw*y+up*z
rt=np.random.RandomState(5); hz=lambda P:np.clip(.92+0*P[:,0],0,1)
for s,n in((1,'pr'),(-1,'pl')):
    C=Escultura((-3 if s>0 else -25,24,39),(25 if s>0 else 3,60,99),.11)
    # la hoja: concha curva, gruesa en el borde, con suturas y nervios de hueso
    U=[]
    for k in range(15):
        z=-7.4+k*1.18; b=max(.2,math.cos((z-1)/11*1.42)); q=suave([G(s*4.0*b,-1.0,z*.8),G(s*(7.4*b+.4),5.4,z),G(s*(6.6*b+.5),12.4,z*.93-.4),G(s*(2.7*b+.55),18.6+1.6*b,z*.62-1.2)],6); U.append(q); C.linea(q,np.interp(np.linspace(0,1,len(q)),[0,.3,.75,1],[1.0,1.15,1.05,.8]),1.1)
    for k in range(1,14,2): q=U[k]; C.linea(q[2:-1]+lx*s*.75,np.interp(np.linspace(0,1,len(q)-3),[0,.5,1],[.3,.62,.3]),.45)
    C.linea(np.array([u[-1] for u in U]),np.full(15,.95),.6); C.linea(np.array([u[-3]+lx*s*.5 for u in U]),np.full(15,.45),.4)
    C.linea(suave([G(s*5.6,1.5,6.6),G(s*8.2,7.2,8.8),G(s*6.6,13.6,7.4),G(s*2.6,19.4,3.6)],6),np.linspace(1.6,.85,19),1.0)   # ceja
    C.eli(G(s*5.9,10.2,3.6),(1.7,3.2,2.3),k=1.0); C.eli(G(s*8.5,10.6,3.5),(1.5,2.5,1.05),(-16,0,-s*12),.75,True); C.eli(G(s*7.9,9.2,3.9),(1.5,1.5,1.2),(12,0,-s*10),.7,True); C.eli(G(s*8.6,12.3,2.9),(1.1,1.5,.75),(-30,0,-s*20),.6,True)
    for k in range(7): C.linea(suave([G(s*(4.6-.12*k),2.5+k*.5,-4.8+k*1.5),G(s*(6.0-.1*k),7,-5.2+k*1.55),G(s*(5.2-.1*k),13,-4.6+k*1.35)]),np.linspace(.5,.12,11),.5)   # tendones por dentro      # cuenca ciega, tapada de hueso
    C.linea(suave([G(s*6.0,2.5,-3.4),G(s*8.6,7,-3.6),G(s*7.2,12.6,-3.0)],6),np.linspace(1.1,.6,13),.9)  # pómulo
    # colmillos del borde: encajan con los de la otra hoja
    AS=[]
    for k in range(1 if s>0 else 2,14,2):
        q=U[k][-1]; x_=abs(q[0]); l=min(rt.uniform(3.7,4.7),2*x_-2.65)
        if l>.35: a=suave([q,q-lx*s*l*.5+fw*.30,q-lx*s*l+fw*.62]); r=np.linspace(min(.62,.25+l*.12),.05,len(a)); C.linea(a,r,.3); AS.append((a,r))
        q=U[k][-6]; l=min(rt.uniform(2.2,3.4),abs(q[0])-.45)
        if l>.5: a=suave([q,q-lx*s*l*.6+fw*.3,q-lx*s*l+fw*1.0]); r=np.linspace(.5,.05,len(a)); C.linea(a,r,.3); AS.append((a,r))
    # cuernos anillados
    q=suave([G(s*5.2,.5,6.2),G(s*10.5,-6,12.5),G(s*17,-8.5,19),G(s*20.5,-3,27),G(s*17,6.5,33),G(s*11.5,13.5,34.0)],9); n_=len(q); r=np.interp(np.linspace(0,1,n_),[0,.12,.5,1],[2.7,2.4,1.7,.14]); C.linea(q,r,1.2)
    T=np.gradient(q,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]
    for m in range(4,n_-7,2):   # anillos: rodajas algo más gruesas
        C.linea([q[m]-T[m]*.22,q[m]+T[m]*.22],[r[m]*1.13]*2,.28)
    for k in range(6): a=k*1.047; w=np.cross(T,[0,0,1]); w/=np.linalg.norm(w,axis=1)[:,None]; v=np.cross(T,w); C.linea(q+(w*math.cos(a)+v*math.sin(a))*(r*.78)[:,None],r*.33,.2)
    q=suave([G(s*5.2,1,-4.4),G(s*8.8,-1,-9),G(s*8.6,6,-14)],6); C.linea(q,np.linspace(1.5,.1,13),.9)   # colmillo de la quijada
    ini=lambda P:np.clip(1-((P-c0)@fw+1.5)/3.2,0,1)*((P-c0)@up<6)
    dn=lambda P:np.exp(-((np.abs(P[:,0])-1.2)/2.0)**2)*((P-c0)@fw>9)*((P-c0)@fw<17)*.75
    def den(P):   # cara de adentro: carne
        x=P@lx*s; r=((P-c0)@fw); q=np.interp(r,[-2,1,5.5,12.5,18.6],[3,5,6.6,5.9,1.6]); return np.clip((q*np.clip(np.cos(((P-c0)@up-1)/11*1.42),.2,1)-x)/.5,0,1)*(r<17.5)*(r>1)*.85*(1-dn(P))
    dq=lambda P:np.maximum(dn(P),den(P))
    saca(C,tono_piel(claro=(.40,.355,.275),medio=(.17,.125,.085),hueso=lambda P:hz(P)*(1-ini(P))*(1-den(P)),crudo=dq),n,.05,.6,asta(AS)); print(n,round(time.time()-T0),flush=True); del C
# garganta: carne que une las hojas y la cara dormida
C=Escultura((-9,26,43),(9,54,69),.07)
C.eli(G(0,.4,0),(5.6,5.0,6.4),(-18,0,0),2.0); C.eli(G(0,-3.5,.4),(4.6,5,5),k=2)
for k in range(16): a=k/16*6.283; C.linea(suave([G(4.2*math.cos(a),1.0,5.6*math.sin(a)),G(3.35*math.cos(a+.12),4.2,5.8*math.sin(a+.12)),G(3.0*math.cos(a+.2),7.4,5.0*math.sin(a+.2)),G(2.9*math.cos(a+.3),9.6+math.sin(k*2.4),4.2*math.sin(a+.3))]),np.linspace(.95,.10,16),.45)   # corona de carne
C.eli(G(0,6.4,0),(3.5,4.2,4.4),(-18,0,0),.8,True)
def dz(P): P=P.copy(); P[:,0]*=.86; z=P[:,2]; P[:,2]=np.where(z<0,z*1.16,z*.98); return P
p,n,_=cabeza_real(0,dz,linea=-.349); M=np.stack([lx,fw,up]); ES=2.75; CZ=G(0,3.5,.3); p=p@M*ES+CZ; n=n@M
H=lambda x,y,z:np.array((x,y,z))@M*ES+CZ; C.nube(p,n,.5,(H(0,.15,0),fw),borde=.5)
eye=J('l-eye')-J('head'); OJ=[]
for s in(-1,1): e=H(s*abs(eye[0])*.86,eye[1]-.02,eye[2]*.98); OJ.append(e); C.eli(e-fw*.10,(.56,.46,.40),(-18,0,0),.12); C.linea(suave([e+lx*(-.52)+fw*.18-up*.08,e+fw*.42-up*.17,e+lx*.52+fw*.18-up*.08]),np.full(11,.05),.05,True)   # párpados cerrados
for k in range(9): a=k/9*6.283; C.linea(suave([H(.80*math.cos(a),.55,.15+1.05*math.sin(a)),H(1.0*math.cos(a+.15),.35,.15+1.25*math.sin(a+.15)),G(3.6*math.cos(a+.2),5.2,4.4*math.sin(a+.2))]),np.linspace(.16,.42,11),.35)   # hebras que la sujetan
def cr(P): d=np.linalg.norm((P-H(0,.95,.05))@M.T/[2.1,1.9,3.0],axis=1); return np.clip((d-1.0)*3,0,1)*.95
bs=tono_piel(claro=(.50,.45,.39),medio=(.22,.165,.145),crudo=cr)
def tono(P,N,c1,c2,n1,n2):
    c=bs(P,N,c1,c2,n1,n2); o=np.zeros(len(P))
    for e in OJ: o=np.maximum(o,np.exp(-(((P-e)@M.T/[.72,.9,.55])**2).sum(1))*.55)
    return c*(1-o[:,None])+np.array((.05,.02,.025))*o[:,None]
tono.hueso,tono.crudo=None,cr; saca(C,tono,'pg',.012,1.2); print(round(time.time()-T0)); np.save('pcab.npy',np.array([dict(c0=c0,fw=fw,up=up,CZ=CZ,ES=ES)],object),allow_pickle=True)
