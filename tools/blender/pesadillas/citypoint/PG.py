# El Pliegue, segunda versión: cuerpo. 1 unidad = 2,5 cm, frente = +Y, x>0 = su derecha. Anda en cuatro manos; el pecho va abierto y el abanico (GA.py) nace del espinazo
import bes,os; from bes import *; from anat import *
limpia(); rn=np.random.RandomState(21); T0=time.time()
C=Escultura((-26,-46,-.6),(26,40,70),float(os.environ.get('H',.125)))
esp=suave([(0,-33,29.5),(0,-28.5,37),(0,-18,46),(0,-5,54.5),(0,7,57.5),(0,15,55.5)],6); ne=len(esp)
C.linea(esp,np.interp(np.linspace(0,1,ne),[0,.12,.3,.6,.85,1],[1.6,2.8,3.7,5.0,5.8,4.8]),3)
C.eli((0,3,47),(10.8,11.8,12.2),(20,0,0),4.5); C.eli((0,-16,38.5),(5.4,12.8,5.8),(38,0,0),4); C.eli((0,-27.5,31),(5.4,6.2,5.8),(0,0,0),4.5)
for s in(-1,1):
    for k in range(12): # dorsal en abanico, trapecio, lumbares
        t=k/11; a=esp[int(np.interp(t,[0,1],[ne-6,int(ne*.18)]))]+V3(s*(2.5+.5*(1-t)),0,2.2-1.*t); b=V3(s*(12.0-1.*t),6.2-1.5*t,51-6*t); m=(a+b)/2+V3(s*(2.6+1.8*t),-1.,2.3-3.6*t)
        C.linea(suave([a,a*.55+m*.45,m,m*.35+b*.65,b],5),np.array([.38]*3+[.68]*3+[1.05]*5+[1.12]*5+[.85]*4+[.6])[:21],.65)
        if k<11: C.linea(suave([a+V3(0,-.95,0),m+V3(s*.3,-1.1,.25),b+V3(0,-.25,-.35)],7),np.r_[np.linspace(.2,.52,8),np.linspace(.52,.25,7)],.35)
    for k in range(6): t=k/5; C.linea(suave([V3(s*1.9,13-k*3.0,58.6+.3*k),V3(s*(6.8-t),12-k*1.8,58.4-t),V3(s*11.6,9.4-k*.5,55.6)],6),np.r_[np.linspace(.4,1.12,7),np.linspace(1.1,.5,6)],.6)
    for k in range(5): t=k/4; C.linea(suave([V3(s*(2.8+t*1.7),-31+k*1.4,37.8-t*2.8),V3(s*(6.8+t*.9),-19+k*1.4,41-t*3.6),V3(s*(7.5+t*.5),-6+k*1.4,42-t*2.8)],6),np.r_[np.linspace(.42,.98,7),np.linspace(.92,.35,6)],.6)
    for k in range(8): # costillas que se marcan bajo la piel del flanco
        q=suave([(s*2.8,-3-k*2.5,53.4-k*2.4),(s*(9.4-k*.45),-2-k*2.45,49-k*2.35),(s*(9.7-k*.55),2.0-k*2.3,41.8-k*1.95),(s*(6.9-k*.4),5.4-k*2.05,36.2-k*1.5)]); C.linea(q,np.linspace(.88,.6,len(q)),.8)
    C.linea(suave([(s*2.2,-31.5,38.5),(s*5.6,-27.8,39),(s*7.6,-23.2,37.4),(s*7.2,-19.5,34.6)]),np.linspace(.7,1.1,16),1.5)  # cresta de la pelvis
    for k in range(6): t=k/5; C.linea(suave([V3(s*(1.4+t*.5),-31.5-t*1.8,37.5-t*6.5),V3(s*(4.2+t*.5),-33.0-t*.4,34.0-t*5.5),V3(s*(7.6-t*.4),-29.5+t*1.0,29.6-t*3.2)],6),np.r_[np.linspace(.4,1.15,7),np.linspace(1.1,.4,6)],.5)
# espinazo: cada vértebra asoma y las del lomo rompen la piel
AS=[]
for i,p in enumerate(esp[2:-3:2]):
    l=1.5+1.7*math.sin(min(1,i/11)*math.pi); q=suave([p+V3(0,-.4,3.6),p+V3(0,-1.3-l*.2,4.6+l*.45),p+V3(0,-2.6-l*.35,5.0+l)]); C.linea(q,np.linspace(.95,.16,11),.8); AS.append((q[4:],np.linspace(.95,.16,11)[4:]))
    for s in(-1,1): C.eli(p+V3(s*1.9,-.5,3.6),(.85,.7,.65),k=.9)
