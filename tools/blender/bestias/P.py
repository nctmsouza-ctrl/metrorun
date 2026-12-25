# El Portón, modelo definitivo. En metros, frente = +Y, x>0 = su derecha. Bruto encorvado: brazos enormes, cráneo de dos hojas
import bes,os; from bes import *; from anat import *
limpia(); rn=np.random.RandomState(8); T0=time.time()
C=Escultura((-38,-55,-.6),(38,46,82),float(os.environ.get('H',.14)))
esp=suave([(0,-36.5,30),(0,-31,38.5),(0,-20,50),(0,-6,62.5),(0,7,66.5),(0,16,63)],6); ne=len(esp)
C.linea(esp,np.interp(np.linspace(0,1,ne),[0,.12,.3,.6,.85,1],[1.9,3.4,4.6,6.4,7.4,5.8]),3.5)
# cola: hueso pelado que cuelga
co_=suave([(0,-34,34),(0,-39.5,31),(0,-44,24.5),(0,-46,17),(0,-45,10.5)],6); C.linea(co_,np.linspace(1.7,.12,len(co_)),1.6)
for i,p in enumerate(co_[3:-2:2]): t=i/(len(co_)/2); C.eli(p,(1.75-1.45*t,1.25-1.0*t,1.15-.9*t),k=.5); C.linea([p,p+V3(0,-1.9+1.5*t,.5)],[.7-.5*t,.08],.4)
C.eli((0,3,54.5),(14.5,13,13.5),(20,0,0),5); C.eli((0,-17,43.5),(7.6,13.5,7.4),(38,0,0),5); C.eli((0,-29,33.5),(6.0,6.5,6.0),(0,0,0),5)
# espalda: dorsales, trapecios y romboides con sus hebras
for s in(-1,1):
    # abanico del dorsal: nace a lo largo del espinazo y se junta en la axila; encima, trapecio y redondos
    for k in range(13):
        t=k/12; a=esp[int(np.interp(t,[0,1],[ne-6,int(ne*.18)]))]+V3(s*(3.0+.6*(1-t)),0,2.6-1.2*t); b=V3(s*(15.0-1.2*t),6.5-1.5*t,58.5-6.5*t); m=(a+b)/2+V3(s*(3.2+2.2*t),-1.2,2.8-4.2*t); C.linea(suave([a,a*.55+m*.45,m,m*.35+b*.65,b],5),np.array([.45]*3+[.8]*3+[1.25]*5+[1.35]*5+[1.0]*4+[.7])[:21],.75)
        if k<12: C.linea(suave([a+V3(0,-1.1,0),m+V3(s*.35,-1.3,.3),b+V3(0,-.3,-.4)],7),np.r_[np.linspace(.25,.62,8),np.linspace(.62,.3,7)],.4)
    for k in range(6): t=k/5; C.linea(suave([V3(s*2.2,13-k*3.1,68.0+.3*k),V3(s*(8-t),12-k*1.9,67.6-t*1.0),V3(s*14.2,9.5-k*.5,64.6)],6),np.r_[np.linspace(.5,1.35,7),np.linspace(1.3,.6,6)],.7)
    for k in range(5): t=k/4; C.linea(suave([V3(s*(3.5+t*2),-33+k*1.5,39.5-t*3),V3(s*(8.6+t),-20+k*1.5,44.5-t*4.0),V3(s*(9.5+t*.6),-6+k*1.5,46.5-t*3.0)],6),np.r_[np.linspace(.5,1.15,7),np.linspace(1.1,.4,6)],.7)
    C.linea(suave([(s*2.6,-33.5,40.5),(s*6.6,-29.5,41.2),(s*8.8,-24.5,39.6),(s*8.4,-20.5,36.6)]),np.linspace(.8,1.25,16),1.8)
    for k in range(7): q=suave([(s*3.0,-5-k*3.0,58.5-k*3.2),(s*(11.5-k*.5),-3.5-k*2.9,53.5-k*3.0),(s*(11.8-k*.6),1.5-k*2.7,45.5-k*2.6),(s*(8.5-k*.4),5.5-k*2.4,39.5-k*2.0)]); C.linea(q,np.linspace(1.0,.7,len(q)),1.1)
# vientre abierto de arriba abajo, con costillas que cierran como dientes
C.eli((0,13.2,47),(4.9,9.6,14.6),(28,0,0),1.1,True); C.eli((0,9,50),(5.6,6.5,11),(28,0,0),1.5,True)
for i in range(13):
    t=i/12; c=np.array((0,17.0-t*12.5,60.5-t*27.5))
    for s in(-1,1):
        q=suave([c+V3(s*9.6,-7.5,1.6),c+V3(s*8.9,-.6,.7),c+V3(s*5.9,3.3,-.6),c+V3(s*(1.2+.6*(i%2)),4.5,-2.5)]); C.linea(q,np.linspace(1.35,.12,len(q)),.55); C.linea(q[:11]+V3(0,.2,.5),np.linspace(.9,.4,11),.35)
        if i<12:
            for _ in range(3): w=q[rn.randint(3,10)]; C.linea([w,w+V3(-s*.4,-.3,-1.2),w+V3(0,-1.0,-2.3)],[.2,.1,.18],.25)
