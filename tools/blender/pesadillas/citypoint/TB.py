# El Tabique, segunda versión: cuerpo. 1 unidad = 2,5 cm, frente = +Y, x>0 = su derecha. Espalda de cargador y brazos de columna: en un pasillo camina colgado de los dos muros.
# El pecho es un muro: huesos cortos trabados como ladrillos. El lomo va partido, con la luz adentro
import bes,os; from bes import *; from anat import *
limpia(); rn=np.random.RandomState(8); T0=time.time()
C=Escultura((-40,-44,-.6),(40,42,74),float(os.environ.get('H',.14)))
AX=np.array((0,.857,.514)); VE=np.array((0,.514,-.857)); EX=np.array((1.,0,0)); O=np.array((0,0,45.)); G=lambda x,v,h: O+EX*x+AX*v+VE*h   # x afuera, v hacia la cabeza, h hacia el pecho
def caja(c,M,r,red=.5,k=.35):
    """hueso corto, como un huesecillo de la muñeca: abombado, de cantos gastados y contorno disparejo. M filas = ejes, r = medias medidas"""
    red=min(red*1.75,min(r)*.92); ph=rn.uniform(0,6,4); c=np.array(c,'f4'); r=np.array(r,'f4')-red; m=np.linalg.norm(r)+red+k*1.5+1; sl,X=C.bloque(c-m,c+m)
    if sl is None: return
    P=[X[i]-c[i] for i in range(3)]; L=[P[0]*M[j][0]+P[1]*M[j][1]+P[2]*M[j][2] for j in range(3)]; u_,w_=L[0]/(r[0]+red),L[1]/(r[1]+red); on=.16*np.sin(u_*2.6+ph[0])*np.sin(w_*2.2+ph[1])+.07*np.sin(u_*6+ph[2]+w_*4)
    L=[L[0]+.28*np.sin(w_*1.9+ph[3]),L[1]+.24*np.sin(u_*2.2+ph[2]),L[2]+.62*(u_*u_+w_*w_)*(1 if r[2]>0 else 1)+on]; Q=[np.abs(L[j])-r[j] for j in range(3)]
    C.une(sl,(np.sqrt(sum(np.maximum(q,0)**2 for q in Q))+np.minimum(np.maximum(np.maximum(Q[0],Q[1]),Q[2]),0)-red).astype('f4'),k)
esp=suave([(0,-31,29),(0,-27,36),(0,-17,46.5),(0,-5,56),(0,7,60.5),(0,15,57.5)],6); ne=len(esp)
C.linea(esp,np.interp(np.linspace(0,1,ne),[0,.12,.3,.6,.85,1],[1.8,3.2,4.4,6.2,6.8,5.4]),3)
C.eli((0,3.2,49.3),(15.5,12.5,10.6),(31,0,0),4.5); C.eli((0,-15,39),(8.6,12.5,7.6),(36,0,0),4.5); C.eli((0,-27,31.5),(8.6,6.8,7.0),(0,0,0),4.5)
AS=[]
for s in(-1,1):
    for k in range(13): # dorsal ancho: baja del brazo a la cintura como una capa
        t=k/12; a=esp[int(np.interp(t,[0,1],[ne-6,int(ne*.14)]))]+V3(s*(4.4-1.2*t),0,2.4-1.2*t); b=V3(s*(18.5-2.5*t),6.5-2.5*t,55-8*t); m=(a+b)/2+V3(s*(2.6+2.2*t),-1.6,3.2-4.4*t)
        C.linea(suave([a,a*.55+m*.45,m,m*.35+b*.65,b],5),np.array([.5]*3+[.9]*3+[1.45]*5+[1.55]*5+[1.1]*4+[.8])[:21],.8)
        if k<12: C.linea(suave([a+V3(0,-1.1,0),m+V3(s*.3,-1.3,.25),b+V3(0,-.35,-.45)],7),np.r_[np.linspace(.25,.62,8),np.linspace(.62,.3,7)],.4)
    for k in range(7): t=k/6; C.linea(suave([V3(s*2.6,14-k*2.8,61.8+.2*k),V3(s*(9.5-t),13-k*1.8,62.4-t*1.4),V3(s*17.2,9.6-k*.6,58.4)],6),np.r_[np.linspace(.6,1.6,7),np.linspace(1.55,.7,6)],.75) # trapecio
    for k in range(6): t=k/5; C.linea(suave([V3(s*(3.2+t*2),-30+k*1.3,37.8-t*3),V3(s*(8.2+t*1.3),-18+k*1.4,42-t*4.4),V3(s*(10.2+t),-5+k*1.4,43.5-t*3.8)],6),np.r_[np.linspace(.6,1.35,7),np.linspace(1.25,.5,6)],.7) # oblicuos
    for k in range(5): t=k/4; C.linea(suave([V3(s*(1.6+t),-31.5-t*1.5,37.5-t*7),V3(s*(5.8+t*.5),-33-t*.4,34-t*6),V3(s*(9.4-t*.4),-28.5+t,29.6-t*3.4)],6),np.r_[np.linspace(.5,1.6,7),np.linspace(1.5,.5,6)],.6)
    for k in range(6): q=suave([G(s*13.2,8-k*3.6,-4),G(s*(15.6-k*.7),8.5-k*3.6,1.5),G(s*(14-k*.8),9-k*3.5,7.5)]); C.linea(q,np.linspace(1.15,.8,len(q)),1.0) # costados
