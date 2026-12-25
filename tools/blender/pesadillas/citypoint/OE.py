# El Ovillo: las placas. Cada una es distinta: hueso ancho como un omóplato, con estrías y anillos de crecimiento como una uña vieja, borde gastado y raíz de carne.
# Se esculpen extendidas en una mesa (una por celda); rig/hace_o.py las lleva a su lugar en el lomo. Dónde va cada una: ov.py
import os; from bes import *; import ov
limpia(); T0=time.time(); rn=np.random.RandomState(21); H=float(os.environ.get('H',.13)); NX=8; CX,CY=20.5,22.5; Z0=40.
NY=math.ceil(len(ov.PL)/NX); C=Escultura((-1,-1,Z0-6),(NX*CX+1,NY*CY+1,Z0+4),H); O=[]
for i,p in enumerate(ov.PL):
    o=np.array(((i%NX+.5)*CX,(i//NX+.5)*CY,Z0)); O.append(o); W,L=p['W'],p['L']; sl,X=C.bloque(o-[W/2+1.2,L/2+1.6,5.4],o+[W/2+1.2,L/2+1.6,3]); X,Y,Z=[a.astype('f4') for a in np.broadcast_arrays(X[0]-o[0],X[1]-o[1],X[2]-o[2])]; sh=X.shape
    x2,y2=X[:,:,0],Y[:,:,0]; v=y2/(L/2); f=rn.uniform(0,6.28,8); r_=lambda k,s:ruido3(np.stack([x2*k+s,y2*k+7*i,0*x2+i],-1).reshape(-1,3)).reshape(x2.shape)
    # contorno: angosto en la raíz, ancho al medio, borde libre redondeado y mordido
    an=np.interp(v,[-1.05,-.85,-.5,0,.45,.75,.92,1.0],[.42,.58,.80,.97,1.0,.84,.56,.20])*W/2; bor=.50*r_(.22,3)+.13*r_(.9,9); u=x2/np.maximum(an,.2); an=an+bor*np.clip(v+.4,0,1)
    for _ in range(rn.randint(0,3)): g=rn.uniform(-1.25,1.25); q=np.array((math.sin(g)*W*.47,L*(.06+.42*math.cos(g)))); an=an-.7*np.exp(-(((x2-q[0])/rn.uniform(.7,1.5))**2+((y2-q[1])/rn.uniform(.9,1.9))**2))*2.0
    fo=np.maximum((np.abs(x2)-an)*.80,(np.abs(y2)-L/2+.10*r_(.8,2))*1.0)           # <0 adentro
    de=np.clip(-fo,0,9)
    me=-x2**2/2/p['Rx']-y2**2/2/p['Ry']+.55*np.exp(-(x2/(W*.13))**2)*np.clip(1-np.abs(v-.0)*.55,0,1)*(.75+.25*np.sin(y2*.9+f[0]))-.25*np.exp(-((np.abs(x2)-W*.24)/(W*.09))**2)+.16*r_(.22,5)   # quilla baja y dos valles
    ed=(L/2-y2)+.30*x2**2/W; pa=np.maximum(ed,0)**.72/2.3+.55*r_(.16,11)+.12*r_(.7,12); an_=(pa-np.floor(pa)); ri=(.055*np.clip(1-np.abs(an_-.14)/.14,0,1)-.045*an_)*np.clip(.75+.9*r_(.13,13),.1,1.3)                       # anillos de crecimiento
    est=r_(.18,20); es=(.012*np.sin(x2*4.7+2.6*est+f[1])+.008*np.sin(x2*9.3+f[2]+3*r_(.22,30)))*np.clip(.6+1.3*r_(.2,33),0,1.2)+.20*r_(.42,40)+.10*r_(1.1,41)+.05*r_(2.6,42); gri=np.abs(r_(.16,50)*1.0+x2*.035*math.sin(f[4])); es=es-.26*np.clip(1-gri/.028,0,1)*np.clip(.35+v+r_(.1,60),0,1)
    gr=np.interp(v,[-1,-.6,.3,1],[.95,.85,.62,.36])*np.clip(de/1.3,.17,1)**.55
    zz=Z-me[:,:,None]; arr=zz-(gr+ri+es)[:,:,None]; aba=-zz-(gr*.75+.05*np.sin(x2*2.2+f[3]))[:,:,None]; q=[arr,aba,np.repeat(fo[:,:,None],sh[2],2)]; d=np.maximum(np.maximum(q[0],q[1])*.85,q[2]); C.une(sl,d.astype('f4'),.08)
    # raíz: almohadilla de carne bajo la base y hebras que la amarran
    b=o+[0,-L*.33,-1.5-(L*.33)**2/2/p['Ry']]; C.eli(b,(W*.25,L*.13,.75),k=.9)
    for k in range(9): x=rn.uniform(-.34,.34)*W; C.linea(suave([o+[x,-L*.40,-1.6-(L*.4)**2/2/p['Ry']-x*x/2/p['Rx']],o+[x*1.05,-L*.24,-1.35-x*x/2/p['Rx']-(L*.24)**2/2/p['Ry']],o+[x*1.1,-L*rn.uniform(-.05,.12),-.75-x*x/2/p['Rx']]]),np.linspace(.42,.12,11),.35)
O=np.array(O)
if os.environ.get('VE'):
    from vista import vista; m=(NX*CX/2,Z0,-NY*CY/2); vista(C,'oe',[(0,Z0+190,m[2]*0+40,m[0],Z0,m[2]),(0,Z0+60,40,m[0]-30,Z0,m[2]+30),(30,Z0-45,40,m[0]-30,Z0,m[2]+30)] ,1300,1000); print(round(time.time()-T0)); sys.exit()
def zona(P): i=np.clip((P[:,1]//CY).astype(int)*NX+(P[:,0]//CX).astype(int),0,len(O)-1); return P-O[i],np.array([(p['W'],p['L'],p['Rx'],p['Ry']) for p in ov.PL])[i]
def raiz(P): q,w=zona(P); h=q[:,2]+q[:,0]**2/2/w[:,2]+q[:,1]**2/2/w[:,3]; return np.clip((-h-.55)/.35,0,1)*np.clip((.02-q[:,1]/w[:,1])*9,0,1)
saca(C,tono_piel(claro=(.27,.232,.192),medio=(.105,.076,.06),crudo=lambda P:raiz(P)*.42),'oe_c',.02,.5,lambda P:1-raiz(P)); np.save('oplacas.npy',O); print('placas',round(time.time()-T0))