# púas en tres filas
AS=[]
for i,p in enumerate(esp[2:-3:2]):
    l=3.5+7.4*math.sin(min(1,i/11)*math.pi)
    for s in(-1,0,1): q=suave([p+V3(s*3.2,-1,5.2),p+V3(s*4.8,-3-l*.28,6.2+l*.5*(1 if s==0 else .72)),p+V3(s*5.2,-6.5-l*.35,7+l*(1 if s==0 else .7))]); C.linea(q,np.linspace(1.15,.08,11),.9); AS.append((q[4:],np.linspace(1.15,.08,11)[4:]))
PAT={}
def brazo(k,ho,co,mu,q,r,g,sm):
    ho,co,mu=[np.array(a,'f8') for a in(ho,co,mu)]; s=1 if k[0]=='R' else -1; PAT[k]=(ho,co,mu); u=(co-ho)/np.linalg.norm(co-ho); d=(mu-co)/np.linalg.norm(mu-co); f=np.array((0,q,0.)); f=f-u*(f@u); f/=np.linalg.norm(f); l=np.cross(u,f); l*=s*np.sign(l[0])
    L1=np.linalg.norm(co-ho); C.linea([ho,co],[r*.62,r*.45],1.6); C.linea([co,mu],[r*.50,r*.40],1.4)
    C.musc(ho-u*r*.5+f*r*.5,co-u*r*.4+f*r*.35,r*.66,.42,f*r*.25,.9,1,8,sm); C.musc(ho-f*r*.5,co-u*r*.5-f*r*.4,r*.72,.38,-f*r*.35,.9,1,8,sm+1); C.musc(ho+l*r*.75-u*r*.8,co-u*L1*.42+l*r*.35,r*.70,.4,l*r*.35,1.0,1,9,sm+2); C.musc(ho-l*r*.45,co-u*r*.8-l*r*.4,r*.5,.45,-l*r*.2,.8,1,6,sm+3)
    for e in(-1,1): C.eli(co+l*e*r*.36,(r*.36,r*.42,r*.5),k=1.2)
    C.linea([co-f*r*.2,co-f*r*.72-u*r*.1,co-f*r*1.05-u*r*.55],[r*.36,r*.22,r*.05],1.0); AS.append(([co-f*r*.72-u*r*.1,co-f*r*1.05-u*r*.55],[r*.22,r*.05]))
    h=np.array((0,q,0.)); h=h-d*(h@d); h/=np.linalg.norm(h); m=np.cross(d,h)
    C.musc(co-u*r*.5+h*r*.4+m*r*.3,mu-d*r*.7+h*r*.3,r*.62,.27,h*r*.2+m*r*.15,.8,1,9,sm+4); C.musc(co+d*r*.2-h*r*.35,mu-d*r*.7-h*r*.3,r*.62,.3,-h*r*.25,.8,1,9,sm+5); C.musc(co-m*r*.3,mu-d*r*1.0-m*r*.25,r*.5,.32,-m*r*.2,.7,1,7,sm+6)
    C.eli(mu,(r*.46,r*.40,r*.42),k=1.1); return s
RT=[(1,0,0),(0,.80,-.60),(0,.60,.80)]; RD=[(1,0,0),(0,.25,-.97),(0,.97,.25)]; NU={}   # hacia dónde miran la pelvis y el pecho
LT=((7.5,-29.5,32.5),(19.0,-16.5,27.0),(17.5,-33.5,5.0)); LD=((13.5,8,60),(29.5,13.5,38),(25.5,25.5,7.4))
mT=miembro_real(FU,'T',*LT,(.45,.5,1),RT,((6.6,6.4,6.6),(6.6,6.2),(5.9,5.7)),corta=[((0,0,2.5),(0,0,-1)),((-.12,0,0),(1,0,0))],sem=3)
mD=miembro_real(FU,'D',*LD,(0,1,.3),RD,((7.8,9.5,9),(14.2,13.6),(13.6,13.2)),corta=[((.75,0,0),(1,0,0)),((0,0,3.6),(0,0,1))],sem=5)
for s in(-1,1):
    n='R' if s>0 else 'L'; C.eli((s*13.8,6.5,60),(6.4,7.0,6.2),k=3.5)
    for k,m,L in((n+'D',mD,LD),(n+'T',mT,LT)):
        p,N_,A_,W_,pl=m if s>0 else espejo(*m); nube_p(C,p,N_,A_,W_,.7 if k[1]=='D' else .9,pl); NU[k]=(p[::3].astype('f4'),W_[::3].astype('f4')); ho,co,mu=[np.array(a,'f8')*[s,1,1] for a in L]; PAT[k]=(ho,co,mu); u=(co-ho)/np.linalg.norm(co-ho); d=(mu-co)/np.linalg.norm(mu-co); e=u-d; e/=np.linalg.norm(e); r=6.6 if k[1]=='D' else 5.2
        # la punta del codo y de la rodilla rompe la piel
        q=[co+e*r*.30,co+e*r*.75-d*r*.06,co+e*r*1.25-(d*.30 if k[1]=='D' else -d*.2)*r]; C.linea(q,[r*.30,r*.20,r*.03],1.3); AS.append((q[1:],[r*.19,r*.03]))
        C.linea([mu-d*r*1.2,mu],[r*.36,r*.40],1.3); C.eli(mu,(r*.46,r*.40,r*.42),k=1.4)