# pecho abierto de arriba abajo, con las costillas sueltas cerrando como dientes
C.eli((0,12.4,41),(4.3,8.6,12.6),(28,0,0),1.,True); C.eli((0,8.4,43.5),(5.0,6.0,9.8),(28,0,0),1.4,True)
for i in range(11):
    t=i/10; c=np.array((0,15.4-t*11.0,52.4-t*23))
    for s in(-1,1):
        w=.7+.5*math.sin(i*2.3+s); q=suave([c+V3(s*8.0,-6.6,1.4),c+V3(s*7.6,-.4,.6),c+V3(s*5.2,3.1,-.5),c+V3(s*w,4.3+.5*math.sin(i*1.7),-2.2)]); C.linea(q,np.linspace(1.15,.10,len(q)),.45); C.linea(q[:11]+V3(0,.2,.45),np.linspace(.75,.34,11),.3); AS.append((q[8:],np.linspace(1.15,.10,len(q))[8:]))
        if i<10:
            for _ in range(3): w=q[rn.randint(3,10)]; C.linea([w,w+V3(-s*.35,-.25,-1.0),w+V3(0,-.85,-1.95)],[.17,.085,.15],.2)
for k in range(9): a=k/9*6.283; C.linea(suave([V3(3.9*math.cos(a),5.2,42.5+8.2*math.sin(a)),V3(2.6*math.cos(a+.4),7.6,42.8+6*math.sin(a+.4)),V3(1.2*math.cos(a+.7),8.4,43+2.6*math.sin(a+.7))]),np.linspace(.42,.10,11),.35)  # hebras que sujetan la luz
PAT={}; RT=[(1,0,0),(0,.80,-.60),(0,.60,.80)]; RD=[(1,0,0),(0,.25,-.97),(0,.97,.25)]; NU={}
LT=((6.6,-27.5,30.5),(13.6,-13.2,24.6),(12.2,-29.5,4.7)); LD=((11.2,8,52),(18.6,9.0,31.5),(15.6,21.0,6.4))
mT=miembro_real(FU,'T',*LT,(.38,.5,1),RT,((5.9,6.0,6.1),(6.0,5.7),(5.2,5.0)),corta=[((0,0,2.5),(0,0,-1)),((-.12,0,0),(1,0,0))],sem=3)
mD=miembro_real(FU,'D',*LD,(0,1,.3),RD,((6.5,8.4,8.0),(11.8,11.3),(11.2,10.8)),corta=[((.75,0,0),(1,0,0)),((0,0,3.6),(0,0,1))],sem=5)
for s in(-1,1):
    n='R' if s>0 else 'L'; C.eli((s*11.2,6.4,52),(5.2,5.9,5.2),k=3)
    for k,m,L in((n+'D',mD,LD),(n+'T',mT,LT)):
        p,N_,A_,W_,pl=m if s>0 else espejo(*m); nube_p(C,p,N_,A_,W_,.6 if k[1]=='D' else .8,pl); NU[k]=(p[::3].astype('f4'),W_[::3].astype('f4')); ho,co,mu=[np.array(a,'f8')*[s,1,1] for a in L]; PAT[k]=(ho,co,mu); u=(co-ho)/np.linalg.norm(co-ho); d=(mu-co)/np.linalg.norm(mu-co); e=u-d; e/=np.linalg.norm(e); r=5.4 if k[1]=='D' else 4.6
        q=[co+e*r*.30,co+e*r*.72-d*r*.06,co+e*r*1.08-(d*.30 if k[1]=='D' else -d*.2)*r]; C.linea(q,[r*.30,r*.20,r*.03],1.1); AS.append((q[1:],[r*.19,r*.03]))  # codo y rodilla rompen la piel
        C.linea([mu-d*r*1.2,mu],[r*.36,r*.40],1.2); C.eli(mu,(r*.46,r*.40,r*.42),k=1.2)
