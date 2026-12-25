# El Pliegue: abanico. Cinco varillas de hueso y piel plegada entre ellas, rota en los bordes. Se esculpe un lado, plano y abierto; coordenadas locales (u,w,v+45)
import bes,os; from bes import *; import fan; from fan import *; from horno import grieta,rui
limpia(); T0=time.time(); rn=np.random.RandomState(4); H_=float(os.environ.get('H',.12)); ZO=45.
C=Escultura((-2.5,-5.5,6),(51,10,116),H_)
X=[C.mn[i]+C.h*np.arange(C.n[i],dtype='f4') for i in range(3)]; u,v=np.meshgrid(X[0],X[2]-ZO,indexing='ij'); k,t,s,fu=campo(u,v); r=s*(LAR[k]*(1-t)+LAR[k+1]*t); P2=np.stack([u.ravel(),v.ravel(),0*u.ravel()],1)
n1=ruido3(P2*.16).reshape(u.shape); n2=ruido3(P2*.55+9).reshape(u.shape)
# pliegues de papel: tres quiebres filosos entre varilla y varilla; cada uno sube y baja, y el filo viene roto de tanto doblarse
NP=3; z=(t*NP)%1; tri=1-np.abs(z*2-1); q_=np.floor(t*NP); am=np.clip(s*2.2,0,1)*np.interp(s,[0,.4,1],[.5,2.0,3.1]); w0=curva(r)-am*(tri**.92)*(1+.18*np.sin(q_*2.1+k))+.20*n1+.09*n2
cre=np.minimum(np.abs(z-.5),np.minimum(z,1-z))*np.interp(s,[0,1],[1.2,7.5]); w0-=.16*np.exp(-(cre/.35)**2)*np.where(np.abs(z-.5)<.25,1,-1)
bo=BORDE+.045*np.sin(np.pi*t)-.035*np.abs(np.sin(t*NP*np.pi))+.020*n1+.014*n2; de=(bo-s)*46
for i in range(NB-1):
    for _ in range(3): # desgarros: siguen el quiebre
        a=(rn.randint(1,NP*2))/(NP*2)+rn.uniform(-.02,.02); l=rn.uniform(.08,.34); an=rn.uniform(.012,.03); m=k==i; tt=a+.02*np.sin(s*15+_); de=np.where(m,np.minimum(de,(np.abs(t-tt)-an*np.clip((s-(BORDE-l))/l,0,1)**.8)*26*np.clip(s,.2,1)+np.where(s<BORDE-l,9,0)),de)
    a,b,q=rn.uniform(.25,.75),rn.uniform(.45,.72),rn.uniform(.5,1.15); m=k==i; d=np.hypot((t-a)*26*s,(s-b)*46*.38)-q+.45*n2; de=np.where(m,np.minimum(de,d),de)
de=np.minimum(de,(s-.03)*46); de=np.where(fu,-9,de)
ve=np.clip(grieta(P2,.10,3,7)+.7*grieta(P2,.22,8,9),0,1).reshape(u.shape); ra=np.abs(np.sin(s*46*1.1+n1*2.2+t*3))**5; th=.21+.13*ve+.05*ra+.10*np.exp(-(cre/.4)**2)+.08*np.exp(-(de/1.2)**2)
gx,gy=np.gradient(w0,C.h); co=1/np.sqrt(1+gx**2+gy**2)
D=np.empty(C.D.shape,'f4')
for j,y in enumerate(X[1]): D[:,j,:]=np.maximum((np.abs(y-w0)*co-th),-de*.7)
C.D=np.minimum(C.D,np.clip(D,-3,3)) if C.D.max()<1e3 else np.minimum(C.D,D)
AS=[]; loc=lambda q:np.c_[q[:,0],q[:,2],q[:,1]+ZO]
for i in range(NB):
    q=eje(i,41); f=np.linspace(0,1,41); q=q+np.c_[.35*np.sin(f*9+i),.35*np.cos(f*8+i*2),0*f]*(f>.03)[:,None]; q[:,2]+=-.55; q[-9:,2]-=np.linspace(0,1,9)**2*2.4; q=loc(q)
    # varilla ancha como costilla: dos cantos y una canal al medio
    rr=np.interp(f,[0,.05,.14,.44,MED,.60,.82,.93,1],[1.9,1.7,1.15,.95,1.3,.98,.92,.72,.16])*(1-.04*i); d=np.array((DIR[i][1],0,-DIR[i][0])); an=np.interp(f,[0,.1,.45,.6,.85,1],[.2,.75,1.0,1.05,1.0,.1])[:,None]
    for g in(-1,1): e=q+d*g*an+V3(0,-.1,0); C.linea(e[:-1],rr[:-1]*.72,.5); AS.append((e[2:],rr[2:]*.70))
    C.linea(q[2:-1]+V3(0,.25,0),rr[2:-1]*.6,.5); AS.append((q[2:],rr[2:]*.8)); C.linea(q[4:-4]+V3(0,-1.05,0),rr[4:-4]*.26,.3,True)
    m=q[int(MED*40)]; C.eli(m+V3(0,-.5,0),(1.7,1.3,1.7),k=.8); AS.append(([m+V3(0,-1.2,0),m+V3(0,-1.6,0)],[1.0,.6]))
if os.environ.get('VE'):
    from vista import vista; vista(C,'ga',[(0,60,175,22,58,0),(180,60,175,22,58,0),(60,75,120,22,60,0),(170,75,60,24,80,0)],700,760); sys.exit()
raw=lambda P:(lambda a:a)(np.clip(1-map_coordinates(de.astype('f4'),[(P[:,0]-C.mn[0])/C.h,(P[:,2]-C.mn[2])/C.h],order=1,mode='nearest')/1.1,0,1)*.8)
saca(C,tono_piel(claro=(.44,.385,.32),medio=(.20,.13,.11),crudo=raw),'pg_a',.05,.5,asta(AS)); print('abanico',round(time.time()-T0))