FD=planta([(0,8,6)]+[(0,26,8)]*4,(30,14,4,-7,-19),(1.35,1.35,1.25),1.0,(0,0,0),9.0,(0,.90,-.43),7.4,piso=1.0)
FT=planta([(0,8,6)]+[(0,26,8)]*4,(30,15,4,-7,-19),(1.4,1.4,1.3),.95,(0,0,0),6.0,(0,.90,-.43),5.0,piso=.66)
MA={}
for k,(ho,co,mu) in PAT.items():
    s=1 if k[0]=='R' else -1; esc,FO=(9.0,FD) if k[1]=='D' else (6.0,FT); JJ=MA[k]=mano_en(C,mu,(s*.10,.90,-.43),(0,0,1),s,esc,FO,.9); z=esc/9
    for d in range(1,6):
        a,b=JJ[d,3],JJ[d,4]; v=(b-a)/np.linalg.norm(b-a)*[1,1,.12]; v/=np.linalg.norm(v); q=[b-v*.6*z+V3(0,0,.3*z),b+v*1.3*z+V3(0,0,.22*z),b+v*2.9*z+V3(0,0,-.12*z)]; C.linea(q,[.80*z,.60*z,.05],.2); AS.append((q,[.80*z,.60*z,.05]))
        for f in(1,2,3): C.eli(JJ[d,f]+V3(0,0,.35*z),(1.0*z,1.0*z,.95*z) if f<3 else (.78*z,.78*z,.74*z),k=.8)
        C.linea([JJ[d,1]+V3(0,0,.8*z),JJ[d,1]*.6+mu*.4+V3(0,0,1.35*z),mu+V3(0,0,2.0*z)],[.26*z,.34*z,.4*z],.35)
# brazos chicos: rezan sobre el vientre, manos de verdad, palma con palma
RZ={}
FR=mano_real([(4,2,2)]+[(-7,-5,-3)]*4,(2,4,1,-2,-5),(1.6,1.5,1.35),.72,(0,-46,0))
for s in(-1,1):
    k=('R' if s>0 else 'L')+'C'; ho,co,mu=V3(s*8.6,14.5,53),V3(s*13.6,24.5,43.0),V3(s*2.5,31.0,42.0); PAT[k]=(ho,co,mu); u=(co-ho)/np.linalg.norm(co-ho); d=(mu-co)/np.linalg.norm(mu-co)
    if s==-1: mC=miembro_real(SE,'D',(8.6,14.5,53),(13.6,24.5,43.0),(2.5,31.0,42.0),(-.3,.6,.7),RD,((3.0,3.4,3.2),(4.0,4.0),(3.7,3.7)),corta=[((.9,0,0),(1,0,0)),((0,0,4.2),(0,0,1))],sem=9,re=.2,su=.12)
    p,N_,A_,W_,pl=mC if s>0 else espejo(*mC); nube_p(C,p,N_,A_,W_,.5,pl); C.linea([co-u*.3-d*.2,co+(u-d)/np.linalg.norm(u-d)*1.5],[.7,.12],.5)
    MA[k]=mano_en(C,mu,(0,.30,.95),(s*1.0,.0,.0),s,3.4,FR,.35)
# cuello
cu=suave([(0,13,62.5),(0,21.5,63.4),(0,28.5,60.8),(0,33,57.4)],6); nc=len(cu); rc=np.interp(np.linspace(0,1,nc),[0,.5,1],[6.4,4.9,3.9]); C.linea(cu,rc*.8,2.5)
for s in(-1,1):
    for k,(x,z,r) in enumerate(((.55,.75,2.2),(.85,.1,2.0),(.6,-.65,1.7),(.2,1.0,1.5))): C.linea(cu+np.c_[s*x*rc,0*rc,z*rc*.8],r*np.sin(np.linspace(.25,.92,nc)*np.pi)**.6,.6)
c0=np.array((0,34.5,56.6))
if os.environ.get('VE'):
    from vista import vista; vista(C,'pp',[(-120,20,125,0,38,4),(180,22,115,0,38,0),(-60,20,130,0,38,-4),(-100,30,62,12,30,26)],820,720); sys.exit()
pun=lambda P:np.clip((17-P[:,2])/13,0,1)
cru=lambda P:(np.linalg.norm((P-np.array([0,11.5,48]))/[6.3,10.5,16.8],axis=1)<1)*.95
saca(C,tono_piel(puntas=pun,crudo=cru),'pc',.17,.3,asta(AS))
np.save('phue.npy',np.array([dict(nubes=NU,patas=PAT,manos=MA,esp=esp,cu=cu,c0=c0)],object),allow_pickle=True); print('cuerpo',round(time.time()-T0))
