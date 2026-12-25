# El Ovillo: cabeza. Ojos y boca apretados, el ceño arriba: el gesto de quien espera que pase. Rostro entero, sin ninguna deformidad
import os; from chico import *; from scipy.ndimage import gaussian_filter
limpia(); T0=time.time(); VE=os.environ.get('VE',''); CZ=np.array((0,22.6,57.0)); ES=5.1; al=lambda t:np.clip(t,0,1); rn=np.random.RandomState(4); M=Rax((1,0,0),R(-40))
F1=[('asian-male-young',.55),('caucasian-male-young',.45),('universal-male-young-minmuscle-minweight',1),('l-cheek-volume-decr',.7),('r-cheek-volume-decr',.7),('head-oval',.6),
 *[(f'x-cau-eye-{l}-closure',1.0) for l in('left','right')],*[(f'x-cau-eyebrows-{l}-inner-up',.95) for l in('left','right')],*[(f'x-cau-eyebrows-{l}-down',.45) for l in('left','right')],('x-cau-mouth-compression',.8),('x-cau-mouth-retraction',.35),('x-cau-nose-compression',.4),*[(f'{l}-eye-bag-incr',.6) for l in 'lr'],('mouth-angles-down',.5)]
p,n,d_,OJ=cabeza(F1,0); G=lambda x,y,z:np.array((x,y,z))@M.T*ES+CZ; D_=lambda x,y,z:np.array((x,y,z),'f8')@M.T
e=np.array(OJ['l-eye']); e[0]=abs(e[0]); ex,ez=e[0],e[2]; SU=os.environ.get('SU','1')!='0'
# arrugas: se marcan moviendo la piel, no tallándola. (x,z) en decímetros desde la base del cráneo, a los dos lados; h<0 hunde
def linea(L,an,h,punta=.25):
    L=np.array(L,'f8'); L=suave(np.c_[L,L[:,0]*0],6)[:,:2]; d,i=cKDTree(L).query(np.c_[np.abs(p[:,0]),p[:,2]]); u=i/(len(L)-1); w=np.clip(np.minimum(u,1-u)/punta,0,1); w=w*w*(3-2*w); fr=np.clip((n[:,1]-.05)/.4,0,1); return h*np.exp(-(d/an)**2)*w*fr
D0=np.zeros(len(p)); raya=lambda t:ez-.050+.045*(t/.15)**2
if SU:
    D0+=linea([(ex+t,raya(t)) for t in np.linspace(-.17,.19,9)],.011,-.022,.12); D0+=linea([(ex+t,raya(t)+.032) for t in np.linspace(-.16,.18,9)],.020,.012)+linea([(ex+t,raya(t)-.034) for t in np.linspace(-.16,.18,9)],.020,.013)
    D0+=linea([(ex+t,ez+.105-.9*max(0,abs(t)-.02)**2) for t in np.linspace(-.15,.18,9)],.016,-.016)
    for a,l in((-.55,.15),(-.18,.20),(.18,.19),(.50,.14)): D0+=linea([(ex+.20+u*math.cos(a),ez-.03+u*math.sin(a)) for u in np.linspace(0,l,6)],.014,-.013)
    for i in range(3): D0+=linea([(ex+t,ez-.145-.045*i+.10*(t/.2)**2) for t in np.linspace(-.14,.17,8)],.015,-.010+.002*i)
    D0+=linea([(.055+.022*i,ez+.09+.06*i) for i in range(5)],.018,-.020)+linea([(.10+.03*i,ez+.10+.06*i) for i in range(5)],.03,.012)
    D0+=linea([(.19+.13*t,-.08-.26*t) for t in np.linspace(0,1,7)],.022,-.020)+linea([(.25+.13*t,-.06-.24*t) for t in np.linspace(0,1,7)],.05,.016)
    for i in range(3): D0+=linea([(x,ez+.29+.10*i+.04*math.cos(x*5+i)) for x in np.linspace(0,.27-.03*i,9)],.022,-.013+.002*i,.02)*np.clip((.30-np.abs(p[:,0]))/.12,0,1)
    D0+=.010*np.exp(-((np.hypot(np.abs(p[:,0])-.10,(p[:,2]-OJ['boca'][1]+.12))/.06)**2))*0-.006*np.exp(-((np.abs(p[:,0])/.16)**2+((p[:,2]-OJ['boca'][1]+.17)/.05)**2))*(n[:,1]>.3)
