# La Zancuda, modelo definitivo. En metros, frente = +Y, x>0 = su derecha
import os; from bes import *; from anat import *
limpia(); rn=np.random.RandomState(4); T0=time.time(); HU={}
C=Escultura((-20.5,-36,-.6),(20.5,40,79),float(os.environ.get('H',.11)))
esp=suave([(0,-21,53.5),(0,-14.5,59),(0,-5,62),(0,5,63.2),(0,13,62.4)],6)
C.linea(esp,np.interp(np.linspace(0,1,len(esp)),[0,.25,.6,1],[2.6,2.4,2.8,3.2]),2)
C.eli((0,6.5,57.3),(7.1,10.4,8.9),(8,0,0),2.5); C.eli((0,-6,57.8),(3.5,8.6,3.7),(-10,0,0),3.5); C.eli((0,-15.5,56.2),(3.6,4.6,3.6),(0,0,0),4)
C.eli((0,9,52.6),(5.9,11,9.0),(8,0,0),.9,True); C.eli((0,14.5,51),(4.6,7.5,9),(0,0,0),.9,True)
# jaula: costillas planas, cada una con su doblez, y el cartílago que no alcanza a cerrar
for i in range(11):
    y=-3.6+i*1.72; a=1-.33*abs(i-5)/5
    for s in(-1,1):
        q=suave([(s*1.0,y-1.2,63.2),(s*5.8*a,y-.9,61.6),(s*8.5*a,y+.3,56.4),(s*7.9*a,y+1.7,50.6),(s*4.9*a,y+3.2,46.0+abs(i-5)*.45),(s*(1.1+.5*(i%2)),y+4.2,45.4+abs(i-5)*.6)],6); r=np.linspace(.86,.36,len(q)); C.linea(q,r,.4); C.linea(q+V3(0,.42,0),r*.75,.3)
        if i<10:
            for _ in range(4): t=rn.randint(6,24); w=q[t]; C.linea([w,w+V3(-s*.25,.9,-.5+rn.uniform(-.5,.2)),w+V3(0,1.75,rn.uniform(-.3,.3))],[.16,.09,.14],.22)
# apófisis del espinazo
AS=[]
for i,p in enumerate(esp[1:]): t=i/len(esp); h=2.6+2.6*math.sin(min(1,t*1.15)*math.pi); C.linea([p+V3(0,0,1.8),p+V3(0,-.8,2.2+h*.5),p+V3(0,-1.9,2.2+h)],[.85,.55,.12],.6); AS.append(([p+V3(0,-.6,2.2+h*.35),p+V3(0,-1.9,2.2+h)],[.6,.12]))
# lomo: cuerdas que van del espinazo a la cadera y tendones sueltos sobre el hueco
for s in(-1,1):
    for k in range(6): t=k/5; C.linea(suave([V3(s*(1.3+t*.8),-1.5-k*.6,63.6-t*.6),V3(s*(2.4+t*2.0),-8.5,61.8-t*2.6),V3(s*(3.0+t*2.2),-15.5+k*.3,59.2-t*2.6)],6),np.r_[np.linspace(.25,.72,7),np.linspace(.68,.22,6)],.35)
    for k in range(4): C.linea(suave([V3(s*(5.5-k*.55),-2.2+k*.65,51.6-k*1.55),V3(s*(4.6-k*.4),-7.6,53.6-k*.75),V3(s*(4.8-k*.5),-13.5,55.2-k*.7)],6),np.r_[np.linspace(.3,.14,7),np.linspace(.16,.34,6)],.3)
# cadera y omóplatos que empujan la piel
for s in(-1,1):
    C.linea(suave([(s*1.6,-22,55),(s*4.6,-19.5,58.4),(s*6.2,-15.5,58.6),(s*5.2,-12.6,56.4)]),np.array([.8]*5+[1.25]*5+[1.2]*5+[.6])*.72,3.0)
    C.eli((s*5.4,9.2,60.6),(1.5,5.6,4.2),(-18,0,s*14),1.6); C.linea(suave([(s*3.6,3.2,64.6),(s*5.6,7.4,64.2),(s*6.8,11.8,60.6)]),np.linspace(.5,.95,11),.7)
    for k in range(5): C.musc((s*2.4,1.5-k*2.0,62.8-k*.3),(s*6.4,9.5,58.4),1.2,.5,(s*.8,0,.3),.5,1,3,k)
# cuello: columna, tráquea colgante y cuerdas
cu=suave([(0,11.5,62.4),(0,18,69.4),(0,26,73.2-1.2),(0,33,69.6),(0,36.3,63.4),(0,36.2,58.2)],6); n=len(cu); rc=np.interp(np.linspace(0,1,n),[0,.2,.5,.8,1],[4.0,2.9,2.05,1.8,1.9]); C.linea(cu,rc*.8,1.6)
for s in(-1,1):
    for k,(a,b,r) in enumerate(((0,17,1.3),(4,24,1.05),(9,30,.95),(1,30,.7))):
        q=cu[a:b+1]; t=np.linspace(0,1,len(q)); lat=(1-.5*t)*rc[a:b+1]*(.85,.75,.8,.5)[k]; alt=(1.0,-.2,.5,-1.0)[k]*rc[a:b+1]*.7; C.linea(q+np.c_[s*lat,-alt*.25,alt],r*np.sin(np.clip(t*.86+.1,0,1)*np.pi)**.6+.12,.35)