C.eli((0,5,46.3),(14.8,12.5,7.8),(31,0,0),3); C.eli((0,-7.2,39.5),(9.5,9,6.4),(31,0,0),3)
# el pecho: hiladas de hueso, trabadas; falta uno que otro
filas=9; BR=[]
for f in range(filas):
    v=13.5-f*3.35; hw=np.interp(v,[-14,-6,3,14],[6.5,9.5,14.2,13.0]); n=max(2,int(round(hw*2/6.6))); an=hw*2/n; co=(f%2)*.5
    for i in range(-1,n+1):
        x=-hw+(i+co+.5)*an+rn.uniform(-.45,.45); a_=an/2-.18+rn.uniform(-.3,.12)
        if x-a_<-hw-.8: d=(-hw-.8)-(x-a_); x+=d/2; a_-=d/2
        if x+a_>hw+.8: d=(x+a_)-(hw+.8); x-=d/2; a_-=d/2
        if a_<.9: continue
        falta=(f,i) in((3,2),(6,0)); h=10.4-4.6*(x/16.5)**2-.012*(v-2)**2+np.interp(v,[-14,-4],[-2.0,0])+rn.uniform(-.42,.42)-(2.8 if falta else 0); gi=math.atan(2*4.6*x/16.5**2)+R(rn.uniform(-5,5)); ro=R(rn.uniform(-4,4))
        n0=0; e=EX*math.cos(gi)-VE*math.sin(gi); n_=VE*math.cos(gi)+EX*math.sin(gi); a=AX*math.cos(ro)+e*math.sin(ro); e=e*math.cos(ro)-AX*math.sin(ro); c=G(x,v,h)
        if falta: continue
        caja(c,(e,a,n_),(a_,1.48+rn.uniform(-.12,.1),2.1),.55); q=np.array([c-e*(a_-1.0)+n_*.6,c+n_*.75,c+e*(a_-1.0)+n_*.6]); AS.append((q,[1.25]*3)); BR.append(c)
        for _ in range(2): w=c+e*rn.uniform(-.7,.7)*a_+n_*1.75; C.linea([w-a*1.7,w+V3(0,0,-.2),w+a*1.7],[.12,.17,.10],.15)   # hebras que cruzan la junta