p=p+n*(.45*D0)[:,None]; p=p@M.T*ES+CZ; n=n@M.T
C=Escultura((-8.5,14,41),(8.5,40,72),.055 if not VE else .075); C.nube(p,n,.1,(G(0,-.35,-.75),M@np.array((0,.62,.785))),borde=.8); y0=.97; by,bz=OJ['boca'][0],OJ['boca'][1]
for s in(-1,1): C.eli(G(s*ex,e[1]+.035,ez-.03),(.150*ES,.150*ES,.120*ES),(-40,0,0),k=.05)   # el globo tapa la rendija
for t in np.linspace(-1,1,13): C.eli(G(t*.205,by-.058-.075*t*t,bz-.002-.012*t*t),(.035*ES,.050*ES,.034*ES),(-40,0,0),k=.05)   # labios sellados
m0=G(0,by,bz-.03); sl,X=C.bloque(m0-[2.0,1.3,1.1],m0+[2.0,1.3,1.1]); X=np.broadcast_arrays(*X); w_=np.clip(1.25-np.sqrt(((X[0]-m0[0])/1.7)**2+((X[1]-m0[1])/1.1)**2+((X[2]-m0[2])/.8)**2),0,.5)*2; C.D[sl]=C.D[sl]*(1-w_)+gaussian_filter(C.D[sl],.085/C.h)*w_   # la línea de la boca, sin dientes de sierra
C.eli(G(0,-.15,-.15),(2.4,3.4,2.6),k=1.2); C.linea(suave([G(0,.16,-.70),G(0,-.18,-.84),G(0,-.62,-.72)]),np.linspace(.9,2.1,11),1.5)   # la garganta va hacia atrás y se mete en el cuello: si asoma bajo la pera, panza arriba parece una pelota
for s in(-1,1): C.linea(suave([G(s*.42,-.05,-.45),G(s*.36,-.12,-.80),G(s*.24,-.42,-1.05)]),np.linspace(.35,.70,11),.6)
if VE:
    from vista import vista; f=G(0,.3,-.05); vista(C,'oh',[(0,f[2]-14,24,0,f[2],-f[1]),(-45,f[2]-8,26,0,f[2],-f[1]),(-90,f[2],26,0,f[2],-f[1]),(-20,f[2]-9,12,0,f[2]-1,-f[1])],640,700)
    from PIL import Image; I=[Image.open(f'/tmp/v_oh_{i}.jpg') for i in range(4)]; S=Image.new('RGB',(2560,700)); [S.paste(m,(i*640,0)) for i,m in enumerate(I)]; S.save('/tmp/v_oh.jpg',quality=88); print(round(time.time()-T0)); sys.exit()
bo=lambda P:np.exp(-(((P-G(0,OJ['boca'][0],OJ['boca'][1]))/[2.0,1.2,.8])**2).sum(1)*1.6)*.5
base=tono_piel(claro=(.47,.42,.355),crudo=lambda P:bo(P)*0)
O_=[G(s*ex,y0,ez) for s in(-1,1)]
def tono(P,N,c1,c2,n1,n2):
    c=base(P,N,c1,c2,n1,n2); o=np.zeros(len(P)); Q=(P-CZ)@M
    for e_ in O_: q=(P-e_)@M; o=np.maximum(o,np.exp(-((q/[1.35,1.6,.95])**2).sum(1)*1.1)*.62); w=.16+.06*np.sin(P[:,2]*2.1); x=q[:,0]-.25*ruido3(np.c_[q[:,2]*.5,q[:,2]*0,q[:,2]*0+e_[0]]); o=np.maximum(o,np.exp(-(x/w)**2)*al(-q[:,2]*2-.5)*al(1+(q[:,2]+4.2)/3)*(q[:,1]>-1.8)*.50)   # ojeras, y el rastro que dejó llorar
    c=c*(1-al(o+n1*.1*(o>.05))[:,None])+np.array((.045,.022,.024))*al(o)[:,None]; b=al(bo(P)*1.4)[:,None]; return c*(1-b*.6)+c*np.array((.9,.45,.45))*b*.6
tono.hueso,tono.crudo=None,None; saca(C,tono,'oh_h',.015,.9); np.save('ocab.npy',np.array([dict(CZ=CZ,ES=ES,M=M)],object),allow_pickle=True); print('cabeza',round(time.time()-T0))