C.linea(cu[3:]+V3(0,.2,0)+np.c_[np.zeros(n-3),np.zeros(n-3),-rc[3:]*.95],.75+.13*np.sin(np.arange(n-3)*2.4),.4)
for i,p in enumerate(cu[2:-3]): T=cu[i+3]-cu[i+1]; T/=np.linalg.norm(T); U=np.cross([1,0,0],T); C.linea([p+U*rc[i]*.7,p+U*(rc[i]*.8+1.5+.5*math.sin(i*.7))-T*.9],[.62,.1],.5)
# patas: adelante, piernas con la rodilla al frente; atrás, brazos con el codo hacia atrás. Las cuatro terminan en mano
PAT={}; NU={}; I3=[(1,0,0),(0,1,0),(0,0,1)]; LA=(V3(5.9,10,58.2),V3(12.6,18.2,31.5),V3(12.4,13.4,4.6)); LB=(V3(4.6,-16.6,55.6),V3(12.0,-25.6,31.0),V3(11.6,-18.6,4.6))
mA=miembro_real(SE,'T',*LA,(.15,1,.1),[(1,0,0),(0,.96,.28),(0,-.28,.96)],((2.9,3.6,4.6),(3.5,3.3),(3.5,3.3)),corta=[((0,0,1.75),(0,0,-1)),((.12,0,0),(1,0,0))],sem=2,re=.20,su=.13,he=.016,fina=.12)
mB=miembro_real(SE,'D',*LB,(.1,1,.2),[(1,0,0),(0,.9,-.43),(0,.43,.9)],((3.4,4.6,4.4),(5.7,5.4),(5.0,4.7)),corta=[((1.0,0,0),(1,0,0)),((0,0,4.0),(0,0,1))],sem=7,re=.20,su=.13,he=.016,fina=.05)
for s in(-1,1):
    for j in(0,1):
        k=('R' if s>0 else 'L')+'DT'[j]; ho,co,mu=[np.asarray(a)*V3(s,1,1) for a in(LA,LB)[j]]; PAT[k]=(ho,co,mu); u=(co-ho)/np.linalg.norm(co-ho); d=(mu-co)/np.linalg.norm(mu-co); e=u-d; e/=np.linalg.norm(e); l=V3(s,0,0); C.linea([ho,co],[1.3,.9],1.2); C.linea([co,mu],[.9,.7],.9)
        p,N_,A_,W_,pl=(mA,mB)[j] if s>0 else espejo(*(mA,mB)[j]); nube_p(C,p,N_,A_,W_,.7,pl); NU[k]=(p[::3].astype('f4'),W_[::3].astype('f4'))
        # rótula y punta de hueso que rompe la piel
        C.eli(co+e*1.0,(.95,.85,1.35),k=1.0); q=[co+e*1.0-d*.3,co+e*2.3-d*.9,co+e*3.2-d*2.2]; C.linea(q,[.8,.5,.10],.8); AS.append((q[1:],[.5,.10]))
        C.linea([mu-d*3,mu],[1.0,1.15],1.0); C.eli(mu,(1.35,1.15,1.2),k=.9); C.eli(mu+l*1.0+V3(0,0,.5),(.62,.62,.75),k=.5); C.eli(mu-l*1.0+V3(0,0,.4),(.6,.6,.7),k=.5)
FO=planta([(0,10,8)]+[(0,30,4)]*4,(34,17,5,-8,-21),(1.55,1.5,1.35),.80,(0,0,0),5.0,(0,.93,-.38),4.6,piso=.55)
MA={}
for (k,(ho,co,mu)) in PAT.items():
    s=1 if k[0]=='R' else -1; esc=5.0; MA[k]=mano_en(C,mu,(s*.10,.93,-.38),(0,0,1),s,esc,FO,.55)
    for d in range(1,6):   # uñas largas, gastadas
        a,b=MA[k][d,3],MA[k][d,4]; v=(b-a)/np.linalg.norm(b-a); v=v*[1,1,.12]; v/=np.linalg.norm(v); q=[b-v*.35+V3(0,0,.16),b+v*.75+V3(0,0,.10),b+v*1.6+V3(0,0,-.05)]; C.linea(q,[.33,.24,.03],.12); AS.append((q,[.33,.24,.03]))
for k,JJ in MA.items():
    for d in range(1,6):
        for f in(1,2,3):
            p=JJ[d,f]; C.eli(p+V3(0,0,.16),(.47,.47,.45) if f<3 else (.40,.40,.38),k=.45)
        a,b=JJ[d,1],PAT[k][2]; C.linea([a+V3(0,0,.35),a*.6+b*.4+V3(0,0,.62),b+V3(0,0,.95)],[.13,.17,.2],.18)   # tendones del dorso
P_=lambda P:np.clip((13-P[:,2])/10,0,1)
if os.environ.get('VE'):
    from vista import vista; vista(C,'zz',[(-120,24,118,0,36,2),(180,30,112,0,36,0),(-50,26,122,0,38,2),(-95,48,46,8,48,-6)],820,720); sys.exit()
rojo=lambda P:(np.linalg.norm((P-np.array([0,8.5,54]))/[6.7,11.6,10],axis=1)<1)*.95
saca(C,tono_piel(puntas=P_,crudo=rojo),'zc',.13,cuerno=asta(AS))
np.save('zhue.npy',np.array([dict(nubes=NU,patas=PAT,manos=MA,esp=esp,cu=cu)],object),allow_pickle=True); print('cuerpo',round(time.time()-T0)); del C