# lomo partido: las costillas se abrieron hacia afuera y adentro quedó la luz
C.eli((0,-1.5,60.5),(4.4,12.5,6.2),(30,0,0),1.2,True); C.eli((0,-9,53.5),(3.6,8.5,4.8),(38,0,0),1.2,True)
for i in range(9):
    t=i/8; p=esp[int(np.interp(t,[0,1],[ne-5,int(ne*.30)]))]+V3(0,-1.6*(1-t)-1.2,4.0-1.0*t)
    for s in(-1,1): l=1+.9*math.sin(t*math.pi)+rn.uniform(-.15,.2); q=suave([p+V3(s*7.4,.6,-3.2),p+V3(s*5.6,-.3,.2),p+V3(s*4.7,-1.6*l,3.0*l),p+V3(s*(2.6+.5*math.sin(i*2)),-3.0*l,4.4*l)]); r=np.linspace(1.25,.10,len(q)); C.linea(q,r,.5); AS.append((q[5:],r[5:]))
for i,p in enumerate(esp[3:-4:2]): C.eli(p+V3(0,-1.6,3.6),(1.5,1.05,1.9),(35,0,0),.7); [C.eli(p+V3(q*2.3,-.8,2.9),(1.2,.8,.8),k=.6) for q in(-1,1)]
for k in range(12): a=rn.uniform(-9,9); s=rn.choice([-1,1]); C.linea(suave([V3(s*3.9,a-2,57+a*.45),V3(s*1.8,a-1.4,56.4+a*.45),V3(-s*.5,a-1,56.0+a*.45)]),np.linspace(.42,.10,11),.35)
# brazos de columna y piernas cortas
PAT={}; RT=[(1,0,0),(0,.80,-.60),(0,.60,.80)]; RD=[(1,0,0),(0,.25,-.97),(0,.97,.25)]; NU={}
LT=((8.6,-26.5,30.5),(16.5,-14.5,21.5),(14.6,-28.5,4.9)); LD=((17.5,7.5,55),(27.5,7.0,32),(23.0,19.0,7.6))
mT=miembro_real(FU,'T',*LT,(.42,.6,1),RT,((8.0,7.6,7.6),(8.9,8.6),(7.6,7.2)),corta=[((0,0,2.5),(0,0,-1)),((-.12,0,0),(1,0,0))],sem=11)
mD=miembro_real(FU,'D',*LD,(0,1,.3),RD,((8.6,10.8,10.2),(15.2,14.4),(14.6,14.0)),corta=[((.75,0,0),(1,0,0)),((0,0,3.6),(0,0,1))],sem=14,fina=.12)
for s in(-1,1):
    n='R' if s>0 else 'L'; C.eli((s*17.2,6.4,55),(7.0,7.6,6.8),k=3.5); C.eli((s*18.0,5.4,59.2),(6.4,7.0,4.4),k=2.6); C.eli((s*13.6,11.0,50.5),(5.2,5.4,6.0),k=3); C.eli((s*9.5,13.2,57),(6.4,5.8,4.8),k=3)
    for k,m,L in((n+'D',mD,LD),(n+'T',mT,LT)):
        p,N_,A_,W_,pl=m if s>0 else espejo(*m); nube_p(C,p,N_,A_,W_,.7 if k[1]=='D' else .9,pl); NU[k]=(p[::3].astype('f4'),W_[::3].astype('f4')); ho,co,mu=[np.array(a,'f8')*[s,1,1] for a in L]; PAT[k]=(ho,co,mu); u=(co-ho)/np.linalg.norm(co-ho); d=(mu-co)/np.linalg.norm(mu-co); e=u-d; e/=np.linalg.norm(e); r=7.4 if k[1]=='D' else 5.6
        q=[co+e*r*.26,co+e*r*.62-d*r*.05,co+e*r*.86-(d*.25 if k[1]=='D' else -d*.2)*r]; C.linea(q,[r*.30,r*.21,r*.05],1.2); AS.append((q[1:],[r*.20,r*.05]))
        C.linea([mu-d*r*1.2,mu],[r*.42,r*.44],1.4); C.eli(mu,(r*.52,r*.44,r*.46),k=1.4)
        if k[1]=='D': C.eli(co+e*.3,(5.6,5.4,6.6),k=3.2); C.eli(co+(ho-co)*.27,(5.4,5.6,7.4),k=2.8); [C.linea(suave([ho+(co-ho)*.62+V3(s*2.6*math.cos(g_),3.6*math.sin(g_),0),co+V3(s*4.6*math.cos(g_),5.0*math.sin(g_),.5),co+(mu-co)*.42+V3(s*3.4*math.cos(g_),4.0*math.sin(g_),0)],6),np.r_[np.linspace(.6,1.7,7),np.linspace(1.6,.5,6)],.9) for g_ in np.linspace(0,5.6,9)]
        if k[1]=='D': # el antebrazo también se tabicó: ladrillos por afuera, de la muñeca al codo
            la=np.linalg.norm(mu-co); af=np.cross(d,[0,1,0]); af*=np.sign(af[0])*s; af/=np.linalg.norm(af); ad=np.cross(d,af); ad/=np.linalg.norm(ad)
            for f in range(7):
                t=.14+f*.115; rr=np.interp(t,[0,.3,.7,1],[5.2,6.1,4.6,3.6])
                for i in range(3):
                    g=(i-1+(.25 if f%2 else -.25))*.72+rn.uniform(-.06,.06)
                    if abs(g)>1.0: continue
                    nn=af*math.cos(g)+ad*math.sin(g); tt=ad*math.cos(g)-af*math.sin(g); c=co+d*la*t+nn*(rr-.35+rn.uniform(-.25,.25)); caja(c,(tt,d,nn),(1.75*np.interp(t,[0,.4,1],[1,1.15,.72]),la*.115/2-.16,1.35),.42); AS.append((np.array([c-tt*.8+nn*.4,c+nn*.5,c+tt*.8+nn*.4]),[.95]*3))