FD=planta([(0,8,6)]+[(0,26,8)]*4,(30,14,4,-7,-19),(1.45,1.4,1.3),.95,(0,0,0),7.6,(0,.90,-.43),6.4,piso=.85)
FT=planta([(0,8,6)]+[(0,26,8)]*4,(30,15,4,-7,-19),(1.4,1.4,1.3),.95,(0,0,0),5.4,(0,.90,-.43),4.7,piso=.6)
MA={}
for k,(ho,co,mu) in PAT.items():
    s=1 if k[0]=='R' else -1; esc,FO=(7.6,FD) if k[1]=='D' else (5.4,FT); JJ=MA[k]=mano_en(C,mu,(s*.10,.90,-.43),(0,0,1),s,esc,FO,.8); z=esc/9
    for d in range(1,6):
        a,b=JJ[d,3],JJ[d,4]; v=(b-a)/np.linalg.norm(b-a)*[1,1,.12]; v/=np.linalg.norm(v); q=[b-v*.6*z+V3(0,0,.3*z),b+v*1.3*z+V3(0,0,.22*z),b+v*3.1*z+V3(0,0,-.12*z)]; C.linea(q,[.80*z,.58*z,.05],.2); AS.append((q,[.80*z,.58*z,.05]))
        for f in(1,2,3): C.eli(JJ[d,f]+V3(0,0,.35*z),(1.0*z,1.0*z,.95*z) if f<3 else (.78*z,.78*z,.74*z),k=.7)
        C.linea([JJ[d,1]+V3(0,0,.8*z),JJ[d,1]*.6+mu*.4+V3(0,0,1.35*z),mu+V3(0,0,2.0*z)],[.26*z,.34*z,.4*z],.35)
# vientre: la misma piel doblada en capas que la frente, del vientre al esternón
C.eli((0,-28.6,30.2),(8.6,5.0,4.8),(0,0,0),3.6); C.eli((0,-24.5,31.8),(5.6,6.5,3.6),(30,0,0),3.2)
sl,X=C.bloque(np.array((-8.,-33,20.)),np.array((8.,-2,42.))); X,Y,Z=[a.astype('f4') for a in np.broadcast_arrays(*X)]
al_=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1)); u=(Y+33+.055*X*X+.35*np.sin(X*.9+Y*.35)+.12*np.sin(X*3.1+Y))/2.9; i_=np.floor(u); p=u-i_; ab=(.62+.38*np.sin(i_*2.4+1))*(1+.22*np.sin(X*.7+i_*1.9))
f=1.15*ab*np.where(p<.9,np.sin((p/.9)**1.8*np.pi/2),np.cos((p-.9)/.1*np.pi/2)**.7); zm=np.interp(Y,[-33,-27,-16,-2],[31,31,38.5,45]); f*=al_((6.6-np.abs(X))/2.2)*al_((zm+.5-Z)/2.5)*al_((Y+25)/5)*al_((-3-Y)/2.5); C.D[sl]-=f.astype('f4')
# entre los muslos, un faldón corto de la misma piel, plisado a lo largo y de borde roto: tapa la ingle de lado a lado
for x,l in((-5.6,3.6),(-3.4,5.0),(-1.1,6.2),(1.3,5.4),(3.5,5.9),(5.7,3.9)): C.eli((x,-32.2-l*.42,28.2+.35*np.sin(x*1.7)),(1.75,l*.95,1.25),(6,0,0),1.1)
sl,X=C.bloque(np.array((-9.,-41,20.)),np.array((9.,-20,31.))); X,Y,Z=[a.astype('f4') for a in np.broadcast_arrays(*X)]
u=(X+.5*np.sin(Y*.45)+9)/1.62; p=u-np.floor(u); f=.62*np.where(p<.82,np.sin(np.clip(p/.82,0,1)**1.7*np.pi/2),np.clip(np.cos((p-.82)/.18*np.pi/2),0,1)**.8); f*=al_((-22-Y)/4)*al_((30.5-Z)/2); C.D[sl]-=f.astype('f4')
# cuello
cu=suave([(0,13,54.8),(0,20.5,56.2),(0,27,54.6),(0,31.5,51.6)],6); nc=len(cu); rc=np.interp(np.linspace(0,1,nc),[0,.5,1],[5.2,3.9,3.1]); C.linea(cu,rc*.78,2.2)
for s in(-1,1):
    for k,(x,z,r) in enumerate(((.55,.75,1.75),(.85,.1,1.6),(.6,-.65,1.4),(.2,1.0,1.2))): C.linea(cu+np.c_[s*x*rc,0*rc,z*rc*.8],r*np.sin(np.linspace(.25,.92,nc)*np.pi)**.6,.5)
if os.environ.get('VE'):
    from vista import vista; vista(C,'pg',[(-120,20,105,0,32,4),(180,22,95,0,32,0),(-60,20,110,0,32,-4),(-100,30,50,10,26,22)],820,720); sys.exit()
pun=lambda P:np.clip((14-P[:,2])/11,0,1)
cru=lambda P:(np.linalg.norm((P-np.array([0,10.8,42]))/[5.5,9.4,14.4],axis=1)<1)*.95
saca(C,tono_piel(puntas=pun,crudo=cru),'pg_c',.15,.33,asta(AS))
np.save('gbue.npy',np.array([dict(nubes=NU,patas=PAT,manos=MA,esp=esp,cu=cu)],object),allow_pickle=True); print('cuerpo',round(time.time()-T0))