FD=planta([(0,8,6)]+[(0,24,8)]*4,(28,13,4,-6,-17),(1.25,1.2,1.15),1.12,(0,0,0),10.6,(0,.90,-.43),7.6,piso=1.2)
FT=planta([(0,8,6)]+[(0,26,8)]*4,(30,15,4,-7,-19),(1.2,1.2,1.15),1.05,(0,0,0),6.6,(0,.90,-.43),4.9,piso=.75)
MA={}
for k,(ho,co,mu) in PAT.items():
    s=1 if k[0]=='R' else -1; esc,FO=(10.6,FD) if k[1]=='D' else (6.6,FT); JJ=MA[k]=mano_en(C,mu,(s*.10,.90,-.43),(0,0,1),s,esc,FO,1.0); z=esc/9
    for d in range(1,6):
        a,b=JJ[d,3],JJ[d,4]; v=(b-a)/np.linalg.norm(b-a)*[1,1,.12]; v/=np.linalg.norm(v); q=[b-v*.6*z+V3(0,0,.3*z),b+v*.9*z+V3(0,0,.24*z),b+v*1.7*z+V3(0,0,-.02*z)]; C.linea(q,[.86*z,.72*z,.34*z],.2); AS.append((q,[.86*z,.72*z,.34*z]))   # uñas romas, gastadas de empujar
        for f in(1,2,3): C.eli(JJ[d,f]+V3(0,0,.35*z),(1.1*z,1.1*z,1.0*z) if f<3 else (.86*z,.86*z,.8*z),k=.7)
        C.linea([JJ[d,1]+V3(0,0,.8*z),JJ[d,1]*.6+mu*.4+V3(0,0,1.35*z),mu+V3(0,0,2.0*z)],[.30*z,.40*z,.46*z],.4)
# y por delante: el vientre le baja en pliegues hasta los muslos, como una cortina rota
C.eli((0,-19,29.2),(8.2,8.5,4.6),(27,0,0),3)
for i in range(8): x=-6.7+i*1.9; l=1+.16*math.sin(i*2.6); C.linea(suave([(x*.92,-8.5,32.6),(x*1.04,-15,27.6-.3*math.sin(i*1.9)),(x*1.08,-21.5,24.2),(x,-24.6*l-1.2,21.6-1.2*l)],6),np.r_[np.linspace(.7,1.3,7),np.linspace(1.3,1.25,6),np.linspace(1.2,.35,6)],.55)
# deltoides: capa de fibras que cierra el hombro por arriba y por delante
for s in(-1,1):
    C.eli((s*19.4,9.4,58.2),(5.2,5.6,4.8),k=2.6)
    for k in range(11):
        t=k/10; g=-1.35+2.9*t; o=1+.05*math.sin(k*2.3); a=V3(s*(13.0+1.4*math.cos(g)),7.2+6.6*math.sin(g),62.6-1.6*abs(g)); b=V3(s*(23.2-2.2*abs(g))*o,8.4+8.8*math.sin(g),61.6-2.6*abs(g)); c=V3(s*(28.4-2.6*abs(g))*o,7.8+7.2*math.sin(g),52.0); d=V3(s*(27.0-.9*abs(g)),7.4+2.6*math.sin(g),42.5-1.2*math.sin(k*1.7))
        q=suave([a,b,c,d],7); u=np.linspace(0,1,len(q)); C.linea(q,.35+1.15*np.sin(np.clip(u*1.02,0,1)*math.pi)**.7*(1+.12*math.sin(k*3.1)),.7)
        if k<10: C.linea(q[2:-3]*[1,1,1]+V3(s*.1,(.75-.15*k)*.9,.15),np.linspace(.16,.12,len(q)-5),.18)   # tendones finos entre fibra y fibra
# ingle tapada: faldón corto de piel plisada, de muslo a muslo
C.eli((0,-28.0,29.8),(9.4,5.0,5.0),(0,0,0),3.6)
for x,l in((-6.6,3.0),(-4.4,4.6),(-2.2,5.6),(.1,4.8),(2.4,5.9),(4.6,4.4),(6.7,3.1)): C.eli((x,-31.4-l*.36,26.8-l*.1+.4*np.sin(x*1.7)),(1.7,l*.9,1.15),(14,0,0),.9)
sl,X=C.bloque(np.array((-11.,-41,18.)),np.array((11.,-20,33.))); X,Y,Z=[a.astype('f4') for a in np.broadcast_arrays(*X)]; al_=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
u=(X+.6*np.sin(Y*.45)+9)/1.7; p=u-np.floor(u); f=.6*np.where(p<.82,np.sin(np.clip(p/.82,0,1)**1.7*np.pi/2),np.clip(np.cos((p-.82)/.18*np.pi/2),0,1)**.8); f*=al_((-24-Y)/4)*al_((33-Z)/3); C.D[sl]-=f.astype('f4')
# cuello corto y grueso: la cabeza le cuelga adelante, entre los hombros
cu=suave([(0,13,55.5),(0,20,55.5),(0,26.5,52),(0,31,47.5)],6); nc=len(cu); rc=np.interp(np.linspace(0,1,nc),[0,.5,1],[7.2,5.4,3.9]); C.linea(cu,rc*.8,2.6)
for s in(-1,1):
    for k,(x,z,r) in enumerate(((.55,.75,2.3),(.85,.1,2.1),(.6,-.65,1.8),(.2,1.0,1.6))): C.linea(cu+np.c_[s*x*rc,0*rc,z*rc*.8],r*np.sin(np.linspace(.25,.92,nc)*np.pi)**.6,.6)
if os.environ.get('VE'):
    from vista import vista; vista(C,'tb',[(-120,20,150,0,34,4),(180,22,135,0,34,0),(-60,16,150,0,34,-4),(-65,-28,120,0,38,0),(-90,55,140,0,34,0)],820,720); sys.exit()
pun=lambda P:np.clip((14-P[:,2])/11,0,1)*.8
cru=lambda P:np.maximum((np.linalg.norm((P-np.array([0,-3.5,58]))/[5.2,14.5,7.5],axis=1)<1)*.95, np.clip((((P-O)@VE)-4.5)/2,0,1)*np.clip((12.4-np.abs(P[:,0]))/1.5,0,1)*np.clip((((P-O)@AX)+16)/2,0,1)*np.clip((15.5-((P-O)@AX))/1,0,1)*.8)
saca(C,tono_piel(puntas=pun,crudo=cru),'tb_c',.15,.33,asta(AS))
np.save('tbue.npy',np.array([dict(nubes=NU,patas=PAT,manos=MA,esp=esp,cu=cu)],object),allow_pickle=True); print('cuerpo',round(time.time()-T0))
